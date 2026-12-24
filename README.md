# Bakermat VastgoedKompas® · 2026.12

[Open via Bakermat](https://www.bakermatvm.nl/bakermat-vastgoed-kompas) · [Open op volledig scherm](https://bakermat-vastgoed-kompas-pro.vercel.app/) · [Voorbeeldrapport](voorbeeldrapport.pdf) · [AssetFlow-demo](https://assetflow-demo.bakermat-vas-0801.chatgpt.site)

Met 135 vragen over negen thema’s brengt een organisatie haar vastgoedsturing in kaart. Het rapport laat per thema zien welke antwoorden zijn meegewogen, waar informatie ontbreekt en welke acties het team kan bespreken.

## Wat is vernieuwd

- De startpagina, themanavigatie, resultaten en het beheer sluiten aan bij de vormgeving van de Bakermat AssetFlow-demo.
- De vragen behandelen onder meer toekomstige huisvesting, risico’s bij uitstel, onderhoudsdekking, de herkomst van gegevens, energie en keuringsbewijs.
- Het fictieve voorbeeld De Waterlinie werkt zonder aanmelding. De demo van AssetFlow opent apart. Er worden geen antwoorden of contactgegevens doorgegeven.
- De verbeteragenda verwijst naar de betreffende vraag, de te controleren informatie en de voorgestelde rol. Een CSV biedt ruimte voor opvolging en een streefdatum.
- Het optionele werkblad helpt een huisvestingsplan en nulmeting voor te bereiden. De gebruiker beoordeelt de gegevens zelf. Er is geen automatische import of besluitvorming.
- Rapport en beheer vermelden de vragenlijstversie. Het dashboard kan eerdere resultaten apart tonen.

## Score en onderbouwing

A, B, C, D en E zijn respectievelijk 100, 80, 60, 40 en 20 punten. Het gemiddelde telt elk gewaardeerd antwoord één keer. De grenzen liggen op 20, 40, 60 en 80 punten. De score wordt afgerond na bepaling van de kwalificatie. Open, onbekend en niet van toepassing zijn afzonderlijke statussen zonder punten. Een lege selectie krijgt geen score. Een open of onbekend antwoord geeft een deelresultaat.

De verbeteragenda toont eerst expliciete onzekerheden rond keuringen en bewijs en daarna de laagste scores en overige onbekende antwoorden. Dit is een hulpmiddel voor een gesprek. De scan stelt geen technische conditie of wettelijke naleving vast. Bij vergelijking met de voorgaande versie verdienen de herziene vraagteksten en antwoordopties aandacht.

## Gegevens en beheer

Bij de start geeft de gebruiker toestemming voor het delen van contactgegevens via `/api/lead`. Een pdf-download via `/api/rapport` verwerkt alleen de voor het rapport benodigde gegevens, zonder inzending op te slaan of e-mail te versturen. De pdf kan ook in een nieuw tabblad worden geopend.

Met **Rapport delen** bevestigt de gebruiker de verwerking via `/api/result`, met e-mail, pdf-bijlage en optionele opslag. Wie bij de start afzonderlijk kiest voor automatisch delen, kan dit tijdens de scan weer uitzetten. De app verstuurt het rapport dan alleen automatisch bij de eerste opening met alle vragen ingevuld en ten minste één gewaardeerd antwoord. Als de ontvangst niet wordt bevestigd, kan de gebruiker zelf opnieuw delen. Voorbeeldscans worden nooit verzonden via de mailfunctie. Persoonlijke notities en het werkblad blijven lokaal. **Scan wissen** verwijdert de tabbladsessie.

Het beheerdashboard staat op `/admin`. Vul het beheertoken daar in. De CSV-download bevat alle beschikbare versies uit de laatste 500 registraties. Bestaande resultaten blijven behouden.

## Ontwikkeling en publicatie

Gebruik Node.js 22 of nieuwer, npm en voor lokale functies de Vercel CLI. De app gebruikt statische bestanden in de hoofdmap en serverfuncties in `api/`. Er is geen aparte frontendbuild nodig.

```sh
npm ci
npm test
npm run dev
```

Pas de vragen aan in `vragen.js` en de themakoppeling en scoreregels in `model.js`. Wijzig bij inhoudelijke aanpassingen de versie, genereer het vaste voorbeeld met `npm run voorbeeld` en draai de tests opnieuw. De tests gebruiken fictieve gegevens en nagebootste diensten. Gebruik geen echte inzending om een productiepublicatie te controleren.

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
