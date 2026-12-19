# بی‌معرفتی — راهنمای نصب Stage 25

بات تلگرامی گروه با شخصیت شوخ و طعنه‌آمیز، قابلیت‌های مدیریتی، یادآوری، تولد و مناسبت، حافظهٔ محدود اعضا و پاسخ‌گویی هوشمند.

> این مخزن عمومی است. هر نصب باید از **توکن تلگرام، شناسهٔ مالک، KV namespace و کلیدهای API خودش** استفاده کند. هیچ‌کدام از اطلاعات نصب شخصی توسعه‌دهنده داخل Stage 25 قرار داده نشده‌اند.

## فایل‌ها و لینک‌ها

- مخزن GitHub: https://github.com/Haj3in/bi-marefati-worker
- فایل کامل Worker برای کپی‌کردن: [bi-marefati-stage25.mjs](https://github.com/Haj3in/bi-marefati-worker/blob/stage25-full-feature-restoration/bi-marefati-stage25.mjs)
- نسخهٔ خام فایل برای انتخاب و کپی مستقیم: [Raw JavaScript](https://raw.githubusercontent.com/Haj3in/bi-marefati-worker/stage25-full-feature-restoration/bi-marefati-stage25.mjs)
- ساخت ربات تلگرام: https://t.me/BotFather
- پنل Cloudflare: https://dash.cloudflare.com/
- مستندات Telegram Bot API: https://core.telegram.org/bots/api
- مستندات Cloudflare Workers: https://developers.cloudflare.com/workers/
- ساخت API Key در OpenRouter: https://openrouter.ai/settings/keys
- ساخت Gemini API Key در Google AI Studio: https://aistudio.google.com/apikey

## امکانات Stage 25

- پیام شمارندهٔ روزانه و تنظیم زمان ارسال
- پشتیبانی از چند گروه و تنظیمات مستقل هر گروه
- یادآوری‌ها، تولدها و مناسبت‌ها
- منوی شیشه‌ای و داشبورد وضعیت
- پاسخ مستقیم هوش مصنوعی با منشن یا Reply و امکان مشارکت خودجوش
- انتخاب مدل از فهرست زندهٔ OpenRouter و Google Gemini و امکان استفاده از ManageIt در صورت داشتن کلید معتبر
- پنج پروفایل قابل‌انتخاب لحن برای هر گروه: مؤدب، خودمانی، شوخ و پررو، بی‌ادب و رک، بی‌ادب افسارگسیخته؛ همراه با شدت‌های مستقل فحاشی، اصطلاحات عامیانه، شوخی دوپهلو، کل‌کل و پررویی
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
۶. فایل [Stage 25](https://raw.githubusercontent.com/Haj3in/bi-marefati-worker/stage25-full-feature-restoration/bi-marefati-stage25.mjs) را باز کن، همهٔ کد را انتخاب و کپی کن.  
۷. کد پیش‌فرض داخل Cloudflare را کامل پاک کن، کد Stage 25 را Paste کن و **Deploy** بزن.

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

یعنی Worker هر پنج دقیقه اجرا شود. شمارنده و یادآوری‌ها در اولین چرخهٔ بعد از زمان سررسید پردازش می‌شوند و ممکن است حداکثر حدود پنج دقیقه تأخیر داشته باشند. heartbeat داشبورد نیز هر ۱۵ دقیقه ذخیره می‌شود تا نوشتن‌های غیرضروری KV کمتر شود.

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

باید خروجی JSON با وضعیت `online` و مرحلهٔ `24` ببینی. اگر خطای `Worker configuration incomplete` دیدی، وجود چهار مورد زیر را بررسی کن: `BOT_TOKEN`، `WEBHOOK_SECRET`، `BOT_OWNER_ID` و Binding با نام `DB`.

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

Stage 25 آرشیو کامل پیام‌های گروه نمی‌سازد و متن پیام‌های عادی را به‌عنوان تاریخچه در KV ذخیره نمی‌کند. آمار و شمارش پیام نیز در این نسخه وجود ندارد.

مواردی که ممکن است در KV ذخیره شوند:
- شناسه عددی تلگرام عضو و نام، نام خانوادگی، نام نمایشی و username
- زمان اولین شناسایی عضو
- لقب و یادداشت‌هایی که مالک بات عمداً برای عضو ذخیره می‌کند
- تنظیمات گروه، شمارنده، یادآوری‌ها، تولدها و مناسبت‌ها

**پردازش هوش مصنوعی با ذخیره‌سازی در KV فرق دارد:** وقتی بات برای پاسخ هوشمند فراخوانی می‌شود، متن پیام مرتبط و زمینهٔ لازم برای تولید پاسخ به ارائه‌دهندهٔ AI انتخاب‌شده فرستاده می‌شود. سیاست نگهداری و پردازش آن درخواست به همان ارائه‌دهنده بستگی دارد. اگر نمی‌خواهی متن پیام‌ها به سرویس AI ثالث فرستاده شود، کلید AI را تنظیم نکن یا قابلیت تعامل هوشمند را خاموش کن.

این مخزن عمومی است، اما Token و API Key نصب خودت نباید در آن قرار بگیرند. برای هر گروه و هر نصب از namespace اختصاصی استفاده کن.

---

## ۱۲. محدودیت‌های رایگان و هزینه

رایگان‌بودن Cloudflare یا ارائه‌دهندهٔ AI به معنی بی‌نهایت‌بودن ظرفیت نیست.

در زمان نگارش این راهنما، Workers KV در پلن Free سقف‌های روزانه دارد: ۱۰۰٬۰۰۰ خواندن، ۱٬۰۰۰ نوشتن، ۱٬۰۰۰ حذف و ۱٬۰۰۰ درخواست List در روز. پس از عبور از سقف یک نوع عملیات، عملیات بعدی همان نوع تا زمان بازنشانی سهمیه ممکن است با خطا روبه‌رو شوند. با Cron پنج‌دقیقه‌ای Stage 25 تقریباً ۲۸۸ درخواست List زمان‌بندی در روز انجام می‌دهد؛ در نتیجه برای سایر درخواست‌های List هم ظرفیت باقی می‌ماند. سهمیه‌ها و قیمت‌ها را پیش از استفادهٔ عمومی بررسی کن.

Stage 25 نوشتن اطلاعات عضو را فقط هنگام شناسایی عضو جدید، تغییر مشخصات یا پاک‌سازی یک‌بارهٔ شمارنده‌های قدیمی انجام می‌دهد؛ اما سایر بخش‌ها مثل تنظیمات گروه، درخواست‌های AI، یادآوری‌ها و زمان‌بندی همچنان از KV استفاده می‌کنند. در مسیر ثبت اعضا، هر پیام معمولی در گروه متصل معمولاً دست‌کم دو خواندن KV دارد: بررسی اتصال گروه و خواندن فهرست اعضا؛ قابلیت‌های دیگر ممکن است خواندن‌های بیشتری ایجاد کنند. بنابراین این نسخه مصرف KV را کم می‌کند، اما آن را صفر یا نامحدود نمی‌کند.

- محدودیت‌های KV: https://developers.cloudflare.com/kv/platform/limits/
- قیمت KV: https://developers.cloudflare.com/kv/platform/pricing/
- قیمت Workers: https://developers.cloudflare.com/workers/platform/pricing/

---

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
