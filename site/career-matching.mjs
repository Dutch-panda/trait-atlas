// Task summaries paraphrase each role's linked O*NET occupation. Preference
// directions are editorial hypotheses for career exploration, not O*NET ratings.
import { traitNamesFa, facetNamesFa } from './report-fa.mjs';

const groups = [
  {
    name: ['Research & analysis', 'پژوهش و تحلیل'],
    experiment: ['Choose a question about your school or community. Use a public dataset to compare two possible answers, then ask someone what the numbers leave out.', 'دربارهٔ مدرسه یا محله‌تان پرسشی انتخاب کنید. با داده‌های عمومی دو پاسخ ممکن را مقایسه کنید و از کسی بپرسید چه چیزی در این اعداد دیده نمی‌شود.'],
    roles: [
      role('15-2051.00', 'Data scientist', 'دانشمند داده', 'Compare two models on the same dataset and explain which predictions were less reliable.', 'دو مدل را با داده‌های یکسان مقایسه کنید و توضیح دهید کدام پیش‌بینی‌ها کمتر قابل اعتماد بودند.', ['Openness','Conscientiousness'], ['Intellect','Cautiousness','Self-Discipline']),
      role('13-1161.00', 'Market research analyst', 'تحلیلگر تحقیقات بازار', 'Interview customers, group their answers and compare the patterns with sales data.', 'با مشتریان گفت‌وگو کنید، پاسخ‌ها را دسته‌بندی کنید و الگوها را با آمار فروش مقایسه کنید.', ['Openness','Extraversion'], ['Friendliness','Intellect','Adventurousness']),
      role('19-4061.00', 'Social science research assistant', 'دستیار پژوهش علوم اجتماعی', 'Code interview responses consistently, check missing entries and document changes for the research team.', 'پاسخ مصاحبه‌ها را با روشی یکسان کدگذاری کنید، موارد خالی را بیابید و تغییرات را برای گروه ثبت کنید.', ['Conscientiousness','-Extraversion'], ['Orderliness','Dutifulness','Cautiousness'])
    ]
  },
  {
    name: ['Design & communication','طراحی و ارتباطات'],
    experiment: ['Explain how something works using a sketch, a paragraph or a short animation. Ask a reader which detail made it click, then revise it.', 'با یک طرح، یک بند نوشته یا یک پویانمایی کوتاه نشان دهید وسیله‌ای چگونه کار می‌کند. از یک نفر بپرسید کدام جزئیات به درک آن کمک کرد و نمونه‌تان را اصلاح کنید.'],
    roles: [
      role('27-1024.00','Graphic designer','طراح گرافیک','Build two layouts for one message and test which one a reader can understand at a glance.','برای یک پیام دو چیدمان بسازید و بررسی کنید خواننده کدام را با یک نگاه بهتر می‌فهمد.', ['Openness','Agreeableness'], ['Artistic Interests','Imagination','Cooperation']),
      role('27-3042.00','Technical writer','نویسندهٔ فنی','Turn a procedure into clear instructions and watch a new user follow a draft to spot missing steps.','یک فرایند را به دستورالعملی روشن تبدیل کنید و با مشاهدهٔ اجرای آن توسط فردی تازه‌کار مراحل جاافتاده را پیدا کنید.', ['Conscientiousness','-Extraversion'], ['Orderliness','Intellect','Altruism']),
      role('27-1014.00','Animator','پویانما','Storyboard a short movement, adjust its timing and refine individual frames.','حرکتی کوتاه را تصویر به تصویر طراحی کنید، زمان‌بندی آن را تغییر دهید و جزئیات قاب‌ها را اصلاح کنید.', ['Openness','-Extraversion'], ['Imagination','Artistic Interests','Self-Discipline'])
    ]
  },
  {
    name: ['Learning & guidance','آموزش و راهنمایی'],
    experiment: ['Teach one idea in ten minutes. Ask the learner to use it without help, then change the explanation where they got stuck.', 'یک مفهوم را در ده دقیقه آموزش دهید. از یادگیرنده بخواهید خودش آن را به کار ببرد و بخشی از توضیح را که برایش دشوار بود تغییر دهید.'],
    roles: [
      role('25-3041.00','Tutor','مدرس خصوصی','Watch a learner solve a problem, find the difficult step and try a different explanation.','حل یک مسئله را تماشا کنید، مرحلهٔ دشوار را پیدا کنید و توضیح دیگری را امتحان کنید.', ['Agreeableness','Openness'], ['Altruism','Sympathy','Friendliness']),
      role('13-1151.00','Training specialist','کارشناس آموزش کارکنان','Lead a practice workshop and adapt the next activity using the group’s feedback.','یک کارگاه عملی را اداره کنید و فعالیت بعدی را با توجه به بازخورد گروه تغییر دهید.', ['Extraversion','Agreeableness'], ['Assertiveness','Gregariousness','Cooperation']),
      role('25-9031.00','Instructional coordinator','هماهنگ‌کنندهٔ برنامهٔ آموزشی','Compare classroom materials with learning goals and work with teachers to revise a unit.','محتوای درس را با هدف‌های یادگیری مقایسه کنید و همراه معلمان یک بخش درس را بازنگری کنید.', ['Conscientiousness','Openness'], ['Orderliness','Cooperation','Intellect'])
    ]
  },
  {
    name: ['Operations & coordination','عملیات و هماهنگی'],
    experiment: ['Plan a small group event. Change one constraint halfway through and see whether you prefer updating the schedule, finding supplies or talking to the group.', 'برنامهٔ یک رویداد کوچک را بنویسید. در میانهٔ کار یکی از شرایط را تغییر دهید و ببینید تنظیم زمان‌بندی، تهیهٔ وسایل یا هماهنگی با افراد کدام برایتان جذاب‌تر است.'],
    roles: [
      role('13-1082.00','Project management specialist','کارشناس مدیریت پروژه','Build a schedule with task owners, then negotiate a new sequence when a dependency slips.','برای هر کار مسئول و موعد تعیین کنید و اگر کاری عقب افتاد با اعضای گروه دربارهٔ ترتیب جدید توافق کنید.', ['Conscientiousness','Extraversion'], ['Orderliness','Assertiveness','Dutifulness']),
      role('13-1081.00','Logistician','کارشناس لجستیک','Trace a delivery from supplier to destination and compare alternate routes when stock runs low.','مسیر یک محموله را از تأمین‌کننده تا مقصد بررسی کنید و هنگام کمبود موجودی مسیرهای جایگزین را مقایسه کنید.', ['Conscientiousness','Openness'], ['Cautiousness','Intellect','Orderliness']),
      role('13-1121.00','Event planner','برنامه‌ریز رویداد','Coordinate a venue, vendors and participants, then rearrange bookings as needs change.','با مسئول محل، تأمین‌کنندگان و شرکت‌کنندگان هماهنگ شوید و با تغییر نیازها رزروها را تنظیم کنید.', ['Extraversion','Conscientiousness'], ['Activity Level','Gregariousness','Adventurousness'])
    ]
  },
  {
    name: ['Quality & inspection','کیفیت و بازرسی'],
    experiment: ['Choose a familiar product or process. Define three checks, compare notes with someone else and decide which finding needs another test.', 'یک محصول یا فرایند آشنا انتخاب کنید. سه بررسی مشخص کنید، یادداشت‌ها را با فرد دیگری مقایسه کنید و ببینید کدام یافته به آزمون دوباره نیاز دارد.'],
    roles: [
      role('51-9061.00','Quality control inspector','بازرس کنترل کیفیت','Measure sample parts against specifications and record which ones need another inspection.','چند قطعه را اندازه بگیرید، با مشخصات تعیین‌شده مقایسه کنید و موارد نیازمند بازبینی را ثبت کنید.', ['Conscientiousness','-Openness'], ['Cautiousness','Orderliness','-Adventurousness']),
      role('15-1253.00','Software tester','آزمونگر نرم‌افزار','Try unusual input in an application, write down what happened and recheck the behavior after a fix.','ورودی‌های نامعمول را در یک برنامه امتحان کنید، نتیجه را بنویسید و پس از اصلاح دوباره بررسی کنید.', ['Openness','Conscientiousness'], ['Imagination','Cautiousness','Self-Discipline']),
      role('13-1041.00','Compliance officer','کارشناس رعایت مقررات','Compare records with a requirement and discuss discrepancies with the people responsible.','اسناد را با یک الزام مشخص مقایسه کنید و دربارهٔ تفاوت‌ها با افراد مسئول گفت‌وگو کنید.', ['Conscientiousness','Extraversion'], ['Dutifulness','Cautiousness','Assertiveness'])
    ]
  },
  {
    name: ['Craft & technical service','ساخت و خدمات فنی'],
    experiment: ['In a safe model or simulation, inspect a mechanism and change one part. Sketch what happened and compare it with your prediction.', 'در یک مدل ایمن یا شبیه‌ساز، سازوکاری را بررسی کنید و یک قطعه را تغییر دهید. نتیجه را رسم کنید و با پیش‌بینی خود مقایسه کنید.'],
    roles: [
      role('49-3091.00','Bicycle repairer','تعمیرکار دوچرخه','Inspect a bicycle, identify the source of a shifting problem and check the adjustment against a service guide.','دوچرخه‌ای را بررسی کنید، علت مشکل تعویض دنده را بیابید و تنظیم انجام‌شده را با راهنمای تعمیر مقایسه کنید.', ['-Openness','Conscientiousness'], ['-Gregariousness','Cautiousness','Self-Discipline']),
      role('17-3023.00','Electronics technician','تکنسین الکترونیک','Compare measured signals with a circuit diagram and document where the readings differ.','سیگنال‌های اندازه‌گیری‌شده را با نقشهٔ مدار مقایسه کنید و تفاوت‌ها را ثبت کنید.', ['Conscientiousness','-Extraversion'], ['Intellect','Orderliness','Cautiousness']),
      role('51-4061.00','Model maker','سازندهٔ مدل‌های فیزیکی','Turn a drawing into a physical model, check dimensions and revise the model after a trial fit.','از روی نقشه مدلی فیزیکی بسازید، ابعاد را بسنجید و پس از امتحان کردن اندازه‌ها مدل را اصلاح کنید.', ['Openness','Conscientiousness'], ['Imagination','Artistic Interests','Cautiousness'])
    ]
  },
  {
    name: ['Outreach & partnerships','ارتباط با جامعه و همکاری‌ها'],
    experiment: ['Write an invitation to a community activity. Ask one person what would make them join and another what they would need to know first.', 'دعوت‌نامه‌ای برای یک برنامهٔ محلی بنویسید. از یک نفر دلیل احتمالی شرکت و از نفر دیگری اطلاعات لازم برای تصمیم‌گیری را بپرسید.'],
    roles: [
      role('21-1094.00','Community health worker','رابط سلامت جامعه','Listen to residents’ questions, explain available local services and help people find the right contact.','پرسش‌های مردم محله را بشنوید، خدمات محلی را توضیح دهید و برای پیدا کردن فرد مسئول راهنمایی‌شان کنید.', ['Agreeableness','Extraversion'], ['Altruism','Friendliness','Gregariousness']),
      role('13-1131.00','Fundraiser','کارشناس جذب کمک مالی','Present a project to prospective supporters and follow up on their questions and commitments.','طرحی را به حامیان احتمالی معرفی کنید و پرسش‌ها و تعهدهای آن‌ها را پیگیری کنید.', ['Extraversion','Conscientiousness'], ['Assertiveness','Achievement-Striving','Friendliness']),
      role('27-3031.00','Public relations specialist','کارشناس روابط عمومی','Draft a message for a specific audience and respond to questions at a public event.','برای مخاطبانی مشخص پیامی بنویسید و در یک رویداد عمومی به پرسش‌ها پاسخ دهید.', ['Extraversion','Openness'], ['Assertiveness','Imagination','Gregariousness'])
    ]
  },
  {
    name: ['Service & support','خدمات و پشتیبانی'],
    experiment: ['Help someone find a resource. Notice whether the most satisfying part is organizing options, listening to the question or explaining the next step.', 'به کسی کمک کنید منبعی را پیدا کند. ببینید مرتب کردن گزینه‌ها، شنیدن پرسش یا توضیح گام بعدی کدام برایتان رضایت‌بخش‌تر است.'],
    roles: [
      role('43-4121.00','Library assistant','دستیار کتابخانه','Find requested materials, update circulation records and help a reader locate the next resource.','منبع درخواستی را پیدا کنید، سوابق امانت را به‌روز کنید و به خواننده برای یافتن منبع بعدی کمک کنید.', ['Conscientiousness','Agreeableness'], ['Orderliness','Altruism','-Adventurousness']),
      role('43-4051.00','Customer service representative','کارشناس خدمات مشتریان','Clarify a customer’s question, check their record and explain the next available step.','پرسش مشتری را روشن کنید، پرونده‌اش را بررسی کنید و گام بعدی را توضیح دهید.', ['Agreeableness','Extraversion'], ['Sympathy','Cooperation','Friendliness']),
      role('43-4171.00','Receptionist','مسئول پذیرش','Welcome visitors, identify whom they need and keep appointments organized.','از مراجعه‌کنندگان استقبال کنید، فرد مناسب برای پاسخ‌گویی را پیدا کنید و نوبت‌ها را مرتب نگه دارید.', ['Extraversion','Conscientiousness'], ['Friendliness','Activity Level','Orderliness'])
    ]
  }
];

function role(code, en, fa, enTask, faTask, domains, facets) {
  return {code, names:[en, fa], tasks:[enTask, faTask], domains, facets};
}

function signals(keys, values) {
  return keys.map(key => {
    const lower = key.startsWith('-');
    const name = lower ? key.slice(1) : key;
    return {name, lower, value:values[name], alignment:(values[name] - 3) * (lower ? -1 : 1)};
  });
}

const average = clues => clues.reduce((total, clue) => total + clue.alignment, 0) / clues.length;

// Describe the direction of each clue in everyday work language.
const preferences = {
  Intellect: ['exploring complex ideas','بررسی ایده‌های پیچیده'],
  Cautiousness: ['checking details before acting','بررسی جزئیات پیش از اقدام'],
  'Self-Discipline': ['staying with a task until it is finished','ادامه دادن کار تا پایان'],
  Friendliness: ['making contact with new people','برقراری ارتباط با افراد تازه'],
  Adventurousness: ['trying an unfamiliar approach','امتحان کردن روشی ناآشنا'],
  '-Adventurousness': ['working with familiar procedures','کار با روش‌های آشنا'],
  Orderliness: ['keeping information organized','مرتب نگه‌داشتن اطلاعات'],
  Dutifulness: ['following up on commitments','پیگیری تعهدها'],
  'Artistic Interests': ['paying attention to visual expression','توجه به بیان تصویری'],
  Imagination: ['picturing alternatives','تصور کردن راه‌های جایگزین'],
  Cooperation: ['working toward agreement','رسیدن به توافق'],
  Altruism: ['helping someone take the next step','کمک به دیگری برای برداشتن گام بعدی'],
  Sympathy: ['attending to someone else’s concerns','توجه به دغدغه‌های دیگران'],
  Assertiveness: ['taking the lead in a discussion','هدایت یک گفت‌وگو'],
  Gregariousness: ['working with a group','کار در جمع'],
  '-Gregariousness': ['working individually','کار فردی'],
  'Activity Level': ['keeping an active pace','کار کردن با ریتمی پرتحرک'],
  'Achievement-Striving': ['pursuing a concrete goal','پیگیری هدفی مشخص'],
  Openness: ['exploring new approaches','بررسی راه‌های تازه'],
  '-Openness': ['using familiar methods','استفاده از روش‌های آشنا'],
  Conscientiousness: ['planning and following through','برنامه‌ریزی و پیگیری کارها'],
  Extraversion: ['engaging with other people','تعامل با دیگران'],
  '-Extraversion': ['working quietly on your own','کار مستقل در فضایی آرام'],
  Agreeableness: ['finding common ground','یافتن زمینهٔ مشترک']
};

function roleMatch(role, scores, fa) {
  const facets = signals(role.facets, scores.facets);
  const domains = signals(role.domains, scores.domains);
  const rank = 0.75 * average(facets) + 0.25 * average(domains);
  const all = [...facets, ...domains].sort((a, b) => b.alignment - a.alignment);
  const label = clue => {
    const name = fa ? facetNamesFa[clue.name] || traitNamesFa[clue.name] : clue.name;
    const number = clue.value.toLocaleString(fa ? 'fa-IR' : 'en', {maximumFractionDigits:1,minimumFractionDigits:1});
    return fa ? name+'، '+number+' از ۵' : name+' '+number+'/5';
  };
  const supported = all.filter(clue => clue.alignment >= 0.5);
  const tension = all.at(-1).alignment <= -0.5 ? all.at(-1) : null;
  const preference = clue => preferences[(clue.lower ? '-' : '') + clue.name][fa ? 1 : 0];
  const why = supported.slice(0,2).map(clue => preference(clue) + ' (' + label(clue) + ')').join(fa ? ' و ' : ' and ');
  let reason = supported.length
    ? (fa ? 'شاید '+why+' برایتان جذاب باشد.' : 'You may enjoy '+why+'.')
    : (fa ? 'این فعالیت را امتحان کنید تا ببینید به آن علاقه دارید یا نه؛ نمره‌ها به‌تنهایی سرنخ روشنی نمی‌دهند.' : 'Try this task to judge your interest. Your scores offer little direct support for this example.');
  if (tension) reason += fa
    ? ' از کسی که این شغل را دارد بپرسید «'+preference(tension)+'» تا چه حد ضروری است؛ این جنبه با پاسخ‌هایتان کمتر هم‌خوان است.'
    : ' Ask how often the role involves '+preference(tension)+', which aligns less closely with your answers.';
  if (!tension && supported.length === 1) {
    const uncertain = all[1];
    reason += fa
      ? ' نمرهٔ '+label(uncertain)+' نزدیک میانه است. علاقه به «'+preference(uncertain)+'» را با یک نمونهٔ عملی بسنجید.'
      : ' Your score for '+label(uncertain)+' is near the midpoint. Try a task involving '+preference(uncertain)+' to see how it feels.';
  }
  return {id:role.code,name:role.names[fa ? 1 : 0], task:role.tasks[fa ? 1 : 0], reason, link:'https://www.onetonline.org/link/summary/'+role.code, rank};
}

export function careerMatches(scores, lang = 'en', limit = 3) {
  const fa = lang === 'fa';
  return groups.map(group => {
    const roles = group.roles.map(role => roleMatch(role, scores, fa)).sort((a,b) => b.rank-a.rank);
    const first = roles[0];
    const rank = (roles[0].rank + roles[1].rank) / 2;
    const second = roles[1];
    let reason;
    if (first.rank === roles[2].rank) {
      reason = fa ? 'هر سه شغل در این گروه امتیاز یکسانی دارند. برای انتخاب نقطهٔ شروع، فعالیت روزمرهٔ آن‌ها را مقایسه کنید.'
        : 'All three roles in this group have the same exploration score. Compare their daily tasks to choose where to start.';
    } else if (rank > 0) {
      reason = fa ? 'از «'+first.name+'» و «'+second.name+'» شروع کنید. ترکیب ترجیح‌های شما این دو شغل را در این گروه جلوتر قرار داد. فعالیت‌هایشان را مقایسه کنید و ببینید کدام را بیشتر دوست دارید امتحان کنید.'
        : 'Compare two roles in this group, '+first.name.toLowerCase()+' and '+second.name.toLowerCase()+'. Your combined preferences placed these two first within this group.';
    } else {
      reason = fa ? 'این گروه را برای مقایسه در نظر بگیرید. ترجیح‌های شما در مجموع هم‌خوانی روشنی نشان نمی‌دهند. فعالیتی را پیدا کنید که واقعاً مایلید امتحان کنید.'
        : 'Use this group as a comparison. The combined scores give little evidence of a preference, so look for a task you would genuinely like to try.';
    }
    return {key:group.name[0],name:group.name[fa ? 1 : 0], jobs:roles.map(role=>role.name), reason,
      experiment:group.experiment[fa ? 1 : 0], roles, link:first.link, rank, strength:rank};
  }).sort((a,b) => b.rank-a.rank).slice(0,limit);
}
