import {occupationInterests} from './onet-occupation-interests.mjs'
import {validateInterest,interestSummary,interestTypes} from './interests.mjs'
import {score} from './assessment.mjs'
import {careerMatches} from './career-matching.mjs'
import {journeyVersion,scoreJourney} from './archetypes.mjs'

export const recommendationVersion='combined-paths-v2'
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
export function interestCorrelation(scores,occupation){
 if(!occupation)return null
 const keys=['R','I','A','S','E','C']
 const mean=values=>keys.reduce((sum,k)=>sum+values[k],0)/keys.length
 const a=mean(scores),b=mean(occupation)
 let product=0,left=0,right=0
 for(const key of keys){const x=scores[key]-a,y=occupation[key]-b;product+=x*y;left+=x*x;right+=y*y}
 return left&&right?product/Math.sqrt(left*right):null
}
export function combinedPaths(bigFiveSession,journey,lang='en',interests=null){
 const fa=lang==='fa',t=(en,fa)=>lang==='fa'?fa:en
 const scores=score(bigFiveSession.answers),themes=journey?scoreJourney(journey.answers,journey.version):[]
 const rating=journey?.version===journeyVersion
 const interest=interests?validateInterest(interests):null
 const flat=interest?interestSummary(interest).flat:false
 let candidates=careerMatches(scores,lang,8).map(group=>{
  const curriculum=paths[group.key]
  const signals=curriculum.themes.map(id=>themes.find(theme=>theme.id===id)).filter(Boolean)
  const themeScore=rating?signals.reduce((sum,theme)=>sum+theme.score-3,0)/signals.length:0
  return {...group,rank:rating ? 0.8 * group.rank + 0.2 * themeScore : group.rank,bigFiveRank:group.rank,themeScore,signals,curriculum}
 }).sort((a,b)=>b.rank-a.rank)
 if(interest&&!flat){
  candidates=candidates.map(group=>{
   const roles=group.roles.map(role=>{
    const reference=occupationInterests[role.id]
    const strongest=[...interestTypes].sort((a,b)=>reference[b.id]-reference[a.id]).slice(0,2)
    return {...role,interestCorrelation:interestCorrelation(interest.scores,reference),interestReason:t('The official occupational-interest profile emphasizes ','الگوی رسمی علاقهٔ این شغل بیشتر بر ')+strongest.map(type=>fa?type.fa:type.en).join(t(' and ',' و '))+t('. Compare these activities with your six-score result.',' تکیه دارد. این فعالیت‌ها را با نتیجهٔ شش‌امتیازی خودت مقایسه کن.')}
   })
    .sort((a,b)=>(b.interestCorrelation??-2)-(a.interestCorrelation??-2)||b.rank-a.rank)
   return {...group,roles,jobs:roles.map(role=>role.name),link:roles[0].link,interestCorrelation:(roles[0].interestCorrelation+roles[1].interestCorrelation)/2}
  }).sort((a,b)=>b.interestCorrelation-a.interestCorrelation||b.rank-a.rank)
 }
 const boundary=interest&&!flat?candidates[2].interestCorrelation:candidates[2].rank
 const names=candidates.filter(c=>Math.abs((interest&&!flat?c.interestCorrelation:c.rank)-boundary)<1e-9).map(c=>c.name)
 const baseMethod=rating?t('Paths use an authored exploration rule: 80% of the ordering comes from the Big Five task-preference model and 20% from the average of three related archetype preferences. These weights and links have no predictive validation. The order is a starting point for trying activities.',
 'مسیرها با یک قاعدهٔ پیشنهادی مرتب می‌شوند: ۸۰ درصد از مدل ترجیح‌های کاری پنج عامل و ۲۰ درصد از میانگین سه ترجیح کهن‌الگویی مرتبط. اعتبار پیش‌بینی این وزن‌ها و پیوندها بررسی نشده است. این ترتیب نقطهٔ شروعی برای امتحان کردن فعالیت‌هاست.'):
 t('This earlier story result has a different scale. The paths use Big Five ordering, with story themes as discussion prompts. Complete the everyday questionnaire to use both tests in the ordering.',
 'نتیجهٔ داستانی قبلی مقیاس متفاوتی دارد. مسیرها با پنج عامل مرتب می‌شوند و مضمون‌های داستان برای گفت‌وگو هستند. برای مشارکت هر دو آزمون در ترتیب پیشنهادها، پرسش‌نامهٔ روزمره را کامل کن.')
 const method=interest?
  (flat?t('All six imported interest scores are equal. Interest-pattern comparison is undefined, so this list uses the existing Big Five and optional archetype exploration rules. Try several activities before narrowing your options.',
   'هر شش امتیاز علاقه برابرند. مقایسهٔ الگوی علاقه ممکن نیست؛ پس این فهرست از قاعدهٔ قبلی پنج عامل و کهن‌الگوهای اختیاری استفاده می‌کند. پیش از محدود کردن گزینه‌ها چند فعالیت را امتحان کن.'):
   t('The six imported O*NET Mini-IP scores are compared with the six official occupational-interest values for each of the 24 occupations in our catalog, using correlation. Interest similarity orders roles and groups; the existing Big Five and optional archetype rule breaks exact ties. This shortlist is an original app comparison, separate from the official O*NET career explorer. It has no predictive validation.',
    'شش امتیاز واردشدهٔ O*NET Mini-IP با شش مقدار رسمی علاقهٔ شغلی برای هر یک از ۲۴ شغل فهرست برنامه، با روش همبستگی مقایسه می‌شوند. شباهت علاقه ترتیب نقش‌ها و گروه‌ها را تعیین می‌کند؛ قاعدهٔ قبلی پنج عامل و کهن‌الگوهای اختیاری تساوی دقیق را می‌شکند. این فهرست مقایسهٔ ساخته‌شدهٔ برنامه و جدا از بررسی مشاغل رسمی O*NET است. اعتبار پیش‌بینی آن بررسی نشده است.'))+
   t(' Source: O*NET 31.0 Career Interest Types, USDOL/ETA, CC BY 4.0. Numeric subset unchanged; grouping and explanations by Trait Atlas. ',' منبع: دادهٔ انواع علاقهٔ شغلی O*NET 31.0، وزارت کار آمریکا، مجوز CC BY 4.0. زیرمجموعهٔ عددی تغییر نکرده؛ گروه‌بندی و توضیح‌ها از اطلس ویژگی‌هاست. ')+
   'https://www.onetcenter.org/license_db.html https://creativecommons.org/licenses/by/4.0/':
  baseMethod
 return {version:recommendationVersion,method,tie:names.length>1?t('At the third-path boundary, equal exploration scores include '+names.join(', ')+'. Catalog order decides which three are displayed.','در مرز مسیر سوم، این مسیرها امتیاز برابر دارند: '+names.join('، ')+'. ترتیب فهرست مشخص می‌کند کدام سه مورد نمایش داده شوند.'):'',paths:candidates.slice(0,3).map(group=>({
  ...group,
  interestReason:interest?t('Imported interests (0–20): ','علاقه‌های واردشده (۰ تا ۲۰): ')+Object.entries(interest.scores).map(([k,v])=>k+' '+v).join(' · '):'',
  archetypeReason:!journey?'':rating?t('Archetype preferences considered: ','ترجیح‌های کهن‌الگویی بررسی‌شده: ')+group.signals.map(theme=>(fa?theme.fa:theme.en)+' '+theme.score.toLocaleString(fa?'fa-IR':'en',{maximumFractionDigits:2})+'/5').join(' · '):t('The story themes are available in the separate result.','مضمون‌های داستان در نتیجهٔ جداگانه در دسترس‌اند.'),
  subjects:group.curriculum.subjects[fa?1:0],academic:group.curriculum.academic[fa?1:0],vocational:group.curriculum.vocational[fa?1:0],trial:group.curriculum.trial[fa?1:0],
  caution:t('Check your interest by doing the trial. Your current skills, grades, available support, costs and local entry requirements also matter. Ask a teacher, adviser or practitioner to help compare the options.',
   'با انجام فعالیت پیشنهادی علاقه‌ات را بررسی کن. مهارت‌های فعلی، نمره‌ها، حمایت در دسترس، هزینه و شرط ورود محلی هم مهم‌اند. از معلم، مشاور یا فردی در آن حرفه برای مقایسهٔ گزینه‌ها کمک بگیر.')
 })) }
}
