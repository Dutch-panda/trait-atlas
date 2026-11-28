import {reportModel} from '../site/report-model.mjs';
import {buildInsights,matchingMethod} from '../site/report-insights.mjs';

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

const prompts = {
  Openness:['When did an unfamiliar method last help you? When did a familiar method work better?', 'آخرین بار چه زمانی روشی ناآشنا به شما کمک کرد؟ چه زمانی روش آشنا بهتر جواب داد؟'],
  Conscientiousness:['Show me how you managed a deadline. What happened when the plan changed?', 'مثالی از مدیریت یک موعد تحویل بزنید. وقتی برنامه تغییر کرد چه اتفاقی افتاد؟'],
  Extraversion:['Compare a group task with a solo task. When was your contribution easiest to make?', 'یک کار گروهی را با کاری فردی مقایسه کنید. در کدام موقعیت راحت‌تر توانستید سهم خود را ایفا کنید؟'],
  Agreeableness:['Tell me about a disagreement you handled. What did you want the other person to understand?', 'از اختلاف نظری بگویید که آن را مدیریت کردید. می‌خواستید طرف مقابل چه چیزی را متوجه شود؟'],
  Neuroticism:['What tells you a task is becoming stressful? What change in the setting helps?', 'از کجا متوجه می‌شوید کاری دارد فشارزا می‌شود؟ چه تغییری در محیط به شما کمک می‌کند؟']
};

export function createCoachReportHtml(scores, {name, id, lang = 'en'}) {
  const fa = lang === 'fa', t = (en, persian) => fa ? persian : en;
  const num = n => n.toLocaleString(fa ? 'fa-IR' : 'en', {minimumFractionDigits:2, maximumFractionDigits:2});
  const m = reportModel(scores, lang);
  const insights = buildInsights(m,lang);
  const focus = m.highlights.map(trait=>insights.find(item=>item.key===trait.key));
  const title = t('Coach session guide','راهنمای جلسهٔ مربی');
  const person = '<bdi>'+escape(name)+'</bdi>', session = '<bdi dir="ltr">'+escape(id)+'</bdi>';
  const page = (heading, intro, content) => '<section><header>'+t('Trait Atlas','اطلس ویژگی‌ها')+' <span>'+title+'</span></header><h1>'+heading+'</h1><div class="meta">'+t('Session name','نام جلسه')+' · '+person+'<br>'+t('Session ID','شناسهٔ جلسه')+' · '+session+'</div><p>'+intro+'</p>'+content+'</section>';
  const block = (h, text) => '<article><h2>'+h+'</h2><p>'+text+'</p></article>';
  const range = m.traits.map(trait => {
    const sorted = m.facets.filter(f => f.domain === trait.key).sort((a,b) => b.value - a.value);
    return {trait, high:sorted[0], low:sorted.at(-1), difference:sorted[0].value-sorted.at(-1).value};
  }).sort((a,b)=>b.difference-a.difference)[0];
  const contrast = range.difference >= 0.5
    ? t('Look inside '+range.trait.name+'. Ask for an example of '+range.high.name+' ('+num(range.high.value)+') and '+range.low.name+' ('+num(range.low.value)+') from the same week.',
        'در زمینهٔ '+range.trait.name+'، از شرکت‌کننده بخواهید از یک هفتهٔ مشخص برای '+range.high.name+' ('+num(range.high.value)+') و '+range.low.name+' ('+num(range.low.value)+') مثالی بزند.')
    : t('The facets within each domain sit close together. Ask the participant to choose a surprising facet label and explore a real example.',
        'میانگین زیرمقیاس‌های هر ویژگی به هم نزدیک است. از شرکت‌کننده بخواهید یکی از عنوان‌های غیرمنتظره را انتخاب کند و مثالی واقعی برای آن بزند.');
  const profile = page(t('Your Big Five profile','پنج ویژگی شخصیتی شما'),t('The IPIP-NEO-300 scores are averages from 1 to 5, with a midpoint of 3. Read each score alongside the participant\'s own examples.','امتیازهای پرسش‌نامهٔ ۳۰۰ سؤالی IPIP-NEO میانگین‌هایی از ۱ تا ۵ با نقطهٔ میانی ۳ هستند. هر امتیاز را همراه با نمونه‌هایی از زندگی شرکت‌کننده بررسی کنید.'),
    m.traits.map(x=>block(x.name+' · '+num(x.value), x.summary+' '+x.detail)).join('')+
    '<p class="note">'+t('Ask which of these descriptions a classmate, teacher or colleague would recognize. Write down a counterexample and identify the setting that made it possible.','بپرسید یک هم‌کلاسی، معلم یا همکار کدام توصیف را آشنا می‌داند. یک نمونهٔ متفاوت و شرایطی را که آن را ممکن کرد ثبت کنید.')+'</p>');
  const patterns=page(m.balanced?t('Two patterns to investigate','دو الگو برای بررسی'):t('Two distinctive patterns','دو الگوی برجسته‌تر'),
    t('These two broad scores sit furthest from the scale midpoint. A tie leaves other themes equally relevant. Use the paired facets to ask about concrete behavior in the same situation.',
      'این دو میانگین بیشترین فاصله را از نقطهٔ میانی دارند. در تساوی، موضوع‌های دیگر نیز به همان اندازه ارزش بررسی دارند. با مقایسهٔ دو زیرمقیاس دربارهٔ رفتار مشخص در یک موقعیت واحد بپرسید.'),
    focus.map(item=>block(item.name,item.facets.map(f=>'<strong>'+f.label+'</strong> · '+f.interpretation).join('<br>')+
      '<br>'+t('Session question','پرسش جلسه')+' · '+prompts[item.key][fa?1:0]+'<br>'+t('Observe it','تمرین مشاهده')+' · '+item.test+'<br>'+t('Evidence to keep','شاهدی برای ثبت')+' · '+item.evidence)).join('')+
    block(t('Test a different account','یک توضیح دیگر را بیازمایید'),contrast+' '+t('Ask what was under the person’s control, what the setting required and what someone watching would have seen. Compare the answer with a different class, team or role.',
      'بپرسید چه چیزی در اختیار خود فرد بود، محیط چه چیزی می‌طلبید و ناظر بیرونی چه می‌دید. پاسخ را با تجربهٔ یک کلاس، تیم یا نقش دیگر مقایسه کنید.')));
  const jobs=m.clusters.map(c=>page(c.name,t('Compare three actual roles within this group. Ask which task the participant would choose to try first and why.',
    'سه شغل مشخص در این گروه را مقایسه کنید. بپرسید شرکت‌کننده ترجیح می‌دهد اول کدام فعالیت را امتحان کند و چرا.'),
    c.roles.map(role=>block(role.name,role.task+'<br>'+role.reason+'<br><a href="'+escape(role.link)+'" rel="noreferrer">O*NET OnLine · '+escape(role.link)+'</a>')).join('')+
    block(t('Small work sample','نمونه‌کار کوچک'),c.experiment)+
    block(t('Evidence that could change the choice','شواهدی که می‌تواند انتخاب را عوض کند'),t('Ask how the participant feels about the routine parts of the first two roles. Record a skill they could learn, a working condition they need and a reason their own preference might differ from the ordering.',
      'بپرسید شرکت‌کننده دربارهٔ بخش‌های تکراری دو شغل اول چه حسی دارد. یک مهارت قابل یادگیری، یک شرط محیط کار و یک دلیل که ممکن است ترتیب دلخواه او را تغییر دهد ثبت کنید.')))).join('');
  const facets = page(t('Facets in context','زیرمقیاس‌ها در بافت زندگی'),t('Each facet averages ten answers. Before interpreting a difference, ask for a situation where the pattern fits and one where it does not.','هر زیرمقیاس میانگین ده پاسخ است. پیش از تفسیر تفاوت‌ها دربارهٔ موقعیتی که الگو در آن صدق می‌کند و موقعیتی که متفاوت است بپرسید.'),
    m.traits.map(trait=>'<article><h2>'+trait.name+' · '+num(trait.value)+'</h2><div class="grid">'+m.facets.filter(f=>f.domain===trait.key).map(f=>'<div>'+f.name+' <b>'+num(f.value)+'</b></div>').join('')+'</div></article>').join('')+
    '<p class="note">'+t('The inventory labels describe self-reports. Facet scores cannot establish a diagnosis, an IQ score or a political identity.','این عنوان‌ها پاسخ‌های خود فرد را توصیف می‌کنند. از امتیاز زیرمقیاس‌ها نمی‌توان تشخیص بالینی، ضریب هوشی یا هویت سیاسی فرد را تعیین کرد.')+'</p>');
  const agenda = page(t('A 45-minute conversation','گفت‌وگویی ۴۵ دقیقه‌ای'),t('Ask what the participant hopes to leave with. They can skip any topic, question a score or choose a career outside the suggested groups.','بپرسید شرکت‌کننده دوست دارد با چه دستاوردی از جلسه بیرون برود. می‌تواند از هر موضوعی بگذرد، امتیازی را زیر سؤال ببرد یا شغلی بیرون از گروه‌های پیشنهادی انتخاب کند.'),
    block(t('0-5 min · Set a direction','دقیقهٔ ۰ تا ۵ · تعیین جهت'),t('What decision would you like this conversation to help with? Choose one setting to keep in view: study, a job search or a current role.','دوست دارید این گفت‌وگو به کدام تصمیم کمک کند؟ یک موقعیت مشخص انتخاب کنید؛ تحصیل، جست‌وجوی کار یا نقش شغلی کنونی.'))+
    block(t('5-18 min · Test the profile','دقیقهٔ ۵ تا ۱۸ · بررسی الگوها'),m.highlights.map(x=>x.name+' · '+prompts[x.key][fa?1:0]).join('<br>')+'<br>'+contrast)+
    block(t('18-30 min · Compare work settings','دقیقهٔ ۱۸ تا ۳۰ · مقایسهٔ محیط‌های کاری'),t('Start with '+m.clusters[0].name+' and a role they already have in mind. Which task appeals, which is tiring and what would they need to learn? Add a role the matching rules missed.','با گروه «'+m.clusters[0].name+'» و شغلی که خود فرد در نظر دارد شروع کنید. کدام کار روزمره جذاب است، کدام خسته‌کننده است و چه چیزی باید بیاموزد؟ شغلی را که در پیشنهادها نیامده اضافه کنید.'))+
    block(t('30-40 min · Plan one experiment','دقیقهٔ ۳۰ تا ۴۰ · طراحی یک آزمایش'),m.clusters[0].experiment+' '+t('Agree on an accessible version, a date and one sign that it is worth trying again.','دربارهٔ نسخه‌ای در دسترس، تاریخ انجام و نشانه‌ای برای ارزش تکرار آن توافق کنید.'))+
    block(t('40-45 min · Record what changed','دقیقهٔ ۴۰ تا ۴۵ · ثبت آموخته‌ها'),t('Invite the participant to name one insight in their own words. Record a next action and the evidence that might change their mind.','از شرکت‌کننده بخواهید یک برداشت را با زبان خودش بیان کند. یک گام بعدی و شواهدی را که ممکن است نظرش را تغییر دهند ثبت کنید.'))+
    '<p class="write">'+t('Chosen experiment and review date','آزمایش انتخاب‌شده و تاریخ مرور')+'</p>');
  const [first,second]=m.clusters;
  const followup=page(t('Two-week development agreement','توافق رشد دوهفته‌ای'),
    t('Choose two activities the participant can actually access. Use comparable amounts of time and agree on a short debrief. A school project, a simulation or a small practice task is sufficient.',
      'دو فعالیت انتخاب کنید که واقعاً برای شرکت‌کننده در دسترس باشند. زمان تقریباً برابری اختصاص دهید و برای مرور کوتاهی توافق کنید. یک پروژهٔ درسی، شبیه‌سازی یا تمرین کوچک کافی است.'),
    block(t('Day 1 · Make the prediction specific','روز ۱ · انتظار را مشخص کنید'),t('Compare '+first.roles[0].name+' with '+second.roles[0].name+'. Ask the participant to predict which task they would repeat, explain why, and pick one piece of evidence that could change their prediction.',
      '«'+first.roles[0].name+'» را با «'+second.roles[0].name+'» مقایسه کنید. بپرسید شرکت‌کننده انتظار دارد مایل به تکرار کدام کار باشد، چرا و چه شاهدی ممکن است نظرش را عوض کند.'))+
    block(t('Days 2–6 · First trial','روزهای ۲ تا ۶ · آزمایش اول'),first.experiment+' '+focus[0].evidence)+
    block(t('Days 7–11 · Second trial','روزهای ۷ تا ۱۱ · آزمایش دوم'),second.experiment+' '+t('Use the same record for both trials: interest, energy and willingness to repeat from 1 to 5, and one concrete event behind each rating.',
      'برای هر دو آزمایش از یک روش ثبت استفاده کنید؛ علاقه، انرژی و آمادگی برای تکرار را از ۱ تا ۵ بنویسید و برای هر امتیاز یک رخداد مشخص بیاورید.'))+
    block(t('Days 12–14 · Review and revise','روزهای ۱۲ تا ۱۴ · مرور و بازبینی'),t('Review both work samples. Which condition helped the participant do their best work? Which part of a role felt less attractive than expected? Agree on one skill to practice, one person to ask for feedback and a review date.',
      'هر دو نمونه‌کار را مرور کنید. کدام شرایط به فرد کمک کرد بهتر کار کند؟ کدام بخش شغل کم‌جاذبه‌تر از انتظار بود؟ دربارهٔ یک مهارت برای تمرین، یک نفر برای بازخورد و یک تاریخ مرور توافق کنید.'))+
    '<p class="note">'+matchingMethod[fa?'fa':'en']+'</p>');
  return '<!doctype html><html lang="'+(fa?'fa':'en')+'" dir="'+(fa?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape([title,name,id].join(' - '))+'</title><style>'+
    '@font-face{font-family:Vazirmatn;src:url(https://dutch-panda.github.io/trait-atlas/fonts/Vazirmatn.ttf) format("truetype");font-style:normal;font-weight:100 900;font-display:swap}@page{size:A4;margin:14mm}*{box-sizing:border-box}body{margin:0;background:#e9ede5;color:#203d32;font:11pt/1.55 Tahoma,Arial,sans-serif}section{max-width:780px;margin:20px auto;padding:30px 42px;background:#fffef8}header{border-block-start:6px solid #234a3d;padding-top:11px;font-weight:bold;color:#385d49}header span{float:inline-end;font-weight:normal}h1{font:600 25pt/1.3 Georgia,Tahoma,serif;margin:18px 0 10px}h2{font-size:12pt;color:#224b3c;margin:0}p{margin:4px 0 12px}article{break-inside:avoid;margin-block:10px}.meta,.note,.write{font-size:10pt;color:#395449}.meta{background:#eef3e9;padding:8px 12px;overflow-wrap:anywhere}.sub,.note{border-top:1px solid #b2c0ae;padding-top:10px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:3px 28px}.grid div{display:flex;justify-content:space-between}.write{border-bottom:1px solid #93a38e;padding:8px 0 30px}a{color:#315845}html[lang=fa] body,html[lang=fa] h1{font-family:Vazirmatn,Tahoma,sans-serif}@media print{body{background:white;font-size:10.5pt}section{margin:0;padding:0;break-before:page;max-width:none}section:first-child{break-before:auto}h1{font-size:22pt}article{margin-block:8px}}@media(max-width:560px){section{margin:0;padding:22px}.grid{grid-template-columns:1fr}}'+
    '</style></head><body>'+profile+patterns+jobs+facets+agenda+followup+'</body></html>';
}
