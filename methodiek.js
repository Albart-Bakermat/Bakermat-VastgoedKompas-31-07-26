// The questionnaire is ordered in blocks of five. Each answer contributes once.
export const layers = [
  {name:'Strategisch',field:'Portfoliomanagement',focus:'Koers en kaders',question:'Welke gebouwen heeft de organisatie straks nodig en welke risico’s accepteert het bestuur?',work:'Het bestuur verbindt de portefeuille aan de organisatiedoelen.'},
  {name:'Tactisch',field:'Assetmanagement',focus:'Plannen en middelen',question:'Hoe vertaalt u de koers naar een onderhoudsplan, budget en afspraken per gebouw?',work:'De assetmanager vertaalt de koers naar keuzes per gebouw.'},
  {name:'Operationeel',field:'Propertymanagement',focus:'Uitvoering en controle',question:'Wie voert het werk uit, controleert het resultaat en koppelt afwijkingen terug?',work:'Beheerders voeren het werk uit en melden afwijkingen.'}
];
export const scale = [
  {range:'0–20%',level:'Zeer onvoldoende',label:'Crisis / ongezond',meaning:'Begin met de continuïteit van het beheer. Breng met het bestuur de grootste risico’s in beeld en wijs per risico een verantwoordelijke aan.'},
  {range:'21–40%',level:'Onvoldoende',label:'Verbetertraject noodzakelijk',meaning:'De antwoorden wijzen op kwetsbare werkafspraken. Kies één terugkerend proces en leg vast wie beslist, wie uitvoert en wie de uitkomst controleert.'},
  {range:'41–60%',level:'Matig',label:'Ontwikkelpotentieel',meaning:'Onderdelen van het beheer zijn ingericht. Onderzoek waar teams verschillend werken en welke kennis nu vooral bij individuele medewerkers ligt.'},
  {range:'61–80%',level:'Voldoende',label:'Basis op orde, uitbouwen',meaning:'De antwoorden wijzen op een werkbare basis. Controleer of alle locaties dezelfde afspraken volgen en of afwijkingen leiden tot bijsturing.'},
  {range:'81–100%',level:'Goed',label:'Volwassen en gezonde organisatie',meaning:'De antwoorden wijzen op goed georganiseerd vastgoedbeheer. Toets met een recente afwijking of de uitvoering ook leidt tot aanpassing van plannen en beleid.'}
];
export const method={
  subject:'De gezondheidsscore laat zien hoe uw organisatie vastgoedbeheer en onderhoud heeft ingericht. Sluiten bestuurlijke keuzes, plannen en het dagelijks werk op elkaar aan?',
  scope:'De scan is een zelfbeoordeling van uw vastgoedorganisatie. De technische staat van gebouwen en de naleving van wetgeving vragen een afzonderlijke beoordeling.',
  evidence:'Leg uw antwoorden naast het huisvestingsbeleid, het meerjarenonderhoudsplan (MJOP), de begroting en een recente werkorder. Bespreek de uitkomst met bestuur, beheer en uitvoering. Kijk op locatie of afspraken in de praktijk werken.',
  meaning:'Ook bij een lage score kan het dagelijkse werk doorgaan, bijvoorbeeld dankzij de kennis van één medewerker. Een hoge score wijst op vaste afspraken, gedeelde informatie en regelmatige controle.',
  formula:'Behaalde punten ÷ maximaal haalbare punten van de beoordeelde vragen × 100%.',
  weights:'A, B, C, D en E zijn respectievelijk 100, 80, 60, 40 en 20 punten waard. Elke vraag telt één keer. We ronden het percentage af op een geheel getal en bepalen daarmee het gezondheidsniveau.',
  missing:'Open, onbekend en niet van toepassing leveren geen punten op en blijven ook buiten het maximum. Bij open of onbekende vragen ziet u een voorlopige score. Zonder beoordeelde vragen is er geen score.'
};
export const points=n=>n.toLocaleString('nl-NL');
export const band=s=>s==null?-1:Math.max(0,Math.ceil(Math.round(s)/20)-1);
export const percent=s=>s==null?'—':Math.round(s)+'%';
export const labelOf=s=>scale[band(s)]?.level||'Geen score';
export const calculation=s=>s.num?points(s.earned)+' ÷ '+points(s.possible)+' × 100% = '+percent(s.mean):'Nog geen score';
export const coverage=s=>s.num+' van '+s.total+' beoordeeld';
export const scoreStatus=s=>!s.num?'Geen score':s.unknown||s.open?'Voorlopige score':s.excluded?'Score voor toepasselijke vragen':'Volledige score';
export function stats(list){
  let earned=0,num=0,unknown=0,excluded=0;
  for(const q of list){
    if(q.value!==null){earned+=q.value;num++}
    else if(q.code==='?')unknown++;
    else if(q.code==='-')excluded++;
  }
  const done=num+unknown+excluded;
  return {mean:num?earned/num:null,earned,possible:num*100,num,unknown,excluded,done,open:list.length-done,total:list.length};
}
export function splitLayers(items){
  return layers.map((layer,i)=>({...layer,...stats(items.filter(q=>q.layer===i))}));
}
export function assess(s){
  if(!s.num)return s.excluded===s.total?'Alle vragen zijn als niet van toepassing gemarkeerd. Controleer de afbakening.':'Kies een inhoudelijk antwoord om de eerste score te zien.';
  if(s.num+s.excluded<s.total && s.num<s.total/2)return 'Deze score gaat alleen over de tot nu toe beoordeelde vragen. Vul de ontbrekende onderdelen aan voordat u conclusies trekt over de organisatie.';
  if(s.num<s.total/2)return 'Voor minder dan de helft van de vragen is een score beschikbaar. Controleer of de gekozen afbakening de vastgoedorganisatie voldoende beschrijft.';
  return scale[band(s.mean)].meaning;
}
export function balance(s){
  const values=s.layers;
  const absent=values.filter(v=>!v.num);
  if(absent.length)return 'Nog geen score op '+absent.map(x=>x.name.toLowerCase()).join(' en ')+' niveau. Een vergelijking van alle drie de niveaus is nog niet mogelijk.';
  if(values.some(v=>v.num<v.total/2))return 'Minstens één niveau heeft minder dan de helft van de vragen met score. Controleer eerst of u dezelfde werkzaamheden en locaties vergelijkt.';
  const scores=values.map(l=>Math.round(l.mean));
  const low=Math.min(...scores),high=Math.max(...scores);
  if(low===high)return 'De drie niveaus hebben dezelfde afgeronde score. Verschillen tussen thema’s kunnen in het gemiddelde wegvallen.';
  const labels=n=>values.filter((v,i)=>scores[i]===n).map(v=>v.name.toLowerCase()).join(' en ');
  const lead='Hoogste score op '+labels(high)+' niveau ('+high+'%), laagste op '+labels(low)+' niveau ('+low+'%). ';
  if(!values.every(v=>v.num===v.total))return lead+'Controleer welke vragen buiten de score vallen voordat u dit verschil duidt.';
  if(scores.filter(n=>n===low).length!==1)return lead+'Volg bij één onderhoudsbesluit de samenhang tussen opdracht, budget en uitvoering.';
  return lead+[
    'Controleer of praktische keuzes terug te voeren zijn op vastgestelde organisatiedoelen.',
    'Ga na waar bestuurlijke doelen nog een concreet plan, budget of verantwoordelijke missen.',
    'Toets bij een afgeronde opdracht of de afspraken uit het plan ook aantoonbaar zijn uitgevoerd.'
  ][scores.indexOf(low)];
}


// Possible effects by theme and level, in the same order as the questionnaire.
// These are prompts for discussion. They do not assert that a risk has materialised.
const implications=[
  [
    'Zonder een keuze over capaciteit kan het team nieuwe taken krijgen zonder tijd of kennis om ze op te pakken.',
    'Bij wisseling van medewerkers kunnen afspraken en beslisbevoegdheden verloren gaan.',
    'Bij afwezigheid van een collega kan werk blijven liggen als taken en vervanging onduidelijk zijn.'
  ],[
    'Een investering kan slecht aansluiten op de toekomstige vraag naar ruimte.',
    'Locaties kunnen verschillende onderhoudskeuzes maken bij vergelijkbare risico’s.',
    'Een beleidswijziging kan de werkvloer te laat bereiken.'
  ],[
    'Bij een investeringsbesluit kunnen toekomstige beheerlasten buiten beeld blijven.',
    'Een begroting kan ruimte lijken te bieden terwijl een deel van het geld al is toegezegd.',
    'Een overschrijding kan pas zichtbaar worden als bijsturen moeilijk is.'
  ],[
    'Er kan onderhoud gepland staan aan een gebouw waarvan het gebruik gaat veranderen.',
    'Een maatregel kan wel gepland zijn terwijl budget of uitvoeringscapaciteit ontbreekt.',
    'De planning kan na oplevering of uitstel afwijken van de werkelijke situatie.'
  ],[
    'Zonder een gemeenschappelijk doel kunnen snelheid, kwaliteit en gebruikersbelang elkaar verdringen.',
    'De opvolging van een storing kan per locatie verschillen.',
    'Een afgeronde werkorder kan nog steeds een open probleem voor de gebruiker betekenen.'
  ],[
    'Afdelingen kunnen besluiten nemen die elkaar op locatie in de weg zitten.',
    'Zonder een duidelijke taakverdeling kunnen afspraken tussen afdelingen blijven liggen.',
    'Een wijziging op locatie kan onopgemerkt blijven bij beheer of gebruikers.'
  ],[
    'Tegenstrijdige gebouwgegevens kunnen leiden tot verschillende uitgangspunten voor hetzelfde besluit.',
    'Afwijkende objectcodes kunnen de koppeling tussen onderhoud en kosten bemoeilijken.',
    'Een verouderd dossier kan de beheerder bij een storing of keuring vertragen.'
  ],[
    'Losse energiemaatregelen kunnen kansen missen om werk met gepland onderhoud te combineren.',
    'Er kan onduidelijkheid ontstaan over wie een verplichting volgt en wanneer actie nodig is.',
    'Een vermelding in de planning geeft geen zekerheid over de uitvoering en de opvolging.'
  ],[
    'De organisatie kan bij een leverancierswissel afhankelijk blijken van kennis die buiten het team ligt.',
    'Zonder meetbare afspraken kan de organisatie moeilijk bijsturen op prestaties.',
    'Een factuur of klacht is moeilijker te controleren als opdracht en uitvoering niet gekoppeld zijn.'
  ]
];

export const lights=['Rood','Oranje','Geel','Lichtgroen','Groen'];
export const lightOf=s=>lights[band(s)]||'Geen stoplicht';
const ambitions=[
  'Maak taken, bevoegdheden en vervanging overdraagbaar.',
  'Verbind de huisvestingsvraag met keuzes per gebouw.',
  'Verbind onderhoudsbesluiten aan de financiële prognose.',
  'Laat het MJOP de planning en de jaarbegroting sturen.',
  'Stuur op de uitkomst voor de gebruiker, van melding tot herstel.',
  'Maak afspraken over besluitvorming over afdelingen heen.',
  'Werk per gegeven met één controleerbare bron en eigenaar.',
  'Plan energie, onderhoud en verplichte controles in samenhang.',
  'Beoordeel leveranciers op aantoonbare prestaties en continuïteit.'
];
const deliverables={5:'Eén vastgesteld vastgoeddoel met meetwaarde, eigenaar en datum.',20:'Een vergelijkbaar overzicht van drie opties, kosten en risico’s.',31:'Drie begrotingsregels met een herleidbare beleidskeuze en een verklaring van elk verschil.',56:'Een lijst van ontbrekende maatregelen met hun dekking en eigenaar.',62:'Een eerste meting van de gekozen prestatie en een afspraak over bijsturing.',94:'Eén vastgelegde bronkeuze met datum en goedkeuring van de bronhouder.',119:'Een geldig rapport bij de juiste installatie, met een eigenaar per open herstelpunt.'};
const outputs=[
  'Een taakverdeling met eigenaar, vervanger en beschikbare uren.',
  'Een vastgelegde beleidskeuze met onderbouwing en gevolgen voor de locaties.',
  'Een aansluiting tussen budget, verplichtingen en prognose met verklaarde verschillen.',
  'Een gecontroleerd jaarplan met herleidbare maatregelen, kosten en dekking.',
  'Een geteste werkinstructie met meetpunt, eigenaar en terugkoppeling.',
  'Een besluitenlijst met eigenaar, termijn en bevestiging van uitvoering.',
  'Een gecontroleerd objectdossier met bron, peildatum en verantwoordelijke.',
  'Een actueel overzicht van maatregelen, onderbouwing en openstaande controles.',
  'Een contractdossier met afspraken, geleverde prestaties en opvolging.'
];
const outcomes=[
  'Zo is duidelijk wie het werk overneemt als een sleutelpersoon uitvalt.',
  'Zo kunt u onderhoud en investeringen blijven toetsen aan de gewenste huisvesting.',
  'Dat helpt om financiële afwijkingen tijdig te verklaren en bij te sturen.',
  'Dat maakt de vertaling van meerjarig onderhoud naar uitvoerbaar werk beter controleerbaar.',
  'Dat helpt teams om meldingen en opdrachten op dezelfde manier af te handelen.',
  'Dat maakt duidelijk welke afdelingen over een wijziging moeten meebeslissen.',
  'Daardoor kunnen verschillende teams hetzelfde gebouw en dezelfde gegevens terugvinden.',
  'Dat helpt om energiedoelen en vereiste controles in de planning te bewaken.',
  'Zo kan de organisatie de prestatie van een leverancier toetsen aan de opdracht.'
];
export function themeReading(t,priority){
  const sorted=t.list.filter(q=>q.value!==null).sort((a,b)=>a.value-b.value||a.n-b.n);
  const best=sorted.find(q=>q.value===100)||sorted.find(q=>q.value===80&&q!==priority)||sorted.find(q=>q.value===80);
  const fullName=t.name.replace('Algemeen (Organisatie en capaciteit)','Organisatie en capaciteit');
  const current=t.num?coverage(t)+' · '+scoreStatus(t)+' · '+labelOf(t.mean):'Geen beoordeelde vragen.';
  const target=priority||t.list.find(q=>!q.code);
  const good=best&&best!==target?'Vraag '+best.n+' · '+best.text:!t.num?'Er is nog geen inhoudelijk antwoord om een sterk punt aan te wijzen.':best?'Er is een eerste basis. Controleer het bewijs bij vraag '+best.n+' voordat u dit als sterk punt aanmerkt.':'Geen van de beoordeelde vragen scoort A of B. Vraag het team welke werkwijze al aantoonbaar goed werkt.';
  if(!target){
    if(!t.num)return {fullName,current,good,improve:'Alle vragen zijn buiten de beoordeling gelaten.',impact:'Voor dit thema is geen uitspraak mogelijk.',direction:'Controleer of dit thema buiten de afbakening valt.',advice:'Leg de reden voor uitsluiting vast en bekijk die bij de volgende meting opnieuw.'};
    return {fullName,current,good,improve:'Alle beoordeelde antwoorden scoren A of B. Controleer of dit beeld ook op andere locaties herkenbaar is.',impact:outcomes[t.i],direction:'Behoud het resultaat bij personeelswisselingen.',advice:'Laat een vervanger de werkwijze van vraag '+best.n+' uitvoeren. Noteer welke instructies nog ontbreken.',number:best.n};
  }
  const {layer,n,code,owner}=target;
  const missing=target.value===null;
  const improve=missing?'Vraag '+n+' is '+(code==='?'?'onbekend':'open')+'. '+target.prompt:
    'Vraag '+n+' · '+target.text;
  const direction=missing?'Vraag de onderbouwing op bij de '+owner.toLowerCase()+'.':
    ambitions[t.i]+' Bespreek dit met de '+owner.toLowerCase()+'.';
  const impact=!t.num?'De ontbrekende antwoorden beperken het zicht op dit onderdeel.':
    missing?'Zonder deze informatie kunt u de werkwijze nog niet beoordelen.':({
      5:'Zonder meetwaarde en termijn kan het bestuur lastig beoordelen of een vastgoeddoel is bereikt.',
      56:'Ontbrekende installaties kunnen tijdens het jaar leiden tot ongeplande uitgaven of uitstel van onderhoud.',
      77:'Een project kan al zijn besteld voordat inkoopvoorwaarden, digitale voorzieningen of energie-eisen zijn meegewogen.',
      109:'Zonder duidelijke rol voor het vastgoedteam kunnen energieplannen en onderhoudsplannen uiteenlopen.',
      124:'Bij een keuze op prijs alleen kunnen kwaliteit, responstijd en continuïteit te weinig meewegen.'
    })[n]||implications[t.i][layer];
  return {fullName,current,good,improve,impact,direction,advice:missing?'Controleer de bron en vul het antwoord aan. '+target.action:target.action,number:n};
}
export function organizationReading(r){
  const complete=r.rows.filter(t=>t.num===15).sort((a,b)=>a.mean-b.mean);
  const high=complete.at(-1);
  const goodCount=complete.filter(t=>band(t.mean)>=3).length;
  let good='Nog geen thema heeft 15 beoordeelde vragen. U kunt wel al per vraag bekijken welke afspraken goed werken.';
  let improve='Vul eerst één thema volledig in om te zien hoe beleid, planning en uitvoering zich tot elkaar verhouden.';
  if(high){
    good=goodCount?(complete.length===1?'Eén thema is volledig beoordeeld. ':goodCount+' van de '+complete.length+' volledig beoordeelde thema’s '+(goodCount===1?'scoort':'scoren')+' voldoende of goed. ')+high.title+' ('+percent(high.mean)+') · '+high.reading.good:
      'Nog geen volledig beoordeeld thema scoort voldoende. Gebruik concrete voorbeelden uit de uitvoering om te bepalen wat al werkt.';
    const focus=complete.find(t=>t.list.some(q=>q.value!==null&&q.value<=60));
    improve=focus?'Het thema '+focus.title+' ('+percent(focus.mean)+') vraagt aandacht. '+focus.reading.impact:
      'Controleer of afspraken ook standhouden bij vervanging en of alle locaties dezelfde werkwijze hanteren.';
    if(complete.length<9)improve+=' Alleen thema’s met 15 scores zijn onderling vergeleken.';
  }
  const contrasted=complete.map(t=>{
    const v=t.layers.slice().sort((a,b)=>a.mean-b.mean);
    return {t,min:v[0],max:v[2],diff:Math.round(v[2].mean)-Math.round(v[0].mean)};
  }).sort((a,b)=>b.diff-a.diff)[0];
  let link='Volg één onderhoudsbesluit van beleidsdoel tot werkbon. Controleer of de uitkomst terugkomt in de volgende begroting.';
  if(contrasted?.diff){
    const {t,min,max,diff}=contrasted;
    link='Bij '+t.title+' is het verschil '+diff+' procentpunt tussen '+max.name.toLowerCase()+' ('+percent(max.mean)+') en '+min.name.toLowerCase()+' ('+percent(min.mean)+'). '+[
      'Ga na welke bestuurlijke keuze richting geeft aan het werk dat al gebeurt.',
      'Toets of elk beleidsdoel terugkomt in een plan met budget en eigenaar.',
      'Volg een geplande maatregel tot de werkbon en controleer de terugkoppeling.'
    ][t.layers.indexOf(min)];
  }
  return {good,improve,link};
}
export function develop(r){
  return r.priorities.slice(0,3).map((q,i)=>{
    const t=r.rows[q.theme.i],check=q.value==null||q.value>60;
    return {rank:i+1,name:t.title,score:percent(t.mean),coverage:coverage(t),question:q.n,layer:layers[q.layer].name,owner:q.owner,
      when:check?'Binnen 2 weken':['Binnen 30 dagen','Binnen 60 dagen','Binnen 90 dagen'][i],
      why:check?'Controleer de onderbouwing van vraag '+q.n+'.':t.reading.improve,
      action:q.action,output:check?'Een gecontroleerd antwoord met bron, datum en eventuele vervolgactie.':deliverables[q.n]||outputs[t.i]};
  });
}
export function nextStep(r){
  if(!r.num)return 'Kies een thema en bespreek de eerste vijf vragen met de persoon die over de portefeuille beslist.';
  const first=r.priorities[0];
  if(r.num<r.total/2)return 'Bepaal samen met beheer en beleid welke vragen van toepassing zijn. Vul de ontbrekende informatie aan voordat u prioriteiten voor de hele organisatie stelt.';
  if(first&&first.value===null)return 'Vraag deze week de ontbrekende onderbouwing bij vraag '+first.n+' op bij de '+first.owner.toLowerCase()+'. Spreek af wanneer u het antwoord samen controleert.';
  if(first)return 'Bespreek deze week vraag '+first.n+' met de '+first.owner.toLowerCase()+'. '+first.action+' Plan meteen een evaluatiemoment.';
  if(r.open)return 'Vul met de betrokken collega’s de open vragen in. Bespreek daarna de verschillen tussen de drie niveaus.';
  return 'Volg met bestuur en uitvoering één recent besluit tot aan de oplevering. Leg vast wat u wilt behouden en spreek een datum voor de volgende meting af.';
}

