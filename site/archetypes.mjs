import * as legacy from './archetypes-v1.mjs';

export const journeyVersion = 'lantern-v2';
export const legacyJourneyVersion = 'lantern-v1';
export const frameworkSource = 'https://carolspearson.com/about/the-pearson-12-archetype-system-human-development-and-evolution';

// The names draw on Carol S. Pearson’s twelve-archetype framework. All scenes,
// interpretations, and point assignments are original creative writing for this game.
// This reflection activity has no established psychometric validity.
export const archetypes = [
  ['innocent','Innocent','امیدوار','Hope','امید','You picked ways to give an idea or a person a fresh chance.','در داستان به یک ایده یا یک نفر فرصتی تازه دادی.','When has hoping for a good outcome helped you take the first step?','چه وقت امید به نتیجه‌ای خوب کمکت کرده قدم اول را برداری؟'],
  ['everyperson','Everyperson','همراه','Belonging','تعلق','You chose ways for people to join in on equal terms.','راه‌هایی انتخاب کردی تا همه به یک اندازه در کار سهیم باشند.','Think of a group where you felt you belonged. What made it easy to join?','گروهی را به یاد بیاور که در آن احساس تعلق داشتی. چه چیزی وارد شدن به جمع را آسان کرد؟'],
  ['hero','Hero','قهرمان','Perseverance','پشتکار','You took on a challenge and looked for a way to keep going.','چالشی را پذیرفتی و دنبال راهی برای ادامه دادن گشتی.','Which challenge would you like to practise, and when would you ask for help?','دوست داری برای چه چالشی تمرین کنی؟ چه وقت کمک می‌خواهی؟'],
  ['caregiver','Caregiver','حامی','Care','مراقبت','You noticed someone’s needs and offered practical help.','نیاز کسی را دیدی و برای کمک دست به کار شدی.','How could you ask what help someone wants while keeping time for yourself?','چطور می‌توانی بپرسی دیگری چه کمکی می‌خواهد و برای خودت هم وقت نگه داری؟'],
  ['explorer','Explorer','کاوشگر','Discovery','کشف','You chose to look somewhere new or try an unfamiliar route.','خواستی جایی تازه را ببینی یا مسیری ناآشنا را امتحان کنی.','What would you like to explore next, and what would you take along?','دوست داری بعد از این کجا را کشف کنی و چه چیزی با خودت ببری؟'],
  ['rebel','Rebel','تغییردهنده','Questioning rules','بازنگری در قواعد','You challenged an arrangement that seemed to get in the group’s way.','روشی را زیر سؤال بردی که انگار جلوی کار گروه را می‌گرفت.','Which everyday rule would you change? Who should help decide?','دوست داری کدام قاعدهٔ روزمره تغییر کند؟ چه کسانی باید در تصمیم شریک باشند؟'],
  ['lover','Lover','مهرورز','Friendship & connection','دوستی و پیوند','You chose to remember what matters to a friend or deepen a shared connection.','به چیزی که برای دوستی مهم بود توجه کردی یا برای نزدیک‌تر شدن وقت گذاشتی.','What small gesture lets a friend know that you value them?','با چه کار کوچکی به دوستی نشان می‌دهی که برایت ارزش دارد؟'],
  ['creator','Creator','آفریننده','Making','ساختن','You shaped materials, words or pictures into something of your own.','با وسایل، کلمه‌ها یا تصویرها چیزی از خودت ساختی.','What is one small thing you could make to show an idea to someone?','چه چیز کوچکی می‌توانی بسازی تا ایده‌ات را به کسی نشان بدهی؟'],
  ['jester','Jester','شوخ‌طبع','Play','بازی و شوخی','You used a game or a joke to change the mood and invite people in.','با بازی یا شوخی حال‌وهوای جمع را عوض کردی و دیگران را وارد بازی کردی.','When does play help a group? How could you tell if someone would prefer quiet?','چه وقت بازی به جمع کمک می‌کند؟ از کجا می‌فهمی کسی سکوت را ترجیح می‌دهد؟'],
  ['sage','Sage','دانا','Understanding','شناخت','You compared clues and looked for an explanation you could check.','سرنخ‌ها را مقایسه کردی و دنبال توضیحی گشتی که بتوان آن را بررسی کرد.','Which question would you like to investigate, and what evidence would help?','دوست داری چه پرسشی را بررسی کنی و چه شواهدی برایت مفید است؟'],
  ['magician','Magician','دگرگون‌ساز','Transformation','دگرگونی','You connected ideas or changed how something was used to open up a new possibility.','ایده‌ها را به هم وصل کردی یا کاربرد چیزی را تغییر دادی تا راه تازه‌ای پیدا شود.','When has combining two things changed what you could do with them?','چه وقت کنار هم گذاشتن دو چیز باعث شده بتوانی کار تازه‌ای انجام بدهی؟'],
  ['ruler','Ruler','سامان‌دهنده','Stewardship','سامان‌دهی','You made a plan so people could share responsibilities and resources.','برنامه‌ای ریختی تا اعضای گروه مسئولیت‌ها و وسایل را بین خود تقسیم کنند.','When you organize a group, how can others help shape the plan?','وقتی کار گروه را سامان می‌دهی، دیگران چطور می‌توانند در برنامه‌ریزی شریک باشند؟']
].map(([id,en,fa,theme,themeFa,description,descriptionFa,prompt,promptFa]) =>
  ({id,en,fa,theme,themeFa,description,descriptionFa,prompt,promptFa}));

function scene(contextEn, contextFa, en, fa, options) {
  return {contextEn, contextFa, en, fa, choices:options.map(([primary,secondary,en,fa])=>({primary,secondary,en,fa}))};
}

export const scenes = [
  scene('At the garden entrance, a wind-up lantern has gone dark. A younger visitor looks worried. A sign says everyone may try the lantern puzzle.',
    'کنار در باغ، فانوس کوکی خاموش شده است. بازدیدکننده‌ای کم‌سن‌تر نگران به نظر می‌رسد. روی تابلو نوشته همه می‌توانند معمای فانوس را امتحان کنند.',
    'How would you begin?','چطور شروع می‌کنی؟',[
      ['innocent','caregiver','Reassure the visitor that we have time for a fresh try together.','به او دلگرمی می‌دهم که وقت داریم با هم از نو امتحان کنیم.'],
      ['everyperson','explorer','Invite everyone to walk around the lantern and share one thing they notice.','از همه می‌خواهم دور فانوس قدم بزنیم و هر کس یک چیز که دیده بگوید.'],
      ['hero','rebel','Offer to tackle the stiff handle and try turning it the other way.','داوطلب می‌شوم دستهٔ سفت فانوس را این بار در جهت دیگر بچرخانم.']
    ]),
  scene('The garden has three gates. Each opens when a visitor solves a picture puzzle. Your friend is waiting beside a gate covered in leaf shapes.',
    'باغ سه در دارد. هر در با حل یک معمای تصویری باز می‌شود. دوستت کنار دری منتظر است که روی آن شکل برگ کشیده‌اند.',
    'What draws you to a gate?','چطور سراغ درها می‌روی؟',[
      ['caregiver','lover','Stay with my friend and help with the part they find hard.','کنار دوستم می‌مانم و در بخشی که برایش دشوار است کمک می‌کنم.'],
      ['explorer','creator','Look at all three gates and sketch a shape I haven’t seen before.','هر سه در را می‌بینم و از شکلی که تازه است طرح می‌کشم.'],
      ['rebel','jester','Ask if we can solve the picture puzzle with silly poses instead of words.','می‌پرسم می‌شود معمای تصویری را به‌جای حرف زدن با شکلک و حرکت حل کنیم.']
    ]),
  scene('An old garden map shows a bridge where there is now a pond. A marked path goes around it. The guide has spare paper for drawing a new map.',
    'روی نقشهٔ قدیمی باغ، جایی که حالا برکه است پلی دیده می‌شود. مسیری مشخص دور برکه هست. راهنما برای کشیدن نقشهٔ تازه کاغذ آورده است.',
    'What would you contribute to the new map?','چه چیزی به نقشهٔ تازه اضافه می‌کنی؟',[
      ['lover','sage','Ask my friend what they remember about the bridge and write down their story.','از دوستم می‌پرسم چه خاطره‌ای از پل دارد و روایتش را ثبت می‌کنم.'],
      ['creator','magician','Draw a fold-out flap that changes the old bridge picture into the new path.','تکه‌کاغذی تاشو طراحی می‌کنم که با باز شدنش تصویر پل به مسیر تازه تبدیل شود.'],
      ['jester','ruler','Make funny animal arrows that guide visitors around the pond in order.','پیکان‌هایی به شکل جانوران بامزه می‌کشم تا مسیر دور برکه را به ترتیب نشان دهند.']
    ]),
  scene('In a word game, three letter tiles are missing. The group has guessed several answers and still cannot finish. The box contains a small hint card.',
    'در یک بازی واژه‌سازی سه کاشیِ حروف گم شده‌اند. گروهت چند پاسخ را حدس زده اما هنوز معما حل نشده است. یک کارت راهنمایی در جعبه هست.',
    'Which next move would you suggest?','کدام حرکت بعدی را پیشنهاد می‌دهی؟',[
      ['sage','innocent','Read the hint again and give a simple explanation a fair test.','راهنمایی را دوباره می‌خوانم و یک توضیح ساده را با ذهن باز امتحان می‌کنم.'],
      ['magician','everyperson','Combine everyone’s partial answers into a new word we can test together.','بخش‌های درستِ پاسخ‌های بچه‌ها را کنار هم می‌گذارم تا با هم واژه‌ای تازه را امتحان کنیم.'],
      ['ruler','hero','Divide the remaining guesses into sets and take the hardest set myself.','حدس‌های باقی‌مانده را دسته‌بندی می‌کنم و سخت‌ترین دسته را خودم می‌پذیرم.']
    ]),
  scene('At an open craft workshop, visitors can use cardboard, tape and paper to make a lantern cover. One person usually keeps the materials at their own table.',
    'در کارگاه آزاد، بازدیدکننده‌ها با مقوا، چسب و کاغذ برای فانوس پوشش می‌سازند. معمولاً یک نفر همهٔ وسایل را روی میز خودش نگه می‌دارد.',
    'What would you like to do here?','دوست داری اینجا چه کار کنی؟',[
      ['everyperson','rebel','Suggest putting the supplies in the middle so everyone can reach them.','پیشنهاد می‌دهم وسایل را وسط بگذاریم تا همه دسترسی داشته باشند.'],
      ['hero','lover','Keep working on a tricky fold to finish the cover I promised my friend.','تاخوردگی دشوار را تمرین می‌کنم تا پوششی را که به دوستم قول داده‌ام تمام کنم.'],
      ['caregiver','creator','Make a paper template for a visitor who wants help getting started.','برای کسی که نمی‌داند از کجا شروع کند یک الگوی کاغذی می‌سازم.']
    ]),
  scene('At the festival, players toss rings onto wooden pegs. The organizer invites ideas for a practice round before anyone records a score.',
    'در جشن، بازیکن‌ها حلقه‌ها را دور میخ‌های چوبی می‌اندازند. مسئول بازی پیش از ثبت امتیاز، برای دور تمرینی پیشنهاد می‌خواهد.',
    'Which idea would you bring?','چه پیشنهادی می‌دهی؟',[
      ['explorer','jester','Try a new throwing spot and give its practice round a funny name.','از جای تازه‌ای پرتاب را امتحان می‌کنم و برای آن دور نامی بامزه می‌گذارم.'],
      ['rebel','sage','Question the one-distance rule and compare how the game works from two distances.','قاعدهٔ فاصلهٔ ثابت را زیر سؤال می‌برم و بازی را از دو فاصله مقایسه می‌کنم.'],
      ['lover','magician','Pair up with a friend and turn our two throws into one shared pattern.','با یک دوست هم‌تیمی می‌شوم تا از دو پرتابمان یک الگوی مشترک بسازیم.']
    ]),
  scene('One frame on the garden’s story wall is blank. The other frames show memories from past visits. The wall keeper gives you paper and space for one panel.',
    'یک قاب روی دیوار قصه‌های باغ خالی است. قاب‌های دیگر خاطرهٔ بازدیدهای قبلی را نشان می‌دهند. نگهبان دیوار به تو کاغذ و جای یک قاب می‌دهد.',
    'How would you fill the frame?','قاب را چطور پر می‌کنی؟',[
      ['creator','ruler','Design a three-part comic and plan who will draw each panel.','یک داستان مصور سه‌بخشی طراحی می‌کنم و برای کشیدن بخش‌ها برنامه می‌ریزم.'],
      ['jester','innocent','Draw a cheerful cartoon where a small mistake leads to a lucky surprise.','کارتونی شاد می‌کشم که در آن یک اشتباه کوچک به اتفاق خوشایندی می‌رسد.'],
      ['sage','everyperson','Ask visitors what the older pictures mean and make a caption from their answers.','از بازدیدکننده‌ها معنی تصویرهای قدیمی را می‌پرسم و با پاسخ‌هایشان شرحی برای قاب می‌نویسم.']
    ]),
  scene('There is an hour before the garden closes. The group has a handful of colored glass tiles, an unfinished pattern and time to choose one more activity.',
    'تا بسته شدن باغ یک ساعت مانده است. گروه چند کاشی شیشه‌ای رنگی و یک طرح ناتمام دارد و برای یک فعالیت دیگر وقت هست.',
    'How would you spend the hour?','این یک ساعت را چطور می‌گذرانی؟',[
      ['magician','hero','Keep experimenting with overlapping tiles until a new color appears in the pattern.','کاشی‌ها را روی هم می‌گذارم و ادامه می‌دهم تا رنگی تازه در طرح پدیدار شود.'],
      ['ruler','caregiver','Plan a short activity with time for a break for anyone who needs one.','فعالیتی کوتاه برنامه‌ریزی می‌کنم تا هر کس بخواهد برای استراحت هم وقت داشته باشد.'],
      ['innocent','explorer','Choose a path I have never seen and look for one pleasant surprise.','راهی را که ندیده‌ام انتخاب می‌کنم و دنبال یک غافلگیری خوشایند می‌گردم.']
    ]),
  scene('Two puzzle cards disagree. One points to a blue bench and one to a yellow bench. The guide says both are clues to the same hiding place.',
    'دو کارت معما با هم جور نیستند. یکی نیمکتی آبی را نشان می‌دهد و دیگری نیمکتی زرد. راهنما می‌گوید هر دو سرنخ یک مخفیگاه‌اند.',
    'How would you handle the two clues?','با این دو سرنخ چه می‌کنی؟',[
      ['hero','creator','Keep trying different paper models until I can show how both clues fit.','مدل‌های کاغذی مختلف را امتحان می‌کنم تا نشان دهم دو سرنخ چطور به هم می‌رسند.'],
      ['caregiver','jester','Help a frustrated teammate take a breath by giving each bench a silly voice.','برای دو نیمکت صداهای بامزه درمی‌آورم تا هم‌گروهی کلافه‌ام کمی آرام بگیرد.'],
      ['explorer','sage','Visit both benches and compare what can be seen from each one.','هر دو نیمکت را می‌بینم و منظرهٔ روبه‌روی آن‌ها را مقایسه می‌کنم.']
    ]),
  scene('A team has followed arrows in a circle twice. They can start again at a board with removable arrows, colored chalk and space for a route of their own.',
    'گروهی دو بار با دنبال کردن پیکان‌ها دور خودش چرخیده است. روی تختهٔ شروع، پیکان‌های جابه‌جاشدنی، گچ رنگی و جای کشیدن مسیر تازه هست.',
    'What kind of fresh start would you suggest?','چه شروع تازه‌ای پیشنهاد می‌دهی؟',[
      ['rebel','magician','Question the rule that arrows must point forward and use them to mark landmarks instead.','می‌پرسم چرا پیکان همیشه باید جهت حرکت را نشان دهد؛ از آن برای نشان دادن نشانه‌های مسیر استفاده می‌کنم.'],
      ['lover','ruler','Ask a friend which stop matters most to them and plan our next route together.','از دوستم می‌پرسم کدام ایستگاه برایش مهم‌تر است و با هم مسیر را می‌چینیم.'],
      ['creator','innocent','Sketch a bright new starting square that makes another try feel inviting.','برای نقطهٔ شروع طرحی شاد می‌کشم تا امتحان دوباره دل‌چسب شود.']
    ]),
  scene('At a welcome table, visitors can leave one small gift for the next group. The box contains blank cards, colored pencils and a few unused clue tokens.',
    'کنار میز خوشامدگویی، هر گروه می‌تواند برای گروه بعدی یک هدیهٔ کوچک بگذارد. در جعبه چند کارت سفید، مدادرنگی و نشانِ سرنخ مانده است.',
    'Which gift would you leave?','چه هدیه‌ای می‌گذاری؟',[
      ['jester','everyperson','Leave a quick drawing game that anyone waiting at the table can play.','یک بازی نقاشی کوتاه می‌گذارم تا هر کس منتظر است بتواند در آن شرکت کند.'],
      ['sage','hero','Write a hint explaining how I worked through the hardest part of a puzzle.','راهنمایی می‌نویسم که نشان دهد چطور مرحله‌به‌مرحله از سخت‌ترین بخش معما گذشتم.'],
      ['magician','caregiver','Turn the tokens into a picture guide for visitors who find the written clues difficult.','با نشان‌ها راهنمای تصویری می‌سازم برای کسانی که خواندن سرنخ‌ها برایشان سخت است.']
    ]),
  scene('A seed exchange has packets of beans, herbs and flowers. The old sign says only experienced gardeners may choose first. The host welcomes changes.',
    'در غرفهٔ مبادلهٔ بذر، بسته‌های لوبیا، سبزی و گل هست. روی تابلوی قدیمی نوشته باغبان‌های باتجربه اول انتخاب می‌کنند. مسئول غرفه از تغییر استقبال می‌کند.',
    'What would you do at the exchange?','در این غرفه چه می‌کنی؟',[
      ['ruler','explorer','Set up a rotation so each table gets time to explore an unfamiliar seed.','نوبتی می‌چینم تا هر میز برای شناخت یک بذر ناآشنا وقت داشته باشد.'],
      ['innocent','rebel','Give beginners the first turn and trust them to make a good choice.','نوبت اول را به تازه‌کارها پیشنهاد می‌دهم و به انتخابشان اعتماد می‌کنم.'],
      ['everyperson','lover','Invite people to trade in pairs and share why a plant matters to them.','پیشنهاد می‌دهم دونفره بذرها را عوض کنیم و بگوییم چرا آن گیاه برایمان مهم است.']
    ]),
  scene('A listening booth plays recordings of garden birds. Visitors line up at one speaker while a second speaker sits unused. The volunteer asks for ideas.',
    'در غرفهٔ شنیدن صدای پرندگان باغ، بازدیدکننده‌ها پشت یک بلندگو صف کشیده‌اند و بلندگوی دوم بی‌استفاده مانده است. مسئول غرفه پیشنهاد می‌خواهد.',
    'Which idea would you try?','کدام ایده را امتحان می‌کنی؟',[
      ['caregiver','sage','Ask someone who struggles to hear what volume and distance work for them.','از کسی که صدا را خوب نمی‌شنود می‌پرسم چه فاصله و بلندی صدایی برایش مناسب است.'],
      ['explorer','magician','Try the unused speaker in another spot and listen for a different sound effect.','بلندگوی دوم را جای دیگری امتحان می‌کنم تا ببینم صدا چه تغییری می‌کند.'],
      ['rebel','ruler','Ask why everyone waits in one line and suggest two listening stations with turns.','می‌پرسم چرا همه باید در یک صف بایستند و پیشنهاد می‌دهم دو ایستگاه نوبتی درست کنیم.']
    ]),
  scene('At a postcard stand, visitors can send a garden picture to someone they know. A friend says the blank card is the hardest part.',
    'در غرفهٔ کارت‌پستال می‌شود تصویری از باغ برای یک آشنا فرستاد. دوستی می‌گوید سخت‌ترین بخش کار برایش شروع کردن روی کارت سفید است.',
    'What would you put on a card?','روی کارت چه می‌گذاری؟',[
      ['lover','innocent','Write a friend a warm note about something we can look forward to together.','برای دوستی چند کلمهٔ محبت‌آمیز دربارهٔ چیزی می‌نویسم که هر دو منتظرش هستیم.'],
      ['creator','everyperson','Make a patchwork picture from a little drawing by each person at the table.','از نقاشی کوچک هر نفر پشت میز یک تصویر چهل‌تکه می‌سازم.'],
      ['jester','hero','Challenge myself to tell a joke in three tiny drawings and see if it lands.','خودم را به چالش می‌کشم که یک شوخی را با سه نقاشی ریز تعریف کنم و واکنش‌ها را ببینم.']
    ]),
  scene('A garden clock rings at the wrong time, and visitors miss a puppet show. The host has a timetable, a portable bell and permission to change the announcements.',
    'ساعت باغ در زمان اشتباه زنگ می‌زند و چند نفر نمایش عروسکی را از دست می‌دهند. مسئول برنامه جدول زمان‌ها و زنگ دستی دارد و می‌تواند شیوهٔ اعلام برنامه را عوض کند.',
    'How would you help the next audience?','برای تماشاگرهای بعدی چه می‌کنی؟',[
      ['sage','caregiver','Compare the times with the schedule and tell waiting visitors when to come back.','زمان‌ها را با جدول مقایسه می‌کنم و به منتظرها می‌گویم کی برگردند.'],
      ['magician','explorer','Try using the bell as a moving announcement and test where people can hear it.','زنگ را برای اعلام سیار به کار می‌برم و جاهای مختلف را امتحان می‌کنم تا بفهمم صدا تا کجا می‌رود.'],
      ['ruler','rebel','Replace the old single announcement with a fair warning schedule for every show.','به‌جای یک بار اعلام به روش قدیمی، برای هر نمایش برنامه‌ای یکسان برای یادآوری می‌چینم.']
    ]),
  scene('Wind has scattered the picture cards for a shadow show. The group still has a screen, a lamp and time to put on one short performance.',
    'باد کارت‌های تصویری نمایش سایه را پخش کرده است. گروه هنوز پرده، چراغ و برای اجرای یک نمایش کوتاه وقت دارد.',
    'What would you bring to the performance?','برای اجرا چه می‌کنی؟',[
      ['innocent','lover','Encourage a disappointed friend to try their favorite scene again with me.','به دوستم که دل‌سرد شده دلگرمی می‌دهم تا با هم صحنهٔ محبوبش را دوباره اجرا کنیم.'],
      ['everyperson','creator','Ask each person to invent one shadow so everybody has a part in the show.','از هر نفر می‌خواهم یک سایه بسازد تا همه در نمایش سهم داشته باشند.'],
      ['hero','jester','Volunteer for the tricky timing and practise until the funny reveal works.','زمان‌بندی بخش دشوار را می‌پذیرم و تمرین می‌کنم تا غافلگیری بامزه درست از کار دربیاید.']
    ]),
  scene('A new trail has four marked stops. Everyone is allowed on it, but the route card assumes every visitor wants to walk at the same pace.',
    'یک مسیر تازه چهار ایستگاه مشخص دارد. همه می‌توانند وارد شوند اما کارت مسیر طوری نوشته شده که انگار همه با سرعتی برابر راه می‌روند.',
    'What would you suggest for the first walk?','برای اولین گردش چه پیشنهاد می‌دهی؟',[
      ['explorer','ruler','Scout the marked stops and make a simple plan for finding each one.','ایستگاه‌های مشخص را می‌گردم و برای پیدا کردن هر کدام برنامه‌ای ساده می‌نویسم.'],
      ['rebel','innocent','Question the single pace and propose a trial where visitors choose their own.','سرعت یکسان را زیر سؤال می‌برم و پیشنهاد می‌دهم یک بار هر کس با سرعت دلخواهش برود.'],
      ['lover','everyperson','Walk with a friend and invite anyone who wants company to join us.','با دوستم قدم می‌زنم و از هر کس که هم‌قدم می‌خواهد دعوت می‌کنم به ما بپیوندد.']
    ]),
  scene('An exhibit about leaf shapes needs a hands-on activity. A table holds paper leaves with smooth edges, jagged edges and all sorts of colors.',
    'نمایشگاه شکل برگ‌ها یک فعالیت عملی می‌خواهد. روی میزی برگ‌های کاغذی با لبه‌های صاف و دندانه‌دار و رنگ‌های گوناگون گذاشته‌اند.',
    'Which activity would you prepare?','کدام فعالیت را آماده می‌کنی؟',[
      ['creator','hero','Build a paper-leaf puzzle and keep adjusting it until the pieces fit.','از برگ‌های کاغذی جورچین می‌سازم و آن‌قدر تنظیمش می‌کنم تا تکه‌ها کنار هم بنشینند.'],
      ['jester','caregiver','Invent a gentle guessing game that helps a shy visitor take a turn.','بازی حدس‌زدنِ شادی می‌سازم تا بازدیدکننده‌ای خجالتی هم راحت نوبتش را بازی کند.'],
      ['sage','explorer','Compare the shapes and look around the exhibit for an example that breaks the pattern.','شکل‌ها را مقایسه می‌کنم و در نمایشگاه دنبال نمونه‌ای می‌گردم که با الگو جور نیست.']
    ]),
  scene('The lost-and-found table has unlabeled objects from an imaginary garden story. Visitors are invited to invent owners and return each object within the story.',
    'روی میز اشیای پیداشده، وسایل بی‌نام یک داستان خیالی چیده‌اند. بازدیدکننده‌ها باید صاحب هر وسیله را در خیال بسازند و آن را در داستان پس بدهند.',
    'How would you start the story?','داستان را چطور آغاز می‌کنی؟',[
      ['magician','rebel','Reverse the usual search and tell how an object chooses its owner.','جست‌وجو را برعکس می‌کنم و می‌گویم این بار وسیله چطور صاحبش را انتخاب می‌کند.'],
      ['ruler','lover','Organize the objects by their owners’ imagined memories to bring old friends together.','وسایل را بر پایهٔ خاطره‌های خیالی صاحبانشان می‌چینم تا دوستان قدیمی در داستان به هم برسند.'],
      ['innocent','creator','Draw a hopeful ending where a lost object finds a new purpose.','پایانی امیدبخش می‌کشم که در آن وسیلهٔ گمشده کاربرد تازه‌ای پیدا می‌کند.']
    ]),
  scene('Rain moves the outdoor guessing game into a small hall. Its instructions mention a huge lawn, and the host asks the group how to adapt it.',
    'باران بازی حدس‌زدن را از چمنزار به سالنی کوچک می‌کشاند. دستور بازی برای فضای باز نوشته شده است و مسئول بازی از گروه راه تازه می‌خواهد.',
    'What would you try in the hall?','در سالن چه چیزی را امتحان می‌کنی؟',[
      ['everyperson','jester','Give everyone a seated part in a funny version of the guessing game.','نسخه‌ای خنده‌دار و نشسته برای بازی پیشنهاد می‌کنم تا همه نقشی داشته باشند.'],
      ['hero','sage','Take on the hardest round and test which clues still work indoors.','سخت‌ترین دور را قبول می‌کنم و می‌سنجم کدام سرنخ‌ها در سالن هنوز جواب می‌دهند.'],
      ['caregiver','magician','Turn picture cards into a quieter version for visitors who want a break from the noise.','با کارت‌های تصویری نسخه‌ای آرام‌تر می‌سازم برای کسانی که می‌خواهند از سروصدا فاصله بگیرند.']
    ]),
  scene('The garden newsletter has one page for visitors’ stories. Last year only prize winners appeared. The editor invites suggestions for this year’s page.',
    'نشریهٔ باغ یک صفحه برای داستان بازدیدکننده‌ها دارد. پارسال فقط برنده‌ها در آن معرفی شدند. سردبیر برای صفحهٔ امسال پیشنهاد می‌خواهد.',
    'Whose story would you bring to the page?','داستان چه کسی را به صفحه می‌آوری؟',[
      ['rebel','everyperson','Question the winners-only rule and invite a short line from every group.','قاعدهٔ «فقط برنده‌ها» را زیر سؤال می‌برم و از هر گروه یک جمله می‌خواهم.'],
      ['lover','hero','Tell a friend’s story about practising something difficult that mattered to them.','داستان دوستی را می‌گویم که برای کار دشوار اما مهمی تمرین کرد.'],
      ['creator','caregiver','Draw a wordless story about a helpful visitor so young readers can follow it.','داستان بازدیدکننده‌ای یاری‌رسان را بی‌کلمه می‌کشم تا کوچک‌ترها هم بتوانند آن را دنبال کنند.']
    ]),
  scene('A box of garden sounds holds a rattle, a wooden chime and recordings of water. The host wants visitors to listen carefully and share what they hear.',
    'در جعبهٔ صداهای باغ، جغجغه، زنگ چوبی و صدای ضبط‌شدهٔ آب هست. مسئول غرفه از بازدیدکننده‌ها می‌خواهد خوب گوش کنند و آنچه شنیده‌اند بگویند.',
    'Which sound activity would you choose?','کدام فعالیت شنیداری را انتخاب می‌کنی؟',[
      ['jester','explorer','Make a mystery-sound game and try an unexpected sound for the last round.','بازی «این چه صدایی است؟» راه می‌اندازم و برای دور آخر صدایی غیرمنتظره امتحان می‌کنم.'],
      ['sage','rebel','Test whether the labels really match what listeners hear before showing the names.','پیش از نشان دادن نام‌ها بررسی می‌کنم آیا برچسب‌ها واقعاً با چیزی که شنونده‌ها می‌شنوند جور است.'],
      ['magician','lover','Combine two sounds into a short tune that reminds a friend of a shared memory.','دو صدا را به آهنگی کوتاه تبدیل می‌کنم که خاطره‌ای مشترک را برای دوستم زنده کند.']
    ]),
  scene('The last lantern tile is ready. A group wants to save a record of the garden visit, and there is room for one page in the visitor book.',
    'آخرین کاشی فانوس آماده است. گروه می‌خواهد از دیدار باغ یادگاری ثبت کند و در دفتر بازدید فقط یک صفحه جا هست.',
    'What kind of page would you leave?','چه صفحه‌ای به یادگار می‌گذاری؟',[
      ['ruler','creator','Plan the page layout so there is a place for sketches, words and the last tile.','چیدمان صفحه را طوری طراحی می‌کنم که برای نقاشی، نوشته و کاشی آخر جا باشد.'],
      ['innocent','jester','Leave a cheerful wish with a tiny joke to welcome the next group.','برای خوشامدگویی به گروه بعد، آرزویی شاد همراه یک شوخی کوچک می‌نویسم.'],
      ['everyperson','sage','Ask each person for one thing they learned and record every answer.','از هر نفر می‌خواهم یک چیز که یاد گرفته بگوید و همهٔ پاسخ‌ها را ثبت می‌کنم.']
    ]),
  scene('The garden lantern is glowing. Its colored tiles light up the meeting place, where visitors gather for one last activity before heading home.',
    'فانوس باغ روشن شده است. کاشی‌های رنگی‌اش محل گردهمایی را روشن کرده‌اند و بازدیدکننده‌ها برای آخرین فعالیت پیش از بازگشت جمع شده‌اند.',
    'How would you celebrate?','چطور جشن می‌گیری؟',[
      ['hero','magician','Show how the group turned a difficult moment into a breakthrough by sticking with it.','نشان می‌دهم چطور گروه با پشتکار، لحظه‌ای دشوار را به فرصتی برای پیشرفت تبدیل کرد.'],
      ['caregiver','ruler','Make time to thank the helpers and check that everyone has what they need to leave.','برای تشکر از کمک‌کننده‌ها وقت می‌گذارم و می‌پرسم همه برای بازگشت وسیله‌هایشان را دارند یا نه.'],
      ['explorer','innocent','Follow the marked path to one last viewpoint and look for a hopeful sign of next season.','از مسیر مشخص به چشم‌اندازی تازه می‌روم و دنبال نشانه‌ای امیدبخش از فصل بعد می‌گردم.']
    ])
];

export function getJourneyModel(version = journeyVersion) {
  if (version === journeyVersion) return {version, scenes, archetypes};
  if (version === legacyJourneyVersion) return {version, scenes:legacy.scenes, archetypes:legacy.archetypes};
  throw new RangeError('Unknown journey version.');
}

export function scoreJourney(answers, version = journeyVersion) {
  const model = getJourneyModel(version);
  if (!Array.isArray(answers) || answers.length !== model.scenes.length) {
    throw new RangeError('Complete all scenes first.');
  }

  const themes = new Map(model.archetypes.map(theme => [theme.id, {...theme, score:0, evidence:[], contributions:[]}]));
  for (const [sceneIndex, current] of model.scenes.entries()) {
    const choiceIndex = answers[sceneIndex];
    if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= current.choices.length) {
      throw new RangeError('Choose an option for each scene.');
    }
    const choice = current.choices[choiceIndex];
    const primary = themes.get(choice.primary);
    const secondary = themes.get(choice.secondary);
    primary.score += 2;
    primary.evidence.push(sceneIndex);
    primary.contributions.push({sceneIndex, choiceIndex, points:2});
    secondary.score += 1;
    secondary.contributions.push({sceneIndex, choiceIndex, points:1});
  }

  const ranked = [...themes.values()].sort((a,b) => b.score - a.score);
  for (const [i, theme] of ranked.entries()) {
    theme.rank = i && theme.score === ranked[i-1].score ? ranked[i-1].rank : i+1;
  }
  return ranked;
}
