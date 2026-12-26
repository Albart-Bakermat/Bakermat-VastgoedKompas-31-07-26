import {band,percent} from './methodiek.js';

// The three links explain the existing nine scores. They have no score or
// weight of their own. A theme occurs once here and at all three levels below.
const links=[
  {ids:[1,0,5],heading:'Strategisch · van organisatiedoelen naar huisvesting'},
  {ids:[6,3,2],heading:'Tactisch · van betrouwbare informatie naar een haalbaar jaarplan'},
  {ids:[4,8,7],heading:'Operationeel · van geleverde prestaties naar betere besluiten'}
];
const list=parts=>new Intl.ListFormat('nl-NL').format(parts);
const rounded=s=>s.mean==null?null:Math.round(s.mean);
const supported=s=>s.num>=Math.ceil(s.total/2);
const low=(r,n)=>r.items[n-1].value!==null&&r.items[n-1].value<=60;
const good=(r,n)=>r.items[n-1].value>=80;
const trusted=t=>supported(t)&&t.layers.every(l=>l.num>0);
const names=['organisatie en capaciteit','vastgoedstrategie','budget en exploitatie','onderhoudsplanning','processen en uitvoering','samenwerking','vastgoedgegevens','duurzaamheid en keuringen','contracten en leveranciers'];

// Short assignments for the same 9 x 3 cells as the original results matrix.
// These describe responsibilities, not findings about an individual building.
const assignments=[
  ['Bepaal welke expertise en bezetting nodig zijn.','Verdeel uren, bevoegdheden en vervanging.','Meld achterstanden en draag taken over.'],
  ['Bepaal de toekomstige ruimtebehoefte.','Vertaal de koers naar gebruik en kwaliteit per gebouw.','Meld wijzigingen in gebruik of technische staat.'],
  ['Bepaal investeringsruimte en aanvaardbare lasten.','Verbind budget, opdrachten en kostenprognose.','Controleer facturen en verklaar afwijkingen.'],
  ['Stel de kwaliteitseisen en grenzen aan uitstel vast.','Koppel het onderhoudsplan aan de jaarbegroting.','Werk de planning bij na oplevering of uitstel.'],
  ['Bepaal de gewenste dienstverlening aan gebruikers.','Leg vast wie beslist bij afwijkingen en herhaling.','Controleer het resultaat en informeer gebruikers.'],
  ['Verdeel besluiten tussen bestuur en locaties.','Plan overleg met beheer, financiën en inkoop.','Bevestig wie een wijziging uitvoert en wanneer.'],
  ['Bepaal welke informatie besluiten moet onderbouwen.','Wijs per gegeven een bron en eigenaar aan.','Actualiseer het dossier en meld verschillen.'],
  ['Bepaal energiedoelen en wie toezicht houdt.','Plan maatregelen en bewaak keuringstermijnen.','Controleer verbruik, bewijs en herstelpunten.'],
  ['Kies wat u uitbesteedt en wat u zelf bewaakt.','Leg eisen, meetwijze en overdracht vast.','Toets de levering en volg tekortkomingen op.']
];
export function themeRoles(t){
  return t.layers.map((l,i)=>l.excluded===l.total?'Buiten de beoordeling.':
    !l.num?'Verzamel eerst informatie.':assignments[t.i][i]);
}

const checks={103:'de koppeling van certificaten aan installaties',111:'de toepasselijkheid van energieverplichtingen',119:'het bewijs van uitgevoerde keuringen'};
function verification(r){
  if(!r.verification.length)return '';
  return 'Controleer direct '+list(r.verification.map(q=>checks[q.n]))+'. Benoem voor elk open punt een eigenaar. De scan geeft geen oordeel over naleving.';
}

// Only interpret contrasts supported on both sides. A difference is a reason
// to investigate the transfer of responsibilities, never proof of causation.
function contrast(r){
  const values=r.layers.map(rounded);
  const delta=Math.max(...values)-Math.min(...values);
  const differences=r.rows.filter(t=>t.layers.every(l=>l.num===l.total)).map(t=>{
    const v=t.layers.map(rounded);
    const lo=Math.min(...v),hi=Math.max(...v);
    return {i:t.i,lo,hi,d:hi-lo,weak:v.indexOf(lo),strong:v.lastIndexOf(hi),ties:v.filter(x=>x===lo).length};
  }).sort((a,b)=>b.d-a.d||a.i-b.i);
  const gap=differences[0],lowest=values.indexOf(Math.min(...values));
  const spectrum=`De strategische, tactische en operationele scores zijn respectievelijk ${percent(values[0])}, ${percent(values[1])} en ${percent(values[2])}.`;
  const effect=[
    'De uitvoering kan daardoor verder zijn uitgewerkt dan de afweging welke huisvesting de organisatie straks nodig heeft.',
    'Toets of de ambities uitvoerbaar zijn met de beschikbare mensen en het budget.',
    'Controleer of de afspraken uit beleid en jaarplan op de locaties ook tot het beoogde resultaat leiden.'
  ];
  if(delta>=10){
    const unique=values.filter(x=>x===values[lowest]).length===1;
    const label=unique?[
      'Geef het dagelijks beheer een duidelijke koers',
      'Maak de ambities uitvoerbaar en betaalbaar',
      'Laat de uitvoering zien wat het beleid oplevert'
    ][lowest]:'Verbind de portefeuilledoelen met de dagelijkse praktijk';
    const explanation=unique?effect[lowest]:[
      'De bestuurlijke koers vraagt om een uitvoerbaar jaarplan én controle op de resultaten per locatie.',
      'Ga na of de planning aansluit bij de bestuurlijke doelen en of locaties de afgesproken prestaties waarmaken.',
      'Het dagelijks beheer loopt voor op beleid en planning. Maak de kennis van de locaties bruikbaar voor investeringsbesluiten.'
    ][values.indexOf(Math.max(...values))];
    return {label,text:spectrum+' '+explanation,first:unique?lowest:null};
  }
  if(gap&&gap.d>=10){
    const g=gap,layer=i=>r.layers[i].name.toLowerCase();
    const explanation=g.ties===1?[
      'Maak duidelijk welke doelen de praktische keuzes moeten dienen.',
      'Ga na of middelen en verantwoordelijkheden aansluiten bij de ambities.',
      'Toets wat gebruikers in de praktijk van de gemaakte afspraken merken.'
    ][g.weak]:'Bespreek wat er bij de overdracht tussen de drie niveaus verloren kan gaan.';
    if(g.i===1&&g.weak===0&&g.strong===2&&g.ties===1){
      return {text:`De drie niveaus lijken in balans. Toch scoort de uitvoering van de vastgoedstrategie ${g.d} procentpunt hoger dan de strategische afweging (${g.hi}% tegenover ${g.lo}%). Dit kan betekenen dat het dagelijks beheer beter is uitgewerkt dan de keuzes over de toekomstige huisvesting.`};
    }
    return {text:`De drie niveaus liggen dicht bij elkaar. Bij ${names[g.i]} is het verschil ${g.d} procentpunt tussen ${layer(g.strong)} (${g.hi}%) en ${layer(g.weak)} niveau (${g.lo}%). ${explanation}`};
  }
  return {text:spectrum+' De onderlinge verschillen zijn klein. De ontwikkeling hangt vooral af van de manier waarop de teams samen besluiten nemen en de gevolgen daarvan volgen.'};
}

function governance(r,keep){
  const [team,strategy]=r.rows,together=r.rows[5];
  const score=i=>percent(r.rows[i].mean);
  const strong=band(together.mean)>=3&&band(team.mean)>=3;
  let finding;
  if(keep){
    finding='De samenwerking, taakverdeling en vastgoedstrategie bieden een basis om verder vooruit te kijken. Toets of de beschikbare expertise past bij de verwachte vraag naar ruimte en de voorgenomen investeringen.';
  }else if(strong&&good(r,9)&&low(r,20)&&low(r,5)){
    finding=`De samenwerking tussen afdelingen (${score(5)}) en de verdeling van taken bieden houvast. Het is lastiger om investeringen tussen locaties af te wegen als de doelen en de gevolgen van alternatieven onvoldoende vastliggen.`;
  }else if(band(team.mean)<3||band(together.mean)<3){
    finding=rounded(team)<=rounded(together)?
      `De score voor organisatie en capaciteit (${score(0)}) roept de vraag op of de vastgoedstrategie uitvoerbaar is. Ook als afdelingen elkaar goed weten te vinden, kan onduidelijkheid over tijd en bevoegdheden de voortgang remmen.`:
      `De samenwerking (${score(5)}) vraagt aandacht. Als afdelingen hun eigen prioriteiten bepalen, kunnen de beschikbare mensen en middelen terechtkomen bij de meest urgente aanvraag in plaats van bij de grootste huisvestingsbehoefte.`;
  }else if(band(strategy.mean)<3||low(r,16)||low(r,20)){
    finding=`De organisatie en samenwerking bieden een bruikbaar vertrekpunt. De vastgoedstrategie (${score(1)}) vraagt een expliciete afweging van de toekomstige vraag naar ruimte, de alternatieven en de gevolgen voor gebruikers en personele inzet.`;
  }else {
    finding='Gebruik de samenwerking tussen afdelingen om keuzes over huisvesting tijdig te verbinden met wat de organisatie aankan. De toets is of bestuur en locaties dezelfde prioriteiten hanteren wanneer capaciteit schaars is.';
  }
  return finding+' Laat het bestuur bepalen welke huisvesting u wilt behouden, aanpassen of afbouwen. Leg vast wie hierover beslist en welke mensen en kennis daarvoor nodig zijn.';
}

function resources(r,keep){
  const budget=r.rows[2],plan=r.rows[3],data=r.rows[6];
  let finding;
  if(keep){
    finding='Toets jaarlijks of veranderingen in het gebruik van gebouwen ook zichtbaar zijn in de vastgoedregistratie, de onderhoudsplanning en de verwachte exploitatielasten. Let vooral op kosten die pas in latere jaren ontstaan.';
  }else if(low(r,94)&&low(r,56)&&low(r,40)&&rounded(budget)<rounded(plan)){
    finding=`De koppeling tussen vastgoedgegevens, onderhoudsplanning en budget vraagt aandacht. De financiële onderbouwing (${percent(budget.mean)}) is minder sterk dan de planning (${percent(plan.mean)}). Een begroting kan op papier sluiten terwijl werk ontbreekt of dubbel meetelt.`;
  }else if(band(data.mean)<3||low(r,93)||low(r,94)){
    finding=`De vastgoedgegevens (${percent(data.mean)}) vragen aandacht bij de planning. Als beheer en financiën verschillende bronnen gebruiken, is moeilijk te bepalen of het onderhoudsbudget de hele portefeuille dekt.`;
  }else if(rounded(plan)<rounded(budget)||band(plan.mean)<3){
    finding=`De onderhoudsplanning (${percent(plan.mean)}) bepaalt in belangrijke mate hoe betrouwbaar de begroting is. Gebruik de gebouwgegevens om zichtbaar te maken wat technisch nodig is en wat uitstel betekent voor kosten en beschikbaarheid.`;
  }else{
    finding=`Het onderhoudsplan en de gebouwgegevens geven richting aan de begroting. De score voor budget en exploitatie (${percent(budget.mean)}) maakt de aansluiting tussen geplande maatregelen, uitgezette opdrachten en de verwachte eindkosten een belangrijk toetsingspunt.`;
  }
  return finding+' Laat vastgoed en financiën samen het meerjarenonderhoudsplan (MJOP) vertalen naar een jaarplan met kosten, capaciteit en dekking per maatregel.';
}

function results(r,keep){
  const process=r.rows[4],energy=r.rows[7],contracts=r.rows[8];
  let finding;
  if(keep){
    finding='Toets of de prestaties van leveranciers, het werkelijke energiegebruik en de resultaten van keuringen ook bij wisselingen van personeel of contracten aantoonbaar blijven. Vraag locaties welk effect het werk op gebruikers heeft gehad.';
  }else if(rounded(process)+10<=Math.min(rounded(energy),rounded(contracts))){
    finding=`De scores voor duurzaamheid en keuringen (${percent(energy.mean)}) en contractbeheer (${percent(contracts.mean)}) steken gunstig af bij de dagelijkse processen (${percent(process.mean)}). Toets daarom met de locaties wat leveranciers opleveren en wat gebruikers daarvan merken.`;
  }else if(band(energy.mean)<3||low(r,119)||low(r,111)){
    finding=`Bij duurzaamheid en keuringen (${percent(energy.mean)}) is het belangrijk om de uitvoering te kunnen aantonen. Leg in de contracten vast welke prestaties en bewijsstukken nodig zijn en wie herstel controleert. Volg het energieverbruik na uitvoering.`;
  }else if(band(contracts.mean)<3||low(r,127)||low(r,135)){
    finding=`De score voor contracten en leveranciers (${percent(contracts.mean)}) vraagt aandacht voor het opdrachtgeverschap. Geef uitvoerders meetbare eisen mee voor kwaliteit, energie en overdracht. Zorg dat beheer zelf kan vaststellen wat is geleverd en gekeurd.`;
  }else{
    finding='Spreek met leveranciers en locaties af hoe zij kwaliteit, energieverbruik en uitgevoerde controles vastleggen. De waarde van deze werkafspraken blijkt uit wat er gebeurt wanneer de prestaties achterblijven of het gebruik van gebouwen verandert.';
  }
  return finding+' Bespreek afwijkingen met de planners. Zij werken het jaarplan bij en leggen keuzes die de hele portefeuille raken voor aan het bestuur.';
}

const review=[
  'Bespreek met bestuur en locaties welke huisvesting de organisatie nodig heeft. Leg de vastgoedstrategie naast de taakverdeling, beschikbare uren en afspraken tussen afdelingen. Bepaal wie welke besluiten mag nemen.',
  'Laat vastgoed en financiën vaststellen welke gebouwgegevens actueel zijn. Vergelijk het meerjarenonderhoudsplan (MJOP), het jaarplan en de begroting voor dezelfde portefeuille en periode. Leg verschillen en nog ontbrekende informatie vast.',
  'Laat beheer en inkoop nagaan of de afgesproken dienstverlening, energieprestaties en keuringen aantoonbaar zijn. Vraag de locaties hoe afwijkingen terechtkomen bij de collega’s die plannen en budgetten aanpassen.'
];

function sections(r,keep){
  return links.map(({ids,heading},i)=>{
    const missing=ids.filter(id=>!trusted(r.rows[id]));
    let text;
    if(missing.length){
      const excluded=missing.filter(id=>r.rows[id].excluded===15);
      const note=excluded.length===missing.length?
        'Een deel van deze thema’s valt buiten de beoordeling. Toets eerst of die afbakening past.':
        'Voor '+list(missing.map(id=>names[id]))+' ontbreekt een volledig beeld van de drie niveaus.';
      text=note+' '+review[i];
    }else{
      text=[governance,resources,results][i](r,keep);
    }
    return {heading,ids,text,score:percent(r.layers[i].mean)};
  });
}

// The starting point depends on the distribution of supported findings.
// The sequence is a management proposal. Unknown answers are never scored as gaps.
const step=(when,title,owner,action,output)=>({when,title,owner,action,output});
/* Each proposal explains a dependency. The measured scores stay unchanged.
   Only themes with evidence at all three levels can set the order. */
const choices=[
 ['regie','Maak duidelijk wie beslist en wie uitvoert','Bestuur en vastgoedmanager',
  'Zonder voldoende tijd en een duidelijk mandaat kunnen zelfs goedgekeurde plannen blijven liggen.',
  'Leg het werk dat moet doorgaan naast de bezetting. Verdeel beslisruimte, uitvoering en vervanging. Laat het bestuur bij tekorten kiezen welk werk kan wachten.',
  'Een taakverdeling met beschikbare uren, vervanging en een beslisser bij conflicten.',
  'de inzet van mensen en bevoegdheden','het aandeel kerntaken met een eigenaar en vervanger'],
 ['koers','Maak keuzes over de toekomst van de gebouwen','Bestuur en gebruikersvertegenwoordiging',
  'Zonder een gedeeld beeld van de toekomstige ruimtebehoefte is moeilijk uit te leggen waarom de ene locatie voorrang krijgt.',
  'Vergelijk de verwachte vraag met het huidige gebruik en de kosten. Leg per locatie vast wanneer behoud, aanpassing of afbouw past bij de doelen van de organisatie.',
  'Een besluit per locatie met een termijn en de gevolgen voor het onderhoud.',
  'de toekomstige functie van de gebouwen','het aandeel investeringen dat aansluit bij een locatiebesluit'],
 ['begroting','Breng de financiële ruimte en verplichtingen samen','Controller en vastgoedmanager',
  'Als verplichtingen en uitvoeringskosten buiten beeld blijven, kan de ruimte voor nieuwe investeringen te ruim worden ingeschat.',
  'Vergelijk de uitgaven en lopende verplichtingen per locatie met de begroting. Leg tekorten en de gevolgen van uitstel voor aan de directie.',
  'Een onderbouwd besluit over dekking, uitstel en de resterende investeringsruimte.',
  'de financiële dekking','het verschil tussen de begroting en de verwachte eindkosten'],
 ['begroting','Vertaal het MJOP naar een haalbaar jaarplan','Onderhoudsplanner en controller',
  'Een meerjarenplan geeft pas richting aan de uitvoering als geld, capaciteit en toegang tot de gebouwen tegelijk beschikbaar zijn.',
  'Toets het MJOP aan inspecties en het beoogde gebruik van de locaties. Bepaal met beheer welke maatregelen dit jaar nodig zijn en wat verantwoord kan wachten.',
  'Een jaarplan met budget, beschikbare uren en een herbeoordelingsdatum voor uitgesteld werk.',
  'de haalbaarheid van het onderhoudsplan','het aantal uitgestelde maatregelen zonder nieuw besluit'],
 ['uitvoering','Maak zichtbaar wat op de locaties gebeurt','Vastgoedmanager en locatiebeheerders',
  'Als locaties afwijkingen verschillend vastleggen, kan het bestuur lastig beoordelen of de begroting en de dienstverlening nog op elkaar aansluiten.',
  'Vergelijk gepland en uitgevoerd werk met de kosten en de ervaringen van gebruikers. Spreek af wie afwijkingen beoordeelt en wanneer een besluit van de directie nodig is.',
  'Een gedeeld overzicht van afwijkingen, gevolgen voor gebruikers en besluiten over herstel.',
  'de resultaten op de locaties','het aantal open herstelpunten na de afgesproken termijn'],
 ['regie','Organiseer gezamenlijke besluitvorming','Directie, vastgoed, financiën en gebruikers',
  'Wanneer afdelingen afzonderlijk prioriteiten kiezen, kan de uitvoering vastlopen op tegengestelde afspraken over capaciteit en budget.',
  'Vergelijk de prioriteiten van gebruikers, beheer en financiën. Spreek af wie conflicten beslecht en hoe locaties horen waarom een keuze is gemaakt.',
  'Een gezamenlijke besluitenlijst met eigenaar, termijn en terugkoppeling naar de locaties.',
  'de afstemming tussen afdelingen','de doorlooptijd van besluiten die meerdere afdelingen raken'],
 ['begroting','Maak de gebouwgegevens betrouwbaar','Gegevensbeheerder en onderhoudsplanner',
  'Als beheer en financiën van verschillende gegevens uitgaan, kunnen onderhoudstaken of kosten ontbreken of dubbel meetellen.',
  'Vergelijk het gebouwenregister met inspecties, contracten en het MJOP. Los eerst verschillen op die de investeringskeuze of onderhoudsdekking veranderen.',
  'Eén gecontroleerde registratie met een bron, beheerder en actualisatiedatum per locatie.',
  'de betrouwbaarheid van de vastgoedgegevens','het aantal onverklaarde verschillen tussen register en MJOP'],
 ['risico','Bepaal welke verplichtingen nu aandacht vragen','Vastgoedmanager en technisch beheer',
  'Onduidelijkheid over verplichtingen kan gevolgen hebben voor gebruikers en beperkt de ruimte om werkzaamheden uit te stellen.',
  'Controleer per locatie keuringsbewijzen, open herstelpunten en energiedoelen. Behandel urgente risico’s direct. Plan overige maatregelen samen met het onderhoud.',
  'Een onderbouwde volgorde van maatregelen, met eigenaar en termijn per verplichting.',
  'risico’s en verplichtingen','het aantal open herstelpunten waarvan de termijn is verstreken'],
 ['uitvoering','Leg vast welke prestaties leveranciers leveren','Contractmanager en locatiebeheerders',
  'Zonder duidelijke afspraken over de oplevering kan de organisatie moeilijk toetsen of betaald werk ook het gewenste resultaat heeft.',
  'Vergelijk de contractafspraken met het onderhoudsplan en de prestaties op locatie. Wijs aan wie ontbrekend werk opvolgt en wie de oplevering aanvaardt.',
  'Een overzicht van de afgesproken prestaties, de controle en het herstel bij afwijkingen.',
  'de prestaties van leveranciers','het aandeel opdrachten met een gecontroleerde oplevering']
];
function rankThemes(r){
  const order=[0,1,5,6,3,2,4,8,7];
  const count=t=>t.list.filter(q=>q.value!==null&&q.value<=60).length;
  return r.rows.filter(t=>trusted(t)&&count(t)>0)
    .sort((a,b)=>a.mean-b.mean||count(b)-count(a)||order.indexOf(a.i)-order.indexOf(b.i));
}
function programme(selected){
  const times=['Maand 1','Maand 2–3','Maand 4–6'];
  const tasks=selected.map((t,i)=>{
    const [,title,owner,,action,output]=choices[t.i];
    const baseline=i===0?' Meet bij de start '+choices[t.i][7]+'.':'';
    return step(times[i],title,owner,action+baseline,output);
  });
  const focus=choices[selected[0].i][6];
  if(tasks.length===1)tasks.push(step(times[1],'Toets de aanpak met de betrokken teams','Vastgoedmanager, financiën en gebruikers',
    'Pas de afspraken over '+focus+' toe op een actueel besluit. Vergelijk de verwachte kosten en inzet met wat het team daadwerkelijk nodig heeft.',
    'Een getoetste werkwijze en een besluit over de benodigde middelen.'));
  if(tasks.length===2)tasks.push(step(times[2],'Verwerk de afspraken in de bedrijfsvoering','Vastgoedmanager en teamleiders',
    'Neem de besluiten op in het jaarplan en de werkafspraken van de betrokken teams. Laat de locaties terugmelden waar de afspraken nog niet uitvoerbaar zijn.',
    'Een vastgesteld jaarplan met verantwoordelijken en een overlegmoment voor afwijkingen.'));
  const indicator=choices[selected[0].i][7];
  tasks.push(step('Maand 7–12','Beslis op basis van het effect op de locaties','Bestuur, vastgoed en financiën',
    'Vergelijk '+indicator+' met de beginsituatie. Bespreek de gevolgen voor gebruikers en kosten. Stel waar nodig de prioriteiten voor het volgende jaar bij.',
    'Een bestuursbesluit over wat doorgaat, wat verandert en welke middelen daarvoor beschikbaar zijn.'));
  return tasks;
}
function completeEvidence(r){
  const missing=r.layers.filter(l=>!supported(l)).map(l=>l.name.toLowerCase());
  return {
    type:'aanvullen',title:'Vul het beeld van de organisatie samen aan',
    decision:(missing.length?'Op '+list(missing)+' niveau is minder dan de helft van de vragen beoordeeld. ':'')+
      'De antwoorden laten nog geen conclusie over de hele vastgoedorganisatie toe. Gebruik de analyse hieronder als agenda om gezamenlijk te bepalen hoe beleid, middelen en uitvoering op elkaar aansluiten.',
    guard:'Stel eerst vast welke taken, locaties en verantwoordelijkheden onder deze beoordeling vallen. Een onbekend antwoord is geen tekortkoming.',
    steps:[
      step('Week 1','Baken de portefeuille en taken af','Opdrachtgever en vastgoedmanager',
        'Stel vast welke locaties en uitbestede taken meetellen. Beoordeel samen of de uitsluitingen passen bij de eigen verantwoordelijkheid.',
        'Een gedeeld overzicht van taken, eigenaren en de te beoordelen locaties.'),
      step('Week 2','Verbind plannen met middelen','Vastgoed en financiën',
        'Vergelijk voor dezelfde periode de beleidsdoelen, de onderhoudsplanning, de begroting en de beschikbare uren.',
        'Per beoogd resultaat zijn de bron en de nog te beantwoorden vragen bekend.'),
      step('Week 3','Toets de afspraken aan de praktijk','Beheer, inkoop en locaties',
        'Vergelijk de resultaten van beheer en leveranciers met de afspraken. Verifieer de informatie over energie, keuringen en open acties.',
        'Een overzicht van wat aantoonbaar werkt, wat afwijkt en welke informatie ontbreekt.'),
      step('Week 4','Bepaal samen de ontwikkelprioriteiten','Bestuur en verantwoordelijken van alle drie de niveaus',
        'Werk de scan bij en bespreek welke verschillen gevolgen hebben voor gebruikers, risico’s en middelen.',
        'Een gedragen beoordeling en een voorstel voor de eerste prioriteiten met eigenaren en termijnen.')
    ],
    measure:'Trek pas een organisatiebrede conclusie wanneer bestuur, planning en uitvoering dezelfde afbakening hanteren en de antwoorden gezamenlijk kunnen onderbouwen.',
    follow:'Herhaal de scan na de werksessies. Beperk conclusies tot de onderdelen die u met stukken en praktijkervaring kunt onderbouwen.',
    issue:'Wat moeten we nog weten om de vastgoedorganisatie als geheel te kunnen beoordelen?'
  };
}

function sustain(r){
  const check=r.verification.length||r.partial;
  return {
    type:check?'controleren':'behouden',title:check?'Onderbouw de samenhang tussen beleid en praktijk':'Houd uw vastgoedorganisatie gezond bij veranderingen',
    decision:contrast(r).text+' De beoordeelde antwoorden wijzen op een stevige basis. '+(check?'Verifieer eerst de punten die nog onzeker zijn.':'Bewaak vooral of de werkwijze standhoudt bij veranderingen in bezetting, gebruik en contracten.'),
    guard:'Gebruik de bestaande overlegmomenten om de kwaliteit van de besluitvorming en de uitkomsten voor gebruikers te toetsen.',
    steps:[
      step('Maand 1',check?'Controleer de onderbouwing':'Bevestig de uitgangspunten','Vastgoedmanager en beheer',
        check?'Controleer de open punten aan de hand van de actuele dossiers. Vul ontbrekende gegevens aan en wijs per afwijking een verantwoordelijke aan.':'Vergelijk de doelen voor de portefeuille met de verwachte vraag, de teambezetting en de financiële ruimte.',
        'Bevestigde uitgangspunten en een overzicht van beslissingen die heroverweging vragen.'),
      step('Maand 2–3','Toets de houdbaarheid van het jaarplan','Vastgoed en financiën',
        'Bereken wat wijzigingen in gebruik, prijzen of capaciteit betekenen voor de uitvoering van het MJOP en de energiedoelen.',
        'Het bestuur weet bij welke verandering het investeringsprogramma moet worden aangepast.'),
      step('Maand 4–6','Controleer de overdraagbaarheid','Beheer, inkoop en locaties',
        'Laat collega’s van verschillende locaties elkaars dossiers beoordelen op uitvoerbaarheid, resultaten, keuringen en afspraken met leveranciers.',
        'De teams kunnen besluiten en prestaties reconstrueren en hebben verschillen besproken.'),
      step('Maand 7–12','Verwerk de uitkomsten in de volgende cyclus','Bestuur en vastgoedmanager',
        'Vergelijk de resultaten met de beoogde kwaliteit, kosten en duurzaamheid. Herzie waar nodig de criteria voor toekomstige investeringen.',
        'De aanpassingen zijn zichtbaar in de portefeuillekeuzes, de begroting en de werkafspraken.')
    ],
    measure:'De organisatie blijft gezond als ook bij veranderingen duidelijk is welke doelen voorrang hebben, wie mag bijsturen en welk effect dat voor gebruikers heeft.',
    follow:'Vergelijk na een jaar de nieuwe scan met de resultaten voor gebruikers, de werkelijke kosten en de ontwikkeling van de risico’s.',
    issue:'Hoe houdt u de portefeuille betaalbaar en de dienstverlening op peil als de vraag of de beschikbare capaciteit verandert?'
  };
}
function develop(r){
  const ranked=rankThemes(r);
  if(!ranked.length)return completeEvidence(r);
  // Distinguish the weakest observed result from the best place to intervene.
  // Evidence and a mandate can be prerequisites for a budget decision.
  const vulnerable=ranked[0];
  const sequence=[0,5,1,4,6,8,7,3,2];
  const selected=ranked.slice(0,3).sort((a,b)=>sequence.indexOf(a.i)-sequence.indexOf(b.i));
  if(selected.some(t=>t.i===7)&&[103,111,119].some(n=>low(r,n)))
    selected.sort((a,b)=>Number(b.i===7)-Number(a.i===7));
  const [first,second,third]=selected;
  const [route,title,,reason,,,focus,indicator]=choices[first.i];
  const strongest=r.rows.filter(trusted).reduce((a,b)=>a.mean>=b.mean?a:b);
  const describe=t=>names[t.i]+' ('+percent(t.mean)+')';
  const lowCells=vulnerable.layers.filter(l=>supported(l));
  const weak=lowCells.slice().sort((a,b)=>a.mean-b.mean)[0];
  const spread=lowCells.length?Math.max(...lowCells.map(rounded))-rounded(weak):0;
  const isolated=vulnerable.list.filter(q=>q.value!==null&&q.value<=60).length===1;
  const tied=ranked.filter(t=>rounded(t)===rounded(vulnerable));
  const intro=isolated&&vulnerable.mean>80?
    'Binnen '+describe(vulnerable)+' valt één antwoord op. Toets eerst of het om een uitzondering gaat voordat u de werkwijze breder verandert.':
    tied.length>3?'Bij '+tied.length+' thema’s ligt de score op '+percent(vulnerable.mean)+'. Pak de onderlinge afhankelijkheden aan om te voorkomen dat teams tegelijk aan te veel verbeteringen werken.':
    tied.length>1?'De scores voor '+list(tied.map(describe))+' zijn gelijk. Begin bij de afspraken die de andere verbeteringen mogelijk maken.':
    strongest.mean>=80&&rounded(strongest)-rounded(vulnerable)>=10?
    'Uw organisatie kan voortbouwen op '+describe(strongest)+'. De meeste ruimte voor verbetering ligt bij '+describe(vulnerable)+'.':
    'De antwoorden wijzen vooral op ruimte voor verbetering bij '+describe(vulnerable)+'.';
  const detail=spread>=10?' Binnen '+names[vulnerable.i]+' vraagt vooral het '+weak.name.toLowerCase()+'e niveau aandacht ('+percent(weak.mean)+').':'';
  const nextAction=[
    'Bepaal hoeveel tijd en beslisruimte het team nodig heeft',
    'Bepaal welke gebouwen u op termijn nodig heeft',
    'Laat het bestuur besluiten welk werk financiering krijgt en welk uitstel verantwoord is',
    'Vertaal de uitkomsten naar een uitvoerbaar onderhoudsplan',
    'Vergelijk het geplande werk met de resultaten per locatie',
    'Spreek af hoe de afdelingen knelpunten oplossen',
    'Controleer met beheer en financiën of de gebouwgegevens de praktijk juist weergeven',
    'Breng de verplichtingen en de gevolgen van uitstel in kaart',
    'Toets of leveranciers de afgesproken prestaties leveren'
  ];
  const handover=[
    'Met een duidelijk mandaat kunnen de betrokken teams samen de volgende stap zetten.',
    'De functie van elk gebouw bepaalt welke prestaties nodig zijn.',
    'De beschikbare middelen bepalen wat dit jaar haalbaar is.',
    'Het jaarplan maakt zichtbaar wat nog geen dekking heeft.',
    'Gebruik verschillen tussen planning en realisatie om de onderliggende aannames te toetsen.',
    'Gebruik het overleg om één afweging voor de hele organisatie te maken.',
    'Met betrouwbare gegevens kan de directie de consequenties van uitstel afwegen.',
    'Maak eerst ruimte voor verplichtingen die geen uitstel dulden.',
    'Wat buiten de contracten valt, moet de organisatie zelf regelen.'
  ];
  const link=second?
    (first.i===4&&second.i===6?'Gebruik het overleg tussen beheer en financiën om verschillen tussen planning en uitvoering te verklaren. Controleer daarbij of de gebouwgegevens volledig zijn.':
      handover[first.i]+' '+nextAction[second.i]+'.')+
    (third?' '+nextAction[third.i]+'.':''):
    'Toets met de betrokken teams waar de huidige werkwijze tekortschiet en welke aanpassing haalbaar is.';
  const agenda=selected.map(t=>describe(t));
  const guard='Begin bij '+agenda[0]+'. '+(second?'Richt u daarna op '+agenda[1]+(third?' en vervolgens op '+agenda[2]:'')+'. ':'')+
    'Toets deze volgorde aan de gevolgen voor gebruikers en de beschikbare capaciteit. Beoordeel urgente risico’s direct.';
  return {
    type:'verbeteren',route,title,decision:intro+detail+(first.i!==vulnerable.i?' Begin bij '+focus+' ('+percent(first.mean)+'). ':' ')+reason+' '+link,
    guard,prioriteiten:selected.map(t=>t.i),steps:programme(selected),
    measure:'Volg '+indicator+'. Spreek vooraf een streefwaarde af en controleer met de locaties of de verandering ook voor gebruikers werkt.',
    follow:'Herhaal de scan na twaalf maanden met dezelfde afbakening. Vergelijk de uitkomst met de beginwaarde, de kosten en de ervaringen van gebruikers.',
    issue:'Welke afspraken over '+focus+' zijn nu nodig en wie kan daarover besluiten?'
  };
}
export function buildAdvice(r){
  const relevant=r.rows.filter(t=>t.excluded<t.total);
  const sparse=!supported(r)||r.layers.some(l=>!supported(l))||relevant.some(t=>t.num<(t.total-t.excluded)/2);
  const limited=sparse||(r.gaps.length>0&&!rankThemes(r).length)||links.some(({ids})=>ids.every(id=>!trusted(r.rows[id])))||
    (r.gaps.length>0&&r.gaps.every(q=>!supported(r.rows[q.theme.i])));
  const a=limited?completeEvidence(r):r.gaps.length?develop(r):sustain(r);
  const body=sections(r,!r.gaps.length);
  const contactOutcome=limited?
    'Spreek met Bakermat af hoe u de ontbrekende informatie verzamelt, wie de uitkomsten toetst en wanneer u de prioriteiten vaststelt.':
    'Bepaal met Bakermat de prioriteiten voor het eerste jaar. Leg per besluit vast wie verantwoordelijk is, welke capaciteit en middelen nodig zijn en wanneer het bestuur het resultaat toetst.';
  return {...a,limited,sections:body,check:verification(r),
    people:'de bestuurlijke opdrachtgever, de vastgoedmanager, financiën en een vertegenwoordiger van de locaties',
    bring:'de vastgoedstrategie, het MJOP, de jaarbegroting en de laatste rapportage over uitvoering en risico’s',
    contactOutcome,
    questionText:`Wij willen graag een vervolgafspraak met Bakermat Vastgoedmanagement over ons VastgoedKompas. Onze gespreksvraag is ‘${a.issue}’ We willen de prioriteiten, verantwoordelijken, middelen en evaluatiemomenten voor onze organisatie afspreken.`};
}

// A local, editable schedule with the same priorities as the advisory report.
// No answer codes, free text, contact details or saved notes are exported here.
export function planningRows(a){
  const rows=[['Prioriteit','Periode','Onderwerp','Voorgestelde rol','Aanpak','Beoogd resultaat','Naam verantwoordelijke','Startdatum','Beslisdatum','Voortgang','Bewijs of besluit']];
  if(a.check)rows.push(['Direct','Nu','Onderbouwing controles','Vastgoedmanager en beheer',a.check,'Een overzicht van de open punten, eigenaren en termijnen.','','','','','']);
  for(const [i,s] of a.steps.entries())rows.push([i+1,s.when,s.title,s.owner,s.action,s.output,'','','','','']);
  rows.push(['Evaluatie',a.limited?'Na de werksessies':'Na 12 maanden','Herbeoordeling','Bestuur en vastgoedmanager',a.follow,a.measure,'','','','','']);
  return rows;
}


// Apply the same reading to the web report, both PDFs and the editable plan.
// Existing signed reports include repeated actions before their questions.
export function integratedPlan(plan,parts){
  if(plan.limited||!Array.isArray(parts)||parts.length!==5||
    !parts.every(t=>typeof t==='string'&&t.length<=480&&!/[<>\x00-\x1f]/u.test(t)))return plan;
  const [why,risk,quarter,half,year]=parts;
  const previous=quarter.startsWith('Maand 1');
  const decision=(part,step)=>{
    const prefix=step.owner+' – '+step.action.split('. ')[0].replace(/\.$/,'')+'. ';
    if(part.startsWith(prefix))return part.slice(prefix.length);
    return previous?'':part;
  };
  const prompts=['',previous?'':quarter,decision(half,plan.steps[2]),decision(year,plan.steps[3])];
  return {...plan,decision:risk+' '+why,
    steps:plan.steps.map((step,i)=>prompts[i]?{...step,output:step.output+' '+prompts[i]}:step)};
}
