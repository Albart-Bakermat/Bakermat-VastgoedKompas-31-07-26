import {VERSION,questions,analyse} from '../model.js';
import {fields,enabled,valid,signed} from './_ai.js';

// No raw text, contact details, individual answers, browser-provided scores or model settings.
function aggregate(r){
  const score=t=>({naam:t.title||t.name,score:t.num?Math.round(t.mean):null,beantwoord:t.num,onbekend:t.unknown});
  return {gezondheid:Math.round(r.mean),themas:r.rows.map(score),niveaus:r.layers.map(score),
    advies:r.plan.decision,volgorde:r.plan.guard,controle:r.plan.check,
    fasen:r.plan.steps.map(({when,title,owner,action})=>({when,title,owner,action}))};
}
const instruction=`Schrijf alleen een aanvullende duiding van deze VastgoedKompas-zelfscan in helder Nederlands voor de directie. Spreek de lezer aan met u. Volg het advies, de prioriteiten, rollen en termijnen exact. Benoem onzekerheden als zodanig. Verzin geen feiten, cijfers, verplichtingen of oorzaken. Geen percentages, opsommingen of koppen. Maximaal 45 woorden per veld.
bestuur: benoem de bestuurlijke keuze die nu nodig is en waarom.
samenhang: verbind een concrete sterkte en een knelpunt uit de negen thema’s als de scores dit ondersteunen. Leg uit hoe beleid, middelen en uitvoering elkaar beïnvloeden en welk risico de organisatie moet toetsen. Benoem urgente controles direct.
start: combineer maand 1 en 2–3. verdieping: maand 4–6. borging: maand 7–12. Geef per fase een concrete maatregel met verantwoordelijke en een toetsbaar resultaat. Verbind strategische keuzes met tactische planning en dagelijkse uitvoering. Geef per fase aan hoe het resultaat de volgende beslissing ondersteunt.`;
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
    const parts=fields.map(k=>typeof obj[k]==='string'?obj[k].replace(/\s+/gu,' ').trim():'');
    if(!valid(parts))return stop(502);
    return res.status(200).json({ok:true,ai:{parts,tag:signed(b.keuzes,parts)}});
  }catch{return stop(503)}
}
