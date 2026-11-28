// Read two concrete habits together before interpreting the broader average.
// The exercise names an observable action the person can accept, adapt or reject.
const habits = {
  Imagination: [
    ['A worked example may help you get started.', 'ممکن است یک نمونهٔ حل‌شده شروع کار را برایت آسان کند.'],
    ['You may move between examples and ideas of your own.', 'شاید هم از نمونه‌ها استفاده کنی و هم ایده‌های خودت را بسازی.'],
    ['Imagining several possibilities may come easily.', 'شاید به‌راحتی چند راه متفاوت را در ذهنت مجسم کنی.']
  ],
  Adventurousness: [
    ['You may want a familiar setting when you try an idea.', 'شاید ترجیح بدهی ایدهٔ تازه را در محیطی آشنا امتحان کنی.'],
    ['How readily you try something unfamiliar may depend on the stakes.', 'ممکن است آمادگی‌ات برای امتحان کردن کاری تازه به پیامدهای آن بستگی داشته باشد.'],
    ['An unfamiliar setting may make trying an idea more appealing.', 'شاید یک محیط ناآشنا امتحان کردن ایده را برایت جذاب‌تر کند.']
  ],
  Orderliness: [
    ['A flexible workspace may suit you.', 'شاید محیط کاری با نظمِ قابل تغییر را ترجیح بدهی.'],
    ['You may organize some tasks closely and leave others open.', 'شاید بعضی کارها را دقیق مرتب کنی و بعضی دیگر را آزاد بگذاری.'],
    ['Putting materials and steps in order may help you begin.', 'شاید مرتب کردن وسایل و مراحل به تو کمک کند کار را شروع کنی.']
  ],
  'Self-Discipline': [
    ['Getting back to an interrupted task may take a reminder.', 'شاید برای برگشتن به کار نیمه‌تمام به یک یادآور نیاز داشته باشی.'],
    ['Following through may depend on the task and what else needs attention.', 'ممکن است پیگیری کار به نوع آن و کارهای دیگری که درگیرشان هستی بستگی داشته باشد.'],
    ['You may be able to keep going after the novelty of a task wears off.', 'شاید پس از فروکش کردن تازگیِ یک فعالیت هم بتوانی آن را ادامه بدهی.']
  ],
  Gregariousness: [
    ['You may prefer a small group or time on your own.', 'شاید جمع کوچک یا زمانی برای کار فردی را ترجیح بدهی.'],
    ['The group size you enjoy may change with the setting.', 'شاید اندازهٔ جمعی که از آن لذت می‌بری با موقعیت عوض شود.'],
    ['Being around a group may give you energy.', 'شاید حضور در جمع به تو انرژی بدهد.']
  ],
  Assertiveness: [
    ['A prepared contribution may feel easier than speaking first.', 'شاید گفتن حرفی که از قبل آماده کرده‌ای راحت‌تر از شروع بحث باشد.'],
    ['You may lead some discussions and listen in others.', 'شاید بعضی بحث‌ها را هدایت کنی و در بعضی دیگر بیشتر گوش بدهی.'],
    ['You may put a proposal on the table early in a discussion.', 'شاید از همان ابتدای گفت‌وگو پیشنهادی مطرح کنی.']
  ],
  Sympathy: [
    ['Practical support may be your first response to someone facing a difficulty.', 'شاید در برخورد با مشکل دیگران نخست به کمک عملی فکر کنی.'],
    ['Your attention may shift between feelings and practical needs.', 'شاید توجهت گاهی به احساس فرد و گاهی به نیاز عملی او معطوف شود.'],
    ['You may quickly notice how a decision will feel to someone else.', 'شاید زود متوجه شوی یک تصمیم چه حسی در دیگری ایجاد می‌کند.']
  ],
  Cooperation: [
    ['You may hold your ground during a disagreement.', 'شاید هنگام اختلاف بر دیدگاهت بایستی.'],
    ['You may decide when to compromise issue by issue.', 'شاید بسته به موضوع تصمیم بگیری چه زمانی مصالحه کنی.'],
    ['Looking for a compromise may be a familiar response.', 'شاید جست‌وجوی راهی برای توافق واکنش آشنایی برایت باشد.']
  ],
  Anxiety: [
    ['Uncertainty may take up relatively little of your attention.', 'شاید ابهام بخش کمی از توجهت را بگیرد.'],
    ['Some uncertainties may concern you more than others.', 'شاید بعضی موقعیت‌های مبهم بیشتر از بقیه ذهنت را مشغول کنند.'],
    ['You may spot uncertainties early and want to prepare for them.', 'شاید زود متوجه ابهام‌ها شوی و بخواهی برایشان آماده شوی.']
  ],
  Vulnerability: [
    ['You may describe staying steady when several demands arrive together.', 'شاید وقتی چند کار هم‌زمان پیش می‌آید خودت را نسبتاً آرام توصیف کنی.'],
    ['How manageable a busy moment feels may depend on the support available.', 'شاید قابل‌مدیریت بودن یک لحظهٔ شلوغ به پشتیبانی موجود بستگی داشته باشد.'],
    ['Several demands at once may make it especially helpful to identify a first step.', 'شاید وقتی چند کار هم‌زمان پیش می‌آید، تعیین اولین گام برایت به‌ویژه مفید باشد.']
  ]
};

const domains = {
  Openness: {
    facets:['Imagination','Adventurousness'],
    test:['Take one idea from a lesson. Try it first with a familiar example, then with an unfamiliar one. Which part made you curious enough to keep going?', 'یک ایده از درس انتخاب کن. یک بار آن را با مثالی آشنا و بار دیگر با مثالی ناآشنا امتحان کن. کدام بخش آن‌قدر کنجکاوت کرد که ادامه بدهی؟'],
    evidence:['Keep both examples and circle the assumption that changed.', 'هر دو نمونه را نگه دار و فرضی را که عوض شد مشخص کن.']
  },
  Conscientiousness: {
    facets:['Orderliness','Self-Discipline'],
    test:['For one assignment, spend five minutes listing the steps, then work on the first step for ten minutes. Notice whether the list or the short start helped more.', 'برای یک تکلیف، پنج دقیقه مراحل را بنویس و سپس ده دقیقه روی اولین مرحله کار کن. ببین فهرست یا شروع کوتاه کدام‌یک بیشتر کمکت کرد.'],
    evidence:['Keep the original plan and mark the step you actually finished.', 'برنامهٔ اولیه را نگه دار و مرحله‌ای را که واقعاً تمام کردی علامت بزن.']
  },
  Extraversion: {
    facets:['Gregariousness','Assertiveness'],
    test:['Prepare one question alone, then share it in a pair or small group. Separate how you felt about the company from how easy it was to speak.', 'یک سؤال را تنها آماده کن و سپس آن را در جمعی دو یا چندنفره بپرس. حس خودت دربارهٔ حضور در جمع را از راحتیِ حرف زدن جدا کن.'],
    evidence:['Write down the idea you brought and one change after the conversation.', 'ایده‌ای را که با خود آوردی و یک تغییری را که پس از گفت‌وگو ایجاد شد بنویس.']
  },
  Agreeableness: {
    facets:['Sympathy','Cooperation'],
    test:['In a low-stakes planning discussion, first summarize another person’s priority. Then name a point where you see things differently and suggest a way to test both ideas.', 'در یک گفت‌وگوی ساده برای برنامه‌ریزی، ابتدا اولویت طرف مقابل را خلاصه کن. سپس یک مورد اختلاف را بگو و راهی برای امتحان کردن هر دو ایده پیشنهاد کن.'],
    evidence:['Save the shared goal and the specific question that still needs a decision.', 'هدف مشترک و پرسش مشخصی را که هنوز به تصمیم نیاز دارد یادداشت کن.']
  },
  Neuroticism: {
    facets:['Anxiety','Vulnerability'],
    test:['Before a routine deadline, identify one uncertain detail, clarify it with the person responsible and choose a first step. Notice whether that changes how manageable the task feels.', 'پیش از یک موعد معمولی، یک نکتهٔ نامشخص را پیدا کن، از مسئول آن بپرس و اولین گام را انتخاب کن. ببین این کار چه اثری بر حس تو دربارهٔ انجام‌پذیری کار می‌گذارد.'],
    evidence:['Record which support helped, at what point and what you could request next time.', 'ثبت کن چه حمایتی، در کدام مرحله، کمک کرد و بار بعد چه درخواستی می‌توانی مطرح کنی.']
  }
};

export function buildInsights(model,lang) {
  const index=lang==='fa'?1:0;
  const fmt=n=>n.toLocaleString(index?'fa-IR':'en',{minimumFractionDigits:1,maximumFractionDigits:1});
  return model.traits.map(trait=>{
    const entry=domains[trait.key];
    const facets=entry.facets.map(key=>{
      const f=model.facets.find(f=>f.key===key);
      const band=f.value<=2.5?0:f.value>=3.5?2:1;
      return {label:f.name+' ('+fmt(f.value)+')', interpretation:habits[key][band][index]};
    });
    return {key:trait.key, name:trait.name, facets, test:entry.test[index], evidence:entry.evidence[index]};
  });
}

export const matchingMethod = {
  en:'Each role combines three facet directions (75% of its score) and two broad preference directions (25%). A group is ordered by the mean of its two strongest roles. Equal values follow catalog order. Stress sensitivity is excluded. These editorial weights guide exploration and do not predict job success.',
  fa:'برای هر شغل، سه جهت‌گیری در زیرمقیاس‌ها ۷۵ درصد و دو ترجیح کلی ۲۵ درصد امتیاز را می‌سازند. ترتیب گروه‌ها بر پایهٔ میانگین دو شغل با بیشترین امتیاز آن گروه است. در امتیاز برابر، ترتیب فهرست ملاک است. حساسیت هیجانی وارد محاسبه نمی‌شود. این وزن‌ها برای اکتشاف انتخاب شده‌اند و موفقیت شغلی را پیش‌بینی نمی‌کنند.'
};
