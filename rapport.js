import {method,layers,scale,lights,lightOf,points,calculation,coverage,scoreStatus,band,percent,labelOf} from './methodiek.js';
import {assetIntro,assetUse,DEMO,CONTACT} from './model.js';
import {icon} from './assets/icons.js';

export function assetflow(compact=false){
  return `<section class="card dark assetflow no-print">
    <div class="eyebrow">Van inzicht naar een besluit</div><h2>Wat kan AssetFlow voor uw organisatie betekenen?</h2>
    <p>${assetIntro}</p><p>${assetUse}</p>
    <p class="small">De demo gebruikt fictieve gegevens. Uw antwoorden en contactgegevens blijven buiten AssetFlow.</p>
    <div class="actions"><a class="begin btn" href="${DEMO}" target="_blank" rel="noopener noreferrer">${icon('CirclePlay')}Bekijk AssetFlow-demo</a><a class="outline" href="/Bakermat-AssetFlow-20261226-v2.pdf" target="_blank" rel="noopener noreferrer">Whitepaper (7 pagina’s)</a><a class="outline" href="/Bakermat-AssetFlow-Handleiding-20261226-v2.pdf" target="_blank" rel="noopener noreferrer">Handleiding (38 pagina’s)</a>
    ${compact?'':`<a class="outline" href="${CONTACT}" target="_blank" rel="noopener noreferrer">Maak een afspraak met Bakermat</a>`}</div>
  </section>`;
}
const tone=s=>s.mean==null?'empty':'tone'+band(s.mean);
const amount=s=>points(s.earned)+' / '+points(s.possible);
export function scaleTable(s){
  const active=band(s?.mean);
  return `<div class="grades">${scale.map((g,i)=>`<div class="grade tone${i} ${active===i?'here':''}">
    <span>${g.range}</span><div><b>${g.level}</b>${active===i?' · Uw score':''}<small>${lights[i]} · ${g.label}</small><p>${g.plain}</p><p><strong>Volgende stap</strong> · ${g.next}</p></div></div>`).join('')}</div>`;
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
    <h3>Van scores naar een integraal advies</h3>
    <p>We vergelijken de drie niveaus en kijken binnen elk thema waar de verschillen zitten. Bij een verschil vanaf tien procentpunt bespreken we hoe een besluit van het ene niveau doorwerkt op het andere. Bij de vergelijking binnen een thema gebruiken we daarvoor alleen volledig beoordeelde thema’s.</p>
    <p>De analyse verbindt de negen thema’s. Eerst kijken we naar koers, mensen en samenwerking. Daarna naar gebouwgegevens, onderhoud en geld. Ten slotte toetsen we hoe werkprocessen, leveranciers en duurzaamheid samenkomen in de uitvoering. Elk thema speelt op alle drie de niveaus. Deze verbanden leveren geen extra punten op.</p>
    <p>Bij te weinig informatie volgt een voorstel om de beoordeling aan te vullen. Als alle beoordeelde antwoorden A of B zijn, ligt de nadruk op behoud en toetsing. De prioriteiten en termijnen zijn een advies op basis van de ingevulde antwoorden.</p>
    <h3>Hoe onderbouwt u de uitkomst?</h3>
    <p>${method.evidence}</p><p>${method.scope}</p></div>`;
}
export function introduction(){
  return `<div class="sectionhead"><div><h2>Wat meet de gezondheidsscore?</h2>
    <p>Een gezonde vastgoedorganisatie maakt keuzes die passen bij haar doelen, heeft de mensen en middelen om ze uit te voeren en gebruikt de resultaten om bij te sturen. Het Kompas laat zien hoe de negen thema’s op die drie niveaus samenhangen.</p></div></div>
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
        <h2>${grade?grade.level+' · '+(r.plan.limited?'alleen beoordeelde vragen':grade.label):'Hoe staat uw vastgoedorganisatie ervoor?'}</h2>
        <p>${r.plan.limited&&r.num>=r.total/2?'De score geldt alleen voor de beoordeelde vragen. Vul de ontbrekende onderdelen aan voordat u de hele organisatie beoordeelt.':r.meaning}</p>
        <div class="ruler" aria-label="Gezondheidsniveaus">${scale.map((g,i)=>`<span class="tone${i} ${i===band(r.mean)?'here':''}">${g.range}<small>${lights[i]}</small></span>`).join('')}</div>
      </div>
    </div>
    <details class="score-guide"><summary>Wat betekent elk gezondheidsniveau?</summary>${scaleTable(r)}</details>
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
    <h3>Wat vraagt dit thema op elk niveau?</h3>
    <dl class="analysis-items roles">${t.roles.map((assignment,i)=>`<div><dt>${layers[i].name} · ${percent(t.layers[i].mean)}</dt><dd>${assignment}</dd></div>`).join('')}</dl>
    <p class="small">${t.unknown} onbekend · ${t.open} open · ${t.excluded} niet van toepassing</p>
    <div class="actions no-print"><button type="button" class="soft" data-act="aboutScore:${t.i}">Alle vragen van dit thema</button>
    ${selected?`<button type="button" class="plain" data-act="q:${selected.i}">Naar vraag ${selected.n}</button>`:''}</div>
  </div>`;
}
export function themeProfile(r,report){
  const first=r.priorities[0]?.theme.i??r.rows.find(t=>t.num)?.i;
  return `<section class="card matrix">
    <div class="splitline"><h2>Analyse per thema</h2><button class="plain no-print" type="button" data-act="expand">Alle analyses openen</button></div>
    <p>Open een thema voor de onderbouwing en de opdrachten op alle drie de niveaus. Onder elk percentage ziet u hoeveel vragen meetellen. Een streepje betekent dat er nog geen score is.</p>
    <div class="matrix-grid matrix-label"><b>Thema</b>${layers.map(l=>`<b>${l.name}</b>`).join('')}<b>Totaal</b></div>
    ${r.rows.map(t=>`<details id="thema-${t.i}" class="theme-row" ${report&&first===t.i?'open':''}>
      <summary><span class="theme-label">${t.title}<small>${lightOf(t.mean)} · ${labelOf(t.mean)}</small></span>${[...t.layers,t].map((s,i)=>`<span class="matrix-cell"><span class="mini">${layers[i]?.name||'Totaal'}</span>${cell(s)}</span>`).join('')}</summary>
      ${analysis(t)}
    </details>`).join('')}
  </section>`;
}
export function management(r){
  if(!r.num)return '';
  const a=r.plan;
  return `<article class="card management ${tone(r)}">
    <div class="overline">${a.limited?'Voorlopig advies':'Integraal eindadvies'} · Negen thema’s in samenhang</div>
    <h2>${a.title}</h2>
    <div class="overview-score">
      <strong>${percent(r.mean)}</strong><div><b>${r.grade.level} · ${lightOf(r.mean)}</b>
      <small>${scoreStatus(r)} · ${coverage(r)}</small></div>
      <span>${a.limited?'De beschikbare antwoorden geven nog geen volledig beeld van de organisatie.':r.grade.plain}</span>
    </div>
    <p class="decision">${a.decision}</p>
    ${a.sections.map(s=>`<section class="advice-part">
      <div class="splitline"><h3>${s.heading}</h3><span class="tag">${s.score}</span></div>
      <p>${s.text}</p>
      <div class="source-links no-print" aria-label="Bijbehorende thema-analyses">${s.ids.map(i=>`<button type="button" class="plain" data-act="detail:${i}" aria-label="Open thema ${r.rows[i].title}">${r.rows[i].title} ${percent(r.rows[i].mean)}</button>`).join('')}</div>
    </section>`).join('')}
    <div class="target"><h3>${a.limited?'Wanneer is het beeld compleet?':'Waaraan herkent u een gezonde vastgoedorganisatie?'}</h3><p>${a.measure}</p></div>
    <div class="actions no-print"><button class="plain" data-act="appointment" type="button">${icon('MessagesSquare')}Bereid uw vervolgafspraak met Bakermat voor</button></div>
  </article>`;
}
export function development(r){
  if(!r.num)return '';
  const a=r.plan;
  return `<section class="card development">
    <div class="overline">Prioriteiten en planning · voorstel</div>
    <h2>${a.limited?'Uw stappenplan voor de komende vier weken':'Uw stappenplan voor het eerste jaar'}</h2>
    <p>${a.guard}</p>
    ${a.check?`<div class="note warn"><strong>Direct aandacht voor bewijs</strong><p>${a.check}</p></div>`:''}
    ${a.steps.map((s,i)=>`<div class="priority">
      <b class="rank">0${i+1}</b><div><div class="splitline"><h3>${s.title}</h3><span class="tag">${s.when}</span></div>
      <p class="step-owner">${s.owner}</p><p>${s.action}</p>
      <p><strong>Resultaat</strong> · ${s.output}</p></div>
    </div>`).join('')}
    <div class="target"><h3>${a.limited?'Na de werksessies':'Toets het effect'}</h3><p>${a.follow}</p></div>
    <p class="small">Stem de planning en de rollen af op de risico’s en de beschikbare capaciteit.</p>
    <div class="actions line no-print"><button type="button" class="soft" data-act="planning">${icon('Download')}Download bewerkbaar stappenplan (.csv)</button>
      <button type="button" class="plain" data-act="copyPlanning">Kopieer voor Excel</button></div>
    <div class="note no-print" id="planCopyStatus" role="status" hidden></div>
  </section>`;
}

export function advice(r){
  if(!r.num)return '';
  const a=r.plan;
  return `<section class="card takeaway" tabindex="-1" id="appointment">
    <div class="overline">Vervolgafspraak met Bakermat Vastgoedmanagement</div>
    <h2>${a.issue}</h2>
    <p>Bespreek met Bakermat hoe de negen thema’s bij u samenhangen. Toets de voorgestelde volgorde aan uw bestuurlijke agenda, de begrotingscyclus en de beschikbare mensen.</p>
    <dl class="analysis-items">
      <div><dt>Nodig uit</dt><dd>${a.people}.</dd></div>
      <div><dt>Neem mee</dt><dd>Uw eindadvies, ${a.bring}.</dd></div>
      <div><dt>Doel van de afspraak</dt><dd>${a.contactOutcome}</dd></div>
    </dl>
    <div class="actions"><a class="primary" href="${CONTACT}" target="_blank" rel="noopener noreferrer">Maak een afspraak met Bakermat Vastgoedmanagement</a>
      <button type="button" class="soft" data-act="copyRequest">Kopieer gespreksvraag</button></div>
    <div id="copyStatus" role="status" hidden></div>
    <small>U vraagt de afspraak aan via het contactformulier. Plak daar desgewenst de gespreksvraag. Uw rapport wordt niet meegestuurd.</small>
    <div class="printinfo">www.bakermatvm.nl/contact · info@bakermatvm.nl · 06 43 01 33 27</div>
    </section>`;
}
