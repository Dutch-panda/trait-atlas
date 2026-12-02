import {nativeInterestVersion,scoreInterestAnswers,interestQuestions} from './interest-questions.mjs'
export const interestVersion='onet-mini-ip-30-manual-v1'
export const officialProfiler='https://onetinterestprofiler.org/'
export const interestManual='https://www.onetcenter.org/reports/IP_Manual.html'
export const interestTypes=[
 ['R','Realistic','عملی','Building, fixing, working with tools or outdoors.','ساختن، تعمیر، کار با ابزار یا فعالیت در فضای باز.'],
 ['I','Investigative','پژوهشی','Investigating questions, analysing information and understanding things.','بررسی پرسش‌ها، تحلیل اطلاعات و فهمیدن پدیده‌ها.'],
 ['A','Artistic','هنری','Creating, designing, writing or expressing ideas.','ساخت آثار، طراحی، نوشتن یا بیان ایده‌ها.'],
 ['S','Social','اجتماعی','Teaching, helping and supporting people.','آموزش، کمک و حمایت از دیگران.'],
 ['E','Enterprising','پیش‌برنده','Leading, persuading, organising projects or business activities.','هدایت، متقاعد کردن، سامان دادن پروژه یا فعالیت کسب‌وکار.'],
 ['C','Conventional','ساختاریافته','Organising records, details, numbers and procedures.','سامان‌دهی اسناد، جزئیات، عددها و روش‌های کار.']
].map(([id,en,fa,description,descriptionFa])=>({id,en,fa,description,descriptionFa}))
export function validateInterest(value){
 if(!value||![interestVersion,nativeInterestVersion].includes(value.version)||typeof value.name!=='string'||!value.name.trim()||value.name.length>120||/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(value.name)||typeof value.id!=='string'||!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value.id))throw new Error('Check the named interest result.')
 if(!['en','es'].includes(value.language))throw new Error('Select the official assessment language.')
 if(!value.scores||interestTypes.some(({id})=>!Number.isInteger(value.scores[id])||value.scores[id]<0||value.scores[id]>20))throw new Error('Enter all six Mini-IP scores, from 0 to 20.')
 const native=value.version===nativeInterestVersion
 if(native){if(value.language!=='en')throw new Error('Native assessment language must be English.');const computed=scoreInterestAnswers(value.answers);if(interestTypes.some(({id})=>computed[id]!==value.scores[id]))throw new Error('Scores do not match answers.')}
 return {...(native?{answers:[...value.answers]}:{}),id:value.id.toLowerCase(),name:value.name.trim(),version:value.version,language:value.language,scores:Object.fromEntries(interestTypes.map(({id})=>[id,value.scores[id]]))}
}
export function interestSummary(value,lang='en'){
 const result=validateInterest(value)
 const ranked=interestTypes.map(type=>({...type,score:result.scores[type.id]})).sort((a,b)=>b.score-a.score)
 const flat=ranked[0].score===ranked.at(-1).score,boundary=ranked[2].score
 return {result,ranked,flat,tied:ranked.filter(t=>t.score===boundary)}
}
export function buildInterestAnalysis(value,lang='en'){
 const {result,ranked,flat,tied}=interestSummary(value,lang),fa=lang==='fa',t=(a,b)=>fa?b:a
 const name=type=>fa?type.fa:type.en
 const sections=[
  {title:t('Where these scores came from','این امتیازها از کجا آمده‌اند'),paragraphs:[
   result.version===nativeInterestVersion?t('These scores were calculated from the 30 answers completed in Trait Atlas. Each scale ranges from 0 to 20. The original English O*NET® Mini Interest Profiler questions and scoring are used.','این امتیازها از ۳۰ پاسخ ثبت‌شده در اطلس ویژگی‌ها محاسبه شده‌اند. هر مقیاس از ۰ تا ۲۰ است. سؤال‌های اصلی انگلیسی و روش امتیازدهی O*NET® Mini Interest Profiler استفاده شده‌اند.'):t('These six scores were copied by the participant from the official 30-question O*NET® Mini Interest Profiler. Trait Atlas has not received or independently checked the original responses. Each imported scale ranges from 0 to 20.',
    'این شش امتیاز را شرکت‌کننده از نتیجهٔ رسمی پرسش‌نامهٔ ۳۰ سؤالی O*NET® Mini Interest Profiler وارد کرده است. اطلس ویژگی‌ها پاسخ‌های اصلی را دریافت یا مستقلاً بررسی نکرده است. هر امتیاز واردشده از ۰ تا ۲۰ است.'),
   t('Assessment language: ','زبان آزمون: ')+(result.language==='es'?t('Spanish','اسپانیایی'):t('English','انگلیسی'))
  ]},
  {title:t('Your work interests','علاقه‌های کاری تو'),paragraphs:ranked.map(type=>name(type)+' ('+type.id+') · '+type.score+'/20 — '+(fa?type.descriptionFa:type.description))},
  {title:t('Reading the pattern','خواندن الگو'),paragraphs:[
   flat?t('All six scores are equal. There is no distinct leading interest pattern. Explore activities across several areas before narrowing your choices.','هر شش امتیاز برابرند. الگوی علاقهٔ برجسته‌ای دیده نمی‌شود. پیش از محدود کردن انتخاب‌ها، فعالیت‌های چند حوزه را بررسی کن.'):
    t('Higher scores describe activities you reported liking more within this result. They do not measure skill or the chance of getting a job.','امتیاز بالاتر به فعالیت‌هایی اشاره می‌کند که در این نتیجه بیشتر دوست داشته‌ای. این امتیاز مهارت یا احتمال پیدا کردن شغل را اندازه نمی‌گیرد.'),
   tied.length>1?t('A tie reaches the third displayed position. Equally scored areas include '+tied.map(name).join(', ')+'.','در مرز سومین مورد تساوی هست. حوزه‌های هم‌امتیاز عبارت‌اند از '+tied.map(name).join('، ')+'.'):
    t('Compare your strongest interests with a real activity you can try.','قوی‌ترین علاقه‌هایت را با فعالیتی واقعی که می‌توانی امتحان کنی مقایسه کن.')
  ]},
  {title:t('Using this with the Big Five','استفاده در کنار پنج عامل شخصیت'),paragraphs:[
   t('The Interest Profiler asks which work activities you enjoy. Big Five scores describe broad habits and tendencies. They can overlap: for example, openness can relate to artistic or investigative interests, and extraversion can relate to social or enterprising interests. One result cannot be calculated from the other.',
    'پرسش‌نامهٔ علاقه می‌پرسد کدام فعالیت‌های کاری را دوست داری. پنج عامل، عادت‌ها و گرایش‌های کلی را توصیف می‌کند. ممکن است هم‌پوشانی داشته باشند؛ مثلاً گشودگی با علاقهٔ هنری یا پژوهشی و برون‌گرایی با علاقهٔ اجتماعی یا پیش‌برنده مرتبط باشد. نمی‌توان نتیجهٔ یکی را از دیگری حساب کرد.'),
   t('Use interests to find activities to explore, personality results to discuss working conditions and support, and actual experience to decide what to pursue.','از علاقه‌ها برای یافتن فعالیت‌های قابل بررسی، از شخصیت برای گفت‌وگو دربارهٔ شرایط کار و حمایت، و از تجربهٔ واقعی برای انتخاب گام بعدی استفاده کن.')
  ]},
  {title:t('Source and next step','منبع و قدم بعدی'),paragraphs:[
   t('Official assessment and complete career explorer: ','آزمون رسمی و بررسی کامل مشاغل: ')+officialProfiler,
   t('O*NET Career Exploration Tools, USDOL/ETA. Official tool licensing: ','ابزارهای اکتشاف شغلی O*NET، وزارت کار آمریکا. مجوز ابزار رسمی: ')+'https://www.onetcenter.org/license_tools.html',
   interestManual,
   t('The official assessment is offered in English and Spanish. Persian guidance here describes the imported result; it is not an official Persian version of the assessment.','آزمون رسمی به انگلیسی و اسپانیایی ارائه می‌شود. راهنمای فارسی اینجا نتیجهٔ واردشده را توضیح می‌دهد و نسخهٔ رسمی فارسی آزمون نیست.')
  ]}
 ]
 if(result.answers)sections.push({title:t('Your saved responses','پاسخ‌های ذخیره‌شدهٔ تو'),paragraphs:interestQuestions.map((q,i)=>q.id+'. '+q.text+' — '+['Strongly Dislike','Dislike','Unsure','Like','Strongly Like'][result.answers[i]-1]+' ('+result.answers[i]+'/5)')})
 return {title:t('Your O*NET® work-interest report','گزارش علاقه‌های کاری O*NET® تو'),lang:fa?'fa':'en',version:result.version,sections}
}
