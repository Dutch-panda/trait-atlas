import {reportModel} from '../site/report-model.mjs';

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
    m.traits.map(x=>block(x.name+' · '+num(x.value), x.summary)).join('')+
    '<h2 class="sub">'+(m.balanced?t('Patterns to discuss','الگوهایی برای گفت‌وگو'):t('Distinctive patterns','الگوهای برجسته‌تر'))+'</h2>'+
    '<p>'+t('These two averages sit furthest from the midpoint. Tied averages can make several themes equally relevant.','این دو میانگین بیشترین فاصله را از نقطهٔ میانی دارند. اگر فاصله‌ها برابر باشند، چند موضوع ممکن است به یک اندازه ارزش بررسی داشته باشند.')+'</p>'+
    m.highlights.map(x=>block(x.name,x.detail)).join(''));
  const jobs = page(t('Occupational exploration','بررسی مسیرهای شغلی'),t('Compare these examples with roles the participant already has in mind. Ask about interest, access to training and the tasks that shape a typical day.','این نمونه‌ها را با مشاغلی که خود شرکت‌کننده در نظر دارد مقایسه کنید. دربارهٔ علاقه، دسترسی به آموزش و فعالیت‌های یک روز کاری معمولی بپرسید.'),
    m.clusters.map(c=>block(c.name,'<strong>'+c.jobs.join(' / ')+'</strong><br>'+c.reason+'<br>'+t('Try it','آزمایش پیشنهادی')+' · '+c.experiment+'<br><a href="'+escape(c.link)+'" rel="noreferrer">O*NET OnLine</a>')).join('')+
    '<p class="note">'+t('Trait Atlas assigns one clue for each preference at least half a point from the midpoint in the expected direction and subtracts one for the opposite direction. It uses distance from the midpoint to break ties, then the group order. Stress sensitivity is excluded. These coaching rules have no predictive validation.','اطلس ویژگی‌ها برای هر ترجیح با فاصلهٔ دست‌کم نیم امتیاز از وسط مقیاس در جهت مورد انتظار، یک سرنخ اضافه می‌کند و برای جهت مخالف، یکی کم می‌کند. در تساوی ابتدا فاصله از وسط و سپس ترتیب گروه‌ها ملاک است. حساسیت هیجانی در تطبیق شغلی نقشی ندارد. اعتبار پیش‌بینی این قواعد تأیید نشده است.')+'</p>');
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
  return '<!doctype html><html lang="'+(fa?'fa':'en')+'" dir="'+(fa?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape([title,name,id].join(' - '))+'</title><style>'+
    '@page{size:A4;margin:14mm}*{box-sizing:border-box}body{margin:0;background:#e9ede5;color:#203d32;font:11pt/1.55 Tahoma,Arial,sans-serif}section{max-width:780px;margin:20px auto;padding:30px 42px;background:#fffef8}header{border-block-start:6px solid #234a3d;padding-top:11px;font-weight:bold;color:#385d49}header span{float:inline-end;font-weight:normal}h1{font:600 25pt/1.3 Georgia,Tahoma,serif;margin:18px 0 10px}h2{font-size:12pt;color:#224b3c;margin:0}p{margin:4px 0 12px}article{break-inside:avoid;margin-block:10px}.meta,.note,.write{font-size:10pt;color:#395449}.meta{background:#eef3e9;padding:8px 12px;overflow-wrap:anywhere}.sub,.note{border-top:1px solid #b2c0ae;padding-top:10px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:3px 28px}.grid div{display:flex;justify-content:space-between}.write{border-bottom:1px solid #93a38e;padding:8px 0 30px}a{color:#315845}html[lang=fa]{font-family:Tahoma,sans-serif}html[lang=fa] h1{font-family:Tahoma,sans-serif}@media print{body{background:white;font-size:10.5pt}section{margin:0;padding:0;break-before:page;max-width:none}section:first-child{break-before:auto}h1{font-size:22pt}article{margin-block:8px}}@media(max-width:560px){section{margin:0;padding:22px}.grid{grid-template-columns:1fr}}'+
    '</style></head><body>'+profile+jobs+facets+agenda+'</body></html>';
}
