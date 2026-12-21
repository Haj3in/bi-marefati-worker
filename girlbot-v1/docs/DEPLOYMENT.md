# نصب و راه‌اندازی نازگل روی Cloudflare Workers

این راهنما برای پوشه‌ی girlbot-v1 در شاخه‌ی girlbot-v3-gemini-model-management نوشته شده است. نصب باید با Worker، Bot Token و KV namespace مستقل انجام شود.

## ۱. پیش‌نیازها
- حساب Telegram و دسترسی به @BotFather.
- حساب Cloudflare با امکان ساخت Workers و KV.
- Node.js نسخه 22 و npm.
- Git و PowerShell در Windows یا ترمینال معادل.
- حداقل یک کلید API: Gemini یا OpenRouter. می‌توان هر دو را تنظیم کرد.

## ۲. دریافت سورس و تست اولیه
در PowerShell:

    git clone --branch girlbot-v3-gemini-model-management --single-branch https://github.com/Haj3in/bi-marefati-worker.git
    cd bi-marefati-worker\girlbot-v1
    npm test

تست‌ها با node:test و پاسخ‌های Mock اجرا می‌شوند؛ بنابراین برای این مرحله به API Key واقعی یا Token تلگرام نیاز نیست.

## ۳. ساخت ربات تلگرام
1. در تلگرام به @BotFather برو.
2. دستور /newbot را اجرا و نام و username جدید انتخاب کن.
3. Token را در Password Manager یا محل امن نگه دار.
4. username بدون @ را برای مقدار BOT_USERNAME نگه دار.

**Token بی‌معرفتی یا ربات دیگری را استفاده نکن.** هر Bot Token فقط یک مقصد Webhook فعال دارد؛ استفاده‌ی مجدد از Token می‌تواند Webhook ربات قبلی را تغییر دهد.

## ۴. ساخت Worker و KV اختصاصی
از پوشه‌ی girlbot-v1:

    npx wrangler login
    npx wrangler kv namespace create GIRL_BOT_KV

خروجی دستور دوم یک Namespace ID می‌دهد. آن را کپی کن.

فایل نمونه را بساز:

    Copy-Item .\wrangler.toml.example .\wrangler.toml
    notepad .\wrangler.toml

در wrangler.toml:
- نام Worker را به نام جدید و یکتا تغییر بده.
- BOT_USERNAME را بدون @ وارد کن.
- BOT_DISPLAY_NAME را به نام دلخواه (مثلاً نازگل) تغییر بده.
- شناسه‌ی KV ساخته‌شده را جایگزین مقدار نمونه‌ی id کن.
- Binding حتماً باید GIRL_BOT_KV باشد؛ کد همین نام را می‌خواند.
- Provider پیش‌فرض GEMINI است؛ برای OpenRouter می‌توان AI_PROVIDER را به openrouter تغییر داد.

نمونه‌ی Binding:

    [[kv_namespaces]]
    binding = "GIRL_BOT_KV"
    id = "PASTE_YOUR_NEW_NAMESPACE_ID"

فایل wrangler.toml در .gitignore قرار دارد. آن را Commit نکن و برای عموم نفرست.

## ۵. ثبت Secretها
در پوشه‌ی girlbot-v1 این فرمان‌ها را جداگانه اجرا کن و هنگام Prompt مقدار را وارد کن:

    npx wrangler secret put BOT_TOKEN
    npx wrangler secret put TELEGRAM_WEBHOOK_SECRET

برای AI حداقل یکی از دو مورد زیر لازم است:

    npx wrangler secret put GEMINI_API_KEY

یا:

    npx wrangler secret put OPENROUTER_API_KEY

برای فعال‌بودن هر دو Provider، هر دو Secret را ثبت کن. نام‌ها باید دقیقاً همین باشند:
- BOT_TOKEN
- TELEGRAM_WEBHOOK_SECRET
- GEMINI_API_KEY
- OPENROUTER_API_KEY

TELEGRAM_WEBHOOK_SECRET را خودت با حروف انگلیسی، عدد، خط زیر یا خط تیره و طول مناسب به‌صورت تصادفی بساز. همین مقدار باید در مرحله‌ی ثبت Webhook استفاده شود. آن را با Token تلگرام یا API Key اشتباه نگیر.

کلیدها را در vars، سورس، GitHub، Screenshot عمومی یا پیام گروه قرار نده.

## ۶. Deploy کردن Worker

    npx wrangler deploy

بعد از انتشار، Cloudflare یک URL شبیه این نشان می‌دهد:

    https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev

مسیر سلامت را باز کن:

    https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/health

بررسی کن:
- status برابر ok باشد.
- telegramTokenConfigured برابر true باشد.
- webhookSecretConfigured برابر true باشد.
- kvConfigured برابر true باشد.
- حداقل یکی از geminiApiConfigured یا openRouterConfigured برابر true باشد.

مقدار Secretها در این Endpoint نمایش داده نمی‌شود.

## ۷. ثبت Webhook تلگرام
Webhook باید به مسیر دقیق /telegram متصل شود و secret_token باید دقیقاً با Secret ثبت‌شده در Cloudflare برابر باشد.

در PowerShell:

    $botToken = Read-Host "Telegram BOT_TOKEN"
    $hookSecret = Read-Host "TELEGRAM_WEBHOOK_SECRET"
    $workerUrl = "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev"

    $body = @{
        url = "$workerUrl/telegram"
        secret_token = $hookSecret
        allowed_updates = @("message", "callback_query")
    } | ConvertTo-Json -Depth 5

    Invoke-RestMethod -Method Post -Uri "https://api.telegram.org/bot$botToken/setWebhook" -ContentType "application/json" -Body $body

    Remove-Variable botToken, hookSecret, body

YOUR-WORKER را با URL واقعی جایگزین کن. اگر پاسخ تلگرام ok: true نداد، Token، Secret، آدرس و لاگ Worker را بررسی کن. می‌توان با Telegram getWebhookInfo هم مقصد Webhook را بررسی کرد؛ خروجی حاوی اطلاعات حساس را عمومی نکن.

## ۸. آزمایش در چت خصوصی
1. به ربات /start بده؛ باید پیام خوش‌آمد و منو بیاید.
2. /help را بررسی کن.
3. یک پیام متنی بفرست؛ بات باید پاسخ AI بدهد.
4. /settings را باز کن و چهار مود و Providerها را بررسی کن.
5. /models را باز کن و فهرست مدل را ببین.
6. /refreshmodels را اجرا کن تا کاتالوگ تازه دریافت شود.
7. یک مدل انتخاب کن و دوباره پیام متنی بفرست.

اگر فهرست مدل‌ها خطا داد، Secret Provider، اعتبار حساب، دسترسی مدل، سهمیه و Cloudflare Logs را بررسی کن. حضور مدل در فهرست، تضمین‌کننده‌ی دسترسی حساب به آن مدل نیست.

## ۹. آزمایش در گروه
1. ربات را به گروه آزمایشی اضافه کن.
2. برای بررسی قابل‌اتکای مدیران، ربات را Administrator کن. مجوزهای حذف پیام، مسدودکردن عضو یا تغییر اطلاعات گروه را بی‌دلیل نده.
3. در گروه با منشن‌کردن ربات و نیز Reply به پیام خود ربات تست کن.
4. /settings را باز کن؛ تغییر تنظیمات گروه فقط باید برای Creator/Administrator پذیرفته شود.
5. کاربر عادی نباید بتواند تنظیمات را با Callback تغییر دهد.

این نسخه در گروه بدون منشن یا Reply به خود بات، خودجوش پیام نمی‌فرستد. اگر بات Administrator است، اعضا را درباره‌ی دریافت پیام‌ها و ارسال محتوای لازم به Provider AI مطلع کن.

## ۱۰. عیب‌یابی
| نشانه | بررسی |
|---|---|
| kvConfigured برابر false | Binding دقیق GIRL_BOT_KV و Deploy را بررسی کن |
| telegramTokenConfigured برابر false | Secret با نام BOT_TOKEN ثبت نشده یا Deploy لازم است |
| Webhook پاسخ 401 می‌دهد | مقدار Header تلگرام باید با TELEGRAM_WEBHOOK_SECRET برابر باشد |
| بات هیچ پیامی دریافت نمی‌کند | getWebhookInfo، مسیر /telegram و Cloudflare Logs را بررسی کن |
| بات در گروه پاسخ نمی‌دهد | منشن دقیق یا Reply به پیام بات؛ عضویت و تنظیمات Privacy را بررسی کن |
| تغییر تنظیمات گروه رد می‌شود | بات باید Administrator و کاربر اجراکننده مدیر گروه باشد |
| Gemini/OpenRouter خطا می‌دهد | کلید، مدل، اعتبار حساب، سهمیه و خطای 429 را بررسی کن |
| مدل انتخاب‌شده دیگر کار نمی‌کند | /refreshmodels اجرا و مدل فعال دیگری انتخاب کن |
| خطای KV | Namespace اختصاصی و Binding GIRL_BOT_KV را بررسی کن |

## ۱۱. به‌روزرسانی
برای دریافت آخرین تغییرات همین شاخه:

    git pull origin girlbot-v3-gemini-model-management
    npm test
    npx wrangler deploy

قبل از جایگزین‌کردن KV، Namespace را پاک نکن؛ تنظیمات چت‌ها و کاتالوگ مدل‌ها در آن نگه‌داری می‌شوند. برای تست نسخه‌ی جدید بهتر است Worker و KV آزمایشی جدا بسازی.

## ۱۲. هزینه و محدودیت‌ها
- سورس و تست‌های Mock برای اجرا به AI API Key نیاز ندارند؛ پاسخ واقعی AI به Provider، مدل و سهمیه‌ی حساب بستگی دارد.
- مدل رایگان به معنی ظرفیت نامحدود یا دسترسی دائمی نیست.
- Workers و KV نیز محدودیت و سهمیه‌ی پلن دارند.
- در این شاخه Queue یا Cron لازم نیست؛ فقط Worker، Telegram Webhook و KV استفاده می‌شوند.
- نرخ‌ها و محدودیت‌های روز را از مستندات رسمی بررسی کن:
  - https://developers.cloudflare.com/workers/platform/limits/
  - https://developers.cloudflare.com/kv/platform/limits/
  - https://developers.cloudflare.com/workers/platform/pricing/
  - https://openrouter.ai/docs
  - https://ai.google.dev/gemini-api/docs

## ۱۳. چک‌لیست قبل از تحویل
- [ ] npm test اجرا شده است.
- [ ] /health همه‌ی Secretها و Bindingهای موردنیاز را تأیید می‌کند.
- [ ] Webhook به Worker درست وصل شده است.
- [ ] /start و پاسخ AI در Private تست شده‌اند.
- [ ] منشن، Reply و سطح دسترسی ادمین در گروه تست شده‌اند.
- [ ] KV همین پروژه مستقل است.
- [ ] هیچ Token یا API Key در Git، Log یا مستندات نیست.
- [ ] محدودیت‌های KNOWN_ISSUES.md برای صاحب بات توضیح داده شده‌اند.
