import {VERSION,questions,analyse} from '../model.js';
import {enabled,valid,signed} from './_ai.js';

// No raw text, contact details, individual answers, browser-provided scores or model settings.
function aggregate(r){
  const score=t=>({naam:t.title||t.name,score:t.num?Math.round(t.mean):null,beantwoord:t.num,onbekend:t.unknown});
  return {gezondheid:Math.round(r.mean),themas:r.rows.map(score),niveaus:r.layers.map(score),
    advies:r.plan.decision,volgorde:r.plan.guard,controle:r.plan.check,
    fasen:r.plan.steps.map(({when,title,owner,action,output})=>({when,title,owner,action,output}))};
}
const fields=['bestuur','samenhang','maand1','maand2en3','verdieping','borging'];
const instruction=`Schrijf voor de directie van een vastgoedorganisatie een beknopt Nederlands advies op basis van deze zelfscan. Spreek de lezer aan met u. Gebruik concrete werkwoorden en korte, actieve zinnen. Schrijf bijvoorbeeld over achterstallig herstel en onbetrouwbare registraties alleen als de scan dat ondersteunt. Vermijd vage taal zoals "de zichtbaarheid van locaties verhogen". Presenteer mogelijke gevolgen als risico, nooit als vastgesteld feit. Verzin geen cijfers, oorzaken, verplichtingen of namen. Geen percentages, opsommingen, labels of koppen.
bestuur (maximaal 45 woorden): adviseer welk besluit nu nodig is. Leg uit waarom de eerste prioriteit vóór de volgende komt, wat eerst bekend moet zijn en welk risico u daarmee verkleint. Volg de gegeven volgorde ook bij gelijke scores.
samenhang (maximaal 45 woorden): verbind de relevante thema’s en het verschil tussen strategie, planning en uitvoering. Leg uit wat dit voor gebruikers of de beschikbare middelen kan betekenen. Noem urgente controles direct als die zijn aangegeven. Respecteer ontbrekende gegevens. Bij goede resultaten gaat het om behoud en toetsing.
Volg de vier fasen van het stappenplan afzonderlijk en in volgorde. Per veld staat de periode al boven de tekst. Benoem de gegeven verantwoordelijke, concrete handeling en toetsbaar resultaat. Leg uit welke volgende keuze daarmee mogelijk wordt. Schrijf in de vorm "Laat ...", "Vraag ..." of een actieve zin met de verantwoordelijke als onderwerp.
maand1: uitsluitend de eerste fase, maximaal 23 woorden.
maand2en3: uitsluitend de tweede fase, maximaal 26 woorden. Benoem expliciet wat wordt gecontroleerd en met welke bronnen als de tweede fase over gebouwgegevens gaat.
verdieping: uitsluitend de derde fase, maximaal 40 woorden. Beschrijf het te nemen besluit.
borging: uitsluitend de vierde fase, maximaal 40 woorden. Leg uit hoe de organisatie het effect toetst en de volgende jaarplanning bijstelt.`;

// Keep the five published report sections compatible with earlier scans.
// Both actions in the first quarter have their own required model output.
function reportParts(obj,steps){
  const [board,link,first,second,third,last]=fields.map(k=>typeof obj[k]==='string'?obj[k].replace(/\s+/gu,' ').trim():'');
  if(![first,second].every(t=>t.length>=20))return null;
  const quarter=(a,b)=>steps[0].when+': '+a+' '+steps[1].when+': '+b;
  let start=quarter(first,second);
  if(start.length>480 || (steps[1].title==='Maak de gebouwgegevens betrouwbaar' &&
    (!/register|gebouwgegevens|vastgoedgegevens/i.test(second)||!/inspectie|contract|MJOP|onderhoudsplan/i.test(second)))){
    const compact=s=>s.action.split('. ')[0].replace(/\.$/,'')+'. Verantwoordelijk: '+s.owner+'.';
    start=quarter(...steps.slice(0,2).map(compact));
  }
  return [board,link,start,third,last];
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
