import {questions,responseLabels,scoreJourney,getJourneyModel,frameworkSource,journeyVersion} from './archetypes.mjs'
import {newJourney,loadDraft,saveDraft,finishJourney,journeyResults,legacyJourney,journeyStorageOK} from './journey-store.mjs'
import {downloadArchetypeReport} from './profile-reports.mjs'
import {scoreJourney as scoreLegacy} from './archetypes-v1.mjs'

const pageSize=6
let draft=loadDraft(),confirmNew=false,busy=false
export function resetJourneyView(){draft=null;confirmNew=false}
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function renderJourney(main,lang){
 const fa=lang==='fa',t=(en,fa)=>lang==='fa'?fa:en
 const text=value=>fa?value.fa:value.en
 const number=value=>Number(value).toLocaleString(fa?'fa-IR':'en',{maximumFractionDigits:2})
 const button=(action,label,cls='secondary')=>'<button type="button" class="'+cls+'" data-quest="'+action+'">'+label+'</button>'
 const results=journeyResults(),old=legacyJourney()
 const rating=draft?.version===journeyVersion
 const complete=draft&&(rating?draft.step===questions.length:!draft.answers.includes(null))
 const labels=responseLabels[fa?'fa':'en']
 const note=t('This questionnaire explores twelve archetypal themes using original statements inspired by Carol S. Pearson’s framework. Its scores are reflection prompts with no established measurement validity.','این پرسش‌نامه با جمله‌های تازه و الهام از چارچوب کارول پیرسون دوازده مضمون کهن‌الگویی را بررسی می‌کند. اعتبار سنجش پژوهشی امتیازها بررسی نشده است؛ از آن‌ها برای فکر کردن و گفت‌وگو کمک بگیر.')
 const instructions='<section class="sheet"><h2>'+t('How to answer','چطور پاسخ بدهی')+'</h2><p>'+t('Think about how you usually are over the past few months. For each statement, choose how much it sounds like you. You can think about school, work, home, friendships or hobbies.','به رفتار معمول خودت در چند ماه گذشته فکر کن. برای هر جمله بگو چقدر شبیه توست. می‌توانی درس، کار، خانه، دوستی‌ها یا سرگرمی‌هایت را در نظر بگیری.')+'</p><p>'+t('For example, “I enjoy trying a new activity.” Choose “Very much like me” if this usually fits you, or “Not like me” if it usually does not. All five answers are equally acceptable.','مثلاً برای «از امتحان کردن یک فعالیت تازه لذت می‌برم»، اگر معمولاً این‌طور هستی «خیلی شبیه من است» را انتخاب کن و اگر معمولاً این‌طور نیستی «شبیه من نیست» را بزن. هر پنج پاسخ پذیرفتنی‌اند.')+'</p><p>'+t('There are 36 short statements, six per page. Pick one answer for each. You can go back, pause and return on this browser.','۳۶ جملهٔ کوتاه هست؛ در هر صفحه شش جمله. برای هرکدام یک پاسخ انتخاب کن. می‌توانی برگردی، استراحت کنی و بعد با همین مرورگر ادامه بدهی.')+'</p></section>'
 let body=''
 if(!draft||confirmNew){
  body=instructions+'<form id="journeyNameForm" class="sheet"><label class="formfield">'+t('Name this assessment','نام این آزمون')+'<input required maxlength="80" name="journeyName" dir="auto" autocomplete="off"></label><div class="actions"><button class="primary" type="submit">'+t('Start questionnaire','شروع پرسش‌نامه')+'</button>'+(draft?button('cancel',t('Return to current result','برگشت به نتیجهٔ فعلی')):'')+'</div><p class="small">'+t('Earlier completed results stay in the list below.','نتیجه‌های کامل‌شدهٔ قبلی در فهرست پایین می‌مانند.')+'</p></form>'
 }else if(!complete){
  const page=Math.floor(draft.step/pageSize),start=page*pageSize,count=draft.answers.filter(a=>a!==null).length
  body='<p class="session-title">'+esc(draft.name)+'</p><section class="sheet"><div class="score"><strong>'+t('Page ','صفحهٔ ')+number(page+1)+t(' of 6',' از ۶')+'</strong><span id="archetypeCount">'+number(count)+' / '+number(questions.length)+'</span></div><div class="meter"><b style="width:'+count/questions.length*100+'%"></b></div></section><p>'+t('How much is each statement like you? Think about your usual self in recent months.','هر جمله چقدر شبیه توست؟ به رفتار معمول خودت در چند ماه گذشته فکر کن.')+'</p><form id="questForm" class="sheet">'+questions.slice(start,start+pageSize).map((q,i)=>'<fieldset class="question"><legend><span class="number">'+number(start+i+1)+'</span>'+esc(text(q))+'</legend><div class="options">'+labels.map((label,k)=>'<label><input required type="radio" name="archetype'+(start+i)+'" value="'+(k+1)+'" '+(draft.answers[start+i]===k+1?'checked':'')+'><span>'+label+'</span></label>').join('')+'</div></fieldset>').join('')+'<div class="actions">'+(start?button('back',t('Previous page','صفحهٔ قبل')):'')+'<button class="primary" type="submit">'+(start+pageSize===questions.length?t('View my results','دیدن نتیجهٔ من'):t('Next page','صفحهٔ بعد'))+'</button></div></form><details class="sheet"><summary>'+t('Show instructions','نمایش راهنما')+'</summary>'+instructions+'</details>'
 }else{
  const catalog=getJourneyModel(draft.version),isRating=catalog.format==='rating',ranked=scoreJourney(draft.answers,draft.version),boundary=ranked[2].score,tied=ranked.filter(a=>a.score===boundary)
  const scoreText=a=>number(a.score)+(isRating?t(' / 5',' از ۵'):t(' story points',' امتیاز داستانی'))
  body='<p class="session-title">'+esc(draft.name)+' · <bdi>'+esc(draft.id.slice(0,8))+'</bdi></p><section class="sheet"><h2>'+t('Your leading themes','مضمون‌های برجستهٔ تو')+'</h2><p>'+note+'</p><p>'+(isRating?t('Each theme is the average of three answers on a 1–5 scale. Scores with the same value share a rank. A tie is displayed in catalog order.','هر مضمون میانگین سه پاسخ در مقیاس ۱ تا ۵ است. امتیازهای برابر هم‌رتبه‌اند و به ترتیب فهرست نمایش داده می‌شوند.'):t('This is an earlier story result, shown with its original scoring.','این نتیجهٔ نسخهٔ داستانی قبلی است و با امتیازدهی اصلی خودش نمایش داده می‌شود.'))+'</p>'+(isRating&&ranked[0].score<=3?'<p class="notice">'+t('Even the highest average is at or below 3. These rankings compare your answers with each other; the descriptions may fit only a little.','حتی بالاترین میانگین ۳ یا کمتر است. این رتبه‌ها فقط پاسخ‌هایت را با هم مقایسه می‌کنند؛ ممکن است توصیف‌ها تنها کمی شبیه تو باشند.')+'</p>':'')+(tied.length>1?'<p class="notice">'+t('Tied at the third-place boundary: ','در مرز جایگاه سوم هم‌امتیازند: ')+tied.map(text).map(esc).join(' · ')+'</p>':'')+'</section>'+ranked.slice(0,3).map(a=>'<article class="sheet"><div class="eyebrow">'+esc(t(a.theme,a.themeFa))+' · '+scoreText(a)+'</div><h2>'+esc(text(a))+'</h2><p>'+esc(t(a.description,a.descriptionFa))+'</p><p>'+esc(t(a.prompt,a.promptFa))+'</p><details><summary>'+t('Answers behind this theme','پاسخ‌های پشت این مضمون')+'</summary>'+a.contributions.map(c=>{
    if(isRating)return '<p>'+esc(text(catalog.questions[c.questionIndex]))+' · '+labels[c.response-1]+'</p>'
    return '<p>'+esc(text(catalog.scenes[c.sceneIndex].choices[c.choiceIndex]))+' · '+number(c.points)+'</p>'
   }).join('')+'</details></article>').join('')+'<section class="sheet"><h2>'+t('Your archetype report','گزارش کهن‌الگوهای تو')+'</h2><div class="actions">'+button('pdf',t('Download archetype PDF','دریافت PDF کهن‌الگوها'),'primary')+'<a class="secondary" href="#profile">'+t('Add to my profile','افزودن به پروفایل من')+'</a>'+(isRating?button('review',t('Review answers','مرور پاسخ‌ها')):'')+button('new',t('New questionnaire','پرسش‌نامهٔ تازه'))+'</div><p id="journeyStatus" role="status"></p><details><summary>'+t('All twelve themes','هر دوازده مضمون')+'</summary>'+ranked.map(a=>'<p>'+esc(text(a))+' · '+scoreText(a)+' — '+esc(t(a.description,a.descriptionFa))+'</p>').join('')+'</details></section>'
 }
 const archive=results.length?'<section class="sheet"><h2>'+t('Saved archetype results','نتیجه‌های ذخیره‌شدهٔ کهن‌الگوها')+'</h2>'+results.map(result=>'<div class="session-row"><span>'+esc(result.name)+' · <bdi>'+esc(result.id.slice(0,8))+'</bdi> · '+(result.version===journeyVersion?t('Questionnaire','پرسش‌نامه'):t('Earlier story','داستان قبلی'))+'</span><button class="secondary" data-journey="'+esc(result.id)+'">'+t('Open result','باز کردن نتیجه')+'</button></div>').join('')+'</section>':''
 let legacy=''
 if(old?.answers?.length===12&&old.answers.every(v=>Number.isInteger(v)&&v>=0&&v<3)){
  legacy='<details class="sheet"><summary>'+t('Earlier six-theme result','نتیجهٔ قبلی با شش مضمون')+'</summary>'+scoreLegacy(old.answers).slice(0,3).map(a=>'<p>'+esc(text(a))+' · '+number(a.score)+'</p>').join('')+'</details>'
 }
 main.innerHTML='<div class="wide"><div class="eyebrow">'+t('Everyday preferences · Twelve archetypes','ترجیح‌های روزمره · دوازده کهن‌الگو')+'</div><h1>'+t('Archetype questionnaire','پرسش‌نامهٔ کهن‌الگوها')+'</h1>'+body+archive+legacy+'<p class="small">'+(journeyStorageOK?t('Progress is saved on this device. You can share a completed profile with the administrator.','پیشرفت روی همین دستگاه ذخیره می‌شود. می‌توانی پروفایل کامل را با مدیر در میان بگذاری.'):t('Browser storage is unavailable. Keep this tab open.','ذخیره در مرورگر ممکن نیست. این برگه را باز نگه دار.'))+'</p><details class="sheet"><summary>'+t('About these themes','دربارهٔ این مضمون‌ها')+'</summary><p>'+note+'</p><a target="_blank" rel="noreferrer" href="'+esc(frameworkSource)+'">'+t('Carol S. Pearson’s framework','چارچوب کارول پیرسون')+'</a></details></div>'
 function redraw(){if(rating)saveDraft(draft);renderJourney(main,lang);main.focus();scrollTo(0,0)}
 main.querySelector('#journeyNameForm')?.addEventListener('submit',e=>{
  e.preventDefault();const input=e.target.elements.journeyName,name=input.value.trim()
  if(!name){input.setCustomValidity(t('Enter a name.','یک نام بنویس.'));input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}
  draft=newJourney(name);confirmNew=false;saveDraft(draft);renderJourney(main,lang);main.focus()
 })
 main.querySelector('#questForm')?.addEventListener('change',e=>{
  if(!e.target.matches('input[type=radio]'))return
  draft.answers[Number(e.target.name.slice(9))]=Number(e.target.value);saveDraft(draft)
  const count=draft.answers.filter(a=>a!==null).length
  main.querySelector('#archetypeCount').textContent=number(count)+' / '+number(questions.length)
  main.querySelector('.meter b').style.width=count/questions.length*100+'%'
 })
 main.querySelector('#questForm')?.addEventListener('submit',e=>{
  e.preventDefault();draft.step=Math.min(questions.length,draft.step+pageSize)
  if(draft.step===questions.length)finishJourney(draft)
  redraw()
 })
 main.querySelectorAll('[data-quest],[data-journey]').forEach(b=>b.onclick=async()=>{
  if(b.dataset.journey){draft={...results.find(r=>r.id===b.dataset.journey),step:questions.length,started:true};confirmNew=false;renderJourney(main,lang);main.focus();return}
  switch(b.dataset.quest){
   case 'back':draft.step=Math.max(0,draft.step-pageSize);redraw();break
   case 'new':confirmNew=true;renderJourney(main,lang);break
   case 'cancel':confirmNew=false;renderJourney(main,lang);break
   case 'review':draft.step=0;redraw();break
   case 'pdf':
    if(busy)return
    busy=true;b.disabled=true
    try{await downloadArchetypeReport(draft,lang)}catch{const status=main.querySelector('#journeyStatus');if(status)status.textContent=t('The PDF could not be created. Try again.','PDF ساخته نشد. دوباره تلاش کن.')}finally{busy=false;b.disabled=false}
    break
  }
 })
}
