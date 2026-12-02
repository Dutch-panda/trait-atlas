import {score} from './assessment.mjs'
import {careerMatches} from './career-matching.mjs'
import {journeyVersion,scoreJourney} from './archetypes.mjs'

export const recommendationVersion='combined-paths-v1'
// These are transparent discussion rules. The weights and theme-to-task links
// are authored for this site and have no predictive validation.
const paths={
 'Research & analysis':{
  themes:['sage','explorer','magician'],
  subjects:['Mathematics, statistics, computing, and social science research methods.','ریاضی، آمار، رایانه و روش‌های پژوهش علوم اجتماعی.'],
  academic:['Explore data science, computer science, economics or social science degrees. Start by comparing introductory modules and the kind of projects students do.','رشته‌های علوم داده، علوم رایانه، اقتصاد یا علوم اجتماعی را بررسی کن. اول درس‌های مقدماتی و پروژه‌های دانشجویی آن‌ها را مقایسه کن.'],
  vocational:['Explore an introductory spreadsheet, data analysis or research-assistant course. Build a small portfolio before deciding whether a longer program is useful.','یک دورهٔ مقدماتی صفحه‌گسترده، تحلیل داده یا دستیاری پژوهش را بررسی کن. پیش از انتخاب دوره‌ای طولانی‌تر، یک نمونه‌کار کوچک بساز.'],
  trial:['Use a public dataset to answer a question you care about. Make one chart and explain a limitation of the data.','با یک مجموعه‌دادهٔ عمومی به پرسشی که برایت مهم است پاسخ بده. یک نمودار بساز و یکی از محدودیت‌های داده را توضیح بده.']
 },
 'Design & communication':{
  themes:['creator','magician','lover'],
  subjects:['Visual arts, writing, design, media, and computing.','هنرهای تجسمی، نوشتن، طراحی، رسانه و رایانه.'],
  academic:['Compare graphic design, animation, communication design or technical communication programs. Look at student portfolios and introductory assignments.','رشته‌های طراحی گرافیک، پویانمایی، طراحی ارتباطات یا ارتباطات فنی را مقایسه کن. نمونه‌کار دانشجویان و تمرین‌های مقدماتی را ببین.'],
  vocational:['Try a short design, digital illustration, animation or technical-writing course. A portfolio can help you see which daily tasks you want to practise.','یک دورهٔ کوتاه طراحی، تصویرسازی دیجیتال، پویانمایی یا نویسندگی فنی را امتحان کن. ساخت نمونه‌کار کمک می‌کند بفهمی کدام فعالیت را دوست داری تمرین کنی.'],
  trial:['Explain one idea with a poster and a short instruction sheet. Ask someone to use each version and revise the confusing parts.','یک ایده را با پوستر و یک برگهٔ راهنما توضیح بده. از کسی بخواه هر نسخه را استفاده کند و بخش‌های نامفهوم را اصلاح کن.']
 },
 'Learning & guidance':{
  themes:['caregiver','sage','everyperson'],
  subjects:['Languages, communication, psychology, and a subject you enjoy explaining.','زبان، ارتباطات، روان‌شناسی و درسی که از توضیح دادنش لذت می‌بری.'],
  academic:['Compare education, learning design, educational psychology or subject-specific teaching programs. Some roles require further study or a teaching qualification.','رشته‌های آموزش، طراحی یادگیری، روان‌شناسی تربیتی یا دبیری یک درس را مقایسه کن. بعضی نقش‌ها به تحصیل بیشتر یا مدرک تدریس نیاز دارند.'],
  vocational:['Explore an introductory tutoring, learning-support or workshop-facilitation course. Ask about supervised practice and who the course prepares you to support.','دوره‌ای مقدماتی در تدریس خصوصی، پشتیبانی یادگیری یا ادارهٔ کارگاه را بررسی کن. دربارهٔ تمرین با راهنما و گروهی که برای کمک به آن آماده می‌شوی سؤال کن.'],
  trial:['Teach a familiar topic for ten minutes to a willing learner. Ask them to explain it back and note where you changed your explanation.','موضوعی آشنا را ده دقیقه به فردی علاقه‌مند آموزش بده. از او بخواه آن را توضیح دهد و بنویس کجای توضیحت را تغییر دادی.']
 },
 'Operations & coordination':{
  themes:['ruler','hero','everyperson'],
  subjects:['Mathematics, business, economics, communication, and spreadsheets.','ریاضی، کسب‌وکار، اقتصاد، ارتباطات و صفحه‌گسترده.'],
  academic:['Compare business administration, operations, supply-chain management or event-management programs. Look for projects involving schedules and real constraints.','رشته‌های مدیریت کسب‌وکار، عملیات، زنجیرهٔ تأمین یا مدیریت رویداد را مقایسه کن. پروژه‌هایی را ببین که با زمان‌بندی و محدودیت‌های واقعی سروکار دارند.'],
  vocational:['Explore project coordination, logistics or event-support certificates. Check whether a beginner program includes practical planning exercises.','گواهی‌های هماهنگی پروژه، لجستیک یا پشتیبانی رویداد را بررسی کن. ببین دورهٔ مقدماتی تمرین عملی برنامه‌ریزی دارد یا نه.'],
  trial:['Plan a small study-group meeting or community activity. List tasks, supplies and timing, then ask one person what would make the plan easier to follow.','برای جلسهٔ یک گروه مطالعه یا فعالیت محلی کوچک برنامه بریز. کارها، وسایل و زمان را بنویس و از یک نفر بپرس چه چیزی اجرای برنامه را آسان‌تر می‌کند.']
 },
 'Quality & inspection':{
  themes:['sage','hero','rebel'],
  subjects:['Mathematics, science, computing, measurement, and clear documentation.','ریاضی، علوم، رایانه، اندازه‌گیری و نوشتن گزارش روشن.'],
  academic:['Compare software engineering, industrial engineering, quality management or relevant laboratory-science programs. Read the introductory practical assignments.','رشته‌های مهندسی نرم‌افزار، مهندسی صنایع، مدیریت کیفیت یا علوم آزمایشگاهی مرتبط را مقایسه کن. تمرین‌های عملی مقدماتی را بخوان.'],
  vocational:['Explore beginner software-testing, quality-assurance or inspection training. Ask which tools are used and whether the qualification is recognized locally.','آموزش مقدماتی آزمون نرم‌افزار، تضمین کیفیت یا بازرسی را بررسی کن. دربارهٔ ابزارها و اعتبار محلی مدرک سؤال کن.'],
  trial:['Test a familiar app with five ordinary tasks. Record what you expected, what happened and how another person could repeat the test.','یک برنامهٔ آشنا را با پنج کار معمولی امتحان کن. بنویس چه انتظاری داشتی، چه شد و شخص دیگری چطور می‌تواند آزمایش را تکرار کند.']
 },
 'Craft & technical service':{
  themes:['creator','explorer','hero'],
  subjects:['Physics, mathematics, design technology, computing, and practical making.','فیزیک، ریاضی، طراحی و فناوری، رایانه و ساختن وسایل.'],
  academic:['Compare engineering technology, electronics, mechanical engineering or product-design programs. Check how much time is spent on practical projects.','رشته‌های فناوری مهندسی، الکترونیک، مهندسی مکانیک یا طراحی محصول را مقایسه کن. میزان کار عملی و پروژه را بررسی کن.'],
  vocational:['Compare supervised technical-college or apprenticeship routes in electronics, repair or model making. Ask about safety training and entry requirements.','مسیرهای آموزش فنی یا کارآموزی با راهنما در الکترونیک، تعمیر یا مدل‌سازی را مقایسه کن. دربارهٔ آموزش ایمنی و شرط ورود سؤال کن.'],
  trial:['Build a cardboard model or use a free circuit simulator. Compare a first design with one change, then explain what improved.','یک مدل مقوایی بساز یا از شبیه‌ساز رایگان مدار استفاده کن. طرح اول را با یک تغییر مقایسه کن و بگو چه چیزی بهتر شد.']
 },
 'Outreach & partnerships':{
  themes:['lover','everyperson','innocent'],
  subjects:['Languages, social studies, communication, media, and basic statistics.','زبان، مطالعات اجتماعی، ارتباطات، رسانه و آمار مقدماتی.'],
  academic:['Compare communication, public relations, community development or public-health programs. Check which qualifications each occupation requires.','رشته‌های ارتباطات، روابط عمومی، توسعهٔ جامعه یا بهداشت عمومی را مقایسه کن. مدرک لازم برای هر شغل را جداگانه بررسی کن.'],
  vocational:['Explore an introductory communications, community-engagement or event-outreach course. Practice writing clearly for a real audience.','دوره‌ای مقدماتی در ارتباطات، مشارکت اجتماعی یا اطلاع‌رسانی رویداد را بررسی کن. نوشتن روشن برای یک مخاطب واقعی را تمرین کن.'],
  trial:['Write an invitation for a school or community activity. Ask two people what information they would need before joining.','برای یک فعالیت مدرسه یا محله دعوت‌نامه بنویس. از دو نفر بپرس پیش از شرکت چه اطلاعاتی لازم دارند.']
 },
 'Service & support':{
  themes:['caregiver','lover','jester'],
  subjects:['Languages, communication, information organization, and digital skills.','زبان، ارتباطات، سامان‌دهی اطلاعات و مهارت‌های دیجیتال.'],
  academic:['Compare information studies, library studies, business services or hospitality programs. Find out what kind of contact with people each course involves.','رشته‌های علم اطلاعات، کتابداری، خدمات کسب‌وکار یا مهمان‌داری را مقایسه کن. ببین هر دوره چه نوع ارتباطی با افراد دارد.'],
  vocational:['Explore customer-support, library-assistant or office-administration training. Look for practice handling questions and keeping clear records.','آموزش پشتیبانی مشتری، دستیاری کتابخانه یا امور اداری را بررسی کن. تمرین پاسخ‌گویی به پرسش‌ها و ثبت روشن اطلاعات را پیدا کن.'],
  trial:['Help a willing person find a useful resource. Ask which part of your explanation helped, and improve a short guide for the next person.','به فردی علاقه‌مند کمک کن منبعی مفید پیدا کند. بپرس کدام بخش توضیحت کمک کرد و راهنمای کوتاهی برای نفر بعد بهتر بنویس.']
 }
}
export function combinedPaths(bigFiveSession,journey,lang='en'){
 const fa=lang==='fa',t=(en,fa)=>lang==='fa'?fa:en
 const scores=score(bigFiveSession.answers),themes=scoreJourney(journey.answers,journey.version)
 const rating=journey.version===journeyVersion
 const candidates=careerMatches(scores,lang,8).map(group=>{
  const curriculum=paths[group.key]
  const signals=curriculum.themes.map(id=>themes.find(theme=>theme.id===id))
  const themeScore=rating?signals.reduce((sum,theme)=>sum+theme.score-3,0)/signals.length:0
  return {...group,rank:rating ? 0.8 * group.rank + 0.2 * themeScore : group.rank,bigFiveRank:group.rank,themeScore,signals,curriculum}
 }).sort((a,b)=>b.rank-a.rank)
 const names=candidates.filter(c=>Math.abs(c.rank-candidates[2].rank)<1e-9).map(c=>c.name)
 const method=rating?t('Paths use an authored exploration rule: 80% of the ordering comes from the Big Five task-preference model and 20% from the average of three related archetype preferences. These weights and links have no predictive validation. The order is a starting point for trying activities.',
 'مسیرها با یک قاعدهٔ پیشنهادی مرتب می‌شوند: ۸۰ درصد از مدل ترجیح‌های کاری پنج عامل و ۲۰ درصد از میانگین سه ترجیح کهن‌الگویی مرتبط. اعتبار پیش‌بینی این وزن‌ها و پیوندها بررسی نشده است. این ترتیب نقطهٔ شروعی برای امتحان کردن فعالیت‌هاست.'):
 t('This earlier story result has a different scale. The paths use Big Five ordering, with story themes as discussion prompts. Complete the everyday questionnaire to use both tests in the ordering.',
 'نتیجهٔ داستانی قبلی مقیاس متفاوتی دارد. مسیرها با پنج عامل مرتب می‌شوند و مضمون‌های داستان برای گفت‌وگو هستند. برای مشارکت هر دو آزمون در ترتیب پیشنهادها، پرسش‌نامهٔ روزمره را کامل کن.')
 return {version:recommendationVersion,method,tie:names.length>1?t('At the third-path boundary, equal exploration scores include '+names.join(', ')+'. Catalog order decides which three are displayed.','در مرز مسیر سوم، این مسیرها امتیاز برابر دارند: '+names.join('، ')+'. ترتیب فهرست مشخص می‌کند کدام سه مورد نمایش داده شوند.'):'',paths:candidates.slice(0,3).map(group=>({
  ...group,
  archetypeReason:rating?t('Archetype preferences considered: ','ترجیح‌های کهن‌الگویی بررسی‌شده: ')+group.signals.map(theme=>(fa?theme.fa:theme.en)+' '+theme.score.toLocaleString(fa?'fa-IR':'en',{maximumFractionDigits:2})+'/5').join(' · '):t('The story themes are available in the separate result.','مضمون‌های داستان در نتیجهٔ جداگانه در دسترس‌اند.'),
  subjects:group.curriculum.subjects[fa?1:0],academic:group.curriculum.academic[fa?1:0],vocational:group.curriculum.vocational[fa?1:0],trial:group.curriculum.trial[fa?1:0],
  caution:t('Check your interest by doing the trial. Your current skills, grades, available support, costs and local entry requirements also matter. Ask a teacher, adviser or practitioner to help compare the options.',
   'با انجام فعالیت پیشنهادی علاقه‌ات را بررسی کن. مهارت‌های فعلی، نمره‌ها، حمایت در دسترس، هزینه و شرط ورود محلی هم مهم‌اند. از معلم، مشاور یا فردی در آن حرفه برای مقایسهٔ گزینه‌ها کمک بگیر.')
 })) }
}
