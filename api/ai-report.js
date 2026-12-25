import {VERSION,questions,analyse} from '../model.js';
import {enabled,valid,signed} from './_ai.js';

// No raw text, contact details, individual answers, browser-provided scores or model settings.
function aggregate(r){
  const score=t=>({naam:t.title||t.name,score:t.num?Math.round(t.mean):null,beantwoord:t.num,onbekend:t.unknown});
  return {gezondheid:Math.round(r.mean),themas:r.rows.map(score),niveaus:r.layers.map(score),
    advies:r.plan.decision,volgorde:r.plan.guard,controle:r.plan.check,
    fasen:r.plan.steps.map(({when,title,owner,action,output})=>({when,title,owner,action,output}))};
}
const fields=['bestuur','samenhang','verdieping','borging'];
const instruction=`Schrijf een kort advies voor de directie op basis van deze VastgoedKompas-zelfscan. Spreek de lezer aan met u. Gebruik gewone Nederlandse woorden en actieve zinnen. Geen jargon zoals mitigeren, transparantie versterken of zichtbaarheid verhogen. Geen opsomming, percentages, koppen of labels. Formuleer vermoedens als risico. Verzin geen feiten, cijfers of verplichtingen. De tijdvakken, acties en verantwoordelijken worden letterlijk uit het stappenplan toegevoegd. Verander de volgorde niet en wijs zelf geen taken toe.
bestuur (maximaal 50 woorden): leg concreet uit waarom fase 1 aan fase 2 voorafgaat, ook bij gelijke scores. Gebruik de vorm "Begin met ... . Pas als ... , kunt u ... . Zo voorkomt u dat ... ." Benoem welke informatie de eerste stap oplevert, hoe de tweede stap die gebruikt en welke verkeerde beslissing daardoor minder waarschijnlijk wordt. Vermijd algemeenheden.
samenhang (maximaal 45 woorden): leg het verband tussen een sterke kant en de voornaamste kwetsbaarheid van deze organisatie. Benoem wat dit kan betekenen voor de uitvoering, gebruikers of kosten. Bij goede resultaten gaat het om behoud en toetsing. Benoem urgente controles direct indien aangegeven.
verdieping: geef één concrete beslisvraag voor na de derde fase. Wat moet de directie op grond van het resultaat besluiten? Maximaal 22 woorden. Eindig met een vraagteken.
borging: geef één meetbare evaluatievraag voor na de vierde fase. Verbind de nulmeting met de volgende jaarplanning. Maximaal 24 woorden. Eindig met een vraagteken.`;

// Preserve the exact owners and action sequence from the scored plan.
function reportParts(obj,steps){
  const [board,link,third,last]=fields.map(k=>typeof obj[k]==='string'?obj[k].replace(/\s+/gu,' ').trim():'');
  if(![third,last].every(t=>t.length>=15))return null;
  const task=s=>s.owner+' – '+s.action.split('. ')[0].replace(/\.$/,'')+'.';
  const start=steps.slice(0,2).map(s=>s.when+' · '+task(s)).join(' ');
  const decision=(s,q)=>task(s)+' '+q;
  return [board,link,start,decision(steps[2],third),decision(steps[3],last)];
}
const schema={type:'object',additionalProperties:false,required:fields,properties:Object.fromEntries(fields.map(k=>[k,{type:'string'}]))};
// Per-instance burst protection. Use platform limits for a deployment-wide budget.
const hits=new Map();
function accept(req){
  const now=Date.now(),ip=String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'local').split(',')[0];
  for(const [key,val] of hits)if(val.until<=now)hits.delete(key);
  if(hits.size>500)return false;
  const entry=hits.get(ip)||{until:now+3600000,count:0};
  hits.set(ip,entry);
  return ++entry.count<=4;
}
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store');
  const stop=status=>res.status(status).json({ok:false});
  if(req.method==='GET')return res.status(200).json({enabled:enabled()});
  if(req.method!=='POST')return stop(405);
  if(!enabled())return stop(503);
  const b=req.body;
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||
    (req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')||
    !b||Object.keys(b).length!==3||b.versie!==VERSION||b.toestemming!==true||
    !Array.isArray(b.keuzes)||b.keuzes.length!==questions.length||
    !b.keuzes.every(x=>typeof x==='string'&&/^[A-E?-]$/.test(x)))return stop(400);
  const r=analyse(b.keuzes);
  if(r.open||r.plan.limited||!r.num||r.rows.some(t=>!t.num))return stop(422);
  if(!accept(req))return stop(429);
  try{
    const response=await fetch('https://api.openai.com/v1/chat/completions',{
      method:'POST',signal:AbortSignal.timeout(24000),
      headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',store:false,max_completion_tokens:1100,
        messages:[{role:'system',content:instruction},{role:'user',content:JSON.stringify(aggregate(r))}],
        response_format:{type:'json_schema',json_schema:{name:'vastgoedkompas',strict:true,schema}}})
    });
    if(!response.ok)return stop(502);
    const choice=(await response.json()).choices?.[0];
    if(choice?.finish_reason!=='stop'||choice.message.refusal)return stop(502);
    const obj=JSON.parse(choice.message.content);
    const parts=reportParts(obj,r.plan.steps);
    if(!valid(parts))return stop(502);
    return res.status(200).json({ok:true,ai:{parts,tag:signed(b.keuzes,parts)}});
  }catch{return stop(503)}
}
