import {reportModel} from './report-model.mjs';
import {buildInsights, matchingMethod} from './report-insights.mjs';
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
    jobs:'Work worth exploring',jobIntro:'Three examples in this group show different working days. Look at the task, the reason it appears here and the conditions that matter to you.',
    try:'Try it',example:'Occupation example',
    sources:'Scoring follows the International Personality Item Pool. Occupational descriptions come from O*NET OnLine. The Trait Atlas matching rules have no predictive validation.'
  },
  fa: {
    brand:'اطلس ویژگی‌ها', report:'گزارش شخصی',profile:'پنج ویژگی شخصیتی شما',
    intro:'پاسخ‌هایتان عادت‌هایی را توصیف می‌کنند که هنگام تکمیل پرسش‌نامهٔ ۳۰۰ سؤالی IPIP-NEO در خود شناختید. هر امتیاز میانگینی در مقیاس ۱ تا ۵ است و نقطهٔ میانی آن ۳ است.',
    name:'نام جلسه',id:'شناسهٔ جلسه',balanced:'دو الگو برای گفت‌وگو',distinct:'دو الگوی برجسته‌تر',
    balancedNote:'هر پنج میانگین به وسط مقیاس نزدیک‌اند. از این دو موضوع برای یافتن نمونه‌هایی در زندگی خود کمک بگیرید.',
    distinctNote:'این دو میانگین بیشترین فاصله را از ۳ دارند. امتیازی در هر یک از دو سوی مقیاس می‌تواند برجسته باشد. اگر فاصله‌ها برابر باشند، چند موضوع ممکن است به یک اندازه ارزش بررسی داشته باشند.',
    jobs:'مسیرهای شغلی برای بررسی',jobIntro:'سه نمونهٔ این گروه روزهای کاری متفاوتی را نشان می‌دهند. به فعالیت، دلیل پیشنهاد و شرایطی که برایتان مهم است توجه کنید.',
    try:'آزمایش پیشنهادی',example:'نمونهٔ شغلی',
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
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(pageWidth*scale);
  canvas.height = Math.ceil(pageHeight*scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale,scale);
  let surface, y;
  const format = (number,digits=0) => number.toLocaleString(fa?'fa-IR':'en',{minimumFractionDigits:digits,maximumFractionDigits:digits});
  if (fa) await Promise.all([400,700].map(weight=>document.fonts.load(weight+' 16px Vazirmatn','اطلس')));
  const sans = fa?'Vazirmatn, Tahoma, Arial, sans-serif':'Arial, sans-serif';
  const palette = {ink:'#1d352a',green:'#244d3e',muted:'#42594d',gold:'#996d27',line:'#c4d0bf',paper:'#fffef8'};
  const font = (size,weight=400) => weight+' '+size+'px '+sans;
  function rawLine(value,{size=12,weight=400,color=palette.ink,x=fa?pageWidth-margin:margin,align=fa?'right':'left',dir=fa?'rtl':'ltr'}={}) {
    ctx.font = font(size,weight);
    surface.text.push({value,edge:x,align,dir,color,weight,x:align==='right' ? x-ctx.measureText(value).width:x,y,size});
  }
  function beginPage() {
    surface={text:[],rules:[]};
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
    surface.rules.push(y-2);y+=15;
  }
  function start(title,intro) {
    beginPage();
    paragraph(title,{size:23,line:30,weight:700,color:palette.green});
    if(identity.name) note(copy.name+' · '+identity.name);
    if(identity.id) note(copy.id+' · '+String(identity.id));
    y+=3; paragraph(intro); y+=7; rule();
  }
  const t=(english,persian)=>fa?persian:english;
  const insights=buildInsights(model,lang);
  const focus=model.highlights.map(trait=>insights.find(x=>x.key===trait.key));
  const [first,second]=model.clusters;
  start(copy.profile,copy.intro);
  for (const trait of model.traits) {
    head(trait.name+'   '+format(trait.value,2)+(fa?' از ۵':' / 5'));
    paragraph(trait.summary+' '+trait.detail); y+=9;
  }
  note(t('Think of a recent class, project or job. Which description would someone who worked with you recognize? Write down one time the description did not fit.',
    'به یک کلاس، پروژه یا شغل اخیر فکر کنید. به نظر کسی که با شما کار کرده کدام توصیف آشناست؟ یک موقعیت را یادداشت کنید که در آن توصیف صدق نکرد.'));

  start(model.balanced?copy.balanced:copy.distinct,model.balanced?copy.balancedNote:copy.distinctNote);
  for (const item of focus) {
    head(item.name);
    for (const f of item.facets) {paragraph(f.label,{size:11,weight:700,line:16,color:palette.muted});paragraph(f.interpretation);}
    y+=4; paragraph(copy.try+' · '+item.test); y+=5;
    note(t('Evidence to keep','شاهدی برای ثبت')+' · '+item.evidence); y+=8; rule();
  }
  note(t('Two habits within one broad trait can point in different directions. Choose an example where you used both. What changed when you moved from working alone to working with someone else?',
    'دو عادت در یک ویژگی کلی ممکن است جهت‌های متفاوتی داشته باشند. مثالی را به یاد آورید که در آن هر دو عادت را به‌کار بردید. وقتی از کار فردی به کار دونفره رفتید چه چیزی تغییر کرد؟'));

  for (const cluster of model.clusters) {
    start(cluster.name,copy.jobIntro);
    for (const role of cluster.roles) {
      head(role.name); paragraph(role.task); y+=3; paragraph(role.reason);
      note('O*NET OnLine · '+role.link); y+=8;rule();
    }
    head(copy.try);paragraph(cluster.experiment);
    y+=5;note(t('Before ruling a role in or out, ask someone who knows the work which task takes up the most time, what beginners practice and how much choice a newcomer has.',
      'پیش از انتخاب یا کنار گذاشتن یک شغل، از فردی آشنا با آن بپرسید کدام کار بیشترین زمان را می‌گیرد، تازه‌کاران چه تمرینی می‌کنند و چقدر حق انتخاب دارند.'));
  }

  start(t('Your two-week exploration plan','برنامهٔ اکتشاف دوهفته‌ای شما'),t('Use two short trials to compare what you enjoy doing, what you can learn and the conditions that help you do it.',
    'با دو آزمایش کوتاه مقایسه کنید از چه کاری لذت می‌برید، چه چیزی را می‌توانید یاد بگیرید و در چه شرایطی بهتر پیش می‌روید.'));
  head(t('Day 1 · Pick two roles','روز ۱ · دو شغل انتخاب کنید'));
  paragraph(t('Start with '+first.roles[0].name+' and '+second.roles[0].name+'. For each, write one task you want to try and one question about the training, tools or support it requires.',
    'با «'+first.roles[0].name+'» و «'+second.roles[0].name+'» شروع کنید. برای هرکدام یک فعالیت برای امتحان کردن و یک سؤال دربارهٔ آموزش، ابزار یا حمایت لازم بنویسید.'));
  y+=6;head(t('Days 2–6 · Make a small work sample','روزهای ۲ تا ۶ · یک نمونه‌کار کوچک بسازید'));
  paragraph(first.experiment);note(focus[0].evidence);
  y+=6;head(t('Days 7–11 · Try the comparison','روزهای ۷ تا ۱۱ · فعالیت دوم را بیازمایید'));
  paragraph(second.experiment);
  note(t('Give both trials a similar amount of time. After each, record interest, energy and the wish to repeat it from 1 to 5, plus one example that explains your ratings.',
    'برای هر دو آزمایش زمانی تقریباً برابر بگذارید. پس از هرکدام علاقه، انرژی و تمایل به تکرار را از ۱ تا ۵ ثبت کنید و برای امتیازها یک مثال بنویسید.'));
  y+=6;head(t('Days 12–14 · Choose the next step','روزهای ۱۲ تا ۱۴ · گام بعدی را انتخاب کنید'));
  paragraph(t('Compare the work samples. Which part held your attention when it became difficult? Ask a teacher, coach or colleague to comment on one sample. Keep, adapt or replace the role you want to explore and set a date to review it.',
    'دو نمونه‌کار را مقایسه کنید. کدام بخش حتی وقتی سخت شد توجهتان را نگه داشت؟ نظر یک معلم، مربی یا همکار را دربارهٔ یک نمونه بخواهید. مسیر مورد بررسی را ادامه دهید، تغییر دهید یا جایگزین کنید و تاریخی برای مرور بگذارید.'));
  y+=9;rule();note(matchingMethod[lang]);note(copy.sources);note('ipip.ori.org/newNEOFacetsKey.htm');
  for (const [index,current] of pages.entries()) {
    surface=current; y=817;
    rawLine('IPIP-NEO-300',{size:9,color:palette.muted,dir:'ltr'});
    rawLine(fa ? 'صفحهٔ '+format(index+1)+' از '+format(pages.length) : format(index+1)+' / '+format(pages.length),{size:9,color:palette.muted,x:fa?margin:pageWidth-margin,align:fa?'left':'right'});
    ctx.fillStyle=palette.paper;ctx.fillRect(0,0,pageWidth,pageHeight);
    ctx.fillStyle=palette.green;ctx.fillRect(0,0,pageWidth,7);
    ctx.fillStyle=palette.line;
    for(const position of current.rules) ctx.fillRect(margin,position,pageWidth-margin*2,0.7);
    for(const row of current.text) {
      ctx.fillStyle=row.color;ctx.font=font(row.size,row.weight);ctx.direction=row.dir;ctx.textAlign=row.align;
      ctx.fillText(row.value,row.edge,row.y);
    }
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
  }
  canvas.width=canvas.height=1;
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
