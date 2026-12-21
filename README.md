# بی‌معرفتی | راهنمای نصب و توسعه Stage 35


> **پروژه‌ی مستقل نازگل (Girlbot V1):** سورس، معرفی امکانات، راه‌اندازی، معماری و فهرست کارهای ناتمام در [پوشه‌ی girlbot-v1 در شاخه‌ی Gemini Model Management](https://github.com/Haj3in/bi-marefati-worker/tree/girlbot-v3-gemini-model-management/girlbot-v1) قرار دارد. این بات از Worker و KV بی‌معرفتی جداست و باید با Bot Token و Namespace اختصاصی خودش Deploy شود.

---

بات تلگرامی چندمنظوره برای گروه‌ها با شخصیت هوش مصنوعی قابل‌تنظیم، مشارکت خودجوش هوشمند، ابزارهای مدیریتی، شمارنده، یادآوری، تولد و مناسبت.

> این مخزن عمومی است. هر نصب باید از **توکن تلگرام، شناسهٔ مالک، KV namespace و کلیدهای API خودش** استفاده کند. هیچ‌کدام از اطلاعات نصب شخصی توسعه‌دهنده داخل سورس عمومی قرار داده نشده‌اند.

## فایل‌ها و لینک‌ها

- مخزن GitHub: https://github.com/Haj3in/bi-marefati-worker
- فایل کامل Worker برای کپی‌کردن: [bi-marefati-stage35.mjs](https://github.com/Haj3in/bi-marefati-worker/blob/main/bi-marefati-stage35.mjs)
- نسخهٔ خام فایل برای انتخاب و کپی مستقیم: [Raw JavaScript](https://raw.githubusercontent.com/Haj3in/bi-marefati-worker/main/bi-marefati-stage35.mjs)
- ساخت ربات تلگرام: https://t.me/BotFather
- پنل Cloudflare: https://dash.cloudflare.com/
- مستندات Telegram Bot API: https://core.telegram.org/bots/api
- مستندات Cloudflare Workers: https://developers.cloudflare.com/workers/
- ساخت API Key در OpenRouter: https://openrouter.ai/settings/keys
- ساخت Gemini API Key در Google AI Studio: https://aistudio.google.com/apikey

## معرفی پروژه

**بی‌معرفتی** یک بات تلگرامی چندمنظوره برای گروه‌هاست؛ ترکیبی از ابزارهای کاربردی مدیریت گروه، یادآوری و مناسبت‌ها، شمارندهٔ زمان و یک شخصیت هوش مصنوعی قابل‌تنظیم. بات می‌تواند به منشن و ریپلای پاسخ بدهد یا وقتی فضای گروه مناسب است، خودش وارد گفت‌وگو شود.

هدف پروژه ساخت باتی نیست که همیشه حرف بزند؛ هدف، مشارکت به‌موقع، لحن متناسب با جمع، پرهیز از تکرار و احترام به لحظه‌هایی است که سکوت بهتر از پاسخ‌دادن است.

## امکانات Stage 34

- پیام شمارندهٔ روزانه و تنظیم زمان ارسال
- پشتیبانی از چند گروه و تنظیمات مستقل هر گروه
- یادآوری‌ها، تولدها و مناسبت‌ها
- منوی شیشه‌ای و داشبورد وضعیت
- پاسخ مستقیم هوش مصنوعی با منشن یا Reply و امکان مشارکت خودجوش
- انتخاب مدل از فهرست زندهٔ OpenRouter و Google Gemini و امکان استفاده از ManageIt در صورت داشتن کلید معتبر
- پنج پروفایل لحن مستقل برای هر گروه: مؤدب، خودمانی، شوخ و پررو، بی‌ادب و رک، بی‌ادب افسارگسیخته؛ با شدت‌های جداگانه برای فحاشی، عامیانه‌گویی، شوخی دوپهلو، کل‌کل و پررویی

### 🧠 هوشمندی مشارکت و ضدتکرار در Stage 34

- **فعالیت چندنفره:** وقتی چند عضو در فاصلهٔ کوتاه در حال گفت‌وگو هستند، احتمال ورود بات بیشتر می‌شود.
- **تشخیص شوخی و کل‌کل:** رفت‌وبرگشت شوخی بین چند عضو می‌تواند احتمال پاسخ مرتبط را بالا ببرد.
- **سکوت هوشمند:** پیام‌های جدی، خبری یا نشانه‌های ناراحتی، مشارکت خودجوش را متوقف می‌کنند و یک دورهٔ سکوت کوتاه هم اعمال می‌شود.
- **جلوگیری از پرحرفی:** بعد از فعالیت خود بات، بر اساس حالت رفتاری گروه مدتی وارد بحث نمی‌شود.
- **ضدتکرار:** اثرانگشت پاسخ‌های اخیر در حافظهٔ موقت بررسی می‌شود تا پاسخ‌های خیلی شبیه تکرار نشوند.
- **حریم خصوصی و KV:** سیگنال‌های فعالیت شامل زمان، شناسهٔ فرستنده و نشانه‌های کلی پیام هستند؛ متن کامل مکالمه برای این تشخیص در KV ذخیره نمی‌شود.

حافظهٔ موقت Worker دائمی و مشترک بین تمام نمونه‌ها نیست؛ با جایگزینی یا راه‌اندازی مجدد نمونه ممکن است بخشی از سیگنال‌های اخیر از دست برود. این مسیر برای تحلیل فعالیت گروه، درخواست AI جداگانه‌ای برای هر پیام ایجاد نمی‌کند.

### 🎲 مشارکت خودجوش و پیام‌های آغازگر

در تنظیمات هر گروه دو رفتار مستقل در بخش **رفتار و تعامل** قابل تنظیم‌اند:

- **احتمال پاسخ خودجوش:** مالک می‌تواند احتمال پایه را روی ۷٪، ۱۵٪ یا ۲۳٪ قرار دهد. فعالیت چندنفره و رفت‌وبرگشت شوخی می‌توانند احتمال ورود را بیشتر کنند؛ موضوع جدی یا حساس باعث سکوت می‌شود.
- **سقف محافظتی:** حداکثر ۱۰ تلاش بررسی مشارکت خودجوش برای هر گروه در روز.
- **هدف روزانه پیام آغازگر:** مالک می‌تواند ۵، ۷ یا ۱۰ فرصت احتمالی در ساعت‌های پراکندهٔ ۰۸ تا ۲۳ تهران انتخاب کند یا قابلیت را خاموش کند.

عدد پیام آغازگر **سهمیه یا تضمین ارسال نیست**. بات فقط وقتی پیام می‌دهد که گروه اخیراً واقعاً فعال بوده، چند عضو در گفت‌وگو شرکت کرده باشند، مکالمه حدود ۸ دقیقه آرام شده باشد، موضوع جدی فعال نباشد و خود بات هم اخیراً پیام نداده باشد. اگر شرایط مناسب نباشد، نوبت حذف می‌شود و بات برای تکمیل هدف پیام جبرانی نمی‌فرستد.

زمان فرصت‌ها بدون ذخیرهٔ رکورد زمان‌بندی در KV محاسبه می‌شود. مشارکت خودجوش روی پیام‌های اعضا و پیام آغازگر دو مسیر جدا هستند.

هر دو گزینه از مسیر /menu → **رفتار و تعامل** در دسترس‌اند و تغییرشان فقط در اختیار مالک اصلی بات است.
### ✨ تعامل زنده در Stage 34

- **واکنش ایموجی:** بات پیام‌های دارای نشانهٔ روشن مثل شوخی، تشکر، تبریک یا تعجب را تشخیص می‌دهد و گاهی با یک واکنش مثل 😂، ❤️، 🎉، 😮 یا 👍 پاسخ می‌دهد. برای جلوگیری از شلوغی، واکنش‌ها احتمالی‌اند، بین آن‌ها مکث وجود دارد و پیام‌های حساس نادیده گرفته می‌شوند. اگر واکنش انتخابی در تنظیمات گروه مجاز نباشد، خطا ثبت و تلاش برای مدتی متوقف می‌شود.
- **حالت رفتاری:** سه حالت مستقل از پروفایل ادبیات گروه وجود دارد: متوازن، اجتماعی و کم‌حرف. این حالت‌ها احتمال مشارکت، فاصلهٔ سکوت و فراوانی واکنش‌ها را تغییر می‌دهند.
- **داشبورد آمار AI:** از مسیر `/menu` → **رفتار و تعامل** → **آمار هوش مصنوعی** تعداد تلاش‌های خودجوش، درخواست‌های مستقیم، پاسخ‌ها، سکوت‌ها، خطاها، پاسخ‌های تکراری حذف‌شده، واکنش‌های موفق/ناموفق و پیام‌های آغازگر ارسال‌شده را می‌بینی.
- **حریم خصوصی و KV:** داشبورد فقط آمار روزانه و اثرانگشت کوتاه پاسخ‌ها را نگه می‌دارد؛ متن پیام‌های گروه ذخیره نمی‌شود. تشخیص پویایی و شباهت زنده در حافظهٔ موقت Worker است و برای هر پیام روی KV چیزی نمی‌نویسد. آمار روزانه از همان کلید شمارش تلاش‌های خودجوش استفاده می‌کند.

واکنش‌های خودکار و حالت رفتاری از بخش **رفتار و تعامل** قابل خاموش/روشن یا تغییرند. تلگرام برای ربات غیرپریمیوم حداکثر یک واکنش روی هر پیام را می‌پذیرد؛ نوع واکنش و مجازبودن آن به تنظیمات گروه تلگرام هم بستگی دارد.

**فعلاً حافظهٔ مکالمه و شناخت رابطهٔ اعضا اضافه نشده‌اند.** این دو قابلیت در نسخه‌های آینده به‌صورت ماژول‌های مستقل و با کلید خاموش/روشن جداگانه اضافه می‌شوند تا تا زمانی که مالک گروه فعالشان نکرده، KV مصرف نکنند.
### 🎭 پروفایل‌های شخصیتی و لحن گروه

در Stage 34، لحن هوش مصنوعی دیگر یک حالت ثابت و یکسان برای همهٔ گروه‌ها نیست. مالک بات می‌تواند برای **هر گروه به‌صورت مستقل** یکی از پنج پروفایل زیر را انتخاب کند. تنظیم هر گروه جداگانه در KV ذخیره می‌شود؛ تغییر لحن یک گروه روی گروه‌های دیگر اثر ندارد.

| پروفایل | رفتار و کاربرد |
|---|---|
| **۱. مؤدب** | محترمانه و آرام؛ بدون فحش رکیک و شوخی جنسی، با امکان شوخی سبک و کنایهٔ ملایم در موقعیت مناسب. |
| **۲. خودمانی** | لحن رفاقتی و محاوره‌ای؛ اصطلاحات روزمره، تیکهٔ ملایم و گاهی فحش معمولی، بدون زیاده‌روی. این پروفایل پیش‌فرض گروه‌های جدید است. |
| **۳. شوخ و پررو** | حاضر‌جواب و اهل کل‌کل؛ کنایه‌های تیزتر، اصطلاحات کوچه‌بازاری و فحش گاه‌به‌گاه، با شوخی دوپهلو در فضای مناسب. |
| **۴. بی‌ادب و رک** | فحش صریح و کل‌کل سنگین در فضای رفاقتی؛ توهین قومیتی، نژادی، مذهبی، ملیتی، خانوادگی و ناموسی ممنوع است. |
| **۵. بی‌ادبِ افسارگسیخته 😂** | بی‌پرده‌ترین پروفایل؛ اگر فضا دوستانه است حتی فحش محبت‌آمیز و ابراز علاقه می‌کند و اگر کل‌کل یا فحاشی متقابل باشد می‌تواند تند جواب بدهد. فحش‌دادن دائمی نیست؛ شوخی +۱۸ و توهین خانوادگی/ناموسی فقط در صورت تناسب و ضرورت موقعیت. توهین علیه گروه‌های هویتی ممنوع است. |

هر پروفایل پنج بُعد را با شدت ۰ تا ۵ تنظیم می‌کند: **فحاشی، اصطلاحات عامیانه، شوخی جنسی/دوپهلو، کل‌کل و تیکه، پررویی در جواب**. عدد بالاتر یعنی آن ویژگی در لحن مجازتر و پررنگ‌تر است؛ به معنی استفادهٔ اجباری و مکانیکی در تک‌تک پیام‌ها نیست.

**روش تغییر لحن:** در گروه دستور /menu را بفرست، وارد بخش **تنظیمات گروه** شو و گزینهٔ **🎭 سبک ادبیات گروه** را انتخاب کن؛ سپس یکی از پنج پروفایل را بزن. تغییر پروفایل فقط در اختیار **مالک اصلی بات** است و مدیران گروه به‌تنهایی نمی‌توانند آن را عوض کنند.

**رفتار هوشمند:** پروفایل انتخاب‌شده هم روی پاسخ‌هایی که با منشن یا Reply درخواست می‌شوند اثر دارد و هم روی مشارکت خودجوش بات. در بحث جدی، فنی یا حساس، بات باید لحن را متناسب با موقعیت آرام‌تر کند؛ انتخاب پروفایل تند به معنی فحاشی بی‌ربط یا آزار مداوم یک عضو نیست.
- لقب دائمی اعضا با Reply روی پیام همان عضو
- حافظهٔ محدود اعضا و یادداشت‌های ثبت‌شده توسط مالک بات
- مدیران اختصاصی بات با سطح دسترسی محدودتر از مالک

**آمار روزانه، شبانه، مجموع پیام‌ها و رتبه‌بندی اعضا عمداً حذف شده‌اند.** فهرست اعضای شناخته‌شده همچنان برای لقب‌ها، حافظه و مدیران بات نگهداری می‌شود.

---

## ۱. چیزهایی که لازم داری

۱. یک حساب Cloudflare  
۲. یک حساب Telegram و یک Bot Token از BotFather  
۳. یک KV namespace در Cloudflare  
۴. شناسهٔ عددی اکانت تلگرامی خودت برای تنظیم مالک بات  
۵. در صورت نیاز به پاسخ هوشمند، یک API Key از OpenRouter، Google Gemini یا سرویس ManageIt

برای قابلیت‌های غیرهوش مصنوعی، کلید OpenRouter، Gemini یا ManageIt اجباری نیست؛ اما پاسخ‌گویی هوشمند بدون دست‌کم یک کلید معتبر AI کار نمی‌کند.

---

## ۲. ساخت ربات تلگرام و دریافت Token

۱. در تلگرام وارد [@BotFather](https://t.me/BotFather) شو.  
۲. دستور `/newbot` را بفرست.  
۳. نام نمایشی و سپس username ربات را انتخاب کن. username باید به `bot` ختم شود.  
۴. BotFather یک Token به تو می‌دهد.

Token را در GitHub، کد Worker، گروه تلگرام یا پیام عمومی قرار نده. این Token عملاً کلید کنترل ربات توست. آن را فقط به‌صورت Secret در Cloudflare ذخیره کن.

### شناسه عددی مالک بات

برای متغیر `BOT_OWNER_ID` به شناسه عددی اکانت شخصی تلگرامت نیاز داری، نه username و نه Token ربات. می‌توانی از یک ابزار شناسایی شناسه مثل [@userinfobot](https://t.me/userinfobot) کمک بگیری. این ابزار شخص ثالث است؛ فقط شناسهٔ عددی را بردار و هیچ Token یا کلید محرمانه‌ای برای آن نفرست.

---

## ۳. ساخت Worker در Cloudflare

۱. وارد [Cloudflare Dashboard](https://dash.cloudflare.com/) شو.  
۲. از بخش **Workers & Pages** گزینهٔ **Create application** را بزن.  
۳. یک Worker جدید بساز؛ برای شروع می‌توانی گزینهٔ **Hello World** را انتخاب کنی.  
۴. نامی مثل `bi-marefati-yourname` برای Worker انتخاب و Deploy کن.  
۵. پس از ساخته‌شدن Worker، وارد صفحهٔ آن شو و گزینهٔ **Edit code** را باز کن.  
۶. فایل [Stage 34](https://raw.githubusercontent.com/Haj3in/bi-marefati-worker/main/bi-marefati-stage35.mjs) را باز کن، همهٔ کد را انتخاب و کپی کن.  
۷. کد پیش‌فرض داخل Cloudflare را کامل پاک کن، کد Stage 34 را Paste کن و **Deploy** بزن.

در پایان، Cloudflare یک آدرس شبیه این به Worker می‌دهد:

`https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev`

این آدرس را نگه دار؛ در مرحلهٔ اتصال webhook لازم می‌شود.

راهنمای رسمی ساخت Worker: https://developers.cloudflare.com/workers/get-started/dashboard/

---

## ۴. ساخت KV و اتصال آن به Worker

بات اطلاعات تنظیمات گروه، فهرست اعضای شناخته‌شده، حافظهٔ اعضا، یادآوری‌ها، تولدها و مناسبت‌ها را در KV نگهداری می‌کند.

۱. در Cloudflare بخش **Workers & Pages** یا راهنمای رسمی KV را باز کن.  
۲. یک KV namespace جدید بساز؛ مثلاً `bi-marefati-data`.  
۳. وارد Worker خودت شو.  
۴. به مسیر **Settings → Bindings** برو.  
۵. گزینهٔ **Add → KV Namespace** را انتخاب کن.  
۶. در قسمت Variable name دقیقاً بنویس:

`DB`

۷. namespace ساخته‌شده را انتخاب و Deploy کن.

اسم متغیر باید دقیقاً `DB` باشد؛ کد از `env.DB` استفاده می‌کند. ساخت namespace به‌تنهایی کافی نیست و حتماً باید آن را با همین نام به Worker متصل کنی.

راهنمای رسمی KV و Binding:
- https://developers.cloudflare.com/kv/get-started/
- https://developers.cloudflare.com/kv/concepts/kv-bindings/

---

## ۵. تنظیم متغیرها و Secretها

در صفحهٔ Worker وارد **Settings → Variables and Secrets** شو. برای مقادیر محرمانه از نوع **Secret** استفاده کن و برای شناسهٔ مالک از نوع **Variable**.

| نام | نوع | اجباری | مقدار |
|---|---|---:|---|
| `BOT_TOKEN` | Secret | بله | Token دریافتی از BotFather |
| `WEBHOOK_SECRET` | Secret | بله | رشتهٔ تصادفی با حروف انگلیسی، عدد، `_` یا `-` |
| `BOT_OWNER_ID` | Variable | بله | شناسهٔ عددی اکانت تلگرام مالک |
| `OPENROUTER_API_KEY` | Secret | اختیاری | کلید OpenRouter |
| `MANAGEIT_API_KEY` | Secret | اختیاری | کلید ManageIt، فقط در صورت داشتن دسترسی |
| `GEMINI_API_KEY` | Secret | اختیاری | کلید Google Gemini API از AI Studio |

### ساخت WEBHOOK_SECRET

یک رشتهٔ تصادفی حداقل ۳۲ کاراکتری بساز. فقط حروف انگلیسی، عدد، خط زیر و خط تیره استفاده کن. نمونهٔ ساخت با PowerShell:

```powershell
$chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-".ToCharArray()
-join (1..48 | ForEach-Object { $chars | Get-Random })
```

خروجی را به‌عنوان مقدار `WEBHOOK_SECRET` ثبت کن و در جای امن نگه دار. همین مقدار بعداً برای فعال‌کردن webhook استفاده می‌شود.

**نکته:** `BOT_OWNER_ID` را به‌صورت Variable و Tokenها و API Keyها را حتماً به‌صورت Secret بساز. پس از افزودن یا تغییر مقادیر، Deploy را انجام بده.

راهنمای رسمی Cloudflare برای Secretها:
https://developers.cloudflare.com/workers/configuration/secrets/

---

## ۶. اتصال API هوش مصنوعی

### OpenRouter (گزینهٔ اصلی پیشنهادی)

۱. در [OpenRouter](https://openrouter.ai/) حساب بساز.  
۲. از [صفحهٔ API Keys](https://openrouter.ai/settings/keys) یک کلید جدید بساز.  
۳. برای کلید، سقف هزینه یا محدودیت مصرف تعیین کن.  
۴. کلید را کپی و در Cloudflare با نام `OPENROUTER_API_KEY` و نوع Secret ذخیره کن.

کد از API سازگار با Chat Completions استفاده می‌کند:

`https://openrouter.ai/api/v1/chat/completions`

فهرست مدل‌ها نیز از API خود OpenRouter به‌روزرسانی می‌شود. مدل پیش‌فرض `openrouter/free` است و در تنظیمات تعامل می‌توان مدل‌های موجود را انتخاب کرد.

مستندات:
- https://openrouter.ai/docs
- https://openrouter.ai/docs/api-reference/overview
- https://openrouter.ai/collections/free-models/

**درباره مدل‌های رایگان:** رایگان‌بودن به معنی بدون محدودیت‌بودن نیست. طبق راهنمای فعلی OpenRouter، مدل‌های free معمولاً تا ۲۰ درخواست در دقیقه و ۵۰ درخواست در روز دارند؛ سقف دقیق می‌تواند با سیاست حساب و تغییرات خود OpenRouter عوض شود. پیش از استفاده، صفحهٔ رسمی محدودیت‌ها را بررسی کن. برای هزینه‌های پولی هم سقف کلید را محدود کن.

### ManageIt (اختیاری)

اگر از سرویس ManageIt کلید API معتبر داری، آن را با نام `MANAGEIT_API_KEY` و نوع Secret در Cloudflare ثبت کن. کد فعلی از endpoint زیر استفاده می‌کند:

`https://ai.manageit.dev/api/v1/chat/completions`

دسترسی، مدل‌ها و محدودیت‌های این سرویس را از پنل و مستندات همان ارائه‌دهنده بررسی کن. برای نصب عمومی، OpenRouter مسیر مستند و قابل‌استفاده‌تری است؛ وجود این گزینه به معنی تضمین دسترسی رایگان یا دائمی ManageIt نیست.

### Google Gemini (ارائه‌دهندهٔ سوم)

۱. وارد [Google AI Studio](https://aistudio.google.com/apikey) شو و برای پروژهٔ خودت یک Gemini API Key بساز.  
۲. در Cloudflare از مسیر **Workers & Pages → Worker → Settings → Variables and Secrets** یک مورد از نوع **Secret** اضافه کن.  
۳. نام آن را دقیقاً `GEMINI_API_KEY` بگذار و کلید دریافتی را در مقدار Secret قرار بده.  
۴. بعد از ذخیره، Worker را Deploy کن.

این نسخه از API سازگار با OpenAI خود Gemini استفاده می‌کند:

`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`

برای دریافت فهرست زندهٔ مدل‌های قابل‌استفاده نیز endpoint زیر فراخوانی می‌شود:

`https://generativelanguage.googleapis.com/v1beta/openai/models`

مستندات رسمی:
- https://ai.google.dev/gemini-api/docs/openai
- https://ai.google.dev/api/models
- https://ai.google.dev/gemini-api/docs/api-key

**انتخاب Gemini داخل بات:** در گروه دستور `/menu` را بفرست، وارد **رفتار و تعامل → ارائه‌دهنده** شو و **Google Gemini** را انتخاب کن. سپس از گزینهٔ **تغییر مدل** فهرست زندهٔ مدل‌های متنی را باز کن و مدل موردنظر را انتخاب کن. برای بررسی اتصال نیز دستور `/aitest` را اجرا کن؛ تست برای هر سرویس دارای کلید، یک درخواست کوتاه می‌فرستد.

مدل پیش‌فرض اولیه `gemini-3.5-flash-lite` است، اما فهرست مدل‌ها از API خوانده می‌شود و می‌توانی مدل دیگری را انتخاب کنی. دسترسی مدل، سهمیهٔ درخواست، قیمت و امکان استفادهٔ رایگان به پروژه و حساب Google AI خودت بستگی دارد؛ رایگان یا نامحدود بودن هیچ مدلی تضمین نمی‌شود.

کلید را فقط در Cloudflare Secret ذخیره کن؛ آن را داخل فایل کد، GitHub یا پیام گروه قرار نده.

### اگر API هوش مصنوعی نگذاری چه می‌شود؟

قابلیت‌های مستقل مثل شمارنده، منو، یادآوری‌ها، تولدها و مناسبت‌ها می‌توانند کار کنند؛ اما پاسخ هوشمند بدون دست‌کم یک کلید معتبر از بین `OPENROUTER_API_KEY`، `MANAGEIT_API_KEY` و `GEMINI_API_KEY` کار نخواهد کرد.

---

## ۷. فعال‌کردن Cron برای زمان‌بندی

برای اجرای شمارندهٔ روزانه، یادآوری‌ها، تولدها، مناسبت‌ها و heartbeat زمان‌بندی، باید Cron Trigger فعال باشد.

۱. در Cloudflare وارد Worker شو.  
۲. به **Settings → Triggers → Cron Triggers** برو.  
۳. یک Cron Trigger اضافه کن.  
۴. عبارت زیر را وارد کن:

```text
*/5 * * * *
```

یعنی Worker هر پنج دقیقه اجرا شود. شمارنده و یادآوری‌ها در اولین چرخهٔ بعد از زمان سررسید پردازش می‌شوند و ممکن است حداکثر حدود پنج دقیقه تأخیر داشته باشند. heartbeat داشبورد برای صرفه‌جویی KV هر دو ساعت یک‌بار ذخیره می‌شود؛ خود Cron همچنان هر پنج دقیقه اجرا می‌شود.

Cronهای Cloudflare بر اساس UTC اجرا می‌شوند. در این بات، ساعت دستورهای شمارنده UTC است؛ اما یادآوری‌ها، تولدها و مناسبت‌ها با ساعت تهران پردازش می‌شوند.

راهنمای رسمی:
https://developers.cloudflare.com/workers/configuration/cron-triggers/

---

## ۸. اتصال Telegram Webhook

بعد از Deploy و تنظیم Secretها، باید Telegram را به آدرس Worker متصل کنی.

در Windows PowerShell این کد را اجرا کن و آدرس Worker خودت را جایگزین کن:

```powershell
$workerUrl = "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev"
$secret = Read-Host "WEBHOOK_SECRET"
Invoke-RestMethod -Method Post -Uri "$workerUrl/setup" -Headers @{ Authorization = "Bearer $secret" }
Remove-Variable secret
```

وقتی از تو مقدار خواسته شد، همان `WEBHOOK_SECRET` ذخیره‌شده در Cloudflare را وارد کن. اگر تنظیم موفق باشد، پاسخ JSON موفقیت Telegram و آدرس webhook را می‌بینی.

این endpoint از قبل در کد وجود دارد:
- فقط درخواست POST را می‌پذیرد.
- مقدار Authorization را با `WEBHOOK_SECRET` بررسی می‌کند.
- webhook را با HTTPS تنظیم می‌کند.
- Telegram نیز همین secret را در هدر درخواست‌های webhook می‌فرستد تا Worker درخواست ورودی را اعتبارسنجی کند.

برای بررسی سلامت Worker، این آدرس را باز کن:

`https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/health`

باید خروجی JSON با وضعیت online ببینی. اگر خطای `Worker configuration incomplete` دیدی، وجود چهار مورد زیر را بررسی کن: `BOT_TOKEN`، `WEBHOOK_SECRET`، `BOT_OWNER_ID` و Binding با نام `DB`.

---

## ۹. اضافه‌کردن بات به گروه

۱. بات را به گروه تلگرام اضافه کن.  
۲. برای عملکرد درست بررسی مدیران، بات باید در گروه Administrator باشد؛ Telegram تضمین می‌کند `getChatMember` برای سایر اعضا زمانی درست کار کند که بات ادمین گروه باشد.  
۳. دسترسی‌های غیرضروری مثل حذف پیام، مسدودکردن عضو یا تغییر اطلاعات گروه را فعال نکن.  
۴. توجه داشته باش بات‌های ادمین همهٔ پیام‌های گروه را دریافت می‌کنند؛ قبل از فعال‌سازی، اعضای گروه را از این موضوع مطلع کن.  
۵. یک مدیر انسانی گروه دستور زیر را اجرا کند:

`/bind`

۶. بعد از اتصال، دستور زیر را بفرست:

`/menu`

برای رفتار منشن، Reply و مشارکت خودجوش، دریافت پیام‌های معمول گروه لازم است. مستندات حریم خصوصی تلگرام:
https://core.telegram.org/bots/features#privacy-mode

---

## ۱۰. تنظیم شمارنده و قابلیت‌ها

دستورهای اصلی شمارنده (دسترسی مالک بات):

| دستور | کاربرد |
|---|---|
| `/status` | وضعیت شمارنده |
| `/setstart YYYY-MM-DD HH:MM` | تاریخ و ساعت شروع، بر اساس UTC |
| `/settime HH:MM` | ساعت ارسال روزانه، بر اساس UTC |
| `/setmessage متن` | تغییر متن پیام روزانه |
| `/pause` | توقف شمارنده |
| `/resume` | فعال‌کردن دوباره |
| `/reset` | شروع مجدد شمارش |

برای امکانات دیگر از `/menu` استفاده کن:
- یادآوری‌ها
- تولدها و مناسبت‌ها
- داشبورد وضعیت
- تنظیم رفتار و تعامل هوشمند
- انتخاب مدل و ارائه‌دهندهٔ AI
- مدیریت مدیران اختصاصی بات
- مدیریت لقب اعضا

ثبت لقب فقط به روش Reply انجام می‌شود: روی پیام عضو Reply کن و بنویس:

`/nickname لقب`

برای افزودن یادداشت حافظهٔ عضو، مالک بات روی یکی از پیام‌های خود بات Reply می‌کند، یوزرنیم عضو را در متن می‌آورد و یادداشت را می‌نویسد. این یادداشت در KV ذخیره می‌شود.

---

## ۱۱. داده‌ها و حریم خصوصی

Stage 34 آرشیو کامل پیام‌های گروه نمی‌سازد و متن پیام‌های عادی را به‌عنوان تاریخچه در KV ذخیره نمی‌کند. آمار شمارشی عملکرد AI برای هر گروه و هر روز نگهداری می‌شود، اما آمار پیام‌های اعضا یا رتبه‌بندی کاربران ذخیره نمی‌شود.

مواردی که ممکن است در KV ذخیره شوند:
- شناسه عددی تلگرام عضو و نام، نام خانوادگی، نام نمایشی و username
- زمان اولین شناسایی عضو
- لقب و یادداشت‌هایی که مالک بات عمداً برای عضو ذخیره می‌کند
- تنظیمات گروه، شمارنده، آمار روزانه AI (شمارنده‌ها و اثرانگشت پاسخ‌های خودجوش)، یادآوری‌ها، تولدها و مناسبت‌ها

**پردازش هوش مصنوعی با ذخیره‌سازی در KV فرق دارد:** وقتی بات برای پاسخ هوشمند فراخوانی می‌شود، متن پیام مرتبط و زمینهٔ لازم برای تولید پاسخ به ارائه‌دهندهٔ AI انتخاب‌شده فرستاده می‌شود. سیاست نگهداری و پردازش آن درخواست به همان ارائه‌دهنده بستگی دارد. اگر نمی‌خواهی متن پیام‌ها به سرویس AI ثالث فرستاده شود، کلید AI را تنظیم نکن یا قابلیت تعامل هوشمند را خاموش کن.

این مخزن عمومی است، اما Token و API Key نصب خودت نباید در آن قرار بگیرند. برای هر گروه و هر نصب از namespace اختصاصی استفاده کن.

---

## ۱۲. محدودیت‌های رایگان و هزینه

رایگان‌بودن Cloudflare یا ارائه‌دهندهٔ AI به معنی بی‌نهایت‌بودن ظرفیت نیست.

- سهمیهٔ Workers و KV به پلن و سیاست جاری Cloudflare بستگی دارد.
- تعداد گروه‌ها، اعضا و قابلیت‌های ماندگار روی مصرف KV اثر می‌گذارد.
- حالت اقتصادی برای کاهش خواندن و نوشتن‌های غیرضروری طراحی شده است، نه حذف کامل KV.
- heartbeat داشبورد حداکثر هر دو ساعت یک‌بار برای هر گروه در KV ذخیره می‌شود؛ خود Cron همچنان هر پنج دقیقه اجرا می‌شود.
- مشارکت خودجوش حداکثر ۱۰ تلاش روزانه برای هر گروه دارد.
- هدف پیام آغازگر غیرالزامی است؛ نوبت‌های نامناسب حذف می‌شوند و برای تکمیل هدف جبران نخواهند شد.
- محدودیت درخواست و هزینهٔ AI به مدل و ارائه‌دهنده بستگی دارد.

برای عددهای جاری و قیمت‌ها مستندات رسمی را بررسی کن:
- محدودیت‌های KV: https://developers.cloudflare.com/kv/platform/limits/
- قیمت KV: https://developers.cloudflare.com/kv/platform/pricing/
- محدودیت‌های Workers: https://developers.cloudflare.com/workers/platform/limits/
- قیمت Workers: https://developers.cloudflare.com/workers/platform/pricing/

## ۱۳. عیب‌یابی سریع

**خطای Worker configuration incomplete**
- Secretهای `BOT_TOKEN` و `WEBHOOK_SECRET` ثبت شده‌اند؟
- `BOT_OWNER_ID` یک شناسه عددی است؟
- KV namespace با Binding دقیقاً به نام `DB` متصل شده؟
- بعد از افزودن مقادیر Deploy کرده‌ای؟

**بات به پیام‌های عادی گروه واکنش نشان نمی‌دهد**
- مطمئن شو بات در گروه Administrator است.
- بررسی کن webhook با مسیر `/setup` ثبت شده باشد.
- آدرس `/health` را بررسی کن.
- از Cloudflare بخش Logs را ببین.

**دستور /bind رد می‌شود**
- دستور را یک مدیر انسانی گروه ارسال کند.
- بات باید ادمین گروه باشد تا بررسی وضعیت اعضا از طریق Telegram API قابل اتکا باشد.

**هوش مصنوعی پاسخ نمی‌دهد**
- Secret مربوط به ارائه‌دهندهٔ انتخاب‌شده را بررسی کن؛ برای Gemini نام دقیق آن `GEMINI_API_KEY` است.
- از منوی رفتار و تعامل، Provider و Model را بررسی کن.
- محدودیت روزانه، اعتبار API و وضعیت مدل را در پنل ارائه‌دهنده ببین.

**Cron اجرا نمی‌شود**
- عبارت Cron دقیقاً `*/5 * * * *` باشد.
- مسیر Settings → Triggers را بررسی کن.
- تغییر Cron ممکن است چند دقیقه برای انتشار در شبکه Cloudflare زمان نیاز داشته باشد.

---

## ۱۴. مجوز استفاده

این پروژه تحت مجوز MIT منتشر می‌شود. می‌توانی برای نصب شخصی یا گروه خودت از آن استفاده کنی، تغییرش بدهی و بازنشر کنی؛ متن مجوز و اطلاعیهٔ حق نشر باید همراه نسخه باقی بمانند. متن کامل در فایل `LICENSE` است.

## نکتهٔ پایانی

این پروژه یک ابزار مستقل و جامعه‌محور است و وابستگی رسمی به Telegram، Cloudflare، OpenRouter یا ManageIt ندارد. برای نصب عمومی، حتماً از Bot Token، شناسه مالک، KV namespace و کلیدهای API مخصوص خودت استفاده کن و ابتدا در یک گروه آزمایشی تست بگیر.


---

# English

## What is Bi-Marefati?

**Bi-Marefati** is a multi-purpose Telegram group bot combining group utilities, reminders and events, a daily counter, and a configurable AI personality. It can reply to mentions and replies, and may join group conversations when its participation is likely to be useful.

The goal is not to make a bot that talks all the time. Bi-Marefati aims to understand the room, follow the selected tone, avoid repetition, and stay quiet when the conversation calls for it.

## Features — Stage 34

### Smart spontaneous participation

- Multi-member activity can increase the chance of a relevant bot response.
- Back-and-forth humor between multiple members can make the bot more likely to join the banter.
- Serious, news-like, or distress-related signals suppress spontaneous replies for a cooldown period.
- A post-reply cooldown helps prevent the bot from dominating the conversation.
- Configurable base probability: 7%, 15%, or 23%.
- A safety cap of 10 spontaneous-participation attempts per group per day.

The activity tracker uses short-lived signals such as timestamps, sender IDs, and broad message cues. Full conversation text is not stored in KV for this feature. Worker memory is temporary and may be lost when an isolate is restarted or replaced.

### Conversation starters are opportunities, not quotas

The owner can configure 5, 7, or 10 possible daily starter opportunities, or turn the feature off. These are not guaranteed message counts.

At scattered times between 08:00 and 23:00 Tehran time, the bot checks for a natural opening: recent multi-member activity, a conversation that has slowed for roughly eight minutes, no active serious topic, and no recent bot message. Unsuitable opportunities are skipped; the bot does not send catch-up messages to fill a quota. Opportunity times do not require a persistent KV schedule record.

### Five independent group tone profiles

| Profile | Style |
|---|---|
| 1. Polite | Respectful, calm, light humor |
| 2. Casual | Friendly and conversational, mild teasing |
| 3. Playful | Witty, cheeky, and banter-oriented |
| 4. Blunt | Direct language and stronger friendly banter |
| 5. Unfiltered | Adult, outspoken humor adapted to the group |

Each profile controls profanity, slang, suggestive humor, roasting, and sass on a 0–5 scale. A higher setting does not force the bot to use that style in every response.

### Other capabilities

- Direct AI replies to mentions and replies to the bot.
- Emoji reactions to selected messages, subject to Telegram permissions.
- Quiet, Balanced, and Social behavior modes.
- OpenRouter, Google Gemini, and ManageIt provider integrations.
- Model selection from the bot menu where supported.
- Daily counter, reminders, birthdays, and group events.
- Multi-group configuration, interactive menu, and status dashboard.
- Owner-controlled managers, permanent nicknames, and limited member notes.
- Economy KV mode, caching, token budgets, and a lowest-cost preset.

New groups default to Economy mode. It reduces unnecessary reads and writes but does not eliminate KV. Some analytics are held in temporary Worker memory and may reset after a restart.

## Installation

1. Create a Telegram bot with BotFather.
2. Create a Cloudflare Worker.
3. Copy the [Stage 35 Worker source](https://raw.githubusercontent.com/Haj3in/bi-marefati-worker/main/bi-marefati-stage35.mjs) into the Worker and deploy.
4. Create a Cloudflare KV namespace and bind it with the exact variable name **DB**.
5. Add required settings under **Variables and Secrets**: BOT_TOKEN (Secret), WEBHOOK_SECRET (Secret), BOT_OWNER_ID (numeric Telegram owner ID), and at least one optional AI provider Secret: OPENROUTER_API_KEY, GEMINI_API_KEY, or MANAGEIT_API_KEY.
6. Add the Cron Trigger expression:

§§§text
*/5 * * * *
§§§

7. Configure the Telegram webhook from PowerShell:

§§§powershell
$workerUrl = "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev"
$secret = Read-Host "WEBHOOK_SECRET"
Invoke-RestMethod -Method Post -Uri "$workerUrl/setup" -Headers @{ Authorization = "Bearer $secret" }
Remove-Variable secret
§§§

8. Add the bot to your group as an Administrator, ask a human administrator to send /bind, then use /menu.

For AI replies, add at least one provider API key. Select the provider and model from the Behavior & Interaction menu. Use /aitest to test the connection.


## Stage 35: AI request queue and controlled concurrency

Stage 35 moves only AI generation jobs (direct mentions/replies, eligible spontaneous replies, and scheduled conversation starters) to **Cloudflare Queues**. Telegram commands, callback menus, reactions, reminders, birthdays, and other immediate group features remain on their existing paths.

- The webhook validates and routes the message, then publishes a compact JSON job to the queue instead of waiting for the AI provider.
- The consumer processes jobs from the same group sequentially within each delivered batch; different groups can progress in parallel.
- Provider gates limit simultaneous upstream calls within a consumer invocation: OpenRouter 2, ManageIt 1, Gemini 1. The dashboard consumer must be configured with **Maximum consumer invocations = 1** for the global cap assumed by this first version.
- Direct AI replies are prioritized over spontaneous replies when both are present in the same delivered batch.
- The producer and consumer use short-lived isolate memory for best-effort duplicate suppression. **This is not exactly-once processing** and it adds no per-job KV writes. If duplicate replies appear across isolates/restarts, or stronger per-group ordering is required, a later stage should add Durable Objects.
- Cloudflare Queues does not guarantee message delivery order. This version sorts messages by Telegram update/message ID inside each batch only; cross-batch ordering is not guaranteed.
- If the producer binding is absent, Stage 35 falls back to the existing inline AI path so the Worker remains usable during setup. Once the binding is configured, make sure the Queue consumer is also attached; otherwise queued jobs will wait in the Queue.

### Cloudflare Queue setup

1. Open **Workers & Pages → Queues** and create a queue named `bi-marefati-ai`.
2. Open the Worker → **Settings → Bindings → Add → Queue**, add a **Producer** binding with the variable name `AI_QUEUE`, and select `bi-marefati-ai`. Save and deploy the Worker.
3. Open **Queues → bi-marefati-ai → Settings → Consumer → Edit Consumer** and attach the same Worker as the **consumer**.
4. Set `Maximum batch size = 5`, `Maximum batch timeout = 1 second`, `Maximum consumer invocations = 1`, and `Maximum retries = 3`. Save the consumer.
5. Open the Worker’s `/health` URL and confirm `aiQueueProducerBinding: true` and `aiQueueMode: "queued"`. This confirms the producer binding exists; also verify the Queue page shows the Worker attached as consumer.

Cloudflare's current Free plan includes **10,000 Queue operations per day**. A message up to 64 KB typically consumes three operations on successful delivery (write, read, delete), so the rough theoretical ceiling is about 3,333 successfully processed AI jobs/day before retries and other usage. Retries add read operations. Free-plan queue messages are retained for 24 hours. Queue operations are separate from KV and AI tokens; Worker consumer invocations and CPU are still used. See [Queues pricing](https://developers.cloudflare.com/queues/platform/pricing/), [batching and retries](https://developers.cloudflare.com/queues/configuration/batching-retries/), and [consumer concurrency](https://developers.cloudflare.com/queues/configuration/consumer-concurrency/).

No KV key is created for each queued job, and queueing itself does not trigger an extra AI generation. It buffers the same AI call that Stage 34 would otherwise make inline. Provider limits and model costs still apply.

## Commands

| Command | Purpose |
|---|---|
| /menu | Main menu and settings |
| /bind | Bind the group |
| /status | Counter status |
| /setstart YYYY-MM-DD HH:MM | Set counter start time in UTC |
| /settime HH:MM | Set daily delivery time in UTC |
| /setmessage text | Change daily message text |
| /pause | Pause the counter |
| /resume | Resume the counter |
| /reset | Reset the counter |
| /aitest | Test configured AI providers |

To set a nickname, reply to a member's message with /nickname followed by the nickname.

## Privacy and cost

The project does not create a permanent archive of every group message. Relevant message content and context may be sent to the selected AI provider when an AI reply is requested. Member IDs, basic profile details, nicknames, owner-created notes, group settings, and persistent feature data may be stored in KV.

In Economy mode, AI analytics are kept in temporary Worker memory and may reset after a restart. Stage 34 activity detection uses short-lived in-memory signals; full conversation text is not stored in KV for this feature. AI request retention is governed by the selected provider's policies.

No free service is unlimited. Cloudflare quotas depend on the current plan; AI limits and costs depend on the selected model and provider. Economy mode reduces unnecessary KV operations but does not eliminate KV. Check the current Cloudflare Workers and KV limits and provider pricing before deployment.

## Contributing and license

Bug reports, suggestions, and pull requests are welcome. Please remove secrets and personal data from logs. Explain the possible KV, AI, and Cron cost impact of changes, and run syntax checks before submitting a PR.

Released under the **MIT License**. See LICENSE.

<div align="center">

**Built for better group conversations — not more noise.**

</div>
