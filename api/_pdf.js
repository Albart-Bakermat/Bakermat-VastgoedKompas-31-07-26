import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib';
import { analyse, themes, DEMO, percent } from '../model.js';

const W=595.28,H=841.89,M=40,R=W-M;
const color=hex=>rgb(...hex.match(/../g).map(s=>parseInt(s,16)/255));
const ink=color('102944'),forest=color('356c2b'),green=color('4f873e'),lime=color('a6d47f');
const muted=color('496576'),line=color('dce5df'),light=color('ecf3e8'),paper=color('f5f7f5'),white=rgb(1,1,1),warning=color('8b570d');
const mark='M21.667 73.809V33.867l28.33-16.188 28.337 16.188V66.13L49.997 82.321 35 73.75V41.604l14.997-8.57L65 41.604v16.788l-15.003 8.571-1.663-.95v-16.67l8.382-4.792-6.719-3.838-8.33 4.763V69.88l8.33 4.762 21.67-12.383V37.737l-21.67-12.379-21.663 12.379v39.88L49.997 90 85 70V30L49.997 10 15 30v40z';

export async function createResultPdf(data){
  const pdf=await PDFDocument.create();
  pdf.setTitle('Bakermat VastgoedKompas | '+(data.voorbeeld?'Voorbeeldrapport':'Zelfbeoordeling'));
  pdf.setAuthor('Bakermat Vastgoedmanagement');
  const normal=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold);
  const alphabet=new Set(normal.getCharacterSet());
  function clean(value){
    const s=String(value??'').replace(/\s+/gu,' ').replaceAll('₂','2').trim();
    return [...s].map(c=>alphabet.has(c.codePointAt(0))?c:'?').join('');
  }
  let page;
  function box(x,y,w,h,tint){
    if(w>0)page.drawRectangle({x,y:H-y-h,width:w,height:h,color:tint});
  }
  function text(value,x,y,size=10,font=normal,tint=ink,width=R-x){
    let s=clean(value);
    if(font.widthOfTextAtSize(s,size)>width){
      while(s && font.widthOfTextAtSize(s+'…',size)>width)s=s.slice(0,-1);
      s+='…';
    }
    page.drawText(s,{x,y:H-y,size,font,color:tint});
  }
  function lines(value,width,size,font=normal){
    const result=[];
    let current='';
    for(const word of clean(value).split(' ')){
      const test=current?current+' '+word:word;
      if(current&&font.widthOfTextAtSize(test,size)>width){result.push(current);current=word}
      else current=test;
    }
    if(current)result.push(current);
    return result;
  }
  function para(value,x,y,width=R-x,size=10,font=normal,tint=ink,leading=size*1.35){
    for(const row of lines(value,width,size,font)){text(row,x,y,size,font,tint,width);y+=leading}
    return y;
  }
  function newPage(section){
    page=pdf.addPage([W,H]);
    box(0,0,W,68,ink);box(0,0,W,4,green);
    page.drawSvgPath(mark,{x:M-5,y:H-15,scale:.42,color:lime});
    text('BAKERMAT',M+40,35,15,bold,white);
    text('VASTGOEDMANAGEMENT',M+41,47,7,bold,white);
    text('VastgoedKompas',R-142,34,15,bold,white);
    text(section,R-142,49,9,bold,lime);
    box(M,792,R-M,1,line);
    text('Bakermat Vastgoedmanagement    /    '+(data.voorbeeld?'Fictief voorbeeld':'Zelfbeoordeling')+'    /    '+(data.versie||'Eerdere versie'),M,811,8.5,normal,muted);
    text(String(pdf.getPageCount()).padStart(2,'0'),R-14,811,9,bold,forest);
  }
  const r=data.keuzes?analyse(data.keuzes):null;
  const when=Number.isFinite(Date.parse(data.datum))?new Date(data.datum).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'long',year:'numeric'}):'';
  newPage('Vastgoedsturing');
  text(data.voorbeeld?'Voorbeeldrapport':'Uw vastgoedrapport',M,111,25,bold);
  text([data.organisatie,data.naam,when].filter(Boolean).join('   /   '),M,132,11,normal,muted);
  box(M,152,R-M,82,light);
  text(data.score+'%',M+15,202,31,bold,forest,100);
  text(data.gezondheidsniveau,M+123,181,14,bold);
  text((data.ingevuld||0)+' van '+(data.totaalVragen||135)+' vragen met score'+(r?'   /   '+r.unknown+' onbekend   /   '+r.excluded+' n.v.t.   /   '+r.open+' open':''),M+123,207,10,normal,ink);
  text('Profiel per thema',M,269,16,bold);
  text('THEMA',M,296,8.5,bold,muted);
  text('SCORE',M+240,296,8.5,bold,muted);
  text('BEOORDEELD',M+394,296,8,bold,muted);
  text('ONBEKEND',M+470,296,7.8,bold,muted);
  themes.forEach((t,i)=>{
    const row=r?.rows[i],prev=data.themas?.find(v=>v.thema===t.name),v=row?.mean??prev?.score;
    const y=321+i*29;
    box(M,y-17,R-M,0.65,line);
    text(t.title,M,y,10.5,bold,ink,228);
    box(M+240,y-8,102,7,line);
    if(v!=null)box(M+240,y-8,Math.min(100,Math.max(0,Number(v)))*1.02,7,Number(v)<=40?warning:green);
    text(percent(v),M+350,y,10,bold,ink,40);
    text(row?row.num+' / 15':'–',M+408,y,10,normal,muted);
    text(row?row.unknown:'–',M+488,y,10,normal,muted);
  });
  box(M,570,R-M,1,line);
  text('Eerste bespreekpunt',M,601,15,bold);
  para(data.analyse?.vervolgstap,M,624,R-M,11,normal,ink,15);
  box(M,692,R-M,78,paper);
  text('Zo leest u het resultaat',M+12,712,10.5,bold,forest);
  para('Elk gewaardeerd antwoord telt even zwaar. De opties A tot en met E leveren 100, 80, 60, 40 en 20 punten op. Open, onbekend en niet van toepassing blijven buiten het gemiddelde. Controleer uitkomsten met bronstukken. Een score bewijst geen naleving.',M+12,730,R-M-24,9.5,normal,muted,13);

  newPage('Verbeteragenda');
  text('Van uitkomst naar actie',M,110,24,bold);
  para('Begin met de onderbouwing van keuringen en verplichtingen. Bespreek vervolgens de laagste antwoorden per thema. De voorgestelde rol en volgorde kunt u aanpassen aan uw organisatie.',M,135,R-M,10.5,normal,muted,15);
  const priorities=r?.priorities.slice(0,3)||[];
  let y=176;
  if(!priorities.length){
    text('Volgende stap',M,y+18,14,bold);
    y=para(data.analyse?.advies||data.analyse?.vervolgstap,M,y+40,R-M,11);
  }
  for(const q of priorities){
    box(M,y,R-M,129,paper);box(M,y,3,129,green);
    text(q.theme.title,M+14,y+20,12,bold);
    text('Vraag '+q.n+'   /   '+(q.value===null?'Onbekend':q.value+' punten'),R-135,y+20,9,bold,forest);
    const top=para(q.prompt,M+14,y+40,R-M-28,10,bold);
    const end=para(q.action,M+14,top+4,R-M-28,10,normal,ink,13);
    text('Voorstel voor '+q.owner.toLowerCase(),M+14,Math.max(end+3,y+99),9,bold,forest);
    text('Controleer   /   '+q.source,M+14,y+116,9,normal,muted,R-M-28);y+=140;
  }
  text('Aandacht voor de onderbouwing',M,626,13,bold);
  para(data.analyse?.risico,M,647,R-M,10,normal,muted);
  box(M,693,R-M,78,ink);
  text('Bekijk de AssetFlow-demo',M+15,717,13,bold,lime);
  text('Verken onderhoud, energie en huisvesting met fictieve gegevens van De Waterlinie.',M+15,736,10,normal,white);
  text('www.bakermatvm.nl    /    info@bakermatvm.nl    /    06 43 01 33 27',M+15,756,9,normal,white);
  const link=pdf.context.register(pdf.context.obj({Type:'Annot',Subtype:'Link',Rect:[M,H-744,R,H-694],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(DEMO)}}));
  page.node.set(PDFName.of('Annots'),pdf.context.obj([link]));

  // The detailed appendix groups each answer with its question and source number.
  for(const t of themes){
    const list=(data.antwoorden||[]).filter(q=>q.thema===t.name && q.antwoord && q.antwoord!=='Open');
    if(!list.length)continue;
    function header(){
      newPage('Antwoorden');
      text(t.title,M,106,20,bold);
      text('Thema '+(t.i+1)+' van 9   /   '+list.length+' van 15 ingevuld   /   Open vragen zijn weggelaten',M,125,9.5,normal,muted);
      y=144;
    }
    header();
    for(const q of list){
      const size=9.6,width=R-M-65;
      const qs=lines(q.vraag,width,size,bold),as=lines(q.antwoord,width,size);
      const height=(qs.length+as.length)*12+14;
      if(y+height>784)header();
      box(M,y,R-M,.6,line);
      text(q.nummer,M,y+16,10,bold,forest,28);
      text(q.score??'–',R-23,y+16,10,bold,forest,23);
      let offset=y+16;
      for(const row of qs){text(row,M+31,offset,size,bold,ink,width);offset+=12}
      for(const row of as){text(row,M+31,offset,size,normal,muted,width);offset+=12}
      y+=height;
    }
  }
  return Buffer.from(await pdf.save());
}
