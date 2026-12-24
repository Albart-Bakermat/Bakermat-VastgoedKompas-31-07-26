import { readScan } from './_scan.js';
import {DEMO, CONTACT, assetIntro, assetUse} from '../model.js';
import {method} from '../methodiek.js';
import { escapeHtml, sendEmail, saveSubmission } from "./_utils.js";
import { createResultPdf } from "./_pdf.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    // Keep earlier scans started in an already open browser tab compatible.
    const data = req.body?.keuzes || req.body?.versie ? readScan(req.body,{forMail:true}) : req.body;
    if (!data || data.voorbeeld) return res.status(400).json({error:"Ongeldige scan."});
    const naam = String(data.naam || "").trim();
    const email = String(data.email || "").trim();
    if (!naam || !email || typeof data.score === "undefined") {
      return res.status(400).json({ error: "Onvolledige resultaatgegevens." });
    }

    let attachment = null;
    try {
      const pdf = await createResultPdf(data);
      attachment = {
        filename: `Rapport-Bakermat-VastgoedKompas-${safeFile(naam)}.pdf`,
        content: pdf.toString("base64")
      };
    } catch (pdfError) {
      console.warn("PDF kon niet worden gemaakt:", pdfError.name);
    }

    const mailed = await sendEmail({
      to: process.env.LEAD_TO_EMAIL || "info@bakermatvm.nl",
      subject: `Resultaat Bakermat VastgoedKompas - ${naam}`,
      html: renderResultEmail(data),
      attachments: attachment ? [attachment] : []
    });

    if (process.env.SEND_VISITOR_COPY === "true") {
      await sendEmail({
        to: email,
        subject: "Uw advies en stappenplan van het Bakermat VastgoedKompas",
        html: renderVisitorEmail(data),
        attachments: attachment ? [attachment] : []
      });
    }

    const stored=await saveSubmission({ ...data, type: "result", created_at: new Date().toISOString() });
    if(mailed?.skipped && stored?.skipped) return res.status(503).json({error:"Ontvangst niet ingesteld."});

    return res.status(200).json({ ok: true, mailed: !mailed?.skipped, pdfAttached: Boolean(attachment) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Resultaat kon niet worden verwerkt." });
  }
}

function healthSummary(data) {
  const layers=Array.isArray(data.niveaus)?data.niveaus.map(l=>escapeHtml(l.naam)+' '+(l.score==null?'—':escapeHtml(l.score)+'%')).join(' · '):'';
  return `<h2 style="color:#102944">Gezondheidsscore vastgoedorganisatie</h2>
    <p><strong>${escapeHtml(data.score)}% · ${escapeHtml(data.gezondheidsniveau)}</strong><br>
    Stoplicht ${escapeHtml(data.stoplicht)} · ${escapeHtml(data.kwalificatie||'')}</p>
    <p>${escapeHtml(data.berekening||'')}<br>${layers}</p>
    <p>${escapeHtml(data.analyse?.samenvatting||'')}</p>
    <p>${escapeHtml(method.scope)}</p>`;
}
function renderAdvice(data){
  const a=data.analyse||{};
  if(!Array.isArray(a.samenhang)||!Array.isArray(a.stappen)){
    return [a.duiding,a.risico,a.advies,a.vervolgstap].filter(Boolean).map(t=>`<p>${escapeHtml(t)}</p>`).join('');
  }
  return `<h2 style="color:#102944">Integraal eindadvies</h2>
    <p>${escapeHtml(a.advies)}</p>
    ${a.samenhang.map(s=>`<h3 style="color:#356c2b">${escapeHtml(s.niveau)} · ${escapeHtml(s.score)}</h3><p>${escapeHtml(s.tekst)}</p>`).join('')}
    <p><strong>${escapeHtml(a.doel)}</strong></p>
    <h2 style="color:#102944">Prioriteiten en stappenplan</h2><p>${escapeHtml(a.prioriteit)}</p>
    ${a.controle?`<p>${escapeHtml(a.controle)}</p>`:''}
    <ol>${a.stappen.map(s=>`<li><strong>${escapeHtml(s.when)} · ${escapeHtml(s.title)}</strong><br>
      ${escapeHtml(s.owner)}<p>${escapeHtml(s.action)}</p><p><strong>Resultaat</strong> · ${escapeHtml(s.output)}</p></li>`).join('')}</ol>
    <p>${escapeHtml(a.evaluatie)}</p>`;
}


function renderResultEmail(data) {
  const themaRows = (data.themas || []).map(t => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #dfe8e3;">${escapeHtml(t.thema)}</td>
      <td style="padding:8px;border-bottom:1px solid #dfe8e3;"><strong>${escapeHtml(t.score)}%</strong></td>
    </tr>`).join("");

  const antwoorden = (data.antwoorden || []).map(a => `
    <tr>
      <td style="padding:6px;border-bottom:1px solid #eee;">${escapeHtml(a.nummer)}</td>
      <td style="padding:6px;border-bottom:1px solid #eee;">${escapeHtml(a.thema)}</td>
      <td style="padding:6px;border-bottom:1px solid #eee;">${escapeHtml(a.vraag)}</td>
      <td style="padding:6px;border-bottom:1px solid #eee;">${escapeHtml(a.antwoord || "")}</td>
      <td style="padding:6px;border-bottom:1px solid #eee;">${escapeHtml(a.score ?? "")}</td>
    </tr>`).join("");

  return `
    <div style="font-family:Arial,sans-serif;color:#12213a;line-height:1.55;">
      <h1 style="color:#071f3f;">Nieuw resultaat Bakermat VastgoedKompas</h1>
      <p><strong>Naam:</strong> ${escapeHtml(data.naam)}</p>
      <p><strong>Organisatie:</strong> ${escapeHtml(data.organisatie)}</p>
      <p><strong>E-mail:</strong> ${escapeHtml(data.email)}</p>
      ${healthSummary(data)}

      ${renderAdvice(data)}
      <p>${escapeHtml(data.analyse?.gespreksvraag||'')}</p>

      <h2 style="color:#071f3f;">Themascores</h2>
      <table style="border-collapse:collapse;width:100%;max-width:720px;">${themaRows}</table>

      <h2 style="color:#071f3f;">Antwoorden</h2>
      <table style="border-collapse:collapse;width:100%;font-size:12px;">
        <tr><th align="left">Nr.</th><th align="left">Thema</th><th align="left">Vraag</th><th align="left">Antwoord</th><th align="left">Score</th></tr>
        ${antwoorden}
      </table>
    </div>`;
}

function renderVisitorEmail(data) {
  return `
    <div style="font-family:Arial,sans-serif;color:#12213a;line-height:1.55;">
      <h1 style="color:#071f3f;">Uw resultaat van het Bakermat VastgoedKompas</h1>
      <p>Beste ${escapeHtml(data.naam)},</p>
      <p>Dank voor het invullen van het Bakermat VastgoedKompas.</p>
      ${healthSummary(data)}
      ${renderAdvice(data)}
      ${data.analyse?.gespreksvraag?`<h2>Vervolgafspraak met Bakermat</h2>
      <p>${escapeHtml(data.analyse.gespreksvraag)}</p><p>${escapeHtml(data.analyse.afspraak)}</p>
      <p>Neem uw advies mee, plus ${escapeHtml(data.analyse.meebrengen)}.</p>`:''}
      <p><a style="color:#356c2b" href="${CONTACT}">Maak een afspraak met Bakermat Vastgoedmanagement</a></p>
      <h2>Wat kan AssetFlow voor uw organisatie betekenen?</h2>
      <p>${assetIntro}</p><p>${assetUse}</p>
      <p>De demo werkt met fictieve gegevens. Uw scan blijft apart.</p>
      <p><a style="color:#356c2b" href="${DEMO}">Bekijk de AssetFlow-demo</a></p>
      <p>Met vriendelijke groet,<br>Bakermat Vastgoedmanagement</p>
    </div>`;
}

function safeFile(value) {
  return String(value || "rapport").replace(/[^a-z0-9-_]+/gi, "-").replace(/-+/g, "-");
}
