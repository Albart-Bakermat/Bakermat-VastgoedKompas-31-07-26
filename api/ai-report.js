import {VERSION,questions,analyse} from '../model.js';
import {enabled,valid,signed} from './_ai.js';

// No raw text, contact details, individual answers, browser-provided scores or model settings.
function aggregate(r){
  const score=t=>({naam:t.title||t.name,score:t.num?Math.round(t.mean):null,beantwoord:t.num,onbekend:t.unknown});
  return {gezondheid:Math.round(r.mean),themas:r.rows.map(score),niveaus:r.layers.map(score),
    advies:r.plan.decision,volgorde:r.plan.guard,controle:r.plan.check,
    fasen:r.plan.steps.map(({when,title,owner,action,output})=>({when,title,owner,action,output}))};
}
const fields=['volgorde','risico','kwartaal','halfjaar','jaar'];
const instruction=`U schrijft uitsluitend tekstfragmenten voor één samenhangend eindadvies en stappenplan van het VastgoedKompas. Gebruik alleen de aangeleverde zelfscan. Geen zelfstandig rapport, inleiding, koppen, herhaling van acties of slotadvies. Geef geen nieuw oordeel over scores of naleving. Wijzig nooit prioriteiten, maatregelen, rollen, tijdvakken of beoogde resultaten. Verzin geen feiten, cijfers of oorzaken. Formuleer mogelijke gevolgen als risico. Schrijf in verzorgd, concreet Nederlands met u, zonder jargon, percentages of opsommingen.
Op de eerste pagina vormen risico en volgorde samen één alinea, in die volgorde. Laat de tweede tekst logisch aansluiten op de eerste.
risico (maximaal 35 woorden): beschrijf de huidige situatie aan de hand van de samenhang tussen relevante thema’s. Benoem wat een verschil tussen strategie, planning en uitvoering kan betekenen voor kosten of gebruikers. Respecteer onzekerheden. Bij sterke resultaten gaat het om behoud.
volgorde (maximaal 40 woorden): onderbouw waarom de eerste maatregel voorgaat, ook bij gelijke scores. Benoem precies hoe het resultaat van maand 1 nodig is voor maand 2 en 3 en welk besluit daarmee beter onderbouwd wordt. Gebruik de gegeven prioriteiten.
De vier fasen staan al met verantwoordelijke, actie en resultaat in het rapport. Vul uitsluitend de volgende drie beslisvragen aan. Geef per veld één korte, open vraag van maximaal 18 woorden die direct op het genoemde resultaat aansluit. Geen tijdsaanduidingen, antwoorden of nieuwe opdrachten.
kwartaal: welke keuze is na fase twee mogelijk met de uitkomsten van fase één en twee?
halfjaar: welke beslissing volgt uit het resultaat van fase drie?
jaar: wat laat de vergelijking met de beginsituatie zien voor de planning van volgend jaar?`;
function reportParts(obj){
  const values=fields.map(k=>typeof obj[k]==='string'?obj[k].replace(/\s+/gu,' ').replace(/\s*\(\d+(?:[.,]\d+)?\s*%\)/g,'').trim():'');
  const fallback=['Welke afwijkingen vragen om een besluit voordat u de financiële gevolgen beoordeelt?',
    'Welke maatregelen krijgen voorrang en wat zijn de gevolgen als u de overige maatregelen uitstelt?',
    'Wat is er sinds de eerste meting verbeterd en wat verandert u daarom in het volgende jaarplan?'];
  for(let i=2;i<5;i++){
    const q=values[i].split('?')[0].trim();
    values[i]=q.length>=19&&q.length<=180&&/^(wie|wat|welk|waar|hoe|wanneer|in hoeverre|kan |kunnen |is |zijn |moet |heeft |hebben |op (welk|basis))/i.test(q)
      ?q.replace(/[.]+$/,'')+'?':fallback[i-2];
  }
  for(let i=0;i<2;i++){
    if(values[i].length>340){
      const first=values[i].slice(0,340);
      if(first.lastIndexOf('. ')>=45)values[i]=first.slice(0,first.lastIndexOf('. ')+1);
    }
  }
  return values[0].length+values[1].length<=700?values:null;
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
      body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',store:false,max_completion_tokens:1100,temperature:0.25,
        messages:[{role:'system',content:instruction},{role:'user',content:JSON.stringify(aggregate(r))}],
        response_format:{type:'json_schema',json_schema:{name:'vastgoedkompas',strict:true,schema}}})
    });
    if(!response.ok){console.warn('AI provider status',response.status);return stop(502)}
    const choice=(await response.json()).choices?.[0];
    if(choice?.finish_reason!=='stop'||choice.message.refusal)return stop(502);
    const obj=JSON.parse(choice.message.content);
    const parts=reportParts(obj);
    if(!valid(parts)){console.warn('AI format',parts?.map(p=>p.length));return stop(502)}
    return res.status(200).json({ok:true,ai:{parts,tag:signed(b.keuzes,parts)}});
  }catch{return stop(503)}
}
