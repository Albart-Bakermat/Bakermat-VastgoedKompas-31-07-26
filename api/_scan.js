import {VERSION, cleanAnswers, payload, questions} from '../model.js';

// Rebuild a report from answer codes. Never trust a browser-supplied score or accept free notes here.
const text=(value,n)=>typeof value==='string'?value.trim().slice(0,n):'';
export function readScan(body,{forMail=false}={}){
  if(!body || body.versie!==VERSION || !Array.isArray(body.keuzes) || body.keuzes.length!==questions.length)return null;
  const answers=cleanAnswers(body.keuzes);
  if(answers.some((v,i)=>v!==body.keuzes[i])||!answers.some(v=>/^[A-E]$/.test(v)))return null;
  const contact={naam:text(body.naam,96),organisatie:text(body.organisatie,120),email:forMail?text(body.email,180):''};
  if(forMail&&(!contact.naam||!/^\S+@\S+\.\S+$/.test(contact.email)||body.voorbeeld===true))return null;
  const date=text(body.datum,35);
  if(!/^\d{4}-\d{2}-\d{2}T/.test(date)||!Number.isFinite(Date.parse(date)))return null;
  const data=payload({contact,answers,date});
  return Object.defineProperty({...data,keuzes:answers,voorbeeld:body.voorbeeld===true,pagina:text(body.pagina,220)},"ai",{value:body.ai});
}
