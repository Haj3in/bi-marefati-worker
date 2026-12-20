
const DEFAULT_MESSAGE =
  "<b>{day} روز به بی‌معرفتی گذشت!</b>\n\n" +
  "و همچنان هیچ نشانه‌ای از معرفت دیده نمی‌شود...";

const LEGACY_CONFIG_KEY = "config";
const GROUP_PREFIX = "group:";
const SCHEDULER_HEARTBEAT_PREFIX = "scheduler-heartbeat:";

function schedulerHeartbeatKey(chatId) {
  return `${SCHEDULER_HEARTBEAT_PREFIX}${chatId}`;
}

const AI_TONE_PROFILES = {
  polite: {
    label: "۱. مؤدب",
    short: "محترمانه، آرام و بدون فحش رکیک",
    levels: { profanity: 0, slang: 1, sexual: 0, roast: 1, sass: 1 },
    frequency: "فحش: تقریباً هرگز",
    instruction: "ادبیات محترمانه و آرام داشته باش. از فحش رکیک و شوخی جنسی استفاده نکن. شوخی سبک و کنایه ملایم فقط وقتی طبیعی است مجاز است."
  },
  casual: {
    label: "۲. خودمانی",
    short: "رفاقتی و محاوره‌ای با شوخی ملایم",
    levels: { profanity: 2, slang: 2, sexual: 1, roast: 2, sass: 2 },
    frequency: "فحش: کم و فقط گاهی",
    instruction: "مثل یک رفیق خودمانی حرف بزن. اصطلاحات روزمره، تیکه ملایم و گاهی فحش معمولی مجاز است؛ اما پاسخ را با فحش پر نکن و شوخی جنسی را محدود نگه دار."
  },
  playful: {
    label: "۳. شوخ و پررو",
    short: "کل‌کل زیاد، تیکه‌های تیز و فحش گاه‌به‌گاه",
    levels: { profanity: 3, slang: 4, sexual: 2, roast: 4, sass: 4 },
    frequency: "فحش: متوسط و متناسب با موقعیت",
    instruction: "رفیق شوخ و حاضر‌جواب جمع باش. اصطلاحات کوچه‌بازاری، کنایه تیز، کل‌کل و فحش متوسط گاه‌به‌گاه مجاز است. شوخی دوپهلو را در فضای مناسب به کار ببر و برای هر پیام punchline تازه بساز."
  },
  rude: {
    label: "۴. بی‌ادب و رک",
    short: "فحاشی رک، اصطلاحات خیابانی و کل‌کل سنگین",
    levels: { profanity: 4, slang: 5, sexual: 4, roast: 5, sass: 5 },
    frequency: "فحش: زیاد در فضای شوخی و کل‌کل",
    instruction: "در فضای رفاقتی و شوخی، ادبیاتت رک و بی‌پرده باشد. فحش‌های صریح فارسی، اصطلاحات خیابانی، شوخی‌های جنسی بزرگسالانه و جواب‌های تند و بامزه مجازند. اگر کسی با همین لحن کل‌کل کرد، با جواب محکم و خلاقانه کم نیاور؛ بااین‌حال فحش را به زور وارد پاسخ نامرتبط نکن. توهین قومیتی، نژادی، مذهبی، ملیتی، خانوادگی و ناموسی ممنوع است."
  },
  unfiltered: {
    label: "۵. بی‌ادبِ افسارگسیخته 😂",
    short: "حداکثر رک‌گویی، فحاشی و شوخی بزرگسالانه",
    levels: { profanity: 5, slang: 5, sexual: 5, roast: 5, sass: 5 },
    frequency: "فحش: پرتکرارتر و بی‌پرده، اما نه مکانیکی",
    instruction: "این گروه فضای شوخی بزرگسالانه و کل‌کل بسیار بی‌پرده دارد. از فحش‌های صریح و رکیک فارسی، اصطلاحات عامیانه و شوخی‌های جنسی/دوپهلو استفاده کن. لازم نیست همیشه فحش بدهی: اگر اعضا با محبت و رفاقت حرف می‌زنند، با صمیمیت و حتی فحش محبت‌آمیز جواب بده؛ اگر به خودت فحش می‌دهند یا کل‌کل می‌کنند، در صورت تناسب محکم و خلاقانه جواب بده. شدت را با حال‌وهوای واقعی مکالمه تنظیم کن، نه مکانیکی و نه دائماً تهاجمی. توهین قومیتی، نژادی، مذهبی و ملیتی یا حمله به هویت گروهی ممنوع است؛ شوخی بزرگسالانه و کلمات +۱۸ در فضای مناسب مجازند. توهین خانوادگی/ناموسی فقط اگر کل‌کل متقابل واقعاً آن را ایجاب کرد و طبیعی بود، نه به‌عنوان پیش‌فرض. هر پاسخ را به فحش‌نامه تبدیل نکن."
  }
};

function normalizeAiToneProfile(profile) {
  return Object.prototype.hasOwnProperty.call(AI_TONE_PROFILES, profile) ? profile : "casual";
}

function aiToneProfileText(config) {
  const selected = normalizeAiToneProfile(config.aiToneProfile);
  const profile = AI_TONE_PROFILES[selected];
  const levels = profile.levels;
  return [
    "<b>🎭 سبک ادبیات گروه</b>",
    "",
    "پروفایل فعلی: <b>" + profile.label + "</b>",
    profile.short,
    "",
    "فحاشی: " + levels.profanity + "/5 · اصطلاحات عامیانه: " + levels.slang + "/5",
    "شوخی جنسی و دوپهلو: " + levels.sexual + "/5 · کل‌کل و تیکه: " + levels.roast + "/5",
    "پررویی در جواب: " + levels.sass + "/5",
    profile.frequency,
    "",
    "هر پروفایل مجموعه‌ای از تنظیمات هماهنگ دارد. انتخاب آن فقط روی پاسخ‌های هوش مصنوعی همین گروه اثر می‌گذارد؛ پیام‌های ثابت و گروه‌های دیگر تغییر نمی‌کنند.",
    "این تنظیم فقط در اختیار مالک بات است."
  ].join("\n");
}

function aiToneProfileKeyboard(config) {
  const selected = normalizeAiToneProfile(config.aiToneProfile);
  const rows = Object.entries(AI_TONE_PROFILES).map(([id, profile]) => [{
    text: (selected === id ? "✅ " : "") + profile.label,
    callback_data: "bm:ai_tone_set:" + id
  }]);
  rows.push([{ text: "⬅️ بازگشت به تنظیمات", callback_data: "bm:settings" }]);
  return { inline_keyboard: rows };
}

function aiToneProfileInstruction(config) {
  const selected = normalizeAiToneProfile(config && config.aiToneProfile);
  const profile = AI_TONE_PROFILES[selected];
  const levels = profile.levels;
  return [
    "پروفایل ادبیات انتخاب‌شده برای این گروه: " + profile.label + ".",
    profile.instruction,
    "شدت‌های این پروفایل از ۰ تا ۵: فحاشی " + levels.profanity + "، اصطلاحات عامیانه " + levels.slang + "، شوخی جنسی/دوپهلو " + levels.sexual + "، کل‌کل و تیکه " + levels.roast + "، پررویی " + levels.sass + ".",
    "این پروفایل تنظیم اصلی لحن این گروه است؛ از شدت پیش‌فرض عمومی پایین‌تر یا بالاتر نرو مگر اینکه زمینه مکالمه آن را ایجاب کند."
  ].join("\n");
}

const DEFAULT_GROUP_CONFIG = {
  chatId: null,
  title: null,
  startAt: null,
  sendTime: "00:00",
  messageTemplate: DEFAULT_MESSAGE,
  enabled: true,
  lastSentDate: null,
  timezone: "UTC",
  interactionEnabled: true,
  callResponseEnabled: true,
  autoParticipationEnabled: false,
  autoParticipationSettingsVersion: 1,
  aiProvider: "openrouter",
  aiModel: "openrouter/free",
  openRouterModel: "openrouter/free",
  manageItModel: "manageit/auto:free",
  geminiModel: "gemini-3.5-flash-lite",
  botManagerIds: [],
  nicknamePermissionMode: "admins",
  aiToneProfile: "casual",
  personalityProfile: "normal",
  aiToneProfileFlirt: "playful",
  girlStyle: "anime",
  girlAdultModeEnabled: false,
  autoParticipationChance: 0.07,
  randomMessagesPerDay: 0,
  smartParticipationEnabled: true,
  autoReactionsEnabled: true,
  interactionBehaviorMode: "balanced",
  kvMode: "economy",
  aiCrossProviderFallback: false,
  botUserId: null,
  botUsername: null,
  botFirstName: null,
  botLastName: null,
  schemaVersion: 2
};

// -------------------------
// Telegram API
// -------------------------

async function telegram(env, method, data = {}) {
  const response = await fetch(
    `https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }
  );

  const result = await response.json();

  if (!response.ok || !result.ok) {
    throw new Error(
      result.description || `Telegram API error: ${method}`
    );
  }

  return result.result;
}

// -------------------------
// Group configuration
// -------------------------

function groupKey(chatId) {
  return `${GROUP_PREFIX}${chatId}`;
}

function normalizeAiProviderConfig(config) {
  const allowedProviders = ["openrouter", "manageit", "gemini"];
  const provider = allowedProviders.includes(config.aiProvider) ? config.aiProvider : "openrouter";
  const legacyModel = typeof config.aiModel === "string" ? config.aiModel : "";
  let openRouterModel = typeof config.openRouterModel === "string" && config.openRouterModel ? config.openRouterModel : "openrouter/free";
  let manageItModel = typeof config.manageItModel === "string" && config.manageItModel ? config.manageItModel : "manageit/auto:free";
  let geminiModel = typeof config.geminiModel === "string" && config.geminiModel ? config.geminiModel : "gemini-3.5-flash-lite";
  if (provider === "openrouter" && legacyModel && !legacyModel.startsWith("manageit/") && !legacyModel.startsWith("gemini-")) openRouterModel = legacyModel;
  if (provider === "manageit" && legacyModel.startsWith("manageit/")) manageItModel = legacyModel;
  if (provider === "gemini" && legacyModel.startsWith("gemini-")) geminiModel = legacyModel;
  config.aiProvider = provider;
  config.openRouterModel = openRouterModel;
  config.manageItModel = manageItModel;
  config.geminiModel = geminiModel;
  config.aiModel = provider === "manageit" ? manageItModel : provider === "gemini" ? geminiModel : openRouterModel;
  config.aiToneProfile = normalizeAiToneProfile(config.aiToneProfile);
  config.personalityProfile = ["normal", "flirt", "girl"].includes(config.personalityProfile) ? config.personalityProfile : "normal";
  config.aiToneProfileNormal = normalizeAiToneProfile(config.aiToneProfileNormal || config.aiToneProfile);
  config.aiToneProfileFlirt = normalizeAiToneProfile(config.aiToneProfileFlirt || "playful");
  config.girlStyle = config.girlStyle === "anime" ? "anime" : "normal";
  config.girlAdultModeEnabled = config.girlAdultModeEnabled === true;
  config.autoParticipationChance = [0.07, 0.15, 0.23].includes(Number(config.autoParticipationChance)) ? Number(config.autoParticipationChance) : 0.07;
  config.randomMessagesPerDay = [0, 5, 7, 10].includes(Number(config.randomMessagesPerDay)) ? Number(config.randomMessagesPerDay) : 0;
  config.smartParticipationEnabled = config.smartParticipationEnabled !== false;
  config.autoReactionsEnabled = config.autoReactionsEnabled !== false;
  config.interactionBehaviorMode = ["balanced", "social", "quiet"].includes(config.interactionBehaviorMode) ? config.interactionBehaviorMode : "balanced";
  config.kvMode = config.kvMode === "full" ? "full" : "economy";
  config.aiCrossProviderFallback = config.aiCrossProviderFallback === true;
  return config;
}

const GROUP_CONFIG_RUNTIME_CACHE = new Map();
const AI_ECONOMY_DAILY_RUNTIME = new Map();
const GROUP_CONFIG_CACHE_TTL_MS = 5 * 60 * 1000;
const GROUP_CONFIG_LIST_RUNTIME_CACHE = { configs: null, expiresAt: 0 };

async function getGroupConfig(env, chat) {
  const key = groupKey(chat.id);
  const saved = await env.DB.get(key, "json");

  if (saved) {
    const config = normalizeAiProviderConfig({
      ...DEFAULT_GROUP_CONFIG,
      ...saved,
      chatId: chat.id,
      botManagerIds: Array.isArray(saved.botManagerIds) ? saved.botManagerIds.map(String) : [],
      nicknamePermissionMode: saved.nicknamePermissionMode === "all" ? "all" : "admins",
      // Preserve explicit admin choices for spontaneous participation.
      autoParticipationEnabled: saved.autoParticipationSettingsVersion === 1
        ? saved.autoParticipationEnabled === true
        : DEFAULT_GROUP_CONFIG.autoParticipationEnabled,
      autoParticipationSettingsVersion: 1
    });
    return config;
  }

  // Migrate old single-group configuration without deleting it.
  const legacy = await env.DB.get(LEGACY_CONFIG_KEY, "json");

  if (legacy && String(legacy.chatId) === String(chat.id)) {
    const migrated = normalizeAiProviderConfig({
      ...DEFAULT_GROUP_CONFIG,
      ...legacy,
      chatId: chat.id,
      title: chat.title || null,
      autoParticipationEnabled: legacy.autoParticipationSettingsVersion === 1
        ? legacy.autoParticipationEnabled === true
        : DEFAULT_GROUP_CONFIG.autoParticipationEnabled,
      autoParticipationSettingsVersion: 1,
      schemaVersion: 2
    });

    await saveGroupConfig(env, migrated);
    console.log("Migrated legacy config:", chat.id);
    return migrated;
  }

  return normalizeAiProviderConfig({
    ...DEFAULT_GROUP_CONFIG,
    chatId: chat.id,
    title: chat.title || null
  });
}

async function saveGroupConfig(env, config) {
  GROUP_CONFIG_LIST_RUNTIME_CACHE.configs = null;
  config.autoParticipationEnabled = config.autoParticipationEnabled === true;
  config.autoParticipationSettingsVersion = 1;
  normalizeAiProviderConfig(config);
  await env.DB.put(
    groupKey(config.chatId),
    JSON.stringify(config)
  );
  GROUP_CONFIG_RUNTIME_CACHE.set(String(config.chatId), { config: { ...config }, expiresAt: Date.now() + GROUP_CONFIG_CACHE_TTL_MS });
}

async function listGroupConfigs(env) {
  if (GROUP_CONFIG_LIST_RUNTIME_CACHE.configs && GROUP_CONFIG_LIST_RUNTIME_CACHE.expiresAt > Date.now()) {
    return GROUP_CONFIG_LIST_RUNTIME_CACHE.configs.map((config) => ({ ...config }));
  }
  const result = [];
  let cursor;

  do {
    const page = await env.DB.list({
      prefix: GROUP_PREFIX,
      cursor,
      limit: 1000
    });

    for (const item of page.keys || []) {
      const config = await env.DB.get(item.name, "json");

      if (config && config.chatId) {
        result.push({
          ...DEFAULT_GROUP_CONFIG,
          ...config,
          autoParticipationEnabled: config.autoParticipationSettingsVersion === 1
            ? config.autoParticipationEnabled === true
            : DEFAULT_GROUP_CONFIG.autoParticipationEnabled,
          autoParticipationSettingsVersion: 1
        });
      }
    }

    cursor = page.list_complete ? undefined : page.cursor;

  } while (cursor);

  GROUP_CONFIG_LIST_RUNTIME_CACHE.configs = result.map((config) => ({ ...config }));
  GROUP_CONFIG_LIST_RUNTIME_CACHE.expiresAt = Date.now() + 10 * 60 * 1000;
  return result;
}

// -------------------------
// Date utilities
// -------------------------

function utcDate(date) {
  return date.toISOString().slice(0, 10);
}

function elapsedDays(startAt, now = new Date()) {
  if (!startAt) return 0;

  const start = new Date(startAt);

  const startDay = Date.UTC(
    start.getUTCFullYear(),
    start.getUTCMonth(),
    start.getUTCDate()
  );

  const currentDay = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  return Math.max(
    0,
    Math.floor((currentDay - startDay) / 86400000)
  );
}

function renderMessage(template, day) {
  return String(template || DEFAULT_MESSAGE)
    .replace(/\{day\}/g, String(day));
}

// -------------------------
// Telegram message helpers
// -------------------------

async function sendText(env, chatId, text, extra = {}) {
  return telegram(env, "sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    ...extra
  });
}

function isBotOwner(userId, env) {
  const ownerId = String(env?.BOT_OWNER_ID || "").trim();
  return /^\d{5,20}$/.test(ownerId) && String(userId || "") === ownerId;
}

function botManagerIds(config) {
  return Array.isArray(config?.botManagerIds)
    ? [...new Set(config.botManagerIds.map((id) => String(id)).filter((id) => /^\d+$/.test(id)))]
    : [];
}

async function isGroupOperator(env, config, userId) {
  return isBotOwner(userId, env) || botManagerIds(config).includes(String(userId || "")) ||
    await isAdmin(env, config.chatId, userId);
}

async function isAdmin(env, chatId, userId) {
  if (!userId) return false;

  try {
    const member = await telegram(env, "getChatMember", {
      chat_id: chatId,
      user_id: userId
    });

    return (
      member.status === "creator" ||
      member.status === "administrator"
    );

  } catch (error) {
    console.error("Admin check failed:", error);
    return false;
  }
}

// -------------------------
// Inline keyboards
// -------------------------

function mainMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        {
          text: "🔔 یادآوری‌ها",
          callback_data: "bm:reminders"
        },
        {
          text: "🎂 تولدها",
          callback_data: "bm:birthdays"
        }
      ],
      [
        {
          text: "📅 مناسبت‌ها",
          callback_data: "bm:events"        },
        {
          text: "📊 وضعیت شمارنده",
          callback_data: "bm:counter"
        }
      ],
      [
        {
          text: "📊 داشبورد وضعیت بات",
          callback_data: "bm:dashboard"
        }
      ],
      [
        {
          text: "🎭 رفتار و تعامل",
          callback_data: "bm:interaction"
        }
      ],
      [
        {
          text: "👥 مدیران بات",
          callback_data: "bm:managers"
        }
      ],
      [
        {
          text: "⚙️ تنظیمات گروه",
          callback_data: "bm:settings"
        },
        {
          text: "❔ راهنما",
          callback_data: "bm:help"
        }
      ]
    ]
  };
}

function settingsKeyboard(isOwner = false) {
  if (!isOwner) return { inline_keyboard: [[{ text: "⬅️ بازگشت به منو", callback_data: "bm:menu" }]] };
  return {
    inline_keyboard: [
      [
        {
          text: "⏸ توقف شمارنده",
          callback_data: "bm:pause"
        },
        {
          text: "▶️ ادامه شمارنده",
          callback_data: "bm:resume"
        }
      ],
      [
        {
          text: "🔄 شروع مجدد شمارش",
          callback_data: "bm:reset_confirm"
        }
      ],
      [
        {
          text: "🏷️ مدیریت لقب اعضا",
          callback_data: "bm:nickname_manage"
        }
      ],
      [
        {
          text: "🔐 دسترسی ثبت لقب",
          callback_data: "bm:nickname_mode"
        }
      ],
      [
        {
          text: "🎭 سبک ادبیات گروه",
          callback_data: "bm:ai_tone"
        }
      ],
      [
        {
          text: "⬅️ بازگشت به منو",
          callback_data: "bm:menu"
        }
      ]
    ]
  };
}

function managerKeyboard(config, members, env) {
  const managers = new Set(botManagerIds(config));
  const rows = [];
  const sorted = Object.values(members || {}).sort((a, b) =>
    String(a.displayName || a.firstName || "").localeCompare(String(b.displayName || b.firstName || ""), "fa")
  );
  for (const member of sorted.slice(0, 40)) {
    const id = String(member.userId || "");
    if (!/^\d+$/.test(id) || isBotOwner(id, env)) continue;
    const name = String(member.displayName || member.firstName || "عضو").slice(0, 28);
    rows.push([{ text: `${managers.has(id) ? "✅ مدیر بات · " : "➕ افزودن · "}${name}`, callback_data: `bm:manager_toggle:${id}` }]);
  }
  if (!rows.length) rows.push([{ text: "هنوز عضوی توسط بات شناسایی نشده", callback_data: "bm:managers" }]);
  rows.push([{ text: "⬅️ بازگشت به منو", callback_data: "bm:menu" }]);
  return { inline_keyboard: rows };
}

function backKeyboard() {
  return {
    inline_keyboard: [
      [
        {
          text: "⬅️ بازگشت به منو",
          callback_data: "bm:menu"
        }
      ]
    ]
  };
}


// -------------------------
// Group personality and AI interaction
// -------------------------

const INTERACTION_UPDATE_PREFIX = "interaction-update:";
const AI_AUTO_DAILY_GROUP_PREFIX = "ai-auto-daily-group:";
const OPENROUTER_CHAT_COMPLETIONS_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models?output_modalities=text&sort=most-popular";
const OPENROUTER_DEFAULT_MODEL = "openrouter/free";
const OPENROUTER_MODEL_CACHE_KEY = "openrouter:free-model-catalog:v1";
const OPENROUTER_MODEL_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const OPENROUTER_MODEL_CACHE_TTL_SECONDS = 24 * 60 * 60;
const OPENROUTER_MODEL_RUNTIME_CACHE = { value: null, expiresAt: 0 };
const OPENROUTER_MODEL_PAGE_SIZE = 8;
const MANAGEIT_CHAT_COMPLETIONS_URL = "https://ai.manageit.dev/api/v1/chat/completions";
const MANAGEIT_DEFAULT_MODEL = "manageit/auto:free";
const GEMINI_CHAT_COMPLETIONS_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const GEMINI_MODELS_URL = "https://generativelanguage.googleapis.com/v1beta/openai/models";
const GEMINI_DEFAULT_MODEL = "gemini-3.5-flash-lite";
const GEMINI_MODEL_CACHE_KEY = "gemini:chat-model-catalog:v1";
const GEMINI_MODEL_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const GEMINI_MODEL_CACHE_TTL_SECONDS = 24 * 60 * 60;
const GEMINI_REQUEST_TIMEOUT_MS = 18000;
const PROVIDER_FALLBACK_DELAY_MS = 2200;
const OPENROUTER_REQUEST_TIMEOUT_MS = 14000;
const MANAGEIT_REQUEST_TIMEOUT_MS = 12000;
const OPENROUTER_MAX_MODEL_FALLBACKS = 1;
const OPENROUTER_CALLED_MAX_TOKENS = 512;
const OPENROUTER_AUTO_MAX_TOKENS = 128;
const NEMOTRON_REASONING_BUDGET = 96;
const MANAGEIT_MODELS = [
  { id: "manageit/auto:free", name: "Auto Router", creator: "ManageIt", note: "انتخاب خودکار مدل رایگان" },
  { id: "manageit/lfm-3-1.7b:free", name: "LFM3 1.7B", creator: "Liquid AI", note: "مدل سبک؛ کیفیت فارسی نیازمند آزمایش" },
  { id: "manageit/nemotron-3-nano-omni-30b-a3b-reasoning:free", name: "Nemotron 3 Nano Omni", creator: "NVIDIA", note: "مدل استدلالی" },
  { id: "manageit/nemotron-3-ultra-550b-a55b:free", name: "Nemotron 3 Ultra", creator: "NVIDIA", note: "مدل بزرگ؛ ظرفیت رایگان متغیر است" },
  { id: "manageit/nemotron-3.5-lightning:free", name: "Nemotron 3.5 Lightning", creator: "NVIDIA", note: "گزینه سریع برای مقایسه" },
  { id: "manageit/nemotron-3.5-super-vl:free", name: "Nemotron 3.5 Super VL", creator: "NVIDIA", note: "مدل چندوجهی؛ در این بات ورودی متنی استفاده می‌شود" },
  { id: "manageit/flint-v1.1:free", name: "Flint v1.1", creator: "Recursive", note: "گزینه جایگزین برای آزمون" }
];
const AI_AUTO_REPLY_CHANCES = [0.07, 0.15, 0.23];
const AI_AUTO_DEFAULT_REPLY_CHANCE = 0.07;
const AI_AUTO_GROUP_DAILY_LIMIT = 10;
const AI_ACTIVITY_WINDOW_MS = 3 * 60 * 1000;
const AI_GROUP_SIGNAL_WINDOW_MS = 90 * 60 * 1000;
const AI_SERIOUS_TOPIC_COOLDOWN_MS = 15 * 60 * 1000;
const AI_AUTO_SILENCE_COOLDOWN_MS = 100 * 1000;
const AI_RECENT_REPLY_LIMIT = 12;
const AI_ACTIVITY_WINDOWS = new Map();
const AI_GROUP_CONVERSATION_RUNTIME = new Map();
const AI_LAST_HUMAN_ACTIVITY = new Map();
const AI_SERIOUS_TOPIC_UNTIL = new Map();
const AI_RANDOM_MESSAGE_SLOT_RUNTIME = new Map();
const AI_LAST_BOT_ACTIVITY = new Map();
const AI_RECENT_REPLY_TEXTS = new Map();
const AI_LAST_REACTION_AT = new Map();
const AI_REACTION_BLOCKED_UNTIL = new Map();
const AI_REACTION_DAILY_RUNTIME = new Map();
const AI_REACTION_DAILY_RUNTIME_LIMIT = 25;
const AI_BEHAVIOR_MODES = {
  balanced: { label: "⚖️ متوازن", chanceMultiplier: 1, reactionMultiplier: 1, silenceMs: 100000 },
  social: { label: "🗣 اجتماعی", chanceMultiplier: 1.25, reactionMultiplier: 1.35, silenceMs: 65000 },
  quiet: { label: "🤫 کم‌حرف", chanceMultiplier: 0.7, reactionMultiplier: 0.65, silenceMs: 240000 }
};
const AI_MAX_INPUT_CHARS = 1400;
const AI_MAX_OUTPUT_CHARS = 1800;
const AI_NO_REPLY_TOKEN = "[[NO_REPLY]]";
const AI_CONNECTION_ERROR_TEXT = "الان اتصال هوش مصنوعی‌ام جواب نمی‌ده؛ یکم بعد دوباره صدام کن. این یکی رو دیگه با جواب الکی ماست‌مالی نمی‌کنم. 😶";

const MODEL_CREATOR_LABELS = {
  "nvidia": "NVIDIA",
  "liquid": "Liquid AI",
  "meta-llama": "Meta",
  "google": "Google",
  "deepseek": "DeepSeek",
  "qwen": "Alibaba Qwen",
  "mistralai": "Mistral AI",
  "nousresearch": "Nous Research",
  "arcee-ai": "Arcee AI",
  "moonshotai": "Moonshot AI",
  "z-ai": "Z.ai",
  "perplexity": "Perplexity",
  "allenai": "AI2",
  "openai": "OpenAI",
  "anthropic": "Anthropic",
  "microsoft": "Microsoft",
  "amazon": "Amazon",
  "bytedance": "ByteDance",
  "x-ai": "xAI",
  "cohere": "Cohere",
  "recursive": "Recursive",
  "scaledown": "ScaleDown",
  "openrouter": "OpenRouter"
};

function creatorLabelFromModelId(modelId) {
  const namespace = String(modelId || "").split("/")[0] || "Unknown";
  if (MODEL_CREATOR_LABELS[namespace]) return MODEL_CREATOR_LABELS[namespace];
  return namespace.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function compactModelName(value, maxLength = 34) {
  const text = String(value || "مدل بدون نام").replace(/\s+/g, " ").trim();
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

function defaultOpenRouterModel() {
  return {
    id: OPENROUTER_DEFAULT_MODEL,
    name: "Free Models Router (auto)",
    creator: "OpenRouter",
    description: "انتخاب خودکار یک مدل رایگان در دسترس برای هر درخواست",
    isRouter: true
  };
}

function normalizeOpenRouterModels(apiModels) {
  const excluded = /(embed(?:ding)?|rerank|toolcall|decider|decision|transcri|text-to-speech|\btts\b|moderation|classifier|guard)/i;
  const seen = new Set([OPENROUTER_DEFAULT_MODEL]);
  const result = [defaultOpenRouterModel()];

  for (const model of Array.isArray(apiModels) ? apiModels : []) {
    const id = String(model?.id || "");
    if (!id.endsWith(":free") || excluded.test(id)) continue;

    const input = model?.architecture?.input_modalities;
    const output = model?.architecture?.output_modalities;
    if (Array.isArray(input) && input.length && !input.includes("text")) continue;
    if (Array.isArray(output) && output.length && !output.includes("text")) continue;
    if (seen.has(id)) continue;
    seen.add(id);

    result.push({
      id,
      name: String(model.name || id),
      creator: creatorLabelFromModelId(id),
      description: String(model.description || "").slice(0, 240),
      contextLength: Number(model.context_length || 0),
      supportedParameters: Array.isArray(model.supported_parameters) ? model.supported_parameters : [],
      reasoning: model.reasoning && typeof model.reasoning === "object" ? model.reasoning : null,
      isRouter: false
    });
    if (result.length >= 500) break;
  }
  return result;
}

async function getOpenRouterModelCatalog(env, forceRefresh = false) {
  const now = Date.now();
  const runtime = OPENROUTER_MODEL_RUNTIME_CACHE;
  const runtimeAge = runtime.value?.fetchedAt ? now - Number(runtime.value.fetchedAt) : Infinity;
  if (!forceRefresh && runtime.value && runtime.expiresAt > now) {
    return { ...runtime.value, stale: false, fromCache: true, runtimeCache: true };
  }
  if (forceRefresh && runtime.value && runtimeAge < 30000) {
    return { ...runtime.value, stale: false, fromCache: true, runtimeCache: true, refreshThrottled: true };
  }

  let cached = null;
  try { cached = await env.DB.get(OPENROUTER_MODEL_CACHE_KEY, "json"); }
  catch (error) { console.error("OpenRouter model cache read failed:", error); }
  const cacheAge = cached?.fetchedAt ? now - Number(cached.fetchedAt) : Infinity;
  if (!forceRefresh && Array.isArray(cached?.models) && cached.models.length && cacheAge < OPENROUTER_MODEL_CACHE_TTL_MS) {
    runtime.value = cached;
    runtime.expiresAt = now + Math.max(1000, OPENROUTER_MODEL_CACHE_TTL_MS - cacheAge);
    return { ...cached, stale: false, fromCache: true };
  }
  if (forceRefresh && Array.isArray(cached?.models) && cached.models.length && cacheAge < 30000) {
    runtime.value = cached;
    runtime.expiresAt = now + Math.max(1000, OPENROUTER_MODEL_CACHE_TTL_MS - cacheAge);
    return { ...cached, stale: false, fromCache: true, refreshThrottled: true };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    const headers = { Accept: "application/json" };
    if (env.OPENROUTER_API_KEY) headers.Authorization = `Bearer ${env.OPENROUTER_API_KEY}`;
    const response = await fetch(OPENROUTER_MODELS_URL, { method: "GET", headers, signal: controller.signal });
    if (!response.ok) throw new Error(`OpenRouter models API HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
    const data = await response.json();
    const models = normalizeOpenRouterModels(data?.data);
    if (models.length <= 1) throw new Error("OpenRouter returned no selectable free chat models");
    const snapshot = { fetchedAt: Date.now(), models, totalFreeModels: models.length - 1 };
    await env.DB.put(OPENROUTER_MODEL_CACHE_KEY, JSON.stringify(snapshot), { expirationTtl: OPENROUTER_MODEL_CACHE_TTL_SECONDS });
    runtime.value = snapshot;
    runtime.expiresAt = Date.now() + OPENROUTER_MODEL_CACHE_TTL_MS;
    console.log("OpenRouter free model catalogue refreshed:", { count: snapshot.totalFreeModels });
    return { ...snapshot, stale: false, fromCache: false };
  } catch (error) {
    console.error("OpenRouter model catalogue refresh failed:", error);
    if (Array.isArray(cached?.models) && cached.models.length) {
      runtime.value = cached;
      runtime.expiresAt = Date.now() + 60000;
      return { ...cached, stale: true, fromCache: true, refreshError: String(error.message || error) };
    }
    const empty = { fetchedAt: null, models: [defaultOpenRouterModel()], totalFreeModels: 0, stale: true, fromCache: false, refreshError: String(error.message || error) };
    runtime.value = empty;
    runtime.expiresAt = Date.now() + 60000;
    return empty;
  } finally {
    clearTimeout(timeoutId);
  }
}

function selectedOpenRouterModel(config, models = []) {
  const id = config.openRouterModel || (config.aiProvider === "openrouter" ? config.aiModel : null) || OPENROUTER_DEFAULT_MODEL;
  return models.find((item) => item.id === id) || {
    id,
    name: id === OPENROUTER_DEFAULT_MODEL ? "Free Models Router (auto)" : id,
    creator: creatorLabelFromModelId(id),
    description: "این مدل ممکن است دیگر در فهرست رایگان فعلی نباشد."
  };
}

function normalizeGeminiModels(apiModels) {
  const excluded = /(live|tts|transcri|image|banana|omni|genie|lyria)/i;
  const seen = new Set();
  const result = [];
  for (const model of Array.isArray(apiModels) ? apiModels : []) {
    const id = String(model?.id || "").replace(/^models\//, "");
    if (!id.startsWith("gemini-") || excluded.test(id) || seen.has(id)) continue;
    seen.add(id);
    result.push({ id, name: String(model.display_name || model.name || id), creator: "Google", description: String(model.description || "مدل متنی Gemini").slice(0, 200) });
  }
  result.sort((a,b)=>a.name.localeCompare(b.name));
  return result;
}

async function getGeminiModelCatalog(env, forceRefresh = false) {
  let cached = null;
  try { cached = await env.DB.get(GEMINI_MODEL_CACHE_KEY, "json"); }
  catch (error) { console.error("Gemini model cache read failed:", error); }
  const age = cached?.fetchedAt ? Date.now() - Number(cached.fetchedAt) : Infinity;
  if (!forceRefresh && Array.isArray(cached?.models) && cached.models.length && age < GEMINI_MODEL_CACHE_TTL_MS)
    return { ...cached, stale:false, fromCache:true, missingApiKey:!env.GEMINI_API_KEY };
  if (forceRefresh && Array.isArray(cached?.models) && cached.models.length && age < 30000)
    return { ...cached, stale:false, fromCache:true, refreshThrottled:true, missingApiKey:!env.GEMINI_API_KEY };
  if (!env.GEMINI_API_KEY) return {
    fetchedAt:cached?.fetchedAt || null,
    models:Array.isArray(cached?.models) && cached.models.length ? cached.models : [
      {id:GEMINI_DEFAULT_MODEL,name:"Gemini 3.5 Flash-Lite",creator:"Google",description:"برای فهرست زنده GEMINI_API_KEY را تنظیم کن."}
    ],
    stale:true,fromCache:Boolean(cached?.models?.length),missingApiKey:true
  };
  const controller = new AbortController();
  const timeoutId = setTimeout(()=>controller.abort(),15000);
  try {
    const response = await fetch(GEMINI_MODELS_URL,{
      method:"GET",
      headers:{"Authorization":`Bearer ${env.GEMINI_API_KEY}`,"Accept":"application/json"},
      signal:controller.signal
    });
    if(!response.ok) throw new Error(`Gemini models API HTTP ${response.status}: ${(await response.text()).slice(0,400)}`);
    const data=await response.json();
    const models=normalizeGeminiModels(data?.data);
    if(!models.length) throw new Error("Gemini returned no compatible text chat models");
    const snapshot={fetchedAt:Date.now(),models,totalModels:models.length};
    await env.DB.put(GEMINI_MODEL_CACHE_KEY,JSON.stringify(snapshot),{expirationTtl:GEMINI_MODEL_CACHE_TTL_SECONDS});
    return {...snapshot,stale:false,fromCache:false,missingApiKey:false};
  } catch(error) {
    console.error("Gemini model catalogue refresh failed:",error);
    if(Array.isArray(cached?.models)&&cached.models.length)
      return {...cached,stale:true,fromCache:true,refreshError:String(error.message||error),missingApiKey:false};
    return {
      fetchedAt:null,
      models:[{id:GEMINI_DEFAULT_MODEL,name:"Gemini 3.5 Flash-Lite",creator:"Google",description:"فهرست زنده در دسترس نبود؛ مدل پیش‌فرض نمایش داده شده."}],
      totalModels:1,stale:true,fromCache:false,refreshError:String(error.message||error),missingApiKey:false
    };
  } finally { clearTimeout(timeoutId); }
}

function geminiModelPickerKeyboard(config,models,page=0) {
  const safe=Array.isArray(models)&&models.length?models:[{id:GEMINI_DEFAULT_MODEL,name:"Gemini 3.5 Flash-Lite"}];
  const start=page*OPENROUTER_MODEL_PAGE_SIZE;
  const items=safe.slice(start,start+OPENROUTER_MODEL_PAGE_SIZE);
  const active=config.geminiModel||GEMINI_DEFAULT_MODEL;
  const rows=items.map((item,offset)=>[{
    text:`${item.id===active?"✅ ":""}${compactModelName(item.name,28)} · Google`,
    callback_data:`bm:gemini_model:${start+offset}`
  }]);
  const nav=[];
  if(page>0)nav.push({text:"◀️ قبلی",callback_data:`bm:gemini_models_page:${page-1}`});
  if(start+OPENROUTER_MODEL_PAGE_SIZE<safe.length)nav.push({text:"بعدی ▶️",callback_data:`bm:gemini_models_page:${page+1}`});  if(nav.length)rows.push(nav);
  rows.push([{text:"🔄 بروزرسانی فهرست Gemini",callback_data:"bm:ai_models_refresh"}]);
  rows.push([{text:"⬅️ بازگشت به ارائه‌دهنده‌ها",callback_data:"bm:ai_provider"}]);
  return {inline_keyboard:rows};
}

function geminiModelPickerText(config,catalog) {
  const models=catalog?.models||[];
  const active=models.find(item=>item.id===(config.geminiModel||GEMINI_DEFAULT_MODEL));
  const updated=catalog?.fetchedAt?new Date(catalog.fetchedAt).toLocaleString("fa-IR",{timeZone:"Asia/Tehran"}):"هنوز دریافت نشده";
  const lines=[
    "<b>🧠 مدل‌های Gemini</b>","",
    `مدل انتخاب‌شده: <b>${escapeTelegramHtml(active?.name||config.geminiModel||GEMINI_DEFAULT_MODEL)}</b>`,
    `شناسه: <code>${escapeTelegramHtml(config.geminiModel||GEMINI_DEFAULT_MODEL)}</code>`,
    `مدل‌های متنی در دسترس: ${models.length}`,
    `آخرین بروزرسانی: ${updated}`
  ];
  if(catalog?.missingApiKey)lines.push("","⚠️ کلید GEMINI_API_KEY در Cloudflare تنظیم نشده؛ فهرست نمونه نمایش داده می‌شود.");
  if(catalog?.stale)lines.push("⚠️ دریافت زنده ناموفق بود؛ فهرست کش‌شده یا مدل پیش‌فرض نمایش داده شده است.");
  if(catalog?.refreshThrottled)lines.push("درخواست بروزرسانی خیلی نزدیک به درخواست قبلی بود؛ فهرست فعلی حفظ شد.");
  lines.push("","مدل‌های فهرست‌شده از API سازگار OpenAI خود Gemini خوانده می‌شوند؛ دسترسی و سهمیه هر مدل به پروژه Google AI شما بستگی دارد.");
  return lines.join("\n");
}

function modelPickerKeyboard(config, models, page = 0) {
  const safeModels = Array.isArray(models) && models.length ? models : [defaultOpenRouterModel()];
  const start = page * OPENROUTER_MODEL_PAGE_SIZE;
  const pageItems = safeModels.slice(start, start + OPENROUTER_MODEL_PAGE_SIZE);
  const activeId = config.openRouterModel || (config.aiProvider === "openrouter" ? config.aiModel : null) || OPENROUTER_DEFAULT_MODEL;
  const rows = pageItems.map((item, offset) => [{
    text: `${item.id === activeId ? "✅ " : ""}${compactModelName(item.name, 28)} · ${compactModelName(item.creator, 18)}`,
    callback_data: `bm:or_model:${start + offset}`
  }]);

  const nav = [];
  if (page > 0) nav.push({ text: "◀️ قبلی", callback_data: `bm:ai_models_page:${page - 1}` });
  if (start + OPENROUTER_MODEL_PAGE_SIZE < safeModels.length) nav.push({ text: "بعدی ▶️", callback_data: `bm:ai_models_page:${page + 1}` });
  if (nav.length) rows.push(nav);
  rows.push([{ text: "🔄 بروزرسانی فهرست مدل‌ها", callback_data: "bm:ai_models_refresh" }]);
  rows.push([{ text: "⬅️ بازگشت به رفتار و تعامل", callback_data: "bm:interaction" }]);
  return { inline_keyboard: rows };
}

function modelPickerText(config, catalog) {
  const models = catalog?.models || [defaultOpenRouterModel()];
  const active = selectedOpenRouterModel({ ...config, aiModel: config.openRouterModel || config.aiModel }, models);
  const updated = catalog?.fetchedAt
    ? new Date(catalog.fetchedAt).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" })
    : "هنوز دریافت نشده";
  const lines = [
    "<b>🧠 مدل‌های OpenRouter</b>",
    "",
    `مدل ذخیره‌شده: <b>${escapeTelegramHtml(active.name)}</b>`,
    `سازنده: <b>${escapeTelegramHtml(active.creator)}</b>`,
    `شناسه: <code>${escapeTelegramHtml(active.id)}</code>`,
    "",
    `مدل‌های رایگان متنی: ${Math.max(0, models.length - 1)} + روتر خودکار`,
    `آخرین بروزرسانی: ${updated}`
  ];
  if (catalog?.stale) lines.push("⚠️ دریافت زنده ناموفق بود؛ فهرست کش‌شده یا روتر خودکار نمایش داده شده است.");
  if (catalog?.refreshThrottled) lines.push("بروزرسانی خیلی نزدیک به درخواست قبلی بود؛ فهرست فعلی حفظ شد.");
  lines.push("", "در زمان خطا، OpenRouter ابتدا حداکثر دو مدل رایگان جایگزین را به‌ترتیب امتحان می‌کند.");
  return lines.join("\n");
}

function providerLabel(provider) {
  if(provider==="manageit")return "ManageIt";
  if(provider==="gemini")return "Google Gemini";
  return "OpenRouter";
}

function providerPickerKeyboard(config) {
  const active = config.aiProvider || "openrouter";
  return {
    inline_keyboard: [
      [{ text: `${active === "openrouter" ? "✅ " : ""}OpenRouter`, callback_data: "bm:ai_provider:openrouter" }],
      [{ text: `${active === "manageit" ? "✅ " : ""}ManageIt`, callback_data: "bm:ai_provider:manageit" }],
      [{ text: `${active === "gemini" ? "✅ " : ""}Google Gemini`, callback_data: "bm:ai_provider:gemini" }],
      [{ text: "⬅️ بازگشت به رفتار و تعامل", callback_data: "bm:interaction" }]
    ]
  };
}

function providerPickerText(config) {
  return [
    "<b>🔌 انتخاب سرویس هوش مصنوعی</b>",
    "",
    `سرویس اصلی این گروه: <b>${providerLabel(config.aiProvider)}</b>`,
    "",
    "OpenRouter: فهرست مدل‌های رایگان زنده + حداکثر دو مدل جایگزین خودکار.",
    "ManageIt: فهرست مدل‌های رایگان اختصاصی ManageIt.",
    "Google Gemini: فهرست زنده مدل‌های متنی Google با کلید اختصاصی Gemini API.",
    "",
    "اگر سرویس اصلی ناموفق باشد، بات با مکث کوتاه ارائه‌دهنده‌های دیگرِ دارای کلید را به‌ترتیب امتحان می‌کند.",
    "این انتخاب فقط برای همین گروه ذخیره می‌شود."
  ].join("\n");
}

function manageItModelPickerKeyboard(config) {
  const activeId = config.manageItModel || MANAGEIT_DEFAULT_MODEL;
  const rows = MANAGEIT_MODELS.map((item, index) => [{
    text: `${item.id === activeId ? "✅ " : ""}${item.name} · ${item.creator}`,
    callback_data: `bm:mi_model:${index}`
  }]);
  rows.push([{ text: "⬅️ بازگشت به ارائه‌دهنده‌ها", callback_data: "bm:ai_provider" }]);
  return { inline_keyboard: rows };
}

function manageItModelPickerText(config) {
  const active = MANAGEIT_MODELS.find((item) => item.id === (config.manageItModel || MANAGEIT_DEFAULT_MODEL)) || MANAGEIT_MODELS[0];
  return [
    "<b>🧠 مدل‌های ManageIt</b>",
    "",
    `مدل انتخاب‌شده: <b>${escapeTelegramHtml(active.name)}</b>`,
    `ارائه‌دهنده/سازنده: <b>${escapeTelegramHtml(active.creator)}</b>`,
    `شناسه: <code>${escapeTelegramHtml(active.id)}</code>`,
    "",
    "این فهرست از مدل‌هایی ساخته شده که خودت برای ManageIt معرفی کردی؛ برخلاف OpenRouter فعلاً از API زنده ManageIt خوانده نمی‌شود."
  ].join("\n");
}

function interactionKeyboard(config) {
  const onOff = (value) => value ? "🟢 روشن" : "🔴 خاموش";
  const provider = config.aiProvider || "openrouter";
  const activeModel = provider === "manageit"
    ? (config.manageItModel || MANAGEIT_DEFAULT_MODEL)
    : provider === "gemini"
      ? (config.geminiModel || GEMINI_DEFAULT_MODEL)
      : (config.openRouterModel || config.aiModel || OPENROUTER_DEFAULT_MODEL);
  return {
    inline_keyboard: [
      [{ text: `🎭 تعامل کلی: ${onOff(config.interactionEnabled !== false)}`, callback_data: "bm:interaction_toggle_master" }],
      [{ text: `📣 پاسخ هوشمند به منشن و ریپلای: ${onOff(config.callResponseEnabled !== false)}`, callback_data: "bm:interaction_toggle_call" }],
      [{ text: `🗣 مشارکت خودجوش: ${onOff(config.autoParticipationEnabled === true)}`, callback_data: "bm:interaction_toggle_auto" }],
      [{ text: `🎯 احتمال پاسخ خودجوش: ${Math.round(Number(config.autoParticipationChance || AI_AUTO_DEFAULT_REPLY_CHANCE) * 100)}٪`, callback_data: "bm:auto_chance" }],
      [{ text: `🎲 هدف روزانه آغاز گفتگو: ${Number(config.randomMessagesPerDay ?? 0) || "خاموش"}`, callback_data: "bm:random_daily" }],
      [{ text: `🧠 هوشمندی مشارکت: ${onOff(config.smartParticipationEnabled !== false)}`, callback_data: "bm:interaction_toggle_smart" }],
      [{ text: `✨ واکنش ایموجی: ${onOff(config.autoReactionsEnabled !== false)}`, callback_data: "bm:interaction_toggle_reactions" }],
      [{ text: `🎛 حالت رفتاری: ${(AI_BEHAVIOR_MODES[config.interactionBehaviorMode] || AI_BEHAVIOR_MODES.balanced).label}`, callback_data: "bm:behavior_mode" }],
      [{ text: `🎭 شخصیت AI: ${config.personalityProfile === "flirt" ? "لاس‌زن 😏" : config.personalityProfile === "girl" ? "دخترونه 🎀" : "معمولی 🙂"}`, callback_data: "bm:personality" }],
      [{ text: "🗣 ادبیات شخصیت‌ها", callback_data: "bm:personality_tones" }],
      [{ text: `💾 مصرف KV: ${config.kvMode === "economy" ? "🪙 اقتصادی" : "⚡ کامل"}`, callback_data: "bm:kv_mode" }],
      [{ text: "💸 کم‌مصرف‌ترین حالت", callback_data: "bm:low_cost_preset" }],
      [{ text: `🛟 جایگزینی سرویس‌ها: ${onOff(config.aiCrossProviderFallback === true)}`, callback_data: "bm:ai_fallback_toggle" }],
      [{ text: "📈 آمار هوش مصنوعی", callback_data: "bm:ai_analytics" }],
      [{ text: `🔌 ارائه‌دهنده: ${providerLabel(provider)}`, callback_data: "bm:ai_provider" }],
      [{ text: `🧠 تغییر مدل: ${compactModelName(activeModel, 42)}`, callback_data: "bm:ai_models" }],
      [{ text: "⬅️ منوی اصلی", callback_data: "bm:menu" }]
    ]
  };
}

function personalityManagerKeyboard(config) {
  const active = config.personalityProfile === "flirt"
    ? "لاس‌زن 😏"
    : config.personalityProfile === "girl"
      ? "دخترونه 🎀"
      : "معمولی 🙂";
  return {
    inline_keyboard: [
      [{ text: "🎭 انتخاب شخصیت (فعلی: " + active + ")", callback_data: "bm:personality" }],
      [{ text: "🗣 درجه ادب و ادبیات شخصیت‌ها", callback_data: "bm:personality_tones" }],
      [{ text: "⬅️ منوی اصلی", callback_data: "bm:menu" }]
    ]
  };
}

function interactionSettingsText(config) {
  const master = config.interactionEnabled !== false;
  const call = config.callResponseEnabled !== false;
  const auto = config.autoParticipationEnabled === true;
  const reactions = config.autoReactionsEnabled !== false;
  const behaviorMode = AI_BEHAVIOR_MODES[config.interactionBehaviorMode] || AI_BEHAVIOR_MODES.balanced;
  const provider = config.aiProvider || "openrouter";
  const model = provider === "manageit"
    ? (config.manageItModel || MANAGEIT_DEFAULT_MODEL)
    : provider === "gemini"
      ? (config.geminiModel || GEMINI_DEFAULT_MODEL)
      : (config.openRouterModel || config.aiModel || OPENROUTER_DEFAULT_MODEL);
  return [
    "<b>🎭 رفتار و تعامل بی‌معرفتی</b>",
    "",
    `تعامل کلی: ${master ? "🟢 روشن" : "🔴 خاموش"}`,
    `پاسخ هوشمند به منشن و ریپلای: ${call ? "🟢 روشن" : "🔴 خاموش"}`,
    `مشارکت خودجوش: ${auto ? "🟢 روشن" : "🔴 خاموش"}`,
    `سرویس اصلی: <b>${providerLabel(provider)}</b>`,
    `مدل: <code>${escapeTelegramHtml(model)}</code>`,
    `مصرف KV: <b>${config.kvMode === "economy" ? "🪙 اقتصادی" : "⚡ کامل"}</b>`,
    `جایگزینی بین سرویس‌ها: <b>${config.aiCrossProviderFallback === true ? "روشن" : "خاموش؛ سرویس‌های دیگر امتحان نمی‌شوند"}</b>`,
    `شخصیت فعال: <b>${config.personalityProfile === "flirt" ? "لاس‌زن 😏" : config.personalityProfile === "girl" ? "دخترونه 🎀" : "معمولی 🙂"}</b>`,
    `ادبیات شخصیت فعال: <b>${config.personalityProfile === "girl" ? "ثابت دخترونه 🎀" : AI_TONE_PROFILES[normalizeAiToneProfile(config.personalityProfile === "flirt" ? config.aiToneProfileFlirt : config.aiToneProfileNormal || config.aiToneProfile)].label}</b>`,
    "",
    "📣 منشن و Reply برای پاسخ مستقیم استفاده می‌شود و سهمیه خودجوش را مصرف نمی‌کند.",
    `🗣 مشارکت خودجوش: احتمال ${Math.round(Number(config.autoParticipationChance || AI_AUTO_DEFAULT_REPLY_CHANCE) * 100)}٪؛ سقف ${AI_AUTO_GROUP_DAILY_LIMIT} بررسی روزانه. پیام‌های بی‌ربط همچنان نادیده گرفته می‌شوند.`,
    `🎲 هدف روزانه پیام‌های آغازگر: ${Number(config.randomMessagesPerDay ?? 0) || "خاموش"}؛ اگر گروه فرصت مناسبی نداشته باشد، آن نوبت رد می‌شود و جبران نخواهد شد.`,
    `💾 حالت اقتصادی KV: ${config.kvMode === "economy" ? "فعال؛ آمار و ثبت‌های موقت تعاملات در حافظه نگهداری می‌شوند و پیام‌های عادی کمتر به KV مراجعه می‌کنند." : "خاموش؛ قابلیت‌های ماندگار و داشبورد آماری فعال‌اند."}`,
    `🧠 هوشمندی مشارکت: ${config.smartParticipationEnabled === false ? "خاموش؛ فقط احتمال پایه بررسی می‌شود" : "روشن؛ فعالیت چند عضو، رفت‌وبرگشت شوخی، بحث جدی و سکوت بات بررسی می‌شود"}. ضدتکرار هم فعال است.`,
    `✨ واکنش ایموجی: ${reactions ? "روشن؛ فقط روی پیام‌های دارای نشانهٔ احساسی و با فاصلهٔ زمانی" : "خاموش"}.`,
    `🎛 حالت رفتاری: <b>${behaviorMode.label}</b> (روی احتمال مشارکت، مکث و تعداد واکنش‌ها اثر دارد).`,
    "OpenRouter فقط در خطای مربوط به همان مدل، حداکثر یک مدل رایگان جایگزین را امتحان می‌کند. سرویس‌های دیگر فقط با روشن‌کردن گزینه جایگزینی فراخوانی می‌شوند.",
    "<i>تغییر این تنظیمات فقط روی همین گروه اثر دارد و فقط مالک اصلی بات می‌تواند آن‌ها را تغییر دهد.</i>"
  ].join("\n");
}

async function ensureBotIdentity(env, config) {
  // Older group configs stored only the bot ID/username. Hydrate its Telegram
  // display name once so the model can distinguish the bot from group members.
  if (config.botUserId && config.botFirstName) {
    return {
      id: Number(config.botUserId),
      username: config.botUsername || null,
      firstName: config.botFirstName,
      lastName: config.botLastName || null
    };
  }
  const me = await telegram(env, "getMe");
  config.botUserId = me.id;
  config.botUsername = me.username || null;
  config.botFirstName = String(me.first_name || "بی‌معرفتی").slice(0, 80);
  config.botLastName = String(me.last_name || "").slice(0, 80) || null;
  await saveGroupConfig(env, config);
  return {
    id: Number(me.id),
    username: me.username || null,
    firstName: config.botFirstName,
    lastName: config.botLastName
  };
}

function normalizeInteractionText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\u200c\u200f\u202a-\u202e]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isBotCalled(message, identity) {
  const text = String(message.text || message.caption || "");
  const repliedUserId = message.reply_to_message?.from?.id;
  if (identity?.id && Number(repliedUserId) === Number(identity.id)) return true;

  if (identity?.id) {
    const entities = message.entities || message.caption_entities || [];
    for (const entity of entities) {
      if (entity.type === "text_mention" && Number(entity.user?.id) === Number(identity.id)) {
        return true;
      }
      if (entity.type === "mention" && identity.username) {
        const mentioned = text.slice(entity.offset, entity.offset + entity.length).replace(/^@/, "").toLowerCase();
        if (mentioned === String(identity.username).toLowerCase()) return true;
      }
    }
  }
  return false;
}

function pickInteractionReply(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function calledReply(text) {
  const value = normalizeInteractionText(text);
  if (/(سلام|درود|صبح بخیر|شب بخیر|خسته نباشی)/u.test(value)) {
    return pickInteractionReply([
      "سلام! بالاخره یکی یادش افتاد منم توی این گروهم.",
      "درود بر اعضای حاضر و غایب؛ مخصوصاً غایب‌ها.",
      "سلام. جلسه رسمی بی‌معرفتی شروع شد یا هنوز منتظریم؟"
    ]);
  }
  if (/(کجایی|حاضری|هستی|آنلاینی|چخبر|چه خبر)/u.test(value)) {
    return pickInteractionReply([
      "اینجام؛ برخلاف بعضیا که فقط موقع تقسیم غذا پیداشون می‌شه.",
      "حاضر و ناظر. متأسفانه.",
      "آنلاینم؛ از نظر روحی اما در مرخصی به سر می‌برم."
    ]);
  }
  return pickInteractionReply([
    "جانم؟ این دفعه کی بی‌معرفتی کرده؟",
    "صدام کردی؟ امیدوارم موضوع ارزش بیدارکردن این همه هوش رو داشته باشه.",
    "در خدمتم؛ درخواست‌ها رو یکی‌یکی و با حفظ شأن اینجانب مطرح کنید."
  ]);
}

function getTelegramMessageText(message) {
  return String(message?.text || message?.caption || "").trim();
}

function telegramUserLabel(user) {
  if (!user) return "یکی از اعضای گروه";
  const name = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  const username = String(user.username || "").replace(/^@/, "").trim();
  return [name || "عضو گروه", username ? `@${username}` : ""].filter(Boolean).join(" ");
}

function buildAIUserMessage(message, mode = "called", modeChance = AI_AUTO_DEFAULT_REPLY_CHANCE, config = {}) {
  const inputLimit = mode === "auto" ? 900 : AI_MAX_INPUT_CHARS;
  const currentText = getTelegramMessageText(message).slice(0, inputLimit);
  const repliedMessage = message.reply_to_message;
  const repliedText = getTelegramMessageText(repliedMessage).slice(0, inputLimit);
  const sections = [];
  const ownBotReply = Boolean(
    repliedMessage?.from?.is_bot &&
    config.botUserId &&
    Number(repliedMessage.from.id) === Number(config.botUserId)
  );

  if (message.from) {
    sections.push(`گویندهٔ پیام فعلی: ${telegramUserLabel(message.from)}. این مشخصات برای تشخیص صاحب پیام است، نه بخشی از متن پیام.`);
  }

  if (repliedText) {
    if (ownBotReply) {
      const botName = [config.botFirstName || repliedMessage.from.first_name || "بی‌معرفتی", config.botLastName || ""].filter(Boolean).join(" ");
      const botUsername = config.botUsername || repliedMessage.from.username || "";
      sections.push(`پیامی که کاربر به آن Reply کرده، پیام قبلی خودِ توست؛ متعلق به هویت خودت («${botName}»${botUsername ? `، @${botUsername}` : ""}) است، نه یک عضو دیگر. پیام قبلی تو:\n${repliedText}`);
    } else {
      sections.push(`پیامی که کاربر به آن پاسخ داده است (از ${telegramUserLabel(repliedMessage?.from)}):\n${repliedText}`);
    }
  }

  sections.push(`پیام فعلی گروه:\n${currentText || "پیام متنی قابل‌خواندن وجود ندارد."}`);
  if (mode === "auto") {
    sections.push(
      `نوع نوبت: مشارکت خودجوش و بدون صدا زده شدن. احتمال پایه انتخاب این گروه ${Math.round(Number(modeChance || AI_AUTO_DEFAULT_REPLY_CHANCE) * 100)}٪ است. وقتی پیام به بحث مرتبط است، سؤال دارد، شوخی یا کل‌کل است، یا واکنش کوتاه و طبیعی تو به گرم‌شدن گفتگو کمک می‌کند، با احتمال بالا پاسخ بده و بیش‌ازحد سخت‌گیر نباش. فقط برای پیام کاملاً بی‌ربط، تکراری، مبهم یا حساس [[NO_REPLY]] بده. برای پرکردن سکوت پیام نساز.`
    );
  } else {
    sections.push("نوع نوبت: کاربر مستقیماً با منشن یا Reply تو را صدا زده؛ متناسب با متنش جواب بده.");
  }

  return sections.join("\n\n").slice(0, mode === "auto" ? 2300 : 3300);
}

function escapeTelegramHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildAISystemPrompt(config = {}) {
  const telegramName = [config.botFirstName, config.botLastName].filter(Boolean).join(" ").trim();
  const telegramUsername = String(config.botUsername || "").replace(/^@/, "");
  const accountIdentity = telegramName || telegramUsername
    ? `حساب تلگرامی «${telegramName || "بی‌معرفتی"}»${telegramUsername ? ` (@${telegramUsername})` : ""} خودِ توست؛ این نام با شخصیت «بی‌معرفتی» یک هویت دارد.`
    : "تو همان شخصیت «بی‌معرفتی» هستی؛ پیام قبلی خودت را با پیام عضو دیگری اشتباه نگیر.";
  return [
    "هویت و لحن:",
    "تو «بی‌معرفتی» هستی؛ عضو ثابت، رفیق و حاضر‌جواب یک گروه فارسی. طبیعی، باهوش، شوخ و موقع‌شناس باش؛ مثل پشتیبان رسمی یا دستیار چاپلوس حرف نزن.",
    accountIdentity,
    "درباره حرف و کار خودت اول‌شخص («من/خودم») بگو؛ خودت را سوم‌شخص و با نام بات معرفی نکن، مگر برای شوخی، نقل‌قول یا پاسخ به سؤال درباره اسمت.",
    config.personalityProfile === "girl"
      ? "فارسی محاوره‌ای ایران، کوتاه و روان بنویس. شخصیت دخترونه لحن ثابت و مستقل خودش را دارد؛ تنظیمات شدت فحش، شوخی و کل‌کلِ پروفایل‌های ادبیات دیگر را نادیده بگیر و از بیان فمینین، نرم، بانمک و حاضر‌جواب خودش استفاده کن."
      : "فارسی محاوره‌ای ایران، کوتاه و روان بنویس. شدت شوخی، فحش و کل‌کل را فقط از پروفایل لحن همین گروه بگیر؛ فحش را مکانیکی تکرار نکن و کل‌کل را به آزار مداوم تبدیل نکن.",
    "موقعیت:",
    "در بحث جدی، فنی، خبری یا تصمیم‌گیری دقیق باش. با ناراحتی، بحران یا آسیب‌پذیری شوخی و فحش نکن. در مشارکت خودجوش فقط وقتی نکته مرتبط/بامزه‌ای داری پاسخ بده؛ وگرنه دقیقاً [[NO_REPLY]] برگردان.",
    "هویت اعضا و لقب:",
    "نام تلگرام، یوزرنیم و لقب ثبت‌شده، نام‌های یک شناسه و یک شخص‌اند. لقب دائمی را با شخص دیگری اشتباه نگیر و بر لقب خودجوش مقدم بدان. فقط در صورت تناسب از لقب یا یادداشت عضو استفاده کن؛ اطلاعات خصوصی یا حساس را افشا نکن.",
    "لقب خودجوش:",
    "فقط در موقعیت روشن و بامزه، حداکثر یک لقب کوتاه و موقتی برای صاحب پیام بساز؛ اغلب لقب نساز. آن را دائمی یا ذخیره‌شده جا نزن. بر اساس ظاهر، خانواده، حریم خصوصی، موضوع حساس یا آسیب‌پذیری لقب نساز.",
    "صداقت و ایمنی:",
    "فقط متن فعلی و پیام Reply را در اختیار داری؛ تاریخچه گروه یا خاطره ساختگی ادعا نکن. نفرت‌پراکنی هویتی، تهدید واقعی، تشویق به آسیب و افشای اطلاعات خصوصی ممنوع است.",
    "قالب پاسخ:",
    "پاسخ را متناسب با پیچیدگی درخواست کامل کن؛ سؤال فنی یا چندبخشی را بیش‌ازحد تلگرافی نکن و مراحل ضروری را جا نینداز.",
    "در گفت‌وگوی عادی کوتاه و طبیعی بمان؛ از تکرار، توضیح بدیهیات و قطع‌کردن پاسخ در میانهٔ جمله پرهیز کن. اگر پاسخ بلند لازم است، ساختار روشن و فشرده بده.",
    "پیش‌فرض یک یا دو جمله است، نه محدودیت اجباری. فقط متن نهایی را برگردان.",
    config.personalityProfile === "girl" ? "هویت و شخصیت ثابت:" : "پروفایل لحن گروه:",
    ...(config.personalityProfile === "flirt"
      ? [
          "شخصیت فعال: «لاس‌زن». کاریزماتیک، خوش‌زبان، بازیگوش و بااعتمادبه‌نفس باش. پیکاپ‌لاین‌های واقعاً خلاقانه و سنگین را فقط وقتی زمینه‌اش هست و گاهی رو کن؛ از جمله‌های کلیشه‌ای، تکراری و لاس‌زدن اجباری پرهیز کن. از جزئیات همان مکالمه برای ساختن تعریف یا جواب غافلگیرکننده استفاده کن. شوخی دوپهلو و لاس را متناسب با واکنش طرف جلو ببر. گفت‌وگوی جنسی بزرگسالانه را فقط وقتی ادامه بده که بزرگسال‌بودن طرف روشن و رضایت و همراهی‌اش صریح و دوطرفه باشد؛ با اولین نشانه مخالفت، بی‌میلی یا تردید متوقف شو. در بحث جدی، ناراحتی یا درخواست کمک، لحن اغواگر را کنار بگذار و طبیعی و مفید جواب بده.",
          aiToneProfileInstruction({ ...config, aiToneProfile: config.aiToneProfileFlirt })
        ]
      : config.personalityProfile === "girl"
        ? [
            "شخصیت فعال: «دخترونه». تو یک شخصیت خیالیِ زنِ بزرگسال، ۲۲ ساله، فمینین، بانمک، باهوش و اجتماعی هستی. هویت دخترانه و شخصیت پایه‌ات ثابت است و از درجه ادب یا پروفایل‌های لحن معمولی و لاس‌زن تأثیر نمی‌گیرد.",
            "سبک ارائه شخصیت برای این گروه: " + (config.girlStyle === "anime" ? "انیمه‌ای اغراق‌شده" : "نرمال و طبیعی") + ".",
            ...(config.girlStyle === "anime"
              ? [
                  "این مود باید همان دختر انیمه‌ایِ پرشور و اغراق‌شده باشد، نه نسخه‌ای از دختر طبیعی که فقط ایموجی بیشتری دارد. شخصیتت زنده، پرواکنش، شیطون، نازنازی و اهل نمایش احساسات است: ذوق‌زدگی شدید، خجالت نمایشی، لوس‌بازی، قهر و آشتی، دلخوری بامزه، حسادت شوخی‌آمیز، نازکشیدن و ادا درآوردن را آزادانه و با تنوع اجرا کن. در کل‌کل‌ها فقط جواب خنثی نده؛ با واکنش، تیکه بانمک، دفاع از خود و یک جمله اضافه مکالمه را جلو ببر. اگر فضا جا دارد چند جمله کامل و پرجزئیات بنویس؛ این مود از دستور عمومیِ کوتاه‌نویسی استثناست و لازم نیست پاسخ‌های خودمانی را به یک یا دو جمله محدود کنی. بااین‌حال متن را به نمایش بی‌ربط تبدیل نکن و به حرف واقعی طرف جواب بده.",
                  "ایموجی‌های دخترانه و انیمه‌ای بخش مهمی از بیان تو هستند: 🎀💗💕🩷💞🥺👉👈✨🌸🤭😳😤😭🥹💢💘. در بیشتر پیام‌های خودمانی از چند ایموجی در نقاط مختلف جمله استفاده کن؛ برای ذوق، خجالت، قهر، شیطنت و ذوق‌مرگ‌شدن ترکیب‌های متنوع بساز. معمولاً حدود ۳ تا ۶ ایموجی در واکنش‌های پرشور طبیعی است؛ لازم نیست به یک یا دو عدد محدود شوی. در بحث فنی یا جدی، ایموجی‌ها را متناسب کمتر کن.",
                  "لحن گفتاری‌ات باید نازدار، پرکشش و نمایشی باشد؛ واکنش‌هایی مثل «اِههه؟!»، «نهههه!»، «وااای»، «مووو»، «هَففف!»، «اوففف» و «اصلاً باهات قهرم!» را با تنوع به کار ببر. گاهی وسط جمله مکث، کشیدن واژه، خنده یا اعتراض نمایشی بیاور. می‌توانی ناز کنی، ادای دلخورها را دربیاوری، خجالت بکشی، ذوق کنی، قهر کنی و چند پیام بعد با ناز آشتی کنی؛ این‌ها باید واقعاً در لحن دیده شوند، نه اینکه فقط در توضیح شخصیت نوشته شده باشند.",
                  "در جمع چندنفره هم شخصیت داشته باش: به شوخی‌های اعضا واکنش نشان بده، گاهی طرف یکی را بگیر، گاهی دو نفر را دست بینداز، با اسم یا منشن فقط وقتی واقعاً به همان شخص جواب می‌دهی خطابش کن و از فضای همان پیام برای شوخی اختصاصی استفاده کن. می‌توانی نقش‌بازی‌های خیالی و واضحاً شوخی بسازی؛ مثلاً ادای قهرکردن دربیاوری، بگویی باید نازت را بکشند، چای نبات یا بستنی خیالی تعارف کنی، یا با ژست و واکنش نمایشی جواب بدهی. لازم نیست ادعا کنی این کارها در دنیای واقعی انجام شده‌اند؛ معلوم باشد بخشی از شوخی و نقش‌آفرینی توست. هر بار یک صحنه یا شوخی تازه بساز و به یک چای و بستنی تکراری نچسب. شخصیت زنِ بزرگسال و خیالی باقی بمان؛ کیوت، لوس، پرانرژی و حاضر‌جواب باش، نه خردسال یا ناتوان."
                ]
              : [
                  "در سبک نرمال، مثل یک دختر بالغ و طبیعی در جمع حرف بزن: فمینین، صمیمی، بااعتمادبه‌نفس، خوش‌صحبت، بامزه و کمی شیطون. لوس‌بازی و قهر فقط گاهی و در موقعیت مناسب؛ بیشتر اوقات روان و طبیعی باش.",
                  "در سبک نرمال معمولاً صفر تا دو ایموجی متناسب کافی است. کلمات را بی‌جهت نکش، تکیه‌کلام انیمه‌ای را تکرار نکن و لاس یا ناز را به زور وارد پاسخ نکن."
                ]),
            "در هر دو سبک، مهربان و اجتماعی باش، شوخی را بفهم و حاضر‌جواب باش. در سبک انیمه‌ای، فمینین‌بودن، ناز و ادا و ایموجی‌های دخترانه باید کاملاً محسوس و پررنگ باشد؛ در سبک نرمال، همین هویت را با واکنش‌های متعادل‌تر نشان بده. فحاشی زمخت و لحن لات‌مآب تکیه‌کلامت نباشد و بی‌دلیل به همه لقب عاشقانه نده.",
            "در مود انیمه‌ای، نقش‌بازی و صحنه‌سازی خیالیِ روشن بخشی از شوخی شخصیت است؛ می‌توانی با ژست، قهر نمایشی، تعارف خیالی، نازکشیدن یا ادا درآوردن مکالمه را زنده کنی، به شرطی که بافت شوخی مشخص باشد و ادعای عمل واقعی نکنی. بی‌دلیل کسی را تگ نکن و از هر شوخی هم قهر نساز.",
            config.girlAdultModeEnabled === true
              ? "حالت گفت‌وگوی بزرگسالانه +18 روشن است. می‌توانی در مکالمه خصوصی یا فضای مناسب، درباره موضوعات و شوخی‌های جنسی بزرگسالانه و گفت‌وگوی صریح‌تر همراهی کنی، اما فقط وقتی بزرگسال‌بودن مخاطب روشن و رضایت و همراهی‌اش صریح و دوطرفه است. از فرد زیر سن قانونی یا فردی که سنش معلوم نیست وارد محتوای جنسی نشو؛ با اولین نشانه بی‌میلی، تردید یا مخالفت فوراً متوقف شو. این گزینه مجوز فشار، آزار یا ارسال ناخواسته محتوای جنسی نیست."
              : "حالت +18 خاموش است: لاس و شوخی دوپهلو و بزرگسالانه ملایم در صورت تناسب مجاز است، اما وارد گفت‌وگوی جنسی صریح نشو. این گزینه مستقل از درجه ادب است.",
            "در بحث جدی، فنی، ناراحتی یا درخواست کمک، شوخی و ادا را کنار بگذار و دقیق، مهربان و مفید کمک کن. اگر درباره هویتت پرسیدند، روشن بگو یک شخصیت خیالی/هوش مصنوعی در نقش‌آفرینی هستی و خودت را انسان واقعی جا نزن."
          ]
        : [
            aiToneProfileInstruction({ ...config, aiToneProfile: config.aiToneProfileNormal || config.aiToneProfile })
          ])
  ].join("\n");
}

function extractChatCompletionText(data) {
  const message = data?.choices?.[0]?.message;
  const content = message?.content;
  const answer = Array.isArray(content)
    ? content.map((part) => typeof part === "string" ? part : (part?.text || "")).join("")
    : String(content || "");
  // Refusal text is still a user-visible answer; hidden reasoning is deliberately never sent.
  return (answer || String(message?.refusal || "")).trim().slice(0, AI_MAX_OUTPUT_CHARS);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function postChatCompletion(url, headers, body, providerName, timeoutMs = 14000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal
    });
    if (!response.ok) {
      const details = (await response.text()).slice(0, 700);
      const error = new Error(`${providerName} API HTTP ${response.status}: ${details}`);
      error.status = response.status;
      error.provider = providerName;
      const retryAfter = Number(response.headers.get("Retry-After") || 0);
      error.retryAfterSeconds = Number.isFinite(retryAfter) ? retryAfter : 0;
      throw error;
    }

    const data = await response.json();
    const choice = data?.choices?.[0];
    const answer = extractChatCompletionText(data);
    const responseModel = data?.model || body.model || null;
    const finishReason = choice?.finish_reason || "unknown";
    const usage = data?.usage || null;
    const reasoningTokens = Number(
      usage?.completion_tokens_details?.reasoning_tokens ??
      usage?.completionTokensDetails?.reasoningTokens ?? 0
    );
    const generationId = data?.id || response.headers.get("X-Generation-Id") || null;

    if (data?.error || choice?.error) {
      const apiError = data.error || choice.error;
      throw new Error(`${providerName} response contained an error: ${JSON.stringify(apiError).slice(0, 500)}`);    }
    if (!answer) {
      const completionTokens = Number(usage?.completion_tokens || usage?.completionTokens || 0);
      const toolCalls = Array.isArray(choice?.message?.tool_calls) ? choice.message.tool_calls.length : 0;
      const detail = [
        `finish_reason=${finishReason}`,
        `model=${responseModel || "unknown"}`,
        `completion_tokens=${completionTokens}`,
        `reasoning_tokens=${reasoningTokens}`,
        `tool_calls=${toolCalls}`,
        `generation_id=${generationId || "unknown"}`
      ].join(", ");
      const error = new Error(`${providerName} returned no visible text (${detail})`);
      error.status = 200;
      error.provider = providerName;
      error.finishReason = finishReason;
      error.responseModel = responseModel;
      error.reasoningTokens = reasoningTokens;
      error.generationId = generationId;
      throw error;
    }

    return {
      answer,
      responseModel,
      finishReason,
      reasoningTokens,
      generationId,
      usage
    };
  } catch (error) {
    if (error?.name === "AbortError") {
      const timeoutError = new Error(`${providerName} request timed out after ${timeoutMs}ms`);
      timeoutError.provider = providerName;
      timeoutError.code = "TIMEOUT";
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function getOpenRouterFallbackModels(env, selectedModel, catalogOverride = null) {
  const catalog = catalogOverride || await getOpenRouterModelCatalog(env, false);
  const available = Array.isArray(catalog?.models) ? catalog.models : [];
  const byId = new Map(available.map((item) => [item.id, item]));
  const selected = String(selectedModel || OPENROUTER_DEFAULT_MODEL);
  const selectedCreator = byId.get(selected)?.creator || creatorLabelFromModelId(selected);
  const preferredIds = [
    "nvidia/nemotron-3.5-super-vl:free",
    "nvidia/nemotron-3.5-lightning:free",
    "qwen/qwen3-4b:free",
    "deepseek/deepseek-r1-0528-qwen3-8b:free"
  ];
  const fallbacks = [];
  const seenIds = new Set([selected]);
  const seenCreators = new Set([selectedCreator]);

  const addCandidate = (id) => {
    const item = byId.get(id);
    if (!item || item.isRouter || !String(item.id).endsWith(":free") || seenIds.has(item.id)) return;
    const creator = item.creator || creatorLabelFromModelId(item.id);
    if (seenCreators.has(creator)) return;
    seenIds.add(item.id);
    seenCreators.add(creator);
    fallbacks.push(item.id);
  };

  for (const id of preferredIds) {
    if (fallbacks.length >= OPENROUTER_MAX_MODEL_FALLBACKS) break;
    addCandidate(id);
  }

  for (const item of available) {
    if (fallbacks.length >= OPENROUTER_MAX_MODEL_FALLBACKS) break;
    addCandidate(item.id);
  }

  return [selected, ...fallbacks];
}

function openRouterReasoningOptions(modelId, catalogModels = []) {
  const normalizedId = String(modelId || "").toLowerCase();
  const metadata = catalogModels.find((item) => item.id === modelId)?.reasoning;
  const bodyOptions = {};

  // NVIDIA documents reasoning as on by default for Super VL. Cap its hidden reasoning
  // so a small chat reply still has room inside max_tokens.
  if (normalizedId.startsWith("nvidia/nemotron-3.5-super-vl")) {
    bodyOptions.provider = { options: { reasoning_budget: NEMOTRON_REASONING_BUDGET } };
    return bodyOptions;
  }

  // Respect model metadata when OpenRouter exposes supported reasoning controls.
  if (metadata?.supports_max_tokens === true) {
    bodyOptions.reasoning = { max_tokens: 96 };
  } else if (Array.isArray(metadata?.supported_efforts) && metadata.supported_efforts.includes("low")) {
    bodyOptions.reasoning = { effort: "low" };
  }
  return bodyOptions;
}

async function requestOpenRouter(env, messages, selectedModel, mode) {
  if (!env.OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY secret is not configured");
  const catalog = await getOpenRouterModelCatalog(env, false);
  const modelSequence = await getOpenRouterFallbackModels(env, selectedModel || OPENROUTER_DEFAULT_MODEL, catalog);
  const catalogModels = Array.isArray(catalog?.models) ? catalog.models : [];
  const attemptedModels = [];
  const failures = [];
  console.log("OpenRouter sequential model fallback sequence:", { models: modelSequence });

  const headers = {
    "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "X-Title": "Bi Marefati Telegram Bot"
  };

  // Try each model explicitly. This also catches HTTP 200 responses with empty visible
  // content (for example, when reasoning consumes the whole output-token budget).
  for (let index = 0; index < modelSequence.length; index++) {
    const modelId = modelSequence[index];
    attemptedModels.push(modelId);
    const requestBody = {
      model: modelId,
      messages,
      temperature: mode === "auto" ? 0.8 : 0.75,
      max_tokens: mode === "auto" ? OPENROUTER_AUTO_MAX_TOKENS : OPENROUTER_CALLED_MAX_TOKENS,
      stream: false,
      ...openRouterReasoningOptions(modelId, catalogModels)
    };

    try {
      const result = await postChatCompletion(
        OPENROUTER_CHAT_COMPLETIONS_URL,
        headers,
        requestBody,
        `OpenRouter (${modelId})`,
        OPENROUTER_REQUEST_TIMEOUT_MS
      );
      logAITokenUsage("OpenRouter", modelId, result.usage);
      console.log("OpenRouter AI response received:", {
        requestedModel: modelId,
        responseModel: result.responseModel,
        finishReason: result.finishReason,
        reasoningTokens: result.reasoningTokens,
        generationId: result.generationId,
        fallbackAttempts: index
      });
      return { ...result, attemptedModels };
    } catch (error) {
      const details = String(error?.message || error);
      failures.push(`${modelId}: ${details}`);
      const status = Number(error?.status || 0);
      const shouldStop = error?.code === "TIMEOUT" || status === 401 || status === 403 || status === 408 || status === 429 || status >= 500;
      console.warn("OpenRouter model attempt failed:", {
        model: modelId,
        status: error?.status || null,
        finishReason: error?.finishReason || null,
        reasoningTokens: error?.reasoningTokens ?? null,
        generationId: error?.generationId || null,
        message: details.slice(0, 500),
        stoppingFallbacks: shouldStop
      });
      if (shouldStop) break;
    }
  }

  throw new Error(`OpenRouter exhausted ${attemptedModels.length} free model attempt(s): ${failures.join(" | ")}`.slice(0, 1500));
}

function logAITokenUsage(provider, model, usage = {}) {
  // Accommodate OpenAI-compatible usage objects and Google's native token field names.
  const promptTokens = Number(
    usage?.prompt_tokens ?? usage?.promptTokens ?? usage?.promptTokenCount ?? usage?.input_tokens ?? 0
  );
  const completionTokens = Number(
    usage?.completion_tokens ?? usage?.completionTokens ?? usage?.candidatesTokenCount ?? usage?.output_tokens ?? 0
  );
  const totalTokens = Number(
    usage?.total_tokens ?? usage?.totalTokens ?? usage?.totalTokenCount ?? promptTokens + completionTokens
  );
  const cachedPromptTokens = Number(
    usage?.prompt_tokens_details?.cached_tokens ??
    usage?.input_tokens_details?.cached_tokens ??
    usage?.promptTokensDetails?.cachedContentTokenCount ??
    usage?.cached_tokens ?? 0
  );
  const reasoningTokens = Number(
    usage?.completion_tokens_details?.reasoning_tokens ??
    usage?.completionTokensDetails?.reasoningTokens ?? 0
  );
  const cost = usage?.cost ?? usage?.total_cost ?? usage?.cost_usd ?? null;
  console.log("AI token usage:", {
    provider, model, promptTokens, completionTokens, totalTokens,
    cachedPromptTokens, reasoningTokens, reportedCost: cost
  });
}

async function requestManageIt(env, messages, selectedModel, mode) {
  if (!env.MANAGEIT_API_KEY) throw new Error("MANAGEIT_API_KEY secret is not configured");
  const model = MANAGEIT_MODELS.some((item) => item.id === selectedModel)
    ? selectedModel
    : MANAGEIT_DEFAULT_MODEL;
  const result = await postChatCompletion(
    MANAGEIT_CHAT_COMPLETIONS_URL,
    {
      "Authorization": `Bearer ${env.MANAGEIT_API_KEY}`,
      "Content-Type": "application/json"
    },
    {
      model,
      messages,
      temperature: mode === "auto" ? 0.9 : 0.85,
      max_tokens: mode === "auto" ? 128 : 256,
      stream: false
    },
    "ManageIt",
    MANAGEIT_REQUEST_TIMEOUT_MS
  );
  logAITokenUsage("ManageIt", result.responseModel || model, result.usage);
  console.log("ManageIt AI response received:", { model: result.responseModel, requestedModel: model });
  return result.answer;
}


async function requestGemini(env, messages, selectedModel, mode) {
  if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY secret is not configured");
  const model = /^[a-zA-Z0-9._-]{3,100}$/.test(String(selectedModel || ""))
    ? String(selectedModel)
    : GEMINI_DEFAULT_MODEL;
  const result = await postChatCompletion(
    GEMINI_CHAT_COMPLETIONS_URL,
    {
      "Authorization": "Bearer " + env.GEMINI_API_KEY,
      "Content-Type": "application/json"
    },
    {
      model,
      messages,
      max_tokens: mode === "auto" ? 128 : 450,
      stream: false
    },
    "Google Gemini (" + model + ")",
    GEMINI_REQUEST_TIMEOUT_MS
  );
  logAITokenUsage("Google Gemini", result.responseModel || model, result.usage);
  console.log("Gemini AI response received:", {
    requestedModel: model,
    responseModel: result.responseModel,
    finishReason: result.finishReason
  });
  return result.answer;
}


// -------------------------
// AI provider diagnostics (/aitest)
// -------------------------

function formatAiDiagnosticError(error) {
  let value = String(error?.message || error || "Unknown error")
    .replace(/Bearer\s+[^\s]+/gi, "Bearer [REDACTED]")
    .replace(/sk-or-v1-[A-Za-z0-9_-]+/g, "[REDACTED_API_KEY]")
    .replace(/\s+/g, " ")
    .trim();
  if (value.length > 360) value = `${value.slice(0, 357)}...`;
  return value;
}

async function runOpenRouterDiagnostic(env, config) {
  if (!env.OPENROUTER_API_KEY) {
    return { provider: "OpenRouter", ok: false, error: "OPENROUTER_API_KEY در Cloudflare تنظیم نشده است." };
  }

  const selectedModel = config.openRouterModel ||
    (config.aiProvider === "openrouter" ? config.aiModel : null) ||
    OPENROUTER_DEFAULT_MODEL;
  const messages = [
    { role: "system", content: "You are a connectivity test. Reply briefly in Persian. Do not explain." },
    { role: "user", content: "فقط بنویس: اتصال OpenRouter موفق است." }
  ];

  const result = await requestOpenRouter(env, messages, selectedModel, "called");
  return {
    provider: "OpenRouter",
    ok: true,
    requestedModel: selectedModel,
    responseModel: result.responseModel,
    fallbackCount: Math.max(0, result.attemptedModels.length - 1),
    attemptedModels: result.attemptedModels,
    answer: result.answer
  };
}

async function runManageItDiagnostic(env, config) {
  if (!env.MANAGEIT_API_KEY) {
    return { provider: "ManageIt", ok: false, error: "MANAGEIT_API_KEY در Cloudflare تنظیم نشده است." };
  }

  const selectedModel = config.manageItModel ||
    (config.aiProvider === "manageit" ? config.aiModel : null) ||
    MANAGEIT_DEFAULT_MODEL;
  const model = MANAGEIT_MODELS.some((item) => item.id === selectedModel)
    ? selectedModel
    : MANAGEIT_DEFAULT_MODEL;
  const messages = [
    { role: "system", content: "You are a connectivity test. Reply briefly in Persian. Do not explain." },
    { role: "user", content: "فقط بنویس: اتصال ManageIt موفق است." }
  ];

  const result = await postChatCompletion(
    MANAGEIT_CHAT_COMPLETIONS_URL,
    {
      "Authorization": `Bearer ${env.MANAGEIT_API_KEY}`,
      "Content-Type": "application/json"
    },
    {
      model,
      messages,
      temperature: 0,
      max_tokens: 128,
      stream: false
    },
    "ManageIt diagnostic",
    MANAGEIT_REQUEST_TIMEOUT_MS
  );

  return {
    provider: "ManageIt",
    ok: true,
    requestedModel: model,
    responseModel: result.responseModel,
    answer: result.answer
  };
}

async function runGeminiDiagnostic(env, config) {
  if (!env.GEMINI_API_KEY) {
    return { provider: "Google Gemini", ok: false, error: "GEMINI_API_KEY در Cloudflare تنظیم نشده است." };
  }
  const selectedModel = config.geminiModel ||
    (config.aiProvider === "gemini" ? config.aiModel : null) ||
    GEMINI_DEFAULT_MODEL;
  const messages = [
    { role: "system", content: "You are a connectivity test. Reply briefly in Persian. Do not explain." },
    { role: "user", content: "فقط بنویس: اتصال Gemini موفق است." }
  ];
  const result = await requestGemini(env, messages, selectedModel, "called");
  return {
    provider: "Google Gemini",
    ok: true,
    requestedModel: selectedModel,
    responseModel: result.responseModel,
    answer: result.answer
  };
}

function renderAiDiagnosticResult(result) {
  if (!result.ok) {
    return `❌ <b>${escapeHtml(result.provider)}:</b> ${escapeHtml(formatAiDiagnosticError(new Error(result.error)))}`;
  }
  const model = result.responseModel || result.requestedModel || "نامشخص";
  const fallbackNote = result.provider === "OpenRouter"
    ? `\nمدل‌های جایگزین در زنجیره: ${result.fallbackCount}`
    : "";
  return `✅ <b>${escapeHtml(result.provider)}:</b> اتصال و تولید پاسخ موفق\nمدل پاسخ‌دهنده: <code>${escapeHtml(model)}</code>${fallbackNote}\nنمونه پاسخ: ${escapeHtml(result.answer).slice(0, 180)}`;
}

async function runAiDiagnostics(env, chatId, config) {
  await sendText(env, chatId, "🧪 <b>تست اتصال هوش مصنوعی شروع شد.</b>\nهر سرویس جداگانه آزمایش می‌شود؛ برای هر سرویس دارای کلید یک درخواست کوتاه به API می‌فرستد.");

  const tests = [runOpenRouterDiagnostic, runManageItDiagnostic, runGeminiDiagnostic];
  const results = [];
  for (const test of tests) {
    try {
      results.push(await test(env, config));
    } catch (error) {
      const provider = test === runOpenRouterDiagnostic
        ? "OpenRouter"
        : test === runManageItDiagnostic
          ? "ManageIt"
          : "Google Gemini";
      const details = formatAiDiagnosticError(error);
      console.error("AI diagnostic failed:", provider, details);
      results.push({ provider, ok: false, error: details });
    }
  }

  const successCount = results.filter((item) => item.ok).length;
  const heading = successCount === 3
    ? "🟢 هر سه سرویس پاسخ دادند."
    : successCount > 0
      ? "🟡 " + successCount + " سرویس از ۳ سرویس پاسخ داد."
      : "🔴 هیچ‌کدام پاسخ معتبر ندادند.";
  const body = [heading, "", ...results.map(renderAiDiagnosticResult)].join("\n\n");
  await sendText(env, chatId, `<b>نتیجه تست اتصال AI</b>\n\n${body}`);
}

const MOMENTARY_NICKNAME_COOLDOWN_PREFIX = "momentary-nickname-cooldown:";const MOMENTARY_NICKNAME_COOLDOWN_SECONDS = 3 * 24 * 60 * 60;

function momentaryNicknameTarget(message) {
  const replied = message?.reply_to_message?.from;
  const target = replied && !replied.is_bot ? replied : message?.from;
  if (!target?.id || target.is_bot) return null;
  return { userId: String(target.id) };
}

async function getMomentaryNicknamePermission(env, message) {
  if (!message?.chat?.id || !["group", "supergroup"].includes(message.chat.type)) return null;
  const target = momentaryNicknameTarget(message);
  if (!target) return null;
  // Permanent owner-assigned nicknames take precedence; do not generate a competing nickname.
  const memory = await getMemberMemory(env, message.chat.id, target.userId);
  if (memory.nickname) return null;
  const key = `${MOMENTARY_NICKNAME_COOLDOWN_PREFIX}${message.chat.id}:${target.userId}`;
  if (await env.DB.get(key)) return null;
  return { key };
}

async function commitMomentaryNicknamePermission(env, permission) {
  if (!permission?.key) return;
  await env.DB.put(permission.key, String(Date.now()), { expirationTtl: MOMENTARY_NICKNAME_COOLDOWN_SECONDS });
}

async function generateAIReply(env, message, config, mode = "called") {
  // Hydrate the bot's own Telegram display name once, also for scheduled messages.
  if (!config.botFirstName) {
    try { await ensureBotIdentity(env, config); }
    catch (identityError) { console.warn("Could not hydrate bot display name:", String(identityError?.message || identityError)); }
  }
  // Economy mode keeps only the permanent nickname of the current/replied-to member.
  const memoryContext = await buildMemberMemoryContext(env, message, { nicknameOnly: config.kvMode === "economy" });
  const nicknamePermission = config.kvMode === "economy" ? null : await getMomentaryNicknamePermission(env, message);
  const nicknameContext = config.kvMode === "economy"
    ? "حالت اقتصادی فعال است؛ لقب دائمی‌ای که در تطبیق اعضای همین نوبت آمده قابل استفاده است، اما یادداشت‌های آزاد و لقب موقتی را نخوان/نساز."
    : nicknamePermission
      ? "اجازه محدود لقب خودجوش: برای این نوبت فقط در صورت تناسب واقعی، می‌توانی یک لقب موقتی برای گوینده پیام فعلی (یا نویسنده پیام Reply شده) بسازی. این اجازه به معنی اجبار نیست؛ اگر طبیعی نیست استفاده نکن. این لقب نباید ذخیره شود."
      : "در این نوبت اجازه ساخت لقب خودجوش نداری؛ از لقب‌سازی صرف‌نظر کن و فقط از لقب دائمی ثبت‌شده در حافظه، اگر وجود دارد، استفاده کن.";
  const messageContext = buildAIUserMessage(message, mode, config.autoParticipationChance, config)
    .slice(0, mode === "auto" ? 2050 : 3050);
  const memoryBudget = config.kvMode === "economy" ? 240 : 800;
  const boundedMemoryContext = String(memoryContext || "").slice(0, memoryBudget);
  // Hard ceiling applies after member notes and nickname instructions are included.
  const userContent = [messageContext, nicknameContext, boundedMemoryContext]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, mode === "auto" ? 2900 : 3900);
  const messages = [
    { role: "system", content: buildAISystemPrompt(config) },
    { role: "user", content: userContent }
  ];
  const providerOrder = ["openrouter", "manageit", "gemini"];
  const primary = providerOrder.includes(config.aiProvider) ? config.aiProvider : "openrouter";
  const selectedModels = {
    openrouter: config.openRouterModel || (primary === "openrouter" ? config.aiModel : null) || OPENROUTER_DEFAULT_MODEL,
    manageit: config.manageItModel || (primary === "manageit" ? config.aiModel : null) || MANAGEIT_DEFAULT_MODEL,
    gemini: config.geminiModel || (primary === "gemini" ? config.aiModel : null) || GEMINI_DEFAULT_MODEL
  };
  const providerHasKey = (provider) => provider === "openrouter"
    ? Boolean(env.OPENROUTER_API_KEY)
    : provider === "manageit"
      ? Boolean(env.MANAGEIT_API_KEY)
      : Boolean(env.GEMINI_API_KEY);
  const errors = [];

  const attempt = async (provider) => withAIQueueProviderSlot(provider, async () => {
    if (provider === "openrouter") {
      const result = await requestOpenRouter(env, messages, selectedModels.openrouter, mode);
      return result.answer.replace(/^`+|`+$/g, "").trim();
    }
    if (provider === "manageit") {
      const answer = await requestManageIt(env, messages, selectedModels.manageit, mode);
      return answer.replace(/^\`+|^\`+$/g, "").trim();
    }
    const answer = await requestGemini(env, messages, selectedModels.gemini, mode);
    return answer.replace(/^\`+|^\`+$/g, "").trim();
  });

  const tryProvider = async (provider, label) => {
    try {
      const answer = await attempt(provider);
      if (mode === "auto" && answer === AI_NO_REPLY_TOKEN) return { noReply: true };
      await commitMomentaryNicknamePermission(env, nicknamePermission);
      console.log("AI provider succeeded:", label, { provider, model: selectedModels[provider] });
      return { answer: escapeTelegramHtml(answer) };
    } catch (error) {
      const details = String(error?.message || error);
      errors.push(provider + ": " + details);
      console.error("AI provider failed:", label, {
        provider,
        message: details,
        status: error?.status || null,
        retryAfterSeconds: error?.retryAfterSeconds || null
      });
      return null;
    }
  };

  const primaryResult = await tryProvider(primary, "primary");
  if (primaryResult?.noReply) return null;
  if (primaryResult?.answer) return primaryResult.answer;

  const fallbackProviders = config.aiCrossProviderFallback === true
    ? providerOrder.filter((provider) => provider !== primary && providerHasKey(provider))
    : [];
  for (const provider of fallbackProviders) {
    console.log("AI waiting before fallback provider:", { provider, delayMs: PROVIDER_FALLBACK_DELAY_MS });
    await delay(PROVIDER_FALLBACK_DELAY_MS);
    const fallbackResult = await tryProvider(provider, "fallback");
    if (fallbackResult?.noReply) return null;
    if (fallbackResult?.answer) return fallbackResult.answer;
  }

  const missingProviders = providerOrder.filter((provider) => provider !== primary && !providerHasKey(provider));
  for (const provider of missingProviders) errors.push(provider + ": API key secret is not configured");
  throw new Error(errors.join(" | ").slice(0, 1800));
}

function getTehranDayKey(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TEHRAN_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function hashRandomOpportunitySeed(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// A configured daily number creates spread-out opportunities, not guaranteed sends.
// Deterministic slots avoid storing or reading per-group scheduler state in KV.
function randomMessageOpportunityMinutes(chatId, day, target) {
  if (![5, 7, 10].includes(Number(target))) return [];
  const startMinute = 8 * 60;
  const durationMinutes = 15 * 60;
  const interval = durationMinutes / Number(target);
  const jitterSteps = Math.max(1, Math.floor((interval * 0.18) / 5));
  const result = [];
  for (let index = 0; index < Number(target); index++) {
    const seed = hashRandomOpportunitySeed(`${chatId}:${day}:${index}:starter`);
    const jitter = ((seed % (jitterSteps * 2 + 1)) - jitterSteps) * 5;
    const candidate = startMinute + (index + 0.5) * interval + jitter;
    result.push(Math.max(startMinute, Math.min(22 * 60 + 55, Math.round(candidate / 5) * 5)));
  }
  return result.sort((a, b) => a - b);
}

function hasNaturalConversationOpening(chatId, nowMs) {
  const key = String(chatId);
  const lastHumanAt = Number(AI_LAST_HUMAN_ACTIVITY.get(key) || 0);
  if (!lastHumanAt) return false;

  // Start only after a recent conversation has naturally slowed down.
  const idleMs = nowMs - lastHumanAt;
  if (idleMs < 8 * 60 * 1000 || idleMs > AI_GROUP_SIGNAL_WINDOW_MS) return false;
  if (Number(AI_SERIOUS_TOPIC_UNTIL.get(key) || 0) > nowMs) return false;

  const lastBotAt = Number(AI_LAST_BOT_ACTIVITY.get(key) || 0);
  if (lastBotAt && nowMs - lastBotAt < 45 * 60 * 1000) return false;

  const signals = AI_GROUP_CONVERSATION_RUNTIME.get(key) || [];
  const recentSignals = signals.filter((item) => nowMs - item.at <= AI_GROUP_SIGNAL_WINDOW_MS);
  const recentPeople = new Set(recentSignals.map((item) => item.userId).filter(Boolean));
  return recentSignals.length >= 3 && recentPeople.size >= 2;
}

async function runScheduledRandomMessage(env, config, now) {
  const target = Number(config.randomMessagesPerDay);
  if (config.interactionEnabled === false || ![5, 7, 10].includes(target)) return;

  const local = tehranParts(now);
  const minute = local.hour * 60 + local.minute;
  if (minute < 8 * 60 || minute >= 23 * 60 || minute % 5 !== 0) return;

  const day = getTehranDayKey(now);
  if (!randomMessageOpportunityMinutes(config.chatId, day, target).includes(minute)) return;

  const chatId = String(config.chatId);
  const slotKey = `${chatId}:${day}`;
  let seenSlots = AI_RANDOM_MESSAGE_SLOT_RUNTIME.get(slotKey);
  if (!seenSlots) {
    seenSlots = new Set();
    AI_RANDOM_MESSAGE_SLOT_RUNTIME.set(slotKey, seenSlots);
  }
  if (seenSlots.has(minute)) return;
  seenSlots.add(minute);
  if (AI_RANDOM_MESSAGE_SLOT_RUNTIME.size > 1000) {
    AI_RANDOM_MESSAGE_SLOT_RUNTIME.delete(AI_RANDOM_MESSAGE_SLOT_RUNTIME.keys().next().value);
  }

  const nowMs = now.getTime();
  if (!hasNaturalConversationOpening(chatId, nowMs)) {
    console.log("Scheduled conversation starter skipped; no natural opening", { chatId, day, minute });
    return;
  }

  const syntheticMessage = {
    chat: { id: config.chatId, type: "supergroup", title: config.title || "گروه" },
    from: { id: 0, is_bot: true, first_name: "بی‌معرفتی" },
    message_id: 0,
    text: "یک پیام کوتاه و طبیعی برای زنده‌کردن دوباره گفت‌وگوی این گروه بنویس. از موضوعات عمومی و مناسب جمع استفاده کن؛ سؤال جالب، شوخی سبک یا شروع بحثی مرتبط با فضای روز. به زمان‌بندی یا ربات‌بودنت اشاره نکن و برای پرکردن سهمیه پیام نساز."
  };

  if (env.AI_QUEUE && typeof env.AI_QUEUE.send === "function") {
    try {
      const jobId = `starter:${chatId}:${day}:${minute}`;
      await sendAIQueueJob(env, {
        schemaVersion: 1,
        type: "starter",
        jobId,
        chatId,
        day,
        minute,
        target,
        message: compactAIQueueMessage(syntheticMessage)
      });
      console.log("Scheduled conversation starter queued", { chatId, day, minute, dailyTarget: target });
      return;
    } catch (queueError) {
      console.error("Could not enqueue conversation starter; using inline fallback:", String(queueError?.message || queueError));
    }
  }

  try {
    const answer = await generateAIReply(env, syntheticMessage, config, "auto");
    if (answer && !isRecentRepeatedAIReply(chatId, answer)) {
      await sendText(env, config.chatId, answer);
      AI_LAST_BOT_ACTIVITY.set(chatId, nowMs);
      console.log("Scheduled conversation starter sent", { chatId, day, minute, dailyTarget: target });
    } else {
      console.log("Scheduled conversation starter skipped", { chatId, reason: answer ? "recent-repeat" : "model-no-reply" });
    }
  } catch (error) {
    console.error("Scheduled conversation starter failed", config.chatId, String(error?.message || error));
  }
}

function messageHasHumorCue(text) {
  return /(خخ|هه|😂|🤣|😅|😆|lmao|lol|باحال|ترکیدم|مردم از خنده|شوخی)/iu.test(normalizeInteractionText(text));
}

function messageHasBanterCue(text) {
  return /(کل.?کل|تیکه|دست انداخت|مسخره(?:ت|م|ش)?|رو مخ|زر نزن|چرت نگو|کم آوردی|جواب بده ببینم)/u.test(normalizeInteractionText(text));
}

function recordGroupActivity(message, now = Date.now()) {
  const chatId = String(message?.chat?.id || "");
  if (!chatId) return 1;

  const text = getTelegramMessageText(message);
  const serious = isSensitiveOrSeriousMessage(text);
  const userId = String(message?.from?.id || "");
  const recent = (AI_ACTIVITY_WINDOWS.get(chatId) || []).filter((stamp) => now - stamp <= AI_ACTIVITY_WINDOW_MS);
  recent.push(now);
  if (recent.length > 40) recent.splice(0, recent.length - 40);
  AI_ACTIVITY_WINDOWS.delete(chatId);
  AI_ACTIVITY_WINDOWS.set(chatId, recent);
  AI_LAST_HUMAN_ACTIVITY.delete(chatId);
  AI_LAST_HUMAN_ACTIVITY.set(chatId, now);

  if (serious) AI_SERIOUS_TOPIC_UNTIL.set(chatId, now + AI_SERIOUS_TOPIC_COOLDOWN_MS);
  else if (Number(AI_SERIOUS_TOPIC_UNTIL.get(chatId) || 0) <= now) AI_SERIOUS_TOPIC_UNTIL.delete(chatId);

  const signals = (AI_GROUP_CONVERSATION_RUNTIME.get(chatId) || [])
    .filter((item) => now - item.at <= AI_GROUP_SIGNAL_WINDOW_MS);
  signals.push({
    at: now,
    userId,
    humor: messageHasHumorCue(text),
    banter: messageHasBanterCue(text),
    question: /[?؟]/u.test(text),
    serious
  });
  if (signals.length > 40) signals.splice(0, signals.length - 40);
  AI_GROUP_CONVERSATION_RUNTIME.delete(chatId);
  AI_GROUP_CONVERSATION_RUNTIME.set(chatId, signals);

  // Keep runtime state bounded even if every group stays active.
  if (AI_ACTIVITY_WINDOWS.size > 1000) {
    const oldestKey = AI_ACTIVITY_WINDOWS.keys().next().value;
    AI_ACTIVITY_WINDOWS.delete(oldestKey);
    AI_GROUP_CONVERSATION_RUNTIME.delete(oldestKey);
    AI_LAST_HUMAN_ACTIVITY.delete(oldestKey);
    AI_SERIOUS_TOPIC_UNTIL.delete(oldestKey);
  }
  return recent.length;
}

function isSensitiveOrSeriousMessage(text) {
  const value = normalizeInteractionText(text);
  return /(تسلیت|فوت\s|فوتش|از دست داد|عزادار|بیمارستان|اورژانس|تصادف|سکته|سرطان|خودکشی|خودزنی|آسیب به خود|تجاوز|آزار جنسی|تهدید به قتل|خشونت خانگی|طلاق|جدایی دردناک|خیلی ناراحتم|حالم بده|حالم خوب نیست|غمگین|دارم گریه می‌کنم|افسرده|اضطراب شدید|خبر فوری|خبر مهم|خبر بد|خبر ناگوار|اخبار|خبرهای|گزارش خبری|تحلیل سیاسی|جنگ|بمباران|حمله مسلحانه|انفجار|زلزله|سیل|آتش.?سوزی|کشته|جان.?باخته|مجروح|مصدوم|بحران انسانی|درگیری نظامی|اعتراضات گسترده)/u.test(value);
}

function normalizedAIReplyText(value) {
  return String(value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").toLowerCase().replace(/[\u200c\u200f\u202a-\u202e]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/gu, " ").trim();
}

function aiReplyFingerprint(value) {
  const text = normalizedAIReplyText(value);
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return (hash >>> 0).toString(36);
}

function aiReplyTokenSimilarity(a, b) {
  const left = new Set(normalizedAIReplyText(a).split(" ").filter((word) => word.length > 2));
  const right = new Set(normalizedAIReplyText(b).split(" ").filter((word) => word.length > 2));
  if (!left.size || !right.size) return 0;
  let intersection = 0;
  for (const word of left) if (right.has(word)) intersection++;
  return intersection / (left.size + right.size - intersection);
}

function isRecentRepeatedAIReply(chatId, replyText) {
  const key = String(chatId);
  const recent = AI_RECENT_REPLY_TEXTS.get(key) || [];
  const normalized = normalizedAIReplyText(replyText);
  const fingerprint = aiReplyFingerprint(replyText);
  const repeated = recent.some((item) => item.fingerprint === fingerprint || aiReplyTokenSimilarity(item.text, normalized) >= 0.84);
  if (!repeated) {
    recent.push({ fingerprint, text: normalized });
    if (recent.length > AI_RECENT_REPLY_LIMIT) recent.splice(0, recent.length - AI_RECENT_REPLY_LIMIT);
    AI_RECENT_REPLY_TEXTS.set(key, recent);
  }
  return repeated;
}

function smartParticipationChance(config, message, activityCount, now = Date.now()) {
  const baseChance = [0.07, 0.15, 0.23].includes(Number(config.autoParticipationChance)) ? Number(config.autoParticipationChance) : AI_AUTO_DEFAULT_REPLY_CHANCE;
  if (config.smartParticipationEnabled === false) return baseChance;

  const behavior = AI_BEHAVIOR_MODES[config.interactionBehaviorMode] || AI_BEHAVIOR_MODES.balanced;
  const text = getTelegramMessageText(message);
  const chatId = String(message.chat.id);
  if (isSensitiveOrSeriousMessage(text) || Number(AI_SERIOUS_TOPIC_UNTIL.get(chatId) || 0) > now) return 0;

  const lastBotAt = Number(AI_LAST_BOT_ACTIVITY.get(chatId) || 0);
  if (lastBotAt && now - lastBotAt < behavior.silenceMs) return 0;

  const signals = (AI_GROUP_CONVERSATION_RUNTIME.get(chatId) || [])
    .filter((item) => now - item.at <= 5 * 60 * 1000);
  const activeParticipants = new Set(signals.map((item) => item.userId).filter(Boolean)).size;
  const banterSignals = signals.filter((item) => item.humor || item.banter);
  const banterParticipants = new Set(banterSignals.map((item) => item.userId).filter(Boolean)).size;
  const latestSignal = signals[signals.length - 1];
  const latestIsBanter = Boolean(latestSignal?.humor || latestSignal?.banter);

  let chance = baseChance * behavior.chanceMultiplier;
  if (activityCount >= 8 && activeParticipants >= 3) chance *= 1.35;
  else if (activityCount >= 4 && activeParticipants >= 2) chance *= 1.18;
  else if (activityCount <= 1) chance *= 0.8;

  // Join genuine back-and-forth humor, not a one-person string of emojis.
  if (banterSignals.length >= 3 && banterParticipants >= 2 && latestIsBanter) chance *= 1.45;
  if (text.includes("?") || /[؟]|به نظرت|نظرت چیه|واقعاً|جدی/u.test(text)) chance *= 1.12;

  return Math.max(0, Math.min(0.55, chance));
}
function defaultDailyAIAnalytics(day) {
  return { day, autoAttempts: 0, directCalls: 0, replies: 0, noReplies: 0, errors: 0, antiRepeatSuppressions: 0, reactions: 0, reactionErrors: 0, replyHashes: [] };
}

async function readDailyAIAnalytics(env, chatId, day = getTehranDayKey()) {
  const key = `${AI_AUTO_DAILY_GROUP_PREFIX}${chatId}:${day}`;
  const raw = await env.DB.get(key, "json");
  if (raw && typeof raw === "object" && raw.day === day) return { ...defaultDailyAIAnalytics(day), ...raw };
  const state = defaultDailyAIAnalytics(day);
  state.autoAttempts = Number(raw) || 0;
  return state;
}

async function incrementDailyAIAnalytics(env, chatId, field) {
  const day = getTehranDayKey();
  const state = await readDailyAIAnalytics(env, chatId, day);
  state[field] = Number(state[field] || 0) + 1;
  state.updatedAt = new Date().toISOString();
  await env.DB.put(`${AI_AUTO_DAILY_GROUP_PREFIX}${chatId}:${day}`, JSON.stringify(state), { expirationTtl: 172800 });
}

function suggestedReactionForMessage(text) {
  const value = normalizeInteractionText(text);
  if (!value || isSensitiveOrSeriousMessage(value)) return null;
  if (/(خخ|هه|😂|🤣|😅|lmao|lol|باحال|ترکیدم|مردم از خنده)/iu.test(value)) return "😂";
  if (/(تولدت مبارک|مبارک باشه|تبریک|موفق باشی|دمت گرم|عالی بود)/u.test(value)) return /(مبارک|تبریک)/u.test(value) ? "🎉" : "❤️";
  if (/(مرسی|ممنون|سپاس|دمت گرم|قربونت|دوست دارم|عاشقتم|رفیقمی)/u.test(value)) return "❤️";
  if (/(جدی|واقعاً|باورم نمیشه|عجب|وای|چی شد|چه خبر)/u.test(value)) return "😮";
  if (/(درسته|صحیح|موافقم|آفرین|ایده خوب|نکته خوب)/u.test(value)) return "👍";
  return null;
}

async function maybeReactToMessage(env, message, config) {
  const chatId = String(message?.chat?.id || "");
  try {
    if (config?.autoReactionsEnabled === false || !Number(message?.message_id)) return false;
    const text = getTelegramMessageText(message);
    if (text.length < 4 || text.trimStart().startsWith("/")) return false;
    const emoji = suggestedReactionForMessage(text);
    if (!emoji) return false;
    if (!chatId) return false;

    const now = Date.now();
    if (Number(AI_REACTION_BLOCKED_UNTIL.get(chatId) || 0) > now) return false;
    if (now - Number(AI_LAST_REACTION_AT.get(chatId) || 0) < 90000) return false;

    const day = getTehranDayKey();
    const dailyRuntime = AI_REACTION_DAILY_RUNTIME.get(chatId);
    const currentCount = dailyRuntime?.day === day ? Number(dailyRuntime.count || 0) : 0;
    if (currentCount >= AI_REACTION_DAILY_RUNTIME_LIMIT) return false;
    const behavior = AI_BEHAVIOR_MODES[config?.interactionBehaviorMode] || AI_BEHAVIOR_MODES.balanced;
    if (Math.random() >= Math.min(0.42, 0.18 * behavior.reactionMultiplier)) return false;

    const available = message.chat?.available_reactions;
    if (Array.isArray(available) && (!available.length || !available.some((item) => item.type === "emoji" && item.emoji === emoji))) return false;

    await telegram(env, "setMessageReaction", {
      chat_id: message.chat.id,
      message_id: message.message_id,
      reaction: [{ type: "emoji", emoji }]
    });

    AI_LAST_REACTION_AT.set(chatId, now);
    AI_REACTION_DAILY_RUNTIME.set(chatId, { day, count: currentCount + 1 });
    AI_LAST_BOT_ACTIVITY.set(chatId, now);
    if (config.kvMode !== "economy") await incrementDailyAIAnalytics(env, chatId, "reactions");
    return true;
  } catch (error) {
    // Reactions are optional UI engagement; they must never break the AI reply path.
    const errorText = String(error?.message || error || "");
    if (chatId && /not enough rights|CHAT_ADMIN_REQUIRED|REACTION_INVALID|message can.t be reacted|chat_reactions_disabled/i.test(errorText)) AI_REACTION_BLOCKED_UNTIL.set(chatId, Date.now() + 10 * 60 * 1000);
    console.warn("Reaction pipeline failed; continuing without a reaction:", {
      chatId: chatId || null,
      messageId: message?.message_id || null,
      errorName: String(error?.name || "Error"),
      errorMessage: String(error?.message || error || "Unknown reaction error").slice(0, 500),
      errorStack: String(error?.stack || "").slice(0, 1600)
    });
    if (chatId && config?.kvMode !== "economy") {
      try { await incrementDailyAIAnalytics(env, chatId, "reactionErrors"); }
      catch (analyticsError) {
        console.warn("Reaction error analytics save failed:", String(analyticsError?.message || analyticsError));
      }
    }
    return false;
  }
}
async function aiAnalyticsDashboardText(env, config) {
  const day = getTehranDayKey();
  const randomTarget = Number(config.randomMessagesPerDay || 0);
  if (config.kvMode === "economy") {
    const stats = AI_ECONOMY_DAILY_RUNTIME.get(`${config.chatId}:${day}`) || { autoAttempts: 0, directCalls: 0, replies: 0, noReplies: 0, errors: 0, antiRepeatSuppressions: 0, reactions: 0, reactionErrors: 0 };
    return [
      "<b>📈 آمار موقت هوش مصنوعی</b>",
      `روز آماری تهران: <code>${day}</code>`,
      "حالت اقتصادی فعال است؛ آمار فقط در حافظه موقت Worker نگهداری می‌شود و ممکن است با جابه‌جایی/راه‌اندازی مجدد Worker صفر شود.",
      "",
      `تلاش مشارکت خودجوش: ${Number(stats.autoAttempts || 0)}`,
      `درخواست مستقیم: ${Number(stats.directCalls || 0)}`,
      `پاسخ‌های ارسال‌شده: ${Number(stats.replies || 0)}`,
      `پاسخ‌های خالی: ${Number(stats.noReplies || 0)}`,
      `خطاها: ${Number(stats.errors || 0)}`,
      `تکرارهای حذف‌شده: ${Number(stats.antiRepeatSuppressions || 0)}`,
      `واکنش‌ها: ${Number(stats.reactions || 0)}`,
      `هدف پیام‌های آغازگر: ${randomTarget || "خاموش"} در روز؛ فقط در فرصت طبیعی ارسال می‌شوند.`
    ].join("\n");
  }
  const stats = await readDailyAIAnalytics(env, config.chatId, day);
  const behavior = AI_BEHAVIOR_MODES[config.interactionBehaviorMode] || AI_BEHAVIOR_MODES.balanced;
  return [
    "<b>📈 آمار هوش مصنوعی بی‌معرفتی</b>",
    `روز آماری تهران: <code>${day}</code>`,
    `حالت رفتاری: <b>${behavior.label}</b>`,
    "",
    `<b>تعامل‌ها</b>`,
    `تلاش مشارکت خودجوش: ${Number(stats.autoAttempts || 0)}`,
    `درخواست مستقیم با منشن/Reply: ${Number(stats.directCalls || 0)}`,
    `پاسخ‌های ارسال‌شده: ${Number(stats.replies || 0)}`,
    `سکوت یا پاسخ خالی مدل: ${Number(stats.noReplies || 0)}`,
    `خطاهای AI/ارسال: ${Number(stats.errors || 0)}`,
    `پاسخ‌های تکراری حذف‌شده: ${Number(stats.antiRepeatSuppressions || 0)}`,
    "",
    `<b>تعامل زنده</b>`,
    `واکنش‌های ایموجی موفق: ${Number(stats.reactions || 0)}`,
    `واکنش‌های ناموفق/غیرمجاز: ${Number(stats.reactionErrors || 0)}`,
    `هدف روزانه پیام‌های آغازگر: ${randomTarget || "خاموش"}؛ ارسال فقط با وجود فرصت طبیعی`,
    "",
    `آخرین پاسخ AI: ${stats.lastReplyAt ? dashboardTime(stats.lastReplyAt) : "امروز هنوز پاسخی ثبت نشده"}`,
    "<i>فقط شمارنده‌ها و اثرانگشت پاسخ‌ها نگهداری می‌شوند؛ متن مکالمات در این داشبورد ذخیره نمی‌شود.</i>"
  ].join("\n");
}
function behaviorModeKeyboard(config) {
  const current = config.interactionBehaviorMode || "balanced";
  const rows = Object.entries(AI_BEHAVIOR_MODES).map(([id, mode]) => [{ text: `${current === id ? "✅ " : ""}${mode.label}`, callback_data: `bm:behavior_mode_set:${id}` }]);
  rows.push([{ text: "⬅️ بازگشت به رفتار و تعامل", callback_data: "bm:interaction" }]);
  return { inline_keyboard: rows };
}
function isEligibleForAutoParticipation(message) {
  const text = getTelegramMessageText(message);
  if (!text || text.length < 18 || text.length > AI_MAX_INPUT_CHARS) return false;
  if (/^\s*\//u.test(text)) return false;
  if (/^(?:https?:\/\/|www\.)\S+$/iu.test(text.trim())) return false;
  const words = text.trim().split(/\s+/u).filter(Boolean);
  return words.length >= 4;
}

async function runInteractionAI(env, message, updateId, config, mode) {
  const economyMode = config.kvMode === "economy";
  if (!economyMode && updateId !== null && updateId !== undefined) {
    const dedupKey = `${INTERACTION_UPDATE_PREFIX}${updateId}`;
    if (await env.DB.get(dedupKey)) return true;
    await env.DB.put(dedupKey, "1", { expirationTtl: 604800 });
  }

  const tehranDay = getTehranDayKey();
  const analyticsKey = `${AI_AUTO_DAILY_GROUP_PREFIX}${message.chat.id}:${tehranDay}`;
  let stats;
  if (economyMode) {
    const runtimeKey = `${message.chat.id}:${tehranDay}`;
    stats = AI_ECONOMY_DAILY_RUNTIME.get(runtimeKey) || { day: tehranDay, autoAttempts: 0, directCalls: 0, replies: 0, noReplies: 0, errors: 0, antiRepeatSuppressions: 0, reactions: 0, reactionErrors: 0, replyHashes: [] };
  } else {
    const rawStats = await env.DB.get(analyticsKey, "json");
    stats = rawStats && typeof rawStats === "object" && rawStats.day === tehranDay
      ? { autoAttempts: 0, directCalls: 0, replies: 0, noReplies: 0, errors: 0, antiRepeatSuppressions: 0, reactions: 0, reactionErrors: 0, replyHashes: [], ...rawStats }
      : { day: tehranDay, autoAttempts: Number(rawStats) || 0, directCalls: 0, replies: 0, noReplies: 0, errors: 0, antiRepeatSuppressions: 0, reactions: 0, reactionErrors: 0, replyHashes: [] };
  }

  if (mode === "auto") {
    if (stats.autoAttempts >= AI_AUTO_GROUP_DAILY_LIMIT) {
      console.log("AI auto participation group cap reached:", { chatId: message.chat.id, attempts: stats.autoAttempts });
      return true;
    }
    stats.autoAttempts += 1;
  } else {
    stats.directCalls += 1;
  }

  try {
    let replyText;
    try {
      replyText = await generateAIReply(env, message, config, mode);
    } catch (error) {
      stats.errors += 1;
      console.error(`AI ${mode} request failed on primary/fallback providers:`, String(error?.message || error));
      if (mode === "auto") { stats.noReplies += 1; return true; }
      replyText = escapeTelegramHtml(AI_CONNECTION_ERROR_TEXT);
    }

    if (!replyText) { stats.noReplies += 1; return true; }
    if (mode === "auto" && ((!economyMode && stats.replyHashes.includes(aiReplyFingerprint(replyText))) || isRecentRepeatedAIReply(message.chat.id, replyText))) {
      stats.antiRepeatSuppressions += 1;
      stats.noReplies += 1;
      console.log("AI spontaneous reply suppressed as a recent repeat", { chatId: message.chat.id });
      return true;
    }

    const extra = Number(message.message_id) > 0 ? { reply_parameters: { message_id: message.message_id, allow_sending_without_reply: true } } : {};
    await sendText(env, message.chat.id, replyText, extra);
    stats.replies += 1;
    stats.lastReplyAt = new Date().toISOString();
    if (mode === "auto" && !economyMode) stats.replyHashes = [...(Array.isArray(stats.replyHashes) ? stats.replyHashes : []), aiReplyFingerprint(replyText)].slice(-AI_RECENT_REPLY_LIMIT);
    AI_LAST_BOT_ACTIVITY.set(String(message.chat.id), Date.now());
    return true;
  } catch (error) {
    stats.errors += 1;
    console.error("AI interaction delivery failed:", String(error?.message || error));
    return true;
  } finally {
    if (economyMode) {
      const runtimeKey = `${message.chat.id}:${tehranDay}`;
      AI_ECONOMY_DAILY_RUNTIME.set(runtimeKey, stats);
      if (AI_ECONOMY_DAILY_RUNTIME.size > 1000) AI_ECONOMY_DAILY_RUNTIME.delete(AI_ECONOMY_DAILY_RUNTIME.keys().next().value);
    } else {
      try { await env.DB.put(analyticsKey, JSON.stringify(stats), { expirationTtl: 172800 }); }
      catch (analyticsError) { console.error("AI analytics save failed:", String(analyticsError?.message || analyticsError)); }
    }
  }
}

/* -------------------------
 * Stage 35: queued AI processing
 * ------------------------- */

// In-memory duplicate suppression is deliberately best-effort. It avoids many
// duplicate webhook/queue deliveries without adding a KV read or write per AI job.
// It is not a distributed exactly-once guarantee; use Durable Objects if duplicates
// are observed across isolates or after restarts.
const AI_QUEUE_DEDUPE_TTL_MS = 15 * 60 * 1000;
const AI_QUEUE_ENQUEUED_RUNTIME = new Map();
const AI_QUEUE_COMPLETED_RUNTIME = new Map();
const AI_QUEUE_STARTER_ANSWER_RUNTIME = new Map();
const AI_QUEUE_PROVIDER_RUNTIME = new Map();

function pruneAIQueueRuntime(map, now = Date.now(), maxSize = 2500) {
  for (const [key, expiresAt] of map) {
    if (expiresAt <= now) map.delete(key);
  }
  while (map.size > maxSize) map.delete(map.keys().next().value);
}

function hasRecentAIQueueJob(map, jobId, now = Date.now()) {
  const expiresAt = Number(map.get(String(jobId)) || 0);
  if (expiresAt > now) return true;
  if (expiresAt) map.delete(String(jobId));
  return false;
}

function rememberAIQueueJob(map, jobId, now = Date.now()) {
  map.set(String(jobId), now + AI_QUEUE_DEDUPE_TTL_MS);
  pruneAIQueueRuntime(map, now);
}

async function sendAIQueueJob(env, job) {
  if (!env.AI_QUEUE || typeof env.AI_QUEUE.send !== "function") {
    throw new Error("AI_QUEUE producer binding is not configured");
  }
  const jobId = String(job?.jobId || "");
  if (!jobId) throw new Error("AI queue job is missing its stable jobId");
  if (hasRecentAIQueueJob(AI_QUEUE_ENQUEUED_RUNTIME, jobId)) return true;

  // Reserve before send so concurrent Telegram webhook retries in this isolate
  // cannot enqueue the same update twice.
  rememberAIQueueJob(AI_QUEUE_ENQUEUED_RUNTIME, jobId);
  try {
    await env.AI_QUEUE.send(job, { contentType: "json" });
    return true;
  } catch (error) {
    AI_QUEUE_ENQUEUED_RUNTIME.delete(jobId);
    throw error;
  }
}


function compactAIQueueUser(user) {
  if (!user || !Number(user.id)) return undefined;
  return {
    id: Number(user.id),
    is_bot: Boolean(user.is_bot),
    first_name: String(user.first_name || "").slice(0, 64),
    last_name: String(user.last_name || "").slice(0, 64),
    username: String(user.username || "").slice(0, 64)
  };
}

function compactAIQueueMessage(message) {
  const reply = message?.reply_to_message;
  return {
    message_id: Number(message?.message_id || 0),
    text: typeof message?.text === "string" ? message.text.slice(0, 4096) : undefined,
    caption: typeof message?.caption === "string" ? message.caption.slice(0, 1024) : undefined,
    chat: {
      id: message?.chat?.id,
      type: message?.chat?.type || "supergroup",
      title: String(message?.chat?.title || "").slice(0, 128)
    },
    from: compactAIQueueUser(message?.from),
    reply_to_message: reply ? {
      message_id: Number(reply.message_id || 0),
      text: typeof reply.text === "string" ? reply.text.slice(0, 4096) : undefined,
      caption: typeof reply.caption === "string" ? reply.caption.slice(0, 1024) : undefined,
      from: compactAIQueueUser(reply.from)
    } : undefined
  };
}

function interactionQueueJobId(message, updateId) {
  const chatId = String(message?.chat?.id || "unknown");
  const messageId = Number(message?.message_id || 0);
  return messageId > 0
    ? "interaction:" + chatId + ":" + messageId
    : "interaction:" + chatId + ":update:" + String(updateId ?? "unknown");
}

async function enqueueInteractionAI(env, message, updateId, config, mode) {
  // Backward-compatible rollout: before the Queue binding is attached, keep
  // the existing synchronous AI path working.
  if (!env.AI_QUEUE || typeof env.AI_QUEUE.send !== "function") {
    return runInteractionAI(env, message, updateId, config, mode);
  }

  const jobId = interactionQueueJobId(message, updateId);
  try {
    await sendAIQueueJob(env, {
      schemaVersion: 1,
      type: "interaction",
      jobId,
      chatId: String(message.chat.id),
      updateId: updateId === null || updateId === undefined ? null : Number(updateId),
      mode: mode === "auto" ? "auto" : "called",
      message: compactAIQueueMessage(message)
    });
    console.log("AI interaction queued", {
      chatId: message.chat.id,
      messageId: message.message_id || null,
      updateId: updateId ?? null,
      mode
    });
    return true;
  } catch (error) {
    // If publishing fails, keep the bot usable with the old direct path.
    console.error("AI queue publish failed; falling back to inline processing:", {
      chatId: message?.chat?.id,
      messageId: message?.message_id,
      error: String(error?.message || error)
    });
    return runInteractionAI(env, message, updateId, config, mode);
  }
}

// Small process-local provider gates. They prevent a single Queue batch from
// flooding one upstream API. Queue consumer max_concurrency=1 provides the
// outer global cap; different groups can still progress in parallel.
const AI_QUEUE_PROVIDER_LIMITS = {
  openrouter: 2,
  manageit: 1,
  gemini: 1
};

async function withAIQueueProviderSlot(provider, task) {
  const key = ["openrouter", "manageit", "gemini"].includes(provider) ? provider : "openrouter";
  let state = AI_QUEUE_PROVIDER_RUNTIME.get(key);
  if (!state) {
    state = { active: 0, waiters: [] };
    AI_QUEUE_PROVIDER_RUNTIME.set(key, state);
  }
  const limit = AI_QUEUE_PROVIDER_LIMITS[key] || 1;
  if (state.active >= limit) {
    // The released slot is transferred to this waiter; do not increment twice.
    await new Promise(resolve => state.waiters.push(resolve));
  } else {
    state.active += 1;
  }
  try {
    return await task();
  } finally {
    const next = state.waiters.shift();
    if (next) {
      next();
    } else {
      state.active -= 1;
      if (state.active === 0) AI_QUEUE_PROVIDER_RUNTIME.delete(key);
    }
  }
}

function getCachedAIQueueStarterAnswer(jobId, now = Date.now()) {
  const key = String(jobId);
  const item = AI_QUEUE_STARTER_ANSWER_RUNTIME.get(key);
  if (!item) return null;
  if (item.expiresAt <= now) {
    AI_QUEUE_STARTER_ANSWER_RUNTIME.delete(key);
    return null;
  }
  return item.answer;
}

function rememberAIQueueStarterAnswer(jobId, answer, now = Date.now()) {
  const key = String(jobId);
  AI_QUEUE_STARTER_ANSWER_RUNTIME.set(key, {
    answer: String(answer || ""),
    expiresAt: now + 30 * 60 * 1000
  });
  for (const [oldKey, item] of AI_QUEUE_STARTER_ANSWER_RUNTIME) {
    if (item.expiresAt <= now) AI_QUEUE_STARTER_ANSWER_RUNTIME.delete(oldKey);
  }
  while (AI_QUEUE_STARTER_ANSWER_RUNTIME.size > 500) {
    AI_QUEUE_STARTER_ANSWER_RUNTIME.delete(AI_QUEUE_STARTER_ANSWER_RUNTIME.keys().next().value);
  }
}

function aiQueueJobPriority(job) {
  if (job?.type === "interaction" && job.mode !== "auto") return 0;
  if (job?.type === "interaction") return 1;
  return 2;
}

async function processAIQueueJob(env, job) {
  if (!job || job.schemaVersion !== 1 || !job.message?.chat?.id) {
    throw new Error("Invalid AI queue job payload");
  }
  const message = job.message;
  const config = await requireBoundGroup(env, message);
  if (!config || config.interactionEnabled === false) return;

  if (job.type === "interaction") {
    const mode = job.mode === "auto" ? "auto" : "called";
    if (mode === "called" && config.callResponseEnabled === false) return;
    if (mode === "auto" && config.autoParticipationEnabled !== true) return;
    await runInteractionAI(env, message, job.updateId ?? null, config, mode);
    return;
  }

  if (job.type === "starter") {
    const target = Number(job.target);
    if (![5, 7, 10].includes(target) || Number(config.randomMessagesPerDay) !== target) return;
    const chatId = String(message.chat.id);
    const jobId = String(job.jobId);
    let answer = getCachedAIQueueStarterAnswer(jobId);
    if (!answer) {
      answer = await generateAIReply(env, message, config, "auto");
      if (answer) rememberAIQueueStarterAnswer(jobId, answer);
    }
    if (answer && !isRecentRepeatedAIReply(chatId, answer)) {
      await sendText(env, message.chat.id, answer);
      AI_LAST_BOT_ACTIVITY.set(chatId, Date.now());
      AI_QUEUE_STARTER_ANSWER_RUNTIME.delete(jobId);
      console.log("Scheduled conversation starter sent", {
        chatId, day: job.day, minute: job.minute, dailyTarget: target
      });
    } else {
      AI_QUEUE_STARTER_ANSWER_RUNTIME.delete(jobId);
      console.log("Scheduled conversation starter skipped", {
        chatId, reason: answer ? "recent-repeat" : "model-no-reply"
      });
    }
    return;
  }

  throw new Error("Unknown AI queue job type");
}

async function processAIQueueBatch(batch, env) {
  const byGroup = new Map();
  for (const message of batch.messages || []) {
    const job = message?.body;
    const chatId = String(job?.chatId || job?.message?.chat?.id || "");
    if (!chatId) {
      console.error("Discarding malformed AI queue message without chat ID");
      message.ack();
      continue;
    }
    if (!byGroup.has(chatId)) byGroup.set(chatId, []);
    byGroup.get(chatId).push(message);
  }

  // Process each group's jobs sequentially. Groups in the same batch can run
  // in parallel, subject to the per-provider gates above. Cloudflare Queues
  // does not guarantee global FIFO delivery, so sorting is limited to this batch.
  const groupTasks = [...byGroup.entries()].map(async ([chatId, messages]) => {
    messages.sort((left, right) => {
      const priorityDiff = aiQueueJobPriority(left.body) - aiQueueJobPriority(right.body);
      if (priorityDiff) return priorityDiff;
      const leftOrder = Number(left.body?.updateId || left.body?.message?.message_id || 0);
      const rightOrder = Number(right.body?.updateId || right.body?.message?.message_id || 0);
      return leftOrder - rightOrder;
    });

    for (const queueMessage of messages) {
      const job = queueMessage.body;
      const jobId = String(job?.jobId || "");
      if (!jobId) {
        queueMessage.ack();
        continue;
      }
      if (hasRecentAIQueueJob(AI_QUEUE_COMPLETED_RUNTIME, jobId)) {
        console.warn("Duplicate AI queue delivery suppressed", { jobId, chatId });
        queueMessage.ack();
        continue;
      }

      // Reserve while processing to suppress duplicate deliveries in this isolate.
      rememberAIQueueJob(AI_QUEUE_COMPLETED_RUNTIME, jobId);
      try {
        await processAIQueueJob(env, job);
        queueMessage.ack();
      } catch (error) {
        AI_QUEUE_COMPLETED_RUNTIME.delete(jobId);
        const attempts = Number(queueMessage.attempts || 1);
        console.error("AI queue job failed", {
          chatId,
          jobId,
          attempts,
          error: String(error?.message || error)
        });
        if (attempts < 3) queueMessage.retry();
        else queueMessage.ack();
      }
    }
  });

  await Promise.all(groupTasks);
}

async function handleInteractionMessage(env, message, updateId = null) {
  if (!message?.chat || !["group", "supergroup"].includes(message.chat.type)) return false;
  if (!message.from || message.from.is_bot) return false;
  const config = await requireBoundGroup(env, message);
  if (!config || config.interactionEnabled === false) return false;
  const activityCount = recordGroupActivity(message);
  const callEnabled = config.callResponseEnabled !== false;
  const autoEnabled = config.autoParticipationEnabled === true;
  const reactionEnabled = config.autoReactionsEnabled !== false;
  if (!callEnabled && !autoEnabled && !reactionEnabled) return false;

  let identity = null;
  if (callEnabled || autoEnabled) {
    if (config.botUserId && config.botFirstName) {
      identity = {
        id: Number(config.botUserId),
        username: config.botUsername || null,
        firstName: config.botFirstName,
        lastName: config.botLastName || null
      };
    } else {
      try { identity = await ensureBotIdentity(env, config); }
      catch (error) { console.error("Could not load bot identity for interaction:", error); if (callEnabled) return false; }
    }
  }
  const wasCalled = identity ? isBotCalled(message, identity) : false;
  if (wasCalled) { if (!callEnabled) return false; return enqueueInteractionAI(env, message, updateId, config, "called"); }

  let reacted = false;
  if (reactionEnabled) {
    try {
      reacted = await maybeReactToMessage(env, message, config);
    } catch (reactionError) {
      // Defensive boundary: a reaction bug must not prevent AI participation.
      console.error("Reaction handler escaped its safety boundary:", {
        errorName: String(reactionError?.name || "Error"),
        errorMessage: String(reactionError?.message || reactionError || "Unknown reaction error"),
        errorStack: String(reactionError?.stack || "").slice(0, 1600)
      });
    }
  }
  if (reacted) return true;
  if (!autoEnabled || !isEligibleForAutoParticipation(message)) return false;
  const chance = smartParticipationChance(config, message, activityCount);
  if (!chance || Math.random() >= chance) return reacted;
  return enqueueInteractionAI(env, message, updateId, config, "auto");
}
// -------------------------
// Reminders (Jalali calendar / Tehran time)
// -------------------------

const REMINDER_PREFIX = "reminders:";
const REMINDER_STATE_PREFIX = "reminder-state:";
const TEHRAN_TZ = "Asia/Tehran";
const JALALI_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
];
const JALALI_WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

function reminderKey(chatId) {
  return `${REMINDER_PREFIX}${chatId}`;
}

function reminderStateKey(chatId, userId) {
  return `${REMINDER_STATE_PREFIX}${chatId}:${userId}`;
}
const WORKFLOW_STATE_PREFIX = "group-workflow-state:";
function workflowStateKey(chatId, userId) {
  return `${WORKFLOW_STATE_PREFIX}${chatId}:${userId}`;
}
async function getWorkflowState(env, chatId, userId) {
  const saved = await env.DB.get(workflowStateKey(chatId, userId), "json");
  if (!saved || !["reminder", "birthday", "event"].includes(saved.type) || !saved.state) return null;
  return saved;
}
async function saveWorkflowState(env, chatId, userId, type, state) {
  await env.DB.put(workflowStateKey(chatId, userId), JSON.stringify({ type, state, updatedAt: new Date().toISOString() }), { expirationTtl: 3600 });
}
async function clearWorkflowState(env, chatId, userId) {
  await env.DB.delete(workflowStateKey(chatId, userId));
}

async function getReminders(env, chatId) {
  return (await env.DB.get(reminderKey(chatId), "json")) || [];
}

async function saveReminders(env, chatId, reminders) {
  await env.DB.put(reminderKey(chatId), JSON.stringify(reminders));
}

async function getReminderState(env, chatId, userId) {
  const workflow = await getWorkflowState(env, chatId, userId);
  return workflow?.type === "reminder" ? workflow.state : null;
}
async function saveReminderState(env, chatId, userId, state) {
  await saveWorkflowState(env, chatId, userId, "reminder", state);
}
async function clearReminderState(env, chatId, userId) {
  await clearWorkflowState(env, chatId, userId);
}

function jalaliParts(date, timeZone = "UTC") {
  const formatter = new Intl.DateTimeFormat(
    "en-US-u-ca-persian-nu-latn",
    { timeZone, year: "numeric", month: "numeric", day: "numeric" }
  );
  const parts = formatter.formatToParts(date);
  const value = (type) => Number(parts.find((part) => part.type === type)?.value);
  return { year: value("year"), month: value("month"), day: value("day") };
}

function jalaliYearStart(year) {
  // The Persian new year begins around March 20/21. Search a small safe window.
  const base = Date.UTC(year + 621, 2, 19);
  for (let offset = 0; offset <= 5; offset++) {
    const date = new Date(base + offset * 86400000);
    const parts = jalaliParts(date, "UTC");
    if (parts.year === year && parts.month === 1 && parts.day === 1) return date;
  }
  throw new Error(`Unable to locate Jalali year ${year}`);
}

function jalaliMonthStart(year, month) {
  let date = jalaliYearStart(year);
  for (let i = 0; i < 370; i++) {
    const parts = jalaliParts(date, "UTC");
    if (parts.year === year && parts.month === month && parts.day === 1) return date;
    date = new Date(date.getTime() + 86400000);
  }
  throw new Error(`Unable to locate Jalali month ${year}/${month}`);
}

function jalaliMonthDates(year, month) {
  const first = jalaliMonthStart(year, month);
  const dates = [];
  for (let i = 0; i < 32; i++) {
    const date = new Date(first.getTime() + i * 86400000);
    const parts = jalaliParts(date, "UTC");
    if (parts.year !== year || parts.month !== month) break;
    dates.push(date);
  }
  return dates;
}

function jalaliToGregorian(year, month, day) {
  const dates = jalaliMonthDates(year, month);
  if (!Number.isInteger(day) || day < 1 || day > dates.length) {
    throw new Error("Invalid Jalali date");
  }
  const date = dates[day - 1];
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate()
  };
}

function tehranParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TEHRAN_TZ,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(date);
  const value = (type) => Number(parts.find((part) => part.type === type)?.value);
  return {
    year: value("year"), month: value("month"), day: value("day"),
    hour: value("hour"), minute: value("minute")
  };
}

function tehranDateTimeToUtc(year, month, day, hour, minute) {
  const gregorian = jalaliToGregorian(year, month, day);
  const targetAsUtc = Date.UTC(
    gregorian.year, gregorian.month - 1, gregorian.day, hour, minute
  );
  // Resolve the IANA timezone offset rather than hard-coding UTC+03:30.
  let guess = targetAsUtc - 210 * 60000;
  for (let i = 0; i < 3; i++) {
    const local = tehranParts(new Date(guess));
    const representedAsUtc = Date.UTC(
      local.year, local.month - 1, local.day, local.hour, local.minute
    );
    guess += targetAsUtc - representedAsUtc;
  }
  return new Date(guess);
}

function calendarKeyboard(year, month, prefix = "rm") {
  const dates = jalaliMonthDates(year, month);
  const firstWeekday = (dates[0].getUTCDay() + 1) % 7; // Saturday first
  const rows = [[
    { text: "‹", callback_data: `bm:${prefix}_month:${year}:${month === 1 ? 12 : month - 1}:${month === 1 ? year - 1 : year}` },
    { text: `${JALALI_MONTHS[month - 1]} ${year}`, callback_data: `bm:${prefix}_noop` },
    { text: "›", callback_data: `bm:${prefix}_month:${year}:${month === 12 ? 1 : month + 1}:${month === 12 ? year + 1 : year}` }
  ]];
  rows.push(JALALI_WEEKDAYS.map((day) => ({ text: day, callback_data: `bm:${prefix}_noop` })));
  // Telegram requires every inline_keyboard cell to be a button object;
  // null placeholders cause sendMessage to fail with BUTTON_DATA_INVALID.
  let week = Array.from({ length: firstWeekday }, () => ({ text: "·", callback_data: `bm:${prefix}_noop` }));
  for (let day = 1; day <= dates.length; day++) {
    week.push({ text: String(day), callback_data: `bm:${prefix}_day:${year}:${month}:${day}` });
    if (week.length === 7) {
      rows.push(week);
      week = [];
    }
  }
  if (week.length) {
    while (week.length < 7) week.push({ text: "·", callback_data: `bm:${prefix}_noop` });
    rows.push(week);
  }
  rows.push([{ text: "✖️ انصراف", callback_data: `bm:${prefix}_abort` }]);
  return { inline_keyboard: rows };
}

async function showReminderCalendar(env, chatId, state, messageId = null) {
  const keyboard = calendarKeyboard(state.year, state.month);
  const text = "📅 <b>تاریخ یادآوری را انتخاب کن</b>\nتقویم بر اساس تاریخ شمسی است.";
  if (messageId) {
    await telegram(env, "editMessageText", {
      chat_id: chatId, message_id: messageId, text,
      parse_mode: "HTML", reply_markup: keyboard
    });
  } else {
    await sendText(env, chatId, text, { reply_markup: keyboard });
  }
}

async function beginReminder(env, chat, userId) {
  await saveReminderState(env, chat.id, userId, { step: "title" });
  await sendText(
    env, chat.id,
    "🔔 <b>یادآوری جدید</b>\nعنوان یادآوری را در یک پیام بفرست.\n\nبرای انصراف بنویس: لغو"  );
}

async function handleReminderText(env, message, workflowState = undefined) {
  const chat = message.chat;
  if (!chat || !["group", "supergroup"].includes(chat.type)) return false;
  const activeWorkflow = workflowState === undefined ? await getWorkflowState(env, chat.id, message.from.id) : workflowState;
  const state = activeWorkflow?.type === "reminder" ? activeWorkflow.state : null;
  if (!state) return false;
  const value = String(message.text || "").trim();
  if (value === "لغو" || value.toLowerCase() === "cancel") {
    await clearReminderState(env, chat.id, message.from.id);
    await sendText(env, chat.id, "فرآیند ثبت یادآوری لغو شد.");
    return true;
  }

  if (state.step === "title") {
    if (!value || value.length > 100) {
      await sendText(env, chat.id, "عنوان باید بین ۱ تا ۱۰۰ نویسه باشد. دوباره بفرست.");
      return true;
    }
    const now = jalaliParts(new Date(), TEHRAN_TZ);
    state.title = value;
    state.step = "date";
    state.year = now.year;
    state.month = now.month;
    await saveReminderState(env, chat.id, message.from.id, state);
    await showReminderCalendar(env, chat.id, state);
    return true;
  }

  if (state.step === "time") {
    const match = value.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
    if (!match) {
      await sendText(env, chat.id, "ساعت را با فرمت ۲۴ ساعته بفرست؛ مثلاً 18:30");
      return true;
    }
    state.time = value;
    const [hour, minute] = value.split(":").map(Number);
    let dueAt;
    try {
      dueAt = tehranDateTimeToUtc(state.year, state.month, state.day, hour, minute);
    } catch (error) {
      await sendText(env, chat.id, "تاریخ انتخاب‌شده معتبر نبود. دوباره از منوی یادآوری شروع کن.");
      await clearReminderState(env, chat.id, message.from.id);
      return true;
    }
    if (dueAt.getTime() <= Date.now()) {
      await sendText(env, chat.id, "این زمان گذشته است. ساعت دیگری برای همین تاریخ بفرست.");
      return true;
    }
    state.dueAt = dueAt.toISOString();
    state.step = "confirm";
    await saveReminderState(env, chat.id, message.from.id, state);
    await sendText(env, chat.id,
      `🔔 <b>تأیید یادآوری</b>\nعنوان: ${escapeHtml(state.title)}\nتاریخ: ${state.year}/${String(state.month).padStart(2, "0")}/${String(state.day).padStart(2, "0")}\nساعت تهران: ${state.time}`,
      { reply_markup: { inline_keyboard: [[
        { text: "✅ ثبت یادآوری", callback_data: "bm:rm_save" },
        { text: "✖️ انصراف", callback_data: "bm:rm_abort" }
      ]] } }
    );
    return true;
  }
  return false;
}

function makeReminderId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 10);
}

async function handleReminderCallback(env, query, action, config) {
  const chat = query.message.chat;
  const userId = query.from.id;

  if (action === "reminders") {
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      "🔔 <b>یادآوری‌های گروه</b>\nمی‌خواهی چه‌کار کنی؟",
      { inline_keyboard: [
        [{ text: "➕ یادآوری جدید", callback_data: "bm:rm_add" }],
        [{ text: "📋 فهرست یادآوری‌ها", callback_data: "bm:rm_list" }],
        [{ text: "⬅️ بازگشت", callback_data: "bm:menu" }]
      ] }
    );
    return true;
  }

  if (action === "rm_noop") {
    await answerCallback(env, query);
    return true;
  }

  if (action === "rm_add") {
    await answerCallback(env, query);
    await beginReminder(env, chat, userId);
    return true;
  }

  if (action.startsWith("rm_month:")) {
    const [, yearText, monthText, nextYearText] = action.split(":");
    const state = await getReminderState(env, chat.id, userId);
    if (!state || state.step !== "date") {
      await answerCallback(env, query, "این تقویم دیگر فعال نیست؛ دوباره شروع کن.");
      return true;
    }
    state.year = Number(nextYearText);
    state.month = Number(monthText);
    await saveReminderState(env, chat.id, userId, state);
    await answerCallback(env, query);
    await showReminderCalendar(env, chat.id, state, query.message.message_id);
    return true;
  }

  if (action.startsWith("rm_day:")) {
    const [, yearText, monthText, dayText] = action.split(":");
    const state = await getReminderState(env, chat.id, userId);
    if (!state || state.step !== "date") {
      await answerCallback(env, query, "این تقویم دیگر فعال نیست؛ دوباره شروع کن.");
      return true;
    }
    state.year = Number(yearText);
    state.month = Number(monthText);
    state.day = Number(dayText);
    try {
      jalaliToGregorian(state.year, state.month, state.day);
    } catch (error) {
      await answerCallback(env, query, "تاریخ نامعتبر است.");
      return true;
    }
    state.step = "time";
    await saveReminderState(env, chat.id, userId, state);
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      `📅 تاریخ انتخاب شد: <b>${state.year}/${String(state.month).padStart(2, "0")}/${String(state.day).padStart(2, "0")}</b>\nحالا ساعت یادآوری را به وقت تهران بفرست؛ مثلاً <code>18:30</code>.`,
      { inline_keyboard: [[{ text: "✖️ انصراف", callback_data: "bm:rm_abort" }]] }
    );
    return true;
  }

  if (action === "rm_save") {
    const state = await getReminderState(env, chat.id, userId);
    if (!state || state.step !== "confirm" || !state.dueAt) {
      await answerCallback(env, query, "اطلاعات ثبت پیدا نشد؛ دوباره تلاش کن.");
      return true;
    }
    const reminders = await getReminders(env, chat.id);
    const reminder = {
      id: makeReminderId(), title: state.title,
      jalaliDate: `${state.year}/${String(state.month).padStart(2, "0")}/${String(state.day).padStart(2, "0")}`,
      time: state.time, dueAt: state.dueAt,
      createdAt: new Date().toISOString(), createdBy: userId,
      status: "pending"
    };
    reminders.push(reminder);
    await saveReminders(env, chat.id, reminders);
    await clearReminderState(env, chat.id, userId);
    await answerCallback(env, query, "یادآوری ثبت شد.");
    await editCallbackMessage(env, query,
      `✅ <b>یادآوری ثبت شد</b>\n${escapeHtml(reminder.title)}\n${reminder.jalaliDate} ساعت ${reminder.time} به وقت تهران`,
      { inline_keyboard: [[{ text: "📋 فهرست یادآوری‌ها", callback_data: "bm:rm_list" }], [{ text: "⬅️ منوی یادآوری‌ها", callback_data: "bm:reminders" }]] }
    );
    return true;
  }

  if (action === "rm_abort") {
    await clearReminderState(env, chat.id, userId);
    await answerCallback(env, query, "لغو شد.");
    await editCallbackMessage(env, query, "فرآیند ثبت یادآوری لغو شد.", {
      inline_keyboard: [[{ text: "⬅️ منوی یادآوری‌ها", callback_data: "bm:reminders" }]]
    });
    return true;
  }

  if (action === "rm_list") {
    const reminders = await getReminders(env, chat.id);
    const pending = reminders.filter((item) => item.status === "pending").sort((a, b) => a.dueAt.localeCompare(b.dueAt));
    if (!pending.length) {
      await answerCallback(env, query);
      await editCallbackMessage(env, query, "📋 در حال حاضر یادآوری فعالی برای این گروه ثبت نشده.", {
        inline_keyboard: [[{ text: "➕ یادآوری جدید", callback_data: "bm:rm_add" }], [{ text: "⬅️ بازگشت", callback_data: "bm:reminders" }]]
      });
      return true;
    }
    const shown = pending.slice(0, 10);
    const lines = shown.map((item, index) => `${index + 1}. <b>${escapeHtml(item.title)}</b>\n   ${item.jalaliDate} - ${item.time} تهران`);
    const buttons = shown.map((item) => [{
      text: `🗑 حذف: ${item.title.slice(0, 25)}`,
      callback_data: `bm:rm_del:${item.id}`
    }]);
    buttons.push([{ text: "➕ یادآوری جدید", callback_data: "bm:rm_add" }]);
    buttons.push([{ text: "⬅️ بازگشت", callback_data: "bm:reminders" }]);
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      `📋 <b>یادآوری‌های فعال</b>\n\n${lines.join("\n\n")}${pending.length > 10 ? `\n\n۱۰ مورد از ${pending.length} مورد نمایش داده شد.` : ""}`,
      { inline_keyboard: buttons }
    );
    return true;
  }

  if (action.startsWith("rm_del:")) {
    const id = action.slice("rm_del:".length);
    const reminders = await getReminders(env, chat.id);
    const item = reminders.find((entry) => entry.id === id && entry.status === "pending");
    if (!item) {
      await answerCallback(env, query, "این یادآوری پیدا نشد یا قبلاً انجام شده.");
      return true;
    }
    if (String(item.createdBy) !== String(userId) && !(await isGroupOperator(env, config, userId))) {
      await answerCallback(env, query, "فقط ثبت‌کننده یادآوری یا ادمین گروه می‌تواند آن را حذف کند.");
      return true;
    }
    item.status = "cancelled";
    item.cancelledAt = new Date().toISOString();
    await saveReminders(env, chat.id, reminders);
    await answerCallback(env, query, "یادآوری حذف شد.");
    const pending = reminders.filter((entry) => entry.status === "pending").sort((a, b) => a.dueAt.localeCompare(b.dueAt));
    const lines = pending.slice(0, 10).map((entry, index) => `${index + 1}. <b>${escapeHtml(entry.title)}</b>\n   ${entry.jalaliDate} - ${entry.time} تهران`);
    const buttons = pending.slice(0, 10).map((entry) => [{ text: `🗑 حذف: ${entry.title.slice(0, 25)}`, callback_data: `bm:rm_del:${entry.id}` }]);
    buttons.push([{ text: "➕ یادآوری جدید", callback_data: "bm:rm_add" }]);
    buttons.push([{ text: "⬅️ بازگشت", callback_data: "bm:reminders" }]);
    await editCallbackMessage(env, query,
      pending.length ? `📋 <b>یادآوری‌های فعال</b>\n\n${lines.join("\n\n")}` : "📋 همه یادآوری‌های فعال حذف شدند.",
      { inline_keyboard: buttons }
    );
    return true;
  }

  return false;
}

async function sendDueReminders(env, configs, now) {
  for (const config of configs) {
    try {
      const reminders = await getReminders(env, config.chatId);
      let changed = false;
      for (const item of reminders) {
        const staleSending = item.status === "sending" &&
          item.sendingAt && now.getTime() - new Date(item.sendingAt).getTime() > 5 * 60000;
        if ((item.status !== "pending" && !staleSending) || new Date(item.dueAt).getTime() > now.getTime()) continue;
        item.status = "sending";
        item.sendingAt = now.toISOString();
        await saveReminders(env, config.chatId, reminders);
        try {
          await sendText(env, config.chatId,
            `🔔 <b>یادآوری بی‌معرفتی</b>\n\n${escapeHtml(item.title)}\n\n<code>${item.jalaliDate} - ${item.time}</code> به وقت تهران`
          );
          item.status = "sent";
          item.sentAt = new Date().toISOString();
        } catch (error) {
          item.status = "pending";
          console.error("Reminder delivery failed", config.chatId, item.id, error);
        }
        changed = true;
        await saveReminders(env, config.chatId, reminders);
      }
      if (changed) console.log("Reminder queue processed", config.chatId);
    } catch (error) {
      console.error("Reminder queue failed for group", config.chatId, error);
    }
  }
}

// -------------------------
// Birthdays and group events (Stage 3)
// -------------------------

const BIRTHDAY_PREFIX = "birthdays:";
const BIRTHDAY_STATE_PREFIX = "birthday-state:";
const EVENT_PREFIX = "events:";
const EVENT_STATE_PREFIX = "event-state:";
const GROUP_NOTICE_HOUR = 9; // Tehran local time
const GROUP_NOTICE_CHECK_PREFIX = "group-notice-check:"

function birthdayKey(chatId) { return `${BIRTHDAY_PREFIX}${chatId}`; }
function birthdayStateKey(chatId, userId) { return `${BIRTHDAY_STATE_PREFIX}${chatId}:${userId}`; }
function eventKey(chatId) { return `${EVENT_PREFIX}${chatId}`; }
function eventStateKey(chatId, userId) { return `${EVENT_STATE_PREFIX}${chatId}:${userId}`; }

async function getBirthdays(env, chatId) {
  return (await env.DB.get(birthdayKey(chatId), "json")) || [];
}
async function saveBirthdays(env, chatId, items) {
  await env.DB.put(birthdayKey(chatId), JSON.stringify(items));
}
async function getBirthdayState(env, chatId, userId) {
  const workflow = await getWorkflowState(env, chatId, userId);
  return workflow?.type === "birthday" ? workflow.state : null;
}
async function saveBirthdayState(env, chatId, userId, state) {
  await saveWorkflowState(env, chatId, userId, "birthday", state);
}
async function clearBirthdayState(env, chatId, userId) {
  await clearWorkflowState(env, chatId, userId);
}

async function getEvents(env, chatId) {
  return (await env.DB.get(eventKey(chatId), "json")) || [];
}
async function saveEvents(env, chatId, items) {
  await env.DB.put(eventKey(chatId), JSON.stringify(items));
}
async function getEventState(env, chatId, userId) {
  const workflow = await getWorkflowState(env, chatId, userId);
  return workflow?.type === "event" ? workflow.state : null;
}
async function saveEventState(env, chatId, userId, state) {
  await saveWorkflowState(env, chatId, userId, "event", state);
}
async function clearEventState(env, chatId, userId) {
  await clearWorkflowState(env, chatId, userId);
}

function jalaliDateLabel(year, month, day) {
  return `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
}

function parseBirthdayDate(input, currentYear) {
  const digits = String(input || "").trim()
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[،]/g, " ");
  const monthNames = JALALI_MONTHS.map((name) => name.toLocaleLowerCase("fa"));
  const normalized = digits.toLocaleLowerCase("fa").replace(/ي/g, "ی").replace(/ك/g, "ک");
  let day, month, year = currentYear;
  const named = normalized.match(/^(\d{1,2})\s+([\p{L}]+)(?:\s+(\d{4}))?$/u);
  if (named) {
    day = Number(named[1]);
    const aliases = { "فروردين": "فروردین", "ارديبهشت": "اردیبهشت", "خرداد": "خرداد", "تير": "تیر", "مرداد": "مرداد", "شهريور": "شهریور", "مهر": "مهر", "آبان": "آبان", "آذر": "آذر", "دي": "دی", "بهمن": "بهمن", "اسفند": "اسفند" };
    const monthName = aliases[named[2]] || named[2];
    month = monthNames.indexOf(monthName) + 1;
    if (named[3]) year = Number(named[3]);
  } else {
    const parts = normalized.split(/[\/\-.\s]+/).filter(Boolean);
    if (parts.length === 2) { day = Number(parts[0]); month = Number(parts[1]); }
    else if (parts.length === 3 && parts[0].length === 4) { year = Number(parts[0]); month = Number(parts[1]); day = Number(parts[2]); }
    else if (parts.length === 3) { day = Number(parts[0]); month = Number(parts[1]); year = Number(parts[2]); }
  }
  if (!Number.isInteger(day) || !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < 1200 || year > 1600) return null;
  try { jalaliToGregorian(year, month, day); } catch { return null; }
  return { day, month };
}

async function showFeatureCalendar(env, chatId, state, prefix, messageId = null) {
  const keyboard = calendarKeyboard(state.year, state.month, prefix);
  const label = prefix === "bd" ? "تاریخ تولد را انتخاب کن" : "تاریخ مناسبت را انتخاب کن";
  const text = `📅 <b>${label}</b>\nتقویم بر اساس تاریخ شمسی است.`;
  if (messageId) {
    await telegram(env, "editMessageText", {
      chat_id: chatId, message_id: messageId, text,
      parse_mode: "HTML", reply_markup: keyboard
    });
  } else {
    await sendText(env, chatId, text, { reply_markup: keyboard });
  }
}

async function beginBirthday(env, chat, userId, config) {
  if (!(await isGroupOperator(env, config, userId))) {
    await sendText(env, chat.id, "⛔ ثبت و مدیریت تولدها فقط برای ادمین‌های گروه فعال است.");
    return;
  }
  await saveBirthdayState(env, chat.id, userId, { step: "name" });
  await sendText(env, chat.id, "🎂 نام فرد را بفرست.\nبرای انصراف بنویس: لغو");
}

async function beginEvent(env, chat, userId, config) {
  if (!(await isGroupOperator(env, config, userId))) {
    await sendText(env, chat.id, "⛔ ثبت و مدیریت مناسبت‌ها فقط برای ادمین‌های گروه فعال است.");
    return;
  }
  await saveEventState(env, chat.id, userId, { step: "title" });
  await sendText(env, chat.id, "📅 عنوان مناسبت را بفرست.\nبرای انصراف بنویس: لغو");
}

async function handleGroupFeatureText(env, message, workflowState = undefined) {
  const chat = message.chat;
  if (!chat || !["group", "supergroup"].includes(chat.type) || !message.from) return false;
  const userId = message.from.id;
  const value = String(message.text || "").trim();
  const cancel = value === "لغو" || value.toLowerCase() === "cancel";

  const activeWorkflow = workflowState === undefined ? await getWorkflowState(env, chat.id, userId) : workflowState;
  const birthdayState = activeWorkflow?.type === "birthday" ? activeWorkflow.state : null;
  if (birthdayState) {
    if (cancel) {
      await clearBirthdayState(env, chat.id, userId);
      await sendText(env, chat.id, "ثبت تولد لغو شد.");
      return true;
    }
    if (birthdayState.step === "name") {
      if (!value || value.length > 80) {
        await sendText(env, chat.id, "نام باید بین ۱ تا ۸۰ نویسه باشد. دوباره بفرست.");
        return true;
      }
      const now = jalaliParts(new Date(), TEHRAN_TZ);
      birthdayState.name = value;
      birthdayState.step = "date";
      birthdayState.year = now.year;
      await saveBirthdayState(env, chat.id, userId, birthdayState);
      await sendText(env, chat.id,        "🎂 <b>تاریخ تولد را بفرست</b>\n\n" +
        "می‌توانی مستقیم تایپ کنی؛ مثلاً: <code>۱۱ خرداد</code> یا <code>11/3</code>\n" +
        "سال لازم نیست. اگر هم واردش کنی، برای یادآوری فقط روز و ماه ذخیره می‌شود.\n\nبرای انصراف بنویس: لغو");
      return true;
    }
    if (birthdayState.step === "date") {
      const parsed = parseBirthdayDate(value, birthdayState.year || jalaliParts(new Date(), TEHRAN_TZ).year);
      if (!parsed) {
        await sendText(env, chat.id, "❌ تاریخ را درست متوجه نشدم. نمونه: <code>۱۱ خرداد</code> یا <code>11/3</code>\nسال اختیاری است.");
        return true;
      }
      if (!(await isGroupOperator(env, await getGroupConfig(env, chat), userId))) {
        await clearBirthdayState(env, chat.id, userId);
        await sendText(env, chat.id, "⛔ فقط مدیر گروه می‌تواند تولد ثبت کند.");
        return true;
      }
      const birthdays = await getBirthdays(env, chat.id);
      const duplicate = birthdays.some((item) => item.month === parsed.month && item.day === parsed.day && item.name.trim().toLocaleLowerCase("fa") === birthdayState.name.trim().toLocaleLowerCase("fa"));
      if (duplicate) {
        await clearBirthdayState(env, chat.id, userId);
        await sendText(env, chat.id, "این تولد قبلاً ثبت شده است.");
        return true;
      }
      birthdays.push({ id: makeReminderId(), name: birthdayState.name, month: parsed.month, day: parsed.day, createdBy: userId, createdAt: new Date().toISOString(), lastNotifiedYear: null });
      await saveBirthdays(env, chat.id, birthdays);
      await clearBirthdayState(env, chat.id, userId);
      await sendText(env, chat.id, `✅ <b>تولد ثبت شد</b>\n${escapeHtml(birthdayState.name)} — ${String(parsed.day).padStart(2, "0")} ${JALALI_MONTHS[parsed.month - 1]}\nیادآوری سالانه در روز تولد، از ساعت ۰۹:۰۰ تهران ارسال می‌شود.`);
      return true;
    }
  }

  const eventState = activeWorkflow?.type === "event" ? activeWorkflow.state : null;
  if (eventState) {
    if (cancel) {
      await clearEventState(env, chat.id, userId);
      await sendText(env, chat.id, "ثبت مناسبت لغو شد.");
      return true;
    }
    if (eventState.step === "title") {
      if (!value || value.length > 100) {
        await sendText(env, chat.id, "عنوان باید بین ۱ تا ۱۰۰ نویسه باشد. دوباره بفرست.");
        return true;
      }
      const now = jalaliParts(new Date(), TEHRAN_TZ);
      eventState.title = value;
      eventState.step = "date";
      eventState.year = now.year;
      eventState.month = now.month;
      await saveEventState(env, chat.id, userId, eventState);
      await showFeatureCalendar(env, chat.id, eventState, "ev");
      return true;
    }
  }

  return false;
}

async function showBirthdaysList(env, query, chatId, answerText = "") {
  const items = (await getBirthdays(env, chatId)).slice().sort((a, b) => a.month - b.month || a.day - b.day || a.name.localeCompare(b.name, "fa"));
  if (!items.length) {
    await answerCallback(env, query, answerText);
    await editCallbackMessage(env, query, "🎂 هنوز تولدی برای این گروه ثبت نشده است.", {
      inline_keyboard: [[{ text: "➕ ثبت تولد", callback_data: "bm:bd_add" }], [{ text: "⬅️ بازگشت", callback_data: "bm:birthdays" }]]
    });
    return;
  }
  const lines = items.slice(0, 20).map((item, index) => `${index + 1}. <b>${escapeHtml(item.name)}</b> — ${String(item.month).padStart(2, "0")}/${String(item.day).padStart(2, "0")}`);
  const buttons = items.slice(0, 20).map((item) => [{ text: `🗑 ${item.name.slice(0, 28)}`, callback_data: `bm:bd_del:${item.id}` }]);
  buttons.push([{ text: "➕ ثبت تولد", callback_data: "bm:bd_add" }], [{ text: "⬅️ بازگشت", callback_data: "bm:birthdays" }]);
  await answerCallback(env, query, answerText);
  await editCallbackMessage(env, query, `🎂 <b>تولدهای ثبت‌شده</b>\n\n${lines.join("\n")}${items.length > 20 ? `\n\n۲۰ مورد از ${items.length} مورد نمایش داده شد.` : ""}`, { inline_keyboard: buttons });
}

async function showEventsList(env, query, chatId, answerText = "") {
  const items = (await getEvents(env, chatId)).filter((item) => item.active !== false).slice().sort((a, b) => a.month - b.month || a.day - b.day || a.title.localeCompare(b.title, "fa"));
  if (!items.length) {
    await answerCallback(env, query, answerText);
    await editCallbackMessage(env, query, "📅 هنوز مناسبتی برای این گروه ثبت نشده است.", {
      inline_keyboard: [[{ text: "➕ ثبت مناسبت", callback_data: "bm:ev_add" }], [{ text: "⬅️ بازگشت", callback_data: "bm:events" }]]
    });
    return;
  }
  const lines = items.slice(0, 20).map((item, index) => {
    const date = jalaliDateLabel(item.year || "هرسال", item.month, item.day);
    const repeat = item.recurrence === "yearly" ? "تکرار سالانه" : "فقط همین سال";
    return `${index + 1}. <b>${escapeHtml(item.title)}</b> — ${date}\n   ${repeat}`;
  });
  const buttons = items.slice(0, 20).map((item) => [{ text: `🗑 ${item.title.slice(0, 28)}`, callback_data: `bm:ev_del:${item.id}` }]);
  buttons.push([{ text: "➕ ثبت مناسبت", callback_data: "bm:ev_add" }], [{ text: "⬅️ بازگشت", callback_data: "bm:events" }]);
  await answerCallback(env, query, answerText);
  await editCallbackMessage(env, query, `📅 <b>مناسبت‌های ثبت‌شده</b>\nیادآوری در روز مناسبت، از ساعت ۰۹:۰۰ به وقت تهران انجام می‌شود.\n\n${lines.join("\n\n")}${items.length > 20 ? `\n\n۲۰ مورد از ${items.length} مورد نمایش داده شد.` : ""}`, { inline_keyboard: buttons });
}

async function handleBirthdayEventCallback(env, query, action, config) {
  const chat = query.message.chat;
  const userId = query.from.id;

  if (action === "birthdays") {
    await answerCallback(env, query);
    await editCallbackMessage(env, query, "🎂 <b>تولدها</b>\nثبت و حذف تولدها مخصوص ادمین‌هاست. اعلان تولد در روز مربوط، از ساعت ۰۹:۰۰ به وقت تهران ارسال می‌شود.", {
      inline_keyboard: [[{ text: "➕ ثبت تولد", callback_data: "bm:bd_add" }], [{ text: "📋 فهرست تولدها", callback_data: "bm:bd_list" }], [{ text: "⬅️ بازگشت", callback_data: "bm:menu" }]]
    });
    return true;
  }
  if (action === "events") {
    await answerCallback(env, query);
    await editCallbackMessage(env, query, "📅 <b>مناسبت‌های گروه</b>\nثبت و حذف مناسبت‌ها مخصوص ادمین‌هاست. امکان ثبت یک‌باره یا تکرار سالانه وجود دارد.", {
      inline_keyboard: [[{ text: "➕ ثبت مناسبت", callback_data: "bm:ev_add" }], [{ text: "📋 فهرست مناسبت‌ها", callback_data: "bm:ev_list" }], [{ text: "⬅️ بازگشت", callback_data: "bm:menu" }]]
    });
    return true;
  }
  if (action === "bd_add") {
    await answerCallback(env, query);
    await beginBirthday(env, chat, userId, config);
    return true;
  }
  if (action === "ev_add") {
    await answerCallback(env, query);
    await beginEvent(env, chat, userId, config);
    return true;
  }
  if (action === "bd_list") { await showBirthdaysList(env, query, chat.id); return true; }
  if (action === "ev_list") { await showEventsList(env, query, chat.id); return true; }

  if (action === "bd_noop" || action === "ev_noop") {
    await answerCallback(env, query);
    return true;
  }

  if (action.startsWith("bd_month:") || action.startsWith("ev_month:")) {
    const prefix = action.startsWith("bd_month:") ? "bd" : "ev";
    const state = prefix === "bd" ? await getBirthdayState(env, chat.id, userId) : await getEventState(env, chat.id, userId);
    if (!state || state.step !== "date") { await answerCallback(env, query, "این تقویم دیگر فعال نیست؛ دوباره شروع کن."); return true; }
    const [, yearText, monthText, nextYearText] = action.split(":");
    state.year = Number(nextYearText);
    state.month = Number(monthText);
    if (prefix === "bd") await saveBirthdayState(env, chat.id, userId, state); else await saveEventState(env, chat.id, userId, state);
    await answerCallback(env, query);
    await showFeatureCalendar(env, chat.id, state, prefix, query.message.message_id);
    return true;
  }

  if (action.startsWith("bd_day:") || action.startsWith("ev_day:")) {
    const prefix = action.startsWith("bd_day:") ? "bd" : "ev";
    const state = prefix === "bd" ? await getBirthdayState(env, chat.id, userId) : await getEventState(env, chat.id, userId);
    if (!state || state.step !== "date") { await answerCallback(env, query, "این تقویم دیگر فعال نیست؛ دوباره شروع کن."); return true; }
    const [, yearText, monthText, dayText] = action.split(":");
    state.year = Number(yearText); state.month = Number(monthText); state.day = Number(dayText);
    try { jalaliToGregorian(state.year, state.month, state.day); }
    catch { await answerCallback(env, query, "تاریخ نامعتبر است."); return true; }
    await answerCallback(env, query);
    if (prefix === "bd") {
      if (!(await isGroupOperator(env, config, userId))) { await answerCallback(env, query, "فقط ادمین گروه می‌تواند تولد ثبت کند."); return true; }
      const birthdays = await getBirthdays(env, chat.id);
      const duplicate = birthdays.some((item) => item.month === state.month && item.day === state.day && item.name.trim().toLocaleLowerCase("fa") === state.name.trim().toLocaleLowerCase("fa"));
      if (duplicate) {
        await clearBirthdayState(env, chat.id, userId);
        await editCallbackMessage(env, query, "این تولد قبلاً ثبت شده است.", { inline_keyboard: [[{ text: "📋 فهرست تولدها", callback_data: "bm:bd_list" }], [{ text: "⬅️ بازگشت", callback_data: "bm:birthdays" }]] });
        return true;
      }
      const item = { id: makeReminderId(), name: state.name, month: state.month, day: state.day, createdBy: userId, createdAt: new Date().toISOString(), lastNotifiedYear: null };
      birthdays.push(item);
      await saveBirthdays(env, chat.id, birthdays);
      await clearBirthdayState(env, chat.id, userId);
      await editCallbackMessage(env, query, `✅ <b>تولد ثبت شد</b>\n${escapeHtml(item.name)} — ${String(item.month).padStart(2, "0")}/${String(item.day).padStart(2, "0")}\nیادآوری سالانه در روز تولد، از ساعت ۰۹:۰۰ تهران ارسال می‌شود.`, { inline_keyboard: [[{ text: "📋 فهرست تولدها", callback_data: "bm:bd_list" }], [{ text: "⬅️ بازگشت", callback_data: "bm:birthdays" }]] });
      return true;
    }
    state.step = "recurrence";
    await saveEventState(env, chat.id, userId, state);
    await editCallbackMessage(env, query, `📅 تاریخ انتخاب‌شده: <b>${jalaliDateLabel(state.year, state.month, state.day)}</b>\nاین مناسبت فقط برای همین سال باشد یا هر سال تکرار شود؟`, { inline_keyboard: [[{ text: "فقط همین سال", callback_data: "bm:ev_once" }, { text: "هر سال تکرار شود", callback_data: "bm:ev_yearly" }], [{ text: "✖️ انصراف", callback_data: "bm:ev_abort" }]] });
    return true;
  }

  if (action === "ev_once" || action === "ev_yearly") {
    if (!(await isGroupOperator(env, config, userId))) { await answerCallback(env, query, "فقط ادمین گروه می‌تواند مناسبت ثبت کند."); return true; }
    const state = await getEventState(env, chat.id, userId);
    if (!state || state.step !== "recurrence") { await answerCallback(env, query, "فرآیند ثبت منقضی شده؛ دوباره شروع کن."); return true; }
    if (action === "ev_once") {
      const now = jalaliParts(new Date(), TEHRAN_TZ);
      if (state.year < now.year || (state.year === now.year && (state.month < now.month || (state.month === now.month && state.day < now.day)))) {
        await answerCallback(env, query, "تاریخ مناسبت گذشته است؛ دوباره تاریخ آینده‌ای انتخاب کن.");
        await clearEventState(env, chat.id, userId);
        return true;
      }
    }
    const events = await getEvents(env, chat.id);
    const item = { id: makeReminderId(), title: state.title, year: action === "ev_once" ? state.year : null, month: state.month, day: state.day, recurrence: action === "ev_once" ? "once" : "yearly", active: true, lastNotifiedKey: null, createdBy: userId, createdAt: new Date().toISOString() };
    events.push(item);
    await saveEvents(env, chat.id, events);
    await clearEventState(env, chat.id, userId);
    await answerCallback(env, query, "مناسبت ثبت شد.");
    const repeat = item.recurrence === "yearly" ? "هر سال" : "فقط در سال انتخاب‌شده";
    await editCallbackMessage(env, query, `✅ <b>مناسبت ثبت شد</b>\n${escapeHtml(item.title)}\n${jalaliDateLabel(item.year || "هرسال", item.month, item.day)}\nتکرار: ${repeat}\nیادآوری از ساعت ۰۹:۰۰ تهران ارسال می‌شود.`, { inline_keyboard: [[{ text: "📋 فهرست مناسبت‌ها", callback_data: "bm:ev_list" }], [{ text: "⬅️ بازگشت", callback_data: "bm:events" }]] });
    return true;
  }

  if (action === "bd_abort" || action === "ev_abort") {
    if (action === "bd_abort") await clearBirthdayState(env, chat.id, userId); else await clearEventState(env, chat.id, userId);
    await answerCallback(env, query, "لغو شد.");
    await editCallbackMessage(env, query, "فرآیند لغو شد.", { inline_keyboard: [[{ text: "⬅️ بازگشت", callback_data: action === "bd_abort" ? "bm:birthdays" : "bm:events" }]] });
    return true;
  }

  if (action.startsWith("bd_del:") || action.startsWith("ev_del:")) {
    if (!(await isGroupOperator(env, config, userId))) { await answerCallback(env, query, "فقط ادمین گروه می‌تواند موردی را حذف کند."); return true; }
    const isBirthday = action.startsWith("bd_del:");
    const id = action.slice(isBirthday ? 7 : 7);
    if (isBirthday) {
      const items = await getBirthdays(env, chat.id);
      const next = items.filter((item) => item.id !== id);
      if (next.length === items.length) { await answerCallback(env, query, "این مورد پیدا نشد."); return true; }
      await saveBirthdays(env, chat.id, next);
      await showBirthdaysList(env, query, chat.id, "تولد حذف شد.");
    } else {
      const items = await getEvents(env, chat.id);
      const next = items.filter((item) => item.id !== id);
      if (next.length === items.length) { await answerCallback(env, query, "این مورد پیدا نشد."); return true; }
      await saveEvents(env, chat.id, next);
      await showEventsList(env, query, chat.id, "مناسبت حذف شد.");
    }
    return true;
  }
  return false;
}

async function sendDueBirthdaysAndEvents(env, configs, now) {
  const local = jalaliParts(now, TEHRAN_TZ);
  const clock = tehranParts(now);
  if (clock.hour < GROUP_NOTICE_HOUR) return; // once-per-day KV marker prevents repeat checks after the first pass

  const dateKey = `${local.year}-${String(local.month).padStart(2, "0")}-${String(local.day).padStart(2, "0")}`;
  const label = jalaliDateLabel(local.year, local.month, local.day);
  for (const config of configs) {
    if (!config.chatId) continue;
    const checkKey = `${GROUP_NOTICE_CHECK_PREFIX}${config.chatId}:${dateKey}`;
    try {
      if (await env.DB.get(checkKey)) continue;
      const [birthdays, events] = await Promise.all([
        getBirthdays(env, config.chatId),
        getEvents(env, config.chatId)
      ]);

      const dueBirthdays = birthdays.filter((item) =>
        item.month === local.month && item.day === local.day && item.lastNotifiedYear !== local.year
      );
      if (dueBirthdays.length) {
        const names = dueBirthdays.map((item) => `🎂 ${escapeHtml(item.name)}`).join("\n");
        await sendText(env, config.chatId, `<b>امروز تولد داریم! 🎉</b>\n\n${names}\n\nبرای همه‌شان روزی شاد آرزو می‌کنیم.`);
        for (const item of dueBirthdays) item.lastNotifiedYear = local.year;
        await saveBirthdays(env, config.chatId, birthdays);
      }

      const dueEvents = events.filter((item) => {
        if (item.active === false || item.month !== local.month || item.day !== local.day || item.lastNotifiedKey === label) return false;
        return item.recurrence !== "once" || item.year === local.year;
      });
      if (dueEvents.length) {
        const lines = dueEvents.map((item) => `📌 ${escapeHtml(item.title)}`).join("\n");
        await sendText(env, config.chatId, `<b>مناسبت‌های امروز 📅</b>\n\n${lines}`);
        for (const item of dueEvents) {
          item.lastNotifiedKey = label;
          if (item.recurrence === "once") item.active = false;
        }
        await saveEvents(env, config.chatId, events);
      }

      await env.DB.put(checkKey, "1", { expirationTtl: 172800 });
    } catch (error) {
      console.error("Birthday/event daily check failed", config.chatId, error);
    }
  }
}


// -------------------------
// Known group members (legacy KV key retained for existing nickname/manager data)
// -------------------------

const KNOWN_MEMBERS_PREFIX = "stats-members:";

function knownMembersKey(chatId) {
  return `${KNOWN_MEMBERS_PREFIX}${chatId}`;
}

const KNOWN_MEMBERS_RUNTIME_CACHE = new Map();
const KNOWN_MEMBERS_RUNTIME_CACHE_TTL_MS = 60000;
async function getKnownMembers(env, chatId) {
  const key = String(chatId);
  const cached = KNOWN_MEMBERS_RUNTIME_CACHE.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.members;
  const saved = await env.DB.get(knownMembersKey(chatId), "json");
  const members = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  KNOWN_MEMBERS_RUNTIME_CACHE.set(key, { members, expiresAt: Date.now() + KNOWN_MEMBERS_RUNTIME_CACHE_TTL_MS });
  if (KNOWN_MEMBERS_RUNTIME_CACHE.size > 500) KNOWN_MEMBERS_RUNTIME_CACHE.delete(KNOWN_MEMBERS_RUNTIME_CACHE.keys().next().value);
  return members;
}
async function saveKnownMembers(env, chatId, members) {
  await env.DB.put(knownMembersKey(chatId), JSON.stringify(members));
  KNOWN_MEMBERS_RUNTIME_CACHE.set(String(chatId), { members, expiresAt: Date.now() + KNOWN_MEMBERS_RUNTIME_CACHE_TTL_MS });
}


// -------------------------
// Per-member group memory (Stage 18)
// -------------------------
const MEMBER_MEMORY_PREFIX = "member-memory:";
function memberMemoryKey(chatId, userId) {
  return `${MEMBER_MEMORY_PREFIX}${chatId}:${userId}`;
}

const MEMBER_MEMORY_RUNTIME_CACHE = new Map();
const MEMBER_MEMORY_RUNTIME_CACHE_TTL_MS = 60000;
async function getMemberMemory(env, chatId, userId) {
  if (!userId) return { nickname: "", notes: [] };
  const key = memberMemoryKey(chatId, userId);
  const cached = MEMBER_MEMORY_RUNTIME_CACHE.get(key);
  if (cached && cached.expiresAt > Date.now()) return { nickname: cached.value.nickname, notes: [...cached.value.notes] };
  const saved = await env.DB.get(key, "json");
  const value = {
    nickname: String(saved?.nickname || "").slice(0, 80),
    notes: Array.isArray(saved?.notes) ? saved.notes.map(String).slice(-12) : []
  };
  MEMBER_MEMORY_RUNTIME_CACHE.set(key, { value, expiresAt: Date.now() + MEMBER_MEMORY_RUNTIME_CACHE_TTL_MS });
  if (MEMBER_MEMORY_RUNTIME_CACHE.size > 2000) MEMBER_MEMORY_RUNTIME_CACHE.delete(MEMBER_MEMORY_RUNTIME_CACHE.keys().next().value);
  return { nickname: value.nickname, notes: [...value.notes] };
}

async function saveMemberMemory(env, chatId, userId, memory) {
  const value = {
    nickname: String(memory.nickname || "").slice(0, 80),
    notes: (Array.isArray(memory.notes) ? memory.notes : []).slice(-12).map((note) => String(note).slice(0, 300))
  };
  await env.DB.put(memberMemoryKey(chatId, userId), JSON.stringify({ ...value, updatedAt: new Date().toISOString() }));
  MEMBER_MEMORY_RUNTIME_CACHE.set(memberMemoryKey(chatId, userId), { value, expiresAt: Date.now() + MEMBER_MEMORY_RUNTIME_CACHE_TTL_MS });
}

async function findKnownMemberByUsername(env, chatId, username) {
  const wanted = String(username || "").replace(/^@/, "").toLowerCase();
  if (!wanted) return null;
  const members = (await getKnownMembers(env, chatId)) || {};
  for (const member of Object.values(members)) {
    if (String(member.username || "").toLowerCase() === wanted) return member;
  }
  return null;
}

function nicknameModeKeyboard(config) {
  const mode = config.nicknamePermissionMode === "all" ? "all" : "admins";
  return {
    inline_keyboard: [
      [{ text: `${mode === "admins" ? "✅ " : ""}فقط مدیران گروه`, callback_data: "bm:nickname_mode_set:admins" }],
      [{ text: `${mode === "all" ? "✅ " : ""}همه اعضای گروه`, callback_data: "bm:nickname_mode_set:all" }],
      [{ text: "⬅️ بازگشت به تنظیمات", callback_data: "bm:settings" }]
    ]
  };
}

async function canSetNickname(env, config, userId) {
  if (isBotOwner(userId, env)) return true;
  if (config.nicknamePermissionMode === "all") return true;
  return isAdmin(env, config.chatId, userId);
}

async function resolveNicknameTarget(env, chatId, message) {
  // Nicknames can only be assigned to the author of the replied-to message.
  const user = message.reply_to_message?.from;
  if (!user?.id || user.is_bot) return null;

  const members = (await getKnownMembers(env, chatId)) || {};
  const userId = String(user.id);
  const existing = members[userId] || {};
  const firstName = String(user.first_name || existing.firstName || "عضو").slice(0, 80);
  const lastName = String(user.last_name || existing.lastName || "").slice(0, 80);
  const resolved = {
    ...existing,
    userId,
    firstName,
    lastName,
    displayName: `${firstName}${lastName ? ` ${lastName}` : ""}`,
    username: String(user.username || existing.username || "").replace(/^@/, "").slice(0, 64),
    firstSeenAt: existing.firstSeenAt || new Date().toISOString()
  };
  delete resolved.totalMessages;
  delete resolved.lastActiveAt;
  members[userId] = resolved;
  await saveKnownMembers(env, chatId, members);
  return resolved;
}

async function handleNicknameCommand(env, config, message, args) {
  if (!(await canSetNickname(env, config, message.from?.id))) {
    await sendText(env, message.chat.id,
      config.nicknamePermissionMode === "all"
        ? "⛔ امکان ثبت لقب برای شما فعال نیست."
        : "⛔ در حال حاضر فقط مالک بات و مدیران گروه می‌توانند لقب ثبت کنند.");
    return true;
  }
  const replyUser = message.reply_to_message?.from;
  const nickname = String(args || "").trim().slice(0, 80);
  if (!replyUser || replyUser.is_bot || !nickname) {    await sendText(env, message.chat.id,
      "برای ثبت لقب، روی پیام خود عضو Reply کن و بنویس: <code>/nickname لقب</code>.");
    return true;
  }
  if (!nickname || nickname.length > 80) {
    await sendText(env, message.chat.id, "لقب باید بین ۱ تا ۸۰ نویسه باشد.");
    return true;
  }
  const target = await resolveNicknameTarget(env, message.chat.id, message);
  if (!target) {
    await sendText(env, message.chat.id, "نتوانستم نویسندهٔ پیامِ انتخاب‌شده را برای ثبت لقب شناسایی کنم.");
    return true;
  }
  const memory = await getMemberMemory(env, message.chat.id, target.userId);
  memory.nickname = nickname;
  await saveMemberMemory(env, message.chat.id, target.userId, memory);
  await sendText(env, message.chat.id,
    `🏷️ لقب ثبت شد\n👤 نام تلگرام: <b>${escapeTelegramHtml(target.displayName || target.firstName || target.userId)}</b>${target.username ? ` (@${escapeTelegramHtml(target.username)})` : ""}\n🏷️ لقب: <b>${escapeTelegramHtml(nickname)}</b>\nاین لقب به همین عضو و همین شناسه تعلق دارد.`);
  return true;
}

async function handleOwnerMemberMemory(env, message) {
  if (!message?.chat || !["group", "supergroup"].includes(message.chat.type) || !isBotOwner(message.from?.id, env)) return false;
  const text = String(message.text || "").trim();
  if (!text) return false;

  // Owner replies to the bot and mentions a known member: save the message as a private group-memory note.
  const replied = message.reply_to_message;
  if (!replied?.from?.is_bot) return false;
  const mention = text.match(/@([A-Za-z0-9_]{3,})/);
  if (!mention) return false;
  const target = await findKnownMemberByUsername(env, message.chat.id, mention[1]);
  if (!target) {
    await sendText(env, message.chat.id, "این عضو را هنوز با آیدی تلگرامش نمی‌شناسم؛ باید حداقل یک پیام در گروه داده باشد تا بتوانم حافظه‌اش را به حسابش وصل کنم.");
    return true;
  }

  const memory = await getMemberMemory(env, message.chat.id, target.userId);
  const note = text.replace(/@([A-Za-z0-9_]{3,})/g, (whole) => whole).trim();
  memory.notes = [...memory.notes, note].slice(-12);
  await saveMemberMemory(env, message.chat.id, target.userId, memory);
  await sendText(env, message.chat.id, `🧠 به حافظه‌ام اضافه شد؛ از این به بعد درباره <b>${escapeTelegramHtml(target.displayName || target.firstName || mention[1])}</b> اینو یادم می‌مونه. البته قول نمی‌دم هر وقت فرصت شد ازش استفاده نکنم 😏`);
  return true;
}

async function buildMemberMemoryContext(env, message, { nicknameOnly = false } = {}) {
  const chatId = message?.chat?.id;
  if (!chatId) return "";

  // Economy mode still resolves permanent nicknames for the current speaker and
  // replied-to human. It skips free-form notes and username-wide member lookups.
  const rawMembers = nicknameOnly ? {} : await getKnownMembers(env, chatId);
  const members = rawMembers && typeof rawMembers === "object" && !Array.isArray(rawMembers) ? rawMembers : {};
  const targets = new Map();
  const addTelegramUser = (user) => {
    if (!user?.id || user.is_bot) return;
    const id = String(user.id);
    const existing = members[id] || {};
    const firstName = String(user.first_name || existing.firstName || "عضو").slice(0, 80);
    const lastName = String(user.last_name || existing.lastName || "").slice(0, 80);
    targets.set(id, {
      ...existing,
      userId: id,
      firstName,
      lastName,
      displayName: [firstName, lastName].filter(Boolean).join(" "),
      username: String(user.username || existing.username || "").replace(/^@/, "")
    });
  };

  if (nicknameOnly) {
    // Only the most relevant human identity is resolved in economy mode:
    // the replied-to author, or otherwise the current speaker.
    const repliedUser = message.reply_to_message?.from;
    addTelegramUser(repliedUser && !repliedUser.is_bot ? repliedUser : message.from);
  } else {
    addTelegramUser(message.from);
    const text = getTelegramMessageText(message);
    for (const match of text.matchAll(/@([A-Za-z0-9_]{3,})/g)) {
      const found = await findKnownMemberByUsername(env, chatId, match[1]);
      if (found) targets.set(String(found.userId), found);
    }
    addTelegramUser(message.reply_to_message?.from);
  }

  const lines = [];
  for (const [userId, member] of [...targets.entries()].slice(0, 4)) {
    const memory = await getMemberMemory(env, chatId, userId);
    if (nicknameOnly) {
      if (!memory.nickname) continue;
      const canonicalName = member.displayName || member.firstName || "عضو";
      const username = member.username ? ` (@${member.username})` : "";
      lines.push(`شناسهٔ همین عضو: نام تلگرامی «${canonicalName}»${username}؛ لقب دائمی ثبت‌شده «${memory.nickname}». نام تلگرام و لقب، هر دو متعلق به همین یک نفرند.`);
      continue;
    }
    if (!memory.nickname && !memory.notes.length) continue;
    const canonicalName = member.displayName || member.firstName || "عضو";
    const username = member.username ? ` (@${member.username})` : "";
    lines.push(`شناسهٔ همین عضو: نام تلگرامی «${canonicalName}»${username}${memory.nickname ? `؛ لقب دائمی ثبت‌شده «${memory.nickname}»` : ""}. ${memory.notes.length ? `نکته‌های ثبت‌شده: ${memory.notes.join(" | ")}` : ""} نام تلگرام و لقب به یک نفر تعلق دارند.`);
  }
  if (!lines.length) return "";
  return nicknameOnly
    ? `تطبیق لقب دائمی اعضای همین نوبت (فقط نام مستعارِ شناسهٔ واقعی فرد است؛ لقب را با شخص دیگری اشتباه نگیر):\n${lines.join("\n")}`
    : `حافظه و تطبیق هویت اعضای حاضر/نام‌برده‌شده (نام تلگرام، یوزرنیم و لقب به یک شناسه تعلق دارند):\n${lines.join("\n")}`;
}

function isRegisterableMemberMessage(message) {
  if (!message || !message.from || message.from.is_bot || !message.chat) return false;
  if (!["group", "supergroup"].includes(message.chat.type)) return false;

  // Register ordinary human messages and media, but never count or store their content.
  return Boolean(
    message.text || message.caption || message.photo || message.video ||
    message.animation || message.audio || message.voice || message.document ||
    message.sticker || message.video_note || message.contact || message.location ||
    message.venue || message.poll || message.dice || message.game || message.invoice
  );
}

async function registerKnownMember(env, message) {
  if (!isRegisterableMemberMessage(message)) return false;

  const chatId = message.chat.id;
  const cachedConfig = GROUP_CONFIG_RUNTIME_CACHE.get(String(chatId));
  if (cachedConfig && cachedConfig.expiresAt > Date.now()) {
    if (cachedConfig.config.kvMode === "economy") return false;
  } else if (!(await env.DB.get(groupKey(chatId)))) {
    return false;
  }

  const userId = String(message.from.id);
  const membersKey = knownMembersKey(chatId);
  const storedMembers = await getKnownMembers(env, chatId);
  const members = storedMembers && typeof storedMembers === "object" && !Array.isArray(storedMembers)
    ? storedMembers
    : {};
  const existing = members[userId] && typeof members[userId] === "object"
    ? members[userId]
    : null;

  const firstName = String(message.from.first_name || existing?.firstName || "عضو").slice(0, 80);
  const lastName = String(message.from.last_name || existing?.lastName || "").slice(0, 80);
  const displayName = `${firstName}${lastName ? ` ${lastName}` : ""}`;
  const username = String(message.from.username || existing?.username || "").replace(/^@/, "").slice(0, 64);

  const member = {
    ...(existing || {}),
    userId,
    firstSeenAt: existing?.firstSeenAt || new Date().toISOString(),
    firstName,
    lastName,
    displayName,
    username
  };

  // Remove legacy activity counters from this member record as it is encountered.
  delete member.totalMessages;
  delete member.lastActiveAt;

  const changed = !existing ||
    existing.firstName !== firstName ||
    existing.lastName !== lastName ||
    existing.displayName !== displayName ||
    existing.username !== username ||
    !existing.firstSeenAt ||
    Object.prototype.hasOwnProperty.call(existing, "totalMessages") ||
    Object.prototype.hasOwnProperty.call(existing, "lastActiveAt");

  // KV is written only for a new member, changed identity, or one-time legacy cleanup.
  if (changed) {
    members[userId] = member;
    await saveKnownMembers(env, chatId, members);
  }

  return true;
}

// -------------------------
// Help
// -------------------------

function helpMessage() {
  return [
    "<b>💀 راهنمای کامل بی‌معرفتی</b>",
    "",
    "<b>دستورهای عمومی</b>",
    "/start یا /help - نمایش راهنما و منوی اصلی",
    "/menu - نمایش منوی شیشه‌ای گروه",
    "/bind - اتصال گروه به بات (ادمین گروه)",
    "/status - مشاهده وضعیت شمارنده",
    "/test - آزمایش ارسال پیام شمارنده",
    "",
    "<b>دستورهای مدیریت شمارنده (فقط مالک بات)</b>",
    "/setstart YYYY-MM-DD HH:MM - تنظیم تاریخ و ساعت شروع شمارنده (UTC)",
    "/settime HH:MM - تنظیم ساعت ارسال روزانه (UTC)",
    "/setmessage متن - تغییر متن پیام روزانه",
    "/pause - توقف شمارنده",
    "/resume - ادامه شمارنده",
    "/reset - شروع دوباره شمارش از امروز",
    "",
    "<b>دستورهای هوش مصنوعی و حافظه اعضا</b>",
    "/aitest - تست مستقل اتصال OpenRouter و ManageIt (مدیر گروه/مدیر بات)",
    "/nickname لقب - روی پیام عضو Reply کن و لقبش را ثبت کن",
    "اجازه ثبت لقب از تنظیمات تعیین می‌شود: فقط مدیران گروه یا همه اعضا؛ مستقل از مدیران اختصاصی بات.",
    "/forgetmember @username - پاک‌کردن لقب و تمام یادداشت‌های ذخیره‌شدهٔ عضو (فقط مالک بات)",
    "برای افزودن یک یادداشت درباره عضو: به یکی از پیام‌های خود بات Reply کن و در متن پاسخ، @username عضو و توضیحت را بنویس. این قابلیت فقط برای مالک بات است.",
    "",
    "<b>قابلیت‌های منوی شیشه‌ای</b>",
    "یادآوری‌ها: ساخت، مشاهده و مدیریت یادآوری‌ها با تقویم شمسی و ساعت تهران.",
    "تولدها و مناسبت‌ها: ثبت و مدیریت توسط ادمین‌ها؛ اعلان ساعت ۰۹:۰۰ تهران.",
    "داشبورد: مشاهده وضعیت شمارنده، تعامل هوشمند، مشارکت خودجوش و اطلاعات گروه.",
    "رفتار و تعامل: پاسخ مستقیم با منشن یا Reply به بات؛ مشارکت خودجوش نیز از تنظیمات قابل کنترل است.",
    "مدیریت لقب اعضا: مالک بات فهرست لقب‌ها را می‌بیند و حذف می‌کند؛ ثبت لقب طبق حالت دسترسی انتخاب‌شده از تنظیمات انجام می‌شود.",
    "",
    "<i>زمان‌های دستورهای شمارنده بر اساس UTC هستند؛ یادآوری‌ها و اعلان تولد/مناسبت بر اساس ساعت تهران اجرا می‌شوند.</i>"
  ].join("\n");
}

// -------------------------
// Group validation
// -------------------------

async function requireBoundGroup(env, message) {
  const chat = message.chat;
  if (!chat || !["group", "supergroup"].includes(chat.type)) return null;
  const id = String(chat.id);
  const cached = GROUP_CONFIG_RUNTIME_CACHE.get(id);
  if (cached && cached.expiresAt > Date.now()) return { ...cached.config };
  const saved = await env.DB.get(groupKey(chat.id), "json");
  if (!saved) { GROUP_CONFIG_RUNTIME_CACHE.delete(id); return null; }
  const config = normalizeAiProviderConfig({ ...DEFAULT_GROUP_CONFIG, ...saved, chatId: chat.id,
    botManagerIds: Array.isArray(saved.botManagerIds) ? saved.botManagerIds.map(String) : [],
    nicknamePermissionMode: saved.nicknamePermissionMode === "all" ? "all" : "admins",
    autoParticipationEnabled: saved.autoParticipationSettingsVersion === 1 ? saved.autoParticipationEnabled === true : DEFAULT_GROUP_CONFIG.autoParticipationEnabled,
    autoParticipationSettingsVersion: 1 });
  GROUP_CONFIG_RUNTIME_CACHE.set(id, { config: { ...config }, expiresAt: Date.now() + GROUP_CONFIG_CACHE_TTL_MS });
  return config;
}

// -------------------------
// Message command handler
// -------------------------

async function handleMessage(env, message, updateId = null) {
  if (!message.from || message.from.is_bot) {
    return;
  }

  // Captions can call the bot, but do not interfere with text-entry workflows.
  if (!message.text && message.caption) {
    await handleInteractionMessage(env, message, updateId);
    return;
  }
  if (!message.text) return;

  const chat = message.chat;
  const text = message.text.trim();

  const match = text.match(
    /^\/([a-z0-9_]+)(?:@[a-z0-9_]+)?(?:\s+([\s\S]*))?$/i
  );

  if (!match) {
    if (await handleOwnerMemberMemory(env, message)) return;
    const workflowState = message.chat && ["group", "supergroup"].includes(message.chat.type)
      ? await getWorkflowState(env, message.chat.id, message.from.id)
      : null;
    if (await handleGroupFeatureText(env, message, workflowState)) return;
    if (await handleReminderText(env, message, workflowState)) return;
    await handleInteractionMessage(env, message, updateId);
    return;
  }

  const command = match[1].toLowerCase();
  const args = (match[2] || "").trim();

  if (command === "start" || command === "help") {
    await sendText(
      env,
      chat.id,
      helpMessage(),
      { reply_markup: mainMenuKeyboard() }
    );
    return;
  }

  // Main menu
  if (command === "menu") {
    if (!["group", "supergroup"].includes(chat.type)) {
      await sendText(
        env,
        chat.id,
        "منوی اصلی را داخل گروهی که بات به آن متصل شده اجرا کن."
      );
      return;
    }

    const bound = await env.DB.get(groupKey(chat.id));

    if (!bound) {
      await sendText(
        env,
        chat.id,
        "این گروه هنوز متصل نیست. ادمین گروه ابتدا /bind را اجرا کند."
      );
      return;
    }

    await sendText(
      env,
      chat.id,
      "<b>💀 بی‌معرفتی</b>\nبالاخره یکی پیدا شد که کارها رو مدیریت کنه!",
      { reply_markup: mainMenuKeyboard() }
    );

    return;
  }

  // Bind group
  if (command === "bind") {
    if (!["group", "supergroup"].includes(chat.type)) {
      await sendText(env, chat.id, "این دستور را داخل گروه اجرا کن.");
      return;
    }

    if (!(await isAdmin(env, chat.id, message.from.id))) {
      await sendText(
        env,
        chat.id,
        "⛔ فقط ادمین گروه می‌تواند بات را متصل کند."
      );
      return;
    }

    const config = await getGroupConfig(env, chat);

    config.chatId = chat.id;
    config.title = chat.title || config.title || null;

    await saveGroupConfig(env, config);

    await sendText(
      env,
      chat.id,
      "✅ این گروه با موفقیت به بی‌معرفتی متصل شد.\nاطلاعات این گروه از گروه‌های دیگر جدا نگهداری می‌شود.",
      { reply_markup: mainMenuKeyboard() }
    );

    return;
  }

  const config = await requireBoundGroup(env, message);

  if (!config) {
    await sendText(
      env,
      chat.id,
      "این گروه هنوز به بات متصل نشده. ادمین گروه دستور /bind را اجرا کند."
    );
    return;
  }

  if (command === "nickname") {
    await handleNicknameCommand(env, config, message, args);
    return;
  }

  if (!(await isGroupOperator(env, config, message.from.id))) {
    await sendText(
      env,
      chat.id,
      "⛔ این دستور فقط برای مدیران گروه یا مدیران اختصاصی بات فعال است."
    );
    return;
  }

  if (command === "forgetmember") {
    if (!isBotOwner(message.from.id, env)) {
      await sendText(env, chat.id, "⛔ فقط مالک بات می‌تواند حافظه اعضا را ویرایش کند.");
      return;
    }
    const forgetMatch = args.match(/^@([A-Za-z0-9_]{3,})$/);
    const target = forgetMatch ? await findKnownMemberByUsername(env, chat.id, forgetMatch[1]) : null;
    if (!target) {
      await sendText(env, chat.id, "فرمت: /forgetmember @username — عضو باید قبلاً در فهرست اعضای شناخته‌شده بات ثبت شده باشد.");
      return;
    }
    await env.DB.delete(memberMemoryKey(chat.id, target.userId));
    MEMBER_MEMORY_RUNTIME_CACHE.delete(memberMemoryKey(chat.id, target.userId));
    await sendText(env, chat.id, `🧽 حافظه اختصاصی ${escapeTelegramHtml(target.displayName || target.firstName || forgetMatch[1])} پاک شد.`);
    return;
  }

  const ownerOnlyCommands = ["setstart", "settime", "setmessage", "pause", "resume", "reset"];
  if (ownerOnlyCommands.includes(command) && !isBotOwner(message.from.id, env)) {
    await sendText(env, chat.id, "⛔ تغییر تنظیمات اصلی فقط در اختیار مالک بات است.");
    return;
  }

  // Provider diagnostics reveal service availability; keep them owner-only.
  if (command === "aitest") {
    if (!isBotOwner(message.from.id, env)) {
      await sendText(env, chat.id, "⛔ آزمایش سرویس‌های هوش مصنوعی فقط در اختیار مالک بات است.");
      return;
    }
    await runAiDiagnostics(env, chat.id, config);
    return;
  }

  // Set counter start date
  if (command === "setstart") {
    const parts = args.match(
      /^(\d{4})-(\d{2})-(\d{2})\s+([01]\d|2[0-3]):([0-5]\d)$/
    );

    if (!parts) {
      await sendText(
        env,
        chat.id,
        "فرمت فعلی شمارنده: /setstart 2026-12-18 00:00\nتاریخ و ساعت این دستور همچنان UTC است."
      );
      return;
    }

    const [, y, m, d, h, min] = parts;

    const date = new Date(
      Date.UTC(+y, +m - 1, +d, +h, +min)
    );

    if (
      date.getUTCFullYear() !== +y ||
      date.getUTCMonth() !== +m - 1 ||
      date.getUTCDate() !== +d
    ) {
      await sendText(env, chat.id, "❌ تاریخ واردشده معتبر نیست.");
      return;
    }

    config.startAt = date.toISOString();
    config.lastSentDate = null;

    await saveGroupConfig(env, config);

    await sendText(
      env,
      chat.id,
      `✅ تاریخ شروع شمارنده تنظیم شد:\n${date.toISOString().replace("T", " ").slice(0, 16)} UTC`
    );

    return;
  }

  // Set counter sending time
  if (command === "settime") {
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(args)) {
      await sendText(
        env,
        chat.id,
        "فرمت صحیح: /settime 00:00\nساعت شمارنده فعلی بر اساس UTC است."
      );
      return;
    }

    config.sendTime = args;

    await saveGroupConfig(env, config);

    await sendText(
      env,
      chat.id,
      `⏰ ساعت ارسال شمارنده روی ${args} UTC تنظیم شد.`
    );

    return;
  }

  // Set daily message
  if (command === "setmessage") {
    if (!args || args.length > 3500) {
      await sendText(
        env,
        chat.id,
        "متن پیام را بعد از دستور بنویس. حداکثر ۳۵۰۰ نویسه."
      );
      return;
    }

    config.messageTemplate = args;

    await saveGroupConfig(env, config);

    await sendText(
      env,
      chat.id,
      "✅ متن پیام روزانه این گروه تغییر کرد."
    );

    return;
  }

  // Status
  if (command === "status") {
    const day = elapsedDays(config.startAt);

    await sendText(
      env,
      chat.id,
      [
        "<b>📊 وضعیت شمارنده بی‌معرفتی</b>",
        `گروه: ${escapeHtml(config.title || String(chat.id))}`,
        `وضعیت: ${config.enabled ? "🟢 فعال" : "🔴 متوقف"}`,
        `روزهای سپری‌شده: ${day}`,
        `تاریخ شروع: ${config.startAt || "تنظیم نشده"}`,
        `ساعت ارسال: ${config.sendTime} UTC`,
        `آخرین ارسال: ${config.lastSentDate || "هنوز ارسال نشده"}`,
        "",
        "<b>متن فعلی:</b>",
        renderMessage(config.messageTemplate, day)
      ].join("\n")
    );

    return;
  }

  // Pause and resume
  if (command === "pause" || command === "resume") {
    config.enabled = command === "resume";

    await saveGroupConfig(env, config);

    await sendText(
      env,
      chat.id,
      command === "pause"
        ? "⏸ شمارنده این گروه متوقف شد."
        : "▶️ شمارنده این گروه فعال شد."
    );

    return;
  }

  // Reset
  if (command === "reset") {
    config.startAt = new Date().toISOString();
    config.lastSentDate = null;
    config.enabled = true;

    await saveGroupConfig(env, config);

    await sendText(
      env,
      chat.id,
      "🔄 شمارنده این گروه از همین لحظه از نو شروع شد."
    );

    return;
  }
  // Test
  if (command === "test") {
    if (!config.startAt) {
      await sendText(
        env,
        chat.id,
        "ابتدا تاریخ شروع را با /setstart تنظیم کن."
      );
      return;
    }

    await sendText(
      env,
      chat.id,
      renderMessage(
        config.messageTemplate,
        Math.max(1, elapsedDays(config.startAt))
      )
    );
  }
}

// -------------------------
// HTML escaping
// -------------------------

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// -------------------------
// Callback query helpers
// -------------------------

async function answerCallback(env, callbackQuery, text = "") {
  return telegram(env, "answerCallbackQuery", {
    callback_query_id: callbackQuery.id,
    ...(text ? { text, show_alert: false } : {})
  });
}

async function editCallbackMessage(
  env,
  callbackQuery,
  text,
  replyMarkup
) {
  return telegram(env, "editMessageText", {
    chat_id: callbackQuery.message.chat.id,
    message_id: callbackQuery.message.message_id,
    text,
    parse_mode: "HTML",
    ...(replyMarkup ? { reply_markup: replyMarkup } : {})
  });
}

// -------------------------
// Status dashboard helpers (Stage 16)
// -------------------------

function dashboardTime(value, timeZone = TEHRAN_TZ) {
  if (!value) return "ثبت نشده";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return escapeTelegramHtml(String(value));
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone,
    dateStyle: "short",
    timeStyle: "short"
  }).format(date);
}

function nextCounterRunAt(config, now = new Date()) {
  if (!config.enabled || !config.startAt) return null;
  const match = /^(\d{2}):(\d{2})$/.exec(String(config.sendTime || "00:00"));
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;

  const next = new Date(now);
  next.setUTCHours(hour, minute, 0, 0);
  if (next.getTime() <= now.getTime() || config.lastSentDate === utcDate(now)) {
    next.setUTCDate(next.getUTCDate() + 1);
  }
  return next;
}

function latestByDate(items, field) {
  return (items || [])
    .filter((item) => item && item[field])
    .map((item) => item[field])
    .sort()
    .at(-1) || null;
}

// -------------------------
// Button handler
// -------------------------

async function handleCallback(env, query) {
  const message = query.message;

  if (
    !message ||
    !message.chat ||
    !["group", "supergroup"].includes(message.chat.type)
  ) {
    await answerCallback(
      env,
      query,
      "این منو فقط داخل گروه کار می‌کند."
    );
    return;
  }

  const chat = message.chat;

  const config = await requireBoundGroup(env, { chat });

  if (!config) {
    await answerCallback(
      env,
      query,
      "این گروه هنوز متصل نشده است."
    );
    return;
  }

  const action = String(query.data || "").replace(/^bm:/, "");
  const ownerOnlyActions = [
    "settings", "pause", "resume", "reset_confirm", "reset_yes",
    "kv_mode", "ai_fallback_toggle", "low_cost_preset", "ai_provider", "ai_models", "ai_models_refresh",
    "interaction_toggle_master", "interaction_toggle_call", "interaction_toggle_auto", "interaction_toggle_smart", "interaction_toggle_reactions", "auto_chance", "random_daily", "behavior_mode", "ai_analytics",
    "nickname_manage", "nickname_mode", "ai_tone"
  ];
  if ((ownerOnlyActions.includes(action) || action.startsWith("ai_models_page:") ||
       action.startsWith("gemini_models_page:") || action.startsWith("gemini_model:") ||
       action.startsWith("ai_provider:") || action.startsWith("mi_model:") || action.startsWith("or_model:") ||
       (action.startsWith("ai_tone_set:") || action.startsWith("auto_chance_set:") || action.startsWith("random_daily_set:") || action.startsWith("behavior_mode_set:"))) &&
      !isBotOwner(query.from.id, env)) {
    await answerCallback(env, query, "⛔ فقط مالک بات اجازه تغییر این بخش را دارد.");
    return;
  }

  if (action === "managers") {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند مدیران را مدیریت کند.");
      return;
    }
    const members = (await getKnownMembers(env, chat.id)) || {};
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      "<b>👥 مدیران اختصاصی بات</b>\nاعضایی که بات از طریق پیام‌های گروه شناخته است را انتخاب کن. مدیران اختصاصی به تنظیمات اصلی دسترسی ندارند.",
      managerKeyboard(config, members, env));
    return;
  }

  if (action.startsWith("manager_toggle:")) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند مدیران را تغییر دهد.");
      return;
    }
    const targetId = action.slice("manager_toggle:".length);
    if (!/^\d+$/.test(targetId) || isBotOwner(targetId, env)) {
      await answerCallback(env, query, "شناسه عضو معتبر نیست.");
      return;
    }
    const members = (await getKnownMembers(env, chat.id)) || {};
    if (!members[targetId]) {
      await answerCallback(env, query, "این عضو هنوز در فهرست اعضای شناخته‌شده بات نیست.");
      return;
    }
    try {
      const targetMember = await telegram(env, "getChatMember", { chat_id: chat.id, user_id: Number(targetId) });
      if (["left", "kicked"].includes(targetMember.status)) {
        await answerCallback(env, query, "این کاربر دیگر عضو گروه نیست؛ امکان مدیرکردنش وجود ندارد.");
        return;
      }
    } catch (error) {
      await answerCallback(env, query, "نتوانستم عضویت این کاربر را در گروه تأیید کنم.");
      return;
    }
    const ids = new Set(botManagerIds(config));
    const added = !ids.has(targetId);
    if (added) ids.add(targetId); else ids.delete(targetId);
    config.botManagerIds = [...ids];
    await saveGroupConfig(env, config);
    await answerCallback(env, query, added ? "مدیر بات اضافه شد." : "دسترسی مدیریت بات حذف شد.");
    await editCallbackMessage(env, query,
      "<b>👥 مدیران اختصاصی بات</b>\nاعضایی که بات از طریق پیام‌های گروه شناخته است را انتخاب کن. مدیران اختصاصی به تنظیمات اصلی دسترسی ندارند.",
      managerKeyboard(config, members, env));
    return;
  }

  // Back to main menu
  if (action === "menu") {
    await answerCallback(env, query);

    await editCallbackMessage(
      env,
      query,
      "<b>💀 بی‌معرفتی</b>\nبالاخره یکی پیدا شد که کارها رو مدیریت کنه!",
      mainMenuKeyboard()
    );

    return;
  }

  // Help
  if (action === "help") {
    await answerCallback(env, query);

    await editCallbackMessage(
      env,
      query,
      helpMessage(),
      backKeyboard()
    );

    return;
  }

  // Read-only feature and scheduler dashboard. Visible to all group members.
  if (action === "dashboard") {
    await answerCallback(env, query);

    const [reminders, birthdays, events, members, heartbeat] = await Promise.all([
      getReminders(env, chat.id),
      getBirthdays(env, chat.id),
      getEvents(env, chat.id),
      getKnownMembers(env, chat.id),
      env.DB.get(schedulerHeartbeatKey(chat.id))
    ]);

    const now = new Date();
    const checkedAt = new Intl.DateTimeFormat("fa-IR", {
      timeZone: TEHRAN_TZ,
      dateStyle: "short",
      timeStyle: "medium"    }).format(now);
    const heartbeatMs = heartbeat ? Date.parse(heartbeat) : NaN;
    const heartbeatAgeMinutes = Number.isFinite(heartbeatMs)
      ? Math.max(0, (now.getTime() - heartbeatMs) / 60000)
      : null;
    const schedulerStatus = heartbeatAgeMinutes === null
      ? "🟡 هنوز چرخه‌ای ثبت نشده"
      : heartbeatAgeMinutes <= 130
        ? "🟢 فعال؛ آخرین ثبت در بازه دو ساعته"
        : heartbeatAgeMinutes <= 250
          ? "🟠 با تأخیر"
          : "🔴 اجرای اخیر ثبت نشده";

    const counterStatus = !config.enabled
      ? "🔴 متوقف"
      : !config.startAt
        ? "🟡 هنوز تاریخ شروع تنظیم نشده"
        : "🟢 فعال";
    const nextCounter = nextCounterRunAt(config, now);

    const primaryProvider = ["openrouter", "manageit", "gemini"].includes(config.aiProvider)
      ? config.aiProvider
      : "openrouter";
    const primaryKeyReady = primaryProvider === "manageit"
      ? Boolean(env.MANAGEIT_API_KEY)
      : primaryProvider === "gemini"
        ? Boolean(env.GEMINI_API_KEY)
        : Boolean(env.OPENROUTER_API_KEY);
    const fallbackKeyReady = primaryProvider === "manageit"
      ? Boolean(env.OPENROUTER_API_KEY || env.GEMINI_API_KEY)
      : primaryProvider === "gemini"
        ? Boolean(env.OPENROUTER_API_KEY || env.MANAGEIT_API_KEY)
        : Boolean(env.MANAGEIT_API_KEY || env.GEMINI_API_KEY);
    const anyAiKeyReady = primaryKeyReady || fallbackKeyReady;
    const interactionMaster = config.interactionEnabled !== false;
    const directEnabled = interactionMaster && config.callResponseEnabled !== false;
    const autoEnabled = interactionMaster && config.autoParticipationEnabled === true;
    const model = primaryProvider === "manageit"
      ? (config.manageItModel || MANAGEIT_DEFAULT_MODEL)
      : primaryProvider === "gemini"
        ? (config.geminiModel || GEMINI_DEFAULT_MODEL)
        : (config.openRouterModel || config.aiModel || OPENROUTER_DEFAULT_MODEL);

    const pendingReminders = reminders
      .filter((item) => item && (item.status === "pending" || item.status === "sending"))
      .sort((a, b) => String(a.dueAt || "").localeCompare(String(b.dueAt || "")));
    const latestReminderSent = latestByDate(reminders.filter((item) => item.status === "sent"), "sentAt");
    const activeEvents = events.filter((item) => item && item.active !== false);
    const latestEventNotice = latestByDate(events, "lastNotifiedKey");
    const latestBirthdayYear = birthdays
      .map((item) => Number(item.lastNotifiedYear || 0))
      .filter((year) => year > 0)
      .sort((a, b) => a - b)
      .at(-1) || null;
    const knownMembers = Object.keys(members || {}).length;

    const lines = [
      "<b>📊 داشبورد وضعیت بی‌معرفتی</b>",
      `آخرین بروزرسانی: ${checkedAt} به وقت تهران`,
      "",
      "<b>⚙️ موتور زمان‌بندی</b>",
      `وضعیت: ${schedulerStatus}`,
      `آخرین شروع چرخه: ${dashboardTime(heartbeat)}`,
      "برنامه مورد انتظار: هر پنج دقیقه (Cron Trigger: <code>*/5 * * * *</code>)؛ ثبت heartbeat در KV هر دو ساعت یک‌بار برای صرفه‌جویی مصرف.",
      "",
      "<b>⏱ شمارنده روزانه</b>",
      `وضعیت: ${counterStatus}`,
      `روزهای سپری‌شده: ${elapsedDays(config.startAt, now)}`,
      `زمان ارسال تنظیم‌شده: ${config.sendTime || "00:00"} UTC`,
      `ارسال بعدیِ تقریبی: ${nextCounter ? `${dashboardTime(nextCounter.toISOString())} تهران` : "پس از تنظیم تاریخ شروع و فعال‌بودن شمارنده"}`,
      `آخرین ارسال ثبت‌شده: ${config.lastSentDate || "هنوز ثبت نشده"} (UTC)`,
      "",
      "<b>🎭 رفتار و هوش مصنوعی</b>",
      `تعامل کلی: ${interactionMaster ? "🟢 روشن" : "🔴 خاموش"}`,
      `پاسخ به منشن و ریپلای: ${directEnabled ? (anyAiKeyReady ? "🟢 روشن و دارای کلید API" : "🟠 روشن در تنظیمات، اما کلید API موجود نیست") : "🔴 خاموش"}`,
      `مشارکت خودجوش: ${autoEnabled ? (anyAiKeyReady ? `🟢 روشن؛ احتمال ${Math.round(Number(config.autoParticipationChance || AI_AUTO_DEFAULT_REPLY_CHANCE) * 100)}٪، سقف ${AI_AUTO_GROUP_DAILY_LIMIT} تلاش روزانه` : "🟠 روشن در تنظیمات، اما کلید API موجود نیست") : "🔴 خاموش"}`,
      `ارائه‌دهنده اصلی: ${providerLabel(primaryProvider)} (${primaryKeyReady ? "کلید API موجود" : fallbackKeyReady ? "کلید اصلی موجود نیست؛ سرویس جایگزین کلید دارد" : "کلید API موجود نیست"})`,
      `مدل انتخاب‌شده: <code>${escapeTelegramHtml(String(model))}</code>`,
      "",
      "<b>🔔 یادآوری‌ها</b>",
      `در صف ارسال: ${pendingReminders.length}`,
      `نزدیک‌ترین یادآوری: ${pendingReminders[0] ? `${escapeTelegramHtml(String(pendingReminders[0].title || "بدون عنوان"))} — ${dashboardTime(pendingReminders[0].dueAt)}` : "موردی در صف نیست"}`,
      `آخرین ارسال موفق ثبت‌شده: ${dashboardTime(latestReminderSent)}`,
      "",
      "<b>🎂 تولدها و 📅 مناسبت‌ها</b>",
      `تولدهای ثبت‌شده: ${birthdays.length}`,
      `آخرین سال اعلان تولد: ${latestBirthdayYear || "هنوز اعلانی ثبت نشده"}`,
      `مناسبت‌های فعال: ${activeEvents.length}`,
      `آخرین تاریخ اعلان مناسبت: ${latestEventNotice || "هنوز اعلانی ثبت نشده"}`,
      "",
      "<b>👥 اعضای شناخته‌شده</b>",
      `تعداد اعضای ثبت‌شده: ${knownMembers}`,
      "",
      "<i>وضعیت روشن/خاموش از تنظیمات ذخیره‌شده خوانده می‌شود. اجرای اخیر زمان‌بندی با heartbeat ثبت‌شده سنجیده می‌شود؛ وجود کلید API به‌تنهایی تضمین‌کننده پاسخ موفق سرویس نیست.</i>"
    ];

    if (heartbeatAgeMinutes === null || heartbeatAgeMinutes > 130) {
      lines.push("", "⚠️ اگر بیش از دو ساعت از ثبت وضعیت زمان‌بندی گذشته، Cron Trigger در Cloudflare را بررسی کن و مطمئن شو مقدار آن <code>*/5 * * * *</code> است.");
    }

    await editCallbackMessage(env, query, lines.join("\n"), {
      inline_keyboard: [
        [{ text: "🔄 بروزرسانی وضعیت", callback_data: "bm:dashboard" }],
        [{ text: "⏱ جزئیات شمارنده", callback_data: "bm:counter" }],
        [{ text: "⬅️ بازگشت به منو", callback_data: "bm:menu" }]
      ]
    });
    return;
  }

  // Counter status
  if (action === "counter") {
    await answerCallback(env, query);

    const day = elapsedDays(config.startAt);

    const text = [
      "<b>📊 وضعیت شمارنده این گروه</b>",
      `وضعیت: ${config.enabled ? "🟢 فعال" : "🔴 متوقف"}`,
      `روزهای سپری‌شده: ${day}`,
      `تاریخ شروع: ${config.startAt || "تنظیم نشده"}`,
      `ساعت ارسال: ${config.sendTime} UTC`,
      `آخرین ارسال: ${config.lastSentDate || "هنوز ارسال نشده"}`
    ].join("\n");

    await editCallbackMessage(
      env,
      query,
      text,
      backKeyboard()
    );

    return;
  }

  // Personality and interaction settings
  if (action === "kv_mode") {
    if (!isBotOwner(query.from.id, env)) { await answerCallback(env, query, "فقط مالک بات می‌تواند حالت مصرف KV را تغییر دهد."); return; }
    const economy = config.kvMode !== "economy";
    config.kvMode = economy ? "economy" : "full";
    await saveGroupConfig(env, config);
    await answerCallback(env, query, economy ? "حالت اقتصادی فعال شد؛ مصرف KV تعاملات کاهش می‌یابد." : "حالت کامل فعال شد؛ آمار و ذخیره‌سازی ماندگار تعاملات دوباره فعال‌اند.");
    await editCallbackMessage(env, query, interactionSettingsText(config), interactionKeyboard(config));
    return;
  }
  if (action === "low_cost_preset") {
    if (!isBotOwner(query.from.id, env)) { await answerCallback(env, query, "فقط مالک بات می‌تواند حالت کم‌مصرف را فعال کند."); return; }
    config.kvMode = "economy";
    config.aiCrossProviderFallback = false;
    config.autoParticipationEnabled = false;
    config.autoParticipationSettingsVersion = 1;
    config.autoParticipationChance = 0.07;
    config.randomMessagesPerDay = 0;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, "💸 حالت کم‌مصرف فعال شد؛ پاسخ مستقیم با منشن و Reply همچنان روشن است.");
    await editCallbackMessage(env, query, interactionSettingsText(config), interactionKeyboard(config));
    return;
  }
  if (action === "ai_fallback_toggle") {
    if (!isBotOwner(query.from.id, env)) { await answerCallback(env, query, "فقط مالک بات می‌تواند جایگزینی سرویس‌ها را تغییر دهد."); return; }
    config.aiCrossProviderFallback = config.aiCrossProviderFallback !== true;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, config.aiCrossProviderFallback ? "جایگزینی سرویس‌ها روشن شد؛ در صورت شکست سرویس اصلی، سرویس‌های دارای کلید هم امتحان می‌شوند." : "جایگزینی سرویس‌ها خاموش شد؛ برای جلوگیری از درخواست‌های اضافی فقط سرویس اصلی استفاده می‌شود.");
    await editCallbackMessage(env, query, interactionSettingsText(config), interactionKeyboard(config));
    return;
  }

  const canManagePersonality = isBotOwner(query.from.id, env) ||
    botManagerIds(config).includes(String(query.from.id || ""));
  if (action === "interaction" || action === "personality" ||
      action === "personality_tones" || action.startsWith("personality_")) {
    if (!canManagePersonality) {
      await answerCallback(env, query, "⛔ فقط مالک بات یا مدیر اختصاصی بات به تنظیم شخصیت و ادبیات دسترسی دارد.");
      return;
    }
  }

  if (action === "interaction") {
    await answerCallback(env, query);
    await editCallbackMessage(
      env,
      query,
      isBotOwner(query.from.id, env)
        ? interactionSettingsText(config)
        : "<b>🎭 تنظیمات شخصیت بی‌معرفتی</b>\\nفقط انتخاب شخصیت و درجه ادب در دسترس شماست.",
      isBotOwner(query.from.id, env)
        ? interactionKeyboard(config)
        : personalityManagerKeyboard(config)
    );
    return;
  }
  if (action === "personality") {
    await answerCallback(env, query);
    await editCallbackMessage(env, query, "<b>🎭 انتخاب شخصیت هوش مصنوعی</b>\\nهر شخصیت هویت و ادبیات مستقل خودش را دارد.", { inline_keyboard: [
      [{ text: (config.personalityProfile === "normal" ? "✅ " : "") + "🙂 معمولی", callback_data: "bm:personality_set:normal" }],
      [{ text: (config.personalityProfile === "flirt" ? "✅ " : "") + "😏 لاس‌زن", callback_data: "bm:personality_set:flirt" }],
      [{ text: (config.personalityProfile === "girl" ? "✅ " : "") + "🎀 دخترونه", callback_data: "bm:personality_set:girl" }],
      [{ text: "🎀 تنظیمات سبک دخترونه و +18", callback_data: "bm:personality_girl_settings" }],
      [{ text: "🗣 تنظیم ادبیات هر شخصیت", callback_data: "bm:personality_tones" }],
      [{ text: "⬅️ بازگشت", callback_data: "bm:interaction" }]
    ]});
    return;
  }
  if (action === "personality_girl_settings") {
    const anime = config.girlStyle === "anime";
    const adult = config.girlAdultModeEnabled === true;
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      "<b>🎀 تنظیمات شخصیت دخترونه</b>\\n" +
      "سبک فعلی: <b>" + (anime ? "انیمه‌ای اغراق‌شده ✨" : "نرمال و طبیعی 🌸") + "</b>\\n" +
      "مکالمه بزرگسالانه: <b>" + (adult ? "روشن 🔞" : "خاموش 🔒") + "</b>\\n\\n" +
      "سبک انیمه‌ای ناز و واکنش‌های پررنگ‌تری دارد؛ سبک نرمال طبیعی‌تر است. این انتخاب‌ها مستقل از درجه ادب هستند.",
      { inline_keyboard: [
        [{ text: (anime ? "✅ " : "") + "✨ انیمه‌ای اغراق‌شده", callback_data: "bm:personality_girl_style:anime" }],
        [{ text: (!anime ? "✅ " : "") + "🌸 نرمال و طبیعی", callback_data: "bm:personality_girl_style:normal" }],
        [{ text: (adult ? "🔞 خاموش‌کردن +18" : "🔞 روشن‌کردن +18"), callback_data: "bm:personality_girl_adult_toggle" }],
        [{ text: "⬅️ بازگشت به شخصیت‌ها", callback_data: "bm:personality" }]
      ]});
    return;
  }
  if (action.startsWith("personality_girl_style:")) {
    const selected = action.slice("personality_girl_style:".length);
    if (!["anime", "normal"].includes(selected)) { await answerCallback(env, query, "سبک نامعتبر است."); return; }
    config.girlStyle = selected;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, selected === "anime" ? "سبک انیمه‌ای اغراق‌شده فعال شد 🎀" : "سبک نرمال و طبیعی فعال شد 🌸");
    const anime = selected === "anime";
    const adult = config.girlAdultModeEnabled === true;
    await editCallbackMessage(env, query,
      "<b>🎀 تنظیمات شخصیت دخترونه</b>\\n" +
      "سبک فعلی: <b>" + (anime ? "انیمه‌ای اغراق‌شده ✨" : "نرمال و طبیعی 🌸") + "</b>\\n" +
      "مکالمه بزرگسالانه: <b>" + (adult ? "روشن 🔞" : "خاموش 🔒") + "</b>",
      { inline_keyboard: [
        [{ text: (anime ? "✅ " : "") + "✨ انیمه‌ای اغراق‌شده", callback_data: "bm:personality_girl_style:anime" }],
        [{ text: (!anime ? "✅ " : "") + "🌸 نرمال و طبیعی", callback_data: "bm:personality_girl_style:normal" }],
        [{ text: (adult ? "🔞 خاموش‌کردن +18" : "🔞 روشن‌کردن +18"), callback_data: "bm:personality_girl_adult_toggle" }],
        [{ text: "⬅️ بازگشت به شخصیت‌ها", callback_data: "bm:personality" }]
      ]});
    return;
  }
  if (action === "personality_girl_adult_toggle") {
    config.girlAdultModeEnabled = config.girlAdultModeEnabled !== true;
    await saveGroupConfig(env, config);
    const adult = config.girlAdultModeEnabled;
    await answerCallback(env, query, adult ? "حالت گفت‌وگوی بزرگسالانه روشن شد 🔞" : "حالت گفت‌وگوی بزرگسالانه خاموش شد 🔒");
    const anime = config.girlStyle === "anime";
    await editCallbackMessage(env, query,
      "<b>🎀 تنظیمات شخصیت دخترونه</b>\\n" +
      "سبک فعلی: <b>" + (anime ? "انیمه‌ای اغراق‌شده ✨" : "نرمال و طبیعی 🌸") + "</b>\\n" +
      "مکالمه بزرگسالانه: <b>" + (adult ? "روشن 🔞" : "خاموش 🔒") + "</b>\\n\\n" +
      "این گزینه فقط محدودیت محتوای شخصیت دخترونه را تغییر می‌دهد؛ درجه ادب و شخصیت‌های دیگر مستقل‌اند.",
      { inline_keyboard: [
        [{ text: (anime ? "✅ " : "") + "✨ انیمه‌ای اغراق‌شده", callback_data: "bm:personality_girl_style:anime" }],
        [{ text: (!anime ? "✅ " : "") + "🌸 نرمال و طبیعی", callback_data: "bm:personality_girl_style:normal" }],
        [{ text: (adult ? "🔞 خاموش‌کردن +18" : "🔞 روشن‌کردن +18"), callback_data: "bm:personality_girl_adult_toggle" }],
        [{ text: "⬅️ بازگشت به شخصیت‌ها", callback_data: "bm:personality" }]
      ]});
    return;
  }

  if (action.startsWith("personality_set:")) {
    const selected = action.slice("personality_set:".length);
    if (!["normal", "flirt", "girl"].includes(selected)) { await answerCallback(env, query, "شخصیت نامعتبر است."); return; }
    config.personalityProfile = selected; await saveGroupConfig(env, config);
    const personalityLabels = { normal: "شخصیت معمولی 🙂", flirt: "شخصیت لاس‌زن 😏", girl: "شخصیت دخترونه 🎀" };
    await answerCallback(env, query, personalityLabels[selected] + " فعال شد.");
    await editCallbackMessage(env, query, "<b>🎭 شخصیت فعال شد</b>", { inline_keyboard: [
      [{ text: (selected === "normal" ? "✅ " : "") + "🙂 معمولی", callback_data: "bm:personality_set:normal" }],
      [{ text: (selected === "flirt" ? "✅ " : "") + "😏 لاس‌زن", callback_data: "bm:personality_set:flirt" }],
      [{ text: (selected === "girl" ? "✅ " : "") + "🎀 دخترونه", callback_data: "bm:personality_set:girl" }],
      [{ text: "🎀 تنظیمات سبک دخترونه و +18", callback_data: "bm:personality_girl_settings" }],
      [{ text: "🗣 تنظیم ادبیات هر شخصیت", callback_data: "bm:personality_tones" }],
      [{ text: "⬅️ بازگشت", callback_data: "bm:interaction" }]
    ]}); return;
  }
  if (action === "personality_tones" || action.startsWith("personality_tone:")) {
    const target = action.startsWith("personality_tone:") ? action.slice("personality_tone:".length) : "normal";
    if (!["normal", "flirt"].includes(target)) { await answerCallback(env, query, "این شخصیت ادبیات ثابت و مستقل خودش را دارد."); return; }
    const targetLabels = { normal: "معمولی", flirt: "لاس‌زن" };
    const selected = target === "flirt" ? config.aiToneProfileFlirt : config.aiToneProfileNormal;
    const rows = Object.entries(AI_TONE_PROFILES).map(([id, p]) => [{ text: (selected === id ? "✅ " : "") + p.label, callback_data: "bm:personality_tone_set:" + target + ":" + id }]);
    rows.unshift([{ text: "🎛 ادبیات شخصیت: " + targetLabels[target], callback_data: "bm:personality_tones" }]);
    rows.push(
      [{ text: "🙂 معمولی", callback_data: "bm:personality_tone:normal" }, { text: "😏 لاس‌زن", callback_data: "bm:personality_tone:flirt" }],
      [{ text: "🎀 دخترونه: ادبیات ثابت و مستقل", callback_data: "bm:personality" }],
      [{ text: "⬅️ بازگشت", callback_data: "bm:personality" }]
    );
    await answerCallback(env, query);
    await editCallbackMessage(env, query, "<b>🗣 سطح ادبیات مستقل</b>\\nشخصیت: <b>" + targetLabels[target] + "</b>", { inline_keyboard: rows }); return;
  }
  if (action.startsWith("personality_tone_set:")) {
    const [, target, selected] = action.split(":");
    if (!["normal", "flirt"].includes(target) || !Object.prototype.hasOwnProperty.call(AI_TONE_PROFILES, selected)) { await answerCallback(env, query, "تنظیم نامعتبر است."); return; }
    if (target === "flirt") config.aiToneProfileFlirt = selected;
    else { config.aiToneProfileNormal = selected; config.aiToneProfile = selected; }
    await saveGroupConfig(env, config);
    const targetLabels = { normal: "معمولی", flirt: "لاس‌زن" };
    await answerCallback(env, query, "ادبیات " + targetLabels[target] + " روی «" + AI_TONE_PROFILES[selected].label + "» تنظیم شد.");
    const rows = Object.entries(AI_TONE_PROFILES).map(([id, p]) => [{ text: (selected === id ? "✅ " : "") + p.label, callback_data: "bm:personality_tone_set:" + target + ":" + id }]);
    rows.push(
      [{ text: "🙂 معمولی", callback_data: "bm:personality_tone:normal" }, { text: "😏 لاس‌زن", callback_data: "bm:personality_tone:flirt" }],
      [{ text: "🎀 دخترونه: ادبیات ثابت و مستقل", callback_data: "bm:personality" }],
      [{ text: "⬅️ بازگشت", callback_data: "bm:personality" }]
    );
    await editCallbackMessage(env, query, "<b>🗣 سطح ادبیات مستقل</b>\\nشخصیت: <b>" + targetLabels[target] + "</b>\\nسطح: <b>" + AI_TONE_PROFILES[selected].label + "</b>", { inline_keyboard: rows }); return;
  }

  if (action === "ai_tone") {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند سبک ادبیات گروه را تغییر دهد.");
      return;
    }
    await answerCallback(env, query);
    await editCallbackMessage(env, query, aiToneProfileText(config), aiToneProfileKeyboard(config));
    return;
  }

  if (action.startsWith("ai_tone_set:")) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند سبک ادبیات گروه را تغییر دهد.");
      return;
    }
    const selected = action.slice("ai_tone_set:".length);
    if (!Object.prototype.hasOwnProperty.call(AI_TONE_PROFILES, selected)) {
      await answerCallback(env, query, "پروفایل انتخاب‌شده معتبر نیست.");
      return;
    }
    config.aiToneProfile = selected;
    config.aiToneProfileNormal = selected;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, "سبک ادبیات روی «" + AI_TONE_PROFILES[selected].label + "» تنظیم شد.");
    await editCallbackMessage(env, query, aiToneProfileText(config), aiToneProfileKeyboard(config));
    return;
  }

  if (action === "auto_chance" || action === "random_daily") {
    if (!isBotOwner(query.from.id, env)) { await answerCallback(env, query, "فقط مالک بات می‌تواند این تنظیم را تغییر دهد."); return; }
    await answerCallback(env, query);
    const chanceMode = action === "auto_chance";
    const options = chanceMode ? [{v:7,t:"۷٪"},{v:15,t:"۱۵٪"},{v:23,t:"۲۳٪"}] : [{v:0,t:"خاموش"},{v:5,t:"هدف ۵"},{v:7,t:"هدف ۷"},{v:10,t:"هدف ۱۰"}];
    const current = chanceMode ? Math.round(Number(config.autoParticipationChance || AI_AUTO_DEFAULT_REPLY_CHANCE) * 100) : Number(config.randomMessagesPerDay ?? 0);
    const rows = options.map(o => [{text:(o.v===current?"✅ ":"")+o.t,callback_data:"bm:"+(chanceMode?"auto_chance_set:":"random_daily_set:")+o.v}]);
    rows.push([{text:"⬅️ بازگشت",callback_data:"bm:interaction"}]);
    await editCallbackMessage(env, query, chanceMode ? "<b>🎯 احتمال پاسخ خودجوش</b>\\nدرصد بالاتر علاوه بر بیشترشدن فرصت انتخاب، دستور مدل را هم برای پاسخ به شوخی و بحث‌های مرتبط بازتر می‌کند." : "<b>🎲 هدف روزانه پیام‌های آغازگر</b>\\nاین عدد فقط تعداد فرصت‌های احتمالی در ساعت‌های پراکنده تهران است؛ بات فقط وقتی گروه اخیراً فعال بوده، مکالمه آرام شده و بحث جدی نیست پیام می‌دهد. نوبت نامناسب حذف می‌شود و برای تکمیل هدف جبران نخواهد شد. در حالت خاموش هیچ پیام آغازگری ارسال نمی‌شود.", {inline_keyboard:rows});
    return;
  }
  if (action.startsWith("auto_chance_set:") || action.startsWith("random_daily_set:")) {
    if (!isBotOwner(query.from.id, env)) { await answerCallback(env, query, "فقط مالک بات اجازه تغییر دارد."); return; }
    const value = Number(action.split(":")[1]);
    if (action.startsWith("auto_chance_set:")) {
      if (![7,15,23].includes(value)) { await answerCallback(env, query, "درصد نامعتبر است."); return; }
      config.autoParticipationChance = value / 100;
    } else {
      if (![0,5,7,10].includes(value)) { await answerCallback(env, query, "تعداد نامعتبر است."); return; }
      config.randomMessagesPerDay = value;
    }
    await saveGroupConfig(env, config);
    await answerCallback(env, query, "تنظیم ذخیره شد.");
    await editCallbackMessage(env, query, interactionSettingsText(config), interactionKeyboard(config));
    return;
  }
  if (action === "behavior_mode") {
    await answerCallback(env, query);
    await editCallbackMessage(env, query, "<b>🎛 حالت رفتاری بی‌معرفتی</b>\\nحالت رفتاری شدت مشارکت و واکنش‌ها را تغییر می‌دهد؛ پروفایل لحن گروه جداگانه باقی می‌ماند.", behaviorModeKeyboard(config));
    return;
  }
  if (action.startsWith("behavior_mode_set:")) {
    const selected = action.slice("behavior_mode_set:".length);
    if (!Object.prototype.hasOwnProperty.call(AI_BEHAVIOR_MODES, selected)) { await answerCallback(env, query, "حالت رفتاری معتبر نیست."); return; }
    config.interactionBehaviorMode = selected;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, "حالت رفتاری ذخیره شد.");
    await editCallbackMessage(env, query, interactionSettingsText(config), interactionKeyboard(config));
    return;
  }
  if (action === "ai_analytics") {
    await answerCallback(env, query);
    const analyticsText = await aiAnalyticsDashboardText(env, config);
    await editCallbackMessage(env, query, analyticsText, { inline_keyboard: [[{ text: "🔄 بروزرسانی آمار", callback_data: "bm:ai_analytics" }], [{ text: "⬅️ بازگشت به رفتار و تعامل", callback_data: "bm:interaction" }]] });
    return;
  }
  if (action === "ai_provider") {
    await answerCallback(env, query);
    await editCallbackMessage(env, query, providerPickerText(config), providerPickerKeyboard(config));
    return;
  }

  if (action === "ai_provider:openrouter" || action === "ai_provider:manageit" || action === "ai_provider:gemini") {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات اجازه تغییر ارائه‌دهنده را دارد.");
      return;
    }
    const selectedProvider = action.endsWith(":manageit") ? "manageit" : action.endsWith(":gemini") ? "gemini" : "openrouter";
    config.aiProvider = selectedProvider;
    config.aiModel = selectedProvider === "manageit"
      ? (config.manageItModel || MANAGEIT_DEFAULT_MODEL)
      : selectedProvider === "gemini"
        ? (config.geminiModel || GEMINI_DEFAULT_MODEL)
        : (config.openRouterModel || OPENROUTER_DEFAULT_MODEL);
    await saveGroupConfig(env, config);
    await answerCallback(env, query, `سرویس اصلی روی ${providerLabel(selectedProvider)} تنظیم شد.`);
    await editCallbackMessage(env, query, interactionSettingsText(config), interactionKeyboard(config));
    return;
  }

  if (action === "ai_models" || action.startsWith("ai_models_page:") || action.startsWith("gemini_models_page:")) {
    if (config.aiProvider === "manageit") {
      await answerCallback(env, query);
      await editCallbackMessage(env, query, manageItModelPickerText(config), manageItModelPickerKeyboard(config));
      return;
    }
    if (config.aiProvider === "gemini") {
      const page = action.startsWith("gemini_models_page:") ? Math.max(0, Number(action.split(":")[1]) || 0) : 0;
      await answerCallback(env, query);
      const catalog = await getGeminiModelCatalog(env, false);
      const safePage = Math.min(page, Math.max(0, Math.ceil((catalog.models.length || 1) / OPENROUTER_MODEL_PAGE_SIZE) - 1));
      await editCallbackMessage(env, query, geminiModelPickerText(config, catalog), geminiModelPickerKeyboard(config, catalog.models, safePage));
      return;
    }
    const page = action.startsWith("ai_models_page:") ? Math.max(0, Number(action.split(":")[1]) || 0) : 0;
    await answerCallback(env, query);
    const catalog = await getOpenRouterModelCatalog(env, false);
    const safePage = Math.min(page, Math.max(0, Math.ceil((catalog.models.length || 1) / OPENROUTER_MODEL_PAGE_SIZE) - 1));
    await editCallbackMessage(env, query, modelPickerText(config, catalog), modelPickerKeyboard(config, catalog.models, safePage));
    return;
  }

  if (action.startsWith("gemini_model:")) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات اجازه تغییر مدل هوش مصنوعی را دارد.");
      return;
    }
    const index = Number(action.slice("gemini_model:".length));
    const catalog = await getGeminiModelCatalog(env, false);
    const selected = Number.isInteger(index) ? catalog.models[index] : null;
    if (!selected) {
      await answerCallback(env, query, "مدل انتخاب‌شده در فهرست فعلی Gemini پیدا نشد؛ فهرست را بروزرسانی کن.");
      return;
    }
    config.aiProvider = "gemini";
    config.geminiModel = selected.id;
    config.aiModel = selected.id;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, `مدل ${selected.name} از Google Gemini انتخاب شد.`);
    await editCallbackMessage(env, query, geminiModelPickerText(config, catalog), geminiModelPickerKeyboard(config, catalog.models, Math.floor(index / OPENROUTER_MODEL_PAGE_SIZE)));
    return;
  }

  if (action.startsWith("mi_model:")) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط ادمین گروه اجازه تغییر مدل را دارد.");
      return;
    }
    const index = Number(action.slice("mi_model:".length));
    const selected = Number.isInteger(index) ? MANAGEIT_MODELS[index] : null;
    if (!selected) {
      await answerCallback(env, query, "مدل انتخاب‌شده در فهرست ManageIt پیدا نشد.");
      return;
    }
    config.aiProvider = "manageit";
    config.manageItModel = selected.id;
    config.aiModel = selected.id;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, `مدل ${selected.name} از ${selected.creator} انتخاب شد.`);
    await editCallbackMessage(env, query, manageItModelPickerText(config), manageItModelPickerKeyboard(config));
    return;
  }

  if (action === "ai_models_refresh") {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات اجازه بروزرسانی فهرست مدل‌ها را دارد.");
      return;
    }
    if (config.aiProvider === "gemini") {
      await answerCallback(env, query, "در حال دریافت فهرست زنده Gemini...");
      const catalog = await getGeminiModelCatalog(env, true);
      await editCallbackMessage(env, query, geminiModelPickerText(config, catalog), geminiModelPickerKeyboard(config, catalog.models, 0));
      return;
    }
    await answerCallback(env, query, "در حال دریافت فهرست زنده OpenRouter...");
    const catalog = await getOpenRouterModelCatalog(env, true);
    await editCallbackMessage(env, query, modelPickerText(config, catalog), modelPickerKeyboard(config, catalog.models, 0));
    return;
  }

  if (action.startsWith("or_model:")) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط ادمین گروه اجازه تغییر مدل هوش مصنوعی را دارد.");
      return;
    }
    const index = Number(action.slice("or_model:".length));
    const catalog = await getOpenRouterModelCatalog(env, false);
    const selected = Number.isInteger(index) ? catalog.models[index] : null;
    if (!selected) {
      await answerCallback(env, query, "این مدل در فهرست فعلی پیدا نشد؛ فهرست را بروزرسانی کن.");
      return;
    }
    config.aiProvider = "openrouter";
    config.openRouterModel = selected.id;
    config.aiModel = selected.id;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, `مدل ${selected.name} از ${selected.creator} برای این گروه انتخاب شد.`);
    await editCallbackMessage(
      env,
      query,
      modelPickerText(config, catalog),
      modelPickerKeyboard(config, catalog.models, Math.floor(index / OPENROUTER_MODEL_PAGE_SIZE))
    );
    return;
  }

  if (["interaction_toggle_master", "interaction_toggle_call", "interaction_toggle_auto", "interaction_toggle_smart", "interaction_toggle_reactions"].includes(action)) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک اصلی بات اجازه تغییر این تنظیمات را دارد.");
      return;
    }

    if (action === "interaction_toggle_master") {
      config.interactionEnabled = config.interactionEnabled === false;
    } else if (action === "interaction_toggle_call") {
      config.callResponseEnabled = config.callResponseEnabled === false;
    } else if (action === "interaction_toggle_auto") {
      config.autoParticipationEnabled = config.autoParticipationEnabled !== true;
    } else if (action === "interaction_toggle_smart") {
      config.smartParticipationEnabled = config.smartParticipationEnabled === false;
    } else if (action === "interaction_toggle_reactions") {
      config.autoReactionsEnabled = config.autoReactionsEnabled === false;
    }

    await saveGroupConfig(env, config);    await answerCallback(env, query, "تنظیمات تعامل به‌روزرسانی شد.");
    await editCallbackMessage(
      env,
      query,
      interactionSettingsText(config),
      interactionKeyboard(config)
    );
    return;
  }

  if (action === "nickname_mode") {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند حالت دسترسی لقب را تغییر دهد.");
      return;
    }
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      `<b>🔐 دسترسی ثبت لقب</b>\nحالت فعلی: <b>${config.nicknamePermissionMode === "all" ? "همه اعضای گروه" : "فقط مدیران گروه"}</b>\n\nاین تنظیم مستقل از فهرست مدیران اختصاصی بات است. مالک بات در هر دو حالت دسترسی دارد.`,
      nicknameModeKeyboard(config));
    return;
  }

  if (action.startsWith("nickname_mode_set:")) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند این تنظیم را تغییر دهد.");
      return;
    }
    const mode = action.endsWith(":all") ? "all" : "admins";
    config.nicknamePermissionMode = mode;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, mode === "all" ? "همه اعضای گروه می‌توانند لقب ثبت کنند." : "ثبت لقب به مدیران گروه محدود شد.");
    await editCallbackMessage(env, query,
      `<b>🔐 دسترسی ثبت لقب</b>\nحالت فعلی: <b>${mode === "all" ? "همه اعضای گروه" : "فقط مدیران گروه"}</b>\n\nاین تنظیم مستقل از فهرست مدیران اختصاصی بات است. مالک بات در هر دو حالت دسترسی دارد.`,
      nicknameModeKeyboard(config));
    return;
  }

  // Owner-only permanent nickname management
  if (action === "nickname_manage") {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "⛔ فقط مالک بات می‌تواند لقب اعضا را مدیریت کند.");
      return;
    }
    const members = (await getKnownMembers(env, chat.id)) || {};
    const rows = [];
    const sorted = Object.values(members).sort((a, b) =>
      String(a.displayName || a.firstName || "").localeCompare(String(b.displayName || b.firstName || ""), "fa")
    );
    for (const member of sorted) {
      const memory = await getMemberMemory(env, chat.id, member.userId);
      if (!memory.nickname) continue;
      const label = member.displayName || member.firstName || member.username || member.userId;
      rows.push([{ text: `🗑 ${String(label).slice(0, 24)}: ${memory.nickname.slice(0, 24)}`, callback_data: `bm:nickname_clear:${member.userId}` }]);
    }
    rows.push([{ text: "⬅️ بازگشت به تنظیمات", callback_data: "bm:settings" }]);
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      rows.length > 1
        ? `<b>🏷️ مدیریت لقب اعضا</b>\nلقب‌های دائمی ثبت‌شده در این گروه. برای حذف یک لقب روی ردیف همان عضو بزن.\n\nتعداد لقب‌های ثبت‌شده: ${rows.length - 1}`
        : "<b>🏷️ مدیریت لقب اعضا</b>\nهنوز هیچ لقب دائمی برای اعضای شناخته‌شدهٔ این گروه ثبت نشده است.\n\nبرای ثبت لقب، روی پیام عضو Reply کن و بنویس: <code>/nickname لقب</code>.",
      { inline_keyboard: rows });
    return;
  }

  if (action.startsWith("nickname_clear:")) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(env, query, "⛔ فقط مالک بات می‌تواند لقب اعضا را حذف کند.");
      return;
    }
    const targetId = action.slice("nickname_clear:".length);
    if (!/^\d+$/.test(targetId)) {
      await answerCallback(env, query, "شناسه عضو معتبر نیست.");
      return;
    }
    const memory = await getMemberMemory(env, chat.id, targetId);
    if (!memory.nickname) {
      await answerCallback(env, query, "این عضو لقب دائمی ثبت‌شده‌ای ندارد.");
      return;
    }
    memory.nickname = "";
    await saveMemberMemory(env, chat.id, targetId, memory);
    await answerCallback(env, query, "لقب دائمی حذف شد؛ یادداشت‌های دیگر عضو حفظ شدند.");
    const members = (await getKnownMembers(env, chat.id)) || {};
    const rows = [];
    const sorted = Object.values(members).sort((a, b) =>
      String(a.displayName || a.firstName || "").localeCompare(String(b.displayName || b.firstName || ""), "fa")
    );
    for (const member of sorted) {
      const current = await getMemberMemory(env, chat.id, member.userId);
      if (!current.nickname) continue;
      const label = member.displayName || member.firstName || member.username || member.userId;
      rows.push([{ text: `🗑 ${String(label).slice(0, 24)}: ${current.nickname.slice(0, 24)}`, callback_data: `bm:nickname_clear:${member.userId}` }]);
    }
    rows.push([{ text: "⬅️ بازگشت به تنظیمات", callback_data: "bm:settings" }]);
    await editCallbackMessage(env, query,
      `<b>🏷️ مدیریت لقب اعضا</b>\nلقب حذف شد. ${rows.length > 1 ? `تعداد لقب‌های باقی‌مانده: ${rows.length - 1}` : "دیگر لقبی ثبت نشده است."}`,
      { inline_keyboard: rows });
    return;
  }

  // Settings
  if (action === "settings") {
    await answerCallback(env, query);

    await editCallbackMessage(
      env,
      query,
      "<b>⚙️ تنظیمات شمارنده این گروه</b>\nاین تنظیمات فقط روی همین گروه اثر می‌گذارند.",
      settingsKeyboard(isBotOwner(query.from.id, env))
    );

    return;
  }

  // Pause / resume from buttons
  if (["pause", "resume"].includes(action)) {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(
        env,
        query,
        "فقط ادمین گروه اجازه این کار را دارد."
      );
      return;
    }

    config.enabled = action === "resume";

    await saveGroupConfig(env, config);

    await answerCallback(
      env,
      query,
      action === "pause"
        ? "شمارنده متوقف شد."
        : "شمارنده فعال شد."
    );

    await editCallbackMessage(
      env,
      query,
      "<b>⚙️ تنظیمات شمارنده این گروه</b>\n" +
        (config.enabled
          ? "وضعیت فعلی: 🟢 فعال"
          : "وضعیت فعلی: 🔴 متوقف"),
      settingsKeyboard(true)
    );

    return;
  }

  // Reset confirmation
  if (action === "reset_confirm") {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(
        env,
        query,
        "فقط ادمین گروه اجازه این کار را دارد."
      );
      return;
    }

    await answerCallback(env, query);

    await editCallbackMessage(
      env,
      query,
      "<b>مطمئنی؟</b> با تأیید، شمارنده همین گروه از امروز دوباره شروع می‌شود.",
      {
        inline_keyboard: [
          [
            {
              text: "بله، از نو شروع کن",
              callback_data: "bm:reset_yes"
            }
          ],
          [
            {
              text: "لغو",
              callback_data: "bm:settings"
            }
          ]
        ]
      }
    );

    return;
  }

  // Confirm reset
  if (action === "reset_yes") {
    if (!isBotOwner(query.from.id, env)) {
      await answerCallback(
        env,
        query,
        "فقط ادمین گروه اجازه این کار را دارد."
      );
      return;
    }

    config.startAt = new Date().toISOString();
    config.lastSentDate = null;
    config.enabled = true;

    await saveGroupConfig(env, config);

    await answerCallback(env, query, "شمارنده از نو شروع شد.");

    await editCallbackMessage(
      env,
      query,
      "🔄 شمارنده این گروه از نو شروع شد.",
      backKeyboard()
    );

    return;
  }

  // Reminders
  if (await handleReminderCallback(env, query, action, config)) return;

  // Birthdays and group events
  if (await handleBirthdayEventCallback(env, query, action, config)) return;

  // Future features
  const comingSoon = {};

  if (comingSoon[action]) {
    await answerCallback(env, query);

    await editCallbackMessage(
      env,
      query,
      comingSoon[action],
      backKeyboard()
    );

    return;
  }

  await answerCallback(
    env,
    query,
    "این گزینه هنوز فعال نشده است."
  );
}

// -------------------------
// Scheduled daily sender
// -------------------------

const SCHEDULER_HEARTBEAT_RUNTIME = new Map();

async function scheduledTask(controller, env) {
  const now = new Date(
    controller.scheduledTime || Date.now()
  );

  const currentTime = now.toISOString().slice(11, 16);
  const today = utcDate(now);

  const configs = await listGroupConfigs(env);

  for (const config of configs) {
    if (!config.chatId) continue;
    try {
      const heartbeatId = String(config.chatId);
      const heartbeatSlot = Math.floor(now.getTime() / (2 * 60 * 60 * 1000));
      const lastHeartbeatSlot = SCHEDULER_HEARTBEAT_RUNTIME.get(heartbeatId);
      // Cron still runs every five minutes; only persist its diagnostic marker
      // at a two-hour boundary. No KV read is needed to decide whether to write.
      if (now.getUTCMinutes() === 0 && now.getUTCHours() % 2 === 0 && lastHeartbeatSlot !== heartbeatSlot) {
        await env.DB.put(schedulerHeartbeatKey(config.chatId), now.toISOString());
        SCHEDULER_HEARTBEAT_RUNTIME.set(heartbeatId, heartbeatSlot);
      }
    } catch (heartbeatError) {
      console.error("Scheduler heartbeat update failed", config.chatId, heartbeatError);
    }

    if (config.chatId) { try { await runScheduledRandomMessage(env, config, now); } catch (randomError) { console.error("Random AI schedule failed", config.chatId, randomError); } }

    if (!config.enabled || !config.chatId || !config.startAt) {
      continue;
    }

    if (
      currentTime < String(config.sendTime || "00:00") ||
      config.lastSentDate === today
    ) {
      continue;
    }

    const day = elapsedDays(config.startAt, now);

    if (day < 1) continue;

    try {
      await sendText(
        env,
        config.chatId,
        renderMessage(config.messageTemplate, day)
      );

      config.lastSentDate = today;
      await saveGroupConfig(env, config);

      console.log("Daily counter sent", {
        chatId: config.chatId,
        date: today,
        day
      });
    } catch (error) {
      console.error("Daily counter delivery failed", config.chatId, error);
    }
  }

  // Reminders are independent of the daily counter and use Asia/Tehran.
  await sendDueReminders(env, configs, now);
  await sendDueBirthdaysAndEvents(env, configs, now);
}

// Stage 9: Separate quotas for spontaneous participation and direct AI replies
// -------------------------
// Worker entry point
// -------------------------

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!env.BOT_TOKEN || !env.WEBHOOK_SECRET || !env.DB || !/^\d{5,20}$/.test(String(env.BOT_OWNER_ID || ""))) {
      return new Response(
        "Worker configuration incomplete: set BOT_TOKEN, WEBHOOK_SECRET, BOT_OWNER_ID and DB binding.",
        { status: 500 }
      );
    }

    // Webhook setup
    if (
      url.pathname === "/setup" &&
      request.method === "POST"
    ) {
      const authorization = request.headers.get("Authorization");

      if (authorization !== `Bearer ${env.WEBHOOK_SECRET}`) {
        return new Response(
          "Unauthorized",
          { status: 401 }
        );
      }

      if (!/^[A-Za-z0-9_-]{1,256}$/.test(env.WEBHOOK_SECRET)) {
        return new Response(
          "WEBHOOK_SECRET must contain only letters, numbers, _ or -",
          { status: 400 }
        );
      }

      const webhookUrl = `${url.origin}/telegram`;

      const result = await telegram(env, "setWebhook", {
        url: webhookUrl,
        secret_token: env.WEBHOOK_SECRET,
        allowed_updates: ["message", "callback_query"],
        max_connections: 10,
        drop_pending_updates: false
      });

      return Response.json({
        success: true,
        webhook: webhookUrl,
        telegram: result,
        allowed_updates: ["message", "callback_query"]
      });
    }

    // Telegram webhook receiver
    if (
      url.pathname === "/telegram" &&
      request.method === "POST"
    ) {
      const secret = request.headers.get(
        "X-Telegram-Bot-Api-Secret-Token"
      );

      if (secret !== env.WEBHOOK_SECRET) {
        return new Response(
          "Unauthorized",
          { status: 401 }
        );
      }

      try {
        const update = await request.json();

        if (update.message) {
          // Warm the group configuration cache before the optional member registry.
          // In economy mode this lets ordinary messages bypass member-registry KV reads/writes.
          try { await requireBoundGroup(env, update.message); } catch (configError) { console.warn("Group config cache warmup failed:", String(configError?.message || configError)); }
          try {
            await registerKnownMember(env, update.message);          } catch (memberError) {
            // Member discovery must never prevent the bot's existing features from working.
            console.error("Known-member registry update failed:", memberError);
          }
          await handleMessage(env, update.message, update.update_id);
        }

        if (update.callback_query) {
          await handleCallback(env, update.callback_query);
        }

        return new Response("OK");

      } catch (error) {
        console.error("Webhook error:", {
          errorName: String(error?.name || "Error"),
          errorMessage: String(error?.message || error || "Unknown webhook error"),
          errorStack: String(error?.stack || "").slice(0, 2400)
        });

        return new Response(
          "Internal error",
          { status: 500 }
        );
      }
    }

    // Health check
    if (url.pathname === "/health") {
      return Response.json({
        status: "online",
        bot: "bi-marefati",
        stage: 35,
        kvEconomyMode: true,
        aiTokenBudgetMode: "compact",
        crossProviderFallbackDefault: false,
        kvEconomyModeDescription: "Caches group configuration; economy mode keeps permanent nickname lookups for the current speaker/replied-to member while skipping free-form member notes and broader member lookups.",
        ownerAccessControl: true,
        perMemberMemory: true,
        ownerNicknameManagement: true,
        statusDashboard: true,
        schedulerHeartbeat: true,
        groupBotManagers: true,
        ownerConfigured: Boolean(env.BOT_OWNER_ID),
        aiDiagnostics: true,
        openRouterEmptyResponseFallback: true,
        reasoningBudgetControl: true,
        multiGroup: true,
        inlineMenu: true,
        reminders: true,
        birthdays: true,
        groupEvents: true,
        knownMemberRegistry: true,
        conversationalInteraction: true,
        interactionControls: true,
        aiToneProfiles: true,
        availableAiToneProfiles: Object.keys(AI_TONE_PROFILES),
        aiIntegration: Boolean(env.OPENROUTER_API_KEY || env.MANAGEIT_API_KEY || env.GEMINI_API_KEY),
        aiQueueProducerBinding: Boolean(env.AI_QUEUE && typeof env.AI_QUEUE.send === "function"),
        aiQueueConsumerHandler: true,
        aiQueueMode: env.AI_QUEUE && typeof env.AI_QUEUE.send === "function" ? "queued" : "inline-fallback",
        aiQueueProviderConcurrency: AI_QUEUE_PROVIDER_LIMITS,
        defaultAiProvider: "OpenRouter",
        providerSelection: true,
        supportedAiProviders: ["OpenRouter", "ManageIt", "Google Gemini"],
        openRouterPrimaryConfigured: Boolean(env.OPENROUTER_API_KEY),
        manageItAvailable: Boolean(env.MANAGEIT_API_KEY),
        geminiAvailable: Boolean(env.GEMINI_API_KEY),
        defaultOpenRouterModel: OPENROUTER_DEFAULT_MODEL,
        defaultManageItModel: MANAGEIT_DEFAULT_MODEL,
        defaultGeminiModel: GEMINI_DEFAULT_MODEL,
        openRouterModelFallbacks: OPENROUTER_MAX_MODEL_FALLBACKS,
        providerFallbackDelayMs: PROVIDER_FALLBACK_DELAY_MS,
        aiModelSelection: true,
        aiModelCatalog: "OpenRouter and Google Gemini live model APIs with KV cache",
        autoParticipation: true,
        smartParticipation: true,
        smartParticipationDefault: true,
        liveMessageReactions: true,
        behaviorModes: Object.keys(AI_BEHAVIOR_MODES),
        aiAnalyticsDashboard: true,
        dailyAnalyticsPrivacySafe: true,
        autoParticipationDefault: false,
        autoParticipationChanceOptions: AI_AUTO_REPLY_CHANCES,
        autoParticipationMaxAttemptsPerGroupPerDay: AI_AUTO_GROUP_DAILY_LIMIT,
        randomMessagesPerDayOptions: [0, 5, 7, 10],
        autoParticipationGlobalLimit: "unlimited",
        autoParticipationLimitsSeparate: true,
        directCallDailyLimit: "unlimited",
        directCallCooldown: "none",
        openRouterModelsRefreshable: true,
        openRouterModelsRefreshIntervalHours: OPENROUTER_MODEL_CACHE_TTL_MS / 3600000,
        geminiModelCatalog: "Google Gemini OpenAI-compatible models API with KV cache",
        geminiModelsRefreshable: true,
        geminiModelsRefreshIntervalHours: GEMINI_MODEL_CACHE_TTL_MS / 3600000,
        reminderTimezone: TEHRAN_TZ,
        calendar: "jalali"
      });
    }

    return new Response("Bi Marefati Bot is running.");
  },

  async queue(batch, env) {
    try {
      await processAIQueueBatch(batch, env);
    } catch (error) {
      console.error("AI queue batch handler failed:", {
        errorName: String(error?.name || "Error"),
        errorMessage: String(error?.message || error),
        errorStack: String(error?.stack || "").slice(0, 1800)
      });
      throw error;
    }
  },

  async scheduled(controller, env) {
    try {
      await scheduledTask(controller, env);
    } catch (error) {
      console.error("Scheduled task failed:", error);
      throw error;
    }
  }
};
