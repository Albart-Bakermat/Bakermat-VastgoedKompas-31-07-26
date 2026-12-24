import { example, payload } from '../model.js';
import { createResultPdf } from '../api/_pdf.js';
import { writeFile } from 'node:fs/promises';
const scan=example();
await writeFile(new URL('../voorbeeldrapport.pdf',import.meta.url),await createResultPdf({...payload(scan),keuzes:scan.answers,voorbeeld:true}));
