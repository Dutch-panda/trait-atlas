import {interestQuestions} from './interest-questions.mjs'
const translations=[
  "ساختن کابینت آشپزخانه",
  "ساختن دارویی جدید",
  "نوشتن کتاب یا نمایش‌نامه",
  "کمک به افرادی که مشکلات شخصی یا عاطفی دارند",
  "مدیریت یک بخش در شرکتی بزرگ",
  "نصب نرم‌افزار روی رایانه‌های یک شبکهٔ بزرگ",
  "تعمیر وسایل خانگی",
  "بررسی راه‌های کاهش آلودگی آب",
  "آهنگ‌سازی یا تنظیم موسیقی",
  "راهنمایی افراد برای انتخاب مسیر شغلی",
  "راه‌اندازی کسب‌وکار خودت",
  "کار با ماشین‌حساب",
  "سرهم کردن قطعات الکترونیکی",
  "انجام آزمایش‌های شیمی",
  "ساختن جلوه‌های ویژه برای فیلم‌ها",
  "انجام درمان‌های توان‌بخشی",
  "مذاکره دربارهٔ قراردادهای تجاری",
  "ثبت اطلاعات کالاهای ارسالی و دریافتی",
  "راندن کامیون برای رساندن بسته‌ها به اداره‌ها و خانه‌ها",
  "بررسی نمونه‌های خون با میکروسکوپ",
  "رنگ‌آمیزی دکور نمایش",
  "انجام کار داوطلبانه در سازمانی غیرانتفاعی",
  "بازاریابی برای مجموعه‌ای تازه از پوشاک",
  "ثبت موجودی کالاها با رایانهٔ دستی",
  "آزمایش کیفیت قطعات پیش از ارسال",
  "ساختن روشی برای پیش‌بینی بهتر هوا",
  "نوشتن فیلم‌نامه برای سینما یا برنامه‌های تلویزیونی",
  "تدریس به یک کلاس دبیرستانی",
  "فروش کالا در فروشگاهی بزرگ با بخش‌های مختلف",
  "تمبر زدن، دسته‌بندی و توزیع نامه‌ها برای یک سازمان"
]
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function translationReview(){
 return `<section class="sheet translation-review" id="persianTranslationReview" lang="fa" dir="rtl"><p><strong>نسخهٔ آزمایشی — ترجمه هنوز اعتبارسنجی نشده است.</strong></p>
 <h2>پرسش‌نامهٔ آزمایشی علاقه‌های کاری</h2>
 <p>این نسخه برای بررسی روان بودن ترجمه و تجربهٔ پاسخ‌گویی است. می‌توانی پاسخ بدهی و پاسخ‌هایت را برای بررسی دریافت کنی. این پاسخ‌ها امتیاز رسمی یا پیشنهاد شغلی تولید نمی‌کنند و به پروفایل حرفه‌ای اضافه نمی‌شوند.</p><p>پاسخ‌ها به سرور فرستاده نمی‌شوند. فایل خروجی را فقط اگر خودت خواستی با مسئول بررسی به اشتراک بگذار. نام و اطلاعات تماس لازم نیست.</p>
 <h3>راهنمای پیشنهادی</h3><p>تصور کن این فعالیت‌ها بخشی از شغلت باشند. هر مورد را با دقت بخوان و خودت را در حال انجام آن تصور کن. فکر کن چقدر دوست داری آن فعالیت را انجام بدهی. به میزان تحصیلات لازم یا درآمد آن فکر نکن؛ بعداً به این موضوع‌ها می‌پردازیم. پاسخ درست یا غلطی وجود ندارد.</p>
 <details><summary>متن اصلی راهنما به انگلیسی</summary><div lang="en" dir="ltr"><p>Think about how much you’d like to do various activities if they were part of your job.</p><p>Read each one carefully and try to picture yourself doing that activity.</p><p>Decide how much you’d like to do the activity.</p><p>Do not think about the amount of education needed or how much money you’ll make (that will come later).</p><p>There are no right or wrong answers!</p></div></details>
 <p>برای هر فعالیت یک گزینه انتخاب کن. اگر جمله‌ای روشن نیست، می‌توانی متن انگلیسی همان سؤال را باز کنی و شمارهٔ آن را در بخش بازخورد بنویسی.</p>
 <form id="persianPilotForm"><p id="pilotProgress" role="status">۰ از ۳۰ پاسخ داده شده</p>
 ${translations.map((fa,i)=>`<fieldset class="pilot-question"><legend>${i+1}. ${esc(fa)}</legend><details><summary>نمایش متن انگلیسی</summary><p lang="en" dir="ltr">${esc(interestQuestions[i].text)}</p></details>${['اصلاً دوست ندارم','دوست ندارم','مطمئن نیستم','دوست دارم','خیلی دوست دارم'].map((label,j)=>`<label class="check"><input type="radio" name="pilot${i+1}" value="${j+1}" required>${label}</label>`).join('')}</fieldset>`).join('')}
 <label class="formfield">کدام سؤال‌ها نامفهوم بودند؟ چه تغییری پیشنهاد می‌کنی؟ (اختیاری)<textarea name="feedback" maxlength="2000" rows="4" placeholder="شمارهٔ سؤال و پیشنهادت را بنویس. نام یا اطلاعات تماس وارد نکن."></textarea></label>
 <button type="submit" class="primary">دریافت پاسخ‌های آزمایشی و بازخورد</button><p id="pilotStatus" role="status"></p></form>
 <p class="small">اطلس ویژگی‌ها این متن را ترجمه کرده است. وزارت کار آمریکا این ترجمه را تأیید، پشتیبانی یا آزمایش نکرده است. این نسخهٔ آزمایشی، نسخهٔ رسمی فارسی آزمون نیست.</p><p class="small" lang="en" dir="ltr">This page includes information from the O*NET Career Exploration Tools by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the <a href="https://www.onetcenter.org/license_toolsdev.html">O*NET Tools Developer License</a>. O*NET® is a trademark of USDOL/ETA. Trait Atlas has translated this content. USDOL/ETA has not approved, endorsed, or tested these modifications. Source: <a href="https://onetinterestprofiler.org/">O*NET® Interest Profiler</a>. <a href="./ONET-NOTICE.md">Modifications and disclaimers</a>.</p></section>`
}

export function connectTranslationPilot(main){
 const form=main.querySelector('#persianPilotForm')
 if(!form)return
 const startedAt=new Date().toISOString()
 form.addEventListener('change',()=>{
  const count=form.querySelectorAll('input[type=radio]:checked').length
  form.querySelector('#pilotProgress').textContent=count.toLocaleString('fa-IR')+' از ۳۰ پاسخ داده شده'
 })
 form.addEventListener('submit',event=>{
  event.preventDefault()
  if(!form.reportValidity())return
  const payload={version:'onet-persian-wording-pilot-v1',purpose:'Translation comprehension and usability review; not validated; no career interpretation',language:'fa',id:crypto.randomUUID(),startedAt,completedAt:new Date().toISOString(),answers:translations.map((text,i)=>({question:i+1,persian:text,english:interestQuestions[i].text,response:Number(form.elements['pilot'+(i+1)].value)})),feedback:form.elements.feedback.value.trim()}
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}))
  const link=document.createElement('a');link.href=url;link.download='persian-interest-pilot-'+payload.id.slice(0,8)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  form.querySelector('#pilotStatus').textContent='فایل پاسخ‌ها آماده شد. این فایل فقط برای بررسی نسخهٔ آزمایشی است. هیچ پاسخی به سرور فرستاده نشده است.'
 })
}
