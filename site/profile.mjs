import {sessions} from './sessions.mjs'
import {journeyResults} from './journey-store.mjs'
import {profiles,saveProfileSnapshot,updateProfile,profileStorageOK} from './profile-store.mjs'
import {buildProfileAnalysis} from './profile-analysis.mjs'
import {downloadArchetypeReport,downloadProfileReport} from './profile-reports.mjs'
import {downloadReport} from './reports.mjs'
import {score} from './assessment.mjs'
import {saveProfile} from './profile-cloud.mjs'

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let selectedId='',busy=false
export function analysisSections(analysis){
 return analysis.sections.map(section=>'<section class="sheet"><h2>'+esc(section.title)+'</h2>'+section.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'</section>').join('')
}
export function renderProfile(main,lang){
 const t=(en,fa)=>lang==='fa'?fa:en
 const big=sessions().filter(s=>s.complete&&s.name?.trim()),journeys=journeyResults(),saved=profiles()
 const selected=saved.find(p=>p.id===selectedId)||saved[0]
 selectedId=selected?.id||''
 const label=r=>esc(r.name)+' · '+esc(r.id.slice(0,8))
 const option=r=>'<option value="'+esc(r.id)+'">'+label(r)+'</option>'
 const create=big.length&&journeys.length?
 '<form id="profileForm" class="sheet"><h2>'+t('Create a profile from two results','ساخت پروفایل از دو نتیجه')+'</h2><p>'+t('Choose results belonging to the same person. This creates a named snapshot so later attempts keep their own results.','نتیجه‌های یک نفر را انتخاب کن. یک نسخه با نام مشخص ساخته می‌شود تا نتیجهٔ تلاش‌های بعدی جدا بماند.')+'</p><label class="formfield">'+t('Profile name','نام پروفایل')+'<input name="profileName" required maxlength="80" dir="auto"></label><label class="formfield">'+t('Big Five session','جلسهٔ پنج عامل شخصیت')+'<select required name="bigFive">'+big.map(option).join('')+'</select></label><label class="formfield">'+t('Archetype result','نتیجهٔ کهن‌الگوها')+'<select required name="journey">'+journeys.map(option).join('')+'</select></label><label class="check"><input type="checkbox" required>'+t('Both results belong to the same person.','هر دو نتیجه مربوط به یک نفر هستند.')+'</label><button class="primary" type="submit">'+t('Create profile','ساخت پروفایل')+'</button></form>':
 '<section class="sheet"><h2>'+t('Build your profile','پروفایل خودت را بساز')+'</h2><p>'+t('Complete one Big Five assessment and one archetype questionnaire to create a combined profile.','برای ساخت پروفایل ترکیبی، یک آزمون پنج عامل شخصیت و یک پرسش‌نامهٔ کهن‌الگوها را کامل کن.')+'</p><div class="actions"><a class="secondary" href="#assessment">'+t('Big Five assessment','آزمون پنج عامل')+'</a><a class="secondary" href="#journey">'+t('Archetypes','کهن‌الگوها')+'</a></div></section>'
 let result=''
 if(selected){
  const analysis=buildProfileAnalysis(selected.bigFive,selected.journey,lang)
  result='<section class="sheet"><h2>'+esc(selected.name)+'</h2><p>'+t('Profile reference','شناسهٔ پروفایل')+' · <bdi>'+esc(selected.id)+'</bdi></p><p>'+t('Big Five','پنج عامل')+' · '+label(selected.bigFive)+'</p><p>'+t('Archetypes','کهن‌الگوها')+' · '+label(selected.journey)+'</p><div class="actions"><button class="secondary" data-profile="bigPdf">'+t('Big Five PDF','PDF پنج عامل')+'</button><button class="secondary" data-profile="archetypePdf">'+t('Archetype PDF','PDF کهن‌الگوها')+'</button><button class="primary" data-profile="combinedPdf">'+t('Career & education PDF','PDF مسیرهای شغلی و تحصیلی')+'</button></div></section>'+analysisSections(analysis)+'<section class="sheet"><h2>'+t('Administrator review','بررسی مدیر')+'</h2>'+(selected.cloudSaved?'<p>'+t('This profile was saved for the administrator. A private copy contains both completed tests and their reports.','این پروفایل برای مدیر ذخیره شد. نسخهٔ خصوصی شامل هر دو آزمون کامل و گزارش‌های آن‌هاست.')+'</p>':'<form id="profileShareForm"><p>'+t('Save this named profile, both sets of original answers and reports in the private database for the main coach to review.','این پروفایل با نامش، پاسخ‌های اصلی هر دو آزمون و گزارش‌ها را در پایگاه دادهٔ خصوصی برای بررسی مربی اصلی ذخیره کن.')+'</p><label class="check"><input type="checkbox" required>'+t('I agree to send both results to the administrator.','موافقم هر دو نتیجه برای مدیر فرستاده شود.')+'</label><button class="primary" type="submit">'+t('Save profile for review','ذخیرهٔ پروفایل برای بررسی')+'</button></form>')+'<p role="status" id="profileStatus"></p></section>'
 }
 main.innerHTML='<div class="wide"><div class="eyebrow">'+t('Coaching · Study · Work','مربیگری · تحصیل · کار')+'</div><h1>'+t('My profile','پروفایل من')+'</h1><p class="lede">'+t('Connect your Big Five and archetype results to explore career and education paths. Each proposal includes reasons, subjects, training options and a first activity.','با کنار هم گذاشتن نتیجهٔ پنج عامل و کهن‌الگوها، مسیرهای شغلی و تحصیلی را بررسی کن. هر پیشنهاد دلیل، درس‌های مرتبط، گزینه‌های آموزشی و یک فعالیت آغازین دارد.')+'</p>'+create+(saved.length?'<section class="sheet"><label class="formfield">'+t('Open a saved profile','باز کردن پروفایل ذخیره‌شده')+'<select id="profileSelect">'+saved.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===selectedId?'selected':'')+'>'+label(p)+'</option>').join('')+'</select></label></section>':'')+result+'<p class="small">'+(profileStorageOK?t('Local profiles stay on this device. Use administrator review to save a private server copy.','پروفایل محلی روی همین دستگاه می‌ماند. برای ذخیرهٔ نسخهٔ خصوصی در سرور، آن را برای بررسی مدیر بفرست.'):t('Browser storage is unavailable. Keep this tab open.','ذخیره در مرورگر ممکن نیست. این برگه را باز نگه دار.'))+'</p></div>'
 main.querySelector('#profileSelect')?.addEventListener('change',e=>{selectedId=e.target.value;renderProfile(main,lang)})
 main.querySelector('#profileForm')?.addEventListener('submit',e=>{
  e.preventDefault()
  const form=e.target,name=form.elements.profileName.value.trim()
  if(!name){form.elements.profileName.setCustomValidity(t('Enter a name.','نامی بنویس.'));form.elements.profileName.reportValidity();form.elements.profileName.oninput=()=>form.elements.profileName.setCustomValidity('');return}
  const profile=saveProfileSnapshot(name,big.find(b=>b.id===form.elements.bigFive.value),journeys.find(j=>j.id===form.elements.journey.value))
  selectedId=profile.id;renderProfile(main,lang)
 })
 async function action(button,fn){
  if(busy)return
  busy=true;button.disabled=true
  try{await fn()}catch{const status=main.querySelector('#profileStatus');if(status)status.textContent=t('Could not finish this action. Check your connection and try again.','این کار انجام نشد. ارتباط را بررسی کن و دوباره تلاش کن.')}finally{busy=false;button.disabled=false}
 }
 main.querySelector('#profileShareForm')?.addEventListener('submit',e=>{
  e.preventDefault();action(e.submitter,async()=>{
   await saveProfile(selected,true)
   selected.cloudSaved=true;updateProfile(selected);renderProfile(main,lang)
  })
 })
 main.querySelectorAll('[data-profile]').forEach(button=>button.onclick=()=>action(button,async()=>{
  if(button.dataset.profile==='bigPdf')await downloadReport(score(selected.bigFive.answers),false,{...selected.bigFive,lang})
  if(button.dataset.profile==='archetypePdf')await downloadArchetypeReport(selected.journey,lang)
  if(button.dataset.profile==='combinedPdf')await downloadProfileReport(selected.bigFive,selected.journey,lang)
 }))
}
