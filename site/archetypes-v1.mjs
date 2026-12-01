export const archetypes = [
 ['sage','Sage','دانا','Understanding','شناخت','You look for clues and ask how things work.','دنبال سرنخ می‌گردی و می‌پرسی چیزها چطور کار می‌کنند.','When does more research help, and when is it time to try?','چه وقت بررسی بیشتر کمک می‌کند و چه وقت بهتر است دست به کار شوی؟'],
 ['hero','Hero','قهرمان','Courage','شجاعت','You lean toward effort and meeting a challenge.','به تلاش کردن و روبه‌رو شدن با چالش تمایل داری.','What challenge matters to you, and who could help?','چه چالشی برایت مهم است و چه کسی می‌تواند کمکت کند؟'],
 ['caregiver','Caregiver','حامی','Care','مراقبت','You notice what others need and offer support.','نیاز دیگران را می‌بینی و کمک می‌کنی.','How could you help while also keeping time for yourself?','چطور می‌توانی کمک کنی و برای خودت هم وقت بگذاری؟'],
 ['creator','Creator','آفریننده','Making','ساختن','You enjoy shaping an idea into something new.','از تبدیل یک ایده به چیزی تازه لذت می‌بری.','What small version of an idea could you make this week?','این هفته چه نمونهٔ کوچکی از یک ایده می‌توانی بسازی؟'],
 ['explorer','Explorer','کاوشگر','Discovery','کشف','You seek unfamiliar paths and room to explore.','راه‌های تازه و فرصت کشف کردن را دوست داری.','What would you like to discover, and what preparation would help?','دوست داری چه چیزی کشف کنی و چه آمادگی‌ای به تو کمک می‌کند؟'],
 ['trickster','Trickster','بازیگوش','Play & perspective','بازی و نگاه تازه','You use play and unexpected angles to loosen a stuck situation.','با بازی و نگاه غیرمنتظره، راه تازه‌ای در یک موقعیت گیرکرده پیدا می‌کنی.','When does humor help people, and when might listening help more?','چه وقت شوخی کمک می‌کند و چه وقت گوش دادن بهتر است؟']
].map(([id,en,fa,theme,themeFa,description,descriptionFa,prompt,promptFa])=>({id,en,fa,theme,themeFa,description,descriptionFa,prompt,promptFa}))

// Every theme appears as a primary choice six times and secondary choice six times.
const scene = (en,fa,choices) => ({en,fa,choices:choices.map(([en,fa,primary,secondary])=>({en,fa,primary,secondary}))})
export const scenes = [
 scene('The lantern has gone dark. What do you do first?','فانوس خاموش شده. اول چه می‌کنی؟',[
 ['Study the marks on its base.','نشانه‌های زیر فانوس را بررسی می‌کنم.','sage','explorer'],
 ['Keep trying the handle until I understand its movement.','با حوصله دسته را امتحان می‌کنم تا حرکتش را بفهمم.','hero','sage'],
 ['Ask the group what would help everyone feel comfortable.','از گروه می‌پرسم چه چیزی کمک می‌کند همه احساس راحتی کنند.','caregiver','hero']]),
 scene('A locked garden has three entrances. Choose a way to begin.','باغی بسته سه ورودی دارد. چطور شروع می‌کنی؟',[
 ['Build a little model of the gate mechanism.','یک مدل کوچک از سازوکار در می‌سازم.','creator','trickster'],
 ['Follow a path around the wall to look for another entrance.','مسیر کنار دیوار را می‌روم تا ورودی دیگری پیدا کنم.','explorer','creator'],
 ['Turn the gate riddle into a guessing game.','معمای در را به بازی حدس‌زدن تبدیل می‌کنم.','trickster','explorer']]),
 scene('The map shows a missing bridge. What is your contribution?','روی نقشه پلی هست که دیگر وجود ندارد. تو چه کمکی می‌کنی؟',[
 ['Draw a new crossing from the materials available.','با وسایل موجود طرح یک گذرگاه تازه می‌کشم.','creator','trickster'],
 ['Read the old notes to work out why the bridge disappeared.','یادداشت‌های قدیمی را می‌خوانم تا علت ناپدید شدن پل را بفهمم.','sage','creator'],
 ['Offer to lead a careful search for a safe crossing.','پیشنهاد می‌دهم جست‌وجوی دقیق برای یک گذرگاه امن را هدایت کنم.','hero','caregiver']]),
 scene('Your team feels stuck on a word puzzle. Pick a next move.','گروهت در یک معمای کلمه‌ای گیر کرده. قدم بعدی چیست؟',[
 ['Invite everyone to share one thought without interruption.','از همه می‌خواهم هرکدام یک فکر بگویند و کسی وسط حرفشان نپرد.','caregiver','sage'],
 ['Look for a clue in a different part of the garden.','در بخش دیگری از باغ دنبال سرنخ می‌گردم.','explorer','hero'],
 ['Read the words backwards and see what changes.','کلمه‌ها را برعکس می‌خوانم تا ببینم چه چیزی عوض می‌شود.','trickster','caregiver']]),
 scene('You find an empty workshop. Which activity draws you in?','یک کارگاه خالی پیدا می‌کنی. کدام کار جذبت می‌کند؟',[
 ['Sort the tools and learn what each one does.','ابزارها را مرتب می‌کنم و کاربرد هرکدام را یاد می‌گیرم.','sage','hero'],
 ['Make a small lantern cover from spare pieces.','با تکه‌های اضافی یک پوشش کوچک برای فانوس می‌سازم.','creator','sage'],
 ['Try a tool I have never used, with its guide.','یک ابزار تازه را با راهنمای آن امتحان می‌کنم.','explorer','trickster']]),
 scene('There is a friendly festival challenge. What role do you choose?','یک چالش دوستانه در جشن برگزار می‌شود. چه نقشی انتخاب می‌کنی؟',[
 ['Practice a difficult part and give it a try.','یک بخش سخت را تمرین و امتحان می‌کنم.','hero','explorer'],
 ['Help newcomers find a way to join in.','به تازه‌واردها کمک می‌کنم وارد بازی شوند.','caregiver','creator'],
 ['Invent a silly warm-up to get everyone laughing.','یک بازی کوتاه و بامزه می‌سازم تا همه بخندند.','trickster','explorer']]),
 scene('The story wall has a blank panel. How would you fill it?','روی دیوار داستان یک قاب خالی هست. چطور پرش می‌کنی؟',[
 ['Make a scene from an imagined future.','صحنه‌ای از یک آیندهٔ خیالی می‌سازم.','creator','explorer'],
 ['Find the history of the wall before adding anything.','پیش از اضافه کردن چیزی، تاریخچهٔ دیوار را پیدا می‌کنم.','sage','caregiver'],
 ['Tell a story about someone who kept going through difficulty.','داستان کسی را می‌گویم که با وجود سختی ادامه داد.','hero','trickster']]),
 scene('You have an hour before sunset. What feels most worthwhile?','تا غروب یک ساعت وقت داری. کدام کار برایت ارزشمندتر است؟',[
 ['Check whether anyone needs company or a break.','می‌پرسم کسی به همراهی یا استراحت نیاز دارد یا نه.','caregiver','explorer'],
 ['Visit an unfamiliar corner of the garden.','به گوشه‌ای ناآشنا از باغ سر می‌زنم.','explorer','sage'],
 ['Create a playful challenge using things we already found.','با چیزهایی که پیدا کرده‌ایم یک چالش بازیگوشانه می‌سازم.','trickster','creator']]),
 scene('Two clues seem to contradict each other. What do you try?','دو سرنخ انگار با هم جور نیستند. چه می‌کنی؟',[
 ['Compare the details and list possible explanations.','جزئیات را مقایسه می‌کنم و توضیح‌های ممکن را می‌نویسم.','sage','trickster'],
 ['Try a patient step-by-step solution.','یک راه‌حل قدم‌به‌قدم را با حوصله امتحان می‌کنم.','hero','creator'],
 ['Sketch a different way the two clues could fit.','طرحی می‌کشم که سرنخ‌ها در آن جور دیگری کنار هم قرار بگیرند.','creator','hero']]),
 scene('The group needs a fresh start. What would you suggest?','گروه به شروعی تازه نیاز دارد. چه پیشنهاد می‌دهی؟',[
 ['Ask what each person wants from the next part.','می‌پرسم هر نفر از بخش بعدی چه می‌خواهد.','caregiver','trickster'],
 ['Let a new route lead us to different clues.','یک مسیر تازه را انتخاب کنیم تا به سرنخ‌های دیگری برسیم.','explorer','caregiver'],
 ['Swap roles for one round and see what happens.','یک دور نقش‌ها را عوض کنیم و نتیجه را ببینیم.','trickster','hero']]),
 scene('You can leave one gift for the next visitors. Choose it.','می‌توانی برای بازدیدکننده‌های بعدی یک هدیه بگذاری. کدام را انتخاب می‌کنی؟',[
 ['A clear guide to the clues we understood.','یک راهنمای روشن از سرنخ‌هایی که فهمیدیم.','sage','creator'],
 ['A handmade object that inspires a new story.','یک وسیلهٔ دست‌ساز که ایدهٔ داستانی تازه بدهد.','creator','caregiver'],
 ['A map with room for new discoveries.','نقشه‌ای با جای خالی برای کشف‌های تازه.','explorer','hero']]),
 scene('The lantern is glowing. How do you celebrate the journey?','فانوس روشن شده. چطور سفر را جشن می‌گیری؟',[
 ['Remember the challenge that took the most persistence.','چالشی را یادآوری می‌کنم که بیشترین پشتکار را خواست.','hero','sage'],
 ['Thank people for the help they gave each other.','از همه برای کمک به یکدیگر تشکر می‌کنم.','caregiver','sage'],
 ['Retell our funniest surprises as a little performance.','اتفاق‌های بامزهٔ سفر را با یک نمایش کوتاه تعریف می‌کنم.','trickster','caregiver']])
]
export function scoreJourney(answers){
 if(!Array.isArray(answers)||answers.length!==scenes.length||!Array.from(answers).every(a=>Number.isInteger(a)&&a>=0&&a<3))throw Error('Complete all scenes first.')
 const scores=Object.fromEntries(archetypes.map(a=>[a.id,0]))
 answers.forEach((a,i)=>{const c=scenes[i].choices[a];scores[c.primary]+=2;scores[c.secondary]+=1})
 return archetypes.map(a=>({...a,score:scores[a.id],evidence:answers.flatMap((v,i)=>scenes[i].choices[v].primary===a.id?[i]:[])})).sort((a,b)=>b.score-a.score)
}
