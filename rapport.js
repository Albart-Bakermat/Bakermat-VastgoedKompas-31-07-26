import {method,layers,scale,lights,lightOf,points,calculation,coverage,scoreStatus,band,percent,labelOf} from './methodiek.js';
import {assetIntro,assetUse,DEMO,CONTACT} from './model.js';
import {icon} from './assets/icons.js';

export function assetflow(compact=false){
  return `<section class="card dark assetflow no-print">
    <div class="eyebrow">Van inzicht naar een besluit</div><h2>Wat kan AssetFlow voor uw organisatie betekenen?</h2>
    <p>${assetIntro}</p><p>${assetUse}</p>
    <p class="small">De demo gebruikt fictieve gegevens. Uw antwoorden en contactgegevens blijven buiten AssetFlow.</p>
    <div class="actions"><a class="begin btn" href="${DEMO}" target="_blank" rel="noopener noreferrer">${icon('CirclePlay')}Bekijk AssetFlow-demo</a>
    ${compact?'':`<a class="outline" href="${CONTACT}" target="_blank" rel="noopener noreferrer">Maak een afspraak met Bakermat</a>`}</div>
  </section>`;
}
const tone=s=>s.mean==null?'empty':'tone'+band(s.mean);
const amount=s=>points(s.earned)+' / '+points(s.possible);
export function scaleTable(s){
  const active=band(s?.mean);
  return `<div class="grades">${scale.map((g,i)=>`<div class="grade tone${i} ${active===i?'here':''}">
    <span>${g.range}</span><div><b>${g.level}</b>${active===i?' · Uw score':''}<small>${lights[i]} · ${g.label}</small></div></div>`).join('')}</div>`;
}
const levelCards=()=>`<div class="level-cards">${layers.map((l,i)=>`<div>
  <div class="overline">0${i+1} · ${l.name}</div><h3>${l.focus}</h3>
  <p>${l.question}</p><small>${l.field} · 5 vragen</small>
</div>`).join('')}</div>`;
export function methodDetails(s){
  return `<div class="method-copy">
    <h3>Van antwoorden naar punten</h3>
    <p>Elk van de negen thema’s bevat vijf strategische, vijf tactische en vijf operationele vragen. Samen zijn dat 135 vragen. ${method.weights}</p>
    <dl class="maxima">
      <div><dt>Per niveau binnen één thema</dt><dd>5 × 100 = 500</dd></div>
      <div><dt>Per thema</dt><dd>15 × 100 = 1.500</dd></div>
      <div><dt>Per niveau over alle thema’s</dt><dd>45 × 100 = 4.500</dd></div>
      <div><dt>Gehele organisatie</dt><dd>135 × 100 = 13.500</dd></div>
    </dl>
    <p class="note"><strong>${method.formula}</strong><br>${s?.num?'Uw berekening · '+calculation(s):'Rekenvoorbeeld per thema · 1.050 ÷ 1.500 × 100% = 70%'}</p>
    <p>${method.missing} Het laagste antwoord is E met 20 punten.</p>
    <h3>De vijf gezondheidsniveaus</h3>${scaleTable(s)}<p>${method.meaning}</p>
    <h3>Hoe onderbouwt u de uitkomst?</h3>
    <p>${method.evidence}</p><p>${method.scope}</p></div>`;
}
export function introduction(){
  return `<div class="sectionhead"><div><h2>Wat meet de gezondheidsscore?</h2>
    <p>Ook als het dagelijks beheer goed loopt, kan het afhangen van een paar ervaren medewerkers. Het Kompas laat per thema zien hoe uw organisatie de taken verdeelt, afspraken vastlegt en resultaten controleert.</p></div></div>
    ${levelCards()}
    <p class="method-summary"><strong>9 thema’s × 15 vragen.</strong> Elke vraag telt even zwaar en levert maximaal 100 punten op. Voor de hele organisatie zijn dat 13.500 punten. ${method.scope}</p>
    <details class="method-box"><summary>Bekijk de berekening en de vijf gezondheidsniveaus</summary>${methodDetails()}</details>`;
}
export function health(r){
  const grade=r.grade;
  return `<section class="card health ${tone(r)}">
    <div class="score-main">
      <div class="score-num"><span class="overline">Gezondheidsscore</span><strong>${percent(r.mean)}</strong>
        <span>${scoreStatus(r)}</span>${r.num?`<span class="light-name">Stoplicht · ${lightOf(r.mean)}</span>`:''}</div>
      <div class="score-reading">
        <h2>${grade?grade.level+' · '+grade.label:'Hoe staat uw vastgoedorganisatie ervoor?'}</h2>
        <p>${r.meaning}</p>
        <div class="ruler" aria-label="Gezondheidsniveaus">${scale.map((g,i)=>`<span class="tone${i} ${i===band(r.mean)?'here':''}">${g.range}<small>${lights[i]}</small></span>`).join('')}</div>
      </div>
    </div>
    <div class="score-foot splitline"><span>${r.num?calculation(r):'Per vraag maximaal 100 punten'} · ${coverage(r)}</span><button class="plain" data-act="help" type="button">${icon('CircleHelp')}Toelichting op de score</button></div>
    ${r.num&&r.num<r.total?`<p class="small">${r.unknown} onbekend, ${r.open} open en ${r.excluded} niet van toepassing. Deze vragen blijven buiten de berekening. Het volledige maximum is 13.500 punten.</p>`:''}
  </section>`;
}
export function levelProfile(r){
  return `<section class="card levels-panel"><h2>Hoe sluiten de drie niveaus op elkaar aan?</h2>
    <div class="level-cards">${r.layers.map(l=>`<div class="${tone(l)}">
      <h3>${l.name}</h3><small>${l.field}</small>
      <div class="level-value"><strong>${percent(l.mean)}</strong><span>${labelOf(l.mean)}</span></div>
      <span class="track"><i style="width:${l.mean??0}%"></i></span>
      <small>${coverage(l)}${l.num?' · '+amount(l)+' punten':''}</small>
      <p>${l.work}</p></div>`).join('')}</div>
      <p>${r.balance}</p>${r.num?`<p>${r.insight.link}</p>`:''}</section>`;
}
const cell=s=>`<span class="rating ${tone(s)}" title="${s.num?amount(s)+' punten':'Geen score'} · ${coverage(s)}"><b>${percent(s.mean)}</b><small>${s.num}/${s.total}</small></span>`;
function analysis(t){
  const a=t.reading;
  const selected=t.list.find(q=>q.n===a.number);
  return `<div class="theme-body">
    <div class="splitline"><h3>${a.fullName}</h3><strong>${t.num?calculation(t):'Geen score'}</strong></div>
    <dl class="analysis-items">
      <div><dt>Gezondheid</dt><dd>${a.current} · ${lightOf(t.mean)}</dd></div>
      <div><dt>Wat gaat goed?</dt><dd>${a.good}</dd></div>
      <div><dt>Wat kan beter?</dt><dd>${a.improve}</dd></div>
      <div><dt>Praktische betekenis</dt><dd>${a.impact}</dd></div>
      <div><dt>Ontwikkelrichting</dt><dd>${a.direction}</dd></div>
      <div><dt>Advies</dt><dd>${a.advice}</dd></div>
    </dl>
    <p class="small">${t.unknown} onbekend · ${t.open} open · ${t.excluded} niet van toepassing</p>
    <div class="actions no-print"><button type="button" class="soft" data-act="aboutScore:${t.i}">Alle vragen van dit thema</button>
    ${selected?`<button type="button" class="plain" data-act="q:${selected.i}">Naar vraag ${selected.n}</button>`:''}</div>
  </div>`;
}
export function themeProfile(r,report){
  const first=r.priorities[0]?.theme.i??r.rows.find(t=>t.num)?.i;
  return `<section class="card matrix">
    <div class="splitline"><h2>Analyse per thema</h2><button class="plain no-print" type="button" data-act="expand">Alle analyses openen</button></div>
    <p>Open een thema voor de duiding en het advies. Onder elk percentage ziet u hoeveel vragen meetellen. Een streepje betekent dat er nog geen score is.</p>
    <div class="matrix-grid matrix-label"><b>Thema</b>${layers.map(l=>`<b>${l.name}</b>`).join('')}<b>Totaal</b></div>
    ${r.rows.map(t=>`<details class="theme-row" ${report&&first===t.i?'open':''}>
      <summary><span class="theme-label">${t.title}<small>${lightOf(t.mean)} · ${labelOf(t.mean)}</small></span>${[...t.layers,t].map((s,i)=>`<span class="matrix-cell"><span class="mini">${layers[i]?.name||'Totaal'}</span>${cell(s)}</span>`).join('')}</summary>
      ${analysis(t)}
    </details>`).join('')}
  </section>`;
}
export function management(r){
  if(!r.num)return '';
  return `<section class="card management"><h2>Wat betekent dit voor uw organisatie?</h2>
    <div class="brief"><div><h3>Wat gaat goed?</h3><p>${r.insight.good}</p></div>
    <div><h3>Waar kunt u bijsturen?</h3><p>${r.insight.improve}</p></div></div>
    <p class="small">${method.scope}</p></section>`;
}
export function development(r){
  return `<section class="card development"><h2>Prioriteiten voor de ontwikkeling van uw organisatie</h2>
    <p>${r.development.length?'We kiezen per thema het laagste antwoord van 60 punten of minder en zetten de laagste themascore voorop. Daarna volgen openstaande controles. De termijnen zijn een voorstel. Toets urgentie, gevolgen en beschikbare capaciteit met uw team.':'Controleer of de uitkomst overeenkomt met de praktijk en leg vast wie de volgende meting voorbereidt.'}</p>
    ${r.development.map(d=>`<div class="priority">
      <b class="rank">0${d.rank}</b><div><div class="splitline"><h3>${d.name} · ${d.score}</h3><span class="tag">${d.when}</span></div>
      <p class="small">${d.layer} · ${d.owner} · ${d.coverage}</p>
      <p>${d.why}</p><p><strong>${d.action}</strong></p><p>Beoogd resultaat · ${d.output}</p>
      <button class="plain" data-act="q:${d.question}" type="button">Bekijk vraag ${d.question}</button></div>
    </div>`).join('')}</section>`;
}
export function advice(r){
  return `<section class="card takeaway"><div class="overline">Advies voor uw organisatie</div><h2>Uw eerste vervolgstap</h2>
    <p>${r.advice}</p>
    <p>Wilt u samen bepalen waar u begint? Bespreek de uitkomst met Bakermat. Neem uw rapport, het onderhoudsplan en de jaarbegroting mee om één prioriteit te vertalen naar een uitvoerbare afspraak.</p>
    <div class="actions"><a class="primary" href="${CONTACT}" target="_blank" rel="noopener noreferrer">Maak een afspraak met Bakermat Vastgoedmanagement</a></div>
    <small>Via het contactformulier vraagt u een gesprek aan. Uw rapport wordt niet meegestuurd.</small></section>`;
}

