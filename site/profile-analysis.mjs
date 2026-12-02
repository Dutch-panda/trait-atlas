import {buildInterestAnalysis,validateInterest} from './interests.mjs';
import {combinedPaths,recommendationVersion} from './combined-paths.mjs';
import {score,instrumentVersion} from './assessment.mjs';
import {reportModel} from './report-model.mjs';
import {getJourneyModel,journeyVersion,storyJourneyVersion,legacyJourneyVersion,frameworkSource,scoreJourney} from './archetypes.mjs';

// Each editorial bridge names one observable behavior. The facet is a conversation
// prompt, not a calibration of a game theme against the personality inventory.
const bridges = {
  innocent:['Trust','giving an unfamiliar suggestion a fair hearing','فرصت دادن به پیشنهادی ناآشنا',
    'Ask someone to suggest a new way to study a topic. Try it for ten minutes, then check one claim against your notes.',
    'از کسی یک روش تازه برای مطالعهٔ یک موضوع بخواه. ده دقیقه آن را امتحان کن و بعد یکی از ادعاها را با یادداشت‌هایت بسنج.'],
  everyperson:['Cooperation','finding a workable compromise','پیدا کردن راهی برای توافق',
    'Ask two classmates what would make a group task easier. Agree on one small change and check whether it helped both people.',
    'از دو هم‌گروهی بپرس چه چیزی یک کار گروهی را راحت‌تر می‌کند. دربارهٔ یک تغییر کوچک توافق کنید و ببینید برای هر دو مفید بود یا نه.'],
  hero:['Achievement-Striving','working toward a difficult goal','تلاش برای رسیدن به هدفی دشوار',
    'Choose a tricky practice problem. Set a fifteen-minute limit and record which step you improved and when asking for help made sense.',
    'یک تمرین دشوار انتخاب کن. پانزده دقیقه وقت بگذار و ثبت کن کدام مرحله بهتر شد و چه زمانی کمک گرفتن منطقی بود.'],
  caregiver:['Altruism','offering practical help','پیشنهاد کمک عملی',
    'Ask a classmate which part of a task they want help with. Agree on a short timeframe, then let them try the next step themselves.',
    'از یک هم‌کلاسی بپرس برای کدام بخش کار کمک می‌خواهد. زمانی کوتاه تعیین کنید و بعد بگذار گام بعدی را خودش انجام دهد.'],
  explorer:['Adventurousness','trying an unfamiliar route','امتحان کردن مسیری ناآشنا',
    'Try one unfamiliar learning resource and one familiar one for equal amounts of time. Compare what you could explain afterward.',
    'برای یک منبع آموزشی تازه و یک منبع آشنا زمان برابری بگذار. مقایسه کن بعد از هرکدام چه چیزی را توانستی توضیح بدهی.'],
  rebel:['Assertiveness','voicing an alternative to the current plan','مطرح کردن راهی متفاوت از برنامهٔ فعلی',
    'Choose one harmless classroom or project routine. Explain its purpose, suggest another way to achieve it and invite feedback before changing anything.',
    'یک روال سادهٔ کلاس یا پروژه را انتخاب کن. هدفش را توضیح بده، راه دیگری پیشنهاد کن و پیش از تغییر نظر دیگران را بخواه.'],
  lover:['Sympathy','noticing what matters to another person','توجه به آنچه برای دیگری مهم است',
    'Ask a friend what makes a shared activity meaningful to them. Plan one small activity around their answer, then ask how it felt.',
    'از دوستی بپرس چه چیزی یک فعالیت مشترک را برایش ارزشمند می‌کند. فعالیت کوچکی بر همان اساس ترتیب بده و بعد نظرش را بپرس.'],
  creator:['Imagination','generating a new version of an idea','ساختن نسخه‌ای تازه از یک ایده',
    'Make two sketches or explanations of one idea. Show them to someone learning it for the first time and note which detail helped.',
    'برای یک ایده دو طرح یا توضیح بساز. آن‌ها را به کسی نشان بده که تازه با آن آشنا شده و جزئیات مفید را یادداشت کن.'],
  jester:['Cheerfulness','bringing a lighter mood to shared work','ایجاد فضایی شادتر در کار مشترک',
    'Offer a short, optional warm-up before a group task. Ask afterward whether it helped people join in or distracted them.',
    'پیش از یک کار گروهی، یک بازی کوتاه و اختیاری پیشنهاد کن. بعد بپرس به مشارکت کمک کرد یا تمرکز را گرفت.'],
  sage:['Intellect','working through a question in depth','بررسی عمیق یک پرسش',
    'Pick a claim in a lesson. Write down two explanations and one piece of evidence that could distinguish them. Check it with a teacher or reference.',
    'یک ادعا از درس انتخاب کن. دو توضیح و یک شاهد برای تشخیص بین آن‌ها بنویس. آن را با معلم یا یک منبع بررسی کن.'],
  magician:['Imagination','reframing a problem so a different solution becomes visible','بازتعریف مسئله برای دیدن راه‌حلی دیگر',
    'Rewrite a project problem from the viewpoint of its intended audience. Try one change and ask a reader what became easier.',
    'مسئلهٔ پروژه را از نگاه مخاطبش دوباره بنویس. یک تغییر را امتحان کن و از یک خواننده بپرس چه چیزی راحت‌تر شد.'],
  ruler:['Orderliness','giving a shared task a clear structure','سامان دادن به یک کار مشترک',
    'For a short group project, list the steps and agree on owners. Ask one person where the plan helped and where it needed more flexibility.',
    'برای پروژه‌ای کوتاه مراحل و مسئول هر مرحله را با گروه مشخص کن. از یک نفر بپرس برنامه کجا کمک کرد و کجا به انعطاف نیاز داشت.']
};
bridges.trickster=bridges.jester;

function local(lang) {
  const fa=lang==='fa';
  return {
    fa,t:(en,ir)=>fa?ir:en,
    number:(value,digits=0)=>value.toLocaleString(fa?'fa-IR':'en',{minimumFractionDigits:digits,maximumFractionDigits:digits}),
    name:theme=>fa?theme.fa:theme.en
  };
}
const section=(title,...paragraphs)=>({title,paragraphs});
function journeyDetails(journey, lang) {
  const {fa,t,number,name}=local(lang);
  if (!Array.isArray(journey?.answers)) throw new Error('A completed journey is required.');
  // Before versioned records, the original garden stored its 12 responses alone.
  const version=journey.version || (journey.answers.length===getJourneyModel(legacyJourneyVersion).scenes.length?legacyJourneyVersion:journey.answers.length===24?storyJourneyVersion:journeyVersion);
  const catalog=getJourneyModel(version);
  const rating=catalog.format==='rating';
  const ranked=scoreJourney(journey.answers,version);
  const leading=ranked.slice(0,3);
  const boundary=leading[2].score;
  const tied=ranked.filter(theme=>theme.score===boundary);
  const equalOutside=ranked.slice(3).filter(theme=>theme.score===boundary);
  const tie=equalOutside.length
    ? t('The third displayed score is tied. All of these themes earned '+number(boundary)+' points: '+tied.map(name).join(', ')+'. The three shown use catalog order to keep the display stable.',
        'در مرز سومین موردِ نمایش‌داده‌شده تساوی هست. همهٔ این مضمون‌ها '+number(boundary)+' امتیاز گرفته‌اند: '+tied.map(name).join('، ')+'. سه مورد نمایش‌داده‌شده طبق ترتیب فهرست آمده‌اند.')
    : t('The three displayed themes have more points than the remaining themes. Themes with the same score share a rank.',
        'سه مضمون نمایش‌داده‌شده امتیاز بیشتری از بقیه دارند. مضمون‌های هم‌امتیاز هم‌رتبه‌اند.');
  const evidence=(theme,limit=2)=>{
    if(rating)return [...theme.contributions].sort((a,b)=>b.response-a.response).slice(0,limit).map(c=>{
      const q=catalog.questions[c.questionIndex],labels=catalog.responseLabels[fa?'fa':'en'];
      return t('Statement ','جملهٔ ')+number(c.questionIndex+1)+' · '+(fa?q.fa:q.en)+' — '+labels[c.response-1]+' ('+number(c.response)+t(' / 5)',' از ۵)');
    });
    const contributions=[...theme.contributions].sort((a,b)=>b.points-a.points || a.sceneIndex-b.sceneIndex);
    return contributions.slice(0,limit).map(c=>{
      const scene=catalog.scenes[c.sceneIndex],choice=scene.choices[c.choiceIndex];
      return t('Scene '+number(c.sceneIndex+1)+' · “'+choice.en+'” ('+number(c.points)+(c.points===1?' related point':' main points')+').',
        'صحنهٔ '+number(c.sceneIndex+1)+' · «'+choice.fa+'» ('+number(c.points)+(c.points===1?' امتیاز همراه':' امتیاز اصلی')+').');
    });
  };
  return {version,ranked,leading,tie,evidence,fa,t,number,name,rating};
}

export function buildArchetypeAnalysis(journey,lang='en') {
  const {version,ranked,leading,tie,evidence,fa,t,number,name,rating}=journeyDetails(journey,lang);
  if(rating)return buildQuestionnaireAnalysis(journey,lang);
  const title=t('Your Lantern Quest report','گزارش سفر فانوس تو');
  const total=ranked.reduce((sum,x)=>sum+x.score,0);
  const sections=[section(t('How to read your story','چگونه داستانت را بخوانی'),
    t('Across '+number(journey.answers.length)+' scenes, each selected action gave two points to a main theme and one to a related theme. The '+number(total)+' points describe actions you selected from the options the game offered.',
      'در '+number(journey.answers.length)+' صحنه، هر انتخاب دو امتیاز به مضمون اصلی و یک امتیاز به مضمون همراه داد. این '+number(total)+' امتیاز، انتخاب‌هایت از میان گزینه‌های همین بازی را توصیف می‌کند.'),
    t('The three themes displayed first are '+leading.map(name).join(', ')+'. A theme with fewer points can still matter to you outside the garden. Use a real example to decide what you want to take from the story.',
      'سه مضمون نخست '+leading.map(name).join('، ')+' هستند. مضمونی با امتیاز کمتر هم ممکن است بیرون از باغ برایت مهم باشد. با یک نمونهٔ واقعی تصمیم بگیر چه چیزی از داستان برایت کاربرد دارد.'),
    tie,t('Trait Atlas wrote this Jung-inspired reflection game. Its story points have no established measurement validity.','اطلس ویژگی‌ها این بازی تأملی را با الهام از ایده‌های یونگ نوشته است. اعتبار سنجش امتیازهای داستانی در پژوهش تأیید نشده است.'))];
  if(version===journeyVersion) sections[0].paragraphs.push(t('The twelve theme names draw on Carol S. Pearson’s archetype framework. The scenarios and scoring were created for this game. Framework: ','نام دوازده مضمون از چارچوب کهن‌الگوهای کارول پیرسون الهام گرفته است. صحنه‌ها و امتیازدهی برای همین بازی ساخته شده‌اند. منبع چارچوب: ')+frameworkSource);
  for(const theme of leading) {
    const primary=theme.contributions.filter(c=>c.points===2).length,secondary=theme.contributions.length-primary;
    sections.push(section(name(theme)+' · '+number(theme.score)+t(' story points',' امتیاز داستانی'),
      (fa?theme.themeFa:theme.theme)+' · '+(fa?theme.descriptionFa:theme.description),
      t('This total comes from '+number(primary)+' main and '+number(secondary)+' related choices. Examples from your journey follow.',
        'این مجموع از '+number(primary)+' انتخاب اصلی و '+number(secondary)+' انتخاب همراه به دست آمده است. چند نمونه از سفرت را اینجا می‌بینی.'),
      ...evidence(theme),fa?theme.promptFa:theme.prompt,
      t('A small experiment. ','یک تمرین کوچک. ')+bridges[theme.id][fa?4:3]));
  }
  const midpoint=Math.ceil(ranked.length/2);
  for(const [i,rows] of [ranked.slice(0,midpoint),ranked.slice(midpoint)].entries()){
    sections.push(section(t('All story themes','همهٔ مضمون‌های داستان')+' · '+number(i+1)+' / '+number(2),
      ...rows.map(theme=>t('Rank '+number(theme.rank)+' · '+name(theme)+' · '+number(theme.score)+' points. '+theme.description,
        'رتبهٔ '+number(theme.rank)+' · '+name(theme)+' · '+number(theme.score)+' امتیاز. '+theme.descriptionFa))));
  }
  sections.push(section(t('Take the story into your week','داستان را وارد هفته‌ات کن'),
    t('Study. '+bridges[leading[0].id][3],'مطالعه. '+bridges[leading[0].id][4]),
    t('A project or work sample. '+bridges[leading[1].id][3],'پروژه یا نمونه‌کار. '+bridges[leading[1].id][4]),
    t('Coach conversation. Bring one choice you would make again and one you might change. Describe who was there, what happened, and which part of the result you could influence. Set a date to try one action again and compare notes.',
      'گفت‌وگو با مربی. یک انتخابی را که دوباره انجام می‌دهی و یکی را که شاید عوض کنی همراه بیاور. بگو چه کسی آنجا بود، چه شد و بر کدام بخش نتیجه اثر داشتی. تاریخی برای تکرار یک فعالیت بگذار و یادداشت‌ها را مقایسه کن.')));
  return {title,lang:fa?'fa':'en',version,sections};
}

function buildQuestionnaireAnalysis(journey,lang){
 const {version,ranked,leading,tie,evidence,fa,t,number,name}=journeyDetails(journey,lang);
 const sections=[section(t('Understanding your answers','شناخت پاسخ‌هایت'),
  t('You rated 36 everyday statements using the same five answers, from Not like me (1) to Very much like me (5). Each theme averages its three statements, so all themes have the same 1–5 range.',
    'به ۳۶ جملهٔ روزمره با پنج پاسخ ثابت، از «شبیه من نیست» (۱) تا «خیلی شبیه من است» (۵)، جواب دادی. هر مضمون میانگین سه جملهٔ خودش است؛ پس همهٔ مضمون‌ها در مقیاس یکسان ۱ تا ۵ هستند.'),
  t('These are self-reflection themes. Their names describe possibilities you can explore in different settings. The questionnaire and its links to Big Five results have no established measurement validity.',
    'این مضمون‌ها برای فکر کردن دربارهٔ خودت هستند. نام‌ها به امکان‌هایی اشاره می‌کنند که می‌توانی در موقعیت‌های مختلف بررسی کنی. اعتبار سنجش این پرسش‌نامه و پیوندهایش با پنج عامل شخصیت در پژوهش بررسی نشده است.'),
  tie)];
 if(ranked[0].score<=3)sections[0].paragraphs.push(t('The highest average is at or below 3. The leading themes rank higher than your other answers but may still fit only a little.','بالاترین میانگین ۳ یا کمتر است. مضمون‌های نخست از پاسخ‌های دیگرت بالاترند، اما ممکن است تنها کمی شبیه تو باشند.'));
 for(const theme of leading){
  sections.push(section(name(theme)+' · '+number(theme.score,2)+t(' / 5',' از ۵'),
   (fa?theme.descriptionFa:theme.description),...evidence(theme,3),
   fa?theme.promptFa:theme.prompt,
   t('One activity to try. ','یک فعالیت برای امتحان کردن. ')+bridges[theme.id][fa?4:3]));
 }
 sections.push(section(t('All twelve themes','هر دوازده مضمون'),
  ...ranked.map(theme=>t('Rank ','رتبهٔ ')+number(theme.rank)+' · '+name(theme)+' · '+number(theme.score,2)+t(' / 5. ',' از ۵. ')+(fa?theme.descriptionFa:theme.description))));
 sections.push(section(t('Use your results in everyday life','استفاده از نتیجه در زندگی روزمره'),
  t('Choose one description that feels familiar and one you are unsure about. For each, recall a real example from school, work, home or a hobby. Notice when you acted differently.',
   'یک توصیف آشنا و یکی را که درباره‌اش مطمئن نیستی انتخاب کن. برای هرکدام یک نمونهٔ واقعی از درس، کار، خانه یا سرگرمی‌ات پیدا کن. به موقعیت‌هایی که متفاوت رفتار کردی هم توجه کن.'),
  t('Bring those examples to a coaching conversation. Choose one small activity to try, record how it went and review it in a week.',
   'این نمونه‌ها را به گفت‌وگو با مربی بیاور. یک فعالیت کوچک انتخاب کن، نتیجه‌اش را یادداشت کن و یک هفتهٔ دیگر مرورش کن.')));
 sections.push(section(t('Framework and method','چارچوب و روش'),
  t('The twelve names draw on Carol S. Pearson’s archetype framework. Trait Atlas wrote these statements and averages them equally. Scores describe your own responses, without population percentiles or a claim about ability. Framework: ',
   'دوازده نام از چارچوب کهن‌الگوهای کارول پیرسون الهام گرفته‌اند. اطلس ویژگی‌ها جمله‌ها را نوشته و به همه وزن برابر داده است. امتیازها پاسخ‌های خودت را توصیف می‌کنند و رتبهٔ جمعیتی یا سنجش توانایی نیستند. منبع چارچوب: ')+frameworkSource));
 return {title:t('Your archetype questionnaire report','گزارش پرسش‌نامهٔ کهن‌الگوهای تو'),lang:fa?'fa':'en',version,sections};
}

export function buildProfileAnalysis(bigFiveSession,journey,lang='en',interests=null){
  if(!journey)return buildInterestProfile(bigFiveSession,interests,lang);
  const {version,ranked,leading,tie,evidence,fa,t,number,name,rating}=journeyDetails(journey,lang);
  const model=reportModel(score(bigFiveSession.answers),lang);
  const recommendations=combinedPaths(bigFiveSession,journey,lang,interests);
  const comparisons=leading.map(theme=>{
    const [facetKey,enActivity,faActivity]=bridges[theme.id];
    const facet=model.facets.find(f=>f.key===facetKey);
    return {theme,facet,activity:fa?faActivity:enActivity};
  });
  const title=t('Your combined coaching review','مرور ترکیبی برای مربیگری');
  const sections=[section(t('Two views of one question','دو نگاه به یک پرسش'),
    t('The Big Five profile averages your answers about everyday habits from 1 to 5. '+(rating?'The archetype questionnaire averages your ratings of everyday preferences.':'Lantern Quest counts choices in a fictional garden.')+' This review keeps the scales separate and uses specific activities to compare the accounts.',
      'پنج ویژگی بزرگ، پاسخ‌هایت دربارهٔ عادت‌های روزمره را در مقیاس ۱ تا ۵ میانگین می‌گیرد. '+(rating?'پرسش‌نامهٔ کهن‌الگوها میانگین پاسخ‌هایت به ترجیح‌های روزمره را حساب می‌کند.':'سفر فانوس انتخاب‌هایت را در یک باغ خیالی می‌شمارد.')+' در این مرور، دو مقیاس جدا می‌مانند و با کمک فعالیت‌های مشخص مقایسه می‌شوند.'),
    t('Big Five session: '+(bigFiveSession.name||'—')+' · '+(bigFiveSession.id||'—'), 'جلسهٔ پنج ویژگی: '+(bigFiveSession.name||'—')+' · '+(bigFiveSession.id||'—')),
    t('Archetype session: '+(journey.name||'—')+' · '+(journey.id||'—'), 'آزمون کهن‌الگوها: '+(journey.name||'—')+' · '+(journey.id||'—')),
    tie)];
  sections.push(section(t('Career and education paths to explore','مسیرهای شغلی و تحصیلی برای بررسی'),
    recommendations.method,
    ...(recommendations.tie?[recommendations.tie]:[]),
    t('These are options to investigate. Compare them with your interests and actual work samples before choosing subjects or training. Academic and practical routes can lead to different roles within each group.',
      'این‌ها گزینه‌هایی برای بررسی هستند. پیش از انتخاب درس یا آموزش، آن‌ها را با علاقه‌ها و نمونه‌کار واقعی خودت مقایسه کن. مسیرهای دانشگاهی و عملی ممکن است به نقش‌های متفاوتی در هر گروه برسند.')));
  for(const path of recommendations.paths){
    sections.push(section(t('Proposed path · ','مسیر پیشنهادی · ')+path.name,
      t('Big Five evidence · ','شواهد پنج عامل · ')+path.reason,
      ...(path.interestReason?[path.interestReason]:[]),
      ...(path.archetypeReason?[path.archetypeReason]:[]),
      ...path.roles.slice(0,2).map(role=>role.name+' · '+role.task+' '+role.reason+' '+(role.interestReason||'')+' '+role.link),
      t('Subjects to explore · ','درس‌هایی برای بررسی · ')+path.subjects,
      t('Academic options · ','گزینه‌های دانشگاهی · ')+path.academic,
      t('Practical and vocational options · ','گزینه‌های عملی و فنی · ')+path.vocational,
      t('First activity · ','اولین فعالیت · ')+path.trial,
      path.caution));
  }
  if(interests)sections.push(...buildInterestAnalysis(interests,lang).sections.slice(0,4));
  sections.push(section(t('Five everyday habits','پنج عادت روزمره'),...model.traits.map(x=>x.name+' · '+number(x.value,2)+t(' / 5. ',' از ۵. ')+x.detail)));
  sections.push(section(rating?t('Your everyday preferences','ترجیح‌های روزمرهٔ تو'):t('What you chose in the garden','آنچه در باغ انتخاب کردی'),...leading.flatMap(theme=>[
    name(theme)+' · '+number(theme.score,rating?2:0)+(rating?t(' / 5. ',' از ۵. '):t(' story points. ',' امتیاز داستانی. '))+(fa?theme.descriptionFa:theme.description),...evidence(theme,1)]),
    t('Full theme scores: ','امتیاز همهٔ مضمون‌ها: ')+ranked.map(theme=>name(theme)+' '+number(theme.score,rating?2:0)).join(fa?'، ':', ')));
  if(rating)sections.push(section(t('How strongly these themes fit','این مضمون‌ها چقدر شبیه تو هستند'),
    t('The displayed theme averages are '+leading.map(theme=>name(theme)+' '+number(theme.score,2)+'/5').join(', ')+'. The comparisons below use a theme only when its average is at least 3.5. Lower averages call for open questions about context.',
      'میانگین مضمون‌های نمایش‌داده‌شده '+leading.map(theme=>name(theme)+' '+number(theme.score,2)+' از ۵').join('، ')+' است. مقایسه‌های بعدی فقط از مضمون با میانگین دست‌کم ۳٫۵ استفاده می‌کنند. با میانگین پایین‌تر بهتر است دربارهٔ موقعیت‌ها سؤال کنیم.')));
  const paths=[
    {title:t('Where the accounts converge','جایی که دو روایت هم‌جهت‌اند'),filter:v=>v>=3.5,
      entry:(a)=>t('Your archetype responses lean toward '+name(a.theme)+'. Your '+a.facet.name+' average ('+number(a.facet.value,1)+'/5) also leans toward '+a.activity+'. Recall a real moment when you used this approach. What outcome would an observer have seen?',
      'پاسخ‌هایت به مضمون «'+name(a.theme)+'» مربوط بودند. میانگین «'+a.facet.name+'» ('+number(a.facet.value,1)+' از ۵) نیز با «'+a.activity+'» هم‌جهت است. یک موقعیت واقعی را به یاد بیاور که این شیوه را به کار بردی. ناظر بیرونی چه نتیجه‌ای می‌دید؟'),
      empty:t('None of the three selected links has a facet average of 3.5 or higher. To explore a possible overlap, describe one recent occasion when you chose a similar action in everyday life.',
        'در سه پیوند بررسی‌شده هیچ میانگین زیرمقیاسی به ۳٫۵ نرسید. برای پیدا کردن هم‌پوشانی احتمالی موقعیت تازه‌ای را توصیف کن که در زندگی روزمره کاری مشابه انجام دادی.')},
    {title:t('Where the accounts pull apart','جایی که دو روایت تفاوت دارند'),filter:v=>v<=2.5,
      entry:(a)=>t('Your archetype responses lean toward '+name(a.theme)+', while the '+a.facet.name+' average of '+number(a.facet.value,1)+'/5 suggests '+a.activity+' may be less usual day to day. When does this description fit your everyday life, and when is it different? Test the same action in a familiar setting.',
        'پاسخ‌های کهن‌الگویی از «'+name(a.theme)+'» پشتیبانی می‌کنند، درحالی‌که میانگین «'+a.facet.name+'» برابر '+number(a.facet.value,1)+' از ۵ است و شاید «'+a.activity+'» در روزمره‌ات کمتر رخ دهد. چه وقت این توصیف با زندگی روزمره‌ات جور است و چه وقت متفاوت است؟ همان عمل را در محیطی آشنا بیازما.'),
      empty:t('None of these three links shows a clear opposite lean on the chosen facet. Look for exceptions anyway: when would you want a similar outcome but use a different approach at school or work?',
        'در این سه پیوند، زیرمقیاس انتخاب‌شده گرایش روشنی در جهت مخالف ندارد. بااین‌حال دنبال مثال متفاوت هم بگرد؛ چه زمانی در مدرسه یا پروژه نتیجه‌ای مشابه را می‌خواهی اما روش دیگری به کار می‌بری؟')},
    {title:t('Where context matters','جایی که شرایط مهم است'),filter:v=>v>2.5&&v<3.5,
      entry:(a)=>t(name(a.theme)+' raises a question about '+a.activity+'. Your '+a.facet.name+' score ('+number(a.facet.value,1)+'/5) lies near the midpoint. Compare two settings where you made different choices. Which deadline, resource or relationship changed what was practical?',
        '«'+name(a.theme)+'» پرسشی دربارهٔ «'+a.activity+'» پیش می‌آورد. امتیاز «'+a.facet.name+'» ('+number(a.facet.value,1)+' از ۵) به وسط نزدیک است. دو موقعیت با انتخاب‌های متفاوت را مقایسه کن. کدام مهلت، منبع یا رابطه روی آنچه شدنی بود اثر داشت؟'),
      empty:t('All three selected facets lean away from the midpoint. A change in audience, time or support can still alter how the behavior shows up.',
        'هر سه زیرمقیاس انتخاب‌شده از نقطهٔ میانی فاصله دارند. تغییر مخاطب، زمان یا حمایت هنوز می‌تواند بر بروز رفتار اثر بگذارد.')}
  ];
  for(const path of paths){
    const rows=comparisons.filter(x=>path.filter(x.facet.value)&&(!rating||x.theme.score>=3.5));
    const empty=rating?t('No displayed questionnaire theme has both an average of at least 3.5 and a Big Five facet in this comparison range. Look at the original answers and ask which situations might explain them.','هیچ‌یک از مضمون‌های نمایش‌داده‌شده هم میانگین دست‌کم ۳٫۵ و هم نمرهٔ زیرمقیاس پنج عامل در این محدوده را ندارد. پاسخ‌های اصلی را ببین و بپرس کدام موقعیت‌ها می‌توانند آن‌ها را توضیح دهند.'):path.empty;
    sections.push(section(path.title,...(rows.length?rows.map(path.entry):[empty])));
  }
  sections.push(section(t('Learning conditions to compare','دو روش یادگیری برای مقایسه'),
    t('Choose one small topic you need to learn and one question you should be able to answer afterward. Keep the topic, time limit and question the same for both attempts.',
      'یک موضوع کوچک برای یادگیری و یک سؤال که باید بعد از آن جواب بدهی انتخاب کن. موضوع، زمان و سؤال را برای هر دو آزمایش یکسان نگه دار.'),
    t('First attempt · '+name(leading[0])+'. '+bridges[leading[0].id][3],
      'آزمایش اول · '+name(leading[0])+'. '+bridges[leading[0].id][4]),
    t('Second attempt · '+name(leading[1])+'. '+bridges[leading[1].id][3],
      'آزمایش دوم · '+name(leading[1])+'. '+bridges[leading[1].id][4]),
    t('Answer the question without looking at your notes after each attempt. Compare accuracy, the effort it took to begin, and whether you wanted to keep going. Which detail of your Big Five profile would you revise after seeing the work?',
      'بعد از هر تلاش، بدون نگاه به یادداشت‌هایت به سؤال پاسخ بده. درستی پاسخ، زحمت شروع و تمایل به ادامه دادن را مقایسه کن. با دیدن نتیجه، کدام بخش توصیف پنج ویژگی را تغییر می‌دهی؟')));
  const role=recommendations.paths[0].roles[0];
  sections.push(section(t('A week of small experiments','یک هفته آزمایش کوچک'),
    t('Study · '+name(leading[0])+'. '+bridges[leading[0].id][3]+' Keep your work sample and note what held your attention.',
      'مطالعه · '+name(leading[0])+'. '+bridges[leading[0].id][4]+' نمونه‌کارت را نگه دار و بنویس چه چیزی توجهت را نگه داشت.'),
    t('Professional exploration · '+role.name+'. The selected career example suggests this task: '+role.task+' Compare it with the theme '+name(leading[1])+'. '+bridges[leading[1].id][3]+' After each, write which part you would repeat and what training you would need.',
      'اکتشاف شغلی · '+role.name+'. از میان نمونه‌های شغلی انتخاب‌شده این فعالیت را بررسی کن: '+role.task+' آن را با «'+name(leading[1])+'» مقایسه کن. '+bridges[leading[1].id][4]+' پس از هرکدام بنویس مایلی کدام بخش را تکرار کنی و به چه آموزشی نیاز داری.'),
    t('Coach conversation. Bring both samples to a 15-minute check-in. Name one action that matched the report, a counterexample and a change you want to try. Choose a date to review it.',
      'گفت‌وگو با مربی. هر دو نمونه را به یک مرور ۱۵ دقیقه‌ای بیاور. یک فعالیت همسو با گزارش، یک مثال متفاوت و یک تغییر برای آزمایش بعدی بگو. یک تاریخ برای مرور تعیین کن.')));
  sections.push(section(t('How the comparisons were made','مقایسه‌ها چگونه انجام شدند'),
    t('Each of the three displayed archetype themes is paired with one Big Five facet through an editorial activity prompt. Facet means of 3.5 or more prompt a convergence question, 2.5 or less a tension question, and values between them a context question. These cutoffs organize discussion. They are not population norms. Equal archetype scores may support other comparisons just as well.',
      'هر یک از سه مضمون نمایش‌داده‌شده از راه یک فعالیت پیشنهادی به یک زیرمقیاس پیوند خورده است. میانگین ۳٫۵ و بالاتر پرسش هم‌جهتی، ۲٫۵ و پایین‌تر پرسش تفاوت و مقدارهای بین آن دو پرسش وابسته به شرایط ایجاد می‌کند. این مرزها برای نظم دادن به گفت‌وگو انتخاب شده‌اند و هنجار جمعیتی نیستند. امتیازهای کهن‌الگویی برابر می‌توانند به همان اندازه موضوع مقایسه باشند.'),
    t('These archetype scores and their links to facets have no established predictive validity. Use your interests, feedback on actual work and access to learning opportunities when choosing a next step.',
      'اعتبار پیش‌بینی امتیازهای کهن‌الگویی یا پیوند آن‌ها با زیرمقیاس‌ها تأیید نشده است. برای انتخاب گام بعدی، علاقه، بازخورد دربارهٔ کار واقعی و فرصت‌های یادگیری در دسترس را در نظر بگیر.')));
  return {title,lang:fa?'fa':'en',version,bigFiveVersion:instrumentVersion,recommendationVersion,recommendations,sections};
}

function buildInterestProfile(bigFiveSession,interests,lang){
 validateInterest(interests);
 const fa=lang==='fa',t=(en,fa)=>lang==='fa'?fa:en;
 const model=reportModel(score(bigFiveSession.answers),lang);
 const recommendations=combinedPaths(bigFiveSession,null,lang,interests);
 const interest=buildInterestAnalysis(interests,lang);
 const sections=[section(t('Your personality and work interests','شخصیت و علاقه‌های کاری تو'),
  t('Big Five session: ','جلسهٔ پنج عامل: ')+(bigFiveSession.name||'')+' · '+(bigFiveSession.id||''),
  t('Imported interest result: ','نتیجهٔ علاقهٔ واردشده: ')+interests.name+' · '+interests.id,
  t('Interests help identify activities to explore. Big Five scores add questions about pace, social contact, structure and support. This report uses both views without turning them into a single personality score.',
   'علاقه‌ها به پیدا کردن فعالیت‌های قابل بررسی کمک می‌کنند. پنج عامل پرسش‌هایی دربارهٔ سرعت کار، ارتباط با دیگران، ساختار و حمایت اضافه می‌کند. این گزارش از هر دو نگاه استفاده می‌کند و آن‌ها را به یک امتیاز شخصیت تبدیل نمی‌کند.')),
  ...interest.sections.slice(0,4),
  section(t('Career and education paths to explore','مسیرهای شغلی و تحصیلی برای بررسی'),recommendations.method,...(recommendations.tie?[recommendations.tie]:[]))];
 for(const path of recommendations.paths)sections.push(section(t('Proposed path · ','مسیر پیشنهادی · ')+path.name,
  path.interestReason,
  t('Big Five evidence · ','شواهد پنج عامل · ')+path.reason,
  ...path.roles.slice(0,2).map(role=>role.name+' · '+role.task+' '+role.reason+' '+(role.interestReason||'')+' '+role.link),
  t('Subjects to explore · ','درس‌هایی برای بررسی · ')+path.subjects,
  t('Academic options · ','گزینه‌های دانشگاهی · ')+path.academic,
  t('Practical and vocational options · ','گزینه‌های عملی و فنی · ')+path.vocational,
  t('First activity · ','اولین فعالیت · ')+path.trial,path.caution));
 sections.push(section(t('Working conditions to discuss','شرایط کاری برای گفت‌وگو'),...model.traits.map(trait=>trait.name+' · '+trait.value.toFixed(2)+'/5. '+trait.detail)));
 sections.push(section(t('Next coaching conversation','گفت‌وگوی بعدی با مربی'),
  t('Pick one activity you want to try and one working condition you would want to adjust. Try a small sample, record what you enjoyed and what was difficult, then discuss the evidence with a teacher or coach.',
   'یک فعالیت برای امتحان کردن و یک شرط کاری که دوست داری تغییر بدهی انتخاب کن. نمونه‌ای کوچک را امتحان کن، چیزهای لذت‌بخش و دشوار را بنویس و بعد با معلم یا مربی دربارهٔ شواهد گفت‌وگو کن.'),
  t('The shortlist covers the app’s 24 example occupations. Explore the full official career list as well: ','فهرست برنامه ۲۴ شغل نمونه را پوشش می‌دهد. فهرست کامل رسمی را هم بررسی کن: ')+'https://onetinterestprofiler.org/'));
 return {title:t('Your career and education review','مرور مسیرهای شغلی و تحصیلی تو'),lang:fa?'fa':'en',recommendationVersion,recommendations,sections};
}
