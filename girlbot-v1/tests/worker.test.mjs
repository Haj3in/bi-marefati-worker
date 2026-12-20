import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.mjs";

test("health endpoint reports project identity without exposing secrets", async () => {
  const response = await worker.fetch(
    new Request("https://girlbot.test/health"),
    {
      BOT_TOKEN: "private-token",
      TELEGRAM_WEBHOOK_SECRET: "private-secret",
      OPENROUTER_API_KEY: "private-api-key",
      GIRL_BOT_KV: { get() {}, put() {} }
    }
  );

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.project, "girlbot-v1");
  assert.equal(body.defaultMode, "natural");
  assert.equal(body.autoParticipation, false);
  assert.equal(JSON.stringify(body).includes("private-token"), false);
  assert.equal(JSON.stringify(body).includes("private-api-key"), false);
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