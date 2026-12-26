import {VERSION,questions,analyse} from '../model.js';
import {enabled,valid,signed} from './_ai.js';

// No raw text, contact details, individual answers, browser-provided scores or model settings.
function aggregate(r){
  const score=t=>({naam:t.title||t.name,score:t.num?Math.round(t.mean):null,beantwoord:t.num,onbekend:t.unknown});
  return {gezondheid:Math.round(r.mean),themas:r.rows.map(t=>({...score(t),niveaus:t.layers.map(score)})),niveaus:r.layers.map(score),
    doel:r.plan.title,controle:r.plan.check,
    fasen:r.plan.steps.map(({when,title,owner,action,output})=>({when,title,owner,action,output}))};
}
const fields=['volgorde','risico','kwartaal','halfjaar','jaar'];
const instruction=`U schrijft uitsluitend tekstfragmenten voor één samenhangend eindadvies en stappenplan van het VastgoedKompas. Gebruik alleen de aangeleverde zelfscan. Geen zelfstandig rapport, inleiding, koppen, herhaling van acties of slotadvies. Geef geen nieuw oordeel over scores of naleving. Wijzig nooit prioriteiten, maatregelen, rollen, tijdvakken of beoogde resultaten. Verzin geen feiten, cijfers of oorzaken. Formuleer mogelijke gevolgen als risico. Schrijf in verzorgd, concreet Nederlands met u, zonder jargon, percentages of opsommingen.
Gebruik de drie niveaus per thema alleen om een mogelijk overdrachtsrisico te duiden. Leid nooit een tekort aan personeel, een auditbevinding, een besparing of een incident af uit een score. Bij gelijke scores op alle thema’s beschrijft u wat de organisatie nog moet toetsen zonder een verschil te suggereren.
Op de eerste pagina vormen risico en volgorde samen één alinea, in die volgorde. Laat de tweede tekst logisch aansluiten op de eerste.
risico (maximaal 35 woorden): beschrijf één mogelijk risico voor de geselecteerde eerste maatregel in de vorm Als ... dan ... . Noem geen rangorde, cijfers, sterkste of zwakste thema’s. De scores worden apart vermeld. Leg uit welk concreet gevolg een gebruiker of budgethouder kan ondervinden.
volgorde (maximaal 40 woorden): onderbouw waarom de eerste maatregel voorgaat, ook bij gelijke scores. Benoem precies hoe het resultaat van maand 1 nodig is voor maand 2 en 3 en welk besluit daarmee beter onderbouwd wordt. Noem de concrete bronnen of resultaten van beide stappen. Vermijd een opsomming van thema’s en algemene woorden als cruciaal en efficiëntie. Begin direct bij de eerste actie.
De vier fasen staan al met verantwoordelijke, actie en resultaat in het rapport. Vul uitsluitend de volgende drie beslisvragen aan. Geef per veld één korte, open vraag van maximaal 18 woorden die direct op het genoemde resultaat aansluit. Geen tijdsaanduidingen, antwoorden of nieuwe opdrachten.
Gebruik in iedere vraag de concrete onderwerpen uit de bijbehorende actie. Vermijd woorden als fase, bevindingen en uitkomsten. Spreek de lezer aan met u. kwartaal hoort bij fasen[1], halfjaar bij fasen[2], jaar bij fasen[3].`;
const prompts=new Map([
 ['Maak de gebouwgegevens betrouwbaar','Welke verschillen tussen het gebouwenregister en de inspecties veranderen uw onderhoudsbudget of investeringskeuze?'],
 ['Breng de financiële ruimte en verplichtingen samen','Voor welk onderhoud maakt u nu geld vrij en welk uitstel is verantwoord voor de gebruikers?'],
 ['Maak duidelijk wie beslist en wie uitvoert','Welke besluiten kan de vastgoedmanager voortaan zelf nemen en wanneer is goedkeuring van het bestuur nodig?'],
 ['Maak keuzes over de toekomst van de gebouwen','Welke gebouwen blijven nodig en waar is aanpassing of afstoting beter te onderbouwen?'],
 ['Vertaal het MJOP naar een haalbaar jaarplan','Welke onderhoudsmaatregelen passen binnen de beschikbare uren en het budget?'],
 ['Maak zichtbaar wat op de locaties gebeurt','Welke verschillen tussen gepland en uitgevoerd werk vragen direct om herstel?'],
 ['Organiseer gezamenlijke besluitvorming','Over welke afweging tussen kosten en gebruikersbelang is een gezamenlijk besluit nodig?'],
 ['Bepaal welke verplichtingen nu aandacht vragen','Welke openstaande controles vragen direct om actie en wie bewaakt de opvolging?'],
 ['Leg vast welke prestaties leveranciers leveren','Welke prestaties moet de leverancier nog aantonen voordat u het werk accepteert?']
]);
function reportParts(obj,r){
  const values=fields.map(k=>typeof obj[k]==='string'?obj[k].replace(/\s+/gu,' ').replace(/\s*\(\d+(?:[.,]\d+)?\s*%\)/g,'').trim():'');
  const scored=r.rows.filter(t=>t.num);
  const lowest=Math.min(...scored.map(t=>Math.round(t.mean)));
  const ties=scored.filter(t=>Math.round(t.mean)===lowest);
  if(ties.length>1){
    const labels=new Intl.ListFormat('nl').format(ties.map(t=>t.title));
    const situation=ties.length===scored.length?'Alle thema’s scoren gelijk.':ties.length<=3?labels+' delen de laagste score.':'Meerdere thema’s delen de laagste score.';
    const risk=values[1];
    const specific=r.plan.prioriteiten?.length?r.rows[r.plan.prioriteiten[0]].reading.impact:r.plan.measure;
    values[1]=situation+' '+(/^als /i.test(risk)&&!/scor|laagst|hoogst|zwakst|sterkst/i.test(risk)&&risk.length<=240?risk:specific);
  }
  const keywords=[/mandaat|bevoegd|bestuur|beslis|taak|verantwoord/i,/gebouw|locatie|huisvesting|afstot|portefeuille/i,/budget|geld|dekking|financi|uitstel/i,/onderhoud|jaarplan|mjop|begroting/i,/herstel|uitgevoerd|melding|afwijking/i,/samen|gezamen|afdeling|afstem/i,/register|gegeven|registratie|bron/i,/verplicht|keuring|controle|energiedoel/i,/leverancier|contract|oplevering/i];
  const fallback=['Welke afwijkingen vragen om een besluit voordat u de financiële gevolgen beoordeelt?',
    'Welke maatregelen krijgen voorrang en wat zijn de gevolgen als u de overige maatregelen uitstelt?',
    'Wat is er sinds de eerste meting verbeterd en wat verandert u daarom in het volgende jaarplan?'];
  for(let i=2;i<5;i++){
    const q=values[i].split('?')[0].trim();
    const step=r.plan.steps[i-1];
    const topic=prompts.get(step.title);
    const index=r.plan.prioriteiten?.[i-1];
    if(topic&&index!==undefined&&!keywords[index].test(q)){values[i]=topic;continue}
    const concrete=step.action.toLowerCase().split(/[^a-z]+/).some(w=>w.length>=6&&q.toLowerCase().includes(w));
    if(topic&&(!concrete||/fase|bevindingen|uitkomsten/i.test(q))){values[i]=topic;continue}
    if(i===4&&step.action.includes('open herstelpunten')){
      values[i]='Hoeveel herstelpunten staan nog te lang open en welke locaties krijgen volgend jaar voorrang?';
      continue;
    }
    values[i]=!/(fase|bevindingen|uitkomsten)/i.test(q)&&q.length>=19&&q.length<=180&&/^(wie|wat|welk|waar|hoe|wanneer|in hoeverre|kan |kunnen |is |zijn |moet |heeft |hebben |op (welk|basis))/i.test(q)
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
    const parts=reportParts(obj,r);
    if(!valid(parts)){console.warn('AI format',parts?.map(p=>p.length));return stop(502)}
    return res.status(200).json({ok:true,ai:{parts,tag:signed(b.keuzes,parts)}});
  }catch{return stop(503)}
}
