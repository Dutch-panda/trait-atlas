import * as story from './archetypes-v2.mjs'
export const journeyVersion='archetypes-v3'
export const storyJourneyVersion='lantern-v2'
export const legacyJourneyVersion='lantern-v1'
export const frameworkSource=story.frameworkSource
export const responseLabels={
 en:['Not like me','A little like me','Somewhat like me','Mostly like me','Very much like me'],
 fa:['شبیه من نیست','کمی شبیه من است','تا حدی شبیه من است','بیشتر شبیه من است','خیلی شبیه من است']
}
const statements=[
 ['innocent',
  ['I usually expect things to turn out well.','معمولاً انتظار دارم کارها خوب پیش بروند.'],
  ['After a disappointing day, I can look forward to tomorrow.','بعد از یک روز ناامیدکننده، می‌توانم به فردا امیدوار باشم.'],
  ['When I start something new, I look for what could go well.','وقتی کاری تازه شروع می‌کنم، به این فکر می‌کنم که چه چیزهایی ممکن است خوب پیش بروند.']],
 ['everyperson',
  ['I like being part of a group where everyone feels welcome.','دوست دارم عضو گروهی باشم که همه در آن احساس پذیرفته شدن کنند.'],
  ['I look for things I have in common with new people.','دنبال چیزهایی می‌گردم که با آدم‌های تازه مشترک داریم.'],
  ['I prefer group decisions that give everyone a chance to speak.','تصمیم‌گیری گروهی را دوست دارم که در آن همه فرصت حرف زدن داشته باشند.']],
 ['hero',
  ['I keep practising when a skill is hard to learn.','وقتی یاد گرفتن مهارتی سخت است، به تمرین ادامه می‌دهم.'],
  ['I feel satisfied after finishing a difficult task.','بعد از تمام کردن یک کار سخت احساس رضایت می‌کنم.'],
  ['I like setting a goal that takes effort to reach.','دوست دارم هدفی بگذارم که رسیدن به آن به تلاش نیاز دارد.']],
 ['caregiver',
  ['I offer help when I notice someone struggling.','وقتی می‌بینم کسی با مشکلی روبه‌روست، پیشنهاد کمک می‌دهم.'],
  ['I ask what kind of help someone needs before helping.','پیش از کمک کردن می‌پرسم طرف مقابل به چه کمکی نیاز دارد.'],
  ['I make time to support people I care about.','برای حمایت از کسانی که برایم مهم‌اند وقت می‌گذارم.']],
 ['explorer',
  ['I enjoy trying an activity I have never done before.','از امتحان کردن فعالیتی که قبلاً انجام نداده‌ام لذت می‌برم.'],
  ['I like visiting places that are new to me.','دوست دارم به جاهایی بروم که برایم تازه‌اند.'],
  ['I want room to choose my own way of doing a task.','دوست دارم بتوانم روش انجام یک کار را خودم انتخاب کنم.']],
 ['rebel',
  ['I ask why we follow a rule when its purpose is unclear.','وقتی هدف یک قاعده روشن نیست، می‌پرسم چرا از آن پیروی می‌کنیم.'],
  ['I speak up when a way of doing things seems unfair.','وقتی روشی به نظرم ناعادلانه است، نظرم را می‌گویم.'],
  ['I suggest changing a routine that causes problems.','اگر یک روش همیشگی مشکل ایجاد کند، پیشنهاد تغییرش را می‌دهم.']],
 ['lover',
  ['I remember small things that matter to people close to me.','چیزهای کوچکی را که برای نزدیکانم مهم‌اند به یاد می‌سپارم.'],
  ['I enjoy spending time giving someone my full attention.','دوست دارم زمانی را با توجه کامل به یک نفر بگذرانم.'],
  ['I show people close to me that I appreciate them.','به نزدیکانم نشان می‌دهم که قدرشان را می‌دانم.']],
 ['creator',
  ['I enjoy making something of my own, such as a drawing, meal or piece of writing.','از ساختن چیزی از خودم، مثل نقاشی، غذا یا نوشته، لذت می‌برم.'],
  ['I like trying different versions of an idea.','دوست دارم شکل‌های مختلف یک ایده را امتحان کنم.'],
  ['I notice ways to add a personal touch to what I make.','دنبال راهی می‌گردم تا چیزی که می‌سازم رنگ و شکل خودم را داشته باشد.']],
 ['jester',
  ['I enjoy making ordinary activities more playful.','دوست دارم کارهای معمولی را سرگرم‌کننده‌تر کنم.'],
  ['I use gentle humor to help people feel at ease.','با شوخی دوستانه کمک می‌کنم دیگران احساس راحتی کنند.'],
  ['I make time for fun even during a busy week.','حتی در هفته‌ای شلوغ برای تفریح وقت می‌گذارم.']],
 ['sage',
  ['I like understanding why something happens.','دوست دارم بفهمم چرا چیزی اتفاق می‌افتد.'],
  ['I check a claim before I repeat it to someone else.','پیش از اینکه یک ادعا را برای دیگری تکرار کنم، درستی آن را بررسی می‌کنم.'],
  ['I enjoy comparing explanations for the same problem.','از مقایسهٔ توضیح‌های مختلف برای یک مسئله لذت می‌برم.']],
 ['magician',
  ['When I feel stuck, I try looking at the problem another way.','وقتی در کاری گیر می‌کنم، سعی می‌کنم از زاویه‌ای دیگر به مسئله نگاه کنم.'],
  ['I enjoy finding a new use for something familiar.','از پیدا کردن کاربردی تازه برای چیزی آشنا لذت می‌برم.'],
  ['I like combining ideas from different activities to find a solution.','دوست دارم برای پیدا کردن راه‌حل، ایده‌های فعالیت‌های مختلف را کنار هم بگذارم.']],
 ['ruler',
  ['I like making a clear plan before a shared task begins.','دوست دارم پیش از شروع یک کار مشترک، برنامه‌ای روشن داشته باشیم.'],
  ['I help a group decide who will do each part of a task.','به گروه کمک می‌کنم مشخص کند هر بخش کار را چه کسی انجام دهد.'],
  ['I keep track of what a group needs to finish on time.','پیگیری می‌کنم گروه برای تمام کردن کار در زمان تعیین‌شده به چه نیاز دارد.']]
]
export const questions=Array.from({length:3},(_,round)=>statements.map(([theme,...rows])=>({
 theme,en:rows[round][0],fa:rows[round][1]
}))).flat()
const descriptions={
 innocent:['You tend to look for hope and a fresh start.','معمولاً دنبال امید و فرصتی برای شروع تازه هستی.'],
 everyperson:['You value belonging and giving everyone a place in a group.','برای تعلق داشتن و جا داشتن همه در گروه ارزش قائلی.'],
 hero:['You value effort, practice and reaching a challenging goal.','برای تلاش، تمرین و رسیدن به هدفی دشوار ارزش قائلی.'],
 caregiver:['You pay attention to people’s needs and offer support.','به نیازهای دیگران توجه می‌کنی و پیشنهاد حمایت می‌دهی.'],
 explorer:['You value new experiences and choosing your own approach.','برای تجربه‌های تازه و انتخاب روش خودت ارزش قائلی.'],
 rebel:['You question routines and want to improve unfair arrangements.','روش‌های همیشگی را بررسی می‌کنی و می‌خواهی شرایط ناعادلانه بهتر شود.'],
 lover:['You value close connections and showing appreciation.','برای رابطه‌های نزدیک و نشان دادن قدردانی ارزش قائلی.'],
 creator:['You enjoy making things and developing your own ideas.','از ساختن چیزها و پرورش ایده‌های خودت لذت می‌بری.'],
 jester:['You value play, fun and friendly humor.','برای بازی، تفریح و شوخی دوستانه ارزش قائلی.'],
 sage:['You value understanding, evidence and careful explanations.','برای فهمیدن، شواهد و توضیح دقیق ارزش قائلی.'],
 magician:['You enjoy seeing new possibilities in familiar problems.','از دیدن راه‌های تازه در مسئله‌های آشنا لذت می‌بری.'],
 ruler:['You value clear plans and shared responsibilities.','برای برنامهٔ روشن و تقسیم مسئولیت ارزش قائلی.']
}
export const archetypes=story.archetypes.map(theme=>({...theme,description:descriptions[theme.id][0],descriptionFa:descriptions[theme.id][1]}))
export function getJourneyModel(version=journeyVersion){
 if(version===journeyVersion)return {version,format:'rating',questions,archetypes,responseLabels}
 return {...story.getJourneyModel(version),format:'story'}
}
export function scoreJourney(answers,version=journeyVersion){
 if(version!==journeyVersion)return story.scoreJourney(answers,version)
 if(!Array.isArray(answers)||answers.length!==questions.length||!Array.from(answers).every(a=>Number.isInteger(a)&&a>=1&&a<=5))throw new RangeError('Answer every statement from 1 to 5.')
 const ranked=archetypes.map(theme=>{
  const contributions=questions.flatMap((question,questionIndex)=>question.theme===theme.id?[{questionIndex,response:answers[questionIndex],points:answers[questionIndex]}]:[])
  return {...theme,score:contributions.reduce((sum,c)=>sum+c.points,0)/contributions.length,contributions}
 }).sort((a,b)=>b.score-a.score)
 ranked.forEach((theme,i)=>{theme.rank=i&&theme.score===ranked[i-1].score?ranked[i-1].rank:i+1})
 return ranked
}
