import { generateReply } from "./ai.mjs";
import { PERSONALITY_VERSION, PERSONALITY_MODES, normalizeMode } from "./personality.mjs";
import {
  answerCallback,
  getBotIdentity,
  sendText,
  telegram
} from "./telegram.mjs";

const SETTINGS_PREFIX = "girlbot:v1:settings:";
const SETTINGS_CACHE_TTL_MS = 45000;
const settingsCache = new Map();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return jsonResponse({
        status: "ok",
        project: "girlbot-v1",
        personalityVersion: PERSONALITY_VERSION,
        telegramTokenConfigured: Boolean(env.BOT_TOKEN),
        webhookSecretConfigured: Boolean(env.TELEGRAM_WEBHOOK_SECRET),
        openRouterConfigured: Boolean(env.OPENROUTER_API_KEY),
        kvConfigured: Boolean(env.GIRL_BOT_KV && typeof env.GIRL_BOT_KV.get === "function"),
        defaultModel: env.AI_MODEL || "openrouter/free",
        defaultMode: "natural",
        autoParticipation: false,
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
          replyMarkup: settingsKeyboard(settings.mode)
        }
      );
      return;
    }

    if (command.name === "help") {
      await sendText(
        env,
        message.chat.id,
        "برای حرف‌زدن کافیه در چت خصوصی پیام بدی؛ در گروه منو منشن کن یا به یکی از پیام‌هام ریپلای بزن.\n\n/settings — تنظیم مود شخصیت\n/help — راهنما",
        { replyToMessageId: message.message_id, messageThreadId: message.message_thread_id }
      );
      return;
    }

    if (command.name === "settings") {
      const settings = await getChatSettings(env, message.chat.id);
      await sendText(
        env,
        message.chat.id,
        "حال‌وهوای فعلی من: " + PERSONALITY_MODES[settings.mode].label + "\nهر وقت خواستی می‌تونی عوضش کنی 🌷",
        {
          replyToMessageId: message.message_id,
          messageThreadId: message.message_thread_id,
          replyMarkup: settingsKeyboard(settings.mode)
        }
      );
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
  if (!data.startsWith("girl:mode:")) return;
  if (!query.message || !query.message.chat) {
    await answerCallback(env, query.id, "این تنظیم از اینجا در دسترس نیست.");
    return;
  }

  const chat = query.message.chat;
  if (!await canChangeSettings(env, chat, query.from && query.from.id)) {
    await answerCallback(env, query.id, "تغییر مود فقط برای مدیرهای گروه فعاله.");
    return;
  }

  const selected = normalizeMode(data.slice("girl:mode:".length));
  const settings = { mode: selected };
  await saveChatSettings(env, chat.id, settings);
  await answerCallback(env, query.id, "مود " + PERSONALITY_MODES[selected].label + " فعال شد.");

  await telegram(env, "editMessageText", {
    chat_id: chat.id,
    message_id: query.message.message_id,
    text: "حال‌وهوای فعلی من: " + PERSONALITY_MODES[selected].label + "\nهر وقت خواستی می‌تونی عوضش کنی 🌷",
    reply_markup: settingsKeyboard(selected)
  });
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
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  let settings = { mode: "natural" };
  const raw = await env.GIRL_BOT_KV.get(SETTINGS_PREFIX + key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      settings = { mode: normalizeMode(parsed && parsed.mode) };
    } catch {
      console.warn("Invalid chatbot settings found; using defaults", { chatId: key });
    }
  }

  settingsCache.set(key, { value: settings, expiresAt: Date.now() + SETTINGS_CACHE_TTL_MS });
  if (settingsCache.size > 500) {
    const firstKey = settingsCache.keys().next().value;
    if (firstKey !== undefined) settingsCache.delete(firstKey);
  }
  return settings;
}

async function saveChatSettings(env, chatId, settings) {
  const key = String(chatId);
  const normalized = { mode: normalizeMode(settings && settings.mode) };
  await env.GIRL_BOT_KV.put(SETTINGS_PREFIX + key, JSON.stringify(normalized));
  settingsCache.set(key, { value: normalized, expiresAt: Date.now() + SETTINGS_CACHE_TTL_MS });
}

function settingsKeyboard(selectedMode) {
  const rows = Object.entries(PERSONALITY_MODES).map(([id, mode]) => [{
    text: (selectedMode === id ? "✅ " : "") + mode.label,
    callback_data: "girl:mode:" + id
  }]);
  return { inline_keyboard: rows };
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