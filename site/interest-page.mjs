import {translationReview,connectTranslationPilot} from './interest-translation-review.mjs'
import {interestQuestions,nativeInterestVersion,scoreInterestAnswers} from './interest-questions.mjs'
import {interestTypes,interestVersion,officialProfiler,buildInterestAnalysis} from './interests.mjs'
import {interestResults,saveInterest,interestStorageOK} from './interest-store.mjs'
import {analysisSections} from './profile.mjs'
import {downloadInterestReport} from './profile-reports.mjs'
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let selected='',busy=false
export function renderInterests(main,lang){
 const t=(a,b)=>lang==='fa'?b:a,results=interestResults(),current=results.find(r=>r.id===selected)||results[0]
 if(current)selected=current.id
 main.innerHTML='<div class="wide"><div class="eyebrow">'+t('Career exploration · RIASEC','اکتشاف شغلی · RIASEC')+'</div><h1>'+t('Work interests','علاقه‌های کاری')+'</h1><section class="sheet"><h2>'+t('Take the official profiler','انجام پرسش‌نامهٔ رسمی')+'</h2><p>'+t('Open the official 30-question O*NET® Mini Interest Profiler in a new tab. At the end, keep the six interest scores in R-I-A-S-E-C order. Each score is between 0 and 20.','پرسش‌نامهٔ رسمی ۳۰ سؤالی O*NET® Mini Interest Profiler را در برگه‌ای تازه باز کن. در پایان شش امتیاز علاقه را به ترتیب R-I-A-S-E-C نگه دار. هر امتیاز بین ۰ تا ۲۰ است.')+'</p><div class="actions"><a class="primary" href="'+officialProfiler+'" target="_blank" rel="noreferrer">'+t('Open official Interest Profiler','باز کردن پرسش‌نامهٔ رسمی علاقه')+' ↗</a></div><p class="small">'+t('The official assessment is in English and Spanish. Our Persian guidance and reports explain imported scores. Opening the tool takes you to an external service.','آزمون رسمی به انگلیسی و اسپانیایی است. راهنما و گزارش فارسی ما امتیازهای واردشده را توضیح می‌دهند. با باز کردن آزمون به یک سرویس بیرونی می‌روی.')+'</p></section><form class="sheet" id="interestForm"><h2>'+t('Save your six scores','ذخیرهٔ شش امتیاز خودت')+'</h2><p>'+t('Copy your final Mini-IP scores exactly. This imports the score summary. Individual test answers are not transferred to Trait Atlas.','امتیازهای نهایی Mini-IP را دقیق وارد کن. خلاصهٔ امتیاز وارد می‌شود. پاسخ‌های تک‌تک سؤال‌ها به اطلس ویژگی‌ها منتقل نمی‌شوند.')+'</p><label class="formfield">'+t('Result name','نام نتیجه')+'<input required name="resultName" maxlength="80" dir="auto"></label><label class="formfield">'+t('Language used for the official test','زبانی که آزمون رسمی را با آن انجام دادی')+'<select name="testLanguage"><option value="en">'+t('English','انگلیسی')+'</option><option value="es">'+t('Spanish','اسپانیایی')+'</option></select></label>'+interestTypes.map(type=>'<label class="formfield"><span><bdi>'+type.id+'</bdi> · '+esc(lang==='fa'?type.fa:type.en)+'</span><input type="number" required min="0" max="20" step="1" name="'+type.id+'" inputmode="numeric"></label>').join('')+'<label class="check"><input required type="checkbox">'+t('These are my six final scores from the official 30-question Mini-IP, checked against its result.','این شش امتیاز نهایی من از Mini-IP رسمی ۳۰ سؤالی هستند و آن‌ها را با نتیجهٔ آزمون بررسی کرده‌ام.')+'</label><button type="submit" class="primary">'+t('Save interest result','ذخیرهٔ نتیجهٔ علاقه')+'</button><p id="interestError" role="alert"></p></form>'+(current?'<section class="sheet"><label class="formfield">'+t('Saved results','نتیجه‌های ذخیره‌شده')+'<select id="interestSelect">'+results.map(r=>'<option value="'+esc(r.id)+'" '+(r.id===selected?'selected':'')+'>'+esc(r.name)+' · '+esc(r.id.slice(0,8))+'</option>').join('')+'</select></label><h2>'+esc(current.name)+'</h2><div class="actions"><button class="primary" id="interestPdf">'+t('Download work-interest PDF','دریافت PDF علاقه‌های کاری')+'</button><a class="secondary" href="#profile">'+t('Use with my Big Five result','استفاده در کنار نتیجهٔ پنج عامل')+'</a></div><p id="interestStatus" role="status"></p></section>'+analysisSections(buildInterestAnalysis(current,lang)):'')+'<p class="small">'+(interestStorageOK()?t('Saved on this device. Add this result to a profile to share it with the main coach.','روی همین دستگاه ذخیره می‌شود. برای اشتراک با مربی اصلی، این نتیجه را به یک پروفایل اضافه کن.'):t('Browser storage is unavailable. Keep this tab open.','ذخیره در مرورگر ممکن نیست. این برگه را باز نگه دار.'))+'</p></div>'
 const native=document.createElement('form')
 native.className='sheet';native.id='nativeInterestForm'
 native.innerHTML='<h2>'+t('Take the 30-question Interest Profiler here','انجام پرسش‌نامهٔ ۳۰ سؤالی در همین‌جا')+'</h2><p>'+t('The questions below are in the original English. Persian assessment questions are awaiting translation validation.','سؤال‌های زیر به زبان اصلی انگلیسی هستند. نسخهٔ آزمایشی فارسی در بالای این بخش قرار دارد و فقط برای بررسی تجربهٔ پاسخ‌گویی است.')+'</p><div lang="en" dir="ltr"><p>Think about how much you’d like to do various activities if they were part of your job.</p><p>Read each one carefully and try to picture yourself doing that activity.</p><p>Decide how much you’d like to do the activity.</p><p>Do not think about the amount of education needed or how much money you’ll make (that will come later).</p><p>There are no right or wrong answers!</p></div><label class="formfield">'+t('Result name','نام نتیجه')+'<input name="resultName" maxlength="80" required dir="auto"></label>'+interestQuestions.map(q=>'<fieldset lang="en" dir="ltr"><legend>'+q.id+'. '+esc(q.text)+'</legend>'+['Strongly Dislike','Dislike','Unsure','Like','Strongly Like'].map((label,i)=>'<label class="check"><input required type="radio" name="q'+q.id+'" value="'+(i+1)+'">'+label+'</label>').join('')+'</fieldset>').join('')+'<button class="primary" type="submit">'+t('Score and save my answers','محاسبه و ذخیرهٔ پاسخ‌ها')+'</button><p role="alert" id="nativeError"></p><p class="small">Original O*NET® Career Exploration Tools, U.S. Department of Labor, Employment and Training Administration. <a href="https://www.onetcenter.org/license_toolsdev.html">O*NET Tools Developer License</a>. O*NET® is a trademark of USDOL/ETA. Trait Atlas is not endorsed by USDOL/ETA.</p>'
 main.querySelector('.wide').insertBefore(native,main.querySelector('.sheet'))
 native.insertAdjacentHTML('beforebegin',translationReview())
 connectTranslationPilot(main)
 const english=document.createElement('details');english.className='sheet';english.innerHTML='<summary>'+t('Original English questionnaire','پرسش‌نامهٔ اصلی انگلیسی')+'</summary>';native.before(english);english.append(native)
 native.addEventListener('submit',e=>{
  e.preventDefault()
  try{
   const answers=interestQuestions.map(q=>Number(native.elements['q'+q.id].value))
   const result=saveInterest({id:crypto.randomUUID(),name:native.elements.resultName.value.trim(),version:nativeInterestVersion,language:'en',answers,scores:scoreInterestAnswers(answers)})
   selected=result.id;renderInterests(main,lang);main.querySelector('#interestSelect')?.scrollIntoView({behavior:'smooth'})
  }catch{native.querySelector('#nativeError').textContent=t('Enter a name and answer all 30 questions.','نام نتیجه را بنویس و به هر ۳۰ سؤال پاسخ بده.')}
 })
 main.querySelector('#interestForm').addEventListener('submit',e=>{
  e.preventDefault()
  const form=e.target,name=form.elements.resultName.value.trim()
  if(!name){form.elements.resultName.setCustomValidity(t('Enter a result name.','نامی برای نتیجه بنویس.'));form.elements.resultName.reportValidity();form.elements.resultName.oninput=()=>form.elements.resultName.setCustomValidity('');return}
  try{
   const result=saveInterest({id:crypto.randomUUID(),name,version:interestVersion,language:form.elements.testLanguage.value,scores:Object.fromEntries(interestTypes.map(({id})=>[id,Number(form.elements[id].value)]))})
   selected=result.id;renderInterests(main,lang);main.focus()
  }catch{main.querySelector('#interestError').textContent=t('Check all six scores and the result name.','هر شش امتیاز و نام نتیجه را بررسی کن.')}
 })
 main.querySelector('#interestSelect')?.addEventListener('change',e=>{selected=e.target.value;renderInterests(main,lang)})
 main.querySelector('#interestPdf')?.addEventListener('click',async e=>{
  if(busy)return
  busy=true;e.target.disabled=true
  try{await downloadInterestReport(current,lang)}catch{const s=main.querySelector('#interestStatus');if(s)s.textContent=t('Could not create the PDF. Try again.','PDF ساخته نشد. دوباره تلاش کن.')}finally{busy=false;e.target.disabled=false}
 })
}
