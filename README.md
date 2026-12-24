# Bakermat VastgoedKompas® · 2026.12

[Open via Bakermat](https://www.bakermatvm.nl/bakermat-vastgoed-kompas) · [Open op volledig scherm](https://bakermat-vastgoed-kompas-pro.vercel.app/) · [Eindadvies in 3 pagina’s](voorbeeldadvies.pdf) · [Volledig voorbeeldrapport](voorbeeldrapport.pdf) · [AssetFlow-demo](https://assetflow-demo.bakermat-vas-0801.chatgpt.site)

Het VastgoedKompas geeft een indicatieve gezondheidsscore voor de vastgoedorganisatie. De bezoeker beoordeelt de samenhang tussen strategisch portfoliomanagement, tactisch assetmanagement en operationeel propertymanagement. De technische staat van afzonderlijke gebouwen en naleving vragen eigen onderzoek.

## Wat is vernieuwd

- De startpagina, themanavigatie, resultaten en het beheer sluiten aan bij de vormgeving van de Bakermat AssetFlow-demo.
- De vragen behandelen onder meer toekomstige huisvesting, risico’s bij uitstel, onderhoudsdekking, de herkomst van gegevens, energie en keuringsbewijs.
- Het fictieve voorbeeld De Waterlinie werkt zonder aanmelding. De demo van AssetFlow opent apart. Er worden geen antwoorden of contactgegevens doorgegeven.
- Het stappenplan is als bewerkbare CSV te downloaden met ruimte voor eigenaren, datums, voortgang en besluiten. De verbeteragenda verwijst naar de betreffende vraag, de te controleren informatie en de voorgestelde rol. Een CSV biedt ruimte voor opvolging en een streefdatum.
- Het optionele werkblad helpt een huisvestingsplan en nulmeting voor te bereiden. De gebruiker beoordeelt de gegevens zelf. Er is geen automatische import of besluitvorming.
- Rapport en beheer vermelden de vragenlijstversie. Het dashboard kan eerdere resultaten apart tonen.

## Score en onderbouwing

Per thema zijn de eerste vijf vragen strategisch, de volgende vijf tactisch en de laatste vijf operationeel. Dat geeft 500 punten per onderdeel, 1.500 per thema en 4.500 per niveau over de negen thema’s. De volledige scan omvat 135 vragen en maximaal 13.500 punten.

De score is de som van de punten gedeeld door het maximum voor de beoordeelde vragen, maal 100%. A, B, C, D en E leveren 100, 80, 60, 40 en 20 punten op. Open, onbekend en niet van toepassing blijven buiten teller en noemer. Een lege selectie krijgt geen score. Open of onbekend geeft een voorlopige uitkomst. Een groep zonder A–E krijgt geen stoplicht. Elk antwoord telt één keer. De kwalificatie volgt het afgeronde percentage zodat score en stoplicht met elkaar overeenkomen. Eerdere opgeslagen inzendingen blijven ongewijzigd.

| Gezondheidsscore | Stoplicht | Niveau | Kwalificatie |
| --- | --- | --- | --- |
| 0–20% | Rood | Zeer onvoldoende | Crisis / ongezond |
| 21–40% | Oranje | Onvoldoende | Verbetertraject noodzakelijk |
| 41–60% | Geel | Matig | Ontwikkelpotentieel |
| 61–80% | Lichtgroen | Voldoende | Basis op orde, uitbouwen |
| 81–100% | Groen | Goed | Volwassen en gezonde organisatie |

## Van zelfbeoordeling naar advies en jaarplan

De eerste drie pagina’s van het volledige rapport vormen ook het zelfstandige eindadvies. De eerste pagina beschrijft de onderlinge afhankelijkheden van de negen thema’s. De tweede geeft een volgorde van besluiten, verantwoordelijkheden, termijnen en beoogde resultaten. De derde licht de vijf gezondheidsniveaus toe en bereidt de vervolgafspraak met Bakermat voor.

Het volledige voorbeeldrapport telt 17 pagina’s. Na het advies volgen de berekening, een overzicht met opdrachten voor de negen thema’s op alle drie de niveaus, de thema-analyses en de ingevulde antwoorden. De fictieve voorbeeldscan telt 132 beoordeelde vragen en komt uit op 9.900 ÷ 13.200 × 100% = 75%. De score is voorlopig omdat twee antwoorden onbekend zijn.

De adviesregels in `advies.js` veranderen de puntentelling niet. Het webrapport, de twee pdf’s en de e-mail gebruiken dezelfde analyse.

- Het advies bespreekt de samenhang van vastgoedstrategie, organisatie en samenwerking, van gegevens, onderhoudsplan en budget en van processen, leveranciers en duurzaamheid. De drie verbanden krijgen geen eigen puntentelling. Elk van de negen thema’s heeft opdrachten voor alle drie de niveaus.
- Een verschil van ten minste tien afgeronde procentpunten is een signaal om de overdracht tussen niveaus te onderzoeken. Eerst worden de totaalscores per niveau vergeleken. Als die dicht bij elkaar liggen, kijkt het advies naar de grootste verschillen binnen volledig beoordeelde thema’s. De vergelijking geeft geen bewijs van een oorzaak.
- De eerste prioriteit hangt af van de scores per niveau, de samenhang tussen thema’s en terugkerende aandachtspunten. De planning voor het eerste jaar bestaat uit vier perioden. Bij alleen A en B voor de beoordeelde vragen ligt het accent op behoud en toetsing. Open bewijscontroles blijven zichtbaar ongeacht het gemiddelde.
- Als minder dan de helft van de vragen in totaal of op een niveau is beoordeeld, volgt eerst een voorstel voor vier weken informatieverzameling. Dat geldt ook bij minder dan de helft van de toepasselijke vragen in een thema, een volledig ontbrekend verband, of wanneer elk thema met een verbeterpunt minder dan acht scores heeft. Voor interpretatie van een thema zijn minimaal acht scores en ten minste één antwoord per niveau nodig.

De knop voor de vervolgafspraak opent het bestaande contactformulier. De gebruiker kan de gespreksvraag zelf kopiëren. Het formulier en de AssetFlow-demo krijgen geen antwoorden via de link.

## Gegevens en beheer

Bij de start geeft de gebruiker toestemming voor het delen van contactgegevens via `/api/lead`. Een pdf-download via `/api/rapport` (`beknopt: true` voor alleen het advies) verwerkt alleen de voor het rapport benodigde gegevens, zonder inzending op te slaan of e-mail te versturen. De pdf kan ook in een nieuw tabblad worden geopend.

Met **Rapport delen** bevestigt de gebruiker de verwerking via `/api/result`, met e-mail, pdf-bijlage en optionele opslag. Wie bij de start afzonderlijk kiest voor automatisch delen, kan dit tijdens de scan weer uitzetten. De app verstuurt het rapport dan alleen automatisch bij de eerste opening met alle vragen ingevuld en ten minste één gewaardeerd antwoord. Als de ontvangst niet wordt bevestigd, kan de gebruiker zelf opnieuw delen. Voorbeeldscans worden nooit verzonden via de mailfunctie. Persoonlijke notities en het werkblad blijven lokaal. **Scan wissen** verwijdert de tabbladsessie.

Het beheerdashboard staat op `/admin`. Vul het beheertoken daar in. De CSV-download bevat alle beschikbare versies uit de laatste 500 registraties. Bestaande resultaten blijven behouden.

## Ontwikkeling en publicatie

Gebruik Node.js 22 of nieuwer, npm en voor lokale functies de Vercel CLI. De app gebruikt statische bestanden in de hoofdmap en serverfuncties in `api/`. Er is geen aparte frontendbuild nodig.

```sh
npm ci
npm test
npm run dev
```

De vraagvolgorde staat in `vragen.js`. De koppelingen en broncontroles staan in `model.js`, de vraaggerichte acties in `acties.js` en het gedeelde rekenmodel in `methodiek.js`. De weergave voor het web staat in `rapport.js` en die voor de pdf in `api/_pdf.js`. Wijzig bij aanpassingen aan de vragenlijst de versie, genereer beide voorbeeldbestanden met `npm run voorbeeld` en draai de tests opnieuw. De tests gebruiken fictieve gegevens en nagebootste diensten.

De bestaande pagina van Bakermat laadt de productie-URL van Vercel in een iframe. Houd deze URL in stand. Controleer na publicatie het menu **Bakermat Vastgoed Kompas**, het voorbeeldrapport, een gewijzigde keuze en de openbare AssetFlow-link.

### Insluiten in JouwWeb

De huidige insluiting laadt steeds de productieversie. Om ook de lege ruimte onder de scan weg te nemen, vervangt u in het HTML-element in JouwWeb de volledige insluiting met de vaste hoogte door onderstaande code. Publiceer vervolgens de pagina. De optie `#autohoogte` geeft aan het bovenliggende venster op bakermatvm.nl alleen de benodigde hoogte door. Bij geblokkeerde scripts blijft de inhoud bereikbaar door te scrollen.

```html
<iframe id="bakermat-kompas" title="Bakermat VastgoedKompas"
  style="display:block;width:100%;height:900px;border:0"
  src="https://bakermat-vastgoed-kompas-pro.vercel.app/#autohoogte"></iframe>
<script>
(() => {
  const frame = document.getElementById('bakermat-kompas');
  const origin = new URL(frame.src).origin;
  window.addEventListener('message', event => {
    if (event.origin !== origin || event.source !== frame.contentWindow) return;
    const data = event.data;
    if (data?.type !== 'vastgoedkompas:hoogte' || !Number.isInteger(data.height)) return;
    frame.style.height = Math.min(60000, Math.max(880, data.height + 2)) + 'px';
  });
})();
</script>
```

### Instellingen op Vercel

| Variabele | Gebruik |
| --- | --- |
| RESEND_API_KEY, MAIL_FROM | Resend en een geverifieerd afzenderadres |
| LEAD_TO_EMAIL | Ontvanger bij Bakermat. Standaard info@bakermatvm.nl |
| SEND_VISITOR_COPY | Optionele e-mailkopie bij de waarde `true` |
| SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY | Optionele opslag na uitvoering van `supabase.sql` |
| ADMIN_TOKEN | Toegang tot dashboard en export |
| OPENAI_API_KEY, OPENAI_MODEL | Bestaande optionele functie `/api/ai-report`. De scan roept deze niet automatisch aan. |

Bewaar sleutels uitsluitend in de serveromgeving. De gebruikte Lucide-pictogrammen vallen onder de [meegeleverde licentie](assets/lucide-license.txt).

Bakermat Vastgoedmanagement · [www.bakermatvm.nl](https://www.bakermatvm.nl)
