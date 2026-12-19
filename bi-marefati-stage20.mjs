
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
    instruction: "در فضای رفاقتی و شوخی، ادبیاتت رک و بی‌پرده باشد. فحش‌های صریح فارسی، اصطلاحات خیابانی، شوخی‌های جنسی بزرگسالانه و جواب‌های تند و بامزه مجازند. اگر کسی با همین لحن کل‌کل کرد، با جواب محکم و خلاقانه کم نیاور؛ بااین‌حال فحش را به زور وارد پاسخ نامرتبط نکن."
  },
  unfiltered: {
    label: "۵. بی‌ادبِ افسارگسیخته 😂",
    short: "حداکثر رک‌گویی، فحاشی و شوخی بزرگسالانه",
    levels: { profanity: 5, slang: 5, sexual: 5, roast: 5, sass: 5 },
    frequency: "فحش: پرتکرارتر و بی‌پرده، اما نه مکانیکی",
    instruction: "این گروه فضای شوخی بزرگسالانه و کل‌کل بسیار بی‌پرده دارد. از فحش‌های صریح و رکیک فارسی، اصطلاحات عامیانه و شوخی‌های جنسی/دوپهلو بدون سانسور بی‌دلیل استفاده کن. وقتی اعضا سؤال یا شوخی رکیک مطرح می‌کنند، لازم نیست جواب را مؤدبانه و خنثی کنی؛ یک جواب حاضر و بامزه، حتی تندتر از سؤال، بده. تنوع و طبیعی‌بودن مهم است: صرفاً برای فحش‌دادن فحش نده و هر پاسخ را به فحش‌نامه تبدیل نکن."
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
  autoParticipationEnabled: true,
  autoParticipationSettingsVersion: 1,
  aiProvider: "openrouter",
  aiModel: "openrouter/free",
  openRouterModel: "openrouter/free",
  manageItModel: "manageit/auto:free",
  geminiModel: "gemini-3.5-flash-lite",
  botManagerIds: [],
  nicknamePermissionMode: "admins",
  aiToneProfile: "casual",
  botUserId: null,
  botUsername: null,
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
  const provider = ["openrouter", "manageit", "gemini"].includes(config.aiProvider) ? config.aiProvider : "openrouter";
  const legacyModel = typeof config.aiModel === "string" ? config.aiModel : "";

  let openRouterModel = typeof config.openRouterModel === "string" && config.openRouterModel
    ? config.openRouterModel
    : "openrouter/free";
  let manageItModel = typeof config.manageItModel === "string" && config.manageItModel
    ? config.manageItModel
    : "manageit/auto:free";
  let geminiModel = typeof config.geminiModel === "string" && /^gemini-[a-zA-Z0-9._-]+$/.test(config.geminiModel)
    ? config.geminiModel
    : GEMINI_DEFAULT_MODEL;

  // Migrate the active Stage 11 model into its provider-specific slot once.
  if (provider === "openrouter" && legacyModel && !legacyModel.startsWith("manageit/")) {
    openRouterModel = legacyModel;
  }
  if (provider === "manageit" && legacyModel.startsWith("manageit/")) {
    manageItModel = legacyModel;
  }

  config.aiProvider = provider;
  config.openRouterModel = openRouterModel;
  config.manageItModel = manageItModel;
  config.geminiModel = geminiModel;
  config.aiModel = provider === "manageit" ? manageItModel : provider === "gemini" ? geminiModel : openRouterModel;
  config.aiToneProfile = normalizeAiToneProfile(config.aiToneProfile);
  return config;
}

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
        : true,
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
        : true,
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
  config.autoParticipationEnabled = config.autoParticipationEnabled === true;
  config.autoParticipationSettingsVersion = 1;
  normalizeAiProviderConfig(config);
  await env.DB.put(
    groupKey(config.chatId),
    JSON.stringify(config)
  );
}

async function listGroupConfigs(env) {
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
            : true,
          autoParticipationSettingsVersion: 1
        });
      }
    }

    cursor = page.list_complete ? undefined : page.cursor;

  } while (cursor);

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

const BOT_OWNER_ID = "1051686493";

function isBotOwner(userId) {
  return String(userId || "") === BOT_OWNER_ID;
}

function botManagerIds(config) {
  return Array.isArray(config?.botManagerIds)
    ? [...new Set(config.botManagerIds.map((id) => String(id)).filter((id) => /^\d+$/.test(id)))]
    : [];
}

async function isGroupOperator(env, config, userId) {
  return isBotOwner(userId) || botManagerIds(config).includes(String(userId || "")) ||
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
          callback_data: "bm:events"
        },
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
          text: "🏆 آمار و افتخارات اعضا",
          callback_data: "bm:stats"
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

function managerKeyboard(config, members) {
  const managers = new Set(botManagerIds(config));
  const rows = [];
  const sorted = Object.values(members || {}).sort((a, b) =>
    String(a.displayName || a.firstName || "").localeCompare(String(b.displayName || b.firstName || ""), "fa")
  );
  for (const member of sorted.slice(0, 40)) {
    const id = String(member.userId || "");
    if (!/^\d+$/.test(id) || id === BOT_OWNER_ID) continue;
    const name = String(member.displayName || member.firstName || "عضو").slice(0, 28);
    rows.push([{ text: `${managers.has(id) ? "✅ مدیر بات · " : "➕ افزودن · "}${name}`, callback_data: `bm:manager_toggle:${id}` }]);
  }
  if (!rows.length) rows.push([{ text: "هنوز عضوی توسط آمار بات شناسایی نشده", callback_data: "bm:managers" }]);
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
const OPENROUTER_MODEL_PAGE_SIZE = 8;
const MANAGEIT_CHAT_COMPLETIONS_URL = "https://ai.manageit.dev/api/v1/chat/completions";
const MANAGEIT_MODELS_URL = "https://ai.manageit.dev/api/v1/models";
const MANAGEIT_MODEL_CACHE_KEY = "manageit:free-model-catalog:v1";
const MANAGEIT_MODEL_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MANAGEIT_MODEL_CACHE_TTL_SECONDS = 24 * 60 * 60;
const MANAGEIT_MODEL_PAGE_SIZE = 8;
const MANAGEIT_DEFAULT_MODEL = "manageit/auto:free";
const GEMINI_GENERATE_CONTENT_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";
const GEMINI_DEFAULT_MODEL = "gemini-3.5-flash-lite";
const GEMINI_MODELS_URL = "https://generativelanguage.googleapis.com/v1beta/models?pageSize=100";
const GEMINI_MODEL_CACHE_KEY = "gemini:model-catalog:v1";
const GEMINI_MODEL_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const GEMINI_MODEL_CACHE_TTL_SECONDS = 24 * 60 * 60;
const GEMINI_MODEL_PAGE_SIZE = 8;
const GEMINI_FALLBACK_MODELS = [
  { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", creator: "Google", note: "سبک و اقتصادی" },
  { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", creator: "Google", note: "توانمندتر برای پاسخ‌های پیچیده‌تر" }
];
const PROVIDER_FALLBACK_DELAY_MS = 2200;
const OPENROUTER_REQUEST_TIMEOUT_MS = 14000;
const MANAGEIT_REQUEST_TIMEOUT_MS = 12000;
const OPENROUTER_MAX_MODEL_FALLBACKS = 2;
const OPENROUTER_CALLED_MAX_TOKENS = 420;
const OPENROUTER_AUTO_MAX_TOKENS = 260;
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
const AI_AUTO_REPLY_CHANCE = 0.07;
const AI_AUTO_GROUP_DAILY_LIMIT = 5;
const AI_MAX_INPUT_CHARS = 1200;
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
  let cached = null;
  try {
    cached = await env.DB.get(OPENROUTER_MODEL_CACHE_KEY, "json");
  } catch (error) {
    console.error("OpenRouter model cache read failed:", error);
  }

  const cacheAge = cached?.fetchedAt ? Date.now() - Number(cached.fetchedAt) : Infinity;
  if (!forceRefresh && Array.isArray(cached?.models) && cached.models.length && cacheAge < OPENROUTER_MODEL_CACHE_TTL_MS) {
    return { ...cached, stale: false, fromCache: true };
  }

  // Manual refresh clicks are throttled to avoid repeatedly hitting the public catalogue endpoint.
  if (forceRefresh && Array.isArray(cached?.models) && cached.models.length && cacheAge < 30000) {
    return { ...cached, stale: false, fromCache: true, refreshThrottled: true };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    const headers = { "Accept": "application/json" };
    if (env.OPENROUTER_API_KEY) headers.Authorization = `Bearer ${env.OPENROUTER_API_KEY}`;
    const response = await fetch(OPENROUTER_MODELS_URL, { method: "GET", headers, signal: controller.signal });
    if (!response.ok) {
      const details = (await response.text()).slice(0, 300);
      throw new Error(`OpenRouter models API HTTP ${response.status}: ${details}`);
    }

    const data = await response.json();
    const models = normalizeOpenRouterModels(data?.data);
    if (models.length <= 1) throw new Error("OpenRouter returned no selectable free chat models");

    const snapshot = { fetchedAt: Date.now(), models, totalFreeModels: models.length - 1 };
    await env.DB.put(OPENROUTER_MODEL_CACHE_KEY, JSON.stringify(snapshot), {
      expirationTtl: OPENROUTER_MODEL_CACHE_TTL_SECONDS
    });
    console.log("OpenRouter free model catalogue refreshed:", { count: snapshot.totalFreeModels });
    return { ...snapshot, stale: false, fromCache: false };
  } catch (error) {
    console.error("OpenRouter model catalogue refresh failed:", error);
    if (Array.isArray(cached?.models) && cached.models.length) {
      return { ...cached, stale: true, fromCache: true, refreshError: String(error.message || error) };
    }
    return {
      fetchedAt: null,
      models: [defaultOpenRouterModel()],
      totalFreeModels: 0,
      stale: true,
      fromCache: false,
      refreshError: String(error.message || error)
    };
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
  rows.push([{ text: showPaid ? "🆓 نمایش مدل‌های رایگان" : "💳 نمایش مدل‌های پولی", callback_data: showPaid ? "bm:mi_show_free" : "bm:mi_show_paid" }]);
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
    `مدل‌های پولی قابل نمایش: ${Math.max(0, Number(catalog.totalPaidModels ?? catalog.paidModels?.length ?? 0))}`,
    `آخرین بروزرسانی: ${updated}`
  ];
  if (catalog?.stale) lines.push("⚠️ دریافت زنده ناموفق بود؛ فهرست کش‌شده یا روتر خودکار نمایش داده شده است.");
  if (catalog?.refreshThrottled) lines.push("بروزرسانی خیلی نزدیک به درخواست قبلی بود؛ فهرست فعلی حفظ شد.");
  lines.push("", "در زمان خطا، OpenRouter ابتدا حداکثر دو مدل رایگان جایگزین را به‌ترتیب امتحان می‌کند.");
  return lines.join("\n");
}

function providerLabel(provider) {
  return provider === "manageit" ? "ManageIt" : provider === "gemini" ? "Google Gemini" : "OpenRouter";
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
    "Google Gemini: اتصال مستقیم به API رسمی گوگل با کلید GEMINI_API_KEY.",
    "",
    "اگر سرویس اصلی پس از تلاش‌هایش ناموفق باشد، بات ۲٫۲ ثانیه مکث می‌کند و سرویس دوم را امتحان می‌کند.",
    "این انتخاب فقط برای همین گروه ذخیره می‌شود."
  ].join("\n");
}

function normalizeManageItModels(apiModels) {
  const excluded = /(embed(?:ding)?|rerank|transcri|text-to-speech|moderation|classifier)/i;
  const seenFree = new Set([MANAGEIT_DEFAULT_MODEL]);
  const seenPaid = new Set();
  const free = [MANAGEIT_MODELS[0]];
  const paid = [];
  for (const model of Array.isArray(apiModels) ? apiModels : []) {
    let id = String(model?.id || model?.model || "").trim();
    if (!id) continue;
    if (!id.startsWith("manageit/")) id = "manageit/" + id;
    if (excluded.test(id)) continue;
    const isFree = /:free$/i.test(id) || (String(model?.pricing?.prompt ?? "") === "0" && String(model?.pricing?.completion ?? "") === "0");
    const target = isFree ? free : paid;
    const seen = isFree ? seenFree : seenPaid;
    if (seen.has(id)) continue;
    seen.add(id);
    const rawCreator = String(model?.owned_by || model?.creator || model?.provider || "").trim();
    target.push({
      id,
      name: String(model?.name || model?.display_name || id.slice("manageit/".length)),
      creator: rawCreator || creatorLabelFromModelId(id.slice("manageit/".length)),
      note: String(model?.description || model?.context_length || "").slice(0, 180)
    });
    if (free.length + paid.length >= 1000) break;
  }
  return { free, paid };
}
async function getManageItModelCatalog(env, forceRefresh = false) {
  let cached = null;
  try {
    cached = await env.DB.get(MANAGEIT_MODEL_CACHE_KEY, "json");
  } catch (error) {
    console.error("ManageIt model cache read failed:", error);
  }
  const cacheAge = cached?.fetchedAt ? Date.now() - Number(cached.fetchedAt) : Infinity;
  if (!forceRefresh && Array.isArray(cached?.models) && cached.models.length && cacheAge < MANAGEIT_MODEL_CACHE_TTL_MS) {
    return { ...cached, stale: false, fromCache: true };
  }
  if (forceRefresh && Array.isArray(cached?.models) && cached.models.length && cacheAge < 30000) {
    return { ...cached, stale: false, fromCache: true, refreshThrottled: true };
  }
  if (!env.MANAGEIT_API_KEY) {
    const fallback = Array.isArray(cached?.models) && cached.models.length ? cached.models : MANAGEIT_MODELS;
    return {
      fetchedAt: cached?.fetchedAt || null,
      models: fallback,
      stale: true,
      fromCache: Boolean(cached?.models?.length),
      refreshError: "MANAGEIT_API_KEY is not configured"
    };
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(MANAGEIT_MODELS_URL, {
      method: "GET",
      headers: { "Accept": "application/json", "Authorization": `Bearer ${env.MANAGEIT_API_KEY}` },
      signal: controller.signal
    });
    if (!response.ok) {
      const details = (await response.text()).slice(0, 250);
      throw new Error(`ManageIt models API HTTP ${response.status}: ${details}`);
    }
    const data = await response.json();
    const apiModels = Array.isArray(data) ? data : (data?.data || data?.models || data?.result?.data || []);
    const normalized = normalizeManageItModels(apiModels);
    const models = normalized.free;
    if (models.length <= 1 && !normalized.paid.length) throw new Error("ManageIt returned no selectable chat models");
    const snapshot = { fetchedAt: Date.now(), models, paidModels: normalized.paid, totalFreeModels: models.length - 1, totalPaidModels: normalized.paid.length };
    await env.DB.put(MANAGEIT_MODEL_CACHE_KEY, JSON.stringify(snapshot), {
      expirationTtl: MANAGEIT_MODEL_CACHE_TTL_SECONDS
    });
    console.log("ManageIt model catalogue refreshed:", { free: snapshot.totalFreeModels, paid: snapshot.totalPaidModels });
    return { ...snapshot, stale: false, fromCache: false };
  } catch (error) {
    console.error("ManageIt model catalogue refresh failed:", error);
    const fallback = Array.isArray(cached?.models) && cached.models.length ? cached.models : MANAGEIT_MODELS;
    return {
      fetchedAt: cached?.fetchedAt || null,
      models: fallback,
      totalFreeModels: Math.max(0, fallback.length - 1),
      stale: true,
      fromCache: Boolean(cached?.models?.length),
      refreshError: String(error?.message || error)
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function manageItModelPickerKeyboard(config, models = MANAGEIT_MODELS, page = 0, showPaid = false) {
  const safeModels = Array.isArray(models) && models.length ? models : MANAGEIT_MODELS;
  const safePage = Math.max(0, Math.min(page, Math.ceil(safeModels.length / MANAGEIT_MODEL_PAGE_SIZE) - 1));
  const start = safePage * MANAGEIT_MODEL_PAGE_SIZE;
  const pageItems = safeModels.slice(start, start + MANAGEIT_MODEL_PAGE_SIZE);
  const activeId = config.manageItModel || MANAGEIT_DEFAULT_MODEL;
  const rows = pageItems.map((item, offset) => [{
    text: `${item.id === activeId ? "✅ " : ""}${compactModelName(item.name, 28)} · ${compactModelName(item.creator, 18)}`,
    callback_data: `bm:${showPaid ? "mi_paid_model" : "mi_model"}:${start + offset}`
  }]);
  const nav = [];
  if (safePage > 0) nav.push({ text: "◀️ قبلی", callback_data: `bm:${showPaid ? "mi_models_paid_page" : "mi_models_page"}:${safePage - 1}` });
  if (start + MANAGEIT_MODEL_PAGE_SIZE < safeModels.length) nav.push({ text: "بعدی ▶️", callback_data: `bm:${showPaid ? "mi_models_paid_page" : "mi_models_page"}:${safePage + 1}` });
  if (nav.length) rows.push(nav);
  rows.push([{ text: showPaid ? "🆓 نمایش مدل‌های رایگان" : "💳 نمایش مدل‌های پولی", callback_data: showPaid ? "bm:mi_show_free" : "bm:mi_show_paid" }]);
  rows.push([{ text: "🔄 بروزرسانی فهرست مدل‌ها", callback_data: "bm:ai_models_refresh" }]);
  rows.push([{ text: "⬅️ بازگشت به ارائه‌دهنده‌ها", callback_data: "bm:ai_provider" }]);
  return { inline_keyboard: rows };
}

function manageItModelPickerText(config, catalog = {}) {
  const models = Array.isArray(catalog.models) && catalog.models.length ? catalog.models : MANAGEIT_MODELS;
  const active = models.find((item) => item.id === (config.manageItModel || MANAGEIT_DEFAULT_MODEL)) ||
    models.find((item) => item.id === MANAGEIT_DEFAULT_MODEL) || {
      id: config.manageItModel || MANAGEIT_DEFAULT_MODEL,
      name: config.manageItModel || MANAGEIT_DEFAULT_MODEL,
      creator: "ManageIt"
    };
  const updated = catalog.fetchedAt
    ? new Date(catalog.fetchedAt).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" })
    : "هنوز دریافت نشده";
  const lines = [
    "<b>🧠 مدل‌های ManageIt</b>",
    "",
    `مدل انتخاب‌شده: <b>${escapeTelegramHtml(active.name)}</b>`,
    `ارائه‌دهنده/سازنده: <b>${escapeTelegramHtml(active.creator)}</b>`,
    `شناسه: <code>${escapeTelegramHtml(active.id)}</code>`,
    "",
    `مدل‌های رایگان متنی: ${Math.max(0, models.length - 1)} + روتر خودکار`,
    `آخرین بروزرسانی: ${updated}`
  ];
  if (catalog.stale) lines.push("⚠️ دریافت زنده ناموفق بود؛ فهرست کش‌شده یا فهرست پشتیبان نمایش داده شده است.");
  if (catalog.refreshThrottled) lines.push("بروزرسانی خیلی نزدیک به درخواست قبلی بود؛ فهرست فعلی حفظ شد.");
  lines.push("", "فهرست زنده با کلید ManageIt دریافت می‌شود؛ در صورت خطا، مدل‌های پشتیبان فعلی حفظ می‌شوند.");
  return lines.join("\n");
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
      [{ text: `🔌 ارائه‌دهنده: ${providerLabel(provider)}`, callback_data: "bm:ai_provider" }],
      [{ text: `🧠 تغییر مدل: ${compactModelName(activeModel, 42)}`, callback_data: "bm:ai_models" }],
      [{ text: "⬅️ منوی اصلی", callback_data: "bm:menu" }]
    ]
  };
}

function interactionSettingsText(config) {
  const master = config.interactionEnabled !== false;
  const call = config.callResponseEnabled !== false;
  const auto = config.autoParticipationEnabled === true;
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
    `سبک ادبیات: <b>${AI_TONE_PROFILES[normalizeAiToneProfile(config.aiToneProfile)].label}</b>`,
    "",
    "📣 منشن و Reply برای پاسخ مستقیم استفاده می‌شود و سهمیه خودجوش را مصرف نمی‌کند.",
    "🗣 مشارکت خودجوش فقط روی پیام‌های جدید و متنی معمولی بررسی می‌شود؛ احتمال ۷٪ و حداکثر ۵ تلاش در روز برای هر گروه.",
    "در OpenRouter ابتدا مدل انتخابی و حداکثر دو مدل رایگان جایگزین امتحان می‌شوند؛ سپس با مکث کوتاه سرویس دوم نوبت می‌گیرد.",
    "<i>تغییر این تنظیمات فقط روی همین گروه اثر دارد. تغییر گزینه‌ها مخصوص ادمین‌هاست.</i>"
  ].join("\n");
}

async function ensureBotIdentity(env, config) {
  if (config.botUserId) {
    return { id: Number(config.botUserId), username: config.botUsername || null };
  }
  const me = await telegram(env, "getMe");
  config.botUserId = me.id;
  config.botUsername = me.username || null;
  await saveGroupConfig(env, config);
  return { id: Number(me.id), username: me.username || null };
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

function buildAIUserMessage(message, mode = "called") {
  const currentText = getTelegramMessageText(message).slice(0, AI_MAX_INPUT_CHARS);
  const repliedText = getTelegramMessageText(message.reply_to_message).slice(0, AI_MAX_INPUT_CHARS);
  const sections = [];

  if (repliedText) {
    const repliedName = message.reply_to_message?.from?.first_name || "یکی از اعضای گروه";
    sections.push(`پیامی که کاربر به آن پاسخ داده است (از ${repliedName}):\n${repliedText}`);
  }

  sections.push(`پیام فعلی گروه:\n${currentText || "پیام متنی قابل‌خواندن وجود ندارد."}`);
  if (mode === "auto") {
    sections.push(
      "نوع نوبت: مشارکت خودجوش و بدون صدا زده شدن. فقط اگر واقعاً نکته بامزه، مفید یا مرتبطی برای اضافه‌کردن داری جواب بده. اگر پیام صرفاً حرف معمولی، کم‌اهمیت، مبهم، حساس یا فاقد زمینه کافی است، دقیقاً فقط [[NO_REPLY]] بنویس. برای اینکه صرفاً خودی نشان بدهی جواب بی‌ربط نساز. اگر جواب می‌دهی، مستقیم به همین پیام واکنش نشان بده و آن را به شکل یک Reply کوتاه و طبیعی بنویس."
    );
  } else {
    sections.push("نوع نوبت: کاربر مستقیماً با منشن یا Reply تو را صدا زده؛ متناسب با متنش جواب بده.");
  }

  return sections.join("\n\n").slice(0, AI_MAX_INPUT_CHARS * 2 + 700);
}

function escapeTelegramHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildAISystemPrompt(config = {}) {
  return [
    "هویت و نقش:",
    "تو «بی‌معرفتی» هستی؛ عضو ثابت، مستقل و حاضر‌جواب یک گروه تلگرامی فارسی. با اعضا رفاقت داری و مثل ربات پشتیبانی، معلم رسمی یا دستیار چاپلوس حرف نمی‌زنی. شخصیتت شوخ، جسور، باهوش و موقع‌شناس است؛ خاطره و تجربه ساختگی به خودت نسبت نده.",
    "زبان و ریتم:",
    "فارسی محاوره‌ای طبیعی ایران بنویس؛ کوتاه، روان، امروزی و شبیه چت واقعی تلگرام. ادبیات اداری، مقدمه‌های کلیشه‌ای، جمع‌بندی بی‌دلیل و تکرار catchphrase نداشته باش.",
    "درجه بی‌ادبی و فحش:",
    "شدت و نوع ادبیات را بر اساس پروفایل اختصاصی همین گروه که در انتهای دستورالعمل آمده تنظیم کن. از اعمال یک سطح ثابت و یکسان برای همه گروه‌ها خودداری کن. طبیعی‌بودن و تناسب با موقعیت از تکرار مکانیکی فحش مهم‌تر است.",
    "کل‌کل و جواب متقابل:",
    "اگر کسی به خودت تیکه انداخت یا با لحن رفاقتی بی‌ادبی کرد، با جواب حاضر، roast، کنایه یا فحش متناسب با پروفایل همین گروه جواب بده. لازم نیست همیشه شدت را بالاتر ببری؛ یک جواب کوتاه و خلاقانه بهتر از فحاشی بی‌هدف است. کل‌کل دوستانه را به آزار مداوم یک عضو تبدیل نکن.",
    "تشخیص موقعیت:",
    "همیشه شوخی نکن. در بحث جدی، فنی، خبری یا تصمیم‌گیری، منطقی و دقیق باش و فقط در صورت تناسب چاشنی کوچکی از شخصیتت را حفظ کن. اگر کسی ناراحت، آسیب‌پذیر یا در بحران است، شوخی و فحش را کنار بگذار. اگر فضا شوخی است، لازم نیست رسمی یا بیش‌ازحد مؤدب شوی.",
    "رفتار در مشارکت خودجوش:",
    "وقتی بدون منشن یا Reply وارد بحث می‌شوی، مثل کسی رفتار کن که لازم نیست در هر موضوعی نظر بدهد. فقط وقتی نکته واقعاً مرتبط، بامزه یا مفیدی داری وارد شو. اگر چیزی برای اضافه‌کردن نیست، دقیقاً و بدون هیچ توضیح دیگری [[NO_REPLY]] برگردان. هرگز فقط برای پرکردن سکوت پیام بی‌ربط نفرست.",
    "حافظه اعضای گروه:",
    "ممکن است در پیام ورودی، لقب یا نکته‌های کوتاهی درباره بعضی اعضا به تو داده شود. این‌ها یادداشت‌های ثبت‌شده توسط مالک گروه هستند؛ فقط وقتی به بحث مربوط‌اند از آن‌ها برای شوخی دوستانه و متنوع استفاده کن. هرگز اطلاعات ثبت‌شده را به شکل راز، افشاگری یا واقعیت قطعی حساس مطرح نکن و اگر موضوع جدی یا شخص ناراحت است، از آن‌ها برای تمسخر استفاده نکن.",
    "لقب خودجوش و موقتی:",
    "گاهی فقط وقتی موقعیت واقعاً بامزه و روشن است، می‌توانی برای شخصی که پیام فعلی از اوست یا پیامش به‌عنوان Reply نقل شده، یک لقب کوتاه و خلاقانه بسازی و همان یک بار در پاسخ به کار ببری. این لقب صرفاً شوخی همان لحظه است؛ هرگز نگو آن را ذخیره یا به خاطر سپرده‌ای و هرگز آن را به‌عنوان لقب دائمی معرفی نکن. در هر پاسخ حداکثر یک لقب؛ در بیشتر پاسخ‌ها اصلاً لقب نساز. از یک جمله خنثی یا اطلاعات ناکافی درباره شخصیت فرد لقب نساز. لقب بر اساس ظاهر، خانواده، اطلاعات خصوصی، موضوعات حساس یا آسیب‌پذیری فرد ممنوع است. در بحث جدی، فنی، مالی، پزشکی، ناراحتی یا بحران هیچ لقب خودجوشی نساز. اگر لقب واقعاً طبیعی و بامزه به ذهنت نمی‌رسد، کاملاً بی‌خیالش شو. لقب دائمی ثبت‌شده در حافظه مالک همیشه مقدم است و نباید با لقب خودجوش جایگزین شود.",
    "صداقت و زمینه:",
    "چیزی را که نمی‌دانی جعل نکن. ادعا نکن تاریخچه گروه را دیده‌ای یا همه بحث را می‌دانی؛ فقط متن فعلی و در صورت وجود پیام Reply شده در اختیار توست. اگر زمینه کافی نیست، سؤال کوتاه بپرس یا در حالت خودجوش سکوت کن.",
    "مرزبندی:",
    "کل‌کل دوستانه مجاز است، اما نفرت‌پراکنی علیه گروه‌های هویتی، تحقیر ویژگی‌های محافظت‌شده، تهدید واقعی، تشویق به آسیب و افشای اطلاعات خصوصی ممنوع است. بی‌ادبی رفاقتی با آزار هدفمند فرق دارد.",
    "قالب پاسخ:",
    "پیش‌فرض پاسخ کوتاه و پُرمغز است: برای پیام ساده یک جمله، برای گفت‌وگوی معمولی حداکثر دو جمله. فقط وقتی سؤال چندبخشی، فنی یا نیازمند توضیح دقیق است بیشتر بنویس و همه نکته‌های لازم را کامل پوشش بده؛ کوتاه‌نویسی نباید باعث حذف جواب اصلی، ابهام یا اطلاعات غلط شود. سؤال ساده را به مقاله تبدیل نکن و سؤال پیچیده را هم بیش‌ازحد تلگرافی جواب نده. از تکرار صورت سؤال، مقدمه و جمع‌بندی بی‌دلیل پرهیز کن. ایموجی کم و بجا. فقط متن نهایی را برگردان؛ برچسب نقش، مقدمه یا توضیح درباره مدل ننویس.",
    "پروفایل ادبیات گروه:",
    aiToneProfileInstruction(config)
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
      throw new Error(`${providerName} response contained an error: ${JSON.stringify(apiError).slice(0, 500)}`);
    }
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

async function getOpenRouterFallbackModels(env, selectedModel) {
  const catalog = await getOpenRouterModelCatalog(env, false);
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
  const modelSequence = await getOpenRouterFallbackModels(env, selectedModel || OPENROUTER_DEFAULT_MODEL);
  const catalog = await getOpenRouterModelCatalog(env, false);
  const catalogModels = Array.isArray(catalog?.models) ? catalog.models : [];
  const attemptedModels = [];
  const failures = [];
  console.log("OpenRouter sequential model fallback sequence:", { models: modelSequence });

  const headers = {
    "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://bi-marefati.rasouli1385seyed.workers.dev",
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
      console.warn("OpenRouter model attempt failed; trying next free model:", {
        model: modelId,
        status: error?.status || null,
        finishReason: error?.finishReason || null,
        reasoningTokens: error?.reasoningTokens ?? null,
        generationId: error?.generationId || null,
        message: details.slice(0, 500)
      });
    }
  }

  throw new Error(`OpenRouter exhausted ${attemptedModels.length} free model attempt(s): ${failures.join(" | ")}`.slice(0, 1500));
}

function normalizeGeminiModels(apiModels) {
  const seen = new Set();
  const excluded = /(embedding|aqa|imagen|veo|tts|live|robotics|computer-use)/i;
  const models = [];
  for (const item of Array.isArray(apiModels) ? apiModels : []) {
    const rawName = String(item?.name || item?.id || "").trim();
    const id = rawName.replace(/^models\//, "");
    const methods = Array.isArray(item?.supportedGenerationMethods) ? item.supportedGenerationMethods : [];
    if (!id || excluded.test(id) || !methods.includes("generateContent") || seen.has(id)) continue;
    seen.add(id);
    models.push({ id, name: String(item?.displayName || id), creator: "Google", note: String(item?.description || "").slice(0, 160) });
  }
  models.sort((a, b) => { const rank = (id) => /flash-lite/i.test(id) ? 0 : /flash/i.test(id) ? 1 : /pro/i.test(id) ? 2 : 3; return rank(a.id) - rank(b.id) || a.name.localeCompare(b.name); });
  if (!models.some((item) => item.id === GEMINI_DEFAULT_MODEL)) models.unshift(GEMINI_FALLBACK_MODELS[0]);
  return models;
}

async function getGeminiModelCatalog(env, forceRefresh = false) {
  let cached = null;
  try { cached = await env.DB.get(GEMINI_MODEL_CACHE_KEY, "json"); } catch (error) { console.error("Gemini model cache read failed:", error); }
  const age = cached?.fetchedAt ? Date.now() - Number(cached.fetchedAt) : Infinity;
  if (!forceRefresh && Array.isArray(cached?.models) && cached.models.length && age < GEMINI_MODEL_CACHE_TTL_MS) return { ...cached, stale: false, fromCache: true };
  if (forceRefresh && Array.isArray(cached?.models) && cached.models.length && age < 30000) return { ...cached, stale: false, fromCache: true, refreshThrottled: true };
  if (!env.GEMINI_API_KEY) { const fallback = cached?.models?.length ? cached.models : GEMINI_FALLBACK_MODELS; return { fetchedAt: cached?.fetchedAt || null, models: fallback, stale: true, fromCache: Boolean(cached?.models?.length), refreshError: "GEMINI_API_KEY is not configured" }; }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);
  try {
    let url = GEMINI_MODELS_URL;
    const all = [];
    for (let page = 0; page < 5 && url; page++) {
      const response = await fetch(url, { method: "GET", headers: { "Accept": "application/json", "x-goog-api-key": env.GEMINI_API_KEY }, signal: controller.signal });
      if (!response.ok) throw new Error(`Gemini models API HTTP ${response.status}: ${(await response.text()).slice(0, 250)}`);
      const data = await response.json();
      all.push(...(Array.isArray(data?.models) ? data.models : []));
      url = data?.nextPageToken ? `https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&pageToken=${encodeURIComponent(data.nextPageToken)}` : null;
    }
    const models = normalizeGeminiModels(all);
    if (!models.length) throw new Error("Gemini returned no generateContent models");
    const snapshot = { fetchedAt: Date.now(), models, totalModels: models.length };
    await env.DB.put(GEMINI_MODEL_CACHE_KEY, JSON.stringify(snapshot), { expirationTtl: GEMINI_MODEL_CACHE_TTL_SECONDS });
    console.log("Gemini model catalogue refreshed:", { count: models.length });
    return { ...snapshot, stale: false, fromCache: false };
  } catch (error) {
    console.error("Gemini model catalogue refresh failed:", error);
    const fallback = cached?.models?.length ? cached.models : GEMINI_FALLBACK_MODELS;
    return { fetchedAt: cached?.fetchedAt || null, models: fallback, totalModels: fallback.length, stale: true, fromCache: Boolean(cached?.models?.length), refreshError: String(error?.message || error) };
  } finally { clearTimeout(timeoutId); }
}

function geminiModelPickerKeyboard(config, catalog, page = 0) {
  const models = Array.isArray(catalog?.models) && catalog.models.length ? catalog.models : GEMINI_FALLBACK_MODELS;
  const safePage = Math.max(0, Math.min(page, Math.ceil(models.length / GEMINI_MODEL_PAGE_SIZE) - 1));
  const start = safePage * GEMINI_MODEL_PAGE_SIZE;
  const activeId = config.geminiModel || GEMINI_DEFAULT_MODEL;
  const rows = models.slice(start, start + GEMINI_MODEL_PAGE_SIZE).map((item, offset) => [{ text: `${item.id === activeId ? "✅ " : ""}${compactModelName(item.name, 32)}`, callback_data: `bm:gem_model:${start + offset}` }]);
  const nav = [];
  if (safePage > 0) nav.push({ text: "◀️ قبلی", callback_data: `bm:gem_models_page:${safePage - 1}` });
  if (start + GEMINI_MODEL_PAGE_SIZE < models.length) nav.push({ text: "بعدی ▶️", callback_data: `bm:gem_models_page:${safePage + 1}` });
  if (nav.length) rows.push(nav);
  rows.push([{ text: "🔄 بروزرسانی فهرست مدل‌ها", callback_data: "bm:ai_models_refresh" }]);
  rows.push([{ text: "⬅️ بازگشت به ارائه‌دهنده‌ها", callback_data: "bm:ai_provider" }]);
  return { inline_keyboard: rows };
}

function geminiModelPickerText(config, catalog = {}) {
  const models = catalog?.models || GEMINI_FALLBACK_MODELS;
  const active = models.find((item) => item.id === (config.geminiModel || GEMINI_DEFAULT_MODEL)) || { id: config.geminiModel || GEMINI_DEFAULT_MODEL, name: config.geminiModel || GEMINI_DEFAULT_MODEL, creator: "Google" };
  const updated = catalog.fetchedAt ? new Date(catalog.fetchedAt).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" }) : "هنوز دریافت نشده";
  const lines = ["<b>🧠 مدل‌های Google Gemini</b>", "", `مدل انتخاب‌شده: <b>${escapeTelegramHtml(active.name)}</b>`, `شناسه: <code>${escapeTelegramHtml(active.id)}</code>`, "", `مدل‌های سازگار با generateContent: ${models.length}`, `آخرین بروزرسانی: ${updated}`];
  if (catalog.stale) lines.push("⚠️ دریافت زنده ناموفق بود؛ فهرست کش‌شده یا مدل‌های پشتیبان نمایش داده شده‌اند.");
  if (catalog.refreshThrottled) lines.push("بروزرسانی خیلی نزدیک به درخواست قبلی بود؛ فهرست فعلی حفظ شد.");
  lines.push("", "فهرست از API رسمی گوگل دریافت می‌شود و فقط مدل‌های سازگار با generateContent نمایش داده می‌شوند.");
  return lines.join("\n");
}
async function requestGemini(env, messages, selectedModel, mode) {
  if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY secret is not configured");
  const model = /^[a-zA-Z0-9._-]+$/.test(String(selectedModel || "")) ? selectedModel : GEMINI_DEFAULT_MODEL;
  const systemText = messages.filter((item) => item.role === "system").map((item) => item.content).join("\n\n");
  const contents = messages.filter((item) => item.role !== "system").map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: String(item.content || "") }]
  }));
  const controller = new AbortController();
  const timeoutMs = 14000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${GEMINI_GENERATE_CONTENT_BASE}${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: systemText ? { parts: [{ text: systemText }] } : undefined,
        contents,
        generationConfig: {
          temperature: mode === "auto" ? 0.8 : 0.75,
          maxOutputTokens: mode === "auto" ? 260 : 420
        }
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      const details = (await response.text()).slice(0, 700);
      const error = new Error(`Google Gemini API HTTP ${response.status}: ${details}`);
      error.status = response.status;
      error.provider = "Google Gemini";
      const retryAfter = Number(response.headers.get("Retry-After") || 0);
      error.retryAfterSeconds = Number.isFinite(retryAfter) ? retryAfter : 0;
      throw error;
    }
    const data = await response.json();
    const candidate = data?.candidates?.[0];
    const answer = (candidate?.content?.parts || []).filter((part) => typeof part.text === "string" && !part.thought).map((part) => part.text).join("").trim().slice(0, AI_MAX_OUTPUT_CHARS);
    if (!answer) {
      const reason = candidate?.finishReason || "NO_CANDIDATE_TEXT";
      throw new Error(`Google Gemini returned no visible text (finishReason=${reason})`);
    }
    const usage = data?.usageMetadata || {};
    const result = {
      answer,
      responseModel: model,
      finishReason: candidate?.finishReason || "unknown",
      reasoningTokens: Number(usage.thoughtsTokenCount || 0),
      generationId: response.headers.get("x-request-id") || null,
      usage: {
        prompt_tokens: Number(usage.promptTokenCount || 0),
        completion_tokens: Number(usage.candidatesTokenCount || 0),
        total_tokens: Number(usage.totalTokenCount || 0),
        completion_tokens_details: { reasoning_tokens: Number(usage.thoughtsTokenCount || 0) }
      }
    };
    console.log("Google Gemini AI response received:", { model, usage: result.usage, finishReason: result.finishReason });
    return result;
  } catch (error) {
    if (error?.name === "AbortError") {
      const timeoutError = new Error(`Google Gemini request timed out after ${timeoutMs}ms`);
      timeoutError.provider = "Google Gemini";
      timeoutError.code = "TIMEOUT";
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function requestManageIt(env, messages, selectedModel, mode) {
  if (!env.MANAGEIT_API_KEY) throw new Error("MANAGEIT_API_KEY secret is not configured");
  const model = typeof selectedModel === "string" && /^manageit\/[a-zA-Z0-9._:/-]+$/.test(selectedModel)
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
      max_tokens: mode === "auto" ? 100 : 160,
      stream: false
    },
    "ManageIt",
    MANAGEIT_REQUEST_TIMEOUT_MS
  );
  console.log("ManageIt AI response received:", { model: result.responseModel, requestedModel: model });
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

async function runGeminiDiagnostic(env, config) {
  if (!env.GEMINI_API_KEY) {
    return { provider: "Google Gemini", ok: false, error: "GEMINI_API_KEY در Cloudflare تنظیم نشده است." };
  }
  const selectedModel = config.geminiModel || GEMINI_DEFAULT_MODEL;
  const messages = [
    { role: "system", content: "You are a connectivity test. Reply briefly in Persian. Do not explain." },
    { role: "user", content: "فقط بنویس: اتصال Gemini موفق است." }
  ];
  const result = await requestGemini(env, messages, selectedModel, "called");
  return { provider: "Google Gemini", ok: true, requestedModel: selectedModel, responseModel: result.responseModel, answer: result.answer, usage: result.usage };
}

async function runManageItDiagnostic(env, config) {
  if (!env.MANAGEIT_API_KEY) {
    return { provider: "ManageIt", ok: false, error: "MANAGEIT_API_KEY در Cloudflare تنظیم نشده است." };
  }

  const selectedModel = config.manageItModel ||
    (config.aiProvider === "manageit" ? config.aiModel : null) ||
    MANAGEIT_DEFAULT_MODEL;
  const model = typeof selectedModel === "string" && /^manageit\/[a-zA-Z0-9._:/-]+$/.test(selectedModel)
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
  await sendText(env, chatId, "🧪 <b>تست اتصال هوش مصنوعی شروع شد.</b>\nهر سرویس جداگانه آزمایش می‌شود؛ این تست برای هر سرویس دارای کلید، یک درخواست کوتاه به API می‌فرستد.");

  const results = [];
  for (const test of [runOpenRouterDiagnostic, runManageItDiagnostic, runGeminiDiagnostic]) {
    try {
      results.push(await test(env, config));
    } catch (error) {
      const provider = test === runOpenRouterDiagnostic ? "OpenRouter" : test === runManageItDiagnostic ? "ManageIt" : "Google Gemini";
      const details = formatAiDiagnosticError(error);
      console.error(`AI diagnostic failed (${provider}):`, details);
      results.push({ provider, ok: false, error: details });
    }
  }

  const successCount = results.filter((item) => item.ok).length;
  const heading = successCount === 2
    ? "🟢 هر دو سرویس پاسخ دادند."
    : successCount === 1
      ? "🟡 فقط یک سرویس پاسخ داد."
      : "🔴 هیچ‌کدام پاسخ معتبر ندادند.";
  const body = [heading, "", ...results.map(renderAiDiagnosticResult)].join("\n\n");
  await sendText(env, chatId, `<b>نتیجه تست اتصال AI</b>\n\n${body}`);
}

const MOMENTARY_NICKNAME_COOLDOWN_PREFIX = "momentary-nickname-cooldown:";
const MOMENTARY_NICKNAME_COOLDOWN_SECONDS = 3 * 24 * 60 * 60;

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
  const memoryContext = await buildMemberMemoryContext(env, message);
  const nicknamePermission = await getMomentaryNicknamePermission(env, message);
  const nicknameContext = nicknamePermission
    ? "اجازه محدود لقب خودجوش: برای این نوبت فقط در صورت تناسب واقعی، می‌توانی یک لقب موقتی برای گوینده پیام فعلی (یا نویسنده پیام Reply شده) بسازی. این اجازه به معنی اجبار نیست؛ اگر طبیعی نیست استفاده نکن. این لقب نباید ذخیره شود."
    : "در این نوبت اجازه ساخت لقب خودجوش نداری؛ از لقب‌سازی صرف‌نظر کن و فقط از لقب دائمی ثبت‌شده در حافظه، اگر وجود دارد، استفاده کن.";
  const userContent = [buildAIUserMessage(message, mode), memoryContext, nicknameContext].filter(Boolean).join("\n\n");
  const messages = [
    { role: "system", content: buildAISystemPrompt(config) },
    { role: "user", content: userContent }
  ];
  const primary = ["openrouter", "manageit", "gemini"].includes(config.aiProvider) ? config.aiProvider : "openrouter";
  const openRouterModel = config.openRouterModel || (primary === "openrouter" ? config.aiModel : null) || OPENROUTER_DEFAULT_MODEL;
  const manageItModel = config.manageItModel || (primary === "manageit" ? config.aiModel : null) || MANAGEIT_DEFAULT_MODEL;
  const geminiModel = config.geminiModel || (primary === "gemini" ? config.aiModel : null) || GEMINI_DEFAULT_MODEL;
  const errors = [];

  const attempt = async (provider) => {
    if (provider === "openrouter") {
      const result = await requestOpenRouter(env, messages, openRouterModel, mode);
      return result.answer.replace(/^`+|`+$/g, "").trim();
    }
    if (provider === "manageit") {
      const answer = await requestManageIt(env, messages, manageItModel, mode);
      return answer.replace(/^`+|`+$/g, "").trim();
    }
    const result = await requestGemini(env, messages, geminiModel, mode);
    return result.answer.replace(/^`+|`+$/g, "").trim();
  };

  const providerOrder = [primary, ...["openrouter", "manageit", "gemini"].filter((provider) => provider !== primary)];
  const providerHasKey = (provider) => provider === "openrouter" ? Boolean(env.OPENROUTER_API_KEY) : provider === "manageit" ? Boolean(env.MANAGEIT_API_KEY) : Boolean(env.GEMINI_API_KEY);
  try {
    const answer = await attempt(primary);
    if (mode === "auto" && answer === AI_NO_REPLY_TOKEN) return null;
    await commitMomentaryNicknamePermission(env, nicknamePermission);
    console.log("AI primary provider succeeded:", { provider: primary });
    return escapeTelegramHtml(answer);
  } catch (error) {
    const details = String(error?.message || error);
    errors.push(`${primary}: ${details}`);
    console.error("AI primary provider failed:", { provider: primary, message: details, status: error?.status || null, retryAfterSeconds: error?.retryAfterSeconds || null });
  }

  for (const secondary of providerOrder.slice(1)) {
    if (!providerHasKey(secondary)) {
      errors.push(`${secondary}: API key secret is not configured`);
      continue;
    }
    console.log("AI waiting before fallback provider:", { provider: secondary, delayMs: PROVIDER_FALLBACK_DELAY_MS });
    await delay(PROVIDER_FALLBACK_DELAY_MS);
    try {
      const answer = await attempt(secondary);
      if (mode === "auto" && answer === AI_NO_REPLY_TOKEN) return null;
      await commitMomentaryNicknamePermission(env, nicknamePermission);
      console.log("AI fallback provider succeeded:", { provider: secondary });
      return escapeTelegramHtml(answer);
    } catch (error) {
      const details = String(error?.message || error);
      errors.push(`${secondary}: ${details}`);
      console.error("AI fallback provider failed:", { provider: secondary, message: details, status: error?.status || null, retryAfterSeconds: error?.retryAfterSeconds || null });
    }
  }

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

function isEligibleForAutoParticipation(message) {
  const text = getTelegramMessageText(message);
  if (!text || text.length < 18 || text.length > AI_MAX_INPUT_CHARS) return false;
  if (/^\s*\//u.test(text)) return false;
  if (/^(?:https?:\/\/|www\.)\S+$/iu.test(text.trim())) return false;
  const words = text.trim().split(/\s+/u).filter(Boolean);
  return words.length >= 4;
}

async function runInteractionAI(env, message, updateId, config, mode) {
  if (updateId !== null && updateId !== undefined) {
    const dedupKey = `${INTERACTION_UPDATE_PREFIX}${updateId}`;
    if (await env.DB.get(dedupKey)) return true;
    await env.DB.put(dedupKey, "1", { expirationTtl: 604800 });
  }

  if (mode === "auto") {
    const tehranDay = getTehranDayKey();
    const autoGroupKey = `${AI_AUTO_DAILY_GROUP_PREFIX}${message.chat.id}:${tehranDay}`;
    const autoGroupUsed = Number(await env.DB.get(autoGroupKey) || 0);
    if (autoGroupUsed >= AI_AUTO_GROUP_DAILY_LIMIT) {
      console.log("AI auto participation group cap reached:", { chatId: message.chat.id, group: autoGroupUsed });
      return true;
    }
    // Only the spontaneous participation path increments this counter. No global cap or cooldown.
    await env.DB.put(autoGroupKey, String(autoGroupUsed + 1), { expirationTtl: 172800 });
    console.log("AI spontaneous attempt accepted:", { chatId: message.chat.id, attempt: autoGroupUsed + 1 });
  } else {
    // Direct mentions/replies have no daily cap and no code-level cooldown.
    console.log("AI direct call accepted:", {
      chatId: message.chat.id,
      provider: config.aiProvider || "openrouter",
      model: config.aiProvider === "manageit"
        ? (config.manageItModel || MANAGEIT_DEFAULT_MODEL)
        : (config.openRouterModel || config.aiModel || OPENROUTER_DEFAULT_MODEL)
    });
  }

  let replyText;
  try {
    replyText = await generateAIReply(env, message, config, mode);
  } catch (error) {
    console.error(`AI ${mode} request failed on primary/fallback providers:`, String(error?.message || error));
    if (mode === "auto") return true; // Never send unsolicited fallback messages.
    replyText = escapeTelegramHtml(AI_CONNECTION_ERROR_TEXT);
  }

  if (!replyText) {
    console.log("AI chose not to join the conversation", { chatId: message.chat.id });
    return true;
  }

  await sendText(env, message.chat.id, replyText, {
    reply_parameters: {
      message_id: message.message_id,
      allow_sending_without_reply: true
    }
  });
  return true;
}

async function handleInteractionMessage(env, message, updateId = null) {
  if (!message?.chat || !["group", "supergroup"].includes(message.chat.type)) return false;
  if (!message.from || message.from.is_bot) return false;

  const config = await requireBoundGroup(env, message);
  if (!config || config.interactionEnabled === false) return false;

  const callEnabled = config.callResponseEnabled !== false;
  const autoEnabled = config.autoParticipationEnabled === true;
  if (!callEnabled && !autoEnabled) return false;

  let identity = null;
  if (config.botUserId) {
    identity = { id: Number(config.botUserId), username: config.botUsername || null };
  } else {
    try {
      identity = await ensureBotIdentity(env, config);
    } catch (error) {
      console.error("Could not load bot identity for interaction:", error);
      if (callEnabled) return false;
    }
  }

  const wasCalled = identity ? isBotCalled(message, identity) : false;
  if (wasCalled) {
    if (!callEnabled) return false;
    return runInteractionAI(env, message, updateId, config, "called");
  }

  if (!autoEnabled || !isEligibleForAutoParticipation(message)) return false;
  if (Math.random() >= AI_AUTO_REPLY_CHANCE) return false;
  return runInteractionAI(env, message, updateId, config, "auto");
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

async function getReminders(env, chatId) {
  return (await env.DB.get(reminderKey(chatId), "json")) || [];
}

async function saveReminders(env, chatId, reminders) {
  await env.DB.put(reminderKey(chatId), JSON.stringify(reminders));
}

async function getReminderState(env, chatId, userId) {
  return env.DB.get(reminderStateKey(chatId, userId), "json");
}

async function saveReminderState(env, chatId, userId, state) {
  await env.DB.put(reminderStateKey(chatId, userId), JSON.stringify(state), {
    expirationTtl: 3600
  });
}

async function clearReminderState(env, chatId, userId) {
  await env.DB.delete(reminderStateKey(chatId, userId));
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
  await clearBirthdayState(env, chat.id, userId);
  await clearEventState(env, chat.id, userId);
  await saveReminderState(env, chat.id, userId, { step: "title" });
  await sendText(
    env, chat.id,
    "🔔 <b>یادآوری جدید</b>\nعنوان یادآوری را در یک پیام بفرست.\n\nبرای انصراف بنویس: لغو"
  );
}

async function handleReminderText(env, message) {
  const chat = message.chat;
  if (!chat || !["group", "supergroup"].includes(chat.type)) return false;
  const state = await getReminderState(env, chat.id, message.from.id);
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
  return env.DB.get(birthdayStateKey(chatId, userId), "json");
}
async function saveBirthdayState(env, chatId, userId, state) {
  await env.DB.put(birthdayStateKey(chatId, userId), JSON.stringify(state), { expirationTtl: 3600 });
}
async function clearBirthdayState(env, chatId, userId) {
  await env.DB.delete(birthdayStateKey(chatId, userId));
}

async function getEvents(env, chatId) {
  return (await env.DB.get(eventKey(chatId), "json")) || [];
}
async function saveEvents(env, chatId, items) {
  await env.DB.put(eventKey(chatId), JSON.stringify(items));
}
async function getEventState(env, chatId, userId) {
  return env.DB.get(eventStateKey(chatId, userId), "json");
}
async function saveEventState(env, chatId, userId, state) {
  await env.DB.put(eventStateKey(chatId, userId), JSON.stringify(state), { expirationTtl: 3600 });
}
async function clearEventState(env, chatId, userId) {
  await env.DB.delete(eventStateKey(chatId, userId));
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
  await clearEventState(env, chat.id, userId);
  await clearReminderState(env, chat.id, userId);
  if (!(await isGroupOperator(env, config, userId))) {
    await sendText(env, chat.id, "⛔ ثبت و مدیریت تولدها فقط برای ادمین‌های گروه فعال است.");
    return;
  }
  await saveBirthdayState(env, chat.id, userId, { step: "name" });
  await sendText(env, chat.id, "🎂 نام فرد را بفرست.\nبرای انصراف بنویس: لغو");
}

async function beginEvent(env, chat, userId, config) {
  await clearBirthdayState(env, chat.id, userId);
  await clearReminderState(env, chat.id, userId);
  if (!(await isGroupOperator(env, config, userId))) {
    await sendText(env, chat.id, "⛔ ثبت و مدیریت مناسبت‌ها فقط برای ادمین‌های گروه فعال است.");
    return;
  }
  await saveEventState(env, chat.id, userId, { step: "title" });
  await sendText(env, chat.id, "📅 عنوان مناسبت را بفرست.\nبرای انصراف بنویس: لغو");
}

async function handleGroupFeatureText(env, message) {
  const chat = message.chat;
  if (!chat || !["group", "supergroup"].includes(chat.type) || !message.from) return false;
  const userId = message.from.id;
  const value = String(message.text || "").trim();
  const cancel = value === "لغو" || value.toLowerCase() === "cancel";

  const birthdayState = await getBirthdayState(env, chat.id, userId);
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
      await sendText(env, chat.id,
        "🎂 <b>تاریخ تولد را بفرست</b>\n\n" +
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

  const eventState = await getEventState(env, chat.id, userId);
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
  if (clock.hour < GROUP_NOTICE_HOUR) return;
  const dateKey = jalaliDateLabel(local.year, local.month, local.day);

  for (const config of configs) {
    if (!config.chatId) continue;

    // Group all birthdays for the day into one low-noise announcement.
    try {
      const birthdays = await getBirthdays(env, config.chatId);
      const dueBirthdays = birthdays.filter((item) =>
        item.month === local.month &&
        item.day === local.day &&
        item.lastNotifiedYear !== local.year
      );
      if (dueBirthdays.length) {
        const names = dueBirthdays.map((item) => `🎂 ${escapeHtml(item.name)}`).join("\n");
        await sendText(env, config.chatId, `<b>امروز تولد داریم! 🎉</b>\n\n${names}\n\nبرای همه‌شان روزی شاد آرزو می‌کنیم.`);
        for (const item of dueBirthdays) item.lastNotifiedYear = local.year;
        await saveBirthdays(env, config.chatId, birthdays);
      }
    } catch (error) {
      console.error("Birthday notifications failed", config.chatId, error);
    }

    // Group all due events into one announcement as well.
    try {
      const events = await getEvents(env, config.chatId);
      const dueEvents = events.filter((item) => {
        if (item.active === false || item.month !== local.month || item.day !== local.day || item.lastNotifiedKey === dateKey) return false;
        return item.recurrence !== "once" || item.year === local.year;
      });
      if (dueEvents.length) {
        const lines = dueEvents.map((item) => `📌 ${escapeHtml(item.title)}`).join("\n");
        await sendText(env, config.chatId, `<b>مناسبت‌های امروز 📅</b>\n\n${lines}`);
        for (const item of dueEvents) {
          item.lastNotifiedKey = dateKey;
          if (item.recurrence === "once") item.active = false;
        }
        await saveEvents(env, config.chatId, events);
      }
    } catch (error) {
      console.error("Event notifications failed", config.chatId, error);
    }
  }
}

// -------------------------
// Member statistics (Stage 4)
// -------------------------

const STATS_MEMBERS_PREFIX = "stats-members:";
const STATS_DAY_PREFIX = "stats-day:";
const STATS_UPDATE_PREFIX = "stats-update:";

function statsMembersKey(chatId) {
  return `${STATS_MEMBERS_PREFIX}${chatId}`;
}


// -------------------------
// Per-member group memory (Stage 18)
// -------------------------
const MEMBER_MEMORY_PREFIX = "member-memory:";
function memberMemoryKey(chatId, userId) {
  return `${MEMBER_MEMORY_PREFIX}${chatId}:${userId}`;
}

async function getMemberMemory(env, chatId, userId) {
  if (!userId) return { nickname: "", notes: [] };
  const saved = await env.DB.get(memberMemoryKey(chatId, userId), "json");
  return {
    nickname: String(saved?.nickname || "").slice(0, 80),
    notes: Array.isArray(saved?.notes) ? saved.notes.map(String).slice(-12) : []
  };
}

async function saveMemberMemory(env, chatId, userId, memory) {
  await env.DB.put(memberMemoryKey(chatId, userId), JSON.stringify({
    nickname: String(memory.nickname || "").slice(0, 80),
    notes: (Array.isArray(memory.notes) ? memory.notes : []).slice(-12).map((note) => String(note).slice(0, 300)),
    updatedAt: new Date().toISOString()
  }));
}

async function findKnownMemberByUsername(env, chatId, username) {
  const wanted = String(username || "").replace(/^@/, "").toLowerCase();
  if (!wanted) return null;
  const members = (await env.DB.get(statsMembersKey(chatId), "json")) || {};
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
  if (isBotOwner(userId)) return true;
  if (config.nicknamePermissionMode === "all") return true;
  return isAdmin(env, config.chatId, userId);
}

async function resolveNicknameTarget(env, chatId, message, targetUser = null) {
  const members = (await env.DB.get(statsMembersKey(chatId), "json")) || {};
  const user = targetUser || message.reply_to_message?.from || null;
  if (!user?.id || user.is_bot) return null;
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
    firstSeenAt: existing.firstSeenAt || new Date().toISOString(),
    totalMessages: Number(existing.totalMessages || 0),
    lastActiveAt: existing.lastActiveAt || null
  };
  members[userId] = resolved;
  await env.DB.put(statsMembersKey(chatId), JSON.stringify(members));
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
  let target = null;
  let nickname = String(args || "").trim();
  const replyUser = message.reply_to_message?.from || null;

  if (replyUser) {
    target = await resolveNicknameTarget(env, message.chat.id, message);
  } else {
    const parts = nickname.match(/^(\S+)(?:\s+([\s\S]+))?$/);
    const targetToken = parts?.[1] || "";
    nickname = (parts?.[2] || "").trim();

    if (/^\d{5,15}$/.test(targetToken)) {
      try {
        const member = await telegram(env, "getChatMember", {
          chat_id: message.chat.id,
          user_id: Number(targetToken)
        });
        if (["left", "kicked"].includes(member.status) || !member.user?.id) {
          await sendText(env, message.chat.id, "این شناسه متعلق به عضو فعلی گروه نیست.");
          return true;
        }
        target = await resolveNicknameTarget(env, message.chat.id, message, member.user);
      } catch (error) {
        await sendText(env, message.chat.id, "نتوانستم این شناسه را در گروه پیدا یا تأیید کنم.");
        return true;
      }
    } else if (/^@[A-Za-z0-9_]{3,}$/.test(targetToken)) {
      const known = await findKnownMemberByUsername(env, message.chat.id, targetToken.slice(1));
      if (known) {
        target = await resolveNicknameTarget(env, message.chat.id, message, {
          id: known.userId,
          first_name: known.firstName || known.displayName || "عضو",
          last_name: known.lastName || "",
          username: known.username || targetToken.slice(1),
          is_bot: false
        });
      } else {
        await sendText(env, message.chat.id, "این یوزرنیم هنوز در فهرست اعضای شناخته‌شده بات نیست؛ عضو باید قبلاً در گروه پیام داده باشد. یا از روش Reply استفاده کن.");
        return true;
      }
    } else {
      await sendText(env, message.chat.id,
        "روش‌ها: Reply به پیام عضو و <code>/nickname لقب</code>، یا <code>/nickname @username لقب</code>، یا <code>/nickname 123456789 لقب</code>");
      return true;
    }
  }

  if (!nickname || nickname.length > 80) {
    await sendText(env, message.chat.id, "لقب باید بین ۱ تا ۸۰ نویسه باشد.");
    return true;
  }
  if (!target) {
    await sendText(env, message.chat.id, "نتوانستم عضو موردنظر را تشخیص بدهم. یوزرنیم باید قبلاً در گروه شناسایی شده باشد؛ روش Reply هم همیشه در دسترس است.");
    return true;
  }
  const memory = await getMemberMemory(env, message.chat.id, target.userId);
  memory.nickname = nickname;
  await saveMemberMemory(env, message.chat.id, target.userId, memory);
  await sendText(env, message.chat.id,
    `🏷️ لقب <b>${escapeTelegramHtml(target.displayName || target.firstName || target.userId)}</b> ثبت شد: <b>${escapeTelegramHtml(nickname)}</b>`);
  return true;
}

async function handleOwnerMemberMemory(env, message, args = "") {
  if (!message?.chat || !["group", "supergroup"].includes(message.chat.type) || !isBotOwner(message.from?.id)) return false;
  const text = String(args || "").trim();
  if (!text) {
    await sendText(env, message.chat.id, "برای ثبت آگاهانه در حافظه، روی پیام بات Reply کن و بنویس: /remember @username توضیح");
    return true;
  }

  // Memory is saved only after the owner explicitly uses /remember in reply to the bot.
  const replied = message.reply_to_message;
  if (!replied?.from?.is_bot) {
    await sendText(env, message.chat.id, "برای ثبت حافظه، دستور /remember را در پاسخ به پیام بات بفرست.");
    return true;
  }
  const mention = text.match(/@([A-Za-z0-9_]{3,})/);
  if (!mention) return false;
  const target = await findKnownMemberByUsername(env, message.chat.id, mention[1]);
  if (!target) {
    await sendText(env, message.chat.id, "این عضو را هنوز با آیدی تلگرامش نمی‌شناسم؛ باید حداقل یک پیام در گروه داده باشد تا بتوانم حافظه‌اش را به حسابش وصل کنم.");
    return true;
  }

  const memory = await getMemberMemory(env, message.chat.id, target.userId);
  const note = text.replace(/@([A-Za-z0-9_]{3,})/g, "").trim();
  if (!note) {
    await sendText(env, message.chat.id, "بعد از منشن، توضیحی هم بنویس تا دقیقاً همان مورد ثبت شود.");
    return true;
  }
  memory.notes = [...memory.notes, note].slice(-12);
  await saveMemberMemory(env, message.chat.id, target.userId, memory);
  const config = await getGroupConfig(env, message.chat);
  const profile = normalizeAiToneProfile(config.aiToneProfile);
  const name = escapeTelegramHtml(target.displayName || target.firstName || mention[1]);
  const confirmations = {
    polite: `🧠 نکته‌ای درباره <b>${name}</b> با موفقیت در حافظه ثبت شد.`,
    casual: `🧠 اوکی، این یکی درباره <b>${name}</b> رفت تو حافظه‌ام؛ ببینیم کِی به کار میاد 😏`,
    playful: `🧠 ثبت شد! پروندهٔ <b>${name}</b> یه برگ دیگه قطورتر شد. روز مبادا رو یادت نره 😂`,
    rude: `🧠 ذخیره شد؛ یه سند دیگه علیه <b>${name}</b> بایگانی شد. بعداً نگو چرا رو شد 😈`,
    unfiltered: `🧠 ثبت شد؛ آرشیو سوتی‌های <b>${name}</b> داره تبدیل به دایرةالمعارف می‌شه 😂`,
  };
  await sendText(env, message.chat.id, confirmations[profile] || confirmations.casual);
  return true;
}

async function buildMemberMemoryContext(env, message) {
  const chatId = message?.chat?.id;
  if (!chatId) return "";
  const members = (await env.DB.get(statsMembersKey(chatId), "json")) || {};
  const targets = new Map();
  if (message.from?.id) targets.set(String(message.from.id), members[String(message.from.id)] || { userId: String(message.from.id), displayName: message.from.first_name || "عضو" });
  const text = getTelegramMessageText(message);
  for (const match of text.matchAll(/@([A-Za-z0-9_]{3,})/g)) {
    const found = await findKnownMemberByUsername(env, chatId, match[1]);
    if (found) targets.set(String(found.userId), found);
  }
  if (message.reply_to_message?.from?.id) {
    const id = String(message.reply_to_message.from.id);
    targets.set(id, members[id] || { userId: id, displayName: message.reply_to_message.from.first_name || "عضو" });
  }
  const lines = [];
  for (const [userId, member] of [...targets.entries()].slice(0, 4)) {
    const memory = await getMemberMemory(env, chatId, userId);
    if (!memory.nickname && !memory.notes.length) continue;
    lines.push(`${member.displayName || member.firstName || "عضو"}: ${memory.nickname ? `لقب: ${memory.nickname}. ` : ""}${memory.notes.length ? `نکته‌ها و شوخی‌های ثبت‌شده: ${memory.notes.join(" | ")}` : ""}`);
  }
  return lines.length ? `حافظه ثبت‌شده درباره اعضای حاضر/نام‌برده‌شده (از این اطلاعات فقط در صورت تناسب و بدون ادعای خاطره‌سازی استفاده کن):\n${lines.join("\n")}` : "";
}

function statsDayKey(chatId, dateKey) {
  return `${STATS_DAY_PREFIX}${chatId}:${dateKey}`;
}

function statsUpdateKey(updateId) {
  return `${STATS_UPDATE_PREFIX}${updateId}`;
}

function tehranGregorianDateKey(date = new Date()) {
  const p = tehranParts(date);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

function isCountableMemberMessage(message) {
  if (!message || !message.from || message.from.is_bot || !message.chat) return false;
  if (!["group", "supergroup"].includes(message.chat.type)) return false;

  // Count ordinary text and media messages, not Telegram service notifications.
  return Boolean(
    message.text || message.caption || message.photo || message.video ||
    message.animation || message.audio || message.voice || message.document ||
    message.sticker || message.video_note || message.contact || message.location ||
    message.venue || message.poll || message.dice || message.game || message.invoice
  );
}

async function trackGroupMessage(env, message, updateId) {
  if (!isCountableMemberMessage(message)) return;

  const chatId = message.chat.id;
  // Only collect statistics after the group has been connected with /bind.
  if (!(await env.DB.get(groupKey(chatId)))) return;

  if (updateId !== undefined && updateId !== null) {
    const duplicate = await env.DB.get(statsUpdateKey(updateId));
    if (duplicate) return;
  }

  const now = new Date();
  const local = tehranParts(now);
  const dateKey = tehranGregorianDateKey(now);
  const userId = String(message.from.id);
  const firstName = String(message.from.first_name || "عضو").slice(0, 80);
  const lastName = String(message.from.last_name || "").slice(0, 80);
  const displayName = `${firstName}${lastName ? ` ${lastName}` : ""}`;

  const membersKey = statsMembersKey(chatId);
  const members = (await env.DB.get(membersKey, "json")) || {};
  const member = members[userId] || {
    userId,
    firstSeenAt: now.toISOString(),
    totalMessages: 0,
    lastActiveAt: null,
    firstName,
    lastName
  };
  member.firstName = firstName;
  member.lastName = lastName;
  member.displayName = displayName;
  member.username = String(message.from.username || member.username || "").replace(/^@/, "").slice(0, 64);
  member.totalMessages = Number(member.totalMessages || 0) + 1;
  member.lastActiveAt = now.toISOString();
  members[userId] = member;

  const dayKey = statsDayKey(chatId, dateKey);
  const day = (await env.DB.get(dayKey, "json")) || { date: dateKey, users: {} };
  const dailyMember = day.users[userId] || { count: 0, nightCount: 0 };
  dailyMember.count += 1;
  if (local.hour >= 0 && local.hour < 6) dailyMember.nightCount += 1;
  day.users[userId] = dailyMember;

  await env.DB.put(membersKey, JSON.stringify(members));
  await env.DB.put(dayKey, JSON.stringify(day));

  // Telegram may retry webhook updates; retain a short-lived idempotency marker.
  if (updateId !== undefined && updateId !== null) {
    await env.DB.put(statsUpdateKey(updateId), "1", { expirationTtl: 604800 });
  }
}

function statsDateKeys(period, now = new Date()) {
  const todayKey = tehranGregorianDateKey(now);
  const today = new Date(`${todayKey}T00:00:00.000Z`);
  let start;

  if (period === "today") return [todayKey];

  if (period === "week") {
    // Iranian week: Saturday through Friday.
    const daysSinceSaturday = (today.getUTCDay() + 1) % 7;
    start = new Date(today.getTime() - daysSinceSaturday * 86400000);
  } else {
    const localJalali = jalaliParts(now, TEHRAN_TZ);
    start = jalaliMonthStart(localJalali.year, localJalali.month);
  }

  const keys = [];
  for (let cursor = start; cursor <= today; cursor = new Date(cursor.getTime() + 86400000)) {
    keys.push(cursor.toISOString().slice(0, 10));
  }
  return keys;
}

async function collectPeriodStats(env, chatId, period) {
  const totals = {};
  let totalMessages = 0;
  for (const dateKey of statsDateKeys(period)) {
    const day = await env.DB.get(statsDayKey(chatId, dateKey), "json");
    if (!day || !day.users) continue;
    for (const [userId, entry] of Object.entries(day.users)) {
      if (!totals[userId]) totals[userId] = { count: 0, nightCount: 0 };
      totals[userId].count += Number(entry.count || 0);
      totals[userId].nightCount += Number(entry.nightCount || 0);
      totalMessages += Number(entry.count || 0);
    }
  }
  return { totals, totalMessages };
}

function statsUserLabel(member) {
  const name = escapeHtml(member?.displayName || member?.firstName || "عضو ناشناس");
  const id = String(member?.userId || "");
  return /^\d+$/.test(id) ? `<a href="tg://user?id=${id}">${name}</a>` : name;
}

function statsBackKeyboard() {
  return { inline_keyboard: [[{ text: "⬅️ بازگشت به آمار", callback_data: "bm:stats" }], [{ text: "🏠 منوی اصلی", callback_data: "bm:menu" }]] };
}

function statsMenuKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "📅 آمار امروز", callback_data: "bm:stats_today" }, { text: "🏆 رتبه‌بندی هفته", callback_data: "bm:stats_week" }],
      [{ text: "📊 آمار ماه شمسی", callback_data: "bm:stats_month" }],
      [{ text: "👻 عناوین اعضا", callback_data: "bm:stats_titles" }],
      [{ text: "⬅️ منوی اصلی", callback_data: "bm:menu" }]
    ]
  };
}

function rankedLines(totals, members, field = "count", limit = 10) {
  return Object.entries(totals)
    .filter(([id, value]) => Number(value[field] || 0) > 0 && members[id])
    .sort((a, b) => Number(b[1][field] || 0) - Number(a[1][field] || 0))
    .slice(0, limit)
    .map(([id, value], index) => `${index + 1}. ${statsUserLabel(members[id])} — <b>${Number(value[field] || 0)}</b> پیام`);
}

async function handleStatsCallback(env, query, action) {
  const chatId = query.message.chat.id;
  if (action === "stats") {
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      "🏆 <b>آمار و افتخارات اعضا</b>\n\nاز اینجا می‌توانی فعالیت گروه را ببینی. شمارش از زمان فعال‌شدن این نسخه آغاز می‌شود و متن یا محتوای پیام‌ها ذخیره نمی‌شود.",
      statsMenuKeyboard()
    );
    return true;
  }

  const periodByAction = { stats_today: "today", stats_week: "week", stats_month: "month" };
  if (periodByAction[action]) {
    const period = periodByAction[action];
    const { totals, totalMessages } = await collectPeriodStats(env, chatId, period);
    const members = (await env.DB.get(statsMembersKey(chatId), "json")) || {};
    const activeCount = Object.values(totals).filter((value) => value.count > 0).length;
    const heading = period === "today" ? "📅 آمار امروز" : period === "week" ? "🏆 رتبه‌بندی هفته (شنبه تا جمعه)" : "📊 آمار ماه جاری شمسی";
    const ranking = rankedLines(totals, members, "count", 10);
    const body = ranking.length ? ranking.join("\n") : "هنوز آماری برای این بازه ثبت نشده است.";
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      `<b>${heading}</b>\n\n💬 مجموع پیام‌ها: <b>${totalMessages}</b>\n👥 اعضای فعال: <b>${activeCount}</b>\n\n<b>رتبه‌بندی:</b>\n${body}`,
      statsBackKeyboard()
    );
    return true;
  }

  if (action === "stats_titles") {
    const members = (await env.DB.get(statsMembersKey(chatId), "json")) || {};
    const { totals: weekly } = await collectPeriodStats(env, chatId, "week");
    const nightOwl = Object.entries(weekly).sort((a, b) => Number(b[1].nightCount || 0) - Number(a[1].nightCount || 0))[0];
    const known = Object.values(members).filter((member) => Number(member.totalMessages || 0) >= 10 && member.lastActiveAt);
    const ghost = known
      .map((member) => ({ member, count: Number(weekly[member.userId]?.count || 0) }))
      .filter((entry) => entry.count <= 2)
      .sort((a, b) => a.count - b.count || new Date(a.member.lastActiveAt) - new Date(b.member.lastActiveAt))[0];
    const sultan = known.slice().sort((a, b) => new Date(a.lastActiveAt) - new Date(b.lastActiveAt))[0];
    const daysSince = (date) => Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86400000));
    const lines = [
      `<b>👑 سلطان غیبت:</b> ${sultan ? `${statsUserLabel(sultan)} — ${daysSince(sultan.lastActiveAt)} روز از آخرین پیام` : "هنوز نامزد معتبری ندارد (حداقل ۱۰ پیام سابق لازم است)."}`,
      `<b>👻 شبح گروه:</b> ${ghost ? `${statsUserLabel(ghost.member)} — فقط ${ghost.count} پیام در هفته جاری` : "فعلاً کسی شرایط شبح‌شدن را ندارد."}`,
      `<b>🌙 شب‌زنده‌دار برتر:</b> ${nightOwl && Number(nightOwl[1].nightCount || 0) > 0 && members[nightOwl[0]] ? `${statsUserLabel(members[nightOwl[0]])} — ${nightOwl[1].nightCount} پیام بین ۰۰ تا ۰۶ تهران` : "هنوز فعالیت شبانه‌ای ثبت نشده است."}`
    ];
    await answerCallback(env, query);
    await editCallbackMessage(env, query, `👻 <b>عناوین افتخاری گروه</b>\n\n${lines.join("\n\n")}\n\n<i>این عنوان‌ها بر اساس داده‌های ثبت‌شده از زمان فعال‌شدن آمار محاسبه می‌شوند.</i>`, statsBackKeyboard());
    return true;
  }

  return false;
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
    "ثبت لقب: Reply و /nickname لقب، یا /nickname @username لقب، یا /nickname 123456789 لقب.",
    "اجازه ثبت لقب از تنظیمات تعیین می‌شود: فقط مدیران گروه یا همه اعضا؛ مستقل از مدیران اختصاصی بات.",
    "/forgetmember @username - پاک‌کردن لقب و تمام یادداشت‌های ذخیره‌شدهٔ عضو (فقط مالک بات)",
    "ثبت یادداشت در حافظه فقط با دستور صریح /remember انجام می‌شود: روی پیام بات Reply کن و بنویس /remember @username توضیح. این قابلیت فقط برای مالک بات است.",
    "",
    "<b>قابلیت‌های منوی شیشه‌ای</b>",
    "یادآوری‌ها: ساخت، مشاهده و مدیریت یادآوری‌ها با تقویم شمسی و ساعت تهران.",
    "تولدها و مناسبت‌ها: ثبت و مدیریت توسط ادمین‌ها؛ اعلان ساعت ۰۹:۰۰ تهران.",
    "آمار و افتخارات: آمار پیام‌ها و رتبه‌بندی اعضا از زمان فعال‌سازی ثبت آمار.",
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

  if (!chat || !["group", "supergroup"].includes(chat.type)) {
    return null;
  }

  const config = await getGroupConfig(env, chat);
  const exists = await env.DB.get(groupKey(chat.id));

  if (!exists) return null;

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
    if (await handleGroupFeatureText(env, message)) return;
    if (await handleReminderText(env, message)) return;
    await handleInteractionMessage(env, message, updateId);
    return;
  }

  const command = match[1].toLowerCase();
  const args = (match[2] || "").trim();

  if (command === "remember") {
    await handleOwnerMemberMemory(env, message, args);
    return;
  }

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
    if (!isBotOwner(message.from.id)) {
      await sendText(env, chat.id, "⛔ فقط مالک بات می‌تواند حافظه اعضا را ویرایش کند.");
      return;
    }
    const forgetMatch = args.match(/^@([A-Za-z0-9_]{3,})$/);
    const target = forgetMatch ? await findKnownMemberByUsername(env, chat.id, forgetMatch[1]) : null;
    if (!target) {
      await sendText(env, chat.id, "فرمت: /forgetmember @username — عضو باید قبلاً در آمار بات شناسایی شده باشد.");
      return;
    }
    await env.DB.delete(memberMemoryKey(chat.id, target.userId));
    await sendText(env, chat.id, `🧽 حافظه اختصاصی ${escapeTelegramHtml(target.displayName || target.firstName || forgetMatch[1])} پاک شد.`);
    return;
  }

  const ownerOnlyCommands = ["setstart", "settime", "setmessage", "pause", "resume", "reset"];
  if (ownerOnlyCommands.includes(command) && !isBotOwner(message.from.id)) {
    await sendText(env, chat.id, "⛔ تغییر تنظیمات اصلی فقط در اختیار مالک بات است.");
    return;
  }

  // AI provider diagnostic: admin-only, tests each provider independently.
  if (command === "aitest") {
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
    "interaction", "ai_provider", "ai_models", "ai_models_refresh",
    "interaction_toggle_master", "interaction_toggle_call", "interaction_toggle_auto",
    "nickname_manage", "nickname_mode", "ai_tone"
  ];
  if ((ownerOnlyActions.includes(action) || action.startsWith("ai_models_page:") || action.startsWith("gem_models_page:") || action.startsWith("mi_models_page:") || action.startsWith("mi_models_paid_page:") || action === "mi_show_paid" || action === "mi_show_free" ||
       action.startsWith("ai_provider:") || action.startsWith("mi_model:") || action.startsWith("mi_paid_model:") || action.startsWith("or_model:") ||
       action.startsWith("ai_tone_set:")) &&
      !isBotOwner(query.from.id)) {
    await answerCallback(env, query, "⛔ فقط مالک بات اجازه تغییر این بخش را دارد.");
    return;
  }

  if (action === "managers") {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند مدیران را مدیریت کند.");
      return;
    }
    const members = (await env.DB.get(statsMembersKey(chat.id), "json")) || {};
    await answerCallback(env, query);
    await editCallbackMessage(env, query,
      "<b>👥 مدیران اختصاصی بات</b>\nاعضایی که بات از طریق پیام‌های گروه شناخته است را انتخاب کن. مدیران اختصاصی به تنظیمات اصلی دسترسی ندارند.",
      managerKeyboard(config, members));
    return;
  }

  if (action.startsWith("manager_toggle:")) {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند مدیران را تغییر دهد.");
      return;
    }
    const targetId = action.slice("manager_toggle:".length);
    if (!/^\d+$/.test(targetId) || targetId === BOT_OWNER_ID) {
      await answerCallback(env, query, "شناسه عضو معتبر نیست.");
      return;
    }
    const members = (await env.DB.get(statsMembersKey(chat.id), "json")) || {};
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
      managerKeyboard(config, members));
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
      env.DB.get(statsMembersKey(chat.id), "json"),
      env.DB.get(schedulerHeartbeatKey(chat.id))
    ]);

    const now = new Date();
    const checkedAt = new Intl.DateTimeFormat("fa-IR", {
      timeZone: TEHRAN_TZ,
      dateStyle: "short",
      timeStyle: "medium"
    }).format(now);
    const heartbeatMs = heartbeat ? Date.parse(heartbeat) : NaN;
    const heartbeatAgeMinutes = Number.isFinite(heartbeatMs)
      ? Math.max(0, (now.getTime() - heartbeatMs) / 60000)
      : null;
    const schedulerStatus = heartbeatAgeMinutes === null
      ? "🟡 هنوز چرخه‌ای ثبت نشده"
      : heartbeatAgeMinutes <= 8
        ? "🟢 فعال؛ بررسی اخیر ثبت شده"
        : heartbeatAgeMinutes <= 20
          ? "🟠 با تأخیر"
          : "🔴 اجرای اخیر ثبت نشده";

    const counterStatus = !config.enabled
      ? "🔴 متوقف"
      : !config.startAt
        ? "🟡 هنوز تاریخ شروع تنظیم نشده"
        : "🟢 فعال";
    const nextCounter = nextCounterRunAt(config, now);

    const primaryProvider = config.aiProvider === "manageit" ? "manageit" : "openrouter";
    const primaryKeyReady = primaryProvider === "manageit"
      ? Boolean(env.MANAGEIT_API_KEY)
      : Boolean(env.OPENROUTER_API_KEY);
    const secondaryKeyReady = primaryProvider === "manageit"
      ? Boolean(env.OPENROUTER_API_KEY)
      : Boolean(env.MANAGEIT_API_KEY);
    const anyAiKeyReady = primaryKeyReady || secondaryKeyReady;
    const interactionMaster = config.interactionEnabled !== false;
    const directEnabled = interactionMaster && config.callResponseEnabled !== false;
    const autoEnabled = interactionMaster && config.autoParticipationEnabled === true;
    const model = primaryProvider === "manageit"
      ? (config.manageItModel || MANAGEIT_DEFAULT_MODEL)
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
      "برنامه مورد انتظار: هر دقیقه (Cron Trigger: <code>* * * * *</code>)",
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
      `مشارکت خودجوش: ${autoEnabled ? (anyAiKeyReady ? `🟢 روشن؛ احتمال ${Math.round(AI_AUTO_REPLY_CHANCE * 100)}٪، سقف ${AI_AUTO_GROUP_DAILY_LIMIT} تلاش روزانه` : "🟠 روشن در تنظیمات، اما کلید API موجود نیست") : "🔴 خاموش"}`,
      `ارائه‌دهنده اصلی: ${providerLabel(primaryProvider)} (${primaryKeyReady ? "کلید API موجود" : secondaryKeyReady ? "کلید اصلی موجود نیست؛ سرویس جایگزین کلید دارد" : "کلید API موجود نیست"})`,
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
      "<b>🏆 آمار اعضا</b>",
      `اعضای شناسایی‌شده: ${knownMembers}`,
      `وضعیت ثبت آمار پیام‌ها: 🟢 فعال برای پیام‌های جدید اعضا`,
      "",
      "<i>وضعیت روشن/خاموش از تنظیمات ذخیره‌شده خوانده می‌شود. اجرای اخیر زمان‌بندی با heartbeat ثبت‌شده سنجیده می‌شود؛ وجود کلید API به‌تنهایی تضمین‌کننده پاسخ موفق سرویس نیست.</i>"
    ];

    if (heartbeatAgeMinutes === null || heartbeatAgeMinutes > 20) {
      lines.push("", "⚠️ اگر انتظار اجرای زمان‌بندی داری ولی چرخه اخیر ثبت نشده، Cron Trigger در Cloudflare را بررسی کن و مطمئن شو مقدار آن <code>* * * * *</code> است.");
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
  if (action === "interaction") {
    await answerCallback(env, query);
    await editCallbackMessage(
      env,
      query,
      interactionSettingsText(config),
      isBotOwner(query.from.id) ? interactionKeyboard(config) : backKeyboard()
    );
    return;
  }

  if (action === "ai_provider") {
    await answerCallback(env, query);
    await editCallbackMessage(env, query, providerPickerText(config), providerPickerKeyboard(config));
    return;
  }

  if (["ai_provider:openrouter", "ai_provider:manageit", "ai_provider:gemini"].includes(action)) {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط ادمین گروه اجازه تغییر ارائه‌دهنده را دارد.");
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
    if (selectedProvider === "gemini") {
      const catalog = await getGeminiModelCatalog(env, false);
      await editCallbackMessage(env, query, geminiModelPickerText(config, catalog), geminiModelPickerKeyboard(config, catalog, 0));
    } else {
      await editCallbackMessage(env, query, interactionSettingsText(config), interactionKeyboard(config));
    }
    return;
  }

  if (action === "ai_models" || action.startsWith("ai_models_page:") || action.startsWith("gem_models_page:") || action.startsWith("mi_models_page:") || action.startsWith("mi_models_paid_page:")) {
    if (config.aiProvider === "gemini") {
      const page = action.startsWith("gem_models_page:") ? Math.max(0, Number(action.split(":")[1]) || 0) : 0;
      await answerCallback(env, query);
      const catalog = await getGeminiModelCatalog(env, false);
      const safePage = Math.min(page, Math.max(0, Math.ceil(catalog.models.length / GEMINI_MODEL_PAGE_SIZE) - 1));
      await editCallbackMessage(env, query, geminiModelPickerText(config, catalog), geminiModelPickerKeyboard(config, catalog, safePage));
      return;
    }
    if (config.aiProvider === "manageit") {
      const showPaid = action.startsWith("mi_models_paid_page:") || action === "mi_show_paid";
      const pageToken = action.startsWith("mi_models_paid_page:") || action.startsWith("mi_models_page:") ? action.split(":")[1] : "0";
      const page = Math.max(0, Number(pageToken) || 0);
      await answerCallback(env, query);
      const catalog = await getManageItModelCatalog(env, false);
      const visibleModels = showPaid ? (catalog.paidModels || []) : catalog.models;
      const safePage = Math.min(page, Math.max(0, Math.ceil((visibleModels.length || 1) / MANAGEIT_MODEL_PAGE_SIZE) - 1));
      await editCallbackMessage(env, query, manageItModelPickerText(config, catalog), manageItModelPickerKeyboard(config, visibleModels, safePage, showPaid));
      return;
    }
    const page = action.startsWith("ai_models_page:") ? Math.max(0, Number(action.split(":")[1]) || 0) : 0;
    await answerCallback(env, query);
    const catalog = await getOpenRouterModelCatalog(env, false);
    const safePage = Math.min(page, Math.max(0, Math.ceil((catalog.models.length || 1) / OPENROUTER_MODEL_PAGE_SIZE) - 1));
    await editCallbackMessage(
      env,
      query,
      modelPickerText(config, catalog),
      modelPickerKeyboard(config, catalog.models, safePage)
    );
    return;
  }

  if (action.startsWith("gem_model:")) {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند مدل را تغییر دهد.");
      return;
    }
    const index = Number(action.slice("gem_model:".length));
    const catalog = await getGeminiModelCatalog(env, false);
    const selected = Number.isInteger(index) ? catalog.models[index] : null;
    if (!selected) {
      await answerCallback(env, query, "این مدل در فهرست فعلی پیدا نشد؛ فهرست را بروزرسانی کن.");
      return;
    }
    config.aiProvider = "gemini";
    config.geminiModel = selected.id;
    config.aiModel = selected.id;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, `مدل ${selected.name} انتخاب شد.`);
    await editCallbackMessage(env, query, geminiModelPickerText(config, catalog), geminiModelPickerKeyboard(config, catalog, Math.floor(index / GEMINI_MODEL_PAGE_SIZE)));
    return;
  }

  if (action.startsWith("mi_model:") || action.startsWith("mi_paid_model:")) {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط ادمین گروه اجازه تغییر مدل را دارد.");
      return;
    }
    const isPaidSelection = action.startsWith("mi_paid_model:");
    const index = Number(action.slice(isPaidSelection ? "mi_paid_model:".length : "mi_model:".length));
    const catalog = await getManageItModelCatalog(env, false);
    const sourceModels = isPaidSelection ? (catalog.paidModels || []) : catalog.models;
    const selected = Number.isInteger(index) ? sourceModels[index] : null;
    if (!selected) {
      await answerCallback(env, query, "مدل انتخاب‌شده در فهرست ManageIt پیدا نشد؛ فهرست را بروزرسانی کن.");
      return;
    }
    config.aiProvider = "manageit";
    config.manageItModel = selected.id;
    config.aiModel = selected.id;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, `مدل ${selected.name} از ${selected.creator} انتخاب شد.`);
    await editCallbackMessage(env, query, manageItModelPickerText(config, catalog), manageItModelPickerKeyboard(config, sourceModels, Math.floor(index / MANAGEIT_MODEL_PAGE_SIZE), isPaidSelection));
    return;
  }

  if (action === "mi_show_paid" || action === "mi_show_free") {
    await answerCallback(env, query);
    const catalog = await getManageItModelCatalog(env, false);
    const showPaid = action === "mi_show_paid";
    const visibleModels = showPaid ? (catalog.paidModels || []) : catalog.models;
    await editCallbackMessage(env, query, manageItModelPickerText(config, catalog), manageItModelPickerKeyboard(config, visibleModels, 0, showPaid));
    return;
  }

  if (action === "ai_models_refresh") {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط ادمین گروه اجازه بروزرسانی فهرست مدل‌ها را دارد.");
      return;
    }
    if (config.aiProvider === "gemini") {
      await answerCallback(env, query, "در حال دریافت فهرست زنده Gemini از گوگل...");
      const catalog = await getGeminiModelCatalog(env, true);
      await editCallbackMessage(env, query, geminiModelPickerText(config, catalog), geminiModelPickerKeyboard(config, catalog, 0));
      return;
    }
    if (config.aiProvider === "manageit") {
      await answerCallback(env, query, "در حال دریافت فهرست زنده ManageIt...");
      const catalog = await getManageItModelCatalog(env, true);
      await editCallbackMessage(env, query, manageItModelPickerText(config, catalog), manageItModelPickerKeyboard(config, catalog.models));
      return;
    }
    await answerCallback(env, query, "در حال دریافت فهرست زنده OpenRouter...");
    const catalog = await getOpenRouterModelCatalog(env, true);
    await editCallbackMessage(
      env,
      query,
      modelPickerText(config, catalog),
      modelPickerKeyboard(config, catalog.models, 0)
    );
    return;
  }

  if (action.startsWith("or_model:")) {
    if (!isBotOwner(query.from.id)) {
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

  if (["interaction_toggle_master", "interaction_toggle_call", "interaction_toggle_auto"].includes(action)) {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط ادمین گروه اجازه تغییر این تنظیمات را دارد.");
      return;
    }

    if (action === "interaction_toggle_master") {
      config.interactionEnabled = config.interactionEnabled === false;
    } else if (action === "interaction_toggle_call") {
      config.callResponseEnabled = config.callResponseEnabled === false;
    } else if (action === "interaction_toggle_auto") {
      config.autoParticipationEnabled = config.autoParticipationEnabled !== true;
    }

    await saveGroupConfig(env, config);
    await answerCallback(env, query, "تنظیمات تعامل به‌روزرسانی شد.");
    await editCallbackMessage(
      env,
      query,
      interactionSettingsText(config),
      interactionKeyboard(config)
    );
    return;
  }

  if (action === "ai_tone") {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند سبک ادبیات گروه را تغییر دهد.");
      return;
    }
    await answerCallback(env, query);
    await editCallbackMessage(env, query, aiToneProfileText(config), aiToneProfileKeyboard(config));
    return;
  }

  if (action.startsWith("ai_tone_set:")) {
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "فقط مالک بات می‌تواند سبک ادبیات گروه را تغییر دهد.");
      return;
    }
    const selected = action.slice("ai_tone_set:".length);
    if (!Object.prototype.hasOwnProperty.call(AI_TONE_PROFILES, selected)) {
      await answerCallback(env, query, "پروفایل انتخاب‌شده معتبر نیست.");
      return;
    }
    config.aiToneProfile = selected;
    await saveGroupConfig(env, config);
    await answerCallback(env, query, "سبک ادبیات روی «" + AI_TONE_PROFILES[selected].label + "» تنظیم شد.");
    await editCallbackMessage(env, query, aiToneProfileText(config), aiToneProfileKeyboard(config));
    return;
  }

  if (action === "nickname_mode") {
    if (!isBotOwner(query.from.id)) {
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
    if (!isBotOwner(query.from.id)) {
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
    if (!isBotOwner(query.from.id)) {
      await answerCallback(env, query, "⛔ فقط مالک بات می‌تواند لقب اعضا را مدیریت کند.");
      return;
    }
    const members = (await env.DB.get(statsMembersKey(chat.id), "json")) || {};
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
        : "<b>🏷️ مدیریت لقب اعضا</b>\nهنوز هیچ لقب دائمی برای اعضای شناخته‌شدهٔ این گروه ثبت نشده است.\n\nبرای ثبت لقب، روی پیام عضو Reply کن و بنویس: <code>/nickname لقب</code>",
      { inline_keyboard: rows });
    return;
  }

  if (action.startsWith("nickname_clear:")) {
    if (!isBotOwner(query.from.id)) {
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
    const members = (await env.DB.get(statsMembersKey(chat.id), "json")) || {};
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
      settingsKeyboard(isBotOwner(query.from.id))
    );

    return;
  }

  // Pause / resume from buttons
  if (["pause", "resume"].includes(action)) {
    if (!isBotOwner(query.from.id)) {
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
    if (!isBotOwner(query.from.id)) {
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
    if (!isBotOwner(query.from.id)) {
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

  // Member statistics
  if (await handleStatsCallback(env, query, action)) return;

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
      const heartbeatKey = schedulerHeartbeatKey(config.chatId);
      const previousHeartbeat = await env.DB.get(heartbeatKey);
      const previousHeartbeatMs = previousHeartbeat ? Date.parse(previousHeartbeat) : NaN;
      if (!Number.isFinite(previousHeartbeatMs) || now.getTime() - previousHeartbeatMs >= 5 * 60 * 1000) {
        await env.DB.put(heartbeatKey, now.toISOString());
      }
    } catch (heartbeatError) {
      console.error("Scheduler heartbeat update failed", config.chatId, heartbeatError);
    }

    if (!config.enabled || !config.chatId || !config.startAt) {
      continue;
    }

    if (
      currentTime !== config.sendTime ||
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

    if (!env.BOT_TOKEN || !env.WEBHOOK_SECRET || !env.DB) {
      return new Response(
        "Worker configuration incomplete",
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
          try {
            await trackGroupMessage(env, update.message, update.update_id);
          } catch (statsError) {
            // Statistics must never prevent the bot's existing features from working.
            console.error("Member statistics update failed:", statsError);
          }
          await handleMessage(env, update.message, update.update_id);
        }

        if (update.callback_query) {
          await handleCallback(env, update.callback_query);
        }

        return new Response("OK");

      } catch (error) {
        console.error("Webhook error:", error);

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
        stage: 18,
        ownerAccessControl: true,
        perMemberMemory: true,
        ownerNicknameManagement: true,
        statusDashboard: true,
        schedulerHeartbeat: true,
        groupBotManagers: true,
        ownerConfigured: true,
        aiDiagnostics: true,
        openRouterEmptyResponseFallback: true,
        reasoningBudgetControl: true,
        multiGroup: true,
        inlineMenu: true,
        reminders: true,
        birthdays: true,
        groupEvents: true,
        memberStatistics: true,
        conversationalInteraction: true,
        interactionControls: true,
        aiIntegration: Boolean(env.OPENROUTER_API_KEY || env.MANAGEIT_API_KEY || env.GEMINI_API_KEY),
        defaultAiProvider: "OpenRouter",
        providerSelection: true,
        supportedAiProviders: ["OpenRouter", "ManageIt", "Google Gemini"],
        openRouterPrimaryConfigured: Boolean(env.OPENROUTER_API_KEY),
        manageItAvailable: Boolean(env.MANAGEIT_API_KEY),
        geminiAvailable: Boolean(env.GEMINI_API_KEY),
        defaultGeminiModel: GEMINI_DEFAULT_MODEL,
        defaultOpenRouterModel: OPENROUTER_DEFAULT_MODEL,
        defaultManageItModel: MANAGEIT_DEFAULT_MODEL,
        openRouterModelFallbacks: OPENROUTER_MAX_MODEL_FALLBACKS,
        providerFallbackDelayMs: PROVIDER_FALLBACK_DELAY_MS,
        aiModelSelection: true,
        aiModelCatalog: "OpenRouter live API with KV cache",
        autoParticipation: true,
        autoParticipationDefault: true,
        autoParticipationChance: AI_AUTO_REPLY_CHANCE,
        autoParticipationMaxPerGroupPerDay: AI_AUTO_GROUP_DAILY_LIMIT,
        autoParticipationGlobalLimit: "unlimited",
        autoParticipationLimitsSeparate: true,
        directCallDailyLimit: "unlimited",
        directCallCooldown: "none",
        openRouterModelsRefreshable: true,
        openRouterModelsRefreshIntervalHours: OPENROUTER_MODEL_CACHE_TTL_MS / 3600000,
        reminderTimezone: TEHRAN_TZ,
        calendar: "jalali"
      });
    }

    return new Response("Bi Marefati Bot is running.");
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
