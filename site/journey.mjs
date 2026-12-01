import {scenes,archetypes,scoreJourney,frameworkSource,journeyVersion} from './archetypes.mjs'
import {newJourney,loadDraft,saveDraft,finishJourney,journeyResults,legacyJourney,journeyStorageOK} from './journey-store.mjs'
import {downloadArchetypeReport} from './profile-reports.mjs'
import {scoreJourney as scoreLegacy} from './archetypes-v1.mjs'

let draft=loadDraft(),confirmNew=false,busy=false
export function resetJourneyView(){draft=null;confirmNew=false}
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function renderJourney(main,lang){
 const fa=lang==='fa',t=(en,fa)=>lang==='fa'?fa:en
 const text=value=>fa?value.fa:value.en
 const number=value=>Number(value).toLocaleString(fa?'fa-IR':'en')
 const button=(action,label,cls='secondary')=>'<button type="button" class="'+cls+'" data-quest="'+action+'">'+label+'</button>'
 const old=legacyJourney()
 const results=journeyResults()
 const completed=Boolean(draft&&draft.step===scenes.length&&!draft.answers.includes(null))
 const note=t('This original reflection game uses the twelve-archetype framework developed by Carol S. Pearson, drawing on Jung’s ideas. Scores describe your story choices; this game has no established measurement validity.','این بازی خودشناسی از چارچوب دوازده‌کهن‌الگویی کارول پیرسون با الهام از ایده‌های یونگ استفاده می‌کند. امتیازها مضمون انتخاب‌های داستانی تو را نشان می‌دهند؛ اعتبار سنجش پژوهشی این بازی بررسی نشده است.')
 const sceneCount=scenes.length
 const intro='<section class="sheet"><h2>'+t('Welcome to Lantern Garden','به باغ فانوس خوش آمدی')+'</h2><p>'+t('You and a small group of volunteers are preparing a community garden for an evening open day. The garden has paths, a workshop, a story wall and a festival area. An old decorative lantern is the symbol of the event.','تو و گروه کوچکی از داوطلب‌ها یک باغ عمومی را برای جشن عصر آماده می‌کنید. باغ مسیر پیاده‌روی، کارگاه، دیوار داستان و محل جشن دارد. یک فانوس قدیمی نماد این جشن است.')+'</p><p>'+t('Each scene gives you a fresh situation and three possible contributions. Imagine that each action is possible and safe. Choose what you would actually prefer to do. Your answers gradually light a mosaic; solving a factual riddle is never required.','هر صحنه یک موقعیت تازه و سه راه مشارکت دارد. فرض کن هر سه کار ممکن و امن‌اند. کاری را انتخاب کن که واقعاً ترجیح می‌دهی انجام بدهی. انتخاب‌هایت کم‌کم یک نقش روشن می‌سازند؛ برای پاسخ دادن نیازی به حل معمای دانشی نیست.')+'</p><p>'+number(sceneCount)+t(' scenes · Self-paced · You can review any answer',' صحنه · با سرعت خودت · می‌توانی پاسخ‌ها را مرور کنی')+'</p><p class="small">'+note+'</p></section>'
 let body=''
 if(!draft||confirmNew){
  body=intro+'<form id="journeyNameForm" class="sheet"><label class="formfield">'+t('Name this journey','نام این سفر')+'<input required maxlength="80" name="journeyName" dir="auto" autocomplete="off"></label><div class="actions"><button class="primary" type="submit">'+t('Enter the garden','ورود به باغ')+'</button>'+(draft?button('cancel',t('Return to current journey','برگشت به سفر فعلی')):'')+'</div><p class="small">'+t('Completed journeys stay in your results list when you start another.','وقتی سفر تازه‌ای شروع می‌کنی، سفرهای کامل‌شده در فهرست نتیجه‌ها می‌مانند.')+'</p></form>'
 }else if(!completed){
  const index=draft.step,s=scenes[index]
  body='<p class="session-title">'+esc(draft.name)+' · <bdi>'+esc(draft.id.slice(0,8))+'</bdi></p>'+board()+ '<form id="questForm" class="sheet"><div class="eyebrow">'+t('Scene ','صحنهٔ ')+number(index+1)+t(' of ',' از ')+number(sceneCount)+'</div><p class="scene-context">'+esc(fa?s.contextFa:s.contextEn)+'</p><fieldset class="quest-question"><legend>'+esc(text(s))+'</legend><div class="quest-choices">'+s.choices.map((choice,i)=>'<label><input required type="radio" name="questChoice" value="'+i+'" '+(draft.answers[index]===i?'checked':'')+'><span>'+esc(text(choice))+'</span></label>').join('')+'</div></fieldset><div class="actions">'+(index?button('back',t('Previous scene','صحنهٔ قبل')):'')+'<button class="primary" type="submit">'+(index===sceneCount-1?t('Reveal my themes','دیدن مضمون‌های من'):t('Light the next tile','روشن کردن خانهٔ بعدی'))+'</button></div></form><div class="actions">'+button('intro',t('Read the setting again','خواندن دوبارهٔ فضای داستان'))+button('new',t('Start another journey','شروع سفر دیگر'))+'</div><div id="setting"></div>'
 }else{
  const ranked=scoreJourney(draft.answers,journeyVersion),cut=ranked[2].score,tied=ranked.filter(a=>a.score===cut)
  body='<p class="session-title">'+esc(draft.name)+' · <bdi>'+esc(draft.id.slice(0,8))+'</bdi></p>'+board()+'<section class="sheet"><h2>'+t('Three leading themes','سه مضمون برجسته')+'</h2><p>'+note+'</p><p>'+t('Each main choice contributes 2 points and its related theme receives 1. All twelve themes have equal opportunities. Equal scores share a rank; their display order comes from the catalog.','هر انتخاب به مضمون اصلی ۲ امتیاز و به مضمون همراه ۱ امتیاز می‌دهد. هر دوازده مضمون فرصت یکسان دارند. امتیازهای برابر رتبهٔ مشترک دارند و ترتیب نمایششان از فهرست می‌آید.')+'</p>'+(tied.length>1?'<p class="notice">'+t('Tied at the third-place boundary: ','در مرز جایگاه سوم هم‌امتیازند: ')+tied.map(text).map(esc).join(' · ')+'</p>':'')+'</section>'+ranked.slice(0,3).map(a=>'<article class="sheet"><div class="eyebrow">'+esc(t(a.theme,a.themeFa))+' · '+number(a.score)+t(' story points',' امتیاز داستان')+'</div><h2>'+esc(text(a))+'</h2><p>'+esc(t(a.description,a.descriptionFa))+'</p><p>'+esc(t(a.prompt,a.promptFa))+'</p><details><summary>'+t('Choices behind this theme','انتخاب‌های پشت این مضمون')+'</summary>'+draft.answers.map((choice,i)=>({choice,i,c:scenes[i].choices[choice]})).filter(o=>o.c.primary===a.id||o.c.secondary===a.id).map(o=>'<p>'+t('Scene ','صحنهٔ ')+number(o.i+1)+' · '+esc(text(o.c))+' ('+number(o.c.primary===a.id?2:1)+')</p>').join('')+'</details></article>').join('')+'<section class="sheet"><h2>'+t('Your archetype report','گزارش کهن‌الگوهای تو')+'</h2><div class="actions">'+button('pdf',t('Download archetype PDF','دریافت PDF کهن‌الگوها'),'primary')+'<a class="secondary" href="#profile">'+t('Add to my profile','افزودن به پروفایل من')+'</a>'+button('review',t('Review choices','مرور انتخاب‌ها'))+button('new',t('New journey','سفر تازه'))+'</div><p id="journeyStatus" role="status"></p><details><summary>'+t('All twelve themes','هر دوازده مضمون')+'</summary>'+ranked.map(a=>'<p>'+esc(text(a))+' · '+number(a.score)+' — '+esc(t(a.description,a.descriptionFa))+'</p>').join('')+'</details></section>'
 }
 const archive=results.length?'<section class="sheet"><h2>'+t('Saved journeys','سفرهای ذخیره‌شده')+'</h2>'+results.map(result=>'<div class="session-row"><span>'+esc(result.name)+' · <bdi>'+esc(result.id.slice(0,8))+'</bdi></span><button class="secondary" data-journey="'+esc(result.id)+'">'+t('Open result','باز کردن نتیجه')+'</button></div>').join('')+'</section>':''
 let legacy=''
 if(old?.answers?.length===12&&old.answers.every(v=>Number.isInteger(v)&&v>=0&&v<3)){
  const legacyScores=scoreLegacy(old.answers)
  legacy='<details class="sheet"><summary>'+t('Earlier six-theme journey','سفر قبلی با شش مضمون')+'</summary><p>'+t('Your earlier result is preserved here with its original scoring. Complete the new journey to explore all twelve themes.','نتیجهٔ قبلی تو با روش امتیازدهی خودش اینجا نگه داشته شده است. برای بررسی هر دوازده مضمون، سفر تازه را کامل کن.')+'</p>'+legacyScores.slice(0,3).map(a=>'<p>'+esc(text(a))+' · '+number(a.score)+'</p>').join('')+'</details>'
 }
 main.innerHTML='<div class="wide quest"><div class="eyebrow">'+t('Story puzzle · Twelve archetypes','معمای داستانی · دوازده کهن‌الگو')+'</div><h1>'+t('Lantern Quest','سفر فانوس')+'</h1>'+body+archive+legacy+'<p class="small">'+(journeyStorageOK?t('Journeys are saved on this device. A profile can be sent to the administrator with your permission.','سفرها روی همین دستگاه ذخیره می‌شوند. با اجازهٔ تو می‌توان پروفایل را برای مدیر فرستاد.'):t('Browser storage is unavailable. Keep this tab open.','ذخیره در مرورگر ممکن نیست. این برگه را باز نگه دار.'))+'</p><details class="sheet"><summary>'+t('About the framework','دربارهٔ چارچوب')+'</summary><p>'+note+'</p><a target="_blank" rel="noreferrer" href="'+esc(frameworkSource)+'">'+t('Carol S. Pearson’s framework','چارچوب کارول پیرسون')+'</a></details></div>'
 function board(){
  const firstEmpty=draft.answers.indexOf(null),max=firstEmpty<0?sceneCount-1:firstEmpty
  return '<ol class="quest-board" aria-label="'+t('Journey progress','پیشرفت سفر')+'">'+scenes.map((_,i)=>'<li class="'+(draft.answers[i]!==null?'lit ':'')+(i===draft.step?'current':'')+'"><button type="button" data-scene="'+i+'" '+(i>max?'disabled':'')+' aria-label="'+t('Scene ','صحنهٔ ')+number(i+1)+'" '+(i===draft.step?'aria-current="step"':'')+'>'+(draft.answers[i]!==null?'✦':number(i+1))+'</button></li>').join('')+'</ol>'
 }
 function redraw(){saveDraft(draft);renderJourney(main,lang);main.focus();scrollTo(0,0)}
 main.querySelector('#journeyNameForm')?.addEventListener('submit',e=>{
  e.preventDefault()
  const input=e.target.elements.journeyName,name=input.value.trim()
  if(!name){input.setCustomValidity(t('Enter a journey name.','یک نام برای سفر بنویس.'));input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}
  draft=newJourney(name);confirmNew=false;redraw()
 })
 main.querySelector('#questForm')?.addEventListener('submit',e=>{
  e.preventDefault();draft.answers[draft.step]=Number(new FormData(e.target).get('questChoice'));draft.step++
  if(draft.step===sceneCount)finishJourney(draft)
  redraw()
 })
 main.querySelectorAll('[data-quest],[data-scene],[data-journey]').forEach(b=>b.onclick=async()=>{
  if(b.dataset.journey){draft={...results.find(r=>r.id===b.dataset.journey),step:sceneCount,started:true};confirmNew=false;redraw();return}
  if(b.dataset.scene!==undefined){draft.step=Number(b.dataset.scene);redraw();return}
  switch(b.dataset.quest){
   case 'back':draft.step--;redraw();break
   case 'intro':main.querySelector('#setting').innerHTML=intro;break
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
