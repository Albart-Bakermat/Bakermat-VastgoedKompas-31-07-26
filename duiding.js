// Fixed item numbers refer to questionnaire 2026.12. Never interpolate user-entered text.
const chains=[
 [[16,47,32],'Van portefeuillekeuze naar onderhoudsbudget',
 'Een locatie die u wilt behouden, vraagt een andere afweging dan een gebouw dat u binnenkort verlaat. Een technisch noodzakelijke ingreep kan in beide gevallen urgent zijn, terwijl de passende levensduur en investering verschillen.',
 'Leg een grote vervanging uit het MJOP naast het locatiebesluit en de reservering. Vergelijk tijdelijk herstel met vervanging op kosten, uitval en resterende gebruiksduur. Laat Financiën het verschil in dekking verklaren.',
 'Leg per maatregel vast welke gebruiksduur is aangenomen, welk bedrag beschikbaar is en wie het risico van uitstel accepteert.'],
 [[76,9,73],'Van gezamenlijk besluit naar de gebruiker',
 'Een overleg kan tot een helder besluit leiden terwijl de melder nog steeds niet weet wie het herstel bewaakt. Dan kan dezelfde storing via meerdere routes terugkomen en dubbel werk veroorzaken.',
 'Volg een herhaalmelding terug naar de eerste opdracht. Vraag wie na de overdracht verantwoordelijk bleef. Vergelijk wat de melder hoorde met wat het team als afgerond registreerde.',
 'Ontbreekt een eigenaar, verduidelijk dan het mandaat. Is die er wel, herstel dan de overdracht en laat de melder bevestigen of de oplossing werkt.'],
 [[92,114,133],'Wat levert de opdracht aantoonbaar op?',
 'Een factuur kan overeenkomen met de opdracht terwijl het beoogde energievoordeel nooit is gemeten. Zonder herkenbaar object en toetsbare afspraak blijft onduidelijk wat de investering oplevert.',
 'Selecteer een opdracht met een energiedoel. Vergelijk objectnummer, afgesproken prestatie, oplevermeting en factuur. Corrigeer bij een verbruiksvergelijking voor wijzigingen in gebruik.',
 'Ontbreekt de eis in de opdracht, verbeter dan de uitvraag. Ontbreekt het bewijs bij een bestaande eis, vraag de leverancier eerst om de afgesproken meting.']
];
export function connections(r){
 return chains.map(([ids,title,why,test,decision])=>{
  const items=ids.map(n=>r.items[n-1]);
  const complete=items.every(q=>Number.isFinite(q.value))&&!r.plan.limited;
  const strong=items.filter(q=>q.value>=80), weak=items.filter(q=>q.value<80);
  const refs=list=>list.map(q=>q.n).join(' en ');
  const finding=!complete?'De beschikbare antwoorden volstaan niet voor een conclusie over deze samenhang. Vul de ontbrekende informatie aan of leg vast waarom de vraag niet van toepassing is.':
  !weak.length?'Alle drie de antwoorden vallen in categorie A of B. Toets of deze werkwijze ook standhoudt bij een afwijking of een spoedopdracht.':
  !strong.length?'Geen van deze drie antwoorden bereikt A of B. Onderzoek de stappen samen voordat u één afdeling verantwoordelijk maakt voor het resultaat.':
  'De hogere beoordeling bij '+refs(strong)+' (A of B) komt niet terug bij '+refs(weak)+' (C tot en met E). Onderzoek waar de overdracht stokt en of het verschil ook zichtbaar is in de praktijk.';
  return {title,items,finding,why,test,decision,complete};
 });
}
// management question, practical test, indicator, response to an exception
export const checks=[
 ['Wie mag bij capaciteitsgebrek werk verschuiven?','Laat de teamleider en een vervanger afzonderlijk dezelfde spoedopdracht verdelen. Vergelijk hun keuzes met het mandaat en de beschikbare uren.','Aantal kritieke taken met een bevoegde vervanger gedeeld door alle kritieke taken.','Wijs bij een ontbrekende vervanger eerst achtervang aan. Blijft de werklast te hoog, leg het bestuur voor welk werk vervalt of extra inzet vraagt.'],
 ['Welke gebouwen blijven nodig voor de dienstverlening?','Vergelijk per locatie de verwachte vraag met capaciteit en gebruiksduur. Reken voor één onzeker object zowel behoud als afbouw door.','Aandeel locaties met een vastgesteld toekomstbesluit en een datum voor heroverweging.','Stel bij onzekere vraag een beslismoment vast vóór de volgende grote vervanging. Houd noodzakelijke veiligheidsmaatregelen apart.'],
 ['Welk deel van het onderhoudsbudget is nog vrij?','Sluit begroting, reeds betaalde kosten, open verplichtingen en de prognose op elkaar aan. Controleer of een betaalde factuur nog als verplichting meetelt.','Verwachte jaarlast min goedgekeurd budget, in euro per locatie en voor de portefeuille.','Splits een overschrijding uit naar prijs, volume en extra werk. Kies pas daarna tussen bijsturen, budget aanpassen en verantwoord uitstel.'],
 ['Welke maatregelen uit het MJOP zijn echt uitvoerbaar?','Neem een vervanging uit het jaarplan. Controleer de laatste inspectie, resterende gebruiksduur, prijspeil, dekking en beschikbaarheid van de locatie.','Aandeel geplande maatregelen met actuele raming, dekking en een bevestigd uitvoeringsmoment.','Scheid ontbrekende informatie van een werkelijk tekort. Laat een onzeker gebrek inspecteren en leg een financieel tekort met alternatieven voor.'],
 ['Wanneer is een melding daadwerkelijk opgelost?','Vergelijk de datum van gereedmelding met de terugkoppeling van de gebruiker. Zoek op hetzelfde object naar herhaalmeldingen na afsluiting.','Aantal herstelpunten waarvan de afgesproken termijn op de peildatum is verstreken en die nog openstaan.','Splits wachttijd uit naar opdrachtverlening, uitvoering en acceptatie. Verbeter de stap waar het werk blijft liggen en controleer daarna opnieuw.'],
 ['Leidt overleg tot besluiten die worden uitgevoerd?','Volg een locatieverzoek via het overleg naar besluit, budget en uitvoering. Vraag de locatie en Financiën onafhankelijk wat is afgesproken.','Aandeel besluiten met verstreken deadline waarvan het resultaat tijdig is bevestigd.','Bij verschillende verwachtingen is een scherper besluit nodig. Bij een helder besluit zonder uitvoering onderzoekt u eerst capaciteit en bevoegdheid.'],
 ['Gebruiken beheer en financiën dezelfde objectgegevens?','Koppel inspectie, werkorder en factuur via hetzelfde objectnummer. Vergelijk adres, installatie, status en wijzigingsdatum met de situatie ter plaatse.','Aandeel onderzochte objecten waarvoor alle drie de bronnen naar dezelfde installatie verwijzen.','Herstel eerst fouten die een keuring of investering beïnvloeden. Leg vast wie wijzigingen bij oplevering verwerkt en wie de koppeling controleert.'],
 ['Welke verplichtingen vragen direct aandacht?','Kies een installatie en controleer toepasselijkheid, termijn, bewijs en opvolging. Bekijk apart of een energiemaatregel met vervanging kan samenvallen.','Aantal toepasselijke keuringen zonder actueel bewijs of met een verstreken hersteltermijn, per installatie één keer geteld.','Laat ontbrekend bewijs direct beoordelen door een deskundige. Plan een energiemaatregel alleen mee als dit noodzakelijke actie niet vertraagt.'],
 ['Levert de leverancier wat u hebt afgesproken?','Vergelijk de prestatie-eis en uitzonderingen uit het contract met werkbon, acceptatie door de locatie en factuur. Controleer ook een afgewezen levering.','Aandeel getoetste opdrachten dat bij eerste oplevering aan alle afgesproken acceptatiecriteria voldoet.','Leg bij een afwijking hersteltermijn en hercontrole vast. Bespreek herhaling vóór contractverlenging en pas een onmeetbare eis bij de volgende uitvraag aan.']
];

export function synthesis(r){
 const pairs=[
 [16,47,'Het strategische plan geeft richting aan de portefeuille. De koppeling met het MJOP krijgt een lagere beoordeling. Een vervanging kan daardoor technisch logisch zijn en toch slecht passen bij de resterende gebruiksduur van een locatie.'],
 [76,73,'De afstemming tussen afdelingen scoort gunstiger dan de terugkoppeling aan melders. Een extra overleg is dan niet de eerste oplossing. Controleer eerst of het besluit de medewerker bereikt die de melding afhandelt.'],
 [16,93,'De strategische keuzes zijn verder uitgewerkt dan de verbinding tussen objectgegevens en financiën. Toets vóór de budgetronde of de raming betrekking heeft op dezelfde gebouwen als het portefeuillebesluit.'],
 [76,9,'De gezamenlijke besluitvorming scoort beter dan de taakverdeling. Ga na of na afloop van het overleg ook duidelijk is wie het besluit uitvoert en wie bij uitval overneemt.'],
 [92,133,'De controle op objectgegevens scoort hoger dan de factuurcontrole. Onderzoek of het objectnummer ook bij de financiële afhandeling wordt gebruikt.']
 ];
 if(!r.plan.limited){
 const hit=pairs.filter(([a,b])=>r.items[a-1].value>=80&&r.items[b-1].value>0&&r.items[b-1].value<=60).slice(0,2);
 if(hit.length)return hit.map(([a,b,t])=>t+' (vragen '+a+' en '+b+')').join(' ');
 }
 return 'Neem het meest recente besluit dat gevolgen had voor meerdere locaties. Vergelijk de bestuurlijke opdracht met de werkelijke inzet en de ervaring van de gebruikers. Onderzoek waar het resultaat afwijkt van de bedoeling en welke informatie bij het besluit ontbrak.';
}
const patterns=[
 [7,12,'Als functie-eisen globaal blijven en scholing per gelegenheid wordt geregeld, is moeilijk te bepalen of de juiste kennis beschikbaar is bij uitval. Koppel de eerstvolgende opleiding aan een kritieke taak waarvoor u vervanging wilt regelen.'],
 [17,27,'Prognoses en periodieke toetsing bieden een basis voor investeringsbesluiten. Een wijziging in de vraag tussen twee toetsmomenten kan de gekozen capaciteit alsnog achterhalen. Spreek af bij welke afwijking u het locatiebesluit heropent.'],
 [38,43,'Als de vergelijking van kosten en de financiële verantwoording incidenteel plaatsvinden, kan een stijging van storingskosten ten onrechte volledig aan hogere prijzen worden toegeschreven. Laat de budgethouder prijs, uren en aantal storingen per periode vergelijken.'],
 [52,57,'Wanneer afstemming afhangt van het project en wijzigingen achteraf moeten worden gereconstrueerd, is lastig uit te leggen waarom een maatregel verdween. Bewaar bij elke verschuiving de reden, het budgeteffect en de nieuwe datum.'],
 [67,72,'Als problemen binnen het team blijven en alleen urgente meldingen een doorlooptijd krijgen, kan een reeks kleine vertragingen buiten beeld blijven. Neem ook reguliere meldingen op in de meting voordat u de bezetting aanpast.'],
 [82,87,'Een aanspreekpunt op de locatie maakt afstemming mogelijk. Controleer of dit aanspreekpunt ook vóór de projectkeuze wordt betrokken. Een reactie achteraf kan te laat komen om hinder voor gebruikers te beperken.'],
 [96,101,'Als de registratie onvolledig is en het eigenaarschap onduidelijk blijft, kan een correctie in één bestand elders onzichtbaar blijven. Wijs per gegeven een leidende bron aan voordat u bestanden samenvoegt.'],
 [114,119,'Een uitvoeringsdatum vertelt nog niet of een installatie aan de afgesproken eisen voldoet. Splits de controle op een geleverd rapport en de beoordeling van de prestatie. Beleg beide controles bij naam.'],
 [128,133,'Bij beperkte opvolging van afspraken en een kwetsbare factuurcontrole kunnen kleine afwijkingen zich opstapelen. Vergelijk over meerdere opdrachten hoe vaak dezelfde afwijking voorkomt en bespreek het patroon met de leverancier.']
];
export function interpretation(r,t){
 const [x,y,body]=patterns[t.i];
 const vs=[x,y].map(n=>r.items[n-1].value);
 const match=[1,5].includes(t.i)?vs.every(v=>v>=80):vs.every(v=>v>0&&v<=60);
 return !r.plan.limited&&match?body+' Zie vragen '+x+' en '+y+'.':null;
}
