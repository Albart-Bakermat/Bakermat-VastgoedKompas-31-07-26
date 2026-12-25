import {createHmac,timingSafeEqual} from 'node:crypto';
import {VERSION} from '../model.js';

export const headings=['Bestuurlijk advies','Samenhang en risico’s','Binnen 3 maanden','Binnen 6 maanden','Binnen 12 maanden'];
export const fields=['bestuur','samenhang','start','verdieping','borging'];
export const enabled=()=>!!process.env.OPENAI_API_KEY?.trim() && process.env.KOMPAS_AI_DISABLED!=='1';

// Bind the displayed interpretation to this exact set of choices. PDF requests never call OpenAI.
export function signed(answers,parts){
  const key=createHmac('sha256',process.env.OPENAI_API_KEY).update('VastgoedKompas/pdf/v1').digest();
  return createHmac('sha256',key).update(JSON.stringify([VERSION,answers,parts])).digest('hex');
}
export function valid(parts){
  return Array.isArray(parts)&&parts.length===fields.length&&parts.every(t=>typeof t==='string'&&t.trim().length>=20&&t.length<=480&&!/[<>%*#\x00-\x1f]|https?:|www\.|@|\S{55}/iu.test(t));
}
export function verified(answers,ai){
  if(!enabled()||!ai||!valid(ai.parts)||typeof ai.tag!=='string'||!/^[a-f0-9]{64}$/.test(ai.tag))return null;
  return timingSafeEqual(Buffer.from(ai.tag,'hex'),Buffer.from(signed(answers,ai.parts),'hex'))?ai.parts:null;
}
