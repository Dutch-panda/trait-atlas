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
 return `<details class="sheet translation-review" id="persianTranslationReview" lang="fa" dir="rtl"><summary>پیش‌نمایش ترجمهٔ فارسی برای بررسی</summary>
 <h2>ترجمهٔ پیشنهادی پرسش‌نامهٔ علاقه‌های کاری</h2>
 <p><strong>پیش‌نویس برای بررسی متن — هنوز اعتبارسنجی نشده است.</strong> این بخش فقط برای خواندن و بررسی ترجمه است. از آن امتیاز، نتیجه یا پیشنهاد شغلی تولید نمی‌شود.</p>
 <h3>راهنمای پیشنهادی</h3><p>تصور کن این فعالیت‌ها بخشی از شغلت باشند. هر مورد را با دقت بخوان و خودت را در حال انجام آن تصور کن. فکر کن چقدر دوست داری آن فعالیت را انجام بدهی. به میزان تحصیلات لازم یا درآمد آن فکر نکن؛ بعداً به این موضوع‌ها می‌پردازیم. پاسخ درست یا غلطی وجود ندارد.</p>
 <details><summary>متن اصلی راهنما به انگلیسی</summary><div lang="en" dir="ltr"><p>Think about how much you’d like to do various activities if they were part of your job.</p><p>Read each one carefully and try to picture yourself doing that activity.</p><p>Decide how much you’d like to do the activity.</p><p>Do not think about the amount of education needed or how much money you’ll make (that will come later).</p><p>There are no right or wrong answers!</p></div></details>
 <h3>گزینه‌های پیشنهادی پاسخ</h3><ul>${[['اصلاً دوست ندارم','Strongly Dislike'],['دوست ندارم','Dislike'],['مطمئن نیستم','Unsure'],['دوست دارم','Like'],['خیلی دوست دارم','Strongly Like']].map(([fa,en])=>`<li>${fa} · <bdi lang="en">${en}</bdi></li>`).join('')}</ul>
 <p>برای پیشنهاد اصلاح، شمارهٔ سؤال و عبارت پیشنهادی خودت را یادداشت کن. متن انگلیسی زیر هر مورد آمده تا مقایسه آسان باشد.</p>
 <ol class="translation-items">${translations.map((fa,i)=>`<li><p>${esc(fa)}</p><p class="small" lang="en" dir="ltr">${esc(interestQuestions[i].text)}</p></li>`).join('')}</ol>
 <p class="small">اطلس ویژگی‌ها این متن را ترجمه کرده است. وزارت کار آمریکا این ترجمه را تأیید، پشتیبانی یا آزمایش نکرده است. این پیش‌نمایش نسخهٔ رسمی فارسی آزمون نیست.</p><p class="small" lang="en" dir="ltr">This page includes information from the O*NET Career Exploration Tools by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the <a href="https://www.onetcenter.org/license_toolsdev.html">O*NET Tools Developer License</a>. O*NET® is a trademark of USDOL/ETA. Trait Atlas has translated this content. USDOL/ETA has not approved, endorsed, or tested these modifications. Source: <a href="https://onetinterestprofiler.org/">O*NET® Interest Profiler</a>. <a href="./ONET-NOTICE.md">Modifications and disclaimers</a>.</p></details>`
}
