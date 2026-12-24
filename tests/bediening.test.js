import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setImmediate } from 'node:timers/promises';

// A minimal DOM for testing the browser controller without live registrations.
async function setup(t,auto=false,fail=false){
  const events={},elements={},calls=[];
  class Element {
    constructor(){this.handlers={};this.innerHTML=''}
    addEventListener(type,fn){this.handlers[type]=fn}
    querySelector(){return new Element()}
    focus(){} select(){} remove(){} scrollIntoView(){}
    insertAdjacentHTML(where,html){this.innerHTML+=html}
    close(){this.open=false}
    showModal(){this.open=true}
  }
  const get=id=>elements[id]??=new Element();
  const tap=act=>events.click({target:{closest:()=>({dataset:{act},closest:()=>new Element()})}});
  get('app').innerHTML=await readFile(new URL('../index.html',import.meta.url),'utf8');
  function stub(key,value){
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>original?Object.defineProperty(globalThis,key,original):delete globalThis[key]);
  }
  stub('document',{getElementById:get,addEventListener:(type,fn)=>events[type]=fn});
  stub('window',{scrollTo(){}});
  stub('location',{origin:'https://test.invalid',pathname:'/'});
  stub('sessionStorage',{getItem:()=>null,setItem(){}});
  stub('FormData',class {
    get(k){return {naam:'Test',email:'test@example.invalid',organisatie:'TEST'}[k]}
    has(k){return k==='toestemming'||(k==='automatisch'&&auto)}
  });
  stub('fetch',async (path,options)=>{
    calls.push({path,body:JSON.parse(options.body)});
    return {ok:!(path==='/api/result'&&fail),json:async()=>({ok:true})};
  });
  t.mock.method(globalThis,'setTimeout',()=>0);
  await import('../app.js?case='+encodeURIComponent(t.name));
  const start=async()=>{
    tap('start');
    await get('dialog').handlers.submit({preventDefault(){},target:{id:'lead',querySelector:()=>new Element()}});
  };
  const answer=i=>{
    tap('q:'+i);
    get('app').handlers.change({target:{name:'choice',value:i===118?'?':'A'}});
  };
  return {get,tap,calls,start,answer};
}

test('Afgebroken aanmelding laat het interactieve voorbeeld in stand',async t=>{
  const {tap,get,calls}=await setup(t);
  tap('example');tap('start');tap('close');tap('q:118');
  assert.match(get('content').innerHTML,/Vraag 119 van 135/);
  tap('report');
  assert.match(get('content').innerHTML,/Voorbeeldrapport/);
  assert.deepEqual(calls,[]);
});

for(const mode of ['handmatig','automatisch','uitgezet','mislukt']){
  test('Rapport delen bij invullen en heropenen, '+mode,async t=>{
    const {tap,get,calls,start,answer}=await setup(t,mode!=='handmatig',mode==='mislukt');
    await start();
    if(mode==='uitgezet')tap('manual');
    for(let i=0;i<134;i++)answer(i);
    tap('report');await setImmediate();
    assert.deepEqual(calls.map(c=>c.path),['/api/lead']);
    answer(134);
    tap('report');await setImmediate();
    if(mode==='mislukt')assert.match(get('dialog').innerHTML,/Verzending niet bevestigd/);
    tap('close');tap('dashboard');tap('report');await setImmediate();
    if(mode==='handmatig'||mode==='uitgezet'){
      assert.equal(calls.length,1);
      tap('send');tap('confirmSend');await setImmediate();
    }
    assert.deepEqual(calls.map(c=>c.path),['/api/lead','/api/result']);
    assert.equal(calls[1].body.keuzes.length,135);
    assert.equal(calls[1].body.keuzes[118],'?');
    assert.equal(calls[1].body.notes,undefined);
    assert.equal(calls[1].body.context,undefined);
    tap('home');tap('example');tap('report');await setImmediate();
    assert.equal(calls.length,2);
  });
}

test('Automatische hoogte blijft beperkt tot het venster van Bakermat en stuurt geen scan mee',async t=>{
  await setup(t);
  const sent=[];
  const observed=[];
  const classes=new Set();
  document.documentElement={classList:{add:name=>classes.add(name)}};
  let height=1234.2;
  document.body={getBoundingClientRect:()=>({height})};
  location.hash='#autohoogte';
  window.top={};
  window.parent={postMessage:(data,target)=>sent.push({data,target})};
  window.ResizeObserver=globalThis.ResizeObserver=class {
    constructor(cb){this.cb=cb}
    observe(el){assert.equal(el,document.body);observed.push(this.cb)}
  };
  t.after(()=>delete globalThis.ResizeObserver);
  document.referrer='https://test.invalid/';
  await import('../app.js?rejectedParent');
  assert.equal(observed.length,0);
  document.referrer='https://www.bakermatvm.nl/bakermat-vastgoed-kompas';
  await import('../app.js?bakermatParent');
  assert.ok(classes.has('autohoogte'));
  observed[0]();observed[0]();height=998;observed[0]();
  assert.deepEqual(sent,[1235,998].map(height=>({data:{type:'vastgoedkompas:hoogte',height},target:'https://www.bakermatvm.nl'})));
});

test('Het eindadvies staat boven de cijfers en heeft een aparte gespreksvraag en korte pdf',async t=>{
  const {tap,get,calls}=await setup(t);
  tap('example');
  const html=get('content').innerHTML;
  assert.ok(html.includes('Uw eindadvies')&&html.includes('Uw stappenplan'));
  assert.ok(html.includes('Negen thema’s in samenhang'));
  assert.ok(html.indexOf('Negen thema’s in samenhang')<html.indexOf('Uw stappenplan'));
  assert.ok(html.indexOf('Uw stappenplan')<html.indexOf('Analyse per thema'));
  assert.ok(html.includes('Maand 7–12'));
  assert.ok(!html.includes('Na de proef'));
  assert.ok(html.indexOf('Uw stappenplan')<html.indexOf('Maak een afspraak met Bakermat'));
  assert.ok(html.includes('data-act="pdfShort"')&&html.includes('data-act="pdf"'));
  assert.ok(html.includes('data-act="copyRequest"'));
  assert.deepEqual(calls,[]);
});

test('De planning kan in Excel worden geplakt, ook zonder toegang tot het klembord',async t=>{
  const {tap,get,calls}=await setup(t);
  const original=Object.getOwnPropertyDescriptor(globalThis,'navigator');
  t.after(()=>original?Object.defineProperty(globalThis,'navigator',original):delete globalThis.navigator);
  let value='';
  const clipboard={writeText:async text=>{value=text}};
  Object.defineProperty(globalThis,'navigator',{value:{clipboard},configurable:true});
  tap('example');tap('copyPlanning');await setImmediate();
  const rows=value.split('\r\n');
  assert.equal(rows.length,7);
  assert.ok(rows.every(row=>row.split('\t').length===11));
  assert.match(rows[5],/Maand 7–12/);
  assert.doesNotMatch(value,/Waterlinie/);
  assert.match(get('planCopyStatus').textContent,/A1/);
  clipboard.writeText=async()=>{throw Error('Alleen handmatig')};
  tap('copyPlanning');await setImmediate();
  assert.match(get('planCopyStatus').innerHTML,/textarea readonly/);
  assert.ok(get('planCopyStatus').innerHTML.includes('Maand 7–12'));
  assert.deepEqual(calls,[]);
});
