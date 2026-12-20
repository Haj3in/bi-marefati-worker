const TELEGRAM_API = "https://api.telegram.org/bot";

export async function telegram(env, method, payload = {}) {
  if (!env.BOT_TOKEN) throw new Error("BOT_TOKEN is not configured");
  const response = await fetch(TELEGRAM_API + env.BOT_TOKEN + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Telegram returned a non-JSON response for " + method);
  }

  if (!response.ok || !result.ok) {
    throw new Error(result.description || ("Telegram API error: " + method));
  }
  return result.result;
}

export async function sendText(env, chatId, text, options = {}) {
  const content = String(text || "").trim();
  if (!content) return null;

  const chunks = splitTelegramText(content, 3900);
  let lastResult = null;

  for (let index = 0; index < chunks.length; index += 1) {
    const payload = {
      chat_id: chatId,
      text: chunks[index],
      disable_web_page_preview: true
    };
    if (index === 0 && options.replyToMessageId) {
      payload.reply_to_message_id = options.replyToMessageId;
      payload.allow_sending_without_reply = true;
    }
    if (index === 0 && options.replyMarkup) {
      payload.reply_markup = options.replyMarkup;
    }
    if (options.messageThreadId) {
      payload.message_thread_id = options.messageThreadId;
    }
    lastResult = await telegram(env, "sendMessage", payload);
  }
  return lastResult;
}

export async function answerCallback(env, callbackId, text = "") {
  return telegram(env, "answerCallbackQuery", {
    callback_query_id: callbackId,
    text: String(text || "").slice(0, 180)
  });
}

export async function getBotIdentity(env) {
  const now = Date.now();
  if (botIdentityCache && botIdentityCache.expiresAt > now) {
    return botIdentityCache.value;
  }
  const value = await telegram(env, "getMe");
  botIdentityCache = { value, expiresAt: now + 10 * 60 * 1000 };
  return value;
}

let botIdentityCache = null;

function splitTelegramText(text, limit) {
  const result = [];
  let remaining = text;

  while (remaining.length > limit) {
    let cut = remaining.lastIndexOf("\n", limit);
    if (cut < Math.floor(limit * 0.6)) cut = remaining.lastIndexOf(" ", limit);
    if (cut < Math.floor(limit * 0.6)) cut = limit;
    result.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trim();
  }

  if (remaining) result.push(remaining);
  return result;
}