import {VERSION, themes} from '../model.js';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
let token='',items=[],generation=0;
function close(){
  generation++; token='';items=[];$('token').value='';
  $('out').innerHTML='';$('status').textContent='';
  $('export').hidden=$('close').hidden=$('out').hidden=true;
}
function metric(label,value){
  return `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`;
}
const mean=list=>list.length?Math.round(list.reduce((a,b)=>a+b,0)/list.length)+'%':'—';
function render(version){
  const visible=items.filter(p=>version==='all'||(version==='current'?p.versie===VERSION:p.versie!==VERSION));
  const results=visible.filter(p=>p.type==='result'&&Number.isFinite(p.score));
  const themeRows=themes.map(t=>{
    const values=results.map(p=>p.themas?.find(row=>row.thema===t.name)?.score).filter(Number.isFinite);
    return `<tr><td>${t.title}</td><td><span class="track"><i style="width:${values.length?mean(values):'0%'}"></i></span></td><td>${mean(values)}</td><td>${values.length}</td></tr>`;
  }).join('');
  const entries=visible.map(p=>`<tr>
    <td>${esc(new Date(p.created_at||p.datum).toLocaleDateString('nl-NL'))}</td><td>${esc(p.versie||'Eerder')}</td>
    <td>${p.type==='lead'?'Start':'Resultaat'}</td>
    <td>${esc(p.naam)}<br><small>${esc(p.email)}</small></td>
    <td>${esc(p.organisatie)}</td><td>${Number.isFinite(p.score)?p.score+'%':'—'}</td>
    <td>${esc(p.ingevuld??'—')}</td><td><details><summary>Gegevens</summary><pre>${esc(JSON.stringify(p,null,2))}</pre></details></td>
    </tr>`).join('');
  $('out').innerHTML=`<section class="card"><div class="splitline"><h2>Inzendingen per versie</h2>
    <label class="field">Vragenlijst<select id="version"><option value="current">${VERSION}</option><option value="previous">Eerdere versies</option><option value="all">Alle versies</option></select></label></div>
    <p>De vragen zijn herzien. Vergelijk metingen bij voorkeur binnen dezelfde versie. De CSV bevat alle versies.</p></section>
    <div class="metrics panel">${metric('Gestarte scans',visible.filter(x=>x.type==='lead').length)}${metric('Gedeelde resultaten',results.length)}${metric('Gemiddelde incl. deelresultaten',mean(results.map(p=>p.score)))}</div>
    <section class="card"><h2>Gemiddelde per thema</h2><p>Alleen inzendingen met een score op dat thema tellen mee.</p><div class="table"><table><thead><tr><th>Thema</th><th style="width:30%">Profiel</th><th>Gemiddeld</th><th>Aantal</th></tr></thead><tbody>${themeRows}</tbody></table></div></section>
    <section class="card"><h2>Registraties</h2><div class="table"><table><thead><tr><th>Datum</th><th>Versie</th><th>Type</th><th>Contact</th><th>Organisatie</th><th>Score</th><th>Met score</th><th>Details</th></tr></thead><tbody>${entries}</tbody></table></div>${entries?'':'<p>Geen inzendingen voor deze versie.</p>'}</section>`;
  $('version').value=version;
  $('version').onchange=e=>render(e.target.value);
}
$('access').addEventListener('submit',async e=>{
  e.preventDefault();
  const next=$('token').value.trim();close();
  const id=generation;
  $('status').textContent='Overzicht laden…';
  try{
    const response=await fetch('/api/submissions',{headers:{'x-admin-token':next},cache:'no-store'});
    if(!response.ok)throw Error();
    const data=await response.json();if(id!==generation)return;
    items=data.items.map(row=>({...row.payload,created_at:row.created_at}));token=next;
    render(items.some(p=>p.versie===VERSION)?'current':'all');
    $('export').hidden=$('close').hidden=$('out').hidden=false;
    $('status').textContent='';
  }catch{if(id===generation)$('status').textContent='Laden mislukt. Controleer het beheertoken en de verbinding.'}
});
$('close').onclick=close;
window.addEventListener('pagehide',close);
$('export').onclick=async()=>{
  try{
    const response=await fetch('/api/export.csv',{headers:{'x-admin-token':token},cache:'no-store'});
    if(!response.ok)throw Error();
    const a=document.createElement('a');a.href=URL.createObjectURL(await response.blob());
    a.download='VastgoedKompas-inzendingen.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }catch{$('status').textContent='Download mislukt. Probeer het overzicht opnieuw te laden.'}
};
