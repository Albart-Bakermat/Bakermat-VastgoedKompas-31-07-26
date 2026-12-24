import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import {VERSION,DEMO,analyse,questions,themes,codes,cleanAnswers,band,example,payload} from '../model.js';
import {readScan} from '../api/_scan.js';
import rapport from '../api/rapport.js';
import lead from '../api/lead.js';
import result from '../api/result.js';
import stats from '../api/stats.js';
import submissions from '../api/submissions.js';
import exportCSV from '../api/export.csv.js';

function response(){
  return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},
    send(data){this.data=data},json(data){this.data=data}};
}
const contact={naam:'Test & Co',email:'synthetisch@example.invalid',organisatie:'Organisatie A'};
const sample=example();
const scan={...contact,versie:VERSION,keuzes:sample.answers,datum:sample.date};
test('Negen herkenbare thema’s met elk vijftien vragen en vijf verschillende opties',()=>{
  assert.equal(questions.length,135);
  assert.equal(themes.length,9);
  assert.equal(new Set(questions.map(q=>q.prompt)).size,135);
  for(const t of themes)assert.equal(questions.filter(q=>q.theme===t).length,15);
  for(const q of questions){assert.equal(q.options.length,5);assert.equal(new Set(q.options).size,5);assert.ok(q.prompt.endsWith('?'))}
});
test('Alle scorebanden behouden de schaal van het oorspronkelijke Kompas',()=>{
  for(const [i,c] of codes.entries()){
    const r=analyse(Array(135).fill(c));
    assert.equal(r.mean,100-20*i);assert.equal(r.done,135);assert.equal(r.partial,false);
    assert.ok(r.rows.every(t=>t.mean===r.mean));assert.equal(band(r.mean),4-i);
  }
  assert.equal(band(60.01),3);
});
test('Weging per vraag. Open, onbekend en niet van toepassing zijn verschillende uitkomsten',()=>{
  const answers=cleanAnswers(['A','?','-','B']);answers[16]='E';
  const r=analyse(answers);
  assert.equal(r.mean,200/3);assert.equal(r.rows[0].mean,90);
  assert.equal(r.open,130);assert.equal(r.unknown,1);assert.equal(r.excluded,1);assert.equal(r.num,3);
  assert.equal(r.partial,true);assert.equal(r.rows[2].mean,null);
  assert.equal(analyse(['-','?']).mean,null);assert.throws(()=>payload({...sample,answers:[]}));
  assert.equal(analyse([...Array(134).fill('A'),'-']).partial,false);
});
test('Onbekend bewijs blijft zichtbaar bij een score van 100%',()=>{
  const answers=Array(135).fill('A');answers[118]='?';
  const r=analyse(answers);
  assert.equal(r.mean,100);assert.equal(r.verification[0].n,119);assert.equal(r.priorities[0].n,119);
  answers[118]='A';assert.equal(analyse(answers).actions.length,0);
});
test('Een herberekening gebruikt alleen toegestane codes en geen lokale notities',()=>{
  const d=readScan({...scan,score:1,context:sample.context,notes:{1:'privé'}},{forMail:true});
  assert.equal(d.score,75);assert.equal(d.ingevuld,132);assert.equal(d.antwoorden.length,135);
  assert.equal(d.context,undefined);assert.equal(d.notes,undefined);assert.equal(d.voorbeeld,false);
  for(const invalid of [{versie:'0'},{keuzes:[]},{keuzes:Array(135).fill('?')},{keuzes:Array(135).fill('Z')},{datum:'morgen'},{email:''},{voorbeeld:true}])
    assert.equal(readScan({...scan,...invalid},{forMail:true}),null);
});
test('Pdf van deelresultaat, inclusief bijzonder teken, zonder opslag of e-mail',async()=>{
  const res=response();
  await rapport({method:'POST',body:{...scan,naam:'Test Zoë ė',keuzes:cleanAnswers(['B'])}},res);
  assert.equal(res.code,200);assert.equal(res.headers['Content-Type'],'application/pdf');
  assert.match(res.headers['Cache-Control'],/no-store/);
  const pdf=await PDFDocument.load(res.data);assert.equal(pdf.getPageCount(),3);
  const invalid=response();await rapport({method:'POST',body:{...scan,keuzes:[]}},invalid);assert.equal(invalid.code,400);
});
test('Voorbeeld en vaste verwijzingen gebruiken de openbare demo zonder parameters',async()=>{
  const index=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.equal(index.split(DEMO+'"').length-1,2);
  assert.equal(new URL(DEMO).search,'');
  const doc=await PDFDocument.load(await readFile(new URL('../voorbeeldrapport.pdf',import.meta.url)));
  assert.equal(doc.getPageCount(),11);assert.ok(doc.getTitle().includes('Voorbeeld'));
  const all=doc.context.enumerateIndirectObjects().map(([,v])=>v.toString()).join(' ');
  assert.ok(all.includes(DEMO));
});
test('Volledige verwerking met nagebootste e-mail en database. Geen externe verbinding',async t=>{
  const saved={...process.env};
  Object.assign(process.env,{RESEND_API_KEY:'fake',MAIL_FROM:'bakermat@example.invalid',LEAD_TO_EMAIL:'beheer@example.invalid',SEND_VISITOR_COPY:'true',SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'fake',ADMIN_TOKEN:'test'});
  t.after(()=>{for(const k of Object.keys(process.env))if(!(k in saved))delete process.env[k];Object.assign(process.env,saved)});
  const sent=[],stored=[];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    if(url==='https://api.resend.com/emails')sent.push(JSON.parse(options.body));
    else if(url.startsWith('https://test.invalid/')){
      if(options.method==='POST')stored.push(JSON.parse(options.body));
    }else throw Error('Onverwachte koppeling');
    return {ok:true,json:async()=>stored};
  });
  const a=response(),b=response();
  await lead({method:'POST',body:{...contact,versie:VERSION}},a);
  await result({method:'POST',body:{...scan,context:sample.context,notes:{1:'afgeschermd'}}},b);
  assert.equal(a.code,200);assert.equal(b.code,200);assert.equal(b.data.pdfAttached,true);
  assert.equal(stored.length,2);assert.equal(sent.length,3);assert.ok(sent[2].html.includes(DEMO));
  assert.equal(stored[1].payload.score,75);assert.equal(stored[1].payload.notes,undefined);
  assert.ok(!JSON.stringify(sent).includes('afgeschermd'));
  assert.ok(sent[1].html.includes('Test &amp; Co'));
  const bad=response();await result({method:'POST',body:{...scan,voorbeeld:true}},bad);
  assert.equal(bad.code,400);assert.equal(sent.length,3);
  const req={headers:{'x-admin-token':'test'},query:{}};
  for(const handler of [stats,submissions,exportCSV]){
    const empty=response();await handler({headers:{},query:{}},empty);assert.equal(empty.code,401);
    const ok=response();await handler(req,ok);assert.equal(ok.code,200);
    if(handler===stats)assert.equal(ok.data.gemiddeldeScore,75);
    if(handler===exportCSV)assert.match(ok.data,/2026\.12/);
  }
});

