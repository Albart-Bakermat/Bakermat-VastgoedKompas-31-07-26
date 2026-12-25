import {headings,verified} from './_ai.js';
import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib';
import {analyse,themes,DEMO,CONTACT,percent,assetIntro,assetUse} from '../model.js';
import {band,scale,lights,lightOf,layers,method,labelOf,points,calculation,coverage,scoreStatus} from '../methodiek.js';

const W=595.28,H=841.89,M=40,R=W-M;
const color=hex=>rgb(...hex.match(/../g).map(s=>parseInt(s,16)/255));
const ink=color('102944'),forest=color('356c2b'),green=color('4f873e'),lime=color('a6d47f');
const muted=color('496576'),line=color('dce5df'),light=color('ecf3e8'),paper=color('f5f7f5'),white=rgb(1,1,1),warning=color('8b570d');
const mark='M21.667 73.809V33.867l28.33-16.188 28.337 16.188V66.13L49.997 82.321 35 73.75V41.604l14.997-8.57L65 41.604v16.788l-15.003 8.571-1.663-.95v-16.67l8.382-4.792-6.719-3.838-8.33 4.763V69.88l8.33 4.762 21.67-12.383V37.737l-21.67-12.379-21.663 12.379v39.88L49.997 90 85 70V30L49.997 10 15 30v40z';

export async function createResultPdf(data,{beknopt=false}={}){
  const pdf=await PDFDocument.create();
  pdf.setTitle('Bakermat VastgoedKompas | '+(data.voorbeeld?'Voorbeeld · ':'')+(beknopt?'Eindadvies':'Eindadvies en onderbouwing'));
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
  const width=R-M;
  const colors=['b92e3c','cf6019','dbaf1d','88b949','20754f'].map(color);
  const shades=['fbe9ea','fff0df','fff8d6','eef6df','e1f3ea'].map(color);
  const tint=s=>colors[band(s)]||line;
  const shade=s=>shades[band(s)]||paper;
  const dot=(x,y,s)=>page.drawCircle({x,y:H-y,size:4.7,color:tint(s)});
  const count=v=>v.num+' / '+v.total;
  const fraction=v=>points(v.earned)+' / '+points(v.possible);
  function link(label,url,x,top,w,fill=forest,fg=white){
    box(x,top,w,31,fill);
    text(label,x+12,top+20,10.5,bold,fg,w-22);
    const ref=pdf.context.register(pdf.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,H-top-31,x+w,H-top],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(url)}}));
    const key=PDFName.of('Annots');
    if(!page.node.has(key))page.node.set(key,pdf.context.obj([]));
    page.node.get(key).push(ref);
  }
  function title(section,heading,sub){
    newPage(section);
    text(heading,M,108,23,bold);
    if(sub)para(sub,M,130,width,10.5,normal,muted,14);
  }
  function labelled(label,value,y,x=M,totalWidth=width,size=10,offset=119){
    text(label,x,y,size,bold,forest,offset-6);
    return para(value,x+offset,y,totalWidth-offset,size,normal,ink,size*1.28);
  }
  let y=0;
  if(r){
    const a=r.plan, active=band(r.mean);
    const heading=a.limited?'Voorlopig advies voor uw vastgoedorganisatie':'Eindadvies voor uw vastgoedorganisatie';
    title('01   /   Advies',heading);
    text([data.voorbeeld?'Fictief voorbeeld':'Zelfbeoordeling',data.organisatie,when].filter(Boolean).join('   /   '),M,130,10.5,normal,muted);
    box(M,149,width,103,shade(r.mean));box(M,149,5,103,tint(r.mean));
    text('GEZONDHEIDSSCORE',M+15,170,8.5,bold,muted);
    text(percent(r.mean),M+14,211,37,bold,ink,117);
    text(scoreStatus(r),M+15,234,scoreStatus(r).length>24?7.8:8.6,bold,muted,131);
    dot(M+154,170,r.mean);
    text(lightOf(r.mean)+'   /   '+r.grade.level+'   /   '+(a.limited?'Beperkt beeld':r.grade.label),M+165,174,10.4,bold,ink,width-171);
    para(a.limited?'De score beschrijft alleen de beoordeelde vragen. U heeft nog te weinig informatie om de hele vastgoedorganisatie te beoordelen.':r.grade.plain,M+149,195,width-163,10.7,normal,ink,13.8);
    text(coverage(r)+'   /   '+r.unknown+' onbekend   /   '+r.excluded+' n.v.t.   /   '+r.open+' open',M+149,239,9.3,normal,muted);
    // The short PDF and the full report share the same reading and calendar.
    // Size from measured paragraphs to avoid truncating long Dutch words or findings.
    const options=[11.6,11.4,11.2,11,10.8,10.6,10.4,10.2,10,9.8,9.6,9.4,9.2,9];
    const headSize=lines(a.title,width,18.3,bold).length>1?16.6:18.3;
    const h1=lines(a.title,width,headSize,bold).length*21;
    const height=sz=>h1+lines(a.decision,width,sz+.35).length*(sz+.35)*1.32+
      a.sections.reduce((h,s)=>h+31+lines(s.text,width,sz).length*sz*1.3,0);
    const sz=options.find(n=>height(n)<=378)||8.8;
    const spacing=Math.max(0,Math.min(10,(378-height(sz))/3));
    y=para(a.title,M,282,width,headSize,bold,ink,21);
    y=para(a.decision,M,y+1,width,sz+.35,normal,ink,(sz+.35)*1.32);
    for(const s of a.sections){
      const size=lines(s.heading,width-52,13,bold).length>1?12:13;
      y+=spacing;
      text(s.heading,M,y+11,size,bold,forest,width-52);
      text(s.score,R-38,y+11,12.2,bold,ink,38);
      y=para(s.text,M,y+31,width,sz,normal,ink,sz*1.30);
    }
    const goalY=665;
    box(M,goalY,width,69,light);box(M,goalY,4,69,green);
    text(a.limited?'Wanneer is het beeld compleet?':'Zo herkent u een gezonde vastgoedorganisatie',M+13,goalY+18,11.7,bold,forest);
    para(a.measure,M+13,goalY+35,width-26,10.2,normal,ink,13);
    para(method.scope,M,752,width,9.5,normal,muted,12);
    const cover=page;
    title('02   /   Prioriteiten',a.limited?'Stappenplan voor de komende vier weken':'Stappenplan voor het eerste jaar');
    const before=para(a.guard,M,131,width,10.9,normal,muted,14.4);
    let rowStart=before+12;
    if(a.check){
      const noteHeight=lines(a.check,width-26,9.8).length*12.5+17;
      box(M,before+2,width,noteHeight,color('fff2da'));
      box(M,before+2,4,noteHeight,color('d39733'));
      para(a.check,M+13,before+18,width-26,9.8,normal,warning,12.5);
      rowStart=before+noteHeight+17;
    }
    const stepHeight=(s,n)=>48+lines(s.action,width-43,n).length*n*1.27+
      lines(s.output,width-101,n-.2).length*(n-.2)*1.26;
    const available=693-rowStart;
    const required=n=>a.steps.reduce((sum,s)=>sum+stepHeight(s,n),0);
    const stepSize=options.find(n=>required(n)<=available-20)||8.8;
    const space=(available-required(stepSize))/a.steps.length;
    y=rowStart;
    a.steps.forEach((s,i)=>{
      const x=M+42;
      box(M,y,32,32,ink);
      text('0'+(i+1),M+7,y+21,13.4,bold,white);
      text(s.title,x,y+12,12.6,bold,ink,width-130);
      text(s.when,R-77,y+12,10.3,bold,forest,77);
      text(s.owner,x,y+27,9.5,bold,forest,width-44);
      const after=para(s.action,x,y+43,width-43,stepSize,normal,ink,stepSize*1.27);
      text('Resultaat',x,after+3,stepSize-.2,bold,forest);
      para(s.output,x+58,after+3,width-101,stepSize-.2,normal,muted,(stepSize-.2)*1.26);
      y+=stepHeight(s,stepSize)+space;
      if(i<a.steps.length-1)box(M,y-space/2-4,width,.8,line);
    });
    box(M,694,width,60,paper);
    text(a.limited?'Na de werksessies':'Toets het effect',M+13,711,11.2,bold,forest);
    para(a.follow,M+13,728,width-26,10.1,normal,ink,13);
    text('De planning en rollen zijn een voorstel. Stem ze af op de risico’s en de beschikbare capaciteit.',M,774,9.6,normal,muted);

    title('03   /   Vervolgafspraak','Wat betekent uw gezondheidsniveau?');
    text(calculation(r)+'    /    '+coverage(r)+'    /    '+scoreStatus(r),M,131,10.3,bold,muted);
    scale.forEach((g,i)=>{
      const yy=149+i*73,chosen=i===active;
      box(M,yy,width,69,chosen?shades[i]:paper);box(M,yy,4,69,colors[i]);
      text(g.range,M+12,yy+18,12.6,bold);
      text(g.level,M+12,yy+34,9.6,bold);
      text(lights[i]+(chosen?'   •   Uw score':''),M+12,yy+51,8.9,chosen?bold:normal,muted,113);
      const tw=width-138, x=M+127;
      const sz=[10.4,10.2,10,9.8,9.6,9.4].find(n=>lines(g.plain,tw,n).length+lines(g.next,tw,n-.3,bold).length<=4)||9.2;
      const bottom=para(g.plain,x,yy+16,tw,sz,normal,ink,12.4);
      para(g.next,x,bottom+3,tw,sz-.3,bold,forest,12);
    });
    text('Vervolgafspraak met Bakermat Vastgoedmanagement',M,535,15.2,bold);
    y=para(a.issue,M,557,width,11.9,bold,forest,14.9)+5;
    y=labelled('Nodig uit',a.people+'.',y,M,width,10,89)+6;
    y=labelled('Neem mee','Uw eindadvies, '+a.bring+'.',y,M,width,10,89)+6;
    y=labelled('Doel',a.contactOutcome,y,M,width,10,89);
    link('Maak een afspraak met Bakermat Vastgoedmanagement',CONTACT,M,700,320);
    text('www.bakermatvm.nl/contact    /    info@bakermatvm.nl    /    06 43 01 33 27',M,743,10,bold,forest);
    para('Via het contactformulier vraagt u een gesprek aan over de vraag hierboven. U bepaalt zelf welke informatie u deelt. Uw rapport wordt niet automatisch meegestuurd.',M,763,width,9.6,normal,muted,12.5);
    const parts=verified(data.keuzes,data.ai);
    if(parts){
      title('AI-analyse','Van besluit naar uitvoering','Aanvulling op uw zelfbeoordeling, gemaakt met AI. Bespreek de aannames met uw team. De berekende scores en prioriteiten blijven leidend.');
      y=185;
      parts.forEach((part,i)=>{
        if(y+lines(part,width,10.5).length*14+40>774){newPage('AI-analyse');y=107}
        text(headings[i],M,y,13,bold,forest);
        y=para(part,M,y+21,width,10.5,normal,ink,14)+22;
      });
    }
    // Resolve the index after laying out the optional AI pages.
    const lastPage=page;
    page=cover;
    const index=['02  Stappenplan','03  Gezondheidsniveaus en vervolgafspraak'];
    if(parts)index.push('04  AI-analyse');
    if(!beknopt)index.push(String(pdf.getPageCount()+1).padStart(2,'0')+'  Onderbouwing');
    text(index.join('    /    '),M,780,9.2,bold,forest);
    page=lastPage;
    if(beknopt)return Buffer.from(await pdf.save());

    title('Methodiek','Hoe ontstaat de gezondheidsscore?',method.subject);
    y=174;
    for(const l of layers){
      y=labelled(l.name,l.field+' · '+l.question,y,M,width,10.2,98)+6;
    }
    text('De berekening',M,282,15,bold);
    para(method.weights,M,302,width,10.3,normal,ink,13.5);
    const maxima=[['Per niveau binnen één thema','5 × 100 = 500'],['Per thema','15 × 100 = 1.500'],['Per niveau over alle thema’s','45 × 100 = 4.500'],['Gehele organisatie','135 × 100 = 13.500']];
    maxima.forEach(([label,val],i)=>{
      const x=M+(i%2)*260,yy=339+Math.floor(i/2)*39;
      box(x,yy,254,36,paper);
      text(label,x+10,yy+13,9,normal,muted);text(val+' punten',x+10,yy+27,10.5,bold);
    });
    text(method.formula,M,436,10.8,bold,forest);
    text('Uw berekening   /   '+calculation(r)+'   /   '+coverage(r),M,454,10.5,bold);
    para(method.missing+' Het laagste antwoord is E met 20 punten.',M,472,width,9.7,normal,muted,12.5);
    text('Toets de antwoorden in de praktijk',M,521,13,bold);
    para(method.evidence,M,540,width,10,normal,muted,13.3);
    box(M,581,width,193,ink);
    text('Wat kan AssetFlow voor uw organisatie betekenen?',M+15,606,14,bold,lime);
    y=para(assetIntro,M+15,627,width-30,10.1,normal,white,13);
    para(assetUse,M+15,y+6,width-30,10.1,normal,white,13);
    text('De demo gebruikt fictieve gegevens. Uw eigen scan blijft apart.',M+15,711,9.5,normal,white);
    link('Bekijk de AssetFlow-demo',DEMO,M+15,725,166,lime,ink);

    title('Themaoverzicht','De negen thema’s in samenhang','Lees van links naar rechts wat bestuur, planning en uitvoering van elkaar nodig hebben. De tekst bij elke score beschrijft de opdracht op dat niveau. De volgende pagina’s geven de onderbouwing per thema.');
    const firstW=139,cellW=(width-firstW)/3;
    text('Thema en totaal',M,178,10,bold,muted);
    layers.forEach((l,i)=>text(l.name,M+firstW+7+i*cellW,178,10,bold,muted));
    r.rows.forEach((t,i)=>{
      const yy=187+i*59;
      box(M,yy,width,.5,line);
      const headEnd=para(t.title,M,yy+13,firstW-5,9.4,bold,ink,10.7);
      dot(M+5,headEnd+1,t.mean);
      text(percent(t.mean)+'  ·  '+lightOf(t.mean),M+15,headEnd+4,9.3,bold,ink,firstW-19);
      text(labelOf(t.mean)+'  ·  '+count(t),M,headEnd+16,8.7,normal,muted,firstW-4);
      t.layers.forEach((v,j)=>{
        const x=M+firstW+j*cellW;
        box(x,yy+2,cellW-3,55,shade(v.mean));
        text(percent(v.mean),x+6,yy+15,10.2,bold);
        text(count(v),x+cellW-34,yy+15,8.4,normal,muted,30);
        const size=[9.4,9.2,9,8.8,8.6,8.4].find(n=>lines(t.roles[j],cellW-14,n).length<=3)||8.1;
        para(t.roles[j],x+6,yy+28,cellW-14,size,normal,ink,10.6);
      });
    });
    box(M,720,width,32,ink);text('Organisatie   '+percent(r.mean),M+9,740,10.6,bold,white);
    r.layers.forEach((v,j)=>text(percent(v.mean)+'    '+v.num+' van '+v.total,M+firstW+7+j*cellW,740,10.2,bold,white));
    text('Iedere vraag telt één keer. Een streepje betekent dat er voor dit onderdeel geen score beschikbaar is.',M,773,9.4,normal,muted);
    for(let n=0;n<3;n++){
      title('Thema-analyse','Analyse per thema','Thema’s '+(n*3+1)+' t/m '+(n*3+3)+'   /   De genoemde vragen vindt u terug in het antwoordenoverzicht.');
      y=149;
      for(const t of r.rows.slice(n*3,n*3+3)){
        const a=t.reading;
        const info=[['Wat gaat goed?',a.good],['Wat kan beter?',a.improve],['Praktische betekenis',a.impact],['Ontwikkelrichting',a.direction],['Advies',a.advice]];
        const size=[10.2,10,9.8,9.6,9.4,9.2,9,8.8].find(sz=>info.reduce((sum,[,v])=>sum+lines(v,width-118,sz).length*sz*1.28+4,0)<=142)||8.6;
        box(M,y,width,29,shade(t.mean));box(M,y,4,29,tint(t.mean));
        text((t.i+1)+'   '+a.fullName,M+10,y+19,11.8,bold,ink,298);
        text(percent(t.mean)+'  /  '+lightOf(t.mean)+'  /  '+labelOf(t.mean),M+314,y+19,9.5,bold,ink,197);
        text(count(t)+' beoordeeld   /   '+t.layers.map(l=>l.name+' '+percent(l.mean)).join('   ·   ')+'   /   '+(t.num?fraction(t)+' punten':'Geen score'),M+2,y+44,9,normal,muted);
        let lineY=y+64;
        for(const [label,value] of info)lineY=labelled(label,value,lineY,M+2,width-4,size,114)+4;
        y+=213;
      }
    }

  }else{
    title('Eerdere versie','Uitkomst van de eerdere vragenlijst');
    text([data.organisatie,data.naam,when].filter(Boolean).join(' / '),M,135,10,normal,muted);
    text(data.score+'%   /   '+data.gezondheidsniveau,M,176,17,bold);
    y=para(data.analyse?.samenvatting,M,202,width,11,normal,ink,15)+20;
    for(const t of themes){
      const v=data.themas?.find(row=>row.thema===t.name);
      text(t.title,M,y,11,bold);text(percent(v?.score),R-45,y,11,bold,forest);y+=24;
    }
    para(data.analyse?.vervolgstap,M,y+15,width,10,normal,muted);
  }


  // The detailed appendix groups each answer with its question and source number.
  for(const t of themes){
    const list=(data.antwoorden||[]).filter(q=>q.thema===t.name && q.antwoord && q.antwoord!=='Open');
    if(!list.length)continue;
    function header(){
      newPage('Antwoorden');
      text(t.title,M,106,20,bold);
      if(r)text(percent(r.rows[t.i].mean)+'   /   '+lightOf(r.rows[t.i].mean),R-115,105,10,bold,forest);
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
      if(r)text(layers[Math.floor(((q.nummer-1)%15)/5)].name.slice(0,4)+'.',M,y+28,7.5,normal,muted,28);
      text(q.score??'–',R-23,y+16,10,bold,forest,23);
      let offset=y+16;
      for(const row of qs){text(row,M+31,offset,size,bold,ink,width);offset+=12}
      for(const row of as){text(row,M+31,offset,size,normal,muted,width);offset+=12}
      y+=height;
    }
  }
  return Buffer.from(await pdf.save());
}
