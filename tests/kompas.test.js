import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import {VERSION,DEMO,CONTACT,analyse,questions,themes,codes,cleanAnswers,band,example,payload} from '../model.js';
import {assetflow,health,themeProfile,methodDetails,development,advice,management} from '../rapport.js';
import {planningRows} from '../advies.js';
import {lightOf,calculation,scoreStatus} from '../methodiek.js';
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
  assert.equal(band(60.01),2);
  for(const [i,n] of [20,40,60,80].entries()){
    assert.equal(band(n+0.49),i);
    assert.equal(band(n+0.5),i+1);
  }
  assert.deepEqual([0,21,41,61,81].map(lightOf),['Rood','Oranje','Geel','Lichtgroen','Groen']);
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
  const pdf=await PDFDocument.load(res.data);assert.equal(pdf.getPageCount(),9);
  const invalid=response();await rapport({method:'POST',body:{...scan,keuzes:[]}},invalid);assert.equal(invalid.code,400);
});
test('Voorbeeld en vaste verwijzingen gebruiken de openbare demo zonder parameters',async()=>{
  const index=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.ok(index.includes('Wat is AssetFlow?'));
  assert.ok(!index.includes('Waterlinie')&&!index.includes(DEMO));
  const block=assetflow();
  assert.equal(block.split(DEMO+'"').length-1,1);
  assert.ok(block.indexOf('AssetFlow brengt gegevens')<block.indexOf(DEMO));
  assert.ok(!block.includes('Waterlinie'));
  assert.ok(advice(analyse(sample.answers)).includes(CONTACT));
  assert.equal(new URL(DEMO).search,'');
  const doc=await PDFDocument.load(await readFile(new URL('../voorbeeldrapport.pdf',import.meta.url)));
  assert.equal(doc.getPageCount(),17);assert.ok(doc.getTitle().includes('Voorbeeld'));
  const all=doc.context.enumerateIndirectObjects().map(([,v])=>v.toString()).join(' ');
  assert.ok(all.includes(DEMO)&&all.includes(CONTACT));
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
  assert.deepEqual(stored[1].payload.niveaus.map(x=>x.score),[74,76,76]);
  assert.ok(sent[2].html.includes(CONTACT)&&sent[2].html.includes('Lichtgroen'));
  for(const mail of sent.slice(1)){
    assert.ok(mail.html.includes('Integraal eindadvies'));
    assert.ok(mail.html.includes('16 procentpunt')&&mail.html.includes('Maand 7–12'));
    assert.ok(mail.html.includes('Strategisch ·')&&mail.html.includes('Tactisch ·')&&mail.html.includes('Operationeel ·'));
    assert.ok(!mail.html.includes('tien nieuwe meldingen'));
  }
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


test('Negen thema’s, per sturingsniveau vijf vragen en 500 punten per thema',()=>{
  const r=analyse(questions.map(q=>['A','C','E'][q.layer]));
  assert.equal(r.possible,13500);
  assert.equal(r.earned,8100);
  assert.equal(r.mean,60);
  assert.equal(r.layers.length,3);
  assert.deepEqual(r.layers.map(v=>v.mean),[100,60,20]);
  assert.ok(r.layers.every(v=>v.num===45&&v.possible===4500));
  for(const t of r.rows){
    assert.equal(t.possible,1500);
    assert.deepEqual(t.layers.map(v=>v.earned),[500,300,100]);
    assert.ok(t.layers.every(v=>v.num===5&&v.possible===500));
    assert.deepEqual(t.list.map(q=>q.layer),[0,0,0,0,0,1,1,1,1,1,2,2,2,2,2]);
  }
  assert.equal(new Set(questions.map(q=>q.action)).size,135);
  assert.ok(questions.every(q=>q.action!==q.theme.action));
});
test('Hetzelfde organisatietotaal kan om ander advies vragen',()=>{
  const a=analyse(questions.map(q=>['A','C','E'][q.layer]));
  const b=analyse(questions.map(q=>['E','C','A'][q.layer]));
  assert.equal(a.mean,b.mean);
  assert.notEqual(a.balance,b.balance);
  assert.notEqual(a.rows[0].reading.improve,b.rows[0].reading.improve);
  assert.notEqual(a.advice,b.advice);
  const c=analyse(questions.map(q=>q.n===127?'E':q.n===95?'D':'A'));
  assert.equal(c.priorities[0].n,127);
  assert.equal(c.priorities[1].n,95);
  assert.match(c.priorities[0].action,/meetbron/);
  assert.equal(c.priorities[0].owner,'Contractmanager');
  assert.match(c.plan.steps[0].when,/Maand 1/);
  assert.equal(analyse(Array(135).fill('A')).priorities.length,0);
});
test('Geen score bij lege of uitgesloten groepen, geen veronderstelde sterke of zwakke punten',()=>{
  for(const code of ['-','','?']){
    const r=analyse(Array(135).fill(code));
    assert.equal(r.mean,null);
    assert.ok(r.layers.every(l=>l.mean===null));
    assert.ok(r.rows.every(t=>t.layers.every(l=>l.possible===0)));
    assert.equal(scoreStatus(r),'Geen score');
    assert.doesNotMatch(health(r),/Stoplicht · (Rood|Groen)/);
    assert.ok(!themeProfile(r,true).includes('NaN'));
  }
  const r=analyse(['A','-','?','B']);
  assert.equal(r.possible,200);assert.equal(r.earned,180);
  assert.equal(r.mean,90);assert.equal(r.partial,true);
  assert.match(r.meaning,/ontbrekende onderdelen/);
  assert.ok(!r.layers[1].num&&r.layers[1].mean===null);
});
test('Voorbeeld toont dezelfde berekening, stoplichtkleur en advies als de rapportage',()=>{
  const r=analyse(sample.answers),d=payload(sample);
  assert.equal(calculation(r),'9.900 ÷ 13.200 × 100% = 75%');
  assert.equal(d.berekening,calculation(r));
  assert.equal(d.stoplicht,'Lichtgroen');
  assert.deepEqual(d.niveaus.map(v=>v.aantal),[44,45,43]);
  assert.match(d.analyse.duiding,/16 procentpunt/);
  assert.ok(health(r).includes(d.berekening));
  assert.ok(methodDetails(r).includes('13.500'));
  assert.equal(d.themas.length,9);
  assert.equal((themeProfile(r,true).match(/Wat gaat goed/g)||[]).length,9);
  assert.equal((themeProfile(r,true).match(/Wat kan beter/g)||[]).length,9);
  assert.equal(r.plan.steps.length,4);
  for(const item of r.plan.steps){
    assert.ok(development(r).includes(item.action));
    assert.ok(item.output&&item.when&&item.owner);
  }
  assert.equal(d.analyse.vervolgstap,r.advice);
});

test('De vijf niveaus geven in gewone taal een betekenis en een volgende stap',()=>{
  const statements=new Set();
  for(const c of codes){
    const r=analyse(Array(135).fill(c));
    const page=methodDetails(r);
    assert.ok(r.grade.plain&&r.grade.next);
    assert.ok(page.includes(r.grade.plain)&&page.includes(r.grade.next));
    assert.ok(health(r).includes(r.grade.plain));
    assert.equal(r.plan.steps.length,4);
    statements.add(r.grade.plain);
  }
  assert.equal(statements.size,5);
});
test('De negen thema’s blijven verbonden met hun eigen drie niveaus en het integrale advies',()=>{
  const answers=sample.answers;
  const r=analyse(answers),a=r.plan,d=payload(sample),web=management(r);
  assert.deepEqual(a.sections.flatMap(s=>s.ids).sort((a,b)=>a-b),themes.map(t=>t.i));
  assert.deepEqual(a.sections.map(s=>s.score),['74%','76%','76%']);
  assert.deepEqual(d.analyse.samenhang.map(s=>s.tekst),a.sections.map(s=>s.text));
  assert.equal(new Set(r.rows.flatMap(t=>t.roles)).size,27);
  assert.equal((web.match(/data-act="detail:/g)||[]).length,9);
  assert.equal((themeProfile(r,true).match(/Wat vraagt dit thema op elk niveau/g)||[]).length,9);
  for(const s of a.sections)assert.ok(web.includes(s.text));
  const main=[a.decision,...a.sections.map(s=>s.text),a.guard,...a.steps.map(s=>s.action),a.issue].join(' ');
  assert.doesNotMatch(main,/vraag [0-9]|tien meldingen|werkbon|Waterlinie/i);
  assert.match(a.decision,/16 procentpunt/);
  assert.match(a.sections[0].text,/samenwerking/i);
  assert.match(a.sections[1].text,/begroting/i);
  assert.match(a.sections[2].text,/leveranciers/i);
  assert.ok(!a.questionText.includes(sample.contact.organisatie));
  assert.ok(advice(r).includes(a.issue));
});
test('Het jaarplan reageert op de verhouding tussen beleid, planning en uitvoering',()=>{
  const r=analyse(sample.answers);
  assert.equal(r.plan.route,'begroting');
  assert.match(r.plan.check,/bewijs van uitgevoerde keuringen/);
  assert.deepEqual(r.plan.steps.map(s=>s.when),['Maand 1','Maand 2–3','Maand 4–6','Maand 7–12']);
  assert.ok(r.plan.steps.every(s=>s.owner&&s.action&&s.output));
  assert.match(r.plan.follow,/twaalf maanden/);
  const routes=new Set();
  for(const t of themes){
    const c=analyse(questions.map(q=>q.theme===t?'C':'A'));
    assert.equal(c.plan.sections.length,3);
    assert.ok(c.plan.sections.some(s=>s.ids.includes(t.i)));
    assert.ok(c.plan.steps.every(s=>s.owner&&s.output&&s.action&&s.when));
    routes.add(c.plan.route);
  }
  assert.ok(routes.size>=5);
  const plans=[['A','C','E'],['C','E','A'],['E','C','A']].map(arr=>analyse(questions.map(q=>arr[q.layer])));
  assert.ok(plans.every(r=>r.mean===60));
  assert.deepEqual(plans.map(r=>r.plan.route),['uitvoering','begroting','koers']);
  assert.equal(new Set(plans.map(r=>r.plan.decision)).size,3);
  assert.equal(new Set(plans.map(r=>r.plan.steps[0].output)).size,3);
});
test('Onvoldoende gegevens geven alleen een voorstel voor informatieverzameling',()=>{
  const r=analyse(['A','B','A']);
  assert.equal(r.plan.type,'aanvullen');
  assert.deepEqual(r.plan.steps.map(s=>s.when),['Week 1','Week 2','Week 3','Week 4']);
  assert.doesNotMatch(r.plan.decision,/procentpunt|stevige basis/);
  assert.equal(r.rows[1].roles[0],'Verzamel eerst informatie.');
  const limited=analyse(questions.map(q=>[0,1,5].includes(q.theme.i)?'-':'A'));
  assert.equal(limited.plan.limited,true);
  assert.match(limited.plan.sections[0].text,/buiten de beoordeling/);
  assert.deepEqual(limited.rows[0].roles,Array(3).fill('Buiten de beoordeling.'));
});
test('Beperkte dekking, aantoonbaar beheer en ontbrekend bewijs hebben een eigen vervolg',()=>{
  const a=Array(135).fill('A');
  assert.equal(analyse(a).plan.type,'behouden');
  assert.equal(analyse(['A']).plan.type,'aanvullen');
  assert.equal(analyse(a.map((c,i)=>i%15<5?'?':c)).plan.type,'aanvullen');
  assert.equal(analyse(a.map((c,i)=>i<8?'?':c)).plan.type,'aanvullen');
  a[118]='?';
  const r=analyse(a);
  assert.equal(r.mean,100);assert.equal(r.plan.type,'controleren');
  assert.match(r.plan.check,/bewijs van uitgevoerde keuringen/);
  assert.match(r.plan.steps[0].action,/open punten/);
  assert.doesNotMatch(r.plan.check,/niet uitgevoerd/);
});
test('Het korte eindadvies heeft drie pagina’s en uitsluitend een openbare contactlink',async()=>{
  for(const keuzes of [sample.answers,cleanAnswers(['A']),...codes.map(c=>Array(135).fill(c))]){
    const res=response();
    await rapport({method:'POST',body:{...scan,keuzes,beknopt:true,notes:{1:'verborgen'},score:0}},res);
    assert.equal(res.code,200);
    assert.match(res.headers['Content-Disposition'],/advies/);
    const doc=await PDFDocument.load(res.data);
    assert.equal(doc.getPageCount(),3);
    const links=doc.context.enumerateIndirectObjects().map(([,v])=>v.toString()).join(' ');
    assert.ok(links.includes(CONTACT)&&!links.includes(DEMO)&&!links.includes('?vraag='));
  }
  const doc=await PDFDocument.load(await readFile(new URL('../voorbeeldadvies.pdf',import.meta.url)));
  assert.equal(doc.getPageCount(),3);
  assert.match(doc.getTitle(),/Voorbeeld.*Eindadvies/);
});

test('Bewerkbare planning neemt de inhoud van het rapport over zonder contactgegevens',()=>{
  const r=analyse(sample.answers),rows=planningRows(r.plan);
  assert.equal(rows[1][0],'Direct');
  assert.equal(rows.at(-1)[1],'Na 12 maanden');
  assert.ok(rows.every(row=>row.length===11));
  assert.ok(r.plan.steps.every(s=>rows.some(row=>row[1]===s.when&&row[3]===s.owner&&row[5]===s.output)));
  assert.ok(!JSON.stringify(rows).includes(sample.contact.organisatie));
  assert.ok(development(r).includes('data-act="planning"'));
  const early=planningRows(analyse(['C']).plan);
  assert.equal(early.at(-1)[1],'Na de werksessies');
  assert.equal(early.length,6);
});
