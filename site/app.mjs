import {renderInterests} from './interest-page.mjs'
import {clearInterests} from './interest-store.mjs'
import {renderProfile} from './profile.mjs'
import {renderAdminProfiles} from './profile-admin.mjs'
import {clearJourneys} from './journey-store.mjs'
import {clearProfiles} from './profile-store.mjs'
import {renderJourney,resetJourneyView} from './journey.mjs'
import {items,score} from './assessment.mjs'
import {itemsFa} from './items-fa.mjs'
import {reportModel,downloadReport} from './reports.mjs'
import {createReceipt,saveAssessment,deleteAssessment,loadAssessmentRecord} from './cloud.mjs'
import {submitCompletedForm,readAdminForm,createCoachWorkspace,getCoachInvite,submitToCoach,listCoachReports,readCoachReport,deleteCoachReport} from './coach-cloud.mjs'
import {newSession,initialSession,openSession,sessions,saveSession,clearSessions,storageOK} from './sessions.mjs'
import {drawTerrain} from './terrain.mjs'

const main=document.querySelector('main'), dialog=document.querySelector('dialog'), pageSize=10
let lang='en'
try{if(localStorage.getItem('trait-atlas:language')==='fa')lang='fa'}catch{}
let state=initialSession(),adminInbox=false,coachCode='',inviteCode='',documents=[],pending=false,notice=''
const t=(en,fa)=>lang==='fa'?fa:en
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const number=n=>Number(n).toLocaleString(lang==='fa'?'fa-IR':'en-US',{maximumFractionDigits:2})
const date=s=>new Date(s).toLocaleDateString(lang==='fa'?'fa-IR':'en-US',{year:'numeric',month:'short',day:'numeric'})
const title=s=>s.name||t('Earlier session','جلسهٔ قبلی')
const short=id=>'<bdi>'+esc(id.slice(0,8))+'</bdi>'
const ref=s=>esc(title(s))+' · '+short(s.id)
const answered=s=>s.answers.filter(Boolean).length
const button=(action,label,cls='secondary')=>'<button type="button" class="'+cls+'" data-action="'+action+'">'+label+'</button>'
const link=(page,label,cls='link')=>'<a class="'+cls+'" href="#'+page+'">'+label+'</a>'
const heading=(tag,header)=>'<div class="eyebrow">'+tag+'</div><h1>'+header+'</h1>'
const wrap=html=>'<div class="wide">'+html+'</div>'
const field=(id,label,attrs)=>'<label class="formfield">'+label+'<input id="'+id+'" '+attrs+'></label>'
const submit=label=>'<button class="primary" type="submit">'+label+'</button>'
const options=()=>lang==='fa'?['اصلاً شبیه من نیست','چندان شبیه من نیست','نه شبیه من است نه دور از من','تا حد زیادی شبیه من است','کاملاً شبیه من است']:['Very inaccurate','Moderately inaccurate','Neither inaccurate nor accurate','Moderately accurate','Very accurate']
function modal(html){document.querySelector('#dialogContent').innerHTML=html;if(!dialog.open)dialog.showModal()}
function go(page){if(location.hash==='#'+page)render();else location.hash=page}
function activeInvite(){
 const hash=location.hash.slice(1)
 return hash.startsWith('invite/')?hash.slice(7):''
}
function nameForm(invite='',existing=null){
 const why=invite?t('This invitation connects this session to a coach. After you finish, you choose whether to send a report.','این دعوت‌نامه جلسه را به مربی وصل می‌کند. در پایان خودت تصمیم می‌گیری که گزارش را برای مربی بفرستی.'):
 t('Choose a label you will recognize later. A nickname or a project name works.','نامی انتخاب کن که بعداً یادت بماند؛ مثلاً نام مستعار یا اسم پروژه.')
 return '<form id="sessionForm" class="sheet" data-invite="'+esc(invite)+'" data-existing="'+esc(existing?.id)+'"><h2>'+t('Name your session','برای جلسه نام بگذار')+'</h2><p>'+why+'</p>'+field('sessionName',t('Session name','نام جلسه'),'maxlength="80" required autocomplete="off" dir="auto" value="'+esc(existing?.name)+'"')+submit(t('Continue','ادامه'))+'</form>'
}
function chrome(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr'
 document.querySelector('nav').innerHTML=[['overview',t('Overview','خانه')],['sessions',t('My sessions','جلسه‌های من')],['assessment',t('Assessment','آزمون')],['reports',t('Results','نتیجه‌ها')],['interests',t('Work interests','علاقه‌های کاری')],['journey',t('Archetypes','کهن‌الگوها')],['profile',t('My profile','پروفایل من')],['coach',t('Coach','مربی')]].map(([id,label])=>link(id,label,'')).join('')
 const l=document.querySelector('#language');l.textContent=t('فارسی','English');l.lang=t('fa','en')
 document.querySelector('.skip').textContent=t('Skip to content','رفتن به محتوای اصلی')
 document.querySelector('nav').ariaLabel=t('Workspace','بخش‌های برنامه')
 document.querySelector('.close').ariaLabel=t('Close','بستن')
 document.querySelector('#footer-actions').innerHTML=button('guide',t('Field guide','راهنما'),'link')+button('privacy',t('Privacy & storage','حریم خصوصی و ذخیره'),'link')
}
const icons=['<path d="M3 5c4-1 6-1 9 1 3-2 5-2 9-1v14c-4-1-6-1-9 1-3-2-5-2-9-1zM12 6v14"/>','<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>','<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6"/>']
function overview(){
 const cards=[
 [t('My sessions','جلسه‌های من'),t('Name an assessment, start another, or return to a saved draft.','یک آزمون را نام‌گذاری کن، آزمون تازه‌ای بساز یا آزمون قبلی را ادامه بده.'),'sessions'],
 [t('Career directions','مسیرهای شغلی'),t('Explore work environments and sample roles through your trait profile.','با توجه به ویژگی‌هایت چند محیط کاری و شغل را بررسی کن.'),'careers'],
 [t('My results','نتیجه‌های من'),t('Read your personal report and choose what to share with your coach.','گزارش خودت را بخوان و تصمیم بگیر چه چیزی را با مربی در میان بگذاری.'),'reports']]
 main.innerHTML='<section class="hero"><div class="intro">'+heading(t('Career exploration','شناخت مسیر شغلی'),t('Your personality,<br>mapped.','نقشهٔ شخصیت تو'))+'<p>'+t('Explore five dimensions of your personality and what they could mean for your next step in work or study.','پنج ویژگی شخصیتت را بشناس و ببین چطور می‌توانند در انتخاب مسیر درس یا کار کمکت کنند.')+'</p><div class="actions">'+link(state?.complete?'reports':'assessment',state?.complete?t('View your profile','دیدن نتیجه'):state?t('Resume assessment','ادامهٔ آزمون'):t('Start assessment','شروع آزمون'),'primary')+'<span class="small">'+t('300 statements · Self-paced','۳۰۰ جمله · با سرعت خودت')+'</span></div></div><div class="chart"><canvas aria-hidden="true"></canvas><span class="map-label">'+t('Fig. 01 / Trait landscape','شکل ۱ / نقشهٔ ویژگی‌ها')+'</span></div></section><div class="sectionhead"><h2>'+t('Your workspace','میز کار تو')+'</h2></div><div class="cards">'+cards.map(([h,d,p],i)=>'<article class="card"><span class="icon '+['sage','clay','blue'][i]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[i]+'</svg></span><h3>'+h+'</h3><p>'+d+'</p>'+link(p,t('Open →','ورود ←'))+'</article>').join('')+'</div>'
 main.insertAdjacentHTML('beforeend','<section class="sheet quest-invite"><div><div class="eyebrow">'+t('A different way to reflect','راهی تازه برای خودشناسی')+'</div><h2>'+t('Explore your everyday preferences','ترجیح‌های روزمره‌ات را بشناس')+'</h2><p>'+t('Answer short statements about everyday preferences, then explore your leading archetypal themes.','به جمله‌های کوتاه دربارهٔ ترجیح‌های روزمره پاسخ بده و مضمون‌های برجستهٔ خودت را بشناس.')+'</p></div>'+link('journey',t('Start questionnaire','شروع پرسش‌نامه'),'primary')+'</section>')
 drawTerrain(main.querySelector('canvas'))
 const names=lang==='fa'?['پذیرش تجربه‌های تازه','مسئولیت‌پذیری','برون‌گرایی','سازگاری با دیگران','حساسیت به فشار روانی']:['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism']
 const defs=lang==='fa'?['علاقه به ایده‌ها و تجربه‌های تازه.','شیوهٔ برنامه‌ریزی و پیگیری کارها.','تمایل به فعالیت و بودن در جمع.','شیوهٔ اعتماد، گفت‌وگو و همکاری.','واکنش تو به فشار و احساسات ناخوشایند.']:['How you approach ideas and new experiences.','How you plan and follow through.','How you engage with activity and company.','How you approach trust and cooperation.','How you tend to experience stress.']
 main.insertAdjacentHTML('beforeend','<div class="sectionhead"><h2>'+t('The five dimensions','پنج ویژگی اصلی')+'</h2></div><div class="traits">'+names.map((n,i)=>'<article class="trait"><h3>'+n+'</h3><p>'+defs[i]+'</p></article>').join('')+'</div>')
}
function sessionList(){
 const all=sessions()
 main.innerHTML=wrap(heading(t('Workspace','میز کار'),t('My sessions','جلسه‌های من'))+'<p class="lede">'+t('Sessions on this browser. Each has its own name and reference.','این جلسه‌ها در همین مرورگر ذخیره شده‌اند. هر جلسه نام و شناسهٔ جدا دارد.')+'</p><div class="actions">'+link('new',t('New session','جلسهٔ تازه'),'primary')+button('recover',t('Restore a cloud save','بازیابی از فضای ابری'))+'</div><section class="sheet">'+(all.length?all.map(s=>'<div class="session-row"><div><strong>'+ref(s)+'</strong><p>'+esc(date(s.createdAt))+' · '+(s.complete?t('Complete','تکمیل‌شده'):number(answered(s))+' / '+number(items.length))+'</p></div><button class="secondary" data-open="'+esc(s.id)+'">'+(s.complete?t('View results','دیدن نتیجه'):t('Continue','ادامه'))+'</button></div>').join(''):t('Your first session will appear here.','اولین جلسه‌ات اینجا دیده می‌شود.'))+'</section>')
}
function assessment(){
 if(!state?.name){main.innerHTML=wrap(nameForm('',state));return}
 if(state.complete){results(false);return}
 const start=state.page*pageSize,end=start+pageSize
 main.innerHTML=wrap(heading('IPIP-NEO-300',t('The assessment','آزمون شخصیت'))+'<p class="session-title">'+ref(state)+'</p><p class="lede">'+t('Choose how well each statement describes you most of the time. You can pause and return on this browser.','برای هر جمله مشخص کن چقدر به رفتار معمول تو شبیه است. می‌توانی استراحت کنی و بعد با همین مرورگر برگردی.')+'</p>'+(start===0?'<p class="small">'+t('Some items ask about feelings, beliefs, politics, or religion. You can stop at any point.','بعضی جمله‌ها دربارهٔ احساسات، باورها، سیاست یا دین هستند. هر وقت خواستی می‌توانی آزمون را متوقف کنی.')+'</p>':'')+(lang==='fa'?'<p class="small">ترجمهٔ فارسی این پروژه برای خودشناسی است و هنوز اعتبارسنجی پژوهشی نشده است.</p>':'')+'<div class="sheet"><div class="score"><b>'+t('Page ','صفحهٔ ')+number(state.page+1)+t(' of ',' از ')+number(30)+'</b><span id="count"></span></div><div class="meter"><b></b></div></div><form id="questions" class="sheet">'+items.slice(start,end).map((q,i)=>'<fieldset class="question"><legend><span class="number">'+number(start+i+1)+'</span>'+esc(lang==='fa'?itemsFa[start+i]:q.text)+'</legend><div class="options">'+options().map((l,k)=>'<label><input required type="radio" name="q'+(start+i)+'" value="'+(k+1)+'" '+(state.answers[start+i]===k+1?'checked':'')+'><span>'+l+'</span></label>').join('')+'</div></fieldset>').join('')+'<div class="actions">'+(start?button('prev',t('Back','قبلی')):'')+submit(end===items.length?t('View my results','دیدن نتیجهٔ من'):t('Next page','صفحهٔ بعد'))+'</div></form><p class="small" id="device"></p>')
 progress()
}
function progress(){
 document.querySelector('#count').textContent=number(answered(state))+' / '+number(items.length)
 document.querySelector('.meter b').style.width=answered(state)/3+'%'
 document.querySelector('#device').textContent=storageOK?t('Saved in this browser.','در این مرورگر ذخیره شد.'):t('Browser storage is unavailable. Keep this tab open.','ذخیره در مرورگر ممکن نیست. این صفحه را باز نگه دار.')
}
function careerCard(cluster, expanded){
 const examples=cluster.roles.map(role=>`
  <article class="role-example">
    <h4>${esc(role.name)}</h4>
    <p>${esc(role.task)}</p><p>${esc(role.reason)}</p>
    <a href="${esc(role.link)}" target="_blank" rel="noreferrer">${t('Explore this occupation on O*NET','آشنایی بیشتر با این شغل در O*NET')} ↗</a>
  </article>`).join('')
 return `<details class="career-card" ${expanded?'open':''}><summary>${esc(cluster.name)}</summary>
 <p>${esc(cluster.reason)}</p>${examples}<p><strong>${t('Try it','امتحان کن')}</strong> · ${esc(cluster.experiment)}</p></details>`
}
function results(careers){
 if(!state?.complete){
  main.innerHTML=wrap(heading(t('Workspace','میز کار'),t('My results','نتیجه‌های من'))+'<section class="sheet"><p>'+t('Complete a session to see its results, or open a previous session.','برای دیدن نتیجه، آزمون را کامل کن یا یک جلسهٔ قبلی را باز کن.')+'</p><div class="actions">'+link('assessment',t('Open assessment','ورود به آزمون'),'primary')+link('sessions',t('My sessions','جلسه‌های من'))+'</div></section>');return
 }
 if(!state.name){main.innerHTML=wrap(nameForm('',state));return}
 const m=reportModel(score(state.answers),lang)
 const combinedPrompt='<section class="sheet"><h2>'+t('Use both tests for career and study paths','هر دو آزمون برای مسیر شغلی و تحصیلی')+'</h2><p>'+t('Take the O*NET Interest Profiler, save its six scores, then choose this Big Five session and that interest result in My profile. You can also add an archetype result. The combined review proposes three paths with job examples and education options.','پرسش‌نامهٔ علاقهٔ O*NET را انجام بده، شش امتیازش را ذخیره کن و در پروفایل من این جلسهٔ پنج عامل و نتیجهٔ علاقه را انتخاب کن. می‌توانی نتیجهٔ کهن‌الگو را هم اضافه کنی. مرور ترکیبی سه مسیر با نمونهٔ شغل و گزینه‌های تحصیلی پیشنهاد می‌دهد.')+'</p><div class="actions">'+link('profile',t('Build combined suggestions','ساخت پیشنهادهای ترکیبی'),'primary')+link('interests',t('Open work interests','باز کردن علاقه‌های کاری'))+'</div></section>'

 const share=state.shared?t('A separate document was saved in your coach’s workspace.','یک گزارش جدا در فضای خصوصی مربی ذخیره شد.'):
 '<form id="shareForm"><p>'+t('Send your answers and session label to the coaching service to create a separate report for the coach who gave you the invitation. Sharing is optional.','اگر بخواهی، پاسخ‌ها و نام جلسه به سامانه فرستاده می‌شوند تا گزارشی جدا برای مربی‌ای که دعوت‌نامه را به تو داده ساخته شود.')+'</p>'+(!state.invite?field('inviteInput',t('Coach invitation link or code','پیوند یا کد دعوت مربی'),'dir="ltr" required autocomplete="off"'):'')+'<label class="check"><input required type="checkbox">'+t('I agree to share this named assessment with my coach.','موافقم نتیجهٔ این جلسه با نام آن برای مربی من فرستاده شود.')+'</label>'+submit(t('Send to my coach','فرستادن برای مربی'))+'</form>'
 main.innerHTML=wrap(heading(t('Completed assessment','آزمون تکمیل‌شده'),careers?t('Career directions','مسیرهای شغلی'):t('My results','نتیجه‌های من'))+'<p class="session-title">'+ref(state)+' · '+esc(date(state.createdAt))+'</p>'+combinedPrompt+submittedStatus(state)+(careers?'':'<section class="sheet"><h2>'+t('Personality profile','ویژگی‌های شخصیت')+'</h2><p>'+t('Scores are averages on a scale from 1 to 5.','نمره‌ها میانگین پاسخ‌ها هستند و از ۱ تا ۵ تغییر می‌کنند.')+'</p>'+m.traits.map(v=>'<details><summary>'+esc(v.name)+' · '+number(v.value)+' / '+number(5)+'</summary><p>'+esc(v.summary)+' '+esc(v.detail)+'</p></details>').join('')+'</section>')+'<section class="sheet"><h2>'+t('Career clusters to explore','گروه‌های شغلی پیشنهادی')+'</h2><p>'+t('Consider your skills, interests, and opportunities alongside these suggestions.','هنگام بررسی این پیشنهادها، به مهارت‌ها، علاقه‌ها و فرصت‌هایت هم توجه کن.')+'</p>'+m.clusters.map((cluster,index)=>careerCard(cluster,careers||index===0)).join('')+'</section><section class="sheet"><h2>'+t('Personal report','گزارش شخصی')+'</h2>'+button('personal',t('Download personal PDF','دریافت گزارش شخصی PDF'),'primary')+link('profile',t('Build my combined profile','ساخت پروفایل ترکیبی من'))+'</section><section class="sheet"><h2>'+t('Share with my coach','فرستادن برای مربی')+'</h2>'+share+'</section><section class="sheet"><h2>'+t('My private cloud copy','نسخهٔ ابری شخصی من')+'</h2><p>'+t('Store an encrypted backup. Anyone with your recovery key can restore or delete your personal copy.','می‌توانی یک نسخهٔ رمزگذاری‌شده ذخیره کنی. هر کس کلید بازیابی تو را داشته باشد می‌تواند نسخهٔ شخصی را بازیابی یا پاک کند.')+'</p><div class="actions">'+(state.synced?button('key',t('Show recovery key','نمایش کلید بازیابی'))+button('remove',t('Delete my cloud copy','پاک کردن نسخهٔ ابری من')):button('save',t('Save my cloud copy','ذخیرهٔ نسخهٔ ابری من')))+'</div></section>')
}
function completionChoice(s){
 const details=t('The site administrator can review your session name, reference, all 300 answers and coach report in a private database.','مدیر سایت می‌تواند نام و شناسهٔ جلسه، هر ۳۰۰ پاسخ و گزارش مربی را در پایگاه دادهٔ خصوصی بررسی کند.')
 const invited=s.invite?t(' The coach who invited you will also receive a separate report.',' مربی دعوت‌کننده هم نسخه‌ای جداگانه از گزارش دریافت می‌کند.'):''
 return '<h2>'+t('Save your completed form','ذخیرهٔ فرم تکمیل‌شده')+'</h2><p>'+details+invited+'</p><div class="actions">'+button('submitForm',t('Save for administrator review','ذخیره برای بررسی مدیر'),'primary')+button('personalOnly',t('Keep my results on this device','نگهداری نتیجه فقط روی این دستگاه'))+'</div>'
}
function submittedStatus(s){
 return '<section class="sheet">'+(s.adminSubmitted?'<h2>'+t('Form submitted','فرم ارسال شد')+'</h2><p>'+t('Your completed form is saved for administrator review.','فرم تکمیل‌شده برای بررسی مدیر ذخیره شد.')+'</p>':s.adminDeclined?'<h2>'+t('Personal results','نتیجهٔ شخصی')+'</h2><p>'+t('You kept this form on your device.','این فرم را روی دستگاه خودت نگه داشتی.')+'</p>'+button('reviewChoice',t('Submit for review','ارسال برای بررسی')):completionChoice(s))+'</section>'
}
function coach(){
 const signin='<section class="sheet"><h2>'+t('Verify coach identity','تأیید هویت مربی')+'</h2><p>'+t('Generate a sign-in code, open GitHub, and choose Run workflow on main. Paste the code and run it. After it succeeds, return here to open or create your workspace. Approval lasts one hour in this tab.','یک کد ورود بساز و گیت‌هاب را باز کن. در شاخهٔ main گزینهٔ Run workflow را بزن، کد را وارد کن و اجرا کن. پس از موفقیت، به این صفحه برگرد و فضای مربی را باز کن یا بساز. ورود در این برگه یک ساعت اعتبار دارد.')+'</p>'+button('verify',t('Generate sign-in code','ساخت کد ورود'))+'</section>'
 const locked=signin+'<section class="sheet"><h2>'+t('Administrator inbox','صندوق مدیر')+'</h2><p>'+t('Review completed forms submitted for administrator review, including sessions without an invitation. Verify your coach identity above, then open the inbox.','فرم‌های ارسال‌شده برای بررسی مدیر، از جمله جلسه‌های بدون دعوت‌نامه، در این بخش قرار دارند. ابتدا هویت خود را در بالا تأیید کن.')+'</p>'+button('openAdmin',t('Open administrator inbox','ورود به صندوق مدیر'),'primary')+button('adminProfiles',t('Open saved profiles','باز کردن پروفایل‌ها'))+'</section>'+'<section class="sheet"><h2>'+t('Open your private workspace','ورود به فضای خصوصی مربی')+'</h2><form id="unlockForm">'+field('coachKey',t('Private coach key','کلید خصوصی مربی'),'type="password" dir="ltr" required autocomplete="off"')+submit(t('Unlock workspace','باز کردن فضای مربی'))+'</form></section><section class="sheet"><h2>'+t('First coaching session?','اولین جلسهٔ مربیگری است؟')+'</h2><p>'+t('Create a workspace. Keep the coach key private and give participants only the invitation link.','یک فضای کاری بساز. کلید مربی را پیش خودت نگه دار و فقط پیوند دعوت را برای شرکت‌کنندگان بفرست.')+'</p><div class="actions">'+button('createCoach',t('Create coach workspace','ساخت فضای مربی'))+'</div></section>'
 const inviteLink=inviteCode?location.origin+location.pathname+'#invite/'+inviteCode:''
 const unlocked='<section class="sheet"><div class="actions">'+button('lock',t('Lock workspace','قفل کردن فضای مربی'))+button('refresh',t('Refresh list','به‌روزرسانی فهرست'))+button('adminProfiles',t('Open saved profiles','باز کردن پروفایل‌ها'))+'</div>'+(inviteLink?field('invitation',t('Participant invitation · safe to share','دعوت‌نامهٔ شرکت‌کننده · قابل ارسال'),'class="codefield" readonly value="'+esc(inviteLink)+'"'):'')+'</section><section class="sheet"><h2>'+(adminInbox?t('Submitted forms','فرم‌های ارسال‌شده'):t('Saved coach reports','گزارش‌های ذخیره‌شدهٔ مربی'))+'</h2>'+(documents.length?documents.map(d=>'<div class="session-row"><div><strong>'+ref(d)+'</strong><p>'+esc(date(d.createdAt))+'</p></div><div class="actions">'+(adminInbox?'<button class="secondary" data-form="'+esc(d.id)+'">'+t('View answers','دیدن پاسخ‌ها')+'</button>':'')+'<button class="secondary" data-doc="'+esc(d.id)+'">'+t('Open report','باز کردن گزارش')+'</button><button class="link" data-remove-doc="'+esc(d.id)+'">'+t('Delete','پاک کردن')+'</button></div></div>').join(''):adminInbox?t('No forms have been submitted yet.','هنوز فرمی ارسال نشده است.'):t('Reports appear here after a participant sends a completed session using your invitation.','وقتی شرکت‌کننده نتیجهٔ جلسهٔ تکمیل‌شده را با دعوت‌نامهٔ تو بفرستد، گزارش اینجا دیده می‌شود.'))+'</section>'
 main.innerHTML=wrap(heading(t('Coaching','مربیگری'),t('Coach workspace','فضای مربی'))+'<p class="lede">'+(adminInbox?t('Open a submitted form to see the original answers or read its coaching report.','فرم ارسالی را باز کن تا پاسخ‌های اصلی یا گزارش مربی را ببینی.'):t('Approved administrators can open submitted forms. Invited coach workspaces also require a private workspace key.','مدیران تأییدشده می‌توانند فرم‌های ارسالی را ببینند. فضای خصوصی مربی دعوت‌کننده به کلید جداگانه نیاز دارد.'))+'</p>'+(coachCode||adminInbox?unlocked:locked))
}
function render(){
 chrome()
 const hash=location.hash.slice(1)||'overview'
 if(hash!=='coach'){adminInbox=false;coachCode='';inviteCode='';documents=[]}
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+(hash==='careers'?'reports':hash))a.setAttribute('aria-current','page')})
 if(hash==='assessment')assessment()
 else if(hash==='sessions')sessionList()
 else if(hash==='reports'||hash==='careers')results(hash==='careers')
 else if(hash==='new'||hash.startsWith('invite/'))main.innerHTML=wrap(nameForm(activeInvite()))
 else if(hash==='interests')renderInterests(main,lang)
 else if(hash==='journey')renderJourney(main,lang)
 else if(hash==='profile')renderProfile(main,lang)
 else if(hash==='coach')coach()
 else overview()
 if(notice){const p=document.createElement('p');p.className='notice';p.role='status';p.textContent=notice;main.prepend(p);notice=''}
}
window.addEventListener('hashchange',()=>{dialog.close();render();scrollTo(0,0);main.focus({preventScroll:true})})
document.querySelector('#language').onclick=()=>{lang=lang==='fa'?'en':'fa';try{localStorage.setItem('trait-atlas:language',lang)}catch{}render()}
function alertError(err){
 const text=err instanceof Error?err.message:String(err)
 modal('<h2>'+t('Action could not be completed','این کار انجام نشد')+'</h2><p>'+esc(lang==='fa'?(errorFa[text]||'ارتباط یا کد واردشده را بررسی کن و دوباره تلاش کن.'):text)+'</p>')
}
const errorFa={
 'Check your recovery code and try again.':'کلید بازیابی را بررسی کن و دوباره تلاش کن.',
 'No saved assessment was found for that recovery code.':'با این کلید هیچ آزمونی پیدا نشد.',
 'Too many requests. Please try again in a minute.':'تعداد درخواست‌ها زیاد است. یک دقیقهٔ دیگر دوباره تلاش کن.'
}
async function run(btn,fn){
 if(pending)return
 pending=true;if(btn)btn.disabled=true
 try{await fn()}catch(e){alertError(e)}finally{pending=false;if(btn)btn.disabled=false}
}
function codeBox(label,code){return field('displayKey',label,'class="codefield" readonly dir="ltr" value="'+esc(code)+'"')}
function showPersonalKey(){modal('<h2>'+t('Your recovery key','کلید بازیابی تو')+'</h2><p>'+t('Store this key somewhere private.','این کلید را در جای خصوصی نگه دار.')+'</p>'+codeBox(t('Personal recovery key','کلید بازیابی شخصی'),state.receipt))}
const inviteFrom=v=>v.trim().split('#invite/').at(-1)
document.addEventListener('change',e=>{
 if(e.target.matches('#questions input')){
  state.answers[Number(e.target.name.slice(1))]=Number(e.target.value);saveSession(state);progress()
 }
})
document.addEventListener('submit',async e=>{
 const form=e.target;if(form.method==='dialog')return
 e.preventDefault()
 if(form.id==='sessionForm'){
  const input=document.querySelector('#sessionName'),name=input.value.trim()
  if(!name||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(name)){input.setCustomValidity(t('Enter a session name.','یک نام برای جلسه بنویس.'));input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}
  state=openSession(form.dataset.existing)||newSession(name,form.dataset.invite);state.name=name
  saveSession(state);go(state.complete?'reports':'assessment')
 }
 if(form.id==='questions'){
  if((state.page+1)*pageSize===items.length){score(state.answers);state.complete=true;saveSession(state);modal(completionChoice(state))}
  else{state.page++;saveSession(state);render();scrollTo(0,0);main.focus()}
 }
 if(form.id==='unlockForm'){
  const code=document.querySelector('#coachKey').value.trim()
  await run(e.submitter,async()=>{const docs=await listCoachReports(code);if(location.hash!=='#coach')return;documents=docs;coachCode=code;inviteCode=await getCoachInvite(code);render()})
 }
 if(form.id==='shareForm'){
  const s=state, inv=inviteFrom(s.invite||document.querySelector('#inviteInput').value)
  await run(e.submitter,async()=>{await submitToCoach(inv,{answers:s.answers,name:s.name,id:s.id,lang,consent:true});s.shared=true;s.invite=inv;saveSession(s);render()})
 }
 if(form.id==='restoreForm'){
  const receipt=document.querySelector('#restoreKey').value.trim()
  await run(e.submitter,async()=>{
   const record=await loadAssessmentRecord(receipt);score(record.answers)
   const prior=sessions().find(s=>s.receipt===receipt)
   const s=prior||newSession(record.name||'')
   if(!prior&&record.id&&!openSession(record.id))s.id=record.id
   Object.assign(s,{answers:record.answers,receipt,complete:true,synced:true});state=s;saveSession(s);dialog.close();go('reports')
  })
 }
})
document.addEventListener('click',async e=>{
 const btn=e.target.closest('button');if(!btn)return
 if(btn.dataset.open){state=openSession(btn.dataset.open);if(state){saveSession(state);go(state.complete?'reports':'assessment')}return}
 if(btn.dataset.form && adminInbox){
  await run(btn,async()=>{
   const record=await readAdminForm(btn.dataset.form)
   if(!adminInbox)return
   modal('<h2>'+t('Completed form','فرم تکمیل‌شده')+'</h2><p>'+ref(record)+'</p><ol>'+items.map((item,i)=>'<li>'+esc(lang==='fa'?itemsFa[i]:item.text)+' <strong>'+number(record.answers[i])+' · '+esc(options()[record.answers[i]-1])+'</strong></li>').join('')+'</ol>')
  });return
 }
 if(btn.dataset.doc){
  const id=btn.dataset.doc,code=adminInbox?null:coachCode
  await run(btn,async()=>{
   const html=await readCoachReport(code,id,lang)
   if((adminInbox?null:coachCode)!==code)return
   modal('<h2>'+t('Private coach document','گزارش خصوصی مربی')+'</h2><p>'+t('Use Print to save a PDF on a private device.','برای ذخیرهٔ PDF در یک دستگاه خصوصی، گزینهٔ چاپ را بزن.')+'</p>'+button('printDoc',t('Print / Save PDF','چاپ / ذخیرهٔ PDF'))+'<iframe id="docFrame" sandbox="allow-same-origin allow-modals" referrerpolicy="no-referrer" title="'+t('Coach report','گزارش مربی')+'"></iframe>')
   document.querySelector('#docFrame').srcdoc=html
  });return
 }
 if(btn.dataset.removeDoc){modal('<h2>'+(adminInbox?t('Delete this completed form and its reports?','فرم تکمیل‌شده و گزارش‌های آن پاک شوند؟'):t('Delete this coach report?','گزارش مربی پاک شود؟'))+'</h2><p>'+esc(documents.find(d=>d.id===btn.dataset.removeDoc)?.name)+'</p><button class="primary" data-delete-doc="'+esc(btn.dataset.removeDoc)+'">'+t('Permanently delete','پاک کردن همیشگی')+'</button>');return}
 if(btn.dataset.deleteDoc){await run(btn,async()=>{await deleteCoachReport(adminInbox?null:coachCode,btn.dataset.deleteDoc);documents=await listCoachReports(adminInbox?null:coachCode);dialog.close();render()});return}
 switch(btn.dataset.action){
 case 'adminProfiles':await run(btn,()=>renderAdminProfiles(main,lang));break
 case 'submitForm':{
  const s=state
  await run(btn,async()=>{
   await submitCompletedForm(s.invite,{answers:s.answers,name:title(s),id:s.id,consent:true})
   s.adminSubmitted=true;if(s.invite)s.shared=true
   saveSession(s);dialog.close();go('reports')
  });break
 }
 case 'reviewChoice':modal(completionChoice(state));break
 case 'personalOnly':state.adminDeclined=true;saveSession(state);dialog.close();notice=t('Your results are saved on this device.','نتیجه روی همین دستگاه ذخیره شد.');go('reports');break
 case 'openAdmin':await run(btn,async()=>{
  const docs=await listCoachReports(null)
  if(location.hash!=='#coach')return
  adminInbox=true;coachCode='';inviteCode='';documents=docs;render()
 });break
 case 'verify':{
  const verifier=createReceipt();sessionStorage.setItem('atlas-coach-session',verifier)
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))
  const challenge=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
  modal(codeBox(t('Public sign-in code','کد ورود عمومی'),challenge)+'<a target="_blank" rel="noreferrer" href="https://github.com/Dutch-panda/trait-atlas/actions/workflows/coach.yml">'+t('Open GitHub workflow','باز کردن گیت‌هاب')+'</a>');break
 }
 case 'createCoach':
  await run(btn,async()=>{
   const data=await createCoachWorkspace();if(location.hash!=='#coach')return
   coachCode=data.coachCode;inviteCode=data.inviteCode;documents=[];render()
   modal('<h2>'+t('Keep your coach key','کلید مربی را نگه دار')+'</h2><p>'+t('Copy this private key now. It opens every report in this workspace. Share the separate participant invitation only.','همین حالا این کلید خصوصی را کپی کن. با آن می‌شود همهٔ گزارش‌های این فضای کاری را باز کرد. برای شرکت‌کننده فقط دعوت‌نامهٔ جداگانه را بفرست.')+'</p>'+codeBox(t('Private coach key','کلید خصوصی مربی'),coachCode))
  });break
 case 'refresh':await run(btn,async()=>{const code=adminInbox?null:coachCode,docs=await listCoachReports(code);if((adminInbox?null:coachCode)===code){documents=docs;render()}});break
 case 'lock':adminInbox=false;sessionStorage.removeItem('atlas-coach-session');coachCode='';inviteCode='';documents=[];dialog.close();render();break
 case 'printDoc':document.querySelector('#docFrame')?.contentWindow.print();break
 case 'prev':state.page--;saveSession(state);render();scrollTo(0,0);break
 case 'recover':modal('<h2>'+t('Restore a saved session','بازیابی جلسه')+'</h2><form id="restoreForm">'+field('restoreKey',t('Personal recovery key','کلید بازیابی شخصی'),'class="codefield" required autocomplete="off"')+submit(t('Restore','بازیابی'))+'</form>');break
 case 'personal':await run(btn,()=>downloadReport(score(state.answers),false,{name:title(state),id:state.id,lang}));break
 case 'save':{
  const s=state
  await run(btn,async()=>{s.receipt||=createReceipt();saveSession(s);await saveAssessment(s.receipt,s.answers,true,{name:title(s),id:s.id});s.synced=true;saveSession(s);render();if(state===s)showPersonalKey()});break
 }
 case 'key':showPersonalKey();break
 case 'remove':modal('<h2>'+t('Delete your personal cloud copy?','نسخهٔ ابری شخصی پاک شود؟')+'</h2><p>'+t('Your local session and any coach document are stored separately.','جلسهٔ مرورگر و گزارش مربی جداگانه ذخیره می‌شوند.')+'</p>'+button('delete',t('Delete cloud copy','پاک کردن نسخهٔ ابری'),'primary'));break
 case 'delete':await run(btn,async()=>{const s=state;await deleteAssessment(s.receipt);s.receipt=null;s.synced=false;saveSession(s);dialog.close();notice=t('Personal cloud copy deleted.','نسخهٔ ابری شخصی پاک شد.');render()});break
 case 'guide':modal('<h2>'+t('Field guide','راهنما')+'</h2><p>'+t('The 300 statements measure five broad traits and 30 facets. Reports use averages on a five-point scale. Career groups are starting points for exploring interests and everyday work.','این ۳۰۰ جمله پنج ویژگی کلی و ۳۰ ویژگی جزئی‌تر را می‌سنجند. نمره‌ها میانگین پاسخ‌ها در یک مقیاس پنج‌درجه‌ای هستند. گروه‌های شغلی نقطهٔ شروعی برای بررسی علاقه‌ها و کارهای روزمره‌اند.')+'</p><a href="https://ipip.ori.org/newNEOFacetsKey.htm" target="_blank" rel="noreferrer">'+t('Original IPIP scoring key','روش اصلی امتیازدهی IPIP')+'</a>');break
 case 'privacy':modal('<h2>'+t('Privacy & storage','حریم خصوصی و ذخیره')+'</h2><p>'+t('Drafts stay in this browser. At completion you can save your named form and all answers for the administrator, or keep personal results on your device. An invited coach also gets a report if you submit. A personal encrypted backup is a separate choice. On a shared device, clear your local sessions when finished.','پیش‌نویس‌ها در این مرورگر می‌مانند. در پایان می‌توانی فرم و همهٔ پاسخ‌ها را برای بررسی مدیر ذخیره کنی یا نتیجه را روی دستگاه نگه داری. در صورت ارسال، مربی دعوت‌کننده هم یک گزارش می‌گیرد. نسخهٔ پشتیبان ابری شخصی انتخاب جداگانه‌ای است. اگر دستگاه مشترک است، پس از پایان، جلسه‌های این مرورگر را پاک کن.')+'</p>'+button('clear',t('Clear sessions on this device','پاک کردن جلسه‌های این دستگاه')));break
 case 'clear':modal('<h2>'+t('Clear all local tests and profiles?','همهٔ آزمون‌ها و پروفایل‌های این مرورگر پاک شوند؟')+'</h2><p>'+t('Save any recovery keys you need first. Cloud copies and coach reports have separate delete controls.','اول کلیدهای بازیابی لازم را نگه دار. نسخهٔ ابری و گزارش مربی هر کدام گزینهٔ پاک کردن جدا دارند.')+'</p>'+button('clearYes',t('Erase local sessions and profiles','پاک کردن جلسه‌ها و پروفایل‌های این مرورگر'),'primary'));break
 case 'clearYes':clearSessions();clearJourneys();resetJourneyView();clearProfiles();clearInterests();state=null;dialog.close();go('sessions');break
 }
})
dialog.addEventListener('close',()=>{document.querySelector('#dialogContent').replaceChildren()})
render()
