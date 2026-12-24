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

const broad=[
  'Stel de continuïteit van het beheer veilig',
  'Leg verantwoordelijkheden en middelen samen vast',
  'Maak van afzonderlijke werkwijzen één aanpak',
  'Verbind investeringen, beheer en resultaten',
  'Houd de koers en de prestaties van de portefeuille in beeld'
];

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
  }else if(low(r,94)&&low(r,56)&&low(r,40)){
    finding=`De koppeling tussen vastgoedgegevens, onderhoudsplanning en budget verdient voorrang. De financiële onderbouwing (${percent(budget.mean)}) is minder sterk dan de planning (${percent(plan.mean)}). Een begroting kan op papier sluiten terwijl werk ontbreekt of dubbel meetelt.`;
  }else if(band(data.mean)<3||low(r,93)||low(r,94)){
    finding=`De vastgoedgegevens (${percent(data.mean)}) verdienen als eerste aandacht bij de planning. Als beheer en financiën verschillende bronnen gebruiken, is moeilijk te bepalen of het onderhoudsbudget de hele portefeuille dekt.`;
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
function priority(r,profile){
  const weak=ids=>ids.some(i=>trusted(r.rows[i])&&band(r.rows[i].mean)<3);
  if(band(r.mean)<2)return 'regie';
  if(profile.first!=null)return ['koers','begroting','uitvoering'][profile.first];
  if(weak([0,5]))return 'regie';
  if(weak([7,8])||[103,111,119].some(n=>low(r,n)))return 'risico';
  if(weak([6,3,2])||[94,56,40].filter(n=>low(r,n)).length>=2)return 'begroting';
  if(weak([4]))return 'uitvoering';
  if(weak([1])||[5,16,20,31].some(n=>low(r,n)))return 'koers';
  return 'samenhang';
}
const entry={
  regie:{
    title:'Verdeel de bestuurlijke verantwoordelijkheid',
    reason:'Begin bij de taken die voor de continuïteit essentieel zijn. Zolang bevoegdheden en capaciteit onduidelijk zijn, blijft ook een goed jaarplan kwetsbaar.',
    start:'Bepaal welke dienstverlening moet doorgaan. Benoem een bestuurlijk opdrachtgever en een verantwoordelijke per taak. Regel vervanging en maak tijd vrij voor het verbeterwerk.',
    proof:'Het bestuur bevestigt de taakverdeling, de beschikbare uren en de besluiten die locaties zelf mogen nemen.',
    issue:'Welke beslissingen horen bij het bestuur en welke bevoegdheden en capaciteit hebben de locaties nodig?'
  },
  risico:{
    title:'Breng risico’s en verantwoordelijkheden in beeld',
    reason:'Geef de risico’s voor gebruikers en continuïteit voorrang. De uitkomst bepaalt hoeveel ruimte daarna beschikbaar is voor andere investeringen.',
    start:'Breng met inkoop en beheer de lopende verplichtingen, contracten en open herstelpunten per locatie in beeld. Wijs aan wie de uitvoering en het bewijs controleert.',
    proof:'Per belangrijk risico zijn eigenaar, termijn en tijdelijke maatregel bekend. Het bestuur besluit welke risico’s eerst aandacht krijgen.',
    issue:'Welke risico’s vragen direct een besluit en hoe verwerkt u die in contracten, onderhoud en budget?'
  },
  begroting:{
    title:'Maak de opgave en de financiële ruimte zichtbaar',
    reason:'Begin met een gedeeld beeld van de portefeuille. Stel daarna het jaarplan vast en gebruik de resultaten van het beheer voor de volgende begroting.',
    start:'Laat het bestuur de gewenste functies en kwaliteit per locatie bevestigen. Vergelijk de gebouwgegevens, geplande ingrepen, contractdekking en financiële verplichtingen. Leg vast wie verschillen oplost.',
    proof:'Per locatie is duidelijk welk werk al is gedekt en welke keuzes nog geld of capaciteit vragen.',
    issue:'Hoe weegt u de toekomstige ruimtebehoefte, de onderhoudsopgave en de financiële ruimte tegen elkaar af?'
  },
  uitvoering:{
    title:'Bepaal welke prestaties u van beheer verwacht',
    reason:'Begin bij de uitkomsten voor gebruikers. Die laten zien waar de bestaande beleidsafspraken aanpassing vragen in de planning, de inzet van mensen of de contracten.',
    start:'Laat locaties, beheer en inkoop de afgesproken kwaliteit vergelijken met de geleverde prestaties. Benoem de structurele afwijkingen en bepaal wie daarover mag beslissen.',
    proof:'Het bestuur bevestigt de kwaliteitseisen. Per afwijking is duidelijk wie beslist, wie uitvoert en wanneer bijsturing nodig is.',
    issue:'Hoe zorgt u dat prestaties op de locaties leiden tot betere contracten, realistische budgetten en gerichte investeringen?'
  },
  koers:{
    title:'Bepaal wat de portefeuille moet bijdragen',
    reason:'Maak de toekomstige vraag naar ruimte leidend voor de verdeling van mensen en middelen. Anders bestaat het risico dat de onderhoudsplanning de investeringskeuzes bepaalt.',
    start:'Vergelijk de verwachte vraag naar ruimte met het huidige gebruik en de beschikbare capaciteit. Laat het bestuur vaststellen wanneer behoud, aanpassing of afbouw passend is.',
    proof:'Vastgestelde keuzes per deel van de portefeuille, met een verantwoordelijke en criteria voor heroverweging.',
    issue:'Welke huisvesting blijft nodig en hoe vertaalt u dat naar investeringskeuzes, personele inzet en beheer?'
  },
  samenhang:{
    title:'Leg de gezamenlijke prioriteiten vast',
    reason:'Beoordeel de prestaties en kosten van de hele portefeuille in samenhang. Daarmee wordt zichtbaar welk werk de meeste waarde heeft voor gebruikers.',
    start:'Stel met de directie, financiën en beheer de gewenste kwaliteit, beschikbare middelen en grenzen aan uitstel vast. Verdeel de beslissingsbevoegdheid tussen directie en locaties.',
    proof:'Een vastgesteld overzicht van de doelen, verantwoordelijkheden, capaciteit en benodigde besluiten per locatie.',
    issue:'Hoe verbindt u doelen, middelen en prestaties in één jaarlijkse cyclus voor uw vastgoedorganisatie?'
  }
};
const step=(when,title,owner,action,output)=>({when,title,owner,action,output});
function programme(r,route){
  const start=entry[route];
  const resourceGap=low(r,56)||low(r,40)||low(r,94)||r.rows[3].num&&band(r.rows[3].mean)<3;
  const deliveryGap=low(r,67)||low(r,114)||low(r,127)||r.rows[4].num&&band(r.rows[4].mean)<3;
  return [
    step('Maand 1',start.title,'Bestuur en vastgoedmanager',start.start,start.proof),
    step('Maand 2–3','Stel één uitvoerbaar jaarplan vast','Vastgoedmanager, controller en inkoop',
      (resourceGap?'Controleer of alle gebouwen en installaties in het MJOP zijn verwerkt. ':'Vergelijk per locatie de ruimtebehoefte met het verwachte gebruik. ')+
      'Weeg onderhoud en verduurzaming samen af. Reken per optie de kosten, uren en gevolgen van uitstel door.',
      'Per prioriteit zijn budget, capaciteit en eigenaar vastgelegd. Het bestuur beslist over tekorten en uitstel.'),
    step('Maand 4–6','Maak prestaties op alle locaties vergelijkbaar','Locatiebeheerders en contractmanagers',
      (deliveryGap?'Spreek met leveranciers en gebruikers af wanneer de dienstverlening voldoet. ':'Toets met gebruikers of de afgesproken kwaliteit wordt gehaald. ')+
      'Registreer kosten, energiegebruik en keuringsbewijs op dezelfde manier. Bespreek afwijkingen maandelijks met de planners.',
      'Voor elke belangrijke afwijking is een herstelactie afgesproken of ligt er een besluit over extra middelen.'),
    step('Maand 7–12','Stuur bij en bereid de volgende begroting voor','Bestuur, vastgoed en financiën',
      'Toets elk kwartaal de uitgaven aan de begroting. Volg het aandeel uitgesteld onderhoud en het aantal open herstelpunten. Beslis over investeringen en stel zo nodig de vastgoedstrategie bij.',
      'De besluiten zijn verwerkt in de volgende begroting, het MJOP en de contractafspraken. De locaties weten wat er verandert.')
  ];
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
  const profile=contrast(r),route=priority(r,profile),start=entry[route];
  const action={
    regie:'Reserveer daarom eerst capaciteit voor de kerntaken en maak duidelijk wie bij schaarste beslist.',
    risico:'Breng eerst de risico’s en verplichtingen in beeld voordat u de investeringsruimte verdeelt.',
    begroting:'We adviseren de directie om de toekomstige ruimtebehoefte, de beschikbare capaciteit en het onderhoudsbudget samen te beoordelen.',
    uitvoering:'Laat prestaties op de locaties beslissend zijn voor aanpassingen in planning en budget.',
    koers:'Neem de toekomstige ruimtebehoefte als uitgangspunt voor de verdeling van capaciteit en geld.',
    samenhang:'Beoordeel bij elke investering wat er voor gebruikers verandert en welke beheerlasten de organisatie aangaat.'
  };
  return {
    type:'verbeteren',route,title:profile.label||broad[band(r.mean)],
    decision:profile.text+' '+action[route],
    guard:start.reason,steps:programme(r,route),
    measure:'Een gezonde vastgoedorganisatie kan uitleggen waarom zij geld en mensen zo verdeelt. Locaties weten wat ze moeten leveren en het bestuur ziet welke resultaten aanleiding geven om bij te sturen.',
    follow:'Herhaal het Kompas na twaalf maanden met dezelfde afbakening. Vergelijk ook de kosten, het uitgestelde onderhoud en de resultaten voor gebruikers met de beginsituatie.',
    issue:start.issue
  };
}
export function buildAdvice(r){
  const relevant=r.rows.filter(t=>t.excluded<t.total);
  const sparse=!supported(r)||r.layers.some(l=>!supported(l))||relevant.some(t=>t.num<(t.total-t.excluded)/2);
  const limited=sparse||links.some(({ids})=>ids.every(id=>!trusted(r.rows[id])))||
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
