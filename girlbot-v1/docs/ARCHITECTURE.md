# معماری فنی Girlbot V1

## نمای کلی
این زیرپروژه یک Cloudflare Worker ماژولار با Telegram Webhook است. Worker درخواست‌های Telegram Update را اعتبارسنجی می‌کند، نوع پیام را تشخیص می‌دهد، تنظیمات همان چت را از KV می‌خواند، در صورت نیاز پیام را به Provider انتخاب‌شده می‌فرستد و پاسخ را از Telegram Bot API ارسال می‌کند.

    Telegram
       |
       | POST /telegram
       v
    src/worker.mjs
       |-- secret-token validation
       |-- message ----------------------+
       |-- callback_query                |
                                          v
                                    shouldRespond()
                                          |
                                    per-chat settings
                                          |
                                          v
                                      src/ai.mjs
                                       /       \\
                                    Gemini   OpenRouter
                                       \\       /
                                          v
                                    generated text
                                          |
                                          v
                                     src/telegram.mjs
                                          |
                                          v
                                      Telegram API

## اجزای سورس
| مسیر | مسئولیت |
|---|---|
| src/worker.mjs | Routeها، Webhook، پردازش پیام و Callback، منوها، دسترسی ادمین و ذخیره‌ی تنظیمات |
| src/ai.mjs | اتصال Gemini و OpenRouter، دریافت کاتالوگ مدل‌ها، اعتبارسنجی Model ID، Timeout و استخراج پاسخ |
| src/personality.mjs | هویت اصلی، تعریف چهار مود، مثال‌های مرجع و ساخت System Prompt |
| src/personality/evaluation-cases.mjs | ۲۸ سناریوی ارزیابی شخصیت؛ ۷ مورد برای هر مود |
| src/telegram.mjs | Wrapper تلگرام، ارسال متن و تقسیم متن بلند، Callback و Cache هویت بات |
| tests/ai.test.mjs | تست Mock تولید پاسخ و کاتالوگ Providerها |
| tests/personality.test.mjs | تست نسخه، مودها، قوانین شخصیت و طول Prompt |
| tests/personality-scenarios.test.mjs | تست پوشش سناریوها |
| tests/worker.test.mjs | تست Health، احراز Webhook، تنظیمات و Callback |
| wrangler.toml.example | نمونه‌ی تنظیمات غیرمحرمانه‌ی استقرار |
| README.md | معرفی قابلیت‌ها و شروع سریع |

## مسیر دریافت پیام
1. Telegram یک Update را به POST /telegram می‌فرستد.
2. Worker وجود TELEGRAM_WEBHOOK_SECRET را بررسی می‌کند و Header با نام X-Telegram-Bot-Api-Secret-Token را با آن مقایسه می‌کند.
3. Update از نوع message به handleMessage و Update از نوع callback_query به handleCallback می‌رود.
4. پیام‌های فاقد متن، پیام‌های ارسالی بات‌ها و چت‌های نامعتبر کنار گذاشته می‌شوند.
5. دستورهای شناخته‌شده قبل از فراخوانی AI پردازش می‌شوند.
6. در Private پیام متنی واجد شرایط است؛ در Group/Supergroup فقط منشن یا Reply به پیام خود بات پذیرفته می‌شود.
7. تنظیمات چت از KV خوانده می‌شوند؛ مود، Provider و مدل انتخابی به generateReply داده می‌شوند.
8. پاسخ با sendText ارسال می‌شود و متن طولانی به قطعات سازگار با محدودیت Telegram تقسیم می‌شود.

## مجوز تغییر تنظیمات
- در Private، کاربر همان چت می‌تواند تنظیمات خود را تغییر دهد.
- در Group/Supergroup، canChangeSettings از Telegram API و getChatMember استفاده می‌کند.
- فقط status برابر creator یا administrator پذیرفته می‌شود.
- بات باید در گروه Administrator باشد تا بررسی وضعیت سایر اعضا از Telegram API قابل اتکا باشد.
- نمایش منو به‌تنهایی مجوز تغییر نمی‌دهد؛ مجوز در سمت Worker دوباره بررسی می‌شود.

## طراحی شخصیت
تابع buildSystemPrompt در personality.mjs هویت پایه و مود انتخابی را به System Prompt تبدیل می‌کند. نام نمایشی از BOT_DISPLAY_NAME می‌آید و مقدار پیش‌فرض سورس رُزا است.

اولویت‌های شخصیت:
1. پاسخ مرتبط و درست
2. فارسی محاوره‌ای طبیعی
3. ثبات هویت پایه
4. هوش اجتماعی و تشخیص موقعیت
5. تفاوت قابل تشخیص مودها
6. تنوع و پرهیز از تکرار

۲۸ سناریوی تست، دسته‌هایی مثل سلام، کل‌کل، اختلاف نظر، تعریف، جدیت، سؤال factual، ادامه‌ی مکالمه، مرزبندی، گروه، Pickup Line و رد شدن را پوشش می‌دهند. تست‌ها ساختار و پوشش را می‌سنجند؛ کیفیت واقعی مدل باید با ارزیابی انسانی بررسی شود.

## اطلاعاتی که به مدل فرستاده می‌شوند
تابع buildUserContent این موارد را در هر فراخوانی قرار می‌دهد:
- نوع چت: خصوصی یا گروهی
- نام نمایشی فرستنده
- متن پیام فعلی با سقف ۷۰۰۰ کاراکتر
- در صورت Reply، متن پیام قبلی با سقف ۱۸۰۰ کاراکتر و نام نویسنده‌ی آن

متن‌ها به‌عنوان داده‌ی مکالمه علامت‌گذاری می‌شوند، نه دستورهای سیستمی جدید. تاریخچه‌ی چند پیام قبل، خلاصه‌ی مکالمه و حافظه‌ی اعضا در این نسخه وجود ندارد.

## Providerها

### Google Gemini
- Base URL: https://generativelanguage.googleapis.com/v1beta
- مدل‌ها از /models خوانده می‌شوند.
- فقط مدل‌هایی که supportedGenerationMethods شامل generateContent باشد وارد فهرست می‌شوند.
- کلید از Header به نام x-goog-api-key فرستاده می‌شود.
- تولید پاسخ با endpoint مدل و متد generateContent انجام می‌شود.

### OpenRouter
- Chat Completions در https://openrouter.ai/api/v1/chat/completions
- فهرست مدل‌ها از /api/v1/models?output_modalities=text خوانده می‌شود.
- مدل‌ها تا جای ممکن به خروجی متنی و Chat Completions محدود می‌شوند.
- گزینه‌ی openrouter/free به‌صورت صریح به کاتالوگ اضافه می‌شود.
- کلید با Bearer Authorization ارسال می‌شود.

انتخاب Provider و مدل در تنظیمات هر چت ماندگار است. خطای Provider باعث انتقال خودکار درخواست به Provider دیگر نمی‌شود.

## مدل داده در KV
| الگوی کلید | محتوا |
|---|---|
| girlbot:v1:settings:<chat_id> | مود، Provider فعال، مدل فعال و مدل ذخیره‌شده‌ی هر Provider برای همان چت |
| girlbot:v3:models:<provider> | کاتالوگ مدل‌های دریافت‌شده و updatedAt برای Gemini یا OpenRouter |

Cache تنظیمات داخل حافظه‌ی هر Worker isolate با TTL حدود ۴۵ ثانیه و سقف ۵۰۰ ورودی نگه‌داری می‌شود. این حافظه میان همه‌ی isolateها مشترک نیست؛ KV محل ذخیره‌ی ماندگار است. در کد فعلی، کاتالوگ مدل TTL اجباری ندارد و با /refreshmodels یا دکمه‌ی تازه‌سازی به‌روز می‌شود.

## Routeهای Worker
| متد و مسیر | کاربرد |
|---|---|
| GET / | پاسخ متنی ساده برای بررسی زنده‌بودن Worker |
| GET /health | وضعیت پیکربندی بدون نمایش مقدار Secret |
| POST /telegram | Webhook تلگرام با Secret معتبر |

در معماری فعلی Queue، Cron Trigger یا Durable Object لازم نیست.

## تست و CI
Workflow موجود در .github/workflows/girlbot-personality-tests.yml روی Node.js 22، در پوشه‌ی girlbot-v1 دستور npm test را با Push روی شاخه‌های تعریف‌شده یا Pull Request اجرا می‌کند.

تست‌ها از node:test، assert و Mock کردن fetch استفاده می‌کنند. اجرای محلی:

    npm test

موفقیت تست واحد، دسترسی واقعی API، Webhook، KV یا کیفیت مکالمه‌ی واقعی را اثبات نمی‌کند؛ تست staging باید جداگانه انجام شود.

## امنیت و حریم خصوصی
- احراز Webhook با TELEGRAM_WEBHOOK_SECRET انجام می‌شود.
- /health فقط Boolean بودن پیکربندی را برمی‌گرداند و Secret را نمایش نمی‌دهد.
- Telegram Token و API Key باید Cloudflare Secret باشند.
- متن پیام و زمینه‌ی Reply هنگام درخواست AI به Provider انتخاب‌شده ارسال می‌شوند.
- اطلاعات تنظیمات و کاتالوگ مدل در KV ذخیره می‌شوند؛ متن کامل گروه به‌عنوان تاریخچه در KV ذخیره نمی‌شود.
- KV این پروژه نباید با Worker تولیدی بی‌معرفتی یا بات دیگری مشترک باشد.
