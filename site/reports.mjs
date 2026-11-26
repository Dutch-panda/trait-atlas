import {reportModel} from './report-model.mjs';
export {reportModel};

export function reportFilename({name, id, lang = 'en'}, kind = 'personal') {
  const safe = value => String(value || '').normalize('NFC')
    .replace(/[<>:"/\\|?*\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, '-').replace(/^[. -]+|[. -]+$/g, '').slice(0, 96);
  return ['Trait-Atlas',kind,safe(name),safe(id),lang === 'fa' ? 'fa' : 'en'].filter(Boolean).join('-')+'.pdf';
}

export const participantCopy = {
  en: {
    brand:'Trait Atlas',report:'Personal field report',profile:'Your Big Five profile',
    intro:'Your answers describe the habits you recognized in yourself on the IPIP-NEO-300. Each score is an average on the original 1 to 5 scale. The middle response is 3.',
    name:'Session name', id:'Session ID',balanced:'Two patterns to discuss',distinct:'Two patterns that stand out',
    balancedNote:'All five averages fall close to the middle. Use these prompts to find examples in your own life.',
    distinctNote:'These two averages sit furthest from 3. A score at either end can be distinctive. A tie can leave several themes equally relevant.',
    jobs:'Work worth exploring',jobIntro:'Each group connects two everyday preferences to tasks you might try. Interests, skills, training, access and experience also shape the options worth pursuing.',
    try:'Try it',example:'Occupation example',method:'Each preference at least half a point from the midpoint adds or removes one clue. Ties use distance from the midpoint, then the order of the example groups. Stress sensitivity is left out of job matching.',
    sources:'Scoring follows the International Personality Item Pool. Occupational descriptions come from O*NET OnLine. The Trait Atlas matching rules have no predictive validation.'
  },
  fa: {
    brand:'اطلس ویژگی‌ها', report:'گزارش شخصی',profile:'پنج ویژگی شخصیتی شما',
    intro:'پاسخ‌هایتان عادت‌هایی را توصیف می‌کنند که هنگام تکمیل پرسش‌نامهٔ ۳۰۰ سؤالی IPIP-NEO در خود شناختید. هر امتیاز میانگینی در مقیاس ۱ تا ۵ است و نقطهٔ میانی آن ۳ است.',
    name:'نام جلسه',id:'شناسهٔ جلسه',balanced:'دو الگو برای گفت‌وگو',distinct:'دو الگوی برجسته‌تر',
    balancedNote:'هر پنج میانگین به وسط مقیاس نزدیک‌اند. از این دو موضوع برای یافتن نمونه‌هایی در زندگی خود کمک بگیرید.',
    distinctNote:'این دو میانگین بیشترین فاصله را از ۳ دارند. امتیازی در هر یک از دو سوی مقیاس می‌تواند برجسته باشد. اگر فاصله‌ها برابر باشند، چند موضوع ممکن است به یک اندازه ارزش بررسی داشته باشند.',
    jobs:'مسیرهای شغلی برای بررسی',jobIntro:'هر گروه دو ترجیح روزمره را به فعالیت‌هایی پیوند می‌دهد که می‌توانید بیازمایید. علایق، مهارت‌ها، آموزش، امکانات و تجربه نیز بر انتخاب شما اثر دارند.',
    try:'آزمایش پیشنهادی',example:'نمونهٔ شغلی',method:'هر ترجیح با فاصلهٔ دست‌کم نیم امتیاز از وسط مقیاس، بسته به جهت آن یک سرنخ اضافه یا کم می‌کند. در تساوی، ابتدا فاصله از وسط و سپس ترتیب گروه‌ها ملاک است. حساسیت هیجانی در پیشنهاد شغل نقشی ندارد.',
    sources:'امتیازدهی بر پایهٔ مجموعهٔ بین‌المللی گویه‌های شخصیت است. شرح مشاغل از O*NET OnLine گرفته شده است. اعتبار پیش‌بینی قواعد تطبیق شغلی اطلس ویژگی‌ها تأیید نشده است.'
  }
};

// The browser shapes mixed-script names and Persian with its native font and
// bidirectional text engines. A Unicode ActualText layer accompanies the image.
export async function createReportPdf(scores, coach = false, identity = {}) {
  if (coach) throw new Error('Please open the coach workspace.');
  const lang = identity.lang === 'fa' ? 'fa' : 'en', fa = lang === 'fa';
  const copy = participantCopy[lang], model = reportModel(scores,lang);
  const {PDFDocument,PDFName,PDFHexString,PDFOperator,StandardFonts} = await import('./vendor/pdf-lib.mjs');
  const pdf = await PDFDocument.create();
  const metadata = [copy.report,identity.name,identity.id].filter(Boolean).join(' · ');
  pdf.setTitle(metadata);
  pdf.setLanguage(fa?'fa-IR':'en');
  pdf.setAuthor(copy.brand);
  const accessibleFont = await pdf.embedFont(StandardFonts.Helvetica);
  const pageWidth = 595, pageHeight = 842, margin = 40, bottom = 789, scale = 2.4;
  const pages = [];
  let canvas, ctx, surface, y;
  const format = (number,digits=0) => number.toLocaleString(fa?'fa-IR':'en',{minimumFractionDigits:digits,maximumFractionDigits:digits});
  const sans = fa?'Tahoma, Arial, sans-serif':'Arial, sans-serif';
  const palette = {ink:'#1d352a',green:'#244d3e',muted:'#42594d',gold:'#996d27',line:'#c4d0bf',paper:'#fffef8'};
  const font = (size,weight=400) => weight+' '+size+'px '+sans;
  function rawLine(value,{size=12,weight=400,color=palette.ink,x=fa?pageWidth-margin:margin,align=fa?'right':'left',dir=fa?'rtl':'ltr'}={}) {
    ctx.font = font(size,weight);
    ctx.fillStyle = color;
    ctx.direction = dir;
    ctx.textAlign = align;
    ctx.fillText(value,x,y);
    surface.text.push({value,x:align==='right' ? x-ctx.measureText(value).width:x,y,size});
  }
  function beginPage() {
    canvas = document.createElement('canvas');
    canvas.width = Math.ceil(pageWidth*scale);
    canvas.height = Math.ceil(pageHeight*scale);
    ctx = canvas.getContext('2d');
    ctx.scale(scale,scale);
    ctx.fillStyle = palette.paper;
    ctx.fillRect(0,0,pageWidth,pageHeight);
    ctx.fillStyle = palette.green;
    ctx.fillRect(0,0,pageWidth,7);
    surface={canvas,text:[]};
    pages.push(surface);
    y=35;
    rawLine(copy.brand,{weight:700,color:palette.green});
    rawLine(copy.report,{size:10,color:palette.muted,x:fa?margin:pageWidth-margin,align:fa?'left':'right'});
    y=65;
  }
  function paragraph(value,{size=12,weight=400,line=17,color=palette.ink,dir=fa?'rtl':'ltr'}={}) {
    // Isolate Latin session codes and URLs from surrounding RTL punctuation.
    ctx.font = font(size,weight);
    const limit=pageWidth-margin*2;
    const lines=[];
    let row='';
    for (const word of value.split(/\s+/)) {
      const next=row?row+' '+word:word;
      if (row && ctx.measureText(next).width>limit){lines.push(row);row='';}
      if (ctx.measureText(word).width > limit) {
        for (const char of Array.from(word)) {
          if (row && ctx.measureText(row+char).width>limit){lines.push(row);row='';}
          row+=char;
        }
      } else {row=row?row+' '+word:word;}
    }
    if(row) lines.push(row);
    for (const entry of lines) {
      if (y>bottom) beginPage();
      rawLine(entry,{size,weight,color,dir});
      y+=line;
    }
  }
  function head(value) {
    if (y+52>bottom) beginPage();
    paragraph(value,{size:14,weight:700,color:palette.green,line:21});
  }
  function note(value) {paragraph(value,{size:10.2,line:15,color:palette.muted});}
  function rule() {
    ctx.fillStyle=palette.line;ctx.fillRect(margin,y-2,pageWidth-margin*2,0.7);y+=15;
  }
  function start(title,intro) {
    beginPage();
    paragraph(title,{size:23,line:30,weight:700,color:palette.green});
    if(identity.name) note(copy.name+' · '+identity.name);
    if(identity.id) note(copy.id+' · '+String(identity.id));
    y+=3; paragraph(intro); y+=7; rule();
  }
  start(copy.profile,copy.intro);
  for (const trait of model.traits) {
    head(trait.name+'   '+format(trait.value,2)+(fa?' از ۵':' / 5'));
    paragraph(trait.summary); y+=6;
  }
  rule(); head(model.balanced?copy.balanced:copy.distinct);
  note(model.balanced?copy.balancedNote:copy.distinctNote); y+=5;
  for (const trait of model.highlights) {head(trait.name); paragraph(trait.detail); y+=5;}
  start(copy.jobs,copy.jobIntro);
  for (const cluster of model.clusters) {
    head(cluster.name);
    paragraph(cluster.jobs.join(fa?'، ':'  /  '),{size:11,weight:700,line:16,color:palette.muted});
    paragraph(cluster.reason);
    paragraph(copy.try+' · '+cluster.experiment);
    note(copy.example+' · '+cluster.link);
    y+=5; rule();
  }
  note(copy.method);y+=2;note(copy.sources);
  note('ipip.ori.org/newNEOFacetsKey.htm');
  for (const [index,current] of pages.entries()) {
    surface=current;canvas=current.canvas;ctx=canvas.getContext('2d'); y=817;
    rawLine('IPIP-NEO-300',{size:9,color:palette.muted,dir:'ltr'});
    rawLine(fa ? 'صفحهٔ '+format(index+1)+' از '+format(pages.length) : format(index+1)+' / '+format(pages.length),{size:9,color:palette.muted,x:fa?margin:pageWidth-margin,align:fa?'left':'right'});
    const png = await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob ? resolve(blob):reject(new Error('Unable to encode the PDF page.')),'image/png'));
    const picture=await pdf.embedPng(await png.arrayBuffer());
    const page=pdf.addPage([pageWidth,pageHeight]);
    page.drawImage(picture,{x:0,y:0,width:pageWidth,height:pageHeight});
    for (const row of current.text) {
      const props=pdf.context.obj({ActualText:PDFHexString.fromText(row.value)});
      page.pushOperators(PDFOperator.of('BDC',[PDFName.of('Span'),props]));
      page.drawText('x',{font:accessibleFont,size:row.size,opacity:0,x:row.x,y:pageHeight-row.y});
      page.pushOperators(PDFOperator.of('EMC'));
    }
    canvas.width=canvas.height=1;
  }
  return pdf.save();
}

export async function downloadReport(scores,coach=false,identity={}) {
  const bytes=await createReportPdf(scores,coach,identity);
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=reportFilename(identity);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
