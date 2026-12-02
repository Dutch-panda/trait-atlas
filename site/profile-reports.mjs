import {buildInterestAnalysis} from './interests.mjs';
import {buildArchetypeAnalysis,buildProfileAnalysis} from './profile-analysis.mjs';
import {reportFilename} from './reports.mjs';

// Render shaped text with the browser, and preserve each logical Unicode line in
// the PDF's ActualText. Reuse one canvas while encoding the pages on mobile.
async function renderAnalysis(analysis,identity,kind) {
  const {PDFDocument,PDFName,PDFHexString,PDFOperator,StandardFonts}=await import('./vendor/pdf-lib.mjs');
  const fa=analysis.lang==='fa', side=fa?'right':'left';
  if(fa) await Promise.all([400,700].map(weight=>document.fonts.load(weight+' 16px Vazirmatn','اطلس')));
  const family=fa?'Vazirmatn, Tahoma, sans-serif':'Arial, sans-serif';
  const format=n=>n.toLocaleString(fa?'fa-IR':'en');
  const brand=fa?'اطلس ویژگی‌ها':'Trait Atlas';
  const width=595,height=842,margin=45,right=width-margin,bottom=777,scale=2.4;
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(width*scale);
  canvas.height=Math.ceil(height*scale);
  const ctx=canvas.getContext('2d');
  ctx.scale(scale,scale);
  const styles={
    body:{size:11.5,weight:400,color:'#1d352a',step:fa?18:16},
    note:{size:9.5,weight:400,color:'#47604e',step:15},
    heading:{size:16,weight:700,color:'#244d3e',step:24},
    title:{size:24,weight:700,color:'#244d3e',step:34}
  };
  const font=style=>style.weight+' '+style.size+'px '+family;
  const pages=[];
  let page,y;
  function newPage(){page={lines:[],rules:[]};pages.push(page);y=74;}
  function addLine(value,style,align=side,baseline=y) {
    ctx.font=font(style);
    page.lines.push({value,style,align,baseline,left:align==='left'?margin:right-ctx.measureText(value).width});
  }
  function wrap(value,style) {
    const lines=[],limit=right-margin;
    let row='';
    ctx.font=font(style);
    for (const word of String(value).split(/\s+/u)) {
      if(!word)continue;
      const joined=row?row+' '+word:word;
      if(ctx.measureText(joined).width<=limit) {row=joined;continue;}
      if(row)lines.push(row);
      row='';
      for(const char of word){
        if(row && ctx.measureText(row+char).width>limit){lines.push(row);row='';}
        row+=char;
      }
    }
    if(row)lines.push(row);
    return lines;
  }
  function rows(lines,style) {
    for(const line of lines){
      if(y>bottom)newPage();
      addLine(line,style);y+=style.step;
    }
  }
  function paragraph(text,style=styles.body){
    const lines=wrap(text,style);
    // Avoid carrying the final line of a short paragraph over by itself.
    if(y+Math.min(lines.length-1,1)*style.step>bottom)newPage();
    rows(lines,style);y+=7;
  }
  newPage();
  paragraph(analysis.title,styles.title);
  paragraph((fa?'نام جلسه':'Session name')+' · '+(identity.name||'—'),styles.note);
  paragraph((fa?'شناسهٔ جلسه':'Session ID')+' · '+(identity.id||'—'),styles.note);
  for(const section of analysis.sections) {
    const heading=wrap(section.title,styles.heading);
    if(y+heading.length*styles.heading.step+2*styles.body.step+15>bottom)newPage();
    page.rules.push(y-6); y+=15;
    rows(heading,styles.heading);y+=3;
    for(const entry of section.paragraphs)paragraph(entry);
    y+=3;
  }
  const pdf=await PDFDocument.create();
  pdf.setTitle([analysis.title,identity.name,identity.id].filter(Boolean).join(' · '));
  pdf.setAuthor(brand);pdf.setLanguage(fa?'fa-IR':'en');
  const accessibleFont=await pdf.embedFont(StandardFonts.Helvetica);
  for(const [index,content] of pages.entries()){
    page=content;
    addLine(brand,styles.note,side,35);
    addLine(kind,styles.note,fa?'left':'right',35);
    const pageNumber=fa?'صفحهٔ '+format(index+1)+' از '+format(pages.length):'Page '+format(index+1)+' of '+format(pages.length);
    addLine(pageNumber,styles.note,side,816);
    ctx.fillStyle='#fffef8';ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#244d3e';ctx.fillRect(0,0,width,7);
    ctx.fillStyle='#c4d0bf';
    for(const rule of [...page.rules,795])ctx.fillRect(margin,rule,right-margin,.75);
    for(const line of page.lines){
      ctx.font=font(line.style);ctx.fillStyle=line.style.color;ctx.direction=fa?'rtl':'ltr';ctx.textAlign=line.align;
      ctx.fillText(line.value,line.align==='left'?margin:right,line.baseline);
    }
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(image=>image?resolve(image):reject(Error('PDF image encoding failed.')),'image/png'));
    const image=await pdf.embedPng(await blob.arrayBuffer());
    const sheet=pdf.addPage([width,height]);
    sheet.drawImage(image,{x:0,y:0,width,height});
    for(const line of page.lines){
      const attributes=pdf.context.obj({ActualText:PDFHexString.fromText(line.value)});
      sheet.pushOperators(PDFOperator.of('BDC',[PDFName.of('Span'),attributes]));
      sheet.drawText('x',{font:accessibleFont,size:line.style.size,x:line.left,y:height-line.baseline,opacity:0});
      sheet.pushOperators(PDFOperator.of('EMC'));
    }
  }
  canvas.width=canvas.height=1;
  return pdf.save();
}
async function saveAnalysis(model,identity,kind){
  const label=kind==='interests'?(model.lang==='fa'?'علاقه‌های کاری':'Work interests'):kind==='archetypes'?(model.lang==='fa'?'مضمون‌های کهن‌الگویی':'Archetypal themes'):(model.lang==='fa'?'مرور ترکیبی':'Combined review');
  const bytes=await renderAnalysis(model,identity,label);
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const anchor=document.createElement('a');
  anchor.href=url;anchor.download=reportFilename({...identity,lang:model.lang},kind);
  document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function downloadArchetypeReport(journey,lang='en') {
  return saveAnalysis(buildArchetypeAnalysis(journey,lang),journey,'archetypes');
}
export function downloadProfileReport(bigFiveSession,journey,lang='en',interests=null) {
  const identity={name:[bigFiveSession.name,journey?.name,interests?.name].filter(Boolean).join(' + '),id:[bigFiveSession.id,journey?.id,interests?.id].filter(Boolean).join('_')};
  return saveAnalysis(buildProfileAnalysis(bigFiveSession,journey,lang,interests),identity,'combined');
}

export function downloadInterestReport(result,lang='en'){return saveAnalysis(buildInterestAnalysis(result,lang),result,'interests')}
