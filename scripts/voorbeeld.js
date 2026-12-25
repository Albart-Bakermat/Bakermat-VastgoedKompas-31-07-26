import { publicExample, payload } from '../model.js';
import { createResultPdf } from '../api/_pdf.js';
import { writeFile } from 'node:fs/promises';
const scan=publicExample();
const data={...payload(scan),keuzes:scan.answers,voorbeeld:true};
for(const [file,beknopt] of [['voorbeeldadvies.pdf',true],['voorbeeldrapport.pdf',false]]){
  await writeFile(new URL('../'+file,import.meta.url),await createResultPdf(data,{beknopt,publicDemo:true}));
}
