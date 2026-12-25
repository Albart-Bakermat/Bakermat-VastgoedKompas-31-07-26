import {planningRows} from './advies.js';
import {VERSION, codes, questions, themes, analyse, cleanAnswers, labelOf, percent, example} from './model.js';
import {method,layers,calculation} from './methodiek.js';
import {assetflow,methodDetails,introduction,health,levelProfile,themeProfile,advice,management,development} from './rapport.js';
import {icon} from './assets/icons.js';

const $ = id=> document.getElementById(id);
const app=$('app'), dialog=$('dialog'), homeHTML=app.innerHTML;
const key='bakermat-kompas-'+VERSION;
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(act,text,css='',symbol='',extra='')=>`<button type="button" class="${css}" data-act="${act}" ${extra}>${symbol?icon(symbol):''}${text}</button>`;
const closeButton=act=>button(act,icon('X'),'close plain','','aria-label="Sluiten"');
const track=(n,color='')=>`<span class="track"><i class="${color}" style="width:${n}%"></i></span>`;
const date=s=>new Date(s).toLocaleDateString('nl-NL',{year:'numeric',month:'long',day:'numeric',timeZone:'Europe/Amsterdam'});
const inFrame=window.top!==window.self;
if(inFrame)document.documentElement.classList.add('embedded');
let mine=null,sample=false,fixture=null,page='home',current=0,filter='action',starting=false,sending=false,timer,storageOK=true;
try{
  const saved=JSON.parse(sessionStorage.getItem(key));
  if(saved?.contact?.email && saved?.answers?.length===questions.length && Number.isFinite(Date.parse(saved.date))){
    mine={...saved,answers:cleanAnswers(saved.answers),context:saved.context||{},notes:saved.notes||{}};
  }
}catch{storageOK=false}
function save(){
  if(!mine||sample)return;
  try{sessionStorage.setItem(key,JSON.stringify(mine))}catch{storageOK=false}
}
const active=()=>sample?fixture:mine;
const stats=()=>analyse(active().answers);
function jumpTop(){
  if(inFrame)document.documentElement.scrollIntoView({block:'start',behavior:'instant'});
  else window.scrollTo(0,0);
}
function toast(msg){
  clearTimeout(timer);
  $('toast').textContent=msg;
  timer=setTimeout(()=>$('toast').textContent='',4500);
}
function modal(title,body){
  dialog.innerHTML=`<div class="row"><h2 id="dialogtitle">${esc(title)}</h2>${closeButton('close')}</div>${body}`;
  if(inFrame)jumpTop();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function home(){
  page='home';sample=false;app.innerHTML=homeHTML;
  $('start').innerHTML=icon('ClipboardCheck')+(mine?'Hervat de scan':'Start de scan');
  $('example').insertAdjacentHTML('afterbegin',icon('FileText'));
  const r=analyse(mine?.answers);
  $('guide').innerHTML=`<span>${icon('Layers')}9 thema’s</span><span>${icon('ListChecks')}${mine?r.done+' van ':''}135 vragen</span><a href="/voorbeeldadvies.pdf" target="_blank" rel="noopener noreferrer">${icon('FileDown')}Voorbeeldadvies (3 pagina’s)</a>${button('help','Werkwijze en score','plain push','CircleHelp')}`;
  $('method').innerHTML=introduction();
  $('asset-info').innerHTML=assetflow();
  $('themes').innerHTML=r.rows.map(t=>button('about:'+t.i,`<i>${icon(t.icon)}</i><span><b>${t.title}</b><small>${t.sub}${mine?' · '+t.done+'/15':''}</small></span>`,'tile')).join('');
  if(inFrame)$('guide').insertAdjacentHTML('beforeend',`<a class="small" target="_blank" rel="noopener noreferrer" href="/">Open op volledig scherm</a>`);
}
function help(){
  modal('Zo werkt de gezondheidsscore',`<p>${method.subject}</p>
    <p>Beoordeel wat nu in de praktijk gebeurt. Bespreek de antwoorden met collega’s en gebruik een recent document als onderbouwing. Kies ‘Onbekend’ als informatie ontbreekt. Uw voortgang blijft in dit tabblad zolang de browser dat toestaat.</p>
    ${layers.map(l=>`<p><b>${l.name} · ${l.field}</b><br>${l.question}</p>`).join('')}
    ${methodDetails(active()?stats():null)}
    <h3>Uw gegevens</h3><p>Bij de start deelt u uw contactgegevens met Bakermat. U kunt uw antwoorden en score later zelf delen of bij de start kiezen voor eenmalige verzending van het ingevulde rapport. Een pdf-download wordt apart verwerkt, zonder opslag of e-mail. Het voorbeeld gebruikt fictieve gegevens. De AssetFlow-demo opent afzonderlijk en ontvangt geen antwoorden.</p>
    <p class="small">Vragenlijst ${VERSION} · De vraagteksten en een deel van de antwoordkeuzes zijn herzien. Vergelijk uitkomsten met een eerdere versie per vraag.</p>
    <div class="actions">${button('close','Sluiten','primary')}${button('assetflow','Wat is AssetFlow?','soft')}</div>`);
}
function overview(i){
  const t=themes[i];
  modal(t.title,`<p>${t.sub}. U beantwoordt per niveau vijf vragen over strategie, planning en uitvoering.</p><h3>Houd bij de hand</h3><p>${esc(t.source)}.</p>
    <details class="line"><summary>Bekijk de 15 vragen</summary><ol start="${i*15+1}">${questions.filter(q=>q.theme===t).map(q=>`<li>${q.i%5===0?'<strong>'+layers[q.layer].name+'</strong><br>':''}${esc(q.prompt)}</li>`).join('')}</ol></details>
    <div class="actions">${button('start:'+i,'Begin met dit thema','primary','ClipboardCheck')}${button('close','Terug')}</div>`);
}
function start(i){
  const idx=mine?mine.answers.findIndex((v,j)=>!v&&(i==null||Math.floor(j/15)===i)):-1;
  current=idx>=0?idx:(i||0)*15;
  if(mine){sample=false;go(idx<0&&i==null?'report':'scan');return}
  modal('Start het VastgoedKompas',`<p>${i==null?'U start met organisatie en capaciteit.':'U start met '+themes[i].title+'.'} Beoordeel hoe uw organisatie beleid, planning en uitvoering met elkaar verbindt. U kunt steeds van thema wisselen.</p>
    <details class="method-box before-start"><summary>Hoe ontstaat uw gezondheidsscore?</summary><p>${method.subject}</p>${methodDetails()}</details>
    <form id="lead">
      <label class="field">Naam<input required autocomplete="name" name="naam" maxlength="96" placeholder="Uw naam" pattern=".*\\S.*"></label>
      <label class="field">Zakelijk e-mailadres<input required autocomplete="email" type="email" pattern=".+@.+[.].+" name="email" maxlength="180" placeholder="naam@organisatie.nl"></label>
      <label class="field">Organisatie (optioneel)<input autocomplete="organization" name="organisatie" maxlength="120" placeholder="Uw organisatie"></label>
      <label class="check"><input type="checkbox" required name="toestemming"><span>Bakermat Vastgoedmanagement mag mijn contactgegevens ontvangen en gebruiken voor opvolging van de scan.</span></label>
      <label class="check"><input type="checkbox" name="automatisch"><span>Stuur mijn antwoorden en score eenmalig naar Bakermat zodra ik het rapport met alle 135 vragen ingevuld open. <strong>Optioneel.</strong> U kunt het rapport ook zelf delen.</span></label>
      <div class="error" role="alert"></div><button class="primary" type="submit">Start met de vragen</button>
    </form>
    <p class="small">Eerst rondkijken? ${button('example','Bekijk het fictieve voorbeeld','plain')}</p>`);
}
async function send(path,body){
  const response=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body)});
  if(!response.ok)throw Error('Verwerking mislukt');
  const data=await response.json();
  if(data.ok!==true)throw Error('Geen ontvangstbevestiging');
  return data;
}
dialog.addEventListener('submit',async e=>{
  e.preventDefault();const form=e.target;
  if(form.id!=='lead'||starting)return;
  const fields=new FormData(form),contact={naam:fields.get('naam').trim(),email:fields.get('email').trim(),organisatie:fields.get('organisatie').trim()};
  if(!contact.naam||!contact.email||!fields.has('toestemming'))return;
  starting=true;
  const submit=form.querySelector('button[type=submit]');
  submit.disabled=true;submit.textContent='Even geduld…';
  const date=new Date().toISOString();
  try{
    await send('lead',{...contact,bron:'Bakermat VastgoedKompas',versie:VERSION,pagina:location.origin+location.pathname,datum:date});
    mine={contact,date,answers:cleanAnswers([]),context:{},notes:{},revision:0,autoShare:fields.has('automatisch')};
    sample=false;save();dialog.close();go('scan');
  }catch{
    form.querySelector('.error').textContent='Uw aanmelding is niet bevestigd. Controleer uw verbinding en probeer het opnieuw of neem contact op via info@bakermatvm.nl.';
    submit.disabled=false;submit.textContent='Opnieuw proberen';
  }finally{starting=false}
});
const pages={dashboard:'Overzicht',scan:'Vragenlijst',review:'Antwoorden',plan:'Verbeteragenda',context:'Uitgangspunten',report:'Rapport'};
function nav(label,act,symbol,isActive){
  return button(act,label,isActive?'selected':'',symbol,isActive?'aria-current="page"':'');
}
function shell(r){
  const s=active(),label=sample?'Fictief voorbeeld':s.contact.organisatie||'Mijn scan';
  return `<div class="shell">
    <div class="mask" data-act="menu"></div>
    <aside class="side" id="side">
      ${closeButton('menu')}
      <button class="brand" data-act="home" aria-label="Naar de startpagina"><img src="/assets/bakermat-logo-donker.svg" alt="Bakermat Vastgoedmanagement"><b>Vastgoed<span>Kompas</span></b></button>
      <nav aria-label="VastgoedKompas">
        ${nav('Overzicht','dashboard','LayoutDashboard',page==='dashboard')}
        <div class="overline">Thema’s · <span id="navcount">${r.done}</span> / 135</div>
        ${r.rows.map(t=>nav(t.title,'theme:'+t.i,t.icon,page==='scan'&&Math.floor(current/15)===t.i)).join('')}
        <div class="overline">Uitkomst</div>
        ${nav('Alle antwoorden','review:all','ListChecks',page==='review')}
        ${nav('Verbeteragenda','plan','Target',page==='plan')}
        ${nav('Uitgangspunten','context','BookOpen',page==='context')}
        ${nav('Rapport','report','FileText',page==='report')}
        ${nav('Startpagina','home','Building2')}
      </nav>
      <div class="sidefoot">${button('assetflow','Wat is AssetFlow?','','CirclePlay')}<span>Vragenlijst ${VERSION}</span></div>
    </aside>
    <main>
      <header class="top">
        ${button('menu',icon('Menu'),'menu plain','','aria-label="Navigatie" aria-expanded="false" aria-controls="side"')}
        <b class="origin">${esc(label)}</b><span class="sep">/</span><span class="breadcrumb">${pages[page]}</span>
        ${button('search','<span class="mobile-hide">Zoeken</span>','push plain','Search','aria-label="Zoek een vraag"')}
        ${button('help','<span class="mobile-hide">Uitleg</span>','plain','CircleHelp','aria-label="Uitleg"')}
        ${sample?button('home','Sluit voorbeeld','soft'):button('report','Rapport','primary')}
      </header>
      ${!sample&&s.autoShare?`<div class="notice-share no-print">Bij het openen van het volledig ingevulde rapport deelt u uw antwoorden en score eenmalig met Bakermat. ${button('manual','Automatisch delen uitzetten','plain')}</div>`:''}
      <article class="content" id="content"></article>
    </main>
  </div>`;
}
const heading=(title,desc,btn='')=>`<div class="titlebar"><div><h1 tabindex="-1">${esc(title)}</h1>${desc?`<p>${esc(desc)}</p>`:''}</div>${btn}</div>`;
const btnNext=(r)=>r.open?button('continue',r.done?'Ga verder':'Begin met de vragen','primary','ClipboardCheck'):button('report','Naar rapport','primary','FileText');
function switcher(t){
  return t.list.map(q=>button('q:'+q.i,q.i%15+1,(q.code==='?'?'warn':q.code==='-'?'grey':q.code?'soft':'')+(q.i===current?' selected':''),'',`aria-label="Vraag ${q.n} · ${q.value===null?q.text:'antwoord '+q.code}" ${q.i===current?'aria-current="step"':''}`)).join('');
}
function question(r){
  const q=r.items[current],t=r.rows[q.theme.i];
  const answer=(c,label,other=false)=>`<label class="answer ${other?'other':''}"><input type="radio" name="choice" value="${c}" ${q.code===c?'checked':''}>${other?'':'<b>'+c+'</b>'}<span>${esc(label)}</span></label>`;
  return heading(t.title,'Thema '+(t.i+1)+' van 9 · '+layers[q.layer].name+' · '+layers[q.layer].field,button('dashboard','Overzicht','soft','LayoutDashboard'))+`
    <div class="split scan">
      <section class="card">
        <div class="splitline"><b class="overline">Vraag ${q.n} van 135</b><span class="small" id="counter" aria-live="polite">${r.done} ingevuld</span></div>
        <div class="progress" id="progress">${track(100*r.done/135)}</div>
        <fieldset class="question"><legend tabindex="-1">${esc(q.prompt)}</legend>
          ${q.options.map((v,j)=>answer(codes[j],v)).join('')}
          <div class="pair">${answer('?','Onbekend',true)}${answer('-','Niet van toepassing',true)}</div>
        </fieldset>
        <details><summary>Bron of toelichting toevoegen</summary>
          <label class="field">Notitie voor uw eigen werkdocument<textarea data-note="${current}" maxlength="420" placeholder="Bijvoorbeeld document, versie, peildatum of reden voor uitsluiting">${esc(active().notes[current])}</textarea></label>
          <p class="small">Blijft in dit tabblad. Vermijd persoonsgegevens.</p>
        </details>
        <div class="actions line" style="margin-top:16px">
          ${button(current?'q:'+(current-1):'dashboard',current?'Vorige':'Overzicht')}
          ${button('clear','Wis keuze','plain','','id="clear" '+(!q.code?'disabled':''))}
          ${button(current===134?'report':'q:'+(current+1),current===134?'Bekijk rapport':current%15===14?'Volgend thema':'Volgende','primary push')}
        </div>
      </section>
      <div class="stack">
        <section class="card">
          <h2>Dit thema</h2><p class="small" id="themeCount">${t.done} van 15 ingevuld · ${layers[q.layer].name}, vraag ${q.i%5+1} van 5</p>
          <div id="switch" class="switch">${switcher(t)}</div>
          <div class="small">Groen is beoordeeld, geel is onbekend en grijs is niet van toepassing.</div>
          ${button('review:open','Bekijk open vragen','plain')}
        </section>
        <section class="card"><div class="row"><span class="icon">${icon('BookOpen')}</span><h2>Ter controle</h2></div>
          <p>${esc(q.source)}.</p><p class="small">Overleg zo nodig met de ${esc(q.owner.toLowerCase())}. Kies ‘Onbekend’ als informatie ontbreekt.</p></section>
        <p class="small">${sample?'U oefent met fictieve gegevens. Uw eigen scan blijft bewaard.':storageOK?'Uw voortgang blijft bewaard in dit tabblad.':'Dit venster kan uw antwoorden niet bewaren na vernieuwen. Houd het open.'}</p>
      </div>
    </div>`;
}
function metric(title,value,note,act,symbol){
  return button(act,`<span class="row">${icon(symbol)}${title}</span><strong>${value}</strong><small>${esc(note)}</small>`,'metric');
}
function signal(q,full=false){
  return `<div class="line"><div class="splitline"><span class="tag ${q.code==='?'||q.value<=40?'warn':'grey'}">${q.code==='?'?'Onbekend':q.value+' punten'}</span><small>${layers[q.layer].name} · Vraag ${q.n}</small></div>
    <h3 style="margin-top:9px">${esc(full?q.prompt:q.theme.title)}</h3>
    ${full?`<p><b>Uw antwoord</b> · ${esc(q.text)}</p>`:''}
    <p>${esc(q.action)}</p>
    ${full?`<p class="small"><b>Te controleren</b> · ${esc(q.source)}.</p>
      ${active().notes[q.i]?`<p class="note wraptext">${esc(active().notes[q.i])}</p>`:''}`:''}
    <div class="splitline"><small>Voorstel · ${esc(q.owner)}</small>${button('q:'+q.i,'Bekijk vraag','plain')}</div></div>`;
}
let aiBusy=null;
function aiCard(r,s){
  if(sample)return '<div id="aiExample" hidden class="note no-print">Na uw eigen scan kunt u een aanvullende AI-analyse aanvragen. Dit voorbeeld gebruikt geen AI.</div>';
  if(s.ai?.parts?.length===5){
    const labels=['Bestuurlijk advies','Samenhang en risico’s','Binnen 3 maanden','Binnen 6 maanden','Binnen 12 maanden'];
    return `<section class="card" id="aiPanel"><div class="overline">Aanvullende AI-analyse</div><h2>Van besluit naar uitvoering</h2>
      <p>Bespreek deze AI-interpretatie met uw team. Controleer de aannames voordat u besluiten neemt. Uw scores en prioriteiten blijven leidend.</p>
      ${labels.map((l,i)=>'<h3>'+l+'</h3><p>'+esc(s.ai.parts[i])+'</p>').join('')}
      <p class="note no-print">Beide pdf’s bevatten deze aanvulling. Bij wijziging van een antwoord vervalt de analyse.</p>
      <div class="actions no-print">${button('pdfShort','Advies met AI-analyse','primary','FileDown')}${button('clearAI','AI-analyse verwijderen','soft')}</div></section>`;
  }
  if(r.open||r.plan.limited||r.rows.some(t=>!t.num))return '';
  return `<section id="aiPanel" class="card no-print" hidden><div class="overline">Optioneel</div><h2>Wat betekenen de resultaten voor uw organisatie?</h2>
    <p>Laat AI de samenhang tussen de negen thema’s toelichten. U krijgt een bestuurlijk advies en concrete beslismomenten na 3, 6 en 12 maanden.</p>
    <p>Met de knop hieronder geeft u toestemming om uw samengevatte scores en standaardadvies door OpenAI te laten analyseren. Naam, organisatie, contactgegevens, losse antwoorden en notities gaan niet naar OpenAI. U kunt het gewone rapport zonder AI downloaden.</p>
    <div class="actions">${button('askAI','Geef toestemming en maak AI-analyse','soft','',aiBusy===s?'disabled':'')}</div><p id="aiStatus" role="status">${aiBusy===s?'Analyse wordt gemaakt…':''}</p></section>`;
}
async function showAI(){
  const panel=$('aiExample')||$('aiPanel');
  if(!panel?.hidden)return;
  try{
    const response=await fetch('/api/ai-report',{cache:'no-store'});
    if(response.ok&&(await response.json()).enabled===true)panel.hidden=false;
  }catch{}
}
async function askAI(el){
  const s=mine;
  if(sample||!s||aiBusy||s.ai||page!=='report')return;
  const revision=s.revision;
  aiBusy=s;el.disabled=true;
  $('aiStatus').textContent='Analyse wordt gemaakt…';
  try{
    const {ai}=await send('ai-report',{versie:VERSION,keuzes:s.answers,toestemming:true});
    if(mine!==s||revision!==s.revision||ai?.parts?.length!==5)return;
    s.ai=ai;
    try{sessionStorage.setItem(key,JSON.stringify(s))}catch{storageOK=false}
    if(!sample&&page==='report'){go('report');$('aiPanel')?.scrollIntoView({block:'center'})}
  }catch{
    if(!sample&&s===mine&&revision===s.revision&&$('aiStatus')){
      $('aiStatus').textContent='De AI-analyse is nu niet beschikbaar. Uw gewone advies en pdf’s blijven beschikbaar.';
    }
  }finally{
    aiBusy=null;
    const btn=$('aiPanel')?.querySelector('[data-act="askAI"]');
    if(btn)btn.disabled=false;
  }
}
function dashboard(r,report=false){
  const s=active();
  const headingText=report?(!r.num?'Uw rapport':r.plan.limited?'Voorlopig advies':'Uw eindadvies'):'Gezondheid van uw vastgoedorganisatie';
  const desc=[sample?'Voorbeeldrapport · fictief':'Zelfbeoordeling',s.contact.organisatie,date(s.date)].filter(Boolean).join(' · ');
  const more=report?`<div class="actions">${button('pdfShort',s.ai?'Advies met AI-analyse':'Advies (3 pagina’s)','primary','FileDown',r.num?'':'disabled')}${button('pdf','Volledig rapport','soft','FileDown',r.num?'':'disabled')}${!sample?button('send',s.sent===s.revision?'Opnieuw delen':'Rapport delen','soft','Send',r.num?'':'disabled'):button('start',mine?'Hervat eigen scan':'Start eigen scan','soft')}</div>`:btnNext(r);
  return `<div class="printinfo">Bakermat VastgoedKompas · ${VERSION}</div>`+heading(headingText,desc,more)+`
  <div class="stack">
    ${report?'<div id="pdfReady" class="note no-print" role="status" hidden></div>':''}
    ${sample?'<div class="note no-print">Wijzig een antwoord om te zien hoe de score en het advies veranderen. Uw eigen scan blijft apart.</div>':''}
    ${report&&!sample?`<div class="note no-print">${s.sent===s.revision?'Deze versie is gedeeld met Bakermat.':r.num?'Kies ‘Rapport delen’ om de antwoorden en het resultaat met Bakermat te delen. Uw notities en uitgangspunten blijven in dit tabblad.':'Kies minstens één inhoudelijk antwoord (A t/m E) om een rapport te maken.'}</div>`:''}
    ${report&&r.num?management(r)+development(r)+advice(r)+aiCard(r,s)+`<div class="report-break"><h2>Onderbouwing van uw advies</h2><p>Bekijk de berekening en de opdrachten per thema op strategisch, tactisch en operationeel niveau.</p></div>`:''}
    ${health(r)}
    ${r.verification.length?`<div class="note warn"><strong>Onderbouwing van de controles</strong><p>${r.plan.check}</p>
      <div class="actions">${r.verification.map(q=>button('q:'+q.i,({103:'Certificaten',111:'Energieverplichtingen',119:'Keuringsbewijs'})[q.n]+' · vraag '+q.n)).join('')}</div></div>`:''}
    ${!report&&r.num?`<section class="card"><div class="overline">${r.plan.limited?'Voorlopig advies':'Integraal eindadvies'}</div><h2>${r.plan.title}</h2><p>${r.plan.decision}</p><div class="actions line">${button('report','Bekijk het stappenplan','primary','FileText')}</div></section>`:''}
    ${levelProfile(r)}
    ${themeProfile(r,report)}
    <div class="metrics report-filters no-print">
      ${metric('Met score',r.num+' / 135',r.done+' keuzes gemaakt','review:rated','ClipboardCheck')}
      ${metric('Onbekend',r.unknown,'Nog na te vragen','review:unknown','CircleHelp')}
      ${metric('Open vragen',r.open,'Nog in te vullen','review:open','CircleDashed')}
      ${metric('Niet van toepassing',r.excluded,'Buiten de berekening','review:na','ListChecks')}
    </div>
    <details class="card method-box no-print"><summary>Hoe is deze gezondheidsscore berekend?</summary>${methodDetails(r)}</details>
    <section class="card"><div class="splitline"><h2>Uw uitgangspunten</h2>${button('context','Bekijk en bewerk','plain','PenLine')}</div>
      <p class="wraptext">${esc(s.context.goal||'Noteer de organisatiedoelen, de behoefte aan ruimte en de huidige kosten en uren voor een gesprek over uw huisvestingsplan.')}</p>
      ${s.context.need?`<p class="wraptext"><b>Huisvestingsvraag</b> · ${esc(s.context.need)}</p>`:''}
      ${s.context.choice?`<p class="wraptext"><b>Te vergelijken</b> · ${esc(s.context.choice)}</p>`:''}
      <div class="actions line no-print">${r.actions.length?button('plan','Bekijk alle verbeteracties','soft','ListChecks'):r.open?btnNext(r):button('review:all','Bekijk antwoorden','soft')}</div>
    </section>
    ${assetflow()}
    <div class="actions no-print">
      ${button('review:all','Bekijk alle antwoorden','soft','ListChecks')}
      ${!report?button('report','Naar rapport','primary','FileText'):button('dashboard','Overzicht')}
      ${sample?button('home','Sluit voorbeeld','plain push'):button('reset','Scan wissen','plain push','Trash2')}
    </div>
    <small>Vragenlijst ${VERSION} · De uitkomst is een zelfbeoordeling. Controle van bronnen blijft nodig. Deze scan stelt geen wettelijke naleving vast.</small>
  </div>`;
}
const filters={all:['Alles',q=>true],rated:['Met score',q=>q.value!==null],unknown:['Onbekend',q=>q.code==='?'],na:['N.v.t.',q=>q.code==='-'],open:['Open',q=>!q.code]};
function review(r){
  const list=r.items.filter(filters[filter][1]);
  return heading('Antwoorden','Bekijk uw keuzes of ga direct naar een open vraag.',btnNext(r))+`<section class="card"><div class="review">
    ${Object.entries(filters).map(([id,[label,test]])=>button('review:'+id,label+' · '+r.items.filter(test).length,id===filter?'selected':'','',`aria-pressed="${filter===id}"`)).join('')}
    </div>
    ${list.map(q=>`<div class="line"><div class="splitline"><span class="overline">${esc(q.theme.title)} · ${layers[q.layer].name} · Vraag ${q.n}</span>${button('q:'+q.i,q.code?'Wijzig':'Invullen','plain')}</div>
      <h3>${esc(q.prompt)}</h3><p>${q.value===null?'':q.code+' · '}${esc(q.text)}</p></div>`).join('')||'<p>Er zijn geen vragen met deze status.</p>'}
    </section>`;
}
function plan(r){
  return heading('Verbeteragenda','Bespreek deze voorstellen met de verantwoordelijke collega’s.',button('csv','Download actielijst','primary','Download',r.actions.length?'':'disabled'))+`
    <div class="stack">${development(r)}<div class="note">Hieronder staan de aandachtspunten per thema, van laag naar hoog. Ze onderbouwen de prioriteiten voor de hele organisatie.</div>
    <section class="card action-list"><h2>Per thema uitgelicht</h2>${r.priorities.map(q=>signal(q,true)).join('')||'<p>'+esc(r.next)+'</p>'}</section>
    ${r.actions.length>r.priorities.length?`<details class="card"><summary>Overige aandachtspunten (${r.actions.length-r.priorities.length})</summary>${r.actions.filter(q=>!r.priorities.includes(q)).map(q=>signal(q,true)).join('')}</details>`:''}
    ${assetflow()}</div>`;
}
const sections=[
  ['Strategisch huisvestingsplan', [
    ['scope','Portefeuille of locaties'],['responsible','Verantwoordelijke rol'],['goal','Welk organisatiedoel wilt u bereiken, en wanneer?'],['policy','Welke beleidskeuzes zijn al vastgesteld?'],
    ['need','Hoe verandert de behoefte aan ruimte of capaciteit?'],['risk','Welk risico verdient nu aandacht?'],['maintenance','Welk onderhoud is nodig?'],['energy','Welke verduurzaming wilt u combineren met onderhoud?'],
    ['finance','Welke financiële ruimte en grenzen zijn er?'],['choice','Welke alternatieven wilt u vergelijken?'],['source','Bron van het beleid, versie en peildatum']]],
  ['Nulmeting voorbereiden', [
    ['period','Meetperiode'],['process','Proces'],['volume','Volume','number'],['unit','Eenheid, bijvoorbeeld werkorders'],['hours','Bestede uren','number'],['rate','Uurtarief in euro','number'],
    ['budget','Onderhoudsbudget in euro','number'],['basis','Prijspeil en btw-basis'],['baselineSource','Bronbestand en versie'],['baselineOwner','Verantwoordelijke voor de cijfers']]]
];
function context(){
  const s=active();
  return heading('Uitgangspunten','Optioneel · Deze gegevens hebben geen invloed op uw score.',button('report','Naar rapport','soft','FileText'))+`<div class="stack">
    <div class="note">Gebruik dit werkblad voor uw eigen overleg. De gegevens blijven in dit tabblad en staan alleen in uw lokale werkdocument. Laat onbekende waarden leeg. Vermijd persoonsgegevens.</div>
    <form id="context" style="margin-top:0">
      ${sections.map(([title,fields],k)=>`<section class="card"><h2>${title}</h2><p>${k?'Leg één proces over één periode vast en laat de bron en afbakening controleren voordat u vergelijkt.':'Scheid vastgesteld beleid van aannames en mogelijke keuzes. Het bestuur neemt het besluit.'}</p>
        <div class="fields">${fields.map(([id,text,type])=>`<label class="field">${text}${!k&&id!=='scope'&&id!=='responsible'&&id!=='source'?`<textarea data-field="${id}" maxlength="500">${esc(s.context[id])}</textarea>`:`<input data-field="${id}" type="${type||'text'}" ${type?'min="0" max="1000000000000" step="any"':'maxlength="140"'} value="${esc(s.context[id])}">`}</label>`).join('')}</div>
      </section>`).join('')}
      <section class="card"><h2>Werkdocument voor bespreking</h2><p>Download de uitgangspunten, de nulmeting in concept en uw notities als tabel. De download bevat geen naam of e-mailadres uit het startformulier. Er is geen automatische overdracht naar AssetFlow.</p>
      <div class="actions" style="margin-top:16px"><button type="submit" class="primary">${icon('Download')}Werkdocument downloaden (.csv)</button>${button('dashboard','Naar overzicht')}</div></section>
    </form>${assetflow()}</div>`;
}
let reportURL;
function releaseReport(){
  if(reportURL)URL.revokeObjectURL(reportURL);
  reportURL=null;
}
function go(to){
  releaseReport();
  if(dialog.open)dialog.close();
  if(to==='home'){home();jumpTop();return}
  if(!active())return start();
  page=to;
  const r=stats();
  app.innerHTML=shell(r);
  $('content').innerHTML=({scan:question,review,plan,context,dashboard,report:r=>dashboard(r,true)})[to](r);
  jumpTop();
  $('content').querySelector(page==='scan'?'legend':'h1').focus({preventScroll:true});
  if(to==='report')showAI();
  if(to==='report'&&!sample&&mine.autoShare===true&&!r.open&&r.num>0&&!sending){
    mine.autoShare=false;save();
    modal('Rapport delen met Bakermat','<p role="status">Uw ingevulde rapport wordt eenmalig verstuurd zoals u bij de start heeft gekozen.</p>');
    submitReport(null,true);
  }
}
function pick(code){
  const s=active();
  if(s.answers[current]===code)return;
  delete s.ai;s.answers[current]=code;s.revision++;save();
  const r=stats(),t=r.rows[Math.floor(current/15)];
  $('progress').innerHTML=track(100*r.done/135);
  $('counter').textContent=r.done+' ingevuld';
  $('themeCount').textContent=t.done+' van 15 ingevuld';
  $('navcount').textContent=r.done;
  $('switch').innerHTML=switcher(t);
  $('clear').disabled=!code;
}
function saveBlob(blob,name){
  const el=document.createElement('a');
  el.href=URL.createObjectURL(blob);el.download=name;document.body.appendChild(el);el.click();el.remove();
  setTimeout(()=>URL.revokeObjectURL(el.href),30000);
}
function csv(rows,name){
  function cell(s){
    const value=String(s??'');
    return '"'+(/^[\s]*[=+@-]/.test(value)?"'":'')+value.replaceAll('"','""')+'"';
  }
  saveBlob(new Blob(['\ufeff'+rows.map(row=>row.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'VastgoedKompas-'+name+(sample?'-voorbeeld':'')+'.csv');
}
app.addEventListener('submit',e=>{
  if(e.target.id!=='context')return;
  e.preventDefault();
  const s=active();
  const rows=[['Onderdeel','Veld','Invoer'],['Versie',VERSION,sample?'Fictief voorbeeld':'Concept · nog te controleren'],['Scan','Startdatum',date(s.date)]];
  for(const [title,fields] of sections)
    for(const [id,text,type] of fields)rows.push([title,text,type?(s.context[id]||'').replace('.',','):s.context[id]||'Onbekend']);
  for(const q of stats().items)if(s.notes[q.i])rows.push(['Vraag '+q.n,q.prompt,s.notes[q.i]]);
  csv(rows,'werkdocument');
});
app.addEventListener('change',e=>{if(e.target.name==='choice')pick(e.target.value)});
app.addEventListener('input',e=>{
  const el=e.target,id=el.dataset.field,n=el.dataset.note;
  if(id){active().context[id]=el.validity.valid?el.value:'';save()}
  if(n!==undefined){active().notes[n]=el.value;save()}
});
function searchResults(text){
  const needle=text.toLowerCase().trim();
  const matches=questions.filter(q=>q.n.toString()===needle || (q.theme.title+' '+q.prompt).toLowerCase().includes(needle));
  $('hits').innerHTML=matches.map(q=>button('q:'+q.i,`<small>${q.theme.title} · Vraag ${q.n}</small>${esc(q.prompt)}`,'searchhit')).join('')||'<p>Geen vragen gevonden. Probeer een ander woord.</p>';
}
dialog.addEventListener('input',e=>{if(e.target.id==='search')searchResults(e.target.value)});
function askSend(){
  if(sample||!mine||sending||!stats().num)return;
  const r=stats();
  modal(mine.sent===mine.revision?'Opnieuw delen met Bakermat':'Rapport delen met Bakermat',`<p>${esc(r.intro)}</p>
    <p>Bakermat ontvangt uw naam, e-mailadres, organisatie, de gekozen antwoorden en de analyse.${mine.ai?' De pdf bevat ook de AI-analyse.':''} Uw eigen notities en het werkblad met uitgangspunten blijven in dit tabblad. AssetFlow ontvangt geen gegevens.</p>
    ${r.partial?'<p class="note warn">Dit is een deelresultaat. U kunt eerst terug naar de open vragen.</p>':''}
    <div class="error" role="alert"></div><div class="actions">${button('confirmSend','Verstuur rapport','primary','Send')}${button('close','Annuleren')}</div>`);
}
async function submitReport(el,auto=false){
  if(sample||!mine||sending||!stats().num)return;
  const s=mine,revision=s.revision;
  sending=true;
  if(el){el.disabled=true;el.textContent='Verwerken…'}
  try{
    const response=await send('result',{...s.contact,keuzes:s.answers,versie:VERSION,pagina:location.origin+location.pathname,datum:s.date,ai:auto?undefined:s.ai});
    s.sent=revision;
    if(!s.answers.includes(''))s.autoShare=false;
    save();
    if(dialog.open)dialog.close();
    go('report');toast(response.mailed===false?'Rapport opgeslagen. E-mail is niet ingesteld.':'Uw resultaat is verwerkt door Bakermat.');
  }catch{
    if(auto){
      go('report');
      modal('Verzending niet bevestigd','<p>Uw antwoorden blijven in dit tabblad. U kunt het opnieuw proberen met ‘Rapport delen’.</p>'+button('close','Terug naar rapport','primary'));
      return;
    }
    const error=dialog.querySelector('.error');
    if(error)error.textContent='De ontvangst is niet bevestigd. Uw antwoorden blijven beschikbaar. Probeer het later opnieuw of bel 06 43 01 33 27.';
    el.textContent='Opnieuw proberen';el.disabled=false;
  }finally{sending=false}
}
async function copyText(id,value,success,instructions){
  const target=$(id);
  target.hidden=false;
  try{
    await navigator.clipboard.writeText(value);
    target.textContent=success;
  }catch{
    target.innerHTML=`<label class="field">${instructions}<textarea readonly rows="4" wrap="off">${esc(value)}</textarea></label>`;
    const field=target.querySelector('textarea');
    field.focus({preventScroll:true});
    field.select();
  }
}
function copyRequest(){
  return copyText('copyStatus',stats().plan.questionText,
    'Gespreksvraag gekopieerd. U kunt deze nu in het contactformulier plakken.',
    'Kopieer deze tekst voor het contactformulier');
}
function copyPlanning(){
  const data=planningRows(stats().plan).map(row=>row.join('\t')).join('\r\n');
  return copyText('planCopyStatus',data,
    'Stappenplan gekopieerd. Plak het in cel A1 van een leeg Excel-werkblad.',
    'Kopieer de geselecteerde tekst en plak deze in cel A1 van een leeg Excel-werkblad.');
}
async function pdf(el,beknopt=false){
  const exampleFile=beknopt?'/voorbeeldadvies.pdf':'/voorbeeldrapport.pdf';
  const s=active();
  if(!stats().num)return;
  const isExample=sample, fixed=isExample&&s.revision===0;
  el.disabled=true;
  const old=el.innerHTML;
  el.textContent='Rapport maken…';
  try{
    const response=fixed?await fetch(exampleFile):await fetch('/api/rapport',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({versie:VERSION,naam:s.contact.naam,organisatie:s.contact.organisatie,datum:s.date,keuzes:s.answers,voorbeeld:sample,beknopt,ai:s.ai})
    });
    if(!response.ok||!response.headers.get('content-type')?.includes('application/pdf'))throw Error();
    const blob=await response.blob();
    if(!el.isConnected)return;
    releaseReport();
    if(!fixed)reportURL=URL.createObjectURL(blob);
    const ready=$('pdfReady');
    ready.innerHTML=`<strong>Uw pdf staat klaar.</strong> Geen download? <a target="_blank" rel="noopener noreferrer" href="${fixed?exampleFile:esc(reportURL)}">Open de pdf in een nieuw tabblad</a>.`;
    ready.hidden=false;
    saveBlob(blob,'Bakermat-VastgoedKompas'+(beknopt?'-advies':'-rapport')+(isExample?'-voorbeeld':'')+'.pdf');
  }catch{
    if(!el.isConnected)return;
    modal('Pdf via afdrukken',`<p>De pdf-service reageert niet. Via het afdrukvenster kunt u de samenvatting als pdf bewaren.</p><div class="actions">${button('print','Afdrukvenster openen','primary','Printer')}${button('close','Sluiten')}</div>`);
  }finally{el.disabled=false;el.innerHTML=old}
}
function toggleNav(){
  const shell=app.querySelector('.shell');
  const open=shell.classList.toggle('showmenu');
  const menu=shell.querySelector('.menu');
  menu.setAttribute('aria-expanded',String(open));
  shell.querySelector('main').inert=open;
  (open?$('side').querySelector('.close'):menu).focus({preventScroll:true});
  if(inFrame)jumpTop();
}
function handle(act,el){
  const [cmd,arg]=act.split(':'),i=arg===undefined?undefined:Number(arg);
  switch(cmd){
    case 'menu':return toggleNav();
    case 'home':return go('home');
    case 'close':return dialog.close();
    case 'help':return help();
    case 'assetflow':return modal('AssetFlow',assetflow(true));
    case 'detail':{
      const row=$('thema-'+i);
      if(!row)return;
      row.open=true;
      row.querySelector('summary').focus({preventScroll:true});
      row.scrollIntoView({block:'start'});return;
    }
    case 'expand':{
      const rows=Array.from(app.querySelectorAll('.theme-row'));
      const open=rows.some(row=>!row.open);
      rows.forEach(row=>row.open=open);
      el.textContent=open?'Alle analyses sluiten':'Alle analyses openen';
      return;
    }
    case 'about':return overview(i);
    case 'start':dialog.close();return start(i);
    case 'example':sample=true;fixture=example();current=0;return go('report');
    case 'q':current=i;return go('scan');
    case 'theme':{
      const t=stats().rows[i];current=(t.list.find(q=>!q.code)||t.list[0]).i;return go('scan');
    }
    case 'continue':current=Math.max(0,active().answers.indexOf(''));return go('scan');
    case 'clear':app.querySelectorAll('input[name=choice]').forEach(x=>x.checked=false);pick('');return;
    case 'review':filter=arg;return go('review');
    case 'aboutScore':{
      const t=stats().rows[i];
      modal(t.title,`<p><b>${calculation(t)} · ${labelOf(t.mean)}</b></p><p>${t.num} met score, ${t.unknown} onbekend, ${t.excluded} niet van toepassing en ${t.open} open.</p>
        <div class="responses">${t.layers.map((l,i)=>`<h3>${l.name} · ${percent(l.mean)}</h3><p class="small">${l.num} van 5 beoordeeld · ${calculation(l)}</p>
          ${t.list.filter(q=>q.layer===i).map(q=>button('q:'+q.i,`<small>Vraag ${q.n} · ${q.value===null?q.text:q.code+' · '+q.value+' punten'}</small>${esc(q.prompt)}`,'searchhit')).join('')}`).join('')}</div>`);return;
    }
    case 'search':modal('Zoek een vraag','<input type="search" id="search" aria-label="Zoek op nummer, thema of woord" placeholder="Vraagnummer, thema of zoekwoord"><div class="responses" id="hits"></div>');$('search').focus();return searchResults('');
    case 'copyPlanning':return copyPlanning();
    case 'planning':return csv(planningRows(stats().plan),'stappenplan');
    case 'csv':return csv([['Versie','Vraag','Thema','Niveau','Vraagtekst','Uw antwoord','Te controleren','Voorgestelde actie','Voorgestelde rol','Opvolging','Streefdatum'],...stats().actions.map(q=>[VERSION,q.n,q.theme.title,layers[q.layer].name,q.prompt,q.text,q.source,q.action,q.owner,'',''])],'verbeteragenda');
    case 'reset':return modal('Uw scan wissen?',`<p>Dit verwijdert uw antwoorden en notities uit dit tabblad. Gegevens die u al heeft gedeeld met Bakermat blijven daar bewaard.</p><div class="actions">${button('close','Annuleren')}${button('erase','Wis deze scan','primary')}</div>`);
    case 'erase':if(!sample){mine=null;try{sessionStorage.removeItem(key)}catch{}go('home')}return;
    case 'askAI':return askAI(el);
    case 'clearAI':if(!sample&&mine){delete mine.ai;save();go('report')}return;
    case 'send':return askSend();
    case 'manual':if(!sample&&mine){mine.autoShare=false;save();el.closest('.notice-share').remove();toast('U bepaalt zelf wanneer u het rapport deelt.')}return;
    case 'confirmSend':return submitReport(el);
    case 'appointment':$('appointment').focus({preventScroll:true});$('appointment').scrollIntoView({block:'start'});return;
    case 'copyRequest':return copyRequest();
    case 'pdfShort':return pdf(el,true);
    case 'pdf':return pdf(el);
    case 'print':dialog.close();window.print();return;
    default:if(Object.hasOwn(pages,cmd))go(cmd);
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(!el||starting||sending)return;
  handle(el.dataset.act,el);
});
dialog.addEventListener('cancel',e=>{if(starting||sending)e.preventDefault()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open&&app.querySelector('.showmenu'))toggleNav();
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&page!=='home'&&!dialog.open){
    e.preventDefault();handle('search');
  }
});
home();

// Only the opt-in Bakermat embed needs the content height. Never send scan data.
if(inFrame && location.hash==='#autohoogte' && 'ResizeObserver' in window){
  const parentOrigin=new URL(document.referrer||location.href).origin;
  if(['https://www.bakermatvm.nl','https://bakermatvm.nl'].includes(parentOrigin)){
    document.documentElement.classList.add('autohoogte');
    let lastHeight=0;
    new ResizeObserver(()=>{
      const height=Math.ceil(document.body.getBoundingClientRect().height);
      if(height!==lastHeight){
        window.parent.postMessage({type:'vastgoedkompas:hoogte',height},parentOrigin);
        lastHeight=height;
      }
    }).observe(document.body);
  }
}
