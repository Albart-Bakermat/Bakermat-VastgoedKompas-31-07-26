import { createResultPdf } from './_pdf.js';
import { readScan } from './_scan.js';

// A download is independent of the contact, email and submission flows.
export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='POST')return res.status(405).json({error:'Alleen POST is mogelijk.'});
  const data=readScan(req.body);
  if(!data)return res.status(400).json({error:'Ongeldige of lege scan.'});
  try {
    const beknopt=req.body.beknopt===true;
    const pdf=await createResultPdf(data,{beknopt});
    res.setHeader('Content-Type','application/pdf');
    res.setHeader('Content-Disposition','attachment; filename="Bakermat-VastgoedKompas'+(beknopt?'-advies':'')+'.pdf"');
    return res.status(200).send(pdf);
  } catch {
    return res.status(500).json({error:'Rapport niet beschikbaar.'});
  }
}
