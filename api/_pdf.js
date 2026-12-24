import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib';
import {analyse,themes,DEMO,CONTACT,percent,assetIntro,assetUse} from '../model.js';
import {band,scale,lights,lightOf,layers,method,labelOf,points,calculation,coverage,scoreStatus} from '../methodiek.js';

const W=595.28,H=841.89,M=40,R=W-M;
const color=hex=>rgb(...hex.match(/../g).map(s=>parseInt(s,16)/255));
const ink=color('102944'),forest=color('356c2b'),green=color('4f873e'),lime=color('a6d47f');
const muted=color('496576'),line=color('dce5df'),light=color('ecf3e8'),paper=color('f5f7f5'),white=rgb(1,1,1),warning=color('8b570d');
const mark='M21.667 73.809V33.867l28.33-16.188 28.337 16.188V66.13L49.997 82.321 35 73.75V41.604l14.997-8.57L65 41.604v16.788l-15.003 8.571-1.663-.95v-16.67l8.382-4.792-6.719-3.838-8.33 4.763V69.88l8.33 4.762 21.67-12.383V37.737l-21.67-12.379-21.663 12.379v39.88L49.997 90 85 70V30L49.997 10 15 30v40z';

export async function createResultPdf(data){
  const pdf=await PDFDocument.create();
  pdf.setTitle('Bakermat VastgoedKompas | '+(data.voorbeeld?'Voorbeeldrapport':'Gezondheidsrapport'));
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
    title('Gezondheidsscore','Gezondheid van uw vastgoedorganisatie');
    text([data.voorbeeld?'Fictief voorbeeld':'Zelfbeoordeling',data.organisatie,when].filter(Boolean).join('   /   '),M,131,10.5,normal,muted);
    box(M,149,width,110,shade(r.mean));box(M,149,4,110,tint(r.mean));
    text(percent(r.mean),M+17,205,36,bold,ink,117);
    text('GEZONDHEIDSSCORE',M+18,226,8.2,bold,muted);
    dot(M+150,171,r.mean);
    text('Stoplicht '+lightOf(r.mean).toLowerCase()+'   /   '+r.grade.level,M+163,175,13,bold);
    text(r.grade.label,M+145,197,12,bold);
    text(scoreStatus(r)+'   /   '+calculation(r),M+145,222,10.5,bold);
    text(coverage(r)+'   /   '+r.unknown+' onbekend   /   '+r.excluded+' n.v.t.   /   '+r.open+' open',M+145,242,9.1,normal,muted);
    scale.forEach((g,i)=>{
      const x=M+i*104;
      box(x,270,99,i===band(r.mean)?8:4,colors[i]);
      text(lights[i]+'  '+g.range,x,292,8.6,i===band(r.mean)?bold:normal,ink,99);
    });
    text('Wat zegt dit over uw organisatie?',M,325,16,bold);
    y=para(r.meaning,M,347,width,10.7,normal,ink,14.4);
    y=labelled('Wat gaat goed?',r.insight.good,y+8,M,width,10.2,110);
    y=labelled('Waar bijsturen?',r.insight.improve,y+8,M,width,10.2,110);
    const sectionY=Math.max(479,y+15);
    text('Samenhang tussen de drie niveaus',M,sectionY,15,bold);
    r.layers.forEach((l,i)=>{
      const x=M+i*175,top=sectionY+13;
      box(x,top,165,86,paper);box(x,top,165,3,tint(l.mean));
      text(l.name,x+10,top+20,11,bold);
      text(l.field,x+10,top+33,8.7,normal,muted);
      text(percent(l.mean),x+10,top+55,16,bold);
      text(labelOf(l.mean),x+63,top+54,9,normal,ink,101);
      text(count(l)+' vragen   /   '+fraction(l)+' pt',x+10,top+74,8.6,normal,muted,152);
    });
    y=para(r.balance,M,sectionY+120,width,10.2,normal,ink,13.4);
    y=para(r.insight.link,M,y+6,width,10.2,normal,ink,13.4);
    const noteY=Math.max(689,y+8);
    box(M,noteY,width,66,paper);
    text('Reikwijdte van de scan',M+12,noteY+17,10.5,bold,forest);
    para(method.scope,M+12,noteY+34,width-24,9.5,normal,muted,12);
    text('02  Methodiek   /   03  Themaoverzicht   /   04–06  Thema-analyses   /   07  Prioriteiten   /   08  Vervolggesprek',M,779,9,normal,forest);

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
    text('De vijf gezondheidsniveaus',M,526,15,bold);
    scale.forEach((g,i)=>{
      const yy=538+i*23,chosen=i===band(r.mean);
      box(M,yy,width,22,chosen?shades[i]:paper);box(M,yy,4,22,colors[i]);
      text(g.range,M+12,yy+15,9.5,bold);
      text(lights[i],M+78,yy+15,9.5,normal);
      text(g.level,M+157,yy+15,9.5,bold);
      text(g.label,M+270,yy+15,9.5,normal);
      if(chosen)text('Uw score',R-51,yy+15,8.8,bold);
    });
    para(method.meaning,M,672,width,10,normal,ink,13.5);
    text('Toets de antwoorden in de praktijk',M,717,13,bold);
    para(method.evidence,M,737,width,10,normal,muted,13.5);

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
    text('Hoe leest u de analyse per thema?',M,696,14,bold);
    para('Per thema ziet u een sterk antwoord (A of B) en een verbeterpunt. We lichten het laagste antwoord van 60 punten of minder uit. Bij gelijke scores kiezen we de eerste vraag. Als dit ontbreekt, kijken we naar onbekende antwoorden en bewijs. Een actie is een voorstel om met het team te toetsen.',M,716,width,10.2,normal,muted,13.5);
    para('Elke beoordeelde vraag weegt even zwaar. Het totaal is berekend uit de punten, zonder tussentijds af te ronden.',M,767,width,9.1,normal,forest,11);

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

    title('Prioriteiten','Waar begint u met verbeteren?','De laagste themascores met een verbeterpunt komen eerst. Per thema kiezen we één actie. Daarna volgen ontbrekende gegevens en bewijscontroles. De termijnen zijn een voorstel.');
    const urgent=new Intl.ListFormat('nl-NL').format(r.verification.map(q=>'vraag '+q.n));
    box(M,162,width,57,urgent?color('fff2da'):paper);
    text(urgent?'Controleer de onderbouwing direct':'Toets de volgorde met uw team',M+12,182,11,bold,urgent?warning:forest);
    para(urgent?'Vraag de stukken bij '+urgent+' direct op. Wacht bij mogelijke risico’s rond keuringen of verplichtingen niet op de voorgestelde termijn.':'Weeg de gevolgen voor gebruikers, de continuïteit van het werk en de beschikbare capaciteit mee bij het bepalen van de volgorde.',M+12,198,width-24,9.8,normal,ink,12);
    y=237;
    for(const d of r.development){
      box(M,y,width,149,paper);box(M,y,4,149,green);
      text('0'+d.rank+'    '+d.name+'  /  '+d.score,M+14,y+21,12.4,bold,ink,356);
      text(d.when,R-111,y+21,10,bold,forest);
      text(d.owner+'   /   '+d.layer+'   /   '+d.coverage,M+14,y+39,9.5,normal,muted);
      let yy=labelled('Aanleiding',d.why,y+60,M+14,width-28,9.8,83)+5;
      yy=labelled('Actie',d.action,yy,M+14,width-28,9.8,83)+5;
      labelled('Resultaat',d.output,yy,M+14,width-28,9.8,83);
      y+=161;
    }
    if(!r.development.length){
      text('Borgen en toetsen',M,y+19,15,bold);
      y=para(r.advice,M,y+42,width,11,normal,ink,15)+12;
    }
    const follow=[
      ['1. Opdracht','Benoem één eigenaar en spreek samen een gewenste uitkomst en een einddatum af.'],
      ['2. Praktijktoets','Laat een tweede medewerker één dossier controleren. Noteer ontbrekende gegevens en leg de afwijking voor aan de eigenaar.'],
      ['3. Herbeoordeling','Herhaal de relevante vragen met dezelfde afbakening. Noteer wat in de werkwijze is veranderd en of de verbetering aantoonbaar is.']
    ];
    for(const [label,value] of follow.slice(r.development.length)){
      text(label,M,y+15,12,bold,forest);
      y=para(value,M,y+35,width,10.5)+22;
    }
    para('Bespreek de volgorde met beleid, financiën en uitvoering. Leg besluiten vast en herhaal de meting na de afgesproken periode met dezelfde vragen en afbakening.',M,744,width,10,normal,muted,13.5);

    title('Vervolgadvies','Van analyse naar een werkafspraak');
    box(M,131,width,108,light);box(M,131,4,108,forest);
    text('Uw eerste vervolgstap',M+15,155,13,bold,forest);
    para(r.advice,M+15,177,width-30,10.8,normal,ink,14);
    text('Bereid het gesprek voor',M,277,15,bold);
    y=labelled('Neem mee','De score per thema, het actuele onderhoudsplan, de jaarbegroting en één recente opdracht of werkbon.',304);
    y=labelled('Nodig uit','De collega die over het budget beslist, de beheerder die het werk plant en een medewerker die de uitvoering kent.',y+10);
    y=labelled('Leg vast','De eerste actie, de verantwoordelijke, een controleerbaar resultaat en de datum waarop u het effect bespreekt.',y+10);
    text('Bespreek uw uitkomst met Bakermat',M,434,15,bold);
    para('Vraag via het contactformulier een gesprek aan over uw belangrijkste ontwikkelvraag. U kiest zelf welke informatie u deelt. Het rapport wordt niet automatisch meegestuurd.',M,455,width,10.5,normal,muted,14);
    link('Maak een afspraak met Bakermat Vastgoedmanagement',CONTACT,M,491,314);
    text('www.bakermatvm.nl/contact    /    info@bakermatvm.nl    /    06 43 01 33 27',M,540,9.5,normal,forest);
    box(M,566,width,205,ink);
    text('Wat kan AssetFlow voor uw organisatie betekenen?',M+15,593,14,bold,lime);
    y=para(assetIntro,M+15,617,width-30,10.1,normal,white,13);
    para(assetUse,M+15,y+6,width-30,10.1,normal,white,13);
    text('De demo gebruikt fictieve gegevens. Uw eigen scan blijft apart.',M+15,709,9.5,normal,white);
    link('Bekijk de AssetFlow-demo',DEMO,M+15,722,166,lime,ink);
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
