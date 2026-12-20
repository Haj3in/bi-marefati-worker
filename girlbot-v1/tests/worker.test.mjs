import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.mjs";

test("health endpoint reports configured providers without exposing secrets", async () => {
  const response = await worker.fetch(
    new Request("https://girlbot.test/health"),
    {
      BOT_TOKEN: "private-token",
      TELEGRAM_WEBHOOK_SECRET: "private-secret",
      GEMINI_API_KEY: "private-gemini-key",
      OPENROUTER_API_KEY: "private-openrouter-key",
      GIRL_BOT_KV: { get() {}, put() {} }
    }
  );

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.project, "girlbot-v1");
  assert.equal(body.defaultMode, "natural");
  assert.equal(body.defaultProvider, "gemini");
  assert.equal(body.defaultModel, "gemini-3.8-flash");
  assert.equal(body.geminiApiConfigured, true);
  assert.equal(body.openRouterConfigured, true);
  assert.equal(body.autoParticipation, false);
  const serialized = JSON.stringify(body);
  assert.equal(serialized.includes("private-token"), false);
  assert.equal(serialized.includes("private-secret"), false);
  assert.equal(serialized.includes("private-gemini-key"), false);
  assert.equal(serialized.includes("private-openrouter-key"), false);
});

test("unknown routes return 404", async () => {
  const response = await worker.fetch(
    new Request("https://girlbot.test/anything"),
    {}
  );
  assert.equal(response.status, 404);
});

test("webhook rejects requests with the wrong Telegram secret", async () => {
  const response = await worker.fetch(
    new Request("https://girlbot.test/telegram", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Telegram-Bot-Api-Secret-Token": "wrong-secret"
      },
      body: "{}"
    }),
    { TELEGRAM_WEBHOOK_SECRET: "expected-secret" }
  );
  assert.equal(response.status, 401);
});

test("webhook acknowledges a valid empty update", async () => {
  const response = await worker.fetch(
    new Request("https://girlbot.test/telegram", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Telegram-Bot-Api-Secret-Token": "expected-secret"
      },
      body: "{}"
    }),
    {
      TELEGRAM_WEBHOOK_SECRET: "expected-secret",
      GIRL_BOT_KV: { get: async () => null, put: async () => {} }
    }
  );
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "OK");
});

test("provider selection is saved per chat in KV", async () => {
  const kv = new Map();
  const originalFetch = globalThis.fetch;
  const telegramCalls = [];
  globalThis.fetch = async (url, init) => {
    telegramCalls.push({ url: String(url), body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ ok: true, result: true }), { status: 200 });
  };

  try {
    const update = {
      callback_query: {
        id: "provider-callback",
        data: "girl:provider:openrouter",
        from: { id: 501, first_name: "Tester" },
        message: { message_id: 20, chat: { id: 700501, type: "private" } }
      }
    };
    const response = await worker.fetch(
      new Request("https://girlbot.test/telegram", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "X-Telegram-Bot-Api-Secret-Token": "expected-secret"
        },
        body: JSON.stringify(update)
      }),
      {
        BOT_TOKEN: "test-telegram-token",
        TELEGRAM_WEBHOOK_SECRET: "expected-secret",
        OPENROUTER_API_KEY: "test-openrouter-key",
        GIRL_BOT_KV: {
          get: async key => kv.get(key) || null,
          put: async (key, value) => kv.set(key, value)
        }
      }
    );
    assert.equal(response.status, 200);
    const saved = JSON.parse(kv.get("girlbot:v1:settings:700501"));
    assert.equal(saved.provider, "openrouter");
    assert.equal(saved.model, "openrouter/free");
    assert.ok(telegramCalls.some(call => call.url.endsWith("/answerCallbackQuery")));
    assert.ok(telegramCalls.some(call => call.url.endsWith("/editMessageText")));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("model selection stores the chosen Gemini model in the chat settings", async () => {
  const kv = new Map([
    ["girlbot:v1:settings:700502", JSON.stringify({
      mode: "natural",
      provider: "gemini",
      model: "gemini-3.8-flash"
    })],
    ["girlbot:v3:models:gemini", JSON.stringify({
      updatedAt: "2026-12-20T12:00:00.000Z",
      models: [
        { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash" },
        { id: "gemini-4-neon", name: "Gemini 4 Neon" }
      ]
    })]
  ]);
  const originalFetch = globalThis.fetch;
  const telegramMethods = [];
  globalThis.fetch = async url => {
    telegramMethods.push(String(url).split("/").pop());
    return new Response(JSON.stringify({ ok: true, result: true }), { status: 200 });
  };

  try {
    const update = {
      callback_query: {
        id: "model-callback",
        data: "girl:model:1",
        from: { id: 502, first_name: "Tester" },
        message: { message_id: 21, chat: { id: 700502, type: "private" } }
      }
    };
    const response = await worker.fetch(
      new Request("https://girlbot.test/telegram", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "X-Telegram-Bot-Api-Secret-Token": "expected-secret"
        },
        body: JSON.stringify(update)
      }),
      {
        BOT_TOKEN: "test-telegram-token",
        TELEGRAM_WEBHOOK_SECRET: "expected-secret",
        GEMINI_API_KEY: "test-gemini-key",
        GIRL_BOT_KV: {
          get: async key => kv.get(key) || null,
          put: async (key, value) => kv.set(key, value)
        }
      }
    );
    assert.equal(response.status, 200);
    const saved = JSON.parse(kv.get("girlbot:v1:settings:700502"));
    assert.equal(saved.provider, "gemini");
    assert.equal(saved.model, "gemini-4-neon");
    assert.deepEqual(telegramMethods, ["answerCallbackQuery", "editMessageText"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
