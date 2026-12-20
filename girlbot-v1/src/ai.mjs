import { buildSystemPrompt, normalizeMode } from "./personality.mjs";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function generateReply(env, input) {
  if (!env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const model = String(env.AI_MODEL || "openrouter/free").trim();
  const mode = normalizeMode(input.mode);
  const maxTokens = clampInteger(env.AI_MAX_TOKENS, 700, 300, 1200);
  const temperature = clampNumber(env.AI_TEMPERATURE, 0.85, 0.5, 1.15);

  const requestBody = {
    model,
    messages: [
      {
        role: "system",
        content: buildSystemPrompt(mode, env.BOT_DISPLAY_NAME || "رُزا")
      },
      {
        role: "user",
        content: buildUserContent(input.text, input.replyContext)
      }
    ],
    temperature,
    max_tokens: maxTokens,
    stream: false
  };

  const controller = new AbortController();
  const timeoutMs = clampInteger(env.AI_TIMEOUT_MS, 25000, 8000, 45000);
  const timeoutId = setTimeout(() => controller.abort("AI request timeout"), timeoutMs);

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "authorization": "Bearer " + env.OPENROUTER_API_KEY,
        "content-type": "application/json",
        "http-referer": "https://workers.dev",
        "x-title": "Girl Chatbot"
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    const raw = await response.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("OpenRouter returned invalid JSON");
    }

    if (!response.ok) {
      const detail = data && data.error && data.error.message
        ? data.error.message
        : ("HTTP " + response.status);
      const error = new Error("OpenRouter request failed: " + detail);
      error.status = response.status;
      throw error;
    }

    const message = data && data.choices && data.choices[0] && data.choices[0].message;
    const answer = extractText(message && message.content);
    if (!answer) {
      throw new Error("OpenRouter returned an empty assistant response");
    }

    console.log("Girl chatbot AI request completed", {
      model: data.model || model,
      promptTokens: data.usage && data.usage.prompt_tokens || null,
      completionTokens: data.usage && data.usage.completion_tokens || null
    });

    return answer.slice(0, 12000);
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildUserContent(text, replyContext) {
  const parts = [];
  if (replyContext) {
    parts.push("پیامی که کاربر به آن پاسخ داده است:\n" + String(replyContext).slice(0, 1800));
  }
  parts.push("پیام فعلی کاربر:\n" + String(text || "").slice(0, 7000));
  return parts.join("\n\n");
}

function extractText(content) {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .filter(item => item && item.type === "text" && typeof item.text === "string")
      .map(item => item.text)
      .join("\n")
      .trim();
  }
  return "";
}

function clampInteger(value, fallback, min, max) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

function clampNumber(value, fallback, min, max) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}