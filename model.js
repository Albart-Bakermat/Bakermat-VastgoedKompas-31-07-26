import { vragen, themaNamen } from './vragen.js';
import {buildAdvice,themeRoles} from './advies.js';
import {steps} from './acties.js';
import {layers,scale,lightOf,band,percent,labelOf,stats,splitLayers,assess,balance,themeReading,organizationReading,calculation,scoreStatus,method} from './methodiek.js';
export {band,percent,labelOf};

export const VERSION = '2026.12';
export const DEMO = 'https://bakermat-vastgoed-kompas-pro.vercel.app/assetflow-demo';
export const CONTACT = 'https://www.bakermatvm.nl/contact';
export const codes = ['A','B','C','D','E'];
export const assetIntro='AssetFlow brengt gegevens over onderhoud, energieverbruik, kosten en huisvesting uit uw bestaande systemen samen. Zo kunnen bestuur, financiën en beheer dezelfde informatie gebruiken bij investeringsbesluiten.';
export const assetUse='Vergelijk bijvoorbeeld welke maatregelen u kunt combineren, wat uitstel betekent voor de planning en hoe de kosten zich verhouden tot uw jaarbudget. U ziet welke gegevens nog ontbreken en houdt zelf de regie over het besluit.';
export const status = { '?':'Onbekend', '-':'Niet van toepassing', '':'Open' };
export const themes = [
  ['UsersRound','Organisatie & capaciteit','Rollen, kennis en bezetting','Teamleider vastgoed','Een actueel teamplan met taken, capaciteit en vervanging','Organisatiedoelen en bezetting','Controleer de taakverdeling met het team. Benoem per taak een verantwoordelijke en vervanger.'],
  ['Compass','Vastgoedstrategie','Beleid, locaties en huisvestingsvraag','Portefeuillemanager','Het vastgestelde huisvestingsplan en de vraagprognose per locatie','Strategisch huisvestingsplan','Vergelijk per locatie de verwachte vraag met het beschikbare aanbod. Leg de keuze en de alternatieven voor aan het bestuur.'],
  ['Wallet','Budget & exploitatie','Kosten, reserves en financiële ruimte','Controller','De begroting met prijspeil, realisatie en herleidbare kostenregels','Begroting en nulmeting','Volg één kostenpost van raming tot realisatie. Verklaar het verschil samen met de budgethouder.'],
  ['CalendarRange','MJOP & jaarbegroting','Onderhoud, dekking en prioriteiten','Assetmanager','De laatste versie van het MJOP, het installatieregister en het jaarplan','Onderhoudsdekking en planning','Leg het meerjarenonderhoudsplan (MJOP) naast het jaarplan. Benoem ontbrekende maatregelen en verklaar verschoven kosten.'],
  ['ClipboardList','Processen & uitvoering','Meldingen, projecten en oplevering','Technisch beheerder','Een afgeronde opdracht met melding, oplevering en terugkoppeling','Uitvoering en terugkoppeling','Volg één melding van ontvangst tot en met oplevering. Leg vast wie iedere stap controleert.'],
  ['MessagesSquare','Samenwerking','Besluitvorming en afstemming','Vastgoedmanager','De besluitenlijst en de afspraken met locatiebeheer en Financiën','Besluiten en verantwoordelijkheden','Controleer met de betrokken teams wie een wijziging mag voorstellen, goedkeuren en doorgeven.'],
  ['Database','Vastgoedgegevens','Bronnen, kwaliteit en eigenaarschap','Databeheerder','Een objectlijst met broncodes, peildatum, versies en verantwoordelijken','Datakwaliteit en objecten','Vergelijk voor één gebouw twee registraties. Leg verschillen voor aan de bronhouder en documenteer de uitkomst.'],
  ['Leaf','Duurzaamheid & keuringen','Energie, verplichtingen en bewijs','Duurzaamheidsadviseur','Verbruiksgegevens en het keuringsdossier per installatie','Energie en verplichtingen','Controleer per locatie de bron, datum en eigenaar van de maatregel. Vraag ontbrekende stukken op.'],
  ['Handshake','Contracten & leveranciers','Prestaties, afspraken en overdracht','Contractmanager','Een actueel contract met prestatieafspraken en laatste evaluatie','Contracten en afspraken','Bespreek één contract met de contracteigenaar. Toets de prestatie en leg opvolging en overdracht vast.']
].map(([icon,title,sub,owner,source,route,action],i)=>({icon,title,sub,owner,source,route,action,i,name:themaNamen[i]}));

// Only explicit findings get an individual follow-up. A self-assessment can never establish compliance.
const checks = {
  5: ['Kies één organisatiedoel. Leg de huidige waarde, de gewenste waarde, de termijn en de eigenaar vast.','Bestuursbesluit en beleidsplan'],
  16:['Maak voor één locatie de huisvestingsvraag, beschikbare capaciteit en het verschil per jaar zichtbaar.','Huisvestingsplan en capaciteitsprognose','Huisvestingsadviseur'],
  17:['Vergelijk de regionale vraagprognose en beschikbare plaatsen in dezelfde eenheid en periode.','Vraagprognose en bezettingsoverzicht','Huisvestingsadviseur'],
  20:['Vergelijk voortzetting, renovatie en vervanging over dezelfde periode. Benoem risico’s voor gebruikers en onzekerheden in de ramingen.','Locatieplan en investeringsramingen'],
  26:['Toets de gewenste conditie aan het gebruik en de toekomst van het gebouw. Leg een afwijking apart vast.','Onderhoudsbeleid en inspectierapport'],
  38:['Kies één proces en leg voor dezelfde periode volume, uren, tarief en bronversie vast. Laat de controller de afbakening controleren.','Urenregistratie en financiële administratie'],
  40:['Controleer op één locatie of iedere begrotingsregel naar een maatregel verwijst. Markeer ontbrekende en dubbele kosten.','MJOP-regels en jaarbegroting'],
  45:['Noteer voor een verschoven maatregel het oude en nieuwe jaar, de reden en wie het risico van uitstel heeft beoordeeld.','Bronplanning en besluit over uitstel'],
  49:['Vergelijk regulier onderhoud met een gecombineerde ingreep. Neem gedeelde kosten één keer mee.','MJOP en energieplan','Duurzaamheidsadviseur'],
  56:['Vergelijk de installatielijst met het MJOP. Controleer per ontbrekende maatregel of een contract de kosten dekt.','Installatieregister, contracten en MJOP','Technisch beheerder'],
  57:['Bewaar het oorspronkelijke onderhoudsplan. Leg per wijziging de nieuwe versie, motivatie en eigenaar vast.','Bronplan en wijzigingslogboek'],
  59:['Leg bij één uitgestelde maatregel het effect op veiligheid en continuïteit vast. Laat de onderhoudsprioriteit opnieuw beoordelen.','Inspectierapport en prioriteitenlijst'],
  89:['Controleer met de locatiebeheerder of de geregistreerde functie en capaciteit nog kloppen.','Ruimtestaat en locatieplan','Huisvestingsadviseur'],
  94:['Vergelijk twee tegenstrijdige bronwaarden. Vraag de bronhouder om een gemotiveerde keuze en bewaar beide waarden.','Twee bronbestanden met versiedatum'],
  98:['Koppel één locatie via de oorspronkelijke objectcodes. Leg twijfelgevallen voor aan de bronhouder.','Objectcodes uit beide registraties'],
  103:['Controleer voor één installatie of het certificaat bij het juiste object hoort. Leg de geldigheid en openstaande acties vast.','Installatieregister en certificaat','Technisch beheerder'],
  111:['Laat een deskundige de toepasselijkheid per locatie beoordelen. Leg de actuele bron, peildatum en volgende toets vast.','Beoordeling per locatie en bronverwijzing'],
  119:['Vraag het actuele keuringsrapport op. Controleer de installatie, de geldigheid en eventuele herstelpunten naast de planning.','Keuringsrapport en installatiecode','Technisch beheerder'],
  125:['Controleer de einddatum, de verantwoordelijke voor overdracht en de toegang tot historische dossiers.','Overdrachtsafspraken en einddatum'],
  135:['Test of een export ook buiten het leveranciersportaal te lezen is, inclusief codes, documenten en historie.','Proefexport en contractafspraken']
};
export const questions = vragen.map(([prompt,...options],i)=>{
  const theme = themes[Math.floor(i/15)], [action,source,owner] = checks[i+1] || [];
  return {i,n:i+1,prompt,options,theme,layer:Math.floor((i%15)/5),source:source||theme.source,owner:owner||theme.owner,action:action||steps[i]||theme.action};
});
export const valueOf = code => codes.includes(code) ? 100-20*codes.indexOf(code) : null;
export const answerText = (q,c) => q.options[codes.indexOf(c)] || status[c] || 'Open';
export const cleanAnswers = arr => questions.map(({i})=>{
  const c = Array.isArray(arr) ? arr[i] : '';
  return codes.includes(c)||c==='?'||c==='-' ? c : '';
});
export function analyse(input){
  const answers=cleanAnswers(input);
  const items = questions.map(q=>{
    const code=answers[q.i], value=valueOf(code);
    return {...q,code,value,text:answerText(q,code)};
  });
  const total={...stats(items),layers:splitLayers(items)};
  const rows=themes.map(t=>{
    const list=items.filter(q=>q.theme===t);
    return {...t,...stats(list),layers:splitLayers(list),list};
  });
  const uncertain=items.filter(q=>q.code==='?');
  const gaps=items.filter(q=>q.value!==null&&q.value<=60).sort((a,b)=>a.value-b.value||a.n-b.n);
  const verification=items.filter(q=>[103,111,119].includes(q.n)&&(q.code==='?'||(q.value!==null&&q.value<100))).sort((a,b)=>Number(b.code==='?')-Number(a.code==='?'));
  // Evidence checks are distinct from the ranking of organisational improvements.
  const priorities=rows.map(t=>[...gaps,...uncertain,...verification].find(q=>q.theme.i===t.i)).filter(Boolean)
    .sort((a,b)=>Number(a.value===null||a.value>60)-Number(b.value===null||b.value>60)
      ||(rows[a.theme.i].mean??101)-(rows[b.theme.i].mean??101)||a.n-b.n);
  const actions=[...new Set([...priorities,...verification,...gaps,...uncertain])];
  const partial=total.open>0 || total.unknown>0;
  const grade=scale[band(total.mean)];
  const intro=total.num ? 'Gezondheidsscore van uw vastgoedorganisatie · '+percent(total.mean)+' ('+grade.level.toLowerCase()+'). '+total.num+' van '+items.length+' vragen beoordeeld, '+total.unknown+' onbekend, '+total.excluded+' niet van toepassing en '+total.open+' open.' : 'Er zijn nog geen inhoudelijke antwoorden om een score te berekenen.';
  for(const row of rows){
    row.reading=themeReading(row,priorities.find(q=>q.theme.i===row.i));
    row.roles=themeRoles(row);
  }
  const first=priorities[0];
  const next=first ? 'Vraag '+first.n+' · '+first.owner+'. '+first.action : total.open ? 'Vul de open vragen in om het beeld aan te vullen.' : 'Toets de antwoorden met de betrokken teams aan recente bronstukken en plan een herbeoordeling.';
  const r={...total,grade,partial,items,rows,uncertain,gaps,verification,actions,priorities,intro,next};
  const plan=buildAdvice(r);
  return {...r,plan,meaning:assess(r),balance:balance(r),insight:organizationReading(r),advice:plan.decision+' '+plan.steps[0].action};
}
const scoreData=s=>({score:s.mean===null?null:Math.round(s.mean),aantal:s.num,punten:s.earned,maximum:s.possible,niveau:labelOf(s.mean)});
const layerData=s=>s.layers.map(v=>({naam:v.name,...scoreData(v)}));
export function payload(scan){
  const r=analyse(scan.answers);
  if(!r.num) throw new Error('Kies minstens één inhoudelijk antwoord (A t/m E).');
  const title=scoreStatus(r)+' · '+labelOf(r.mean);
  return {
    naam:scan.contact.naam, email:scan.contact.email, organisatie:scan.contact.organisatie,
    versie:VERSION, datum:scan.date, score:Math.round(r.mean), gezondheidsniveau:title,
    stoplicht:lightOf(r.mean), kwalificatie:r.grade.label, ingevuld:r.num,totaalVragen:questions.length,
    punten:r.earned,maximum:r.possible,niveaus:layerData(r),berekening:calculation(r),
    onbekend:r.unknown,nvt:r.excluded,open:r.open,
    analyse:{samenvatting:r.intro,duiding:[r.meaning,r.insight.good,r.insight.improve,r.balance,r.insight.link].join(' '),methodiek:method.scope,
      risico:r.verification.length?'Controleer de onderbouwing bij '+r.verification.map(q=>'vraag '+q.n).join(', ')+'. De scan geeft geen oordeel over naleving.':r.unknown?'Vraag de ontbrekende informatie op voordat u conclusies trekt.':'Toets de uitkomst aan actuele documenten en de praktijk op locatie.',
      advies:r.plan.title+'. '+r.plan.decision,vervolgstap:r.advice,
      samenhang:r.plan.sections.map(s=>({niveau:s.heading,score:s.score,tekst:s.text})),
      prioriteit:r.plan.guard,evaluatie:r.plan.follow,afspraak:r.plan.contactOutcome,
      stappen:r.plan.steps,doel:r.plan.measure,gespreksvraag:r.plan.issue,meebrengen:r.plan.bring,controle:r.plan.check},
    themas:r.rows.filter(t=>t.num>0).map(t=>({thema:t.name,...scoreData(t),niveaus:layerData(t),analyse:t.reading,opdrachten:t.roles})),
    antwoorden:r.items.map(q=>({nummer:q.n,thema:q.theme.name,niveau:layers[q.layer].name,vraag:q.prompt,score:q.value,antwoord:q.value===null?q.text:q.code+' - '+q.text}))
  };
}
export function example(){
  const answers=questions.map(({i,theme})=>['BBBAC','ABACB','CCBBC','BBCAC','CDBCC','ACBBA','BCBCB','BBACB','ABBCB'][theme.i][i%5]);
  for(const [n,c] of Object.entries({16:'C',20:'D',38:'C',56:'D',71:'B',94:'D',103:'B',110:'-',119:'?',125:'B',135:'?'}))answers[n-1]=c;
  return {contact:{naam:'Voorbeeld',email:'',organisatie:'De Waterlinie'},date:'2026-12-01T10:00:00.000Z',answers,revision:0,context:{
    scope:'De Waterlinie · zorglocatie',goal:'Houd in 2032 voldoende zorgplaatsen beschikbaar tijdens de renovatie.',policy:'De locatie blijft in gebruik tijdens het onderhoud.',need:'In 2032 zijn naar verwachting 96 plaatsen nodig. Nu zijn er 88.',risk:'Bij uitval van lift L-02 zijn twee verdiepingen minder goed bereikbaar.',maintenance:'Stem de vervanging van lift L-02 af op het renovatieplan.',energy:'Vergelijk isolatie tijdens het dakonderhoud met een aparte ingreep.',finance:'Vergelijk de varianten met hetzelfde prijspeil en dezelfde btw-basis.',choice:'Vergelijk voortzetting met gefaseerde renovatie en tijdelijke uitwijk.',responsible:'Portefeuillemanager',source:'Fictief locatieplan, versie 2',period:'2025',process:'Actualisatie MJOP',volume:'120',unit:'maatregelen',hours:'48',rate:'65',budget:'420000',basis:'2025, exclusief btw',baselineSource:'Fictieve urenstaat en begroting, v1',baselineOwner:'Controller'
  },notes:{}};
}

// Fixed, fictional demonstration. Opening the example never calls an AI service.
export function publicExample(){
  const patterns=['BCCBC','ABABB','CCDCC','BCBCC','CDDCD','ABBBB','DCDCD','BBBCB','BBCBC'];
  const answers=questions.map(({i,theme})=>patterns[theme.i][i%5]);
  return {
    contact:{naam:'Voorbeeld',email:'',organisatie:'Zorgorganisatie De Waterlinie'},
    date:'2026-12-25T10:00:00.000Z',answers,revision:0,notes:{},
    context:{scope:'De Waterlinie · zorglocaties',goal:'Stem het onderhoud af op de behoeften van gebruikers en de beschikbare middelen.',source:'Fictief voorbeeld'},
    ai:{parts:[
      "De eerste maatregel is cruciaal omdat het inzicht biedt in afwijkingen en gevolgen voor gebruikers. Dit overzicht is noodzakelijk voor de betrouwbaarheid van de gebouwgegevens in de volgende maanden, wat betere besluitvorming ondersteunt.",
      "De zwakste thema’s zijn processen & uitvoering en vastgoedgegevens. Dit kan leiden tot inefficiënte processen en onbetrouwbare informatie, wat extra kosten en ontevreden gebruikers met zich meebrengt.",
      "Welke verschillen tussen het gebouwenregister en de inspecties veranderen uw onderhoudsbudget of investeringskeuze?",
      "Voor welk onderhoud maakt u nu geld vrij en welk uitstel is verantwoord voor de gebruikers?",
      "Hoeveel herstelpunten staan nog te lang open en welke locaties krijgen volgend jaar voorrang?"
]}
  };
}
