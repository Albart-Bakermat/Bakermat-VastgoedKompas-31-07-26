import {band,percent} from './methodiek.js';

// Proposals for one manageable trial. The thresholds below are acceptance criteria
// for the trial, never extra points in the score or industry benchmarks.
const paths=[
  {
    title:'Zorg dat het werk doorgaat als een collega uitvalt',
    decision:'Laat de teamleider de overdracht regelen van drie taken die bij uitval niet kunnen wachten. Bepaal welk ander werk daarvoor mag opschuiven.',
    risk:'Zonder heldere taakverdeling kan één drukke week al genoeg zijn om een controle of een opdracht te missen.',
    first:'Maak voor drie kritieke taken zichtbaar wie beslist, hoeveel tijd nodig is en wie kan overnemen. Vergelijk dit met de werkelijk beschikbare uren.',
    trial:'Laat een vervanger de taken met de bestaande instructies uitvoeren. Noteer waar informatie, toegang of bevoegdheid ontbreekt en herstel dat met het team.',
    measure:'Voor alle drie de taken zijn uren, bevoegdheid en vervanging geregeld. De vervanger heeft iedere taak zelfstandig kunnen uitvoeren.',
    follow:'Pas de werkverdeling aan en reserveer tijd voor overdracht bij elke personeelswissel.',
    issue:'Welke taken moeten ook bij uitval doorgaan, en welk werk kunnen we daarvoor uitstellen?',
    bring:'de taakverdeling, het rooster en de laatste werkvoorraad',
    ally:'de vervanger van een vaste beheerder',
    strength:'Vraag het team dat de taken verdeelt ook de benodigde uren voor de proef vrij te maken.'
  },
  {
    title:'Beslis eerst waarvoor u het gebouw nodig heeft',
    decision:'Laat het bestuur voor één komende investering bepalen welke huisvesting gebruikers straks nodig hebben. Maak de keuze tussen behouden, aanpassen en vervangen daarvan afhankelijk.',
    risk:'Een technische ingreep kan geld vastleggen in ruimte die later te groot, te klein of ongeschikt blijkt.',
    first:'Zet voor één locatie de bezetting, verwachte vraag en bruikbare ruimte voor de komende vijf jaar naast elkaar. Bespreek de aannames met gebruikers.',
    trial:'Werk twee haalbare alternatieven uit met dezelfde looptijd en hetzelfde prijspeil. Toon per optie de ruimte, de kosten en het effect op gebruikers tijdens het werk.',
    measure:'Voor beide opties zijn vraag, kosten en gevolgen vergelijkbaar. Het besluit vermeldt de doorslaggevende reden en wanneer heroverweging nodig is.',
    follow:'Neem het besluit en de aannames op in het huisvestingsplan en werk het onderhoudsbudget bij.',
    issue:'Welke verandering in de ruimtebehoefte zou onze voorkeurskeuze voor de investering doen kantelen?',
    bring:'de bezettingscijfers, vraagprognose en een investeringsvoorstel',
    ally:'een vertegenwoordiger van de gebruikers',
    strength:'Gebruik de huisvestingsdoelen als maatstaf om te bepalen welke verbetering voorrang krijgt.'
  },
  {
    title:'Maak zichtbaar wat een onderhoudsbesluit werkelijk kost',
    decision:'Laat vastgoed en financiën samen één prognose maken. Begin met de drie grootste onderhoudsposten en laat de budgethouder beslissen over elk onverklaard verschil.',
    risk:'Een sluitend jaartotaal kan verhullen dat werk is uitgesteld of dat dezelfde kosten tweemaal zijn begroot.',
    first:'Kies de drie grootste onderhoudsposten. Leg de oorspronkelijke raming, het vrijgegeven bedrag, openstaande opdrachten en betalingen naast elkaar.',
    trial:'Bereken per post het verwachte eindbedrag. Splits verschillen uit naar prijs, omvang en verschuiving in de tijd. Bespreek de gevolgen van uitstel met de beheerder.',
    measure:'Alle drie de bedragen zijn tot een maatregel te herleiden. Elk verschil heeft een verklaring en een besluit over dekking of uitstel.',
    follow:'Verwerk de besluiten in de jaarprognose en bespreek afwijkingen voortaan maandelijks.',
    issue:'Welke uitgaven zijn al toegezegd en bij welke afwijking moet de budgethouder opnieuw beslissen?',
    bring:'de begroting, het overzicht van verplichtingen en de laatste prognose',
    ally:'de beheerder die opdrachten verstrekt',
    strength:'Laat de controller bij de proef zichtbaar maken welke tijd en kosten de wijziging bespaart of vraagt.'
  },
  {
    title:'Laat de jaarbegroting volgen uit aantoonbaar onderhoud',
    decision:'Geef beheer en financiën samen de opdracht één jaarplan te controleren vóór de volgende budgetronde. Laat bewust uitgesteld werk apart goedkeuren.',
    risk:'Als een installatie ontbreekt in het meerjarenonderhoudsplan (MJOP), kan de rekening pas komen als het werk al moet worden uitgevoerd.',
    first:'Controleer voor één locatie welke installaties aanwezig zijn. Vergelijk de laatste inspecties met het meerjarenonderhoudsplan (MJOP) en de lopende contracten.',
    trial:'Volg de vijf belangrijkste ingrepen tot de jaarbegroting. Noteer per ingreep noodzaak, uitvoeringsjaar, kosten en dekking. Laat de gevolgen van uitstel beoordelen.',
    measure:'Alle vijf de ingrepen hebben budget, contractdekking of een gemotiveerd besluit over uitstel. Per uitstel is een nieuwe beoordelingsdatum vastgelegd.',
    follow:'Leg vast wanneer inspecties, het MJOP en de jaarbegroting voortaan samen worden bijgewerkt.',
    issue:'Welke ingrepen mogen niet doorschuiven en waar ontbreekt nog een onderbouwd budgetbesluit?',
    bring:'de installatielijst, het onderhoudsplan en de jaarbegroting',
    ally:'de controller',
    strength:'Gebruik de actualisatie van het onderhoudsplan als vast moment om de uitkomst te toetsen.'
  },
  {
    title:'Gebruik storingen om onderhoud en budget bij te sturen',
    decision:'Laat beheer en financiën maandelijks beslissen welke terugkerende storingen gepland onderhoud vragen. Test dit met tien meldingen op één locatie. Spreek vooraf met gebruikers af hoe snel zij een oplossing mogen verwachten.',
    risk:'Een werkbon kan administratief klaar zijn terwijl de gebruiker nog hinder ervaart. Dan blijft ook buiten beeld welk terugkerend probleem planmatig onderhoud vraagt.',
    first:'Neem de laatste tien meldingen, ook de gewone. Zoek per melding de installatie, afgesproken termijn, werkbon en terugkoppeling op. Tel hoe vaak iets ontbreekt.',
    trial:'Test de afspraak bij tien nieuwe meldingen. Noteer de beloofde en werkelijke oplostijd en bel de melder na. Bespreek te late of herhaalde storingen met de onderhoudsplanner.',
    measure:'Bij alle tien de meldingen zijn termijn en terugkoppeling terug te vinden. Voor iedere overschrijding of herhaling is besloten wat er met de oorzaak gebeurt.',
    follow:'Bespreek maandelijks welke storingen terugkomen. Laat de budgethouder de kosten van repareren en vervangen afwegen. Werk het onderhoudsplan en de begroting bij.',
    issue:'Wanneer mag een melding dicht en wanneer moet een herhaalde storing leiden tot gepland onderhoud?',
    bring:'tien recente meldingen, de bijbehorende werkbonnen en het onderhoudsplan',
    ally:'een medewerker die meldingen afhandelt',
    strength:'Gebruik recente werkbonnen om te zien wat de voorgestelde verandering op de werkvloer vraagt.'
  },
  {
    title:'Maak bij ieder besluit duidelijk wie de volgende stap zet',
    decision:'Kies één soort wijziging waarbij meerdere afdelingen betrokken zijn. Laat één persoon bewaken dat het advies, de goedkeuring en de uitvoering bij elkaar komen.',
    risk:'Als overleg geen duidelijk besluit oplevert, kan een opdracht al zijn verstrekt voordat de gevolgen voor andere afdelingen bekend zijn.',
    first:'Volg drie recente wijzigingen. Noteer wie om advies is gevraagd, wie mocht besluiten en wanneer de uitvoerder het besluit kreeg.',
    trial:'Gebruik in het bestaande overleg één besluitenlijst. Test bij drie nieuwe wijzigingen wie adviseert, wie tekent en wie bij de aanvrager controleert of het werk klaar is.',
    measure:'Voor alle drie de wijzigingen zijn besluit, eigenaar en termijn bekend. De aanvrager weet wat er met het verzoek is gebeurd.',
    follow:'Neem de taakverdeling op in de vaste agenda en bespreek openstaande besluiten bij elk overleg.',
    issue:'Wie mag bij een wijziging beslissen en hoe hoort de aanvrager of de afspraak is uitgevoerd?',
    bring:'de laatste besluitenlijst en drie wijzigingsverzoeken',
    ally:'een aanvrager van een wijziging',
    strength:'Gebruik het gezamenlijke overleg om afwijkingen te bespreken en meteen een besluit vast te leggen.'
  },
  {
    title:'Bepaal welke gegevens een onderhoudsbesluit mogen sturen',
    decision:'Wijs per gegeven één verantwoordelijke aan die bij tegenstrijdige bestanden de juiste waarde vaststelt. Begin waar een fout de planning of de kosten direct verandert.',
    risk:'Als twee afdelingen een andere lijst gebruiken, kan hetzelfde werk tweemaal worden begroot of juist helemaal ontbreken.',
    first:'Vergelijk voor tien installaties het register, de onderhoudsplanning en de laatste werkbon. Noteer welke codes, kenmerken of datums verschillen.',
    trial:'Laat de beheerder verschillen op locatie controleren. Leg vast wie de juiste waarde kiest en waarom. Laat een collega de correcties in de planning en de begroting terugzoeken.',
    measure:'Alle tien de installaties zijn in de drie bronnen herkenbaar. Elke correctie heeft een datum, een verantwoordelijke en een controle op de gevolgen voor het budget.',
    follow:'Maak de controle onderdeel van iedere oplevering en wijs iemand aan die wijzigingen verwerkt.',
    issue:'Wie bepaalt bij twee verschillende registraties welke waarde klopt en wie werkt daarna de plannen bij?',
    bring:'twee versies van een objectlijst en de bijbehorende werkbonnen',
    ally:'de beheerder die wijzigingen doorvoert',
    strength:'Gebruik de objectregistratie om de uitkomst van de proef ook voor collega’s terugvindbaar te maken.'
  },
  {
    title:'Breng controles en energiemaatregelen in één planning samen',
    decision:'Wijs één beheerder aan die bijhoudt welke controles nodig zijn en wie herstel opvolgt. Beoordeel daarna welke energiemaatregel met gepland onderhoud kan worden gecombineerd.',
    risk:'Een geplande controle zegt nog niets over de uitvoering. Losse energieplannen kunnen bovendien leiden tot dubbel werk aan dezelfde installatie.',
    first:'Bekijk voor één locatie de relevante installaties, rapporten en open herstelpunten. Leg vast wie het bewijs controleert en wanneer opvolging nodig is.',
    trial:'Kies één vervanging. Vergelijk apart uitvoeren met combineren met een energiemaatregel. Toon kosten, verwachte besparing en hinder. Houd noodzakelijke controles apart in beeld.',
    measure:'Alle controlepunten in de proef hebben bewijs of een toegewezen vervolgactie met datum. Bij de investering zijn kosten en verwachte besparing apart onderbouwd.',
    follow:'Neem het besluit op in het jaarplan en vergelijk na uitvoering het werkelijke verbruik met de raming.',
    issue:'Welke controle vraagt nu opvolging en welke energiemaatregel past bij het eerstvolgende onderhoud?',
    bring:'het keuringsregister, de verbruiksgegevens en de onderhoudsplanning',
    ally:'de technisch beheerder',
    strength:'Gebruik een gepland onderhoudsmoment om de verandering met de uitvoerders te toetsen.'
  },
  {
    title:'Verleng een contract op basis van aantoonbare prestaties',
    decision:'Kies het eerstvolgende contract waarover u moet beslissen. Laat de contractmanager samen met de gebruikers beoordelen wat is geleverd en wat na een wisseling beschikbaar blijft.',
    risk:'Een gunstig tarief zegt weinig over de totale kosten als storingen terugkomen of de historie bij de leverancier achterblijft.',
    first:'Kies twee meetbare contractafspraken. Leg per afspraak de norm, de meetbron en de eigenaar vast. Vraag een export van de onderhoudshistorie op.',
    trial:'Controleer vijf opdrachten aan de hand van de afspraken en bespreek afwijkingen met de leverancier. Laat een collega de historie buiten het leveranciersportaal openen.',
    measure:'Voor alle vijf de opdrachten is de prestatie te controleren. Voor afwijkingen zijn herstelafspraken gemaakt en de historie is zelfstandig leesbaar.',
    follow:'Leg de voorwaarden voor verlenging of aanpassing vast en plan de eerstvolgende prestatiebespreking.',
    issue:'Welke prestaties en overdrachtsafspraken moeten aantoonbaar zijn voordat we het contract verlengen?',
    bring:'het lopende contract, vijf werkbonnen en de laatste beoordeling',
    ally:'een gebruiker van de dienst',
    strength:'Gebruik de prestatieafspraken met de leverancier om het resultaat onafhankelijk te controleren.'
  }
];

const risks={
  103:'de koppeling van certificaten aan installaties',
  111:'de onderbouwing van energieverplichtingen',
  119:'het bewijs dat de geplande keuring is uitgevoerd'
};
const list=parts=>new Intl.ListFormat('nl-NL').format(parts);
const gradeText=[
  'Stel vandaag een verantwoordelijke en een vervanger aan voor werk dat niet mag stilvallen. Begin de proef zodra de continuïteit is geregeld.',
  'Maak eerst tijd vrij voor één herstelopdracht en laat de leiding wekelijks beslissen over knelpunten.',
  'Kies één team om de werkwijze te beproeven. Laat een tweede team dezelfde opdracht zonder mondelinge uitleg uitvoeren.',
  'Gebruik de bestaande organisatie om één terugkerende afwijking van begin tot eind op te lossen.',
  'Behoud de bestaande werkwijze waar die goed werkt. Onderzoek gericht de uitzondering die in het gemiddelde wegvalt.'
];
const handoff=[
  'Het werk kan in de praktijk goed lopen terwijl een duidelijke keuze van het bestuur ontbreekt. Laat het bestuur vastleggen welk resultaat voor gebruikers telt.',
  'De vertaling van beleid naar werk vraagt aandacht. Geef de opdracht pas vrij als duidelijk is wie tijd en budget beschikbaar stelt.',
  'Plannen kunnen sterker zijn dan de uitvoering. Laat de uitvoerder bij oplevering laten zien wat er is veranderd en wie de uitkomst heeft gecontroleerd.'
];
function levels(r) {
  const values=r.layers.map(t=>Math.round(t.mean));
  const lo=Math.min(...values),hi=Math.max(...values);
  if(hi-lo<10||values.filter(v=>v===lo).length!==1)return '';
  const i=values.indexOf(lo);
  return `${r.layers[i].name} scoort ${lo}% tegenover ${hi}% op ${r.layers[values.indexOf(hi)].name.toLowerCase()} niveau. ${handoff[i]}`;
}
const step=(when,title,owner,action,output)=>({when,title,owner,action,output});
const contactOutcome='Toets met Bakermat aan een praktijkvoorbeeld waar u begint. Leg op één pagina vast wie de opdracht uitvoert, hoeveel tijd die krijgt en wanneer u het effect beoordeelt.';
const noProof='Controleer de uitkomst met actuele stukken en een medewerker die het werk uitvoert. Volg mogelijke urgente risico’s meteen op.';
function verify(r){
  if(!r.verification.length)return '';
  const sources=list(r.verification.map(q=>risks[q.n]+' (vraag '+q.n+')'));
  return 'Controleer direct '+sources+'. Leg vast wie open punten opvolgt. De score bevestigt geen naleving.';
}
function incomplete(r) {
  const q=r.uncertain[0]||r.items.find(q=>!q.code);
  const blind=r.layers.filter(l=>l.num<l.total/2).map(l=>l.name.toLowerCase());
  return {
    type:'aanvullen',title:'Maak eerst duidelijk wat u al kunt beoordelen',
    decision:'Plan een korte werksessie met beleid, beheer en uitvoering. Leg samen vast welke locaties en taken binnen de scan vallen en waar bewijs ontbreekt.',
    why:blind.length?'Voor '+list(blind)+' niveau is minder dan de helft van de vragen beoordeeld. Een score voor enkele antwoorden zegt te weinig over de hele organisatie.':
      'De antwoorden laten nog geen evenwichtig beeld van de toepasselijke thema’s zien. Een ontbrekend antwoord is geen tekortkoming in het beheer.',
    context:q?'Begin bij vraag '+q.n+'. '+q.prompt:'Controleer per uitgesloten thema waarom het buiten de opdracht valt. Een uitbestede taak kan nog wel regie van uw eigen organisatie vragen.',
    strength:'Gebruik een afgeronde opdracht als gezamenlijk voorbeeld. Zo ziet u of bestuur, beheer en uitvoering dezelfde activiteit beoordelen.',
    measure:'Voor elk relevant thema is duidelijk wie de antwoorden kan onderbouwen. Beschrijf welke taken bewust buiten de meting blijven.',
    steps:[
      step('Week 1','Baken de opdracht af','Vastgoedmanager','Kies de betrokken locaties en taken. Bespreek de uitsluitingen met de opdrachtgever.','Een lijst met de reikwijdte en de reden per uitsluiting.'),
      step('Week 2','Verzamel de ontbrekende informatie',q?.owner||'Beheerder',q?'Zoek het bewijs voor vraag '+q.n+'. '+q.action:'Vergelijk het werk van de beheerder met de opdracht aan de leverancier.','Een overzicht van de open vragen met per vraag een bron of een contactpersoon.'),
      step('Week 3','Stel samen de eerste prioriteit vast','Bestuur en beheer','Werk de antwoorden bij. Vergelijk de drie niveaus en volg één keuze tot de werkbon.','Een gedeeld beeld van de belangrijkste verbetering, met eigenaar en datum.')
    ],
    follow:'Blijft een deel buiten beeld? Trek alleen conclusies over onderzochte taken en leg vast wie de ontbrekende informatie aanvult.',
    issue:'Welke taken horen bij onze organisatie en welk bewijs hebben we nodig om een eerste prioriteit te kiezen?',
    bring:'de taakverdeling, één werkbon en het bijbehorende besluit',
    people:'de opdrachtgever, een planner en een uitvoerder'
  };
}
function preserve(r){
  const q=r.verification[0]||r.uncertain[0]||r.items.find(q=>!q.code);
  const title=q?'Controleer de onderbouwing van uw score':'Controleer of goed beheer ook bij overdracht blijft werken';
  return {
    type:q?'controleren':'behouden',title,
    decision:q?'Laat de beheerder de open controlepunten eerst onderbouwen. Bepaal daarna of een aanpassing van de werkwijze nodig is.':
      'Behoud de werkwijze die goed functioneert. Geef een collega die het werk normaal niet doet de opdracht drie recente besluiten te reconstrueren.',
    why:'Alle beoordeelde antwoorden scoren A of B. Een brede reorganisatie ligt op basis van deze antwoorden niet voor de hand. De beste toets is of iemand anders dezelfde afweging kan maken.',
    context:q?'Gebruik vraag '+q.n+' als eerste toets. '+q.prompt:levels(r)||'Kies ook een opdracht die duurder werd of langer duurde. Juist een afwijking laat zien of iemand tijdig beslist en de planning aanpast.',
    strength:'Vraag bij de betrokken gebruiker na of het probleem daadwerkelijk is verholpen. Daarmee controleert u tegelijk of de gekozen aanpak in de praktijk waarde heeft.',
    measure:'Een vervanger vindt in drie van de drie dossiers de oorspronkelijke keuze, de kosten en het resultaat terug. Voor elke afwijking is een vervolg vastgelegd.',
    steps:[
      step('Week 1–2',q?'Controleer de onderbouwing':'Kies drie verschillende besluiten',q?.owner||'Vastgoedmanager',q?q.action:'Selecteer een gewone opdracht, een uitgestelde ingreep en een afwijking van het budget.','Drie dossiers voor een toets door een collega. Leg eventuele ontbrekende stukken apart vast.'),
      step('Week 3–6','Laat een collega het besluit reconstrueren','Vervangend beheerder','Laat de collega zonder hulp de opdracht, goedkeuring, bijstelling en oplevering opzoeken. Vraag de gebruiker of de oplossing werkt.','Een overzicht per dossier van wat vindbaar is en wat nog uitleg vraagt.'),
      step('Week 7–12','Bepaal welke afspraak u wilt behouden','Vastgoedmanager en controller','Bespreek de verschillen en herstel alleen de ontbrekende afspraken. Toets de aanpassing met een vierde dossier.','Een vastgelegde werkwijze en een datum voor de volgende steekproef.')
    ],
    follow:'Kan de vervanger het besluit niet reconstrueren? Herstel het ontbrekende onderdeel en herhaal de toets. Trek over zes maanden drie nieuwe dossiers.',
    issue:'Kunnen we aantonen dat een vervanger dezelfde beslissing kan nemen en dat gebruikers het resultaat merken?',
    bring:'drie afgeronde dossiers, waaronder een afwijking van de oorspronkelijke planning',
    people:'de budgethouder, een beheerder en diens vervanger'
  };
}

// Link a proposal to observed dependencies only. A modest score alone is not
// evidence of a particular missing document, failure or safety problem.
function prerequisite(r,focus) {
  const has=n=>r.items[n-1].value!==null&&r.items[n-1].value<=60;
  const i=focus.i;
  if([2,3,4,7].includes(i)&&r.items[93].code==='D'&&r.items[55].code==='D'){
    return {
      why:'U geeft aan dat bij verschillen meestal het laatst ontvangen bestand wordt gebruikt (vraag 94) en dat ontbrekende maatregelen pas bij uitvoering blijken (vraag 56). Controleer daarom eerst of beheer en planning over dezelfde installaties spreken.',
      owner:'Technisch beheerder en databeheerder',
      task:'Vergelijk op één locatie de installatielijst met het meerjarenonderhoudsplan (MJOP). Laat de bronhouder verschillen oplossen en controleer bij ontbrekende maatregelen of er contractdekking is.',
      output:'Eén gecontroleerde lijst. Van elk verschil is duidelijk wie het oplost en of het budget moet worden aangepast.'
    };
  }
  if(i===0&&has(15)){
    return {why:'Als onduidelijk is hoeveel werk een taak vraagt, kan een afgesproken vervanger op papier beschikbaar zijn en in de praktijk geen tijd hebben. Onderzoek daarom eerst de werkverdeling (vraag 15).',
      owner:'Teamleider vastgoed',task:r.items[14].action,
      output:'Een overzicht van werk dat moet doorgaan, beschikbare uren en taken die tijdelijk kunnen wachten.'};
  }
  const link=[
    [[1,2,3,4,7,8],94,'Als registraties uiteenlopen, kan een besluit op het verkeerde bedrag of object berusten. Spreek daarom eerst af welk gegeven u gebruikt.','Een vastgelegde bronkeuze en een lijst van de plannen die daardoor veranderen.'],
    [[1,2,4,7,8],56,'Controleer eerst of het onderhoudsplan de installaties dekt. Anders lijkt een keuze betaalbaar terwijl een deel van het werk ontbreekt.','Een lijst van ontbrekende ingrepen met per ingreep de kosten en dekking.'],
    [[1,3,4,7,8],40,'Ga eerst na welk werk financieel is gedekt. Met alleen een totaalbedrag is de ruimte voor aanpassingen moeilijk te beoordelen.','Een overzicht van de bedragen die nog geen duidelijke bestemming hebben.'],
    [[0,1,2,3,4,5,6,7,8],5,'Zonder een duidelijk doel is het moeilijk om te beoordelen of het werk de organisatie vooruithelpt. Spreek daarom eerst af waaraan u verbetering herkent.','Een meetbaar doel, een uitgangswaarde en een datum om het effect te controleren.']
  ].find(([themes,n])=>themes.includes(i)&&has(n)&&n!==focus.reading.number);
  if(!link)return null;
  const [,n,why,output]=link,q=r.items[n-1];
  return {why:why+' Zie vraag '+n+'.',owner:q.owner,task:q.action,output};
}
function growth(r,focus){
  const level=band(r.mean);
  if(level<=1)return level===0?'Beslis vandaag wie bij uitval het beheer overneemt. Laat de leiding dagelijks controleren welk dringend werk nog openstaat.':'Ga pas verder met andere verbeteringen als de belangrijkste taken ook zonder de vaste medewerker doorgaan.';
  if(focus.i===4&&r.items[39].code==='C'){
    return 'Bij Budget en exploitatie ('+percent(r.rows[2].mean)+') vergelijkt u alleen totalen per project of locatie (vraag 40). Tel de reparatiekosten per installatie op en vergelijk die met de kosten van vervanging over dezelfde periode.';
  }
  if(band(focus.mean)<level)return 'De totaalscore kan dit verschil verhullen. Geef eerst dit onderdeel extra aandacht en controleer daarna of dezelfde kwetsbaarheid bij andere teams speelt.';
  return ['','','Gezond beheer wordt zichtbaar als twee teams in dezelfde situatie dezelfde afweging maken en afwijkingen kunnen uitleggen.',
    'De volgende stap is dat een afwijking op de werkvloer aantoonbaar leidt tot een besluit over inzet, planning of geld. Spreek af wie dat besluit terugkoppelt.',
    'Leg vast wat bij deze uitzondering is geleerd. Controleer over een halfjaar of een vergelijkbare situatie zonder extra overleg goed is afgehandeld.'][level];
}
function improve(r,focus) {
  const p=paths[focus.i],n=focus.reading.number,q=r.items[n-1];
  const base=prerequisite(r,focus);
  const best=r.rows.filter(t=>t!==focus&&t.num===15&&band(t.mean)>=3&&t.mean>focus.mean)
    .sort((a,b)=>b.mean-a.mean)[0];
  const level=band(r.mean);
  const urgent=level<2||band(focus.mean)<2, at=urgent?['Nu tot dag 7','Week 2–4','Week 5–8']:['Dag 1–30','Dag 31–60','Dag 61–90'];
  const profile=levels(r);
  const first=base||{owner:q.owner,task:q.action,output:'Leg de beginsituatie vast en laat de verantwoordelijke bevestigen welk knelpunt als eerste wordt aangepakt.'};
  let why=`${focus.title} scoort ${percent(focus.mean)}. Uw antwoord op vraag ${n} luidt “${q.text}” ${p.risk}`;
  if(focus.i===4&&n===62&&q.code==='D'&&r.items[71].code==='D'){
    why=`Het thema Processen en uitvoering scoort ${percent(focus.mean)}. De aansluiting bij gebruikers krijgt per project aandacht. Alleen voor urgente meldingen houdt u de doorlooptijd bij (vragen 62 en 72). Voor gewone meldingen blijft daardoor onduidelijk hoe lang gebruikers hinder ervaren.`;
  }
  const firstTask=(urgent?'Bepaal welk werk vandaag moet doorgaan en wie het overneemt. ':'')+first.task;
  return {
    type:'verbeteren',focus:focus.i,question:n,title:p.title,decision:p.decision,
    why,context:base?.why||profile||gradeText[level],growth:growth(r,focus),
    strength:best?`${best.title} (${percent(best.mean)}) biedt houvast. ${paths[best.i].strength}`:
      'Laat een medewerker een recente opdracht laten zien die goed is verlopen. Neem de werkende afspraken daaruit over in de proef.',
    measure:p.measure,
    steps:[
      step(at[0],urgent?'Stel het noodzakelijke werk veilig':base?'Controleer eerst de uitgangspunten':'Breng het knelpunt in beeld',first.owner,firstTask,first.output),
      step(at[1],'Beproef de werkwijze in de praktijk',focus.owner+' en '+p.ally,p.first+' '+p.trial,
        'Vergelijk de uitkomst met de beginsituatie. Noteer wat beter gaat, wat nog misgaat en hoeveel tijd de aanpak kost.'),
      step(at[2],'Beslis wat u breder invoert','Opdrachtgever en budgethouder',p.follow+' Laat een collega de proef controleren voordat u andere teams laat aansluiten.',
        'Een besluit over invoering, benodigde uren en budget, met één verantwoordelijke en een vaste controledatum.')
    ],
    guard:profile&&base?profile:urgent?'Maak deze week tijd vrij voor de eerste opdracht. Laat de leiding bepalen wat kan wachten en welke knelpunten direct een besluit vragen.':'Beperk de proef tot één team. Reserveer vooraf uren en spreek af wie mag beslissen als een maatregel meer tijd of geld vraagt.',
    follow:'Is de proef nog niet geslaagd? Herstel eerst de oorzaak en test opnieuw. Herhaal na zes maanden dezelfde vragen en vergelijk ook de praktijkuitkomsten.',
    issue:p.issue,bring:p.bring,people:'de budgethouder, de '+focus.owner.toLowerCase()+' en '+p.ally
  };
}
export function buildAdvice(r){
  // The coverage rule limits extrapolation, never the numerical score.
  const relevant=r.rows.filter(t=>t.excluded<t.total);
  const limited=r.num<r.total/2||r.layers.some(l=>l.num<l.total/2)||
    relevant.some(t=>t.num<(t.total-t.excluded)/2);
  const focus=r.priorities.filter(q=>q.value!==null&&q.value<=60)
    .map(q=>r.rows[q.theme.i]).find(t=>t.num>=8);
  const a=limited||(!focus&&r.gaps.length)?incomplete(r):focus?improve(r,focus):preserve(r);
  const check=verify(r);
  return {...a,limited:a.type==='aanvullen',check,contactOutcome,
    guard:a.guard||noProof,questionText:`Ik wil graag een vervolgafspraak over ons VastgoedKompas. ${a.issue} We willen samen een eerste opdracht, een verantwoordelijke en een evaluatiedatum afspreken.`};
}
