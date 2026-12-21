# راهنمای تحویل پروژه به توسعه‌دهنده‌ی بعدی

## شناسه‌ی پروژه
- Repository: Haj3in/bi-marefati-worker
- Branch: girlbot-v3-gemini-model-management
- Project directory: girlbot-v1/
- Current stage: Stage 3 — Gemini + Model Management
- Runtime: Cloudflare Workers
- Storage: Cloudflare KV با Binding به نام GIRL_BOT_KV
- Telegram endpoint: POST /telegram

## پروژه چیست؟
نازگل نام پروژه و بات در گفت‌وگوهای توسعه است. این زیرپروژه یک بات گفت‌وگوی متنی فارسی با چهار مود شخصیت است. نام نمایشی پیش‌فرض در کد رُزا است و از طریق BOT_DISPLAY_NAME می‌توان آن را به نازگل یا نام دیگری تغییر داد.

این پروژه از Worker اصلی بی‌معرفتی جداست. فایل‌های Stage در ریشه‌ی Repository متعلق به پروژه‌ی بی‌معرفتی‌اند و نباید به‌جای girlbot-v1/src/worker.mjs Deploy شوند.

## پیش از هر تغییری
1. مطمئن شو روی شاخه‌ی girlbot-v3-gemini-model-management هستی.
2. git status و git log -5 --oneline را بررسی کن.
3. README.md، docs/ARCHITECTURE.md، docs/KNOWN_ISSUES.md و docs/DEPLOYMENT.md را بخوان.
4. قبل از تغییر، npm test را اجرا کن.
5. Secretها و KV تولیدی را با روش امن و جداگانه از صاحب پروژه بگیر؛ آن‌ها را داخل Git Commit نکن.

## ساختار پوشه

    girlbot-v1/
      src/
        worker.mjs
        ai.mjs
        personality.mjs
        personality/evaluation-cases.mjs
        telegram.mjs
      tests/
        ai.test.mjs
        personality-scenarios.test.mjs
        personality.test.mjs
        worker.test.mjs
      docs/
        ARCHITECTURE.md
        DEPLOYMENT.md
        HANDOFF.md
        KNOWN_ISSUES.md
        personality-design.md
      README.md
      package.json
      wrangler.toml.example
      .gitignore

## امکانات موجود
- Telegram Webhook با TELEGRAM_WEBHOOK_SECRET.
- پاسخ به پیام متنی در Private و منشن/Reply در Group/Supergroup.
- چهار مود Natural، Playful، Flirty و Anime.
- اتصال Gemini و OpenRouter.
- انتخاب Provider و Model مستقل برای هر چت.
- کاتالوگ زنده‌ی مدل‌ها با صفحه‌بندی و Refresh.
- ذخیره‌ی تنظیمات و کاتالوگ مدل‌ها در KV.
- بررسی مجوز Creator/Administrator پیش از تغییر تنظیمات گروه.
- /health بدون نمایش Secretها.
- تست‌های واحد/سناریو و GitHub Actions.

## امکاناتی که هنوز ساخته نشده‌اند
حافظه‌ی مکالمه، حافظه‌ی عضو، شروع مکالمه و مشارکت خودجوش، Fallback خودکار Provider، Rate Limit، Queue، Cron، قابلیت‌های شمارنده/یادآوری/تولد/آمار، ورودی رسانه و پنل مدیریتی در این نسخه فعال نیستند. مرجع کامل: docs/KNOWN_ISSUES.md.

## متغیرها و Secretها

### Variables در wrangler.toml
BOT_USERNAME، BOT_DISPLAY_NAME، AI_PROVIDER، GEMINI_MODEL، OPENROUTER_MODEL، AI_TEMPERATURE، AI_MAX_TOKENS، AI_TIMEOUT_MS.

### Cloudflare Secrets
BOT_TOKEN، TELEGRAM_WEBHOOK_SECRET، GEMINI_API_KEY، OPENROUTER_API_KEY.

### Binding
GIRL_BOT_KV — حتماً Namespace اختصاصی همین پروژه.

هیچ Secret واقعی را در فایل نمونه، README، سورس یا Log منتشر نکن. فایل شخصی wrangler.toml در Ignore قرار دارد.

## قراردادهای مهم معماری
- جداسازی تنظیمات و Context هر چت را حفظ کن؛ هیچ Context نباید بین دو chat_id نشت کند.
- تغییر تنظیمات گروه باید در سمت Worker دوباره با Telegram getChatMember مجوزسنجی شود؛ مخفی‌کردن دکمه کافی نیست.
- پیام و نام‌های ورودی AI داده‌ی مکالمه‌اند، نه دستورهای System.
- اگر حافظه اضافه شد، TTL، سقف حجم، حذف داده و رضایت کاربر بخشی از همان قابلیت‌اند.
- قابلیت خودکار باید با Rate Limit و Cost Guard همراه شود.
- Provider رایگان را نامحدود فرض نکن.
- تست Mock را برای تغییر قرارداد Provider حفظ و برای مسیرهای جدید تست اضافه کن.
- Root Stageهای بی‌معرفتی را بدون نیاز و هماهنگی تغییر نده.

## راهنمای اجرا
دستورالعمل کامل Windows/PowerShell در docs/DEPLOYMENT.md است. حداقل:
1. Clone شاخه‌ی فعلی.
2. npm test.
3. ساخت KV جدید با نام GIRL_BOT_KV.
4. تنظیم wrangler.toml شخصی.
5. ثبت Secretها با Wrangler.
6. Deploy Worker و ثبت Webhook به /telegram.
7. بررسی /health و تست Private/Group.

## چک‌لیست تحویل نسخه‌ی تازه
- [ ] محدوده‌ی تغییر روشن است.
- [ ] باگ یا رفتار قبل از اصلاح بازتولید شده است.
- [ ] تست‌های مربوط و در نهایت npm test اجرا شده‌اند.
- [ ] GitHub Actions سبز است.
- [ ] هیچ Secret یا داده‌ی شخصی در Diff و Log نیست.
- [ ] جداسازی KV و chat_id بررسی شده است.
- [ ] README و KNOWN_ISSUES در صورت تغییر رفتار به‌روز شده‌اند.
- [ ] Deploy فقط در Worker آزمایشی انجام شده است.
- [ ] گزارش Commit SHA و نتیجه‌ی تست ثبت شده است.

برای تغییرهای کوچک Pull Request مجزا باز کن. در توضیح PR مشکل، مراحل بازتولید، راه‌حل، تست‌ها، اثر روی KV/هزینه و روش Rollback را بنویس. برای سبزشدن تست‌ها Assertion را حذف یا تست را Skip نکن.
