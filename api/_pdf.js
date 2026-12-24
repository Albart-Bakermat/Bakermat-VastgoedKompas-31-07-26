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
    text(scoreStatus(r),M+15,234,8.6,bold,muted,126);
    dot(M+154,170,r.mean);
    text(lightOf(r.mean)+'   /   '+r.grade.level+'   /   '+(a.limited?'Beperkt beeld':r.grade.label),M+165,174,10.4,bold,ink,width-171);
    para(a.limited?'De score beschrijft alleen de beoordeelde vragen. U heeft nog te weinig informatie om de hele vastgoedorganisatie te beoordelen.':r.grade.plain,M+149,195,width-163,10.7,normal,ink,13.8);
    text(coverage(r)+'   /   '+r.unknown+' onbekend   /   '+r.excluded+' n.v.t.   /   '+r.open+' open',M+149,239,9.3,normal,muted);
    text('ONS ADVIES',M,282,9.3,bold,forest);
    const reason=[a.why,a.context,a.strength,a.growth].filter(Boolean);
    // Reserve room for the outcome and the scope even for long answers.
    const headSize=lines(a.title,width,19,bold).length>2?16.8:19;
    const bodySize=[11.5,11.2,11,10.8,10.5,10.2,10,9.8].find(sz=>{
      const n=reason.reduce((total,x)=>total+lines(x,width,sz).length,0);
      return 310+lines(a.title,width,headSize,bold).length*23+lines(a.decision,width,sz+0.6).length*16.5+39+n*sz*1.35+8*reason.length<651;
    })||9.6;
    y=para(a.title,M,308,width,headSize,bold,ink,23);
    y=para(a.decision,M,y+4,width,bodySize+.6,normal,ink,16.5);
    text('Waarom hier beginnen?',M,y+18,14.4,bold,forest);
    y+=39;
    for(const value of reason)y=para(value,M,y,width,bodySize,normal,ink,bodySize*1.35)+8;
    const goalY=Math.max(611,Math.min(655,y+8));
    box(M,goalY,width,84,light);box(M,goalY,4,84,green);
    text(a.limited?'Wat heeft u nodig?':'Waaraan merkt u dat het werkt?',M+15,goalY+22,12.7,bold,forest);
    para(a.measure,M+15,goalY+42,width-30,10.9,normal,ink,14);
    para(method.scope,M,756,width,9.5,normal,muted,12);
    text('02   Stappenplan      /      03   Gezondheidsniveaus en vervolgafspraak'+(beknopt?'':'      /      04   Onderbouwing'),M,782,9.1,bold,forest);

    title('02   /   Stappenplan',a.limited?'Stappenplan voor een bruikbare beoordeling':'Uw stappenplan voor gezond vastgoedbeheer');
    para(a.guard,M,130,width,10.7,normal,muted,14);
    const warningText=a.check||'Kies één opdracht tegelijk. Bespreek de mogelijke gevolgen van uitstel voor gebruikers en bepaal samen welk werk voorrang krijgt.';
    const noteHeight=lines(warningText,width-26,10).length*13+22;
    box(M,164,width,noteHeight,a.check?color('fff2da'):light);
    box(M,164,4,noteHeight,a.check?color('d39733'):green);
    para(warningText,M+13,181,width-26,10,normal,a.check?warning:forest,13);
    const rowStart=164+noteHeight+17;
    function stepHeight(s,sz){
      return 55+lines(s.action,width-54,sz).length*sz*1.31+lines(s.output,width-115,sz-.35).length*(sz-.35)*1.3;
    }
    const stepSize=[11.3,11.1,10.9,10.7,10.5,10.3,10.1,9.9,9.7].find(sz=>a.steps.reduce((sum,s)=>sum+stepHeight(s,sz),rowStart)<=682)||9.5;
    const space=(682-rowStart-a.steps.reduce((sum,s)=>sum+stepHeight(s,stepSize),0))/3;
    y=rowStart;
    a.steps.forEach((s,i)=>{
      const x=M+44;
      box(M,y,32,32,ink);
      text('0'+(i+1),M+7,y+21,13.5,bold,white);
      text(s.title,x,y+12,13.1,bold,ink,width-132);
      text(s.when,R-77,y+12,10.2,bold,forest,77);
      text(s.owner,x,y+30,9.8,bold,forest,width-44);
      const after=para(s.action,x,y+49,width-54,stepSize,normal,ink,stepSize*1.31);
      text('Resultaat',x,after+6,stepSize-.35,bold,forest);
      para(s.output,x+61,after+6,width-115,stepSize-.35,normal,muted,(stepSize-.35)*1.3);
      y+=stepHeight(s,stepSize)+space;
      if(i<2)box(M,y-space/2-2,width,1,line);
    });
    box(M,686,width,67,paper);
    text(a.limited?'Na de werksessie':'Na de proef',M+13,706,11.7,bold,forest);
    para(a.follow,M+13,724,width-26,10.4,normal,ink,13.7);
    para('Termijnen, rollen en aantallen zijn een voorstel. Pas ze aan de risico’s en de beschikbare tijd van uw team aan.',M,774,width,9.3,normal,muted,11);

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
    text('Vervolgafspraak met Bakermat Vastgoedmanagement',M,540,15.2,bold);
    y=para(a.issue,M,562,width,12.1,bold,forest,15.5)+5;
    y=labelled('Nodig uit',a.people+'.',y,M,width,10.4,97)+6;
    y=labelled('Neem mee','Uw eindadvies, '+a.bring+'.',y,M,width,10.4,97)+6;
    y=labelled('Doel',a.contactOutcome,y,M,width,10.4,97);
    link('Maak een afspraak met Bakermat Vastgoedmanagement',CONTACT,M,691,320);
    text('www.bakermatvm.nl/contact    /    info@bakermatvm.nl    /    06 43 01 33 27',M,743,10,bold,forest);
    para('Via het contactformulier vraagt u een gesprek aan over de vraag hierboven. U bepaalt zelf welke informatie u deelt. Uw rapport wordt niet automatisch meegestuurd.',M,763,width,9.6,normal,muted,12.5);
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

    title('Themaoverzicht','De negen thema’s in samenhang','De percentages tonen waar de organisatie sterk staat en waar verbetering mogelijk is. Onder elke score staat het aantal beoordeelde vragen. Een streepje betekent dat er geen score is.');
    const columns=[...layers.map(l=>l.name),'Totaal'];
    text('Thema en stoplicht',M,179,10,bold,muted);
    columns.forEach((v,i)=>text(v,M+211+i*77,179,9.5,bold,muted));
    r.rows.forEach((t,i)=>{
      const yy=190+i*48;
      box(M,yy,width,.5,line);
      text((i+1)+'   '+t.title,M,yy+18,10,bold,ink,196);
      dot(M+6,yy+32,t.mean);
      text(lightOf(t.mean)+'  /  '+labelOf(t.mean),M+16,yy+35,9,normal,muted,188);
      [...t.layers,t].forEach((v,j)=>{
        const x=M+207+j*77;
        box(x,yy+5,72,37,shade(v.mean));
        text(percent(v.mean),x+10,yy+21,11,bold);
        text(count(v),x+10,yy+34,8.7,normal,muted);
      });
    });
    box(M,624,width,39,ink);text('Gehele organisatie',M+10,648,11,bold,white);
    [...r.layers,r].forEach((v,j)=>text(percent(v.mean),M+217+j*77,648,11,bold,white));
    text('Hoe sluiten de drie niveaus op elkaar aan?',M,691,13.5,bold);
    y=para(r.balance,M,712,width,10.2,normal,ink,13);
    para(r.insight.link,M,y+5,width,10.2,normal,muted,13);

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
