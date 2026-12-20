import {
  AI_PROVIDERS,
  generateReply,
  getDefaultModel,
  listProviderModels,
  normalizeProvider
} from "./ai.mjs";
import { PERSONALITY_VERSION, PERSONALITY_MODES, normalizeMode } from "./personality.mjs";
import {
  answerCallback,
  getBotIdentity,
  sendText,
  telegram
} from "./telegram.mjs";

const SETTINGS_PREFIX = "girlbot:v1:settings:";
const MODELS_PREFIX = "girlbot:v3:models:";
const SETTINGS_CACHE_TTL_MS = 45000;
const MODEL_PAGE_SIZE = 8;
const settingsCache = new Map();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      const defaultProvider = normalizeProvider(env.AI_PROVIDER || "gemini");
      return jsonResponse({
        status: "ok",
        project: "girlbot-v1",
        personalityVersion: PERSONALITY_VERSION,
        telegramTokenConfigured: Boolean(env.BOT_TOKEN),
        webhookSecretConfigured: Boolean(env.TELEGRAM_WEBHOOK_SECRET),
        geminiApiConfigured: Boolean(env.GEMINI_API_KEY),
        openRouterConfigured: Boolean(env.OPENROUTER_API_KEY),
        kvConfigured: Boolean(env.GIRL_BOT_KV && typeof env.GIRL_BOT_KV.get === "function"),
        defaultProvider,
        defaultModel: getDefaultModel(env, defaultProvider),
        defaultMode: "natural",
        autoParticipation: false,
        modelCatalog: "live provider catalogs with KV cache",
        conversationMemory: "not yet enabled"
      });
    }

    if (url.pathname === "/" && request.method === "GET") {
      return new Response("Girl chatbot Worker is running.", {
        headers: { "content-type": "text/plain; charset=utf-8" }
      });
    }

    if (url.pathname !== "/telegram") {
      return new Response("Not found", { status: 404 });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    if (!env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response("Webhook secret is not configured", { status: 503 });
    }
    const suppliedSecret = request.headers.get("X-Telegram-Bot-Api-Secret-Token") || "";
    if (!constantTimeEqual(suppliedSecret, env.TELEGRAM_WEBHOOK_SECRET)) {
      return new Response("Unauthorized", { status: 401 });
    }
    if (!env.GIRL_BOT_KV) {
      return new Response("GIRL_BOT_KV binding is not configured", { status: 503 });
    }

    try {
      const update = await request.json();
      if (update.message) {
        await handleMessage(env, update.message);
      } else if (update.callback_query) {
        await handleCallback(env, update.callback_query);
      }
      return new Response("OK");
    } catch (error) {
      console.error("Girl chatbot webhook failed", {
        name: String(error && error.name || "Error"),
        message: String(error && error.message || error).slice(0, 800)
      });
      return new Response("Internal error", { status: 500 });
    }
  }
};

async function handleMessage(env, message) {
  if (!message || !message.chat || !message.from || message.from.is_bot) return;
  if (typeof message.text !== "string" || !message.text.trim()) return;

  const text = message.text.trim();
  const command = parseCommand(text);

  if (command) {
    if (command.target && env.BOT_USERNAME &&
        command.target.toLowerCase() !== String(env.BOT_USERNAME).replace(/^@/, "").toLowerCase()) {
      return;
    }

    if (command.name === "start") {
      const settings = await getChatSettings(env, message.chat.id);
      const name = env.BOT_DISPLAY_NAME || "رُزا";
      await sendText(
        env,
        message.chat.id,
        "سلام! من " + name + "ام 🌸\nخوش اومدی! می‌تونیم گپ بزنیم، شوخی کنیم یا درباره هر چیزی حرف بزنیم. برای عوض‌کردن حال‌وهوای حرف‌زدنم از تنظیمات استفاده کن.",
        {
          replyToMessageId: message.message_id,
          messageThreadId: message.message_thread_id,
          replyMarkup: settingsKeyboard(settings)
        }
      );
      return;
    }

    if (command.name === "help") {
      await sendText(
        env,
        message.chat.id,
        "برای حرف‌زدن کافیه در چت خصوصی پیام بدی؛ در گروه منو منشن کن یا به یکی از پیام‌هام ریپلای بزن.\n\n/settings — تنظیم شخصیت و سرویس هوش مصنوعی\n/models — انتخاب مدل فعلی\n/refreshmodels — تازه‌سازی فهرست مدل‌ها\n/help — راهنما",
        { replyToMessageId: message.message_id, messageThreadId: message.message_thread_id }
      );
      return;
    }

    if (command.name === "settings") {
      const settings = await getChatSettings(env, message.chat.id);
      await sendText(env, message.chat.id, settingsText(settings), {
        replyToMessageId: message.message_id,
        messageThreadId: message.message_thread_id,
        replyMarkup: settingsKeyboard(settings)
      });
      return;
    }

    if (command.name === "models" || command.name === "refreshmodels") {
      const settings = await getChatSettings(env, message.chat.id);
      await showModelsMenu(env, message.chat, settings, {
        replyToMessageId: message.message_id,
        messageThreadId: message.message_thread_id,
        forceRefresh: command.name === "refreshmodels"
      });
      return;
    }

    return;
  }

  if (!await shouldRespond(env, message)) return;

  const settings = await getChatSettings(env, message.chat.id);
  const bot = await getBotIdentity(env);
  const cleanText = removeBotMention(text, bot.username || env.BOT_USERNAME || "");
  const replyContext = message.reply_to_message
    ? message.reply_to_message.text || message.reply_to_message.caption || ""
    : "";

  try {
    const answer = await generateReply(env, {
      mode: settings.mode,
      provider: settings.provider,
      model: settings.model,
      text: cleanText || text,
      replyContext,
      speakerName: getTelegramDisplayName(message.from),
      replyAuthorName: message.reply_to_message
        ? getTelegramDisplayName(message.reply_to_message.from)
        : "",
      chatType: message.chat.type
    });
    await sendText(env, message.chat.id, answer, {
      replyToMessageId: message.message_id,
      messageThreadId: message.message_thread_id
    });
  } catch (error) {
    console.error("Girl chatbot generation failed", {
      chatId: message.chat.id,
      provider: settings.provider,
      model: settings.model,
      mode: settings.mode,
      error: String(error && error.message || error).slice(0, 700)
    });
    await sendText(
      env,
      message.chat.id,
      "اوه، الان یه مشکلی توی اتصال ذهنم پیش اومده 😅 یه بار دیگه پیام بده.",
      {
        replyToMessageId: message.message_id,
        messageThreadId: message.message_thread_id
      }
    );
  }
}

async function handleCallback(env, query) {
  const data = String(query && query.data || "");
  if (!data.startsWith("girl:")) return;
  if (!query.message || !query.message.chat) {
    await answerCallback(env, query.id, "این تنظیم از اینجا در دسترس نیست.");
    return;
  }

  const chat = query.message.chat;
  if (!await canChangeSettings(env, chat, query.from && query.from.id)) {
    await answerCallback(env, query.id, "تغییر تنظیمات فقط برای مدیرهای گروه فعاله.");
    return;
  }

  const settings = await getChatSettings(env, chat.id);

  if (data.startsWith("girl:mode:")) {
    const selected = normalizeMode(data.slice("girl:mode:".length));
    settings.mode = selected;
    await saveChatSettings(env, chat.id, settings);
    await answerCallback(env, query.id, "مود " + PERSONALITY_MODES[selected].label + " فعال شد.");
    await editMessage(env, chat.id, query.message.message_id, settingsText(settings), settingsKeyboard(settings));
    return;
  }

  if (data === "girl:provider:gemini" || data === "girl:provider:openrouter") {
    const provider = data.slice("girl:provider:".length);
    if (!providerConfigured(env, provider)) {
      await answerCallback(env, query.id, provider === "gemini"
        ? "اول GEMINI_API_KEY را در Cloudflare ثبت کن."
        : "اول OPENROUTER_API_KEY را در Cloudflare ثبت کن.");
      return;
    }

    settings.provider = normalizeProvider(provider);
    settings.model = settings.models[settings.provider] || getDefaultModel(env, settings.provider);
    await saveChatSettings(env, chat.id, settings);
    await answerCallback(env, query.id, "سرویس هوش مصنوعی روی " + AI_PROVIDERS[provider].shortLabel + " قرار گرفت.");
    await editMessage(env, chat.id, query.message.message_id, settingsText(settings), settingsKeyboard(settings));
    return;
  }

  if (data === "girl:settings:open") {
    await answerCallback(env, query.id);
    await editMessage(env, chat.id, query.message.message_id, settingsText(settings), settingsKeyboard(settings));
    return;
  }

  if (data === "girl:models:refresh") {
    await answerCallback(env, query.id, "دارم فهرست مدل‌ها را به‌روز می‌کنم…");
    await showModelsMenu(env, chat, settings, {
      messageId: query.message.message_id,
      forceRefresh: true
    });
    return;
  }

  if (data.startsWith("girl:models:open:")) {
    const page = parsePage(data.slice("girl:models:open:".length));
    await answerCallback(env, query.id);
    await showModelsMenu(env, chat, settings, {
      messageId: query.message.message_id,
      page
    });
    return;
  }

  if (data.startsWith("girl:models:page:")) {
    const page = parsePage(data.slice("girl:models:page:".length));
    await answerCallback(env, query.id);
    await showModelsMenu(env, chat, settings, {
      messageId: query.message.message_id,
      page,
      useCacheOnly: true
    });
    return;
  }

  if (data.startsWith("girl:model:")) {
    const index = Number.parseInt(data.slice("girl:model:".length), 10);
    if (!Number.isInteger(index) || index < 0) {
      await answerCallback(env, query.id, "مدل انتخاب‌شده معتبر نیست.");
      return;
    }

    const catalog = await readModelCatalog(env, settings.provider);
    const model = catalog && catalog.models[index];
    if (!model) {
      await answerCallback(env, query.id, "فهرست مدل‌ها قدیمی است؛ دوباره به‌روزرسانی کن.");
      return;
    }

    settings.model = model.id;
    settings.models[settings.provider] = model.id;
    await saveChatSettings(env, chat.id, settings);
    await answerCallback(env, query.id, "مدل " + model.id + " انتخاب شد.");
    await editMessage(env, chat.id, query.message.message_id, settingsText(settings), settingsKeyboard(settings));
    return;
  }

  await answerCallback(env, query.id, "این گزینه دیگر فعال نیست.");
}

async function showModelsMenu(env, chat, settings, options = {}) {
  let catalog = options.forceRefresh
    ? null
    : await readModelCatalog(env, settings.provider);

  if (!catalog && options.useCacheOnly) {
    await editOrSend(env, chat, options, "فهرست مدل‌ها در حافظه نیست؛ دکمه تازه‌سازی را بزن.", modelsErrorKeyboard());
    return;
  }

  if (!catalog || options.forceRefresh) {
    try {
      const models = await listProviderModels(env, settings.provider);
      catalog = { models, updatedAt: new Date().toISOString() };
      await env.GIRL_BOT_KV.put(modelCatalogKey(settings.provider), JSON.stringify(catalog));
    } catch (error) {
      const oldCatalog = await readModelCatalog(env, settings.provider);
      const detail = friendlyModelError(error, settings.provider);
      if (oldCatalog && Array.isArray(oldCatalog.models) && oldCatalog.models.length) {
        catalog = oldCatalog;
        options.warning = detail;
      } else {
        await editOrSend(env, chat, options, detail, modelsErrorKeyboard());
        return;
      }
    }
  }

  const models = Array.isArray(catalog.models) ? catalog.models : [];
  if (!models.length) {
    await editOrSend(env, chat, options, "هیچ مدل سازگار با گفت‌وگوی متنی پیدا نشد. کلید API و دسترسی حساب را بررسی کن.", modelsErrorKeyboard());
    return;
  }

  const pageCount = Math.max(1, Math.ceil(models.length / MODEL_PAGE_SIZE));
  const page = Math.min(pageCount - 1, Math.max(0, options.page || 0));
  const start = page * MODEL_PAGE_SIZE;
  const pageModels = models.slice(start, start + MODEL_PAGE_SIZE);
  const providerName = AI_PROVIDERS[settings.provider].label;
  const updatedAt = catalog.updatedAt ? new Date(catalog.updatedAt).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" }) : "نامشخص";
  const lines = [
    "مدل‌های قابل استفاده برای " + providerName,
    "مدل فعلی: " + settings.model,
    "صفحه " + (page + 1) + " از " + pageCount + " · تعداد مدل‌ها: " + models.length,
    "آخرین به‌روزرسانی: " + updatedAt
  ];
  if (options.warning) lines.push("\n⚠️ " + options.warning);
  if (settings.provider === "openrouter") {
    lines.push("\n🆓 یعنی بدون قیمت مدل در کاتالوگ؛ 💳 یعنی مدل قیمت‌دار دارد.");
  } else {
    lines.push("\nوجود مدل در فهرست به معنی رایگان‌بودن یا دسترسی فعال آن برای حساب تو نیست.");
  }
  lines.push("\nبرای انتخاب، روی نام مدل بزن:");

  const keyboard = pageModels.map((model, offset) => {
    const marker = model.id === settings.model ? "✅ " : "";
    const priceMark = settings.provider === "openrouter" ? (model.free ? "🆓 " : "💳 ") : "";
    return [{
      text: (marker + priceMark + model.name).slice(0, 64),
      callback_data: "girl:model:" + (start + offset)
    }];
  });

  const navigation = [];
  if (page > 0) navigation.push({ text: "⬅️ قبلی", callback_data: "girl:models:page:" + (page - 1) });
  if (page + 1 < pageCount) navigation.push({ text: "بعدی ➡️", callback_data: "girl:models:page:" + (page + 1) });
  if (navigation.length) keyboard.push(navigation);
  keyboard.push([{ text: "🔄 تازه‌سازی فهرست", callback_data: "girl:models:refresh" }]);
  keyboard.push([{ text: "↩️ بازگشت به تنظیمات", callback_data: "girl:settings:open" }]);

  await editOrSend(env, chat, options, lines.join("\n"), { inline_keyboard: keyboard });
}

async function editOrSend(env, chat, options, text, replyMarkup) {
  if (options.messageId) {
    await editMessage(env, chat.id, options.messageId, text, replyMarkup);
    return;
  }
  await sendText(env, chat.id, text, {
    replyToMessageId: options.replyToMessageId,
    messageThreadId: options.messageThreadId,
    replyMarkup
  });
}

async function editMessage(env, chatId, messageId, text, replyMarkup) {
  return telegram(env, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    reply_markup: replyMarkup
  });
}

function settingsText(settings) {
  return [
    "تنظیمات رُزا 🌸",
    "مود شخصیت: " + PERSONALITY_MODES[settings.mode].label,
    "سرویس هوش مصنوعی: " + AI_PROVIDERS[settings.provider].label,
    "مدل فعال: " + settings.model,
    "",
    "برای انتخاب مدل، دکمه مدل‌ها را بزن. برای دریافت مدل‌های جدید هم فهرست را تازه‌سازی کن."
  ].join("\n");
}

function settingsKeyboard(settings) {
  const rows = Object.entries(PERSONALITY_MODES).map(([id, mode]) => [{
    text: (settings.mode === id ? "✅ " : "") + mode.label,
    callback_data: "girl:mode:" + id
  }]);

  rows.push([
    {
      text: (settings.provider === "gemini" ? "✅ " : "") + "Google Gemini",
      callback_data: "girl:provider:gemini"
    },
    {
      text: (settings.provider === "openrouter" ? "✅ " : "") + "OpenRouter",
      callback_data: "girl:provider:openrouter"
    }
  ]);
  rows.push([
    { text: "🤖 انتخاب مدل: " + String(settings.model).slice(0, 24), callback_data: "girl:models:open:0" },
    { text: "🔄 تازه‌سازی مدل‌ها", callback_data: "girl:models:refresh" }
  ]);
  return { inline_keyboard: rows };
}

function modelsErrorKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "🔄 تلاش دوباره", callback_data: "girl:models:refresh" }],
      [{ text: "↩️ بازگشت به تنظیمات", callback_data: "girl:settings:open" }]
    ]
  };
}

function providerConfigured(env, provider) {
  return provider === "openrouter"
    ? Boolean(env.OPENROUTER_API_KEY)
    : Boolean(env.GEMINI_API_KEY);
}

function friendlyModelError(error, provider) {
  const message = String(error && error.message || error);
  if (message.includes("GEMINI_API_KEY")) return "کلید Gemini هنوز در Secretهای Worker ثبت نشده است.";
  if (message.includes("OPENROUTER_API_KEY")) return "کلید OpenRouter هنوز در Secretهای Worker ثبت نشده است.";
  if (message.includes("429")) return "سرویس فهرست مدل‌ها محدودیت درخواست داده؛ کمی بعد دوباره امتحان کن.";
  return "دریافت فهرست " + AI_PROVIDERS[provider].shortLabel + " ناموفق بود. کلید API، دسترسی حساب و لاگ Worker را بررسی کن.";
}

async function readModelCatalog(env, provider) {
  const raw = await env.GIRL_BOT_KV.get(modelCatalogKey(provider));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.models)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function modelCatalogKey(provider) {
  return MODELS_PREFIX + normalizeProvider(provider);
}

function parsePage(value) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed >= 0 ? Math.min(parsed, 1000) : 0;
}

function getTelegramDisplayName(user) {
  if (!user || typeof user !== "object") return "";
  const fullName = [user.first_name, user.last_name]
    .filter(value => typeof value === "string" && value.trim())
    .join(" ")
    .trim();
  if (fullName) return fullName.slice(0, 100);
  if (typeof user.username === "string" && user.username.trim()) {
    return "@" + user.username.replace(/^@/, "").slice(0, 80);
  }
  return "";
}

async function shouldRespond(env, message) {
  const chatType = message.chat.type;
  if (chatType === "private") return true;
  if (chatType !== "group" && chatType !== "supergroup") return false;

  const bot = await getBotIdentity(env);
  const reply = message.reply_to_message;
  if (reply && reply.from && Number(reply.from.id) === Number(bot.id)) return true;

  const username = String(bot.username || env.BOT_USERNAME || "").replace(/^@/, "").toLowerCase();
  if (!username) return false;

  const text = String(message.text || "");
  if (text.toLowerCase().includes("@" + username)) return true;

  return Array.isArray(message.entities) && message.entities.some(entity => {
    if (entity.type !== "mention") return false;
    const mention = text.slice(entity.offset, entity.offset + entity.length).toLowerCase();
    return mention === "@" + username;
  });
}

async function canChangeSettings(env, chat, userId) {
  if (!userId) return false;
  if (chat.type === "private") return true;
  if (chat.type !== "group" && chat.type !== "supergroup") return false;

  try {
    const member = await telegram(env, "getChatMember", {
      chat_id: chat.id,
      user_id: userId
    });
    return member.status === "creator" || member.status === "administrator";
  } catch (error) {
    console.warn("Could not verify Telegram group admin status", String(error && error.message || error));
    return false;
  }
}

async function getChatSettings(env, chatId) {
  const key = String(chatId);
  const cached = settingsCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return { ...cached.value };

  let settings = defaultChatSettings(env);
  const raw = await env.GIRL_BOT_KV.get(SETTINGS_PREFIX + key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      settings = normalizeChatSettings(parsed, env);
    } catch {
      console.warn("Invalid chatbot settings found; using defaults", { chatId: key });
    }
  }

  settingsCache.set(key, { value: settings, expiresAt: Date.now() + SETTINGS_CACHE_TTL_MS });
  if (settingsCache.size > 500) {
    const firstKey = settingsCache.keys().next().value;
    if (firstKey !== undefined) settingsCache.delete(firstKey);
  }
  return { ...settings };
}

function defaultChatSettings(env) {
  const provider = normalizeProvider(env.AI_PROVIDER || "gemini");
  const geminiModel = getDefaultModel(env, "gemini");
  const openRouterModel = getDefaultModel(env, "openrouter");
  return {
    mode: "natural",
    provider,
    model: provider === "gemini" ? geminiModel : openRouterModel,
    models: {
      gemini: geminiModel,
      openrouter: openRouterModel
    }
  };
}

function normalizeChatSettings(value, env) {
  const defaults = defaultChatSettings(env);
  const provider = normalizeProvider(value && value.provider || defaults.provider);
  const savedModels = value && value.models && typeof value.models === "object" ? value.models : {};
  const legacyActiveModel = String(value && value.model || "");

  const geminiModel = normalizeStoredModel(
    "gemini",
    savedModels.gemini || (provider === "gemini" ? legacyActiveModel : ""),
    defaults.models.gemini
  );
  const openRouterModel = normalizeStoredModel(
    "openrouter",
    savedModels.openrouter || (provider === "openrouter" ? legacyActiveModel : ""),
    defaults.models.openrouter
  );
  const models = {
    gemini: geminiModel,
    openrouter: openRouterModel
  };

  return {
    mode: normalizeMode(value && value.mode),
    provider,
    model: models[provider],
    models
  };
}

function normalizeStoredModel(provider, value, fallback) {
  const model = String(value || "").trim();
  if (provider === "gemini") {
    return /^gemini-[a-z0-9._-]+$/i.test(model) ? model : fallback;
  }
  return /^[a-z0-9._:/-]{1,180}$/i.test(model) && !/^gemini-/i.test(model)
    ? model
    : fallback;
}

async function saveChatSettings(env, chatId, settings) {
  const key = String(chatId);
  const normalized = normalizeChatSettings(settings, env);
  await env.GIRL_BOT_KV.put(SETTINGS_PREFIX + key, JSON.stringify(normalized));
  settingsCache.set(key, { value: normalized, expiresAt: Date.now() + SETTINGS_CACHE_TTL_MS });
}

function parseCommand(text) {
  const match = String(text || "").match(/^\/([a-z0-9_]+)(?:@([a-z0-9_]+))?(?:\s+[\s\S]*)?$/i);
  if (!match) return null;
  return { name: match[1].toLowerCase(), target: match[2] || "" };
}

function removeBotMention(text, username) {
  const cleanUsername = String(username || "").replace(/^@/, "");
  if (!/^[a-z0-9_]+$/i.test(cleanUsername)) return String(text || "").trim();
  return String(text || "").replace(new RegExp("@" + cleanUsername, "ig"), "").trim();
}

function constantTimeEqual(left, right) {
  const a = String(left || "");
  const b = String(right || "");
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}

function jsonResponse(data) {
  return new Response(JSON.stringify(data, null, 2), {
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}
