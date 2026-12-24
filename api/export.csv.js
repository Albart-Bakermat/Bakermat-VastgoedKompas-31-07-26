import { listSubmissions, requireAdmin } from "./_utils.js";

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  const items = await listSubmissions();
  const rows = [["Datum","Type","Naam","Organisatie","E-mail","Score","Gezondheidsniveau","Stoplicht","Versie","Met score","Onbekend","Niet van toepassing","Open","Kwalificatie","Punten","Maximum beoordeeld","Strategisch (%)","Tactisch (%)","Operationeel (%)"]];

  for (const item of items) {
    const p = item.payload || {};
    rows.push([
      item.created_at || p.created_at || p.datum || "",
      p.type || "",
      p.naam || "",
      p.organisatie || "",
      p.email || "",
      p.score || "",
      p.gezondheidsniveau || "",
      p.stoplicht || "",p.versie || "Eerder",p.ingevuld ?? "",p.onbekend ?? "",p.nvt ?? "",p.open ?? "",
      p.kwalificatie||"",p.punten??"",p.maximum??"",...[0,1,2].map(i=>p.niveaus?.[i]?.score??"")
    ]);
  }

  const csv = rows.map(row => row.map(cell => {
    const s = String(cell ?? "");
    return '"' + (/^\s*[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"','""') + '"';
  }).join(",")).join("\r\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", "attachment; filename=bakermat-vastgoedkompas-export.csv");
  return res.status(200).send(csv);
}
