import {buildProfileAnalysis} from './profile-analysis.mjs'
import {listAdminProfiles,readAdminProfile,deleteAdminProfile} from './profile-cloud.mjs'
import {analysisSections} from './profile.mjs'
import {downloadArchetypeReport,downloadProfileReport,downloadInterestReport} from './profile-reports.mjs'
import {downloadReport} from './reports.mjs'
import {score,items} from './assessment.mjs'
import {itemsFa} from './items-fa.mjs'
import {getJourneyModel} from './archetypes.mjs'
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export async function renderAdminProfiles(main,lang){
 const t=(en,fa)=>lang==='fa'?fa:en
 const entries=await listAdminProfiles()
 if(location.hash!=='#coach')return
 main.innerHTML='<div class="wide"><div class="eyebrow">'+t('Administrator','مدیر')+'</div><h1>'+t('Saved profiles','پروفایل‌های ذخیره‌شده')+'</h1><div class="actions"><a class="secondary" href="#profile">'+t('My local profiles','پروفایل‌های محلی من')+'</a><button class="secondary" id="backToInbox">'+t('Back to coach workspace','برگشت به فضای مربی')+'</button></div><section class="sheet">'+(entries.length?entries.map(p=>'<div class="session-row"><span>'+esc(p.name)+' · <bdi>'+esc(p.id.slice(0,8))+'</bdi></span><button class="secondary" data-admin-profile="'+esc(p.id)+'">'+t('Open profile','باز کردن پروفایل')+'</button></div>').join(''):t('No profiles have been submitted.','هنوز پروفایلی فرستاده نشده است.'))+'</section><div id="adminProfileResult"></div><p id="adminProfileStatus" role="status"></p></div>'
 main.querySelector('#backToInbox').onclick=()=>window.dispatchEvent(new HashChangeEvent('hashchange'))
 main.querySelectorAll('[data-admin-profile]').forEach(button=>button.onclick=async()=>{
  button.disabled=true
  try{
   const profile=await readAdminProfile(button.dataset.adminProfile)
   if(location.hash!=='#coach'||!main.querySelector('#adminProfileResult'))return
   const report=profile.reports[lang==='fa'?'fa':'en']
   const big=profile.bigFive,journey=profile.journey
   const catalog=journey?getJourneyModel(journey.version):null
   const originalAnswers=(journey?.answers||[]).map((answer,i)=>{
    if(catalog.format==='rating')return '<li>'+esc(lang==='fa'?catalog.questions[i].fa:catalog.questions[i].en)+' · '+esc(catalog.responseLabels[lang==='fa'?'fa':'en'][answer-1])+' ('+answer+'/5)</li>'
    return '<li>'+esc(lang==='fa'?catalog.scenes[i].fa:catalog.scenes[i].en)+'<p>'+esc(lang==='fa'?catalog.scenes[i].choices[answer].fa:catalog.scenes[i].choices[answer].en)+'</p></li>'
   }).join('')
   const container=main.querySelector('#adminProfileResult')
   container.innerHTML='<section class="sheet"><h2>'+esc(profile.name)+'</h2><p><bdi>'+esc(profile.id)+'</bdi></p><p>'+t('Big Five','پنج عامل')+' · '+esc(big.name)+' · <bdi>'+esc(big.id)+'</bdi></p>'+(journey?'<p>'+t('Archetype result','نتیجهٔ کهن‌الگوها')+' · '+esc(journey.name)+' · <bdi>'+esc(journey.id)+'</bdi></p>':'')+(profile.interests?'<p>'+t('Imported work interests','علاقه‌های کاری واردشده')+' · '+esc(profile.interests.name)+'</p>':'')+'<div class="actions"><button class="secondary" data-admin-pdf="big">'+t('Big Five PDF','PDF پنج عامل')+'</button>'+(journey?'<button class="secondary" data-admin-pdf="journey">'+t('Archetype PDF','PDF کهن‌الگوها')+'</button>':'')+(profile.interests?'<button class="secondary" data-admin-pdf="interests">'+t('Work interests PDF','PDF علاقه‌های کاری')+'</button>':'')+'<button class="primary" data-admin-pdf="profile">'+t('Combined PDF','PDF ترکیبی')+'</button></div></section><details class="sheet"><summary>'+t('Original Big Five answers','پاسخ‌های اصلی پنج عامل')+'</summary><ol>'+big.answers.map((answer,i)=>'<li>'+esc(lang==='fa'?itemsFa[i]:items[i].text)+' · '+answer+' / 5</li>').join('')+'</ol></details>'+(journey?'<details class="sheet"><summary>'+t('Original archetype answers','پاسخ‌های اصلی کهن‌الگوها')+'</summary><ol>'+originalAnswers+'</ol></details>':'')+(report.archetype?'<details class="sheet"><summary>'+esc(report.archetype.title)+'</summary>'+analysisSections(report.archetype)+'</details>':'')+(report.interests?'<details class="sheet"><summary>'+esc(report.interests.title)+'</summary>'+analysisSections(report.interests)+'</details>':'')+analysisSections(buildProfileAnalysis(big,journey,lang,profile.interests))+'<section class="sheet"><button class="secondary" id="confirmProfileDelete">'+t('Delete this saved profile','پاک کردن این پروفایل ذخیره‌شده')+'</button><div id="profileDeleteChoice"></div></section>'
   container.querySelector('#confirmProfileDelete').onclick=()=>{
    container.querySelector('#profileDeleteChoice').innerHTML='<p>'+t('Permanently delete this profile and its archived results and reports? Separate submissions are managed in their own inbox.','این پروفایل و نتیجه‌ها و گزارش‌های بایگانی‌شدهٔ آن برای همیشه پاک شوند؟ ارسال‌های جداگانه در صندوق خودشان مدیریت می‌شوند.')+'</p><button class="primary" id="deleteProfileNow">'+t('Delete permanently','پاک کردن همیشگی')+'</button>'
    container.querySelector('#deleteProfileNow').onclick=async e=>{
     e.target.disabled=true
     try{await deleteAdminProfile(profile.id);await renderAdminProfiles(main,lang)}catch{const status=main.querySelector('#adminProfileStatus');if(status)status.textContent=t('Deletion failed. Try again.','پاک نشد. دوباره تلاش کن.');e.target.disabled=false}
    }
   }
   container.querySelectorAll('[data-admin-pdf]').forEach(b=>b.onclick=async()=>{
    b.disabled=true
    try{
     if(b.dataset.adminPdf==='big')await downloadReport(score(big.answers),false,{...big,lang})
     if(b.dataset.adminPdf==='journey')await downloadArchetypeReport(journey,lang)
     if(b.dataset.adminPdf==='interests')await downloadInterestReport(profile.interests,lang)
     if(b.dataset.adminPdf==='profile')await downloadProfileReport(big,journey,lang,profile.interests)
    }catch{const status=main.querySelector('#adminProfileStatus');if(status)status.textContent=t('Could not create the PDF. Try again.','PDF ساخته نشد. دوباره تلاش کن.')}finally{b.disabled=false}
   })
  }catch{const status=main.querySelector('#adminProfileStatus');if(status)status.textContent=t('Could not open this profile. Verify coach access and try again.','پروفایل باز نشد. دسترسی مربی را تأیید کن و دوباره تلاش کن.')}finally{button.disabled=false}
 })
}
