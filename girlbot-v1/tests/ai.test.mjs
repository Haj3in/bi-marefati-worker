import test from "node:test";
import assert from "node:assert/strict";
import { generateReply, getDefaultModel, listProviderModels } from "../src/ai.mjs";

async function withMockFetch(mock, run) {
  const original = globalThis.fetch;
  globalThis.fetch = mock;
  try {
    await run();
  } finally {
    globalThis.fetch = original;
  }
}

test("Gemini generation sends the selected model, system prompt, and safe API-key header", async () => {
  await withMockFetch(async (url, init) => {
    assert.match(String(url), /\/v1beta\/models\/gemini-3\.8-flash:generateContent$/);
    assert.equal(init.method, "POST");
    assert.equal(init.headers["x-goog-api-key"], "test-gemini-key");
    assert.equal(init.headers.authorization, undefined);

    const body = JSON.parse(init.body);
    assert.ok(body.systemInstruction.parts[0].text.includes("رُزا"));
    assert.ok(body.contents[0].parts[0].text.includes("پیام فعلی کاربر"));
    assert.equal(body.generationConfig.maxOutputTokens, 900);

    return new Response(JSON.stringify({
      modelVersion: "gemini-3.8-flash",
      candidates: [{ content: { parts: [{ text: "سلام، خوبی؟ 🌸" }] } }],
      usageMetadata: { promptTokenCount: 80, candidatesTokenCount: 12 }
    }), { status: 200 });
  }, async () => {
    const answer = await generateReply({
      GEMINI_API_KEY: "test-gemini-key",
      AI_MAX_TOKENS: "900"
    }, {
      provider: "gemini",
      model: "gemini-3.8-flash",
      mode: "natural",
      text: "سلام",
      speakerName: "آزمایش",
      chatType: "private"
    });
    assert.equal(answer, "سلام، خوبی؟ 🌸");
  });
});

test("OpenRouter remains available as the alternate provider", async () => {
  await withMockFetch(async (url, init) => {
    assert.equal(String(url), "https://openrouter.ai/api/v1/chat/completions");
    assert.equal(init.headers.authorization, "Bearer test-openrouter-key");
    const body = JSON.parse(init.body);
    assert.equal(body.model, "openai/gpt-test");
    return new Response(JSON.stringify({
      model: "openai/gpt-test",
      choices: [{ message: { content: "پاسخ از OpenRouter" } }]
    }), { status: 200 });
  }, async () => {
    const answer = await generateReply({
      OPENROUTER_API_KEY: "test-openrouter-key"
    }, {
      provider: "openrouter",
      model: "openai/gpt-test",
      mode: "playful",
      text: "سلام",
      chatType: "private"
    });
    assert.equal(answer, "پاسخ از OpenRouter");
  });
});

test("Gemini model catalog only returns models that support generateContent", async () => {
  let calls = 0;
  await withMockFetch(async (url, init) => {
    calls += 1;
    assert.equal(init.method, "GET");
    assert.equal(init.headers["x-goog-api-key"], "test-gemini-key");
    return new Response(JSON.stringify({
      models: [
        {
          name: "models/gemini-3.8-flash",
          baseModelId: "gemini-3.8-flash",
          displayName: "Gemini 3.8 Flash",
          supportedGenerationMethods: ["generateContent"]
        },
        {
          name: "models/gemini-live",
          baseModelId: "gemini-live",
          displayName: "Gemini Live",
          supportedGenerationMethods: ["bidiGenerateContent"]
        },
        {
          name: "models/gemini-embedding",
          baseModelId: "gemini-embedding",
          displayName: "Gemini Embedding",
          supportedGenerationMethods: ["embedContent"]
        }
      ]
    }), { status: 200 });
  }, async () => {
    const models = await listProviderModels({ GEMINI_API_KEY: "test-gemini-key" }, "gemini");
    assert.equal(calls, 1);
    assert.deepEqual(models.map(model => model.id), ["gemini-3.8-flash"]);
  });
});

test("OpenRouter model catalog keeps text chat models and labels free pricing", async () => {
  await withMockFetch(async (url, init) => {
    const parsedUrl = new URL(String(url));
    assert.equal(parsedUrl.searchParams.get("output_modalities"), "text");
    assert.equal(init.headers.authorization, "Bearer test-openrouter-key");
    return new Response(JSON.stringify({
      data: [
        {
          id: "provider/free-chat",
          name: "Free Chat",
          endpoints: ["/api/v1/chat/completions"],
          architecture: { output_modalities: ["text"] },
          pricing: { prompt: "0", completion: "0" }
        },
        {
          id: "provider/paid-chat",
          name: "Paid Chat",
          endpoints: ["/api/v1/chat/completions"],
          architecture: { output_modalities: ["text"] },
          pricing: { prompt: "0.000001", completion: "0.000002" }
        },
        {
          id: "provider/embedding",
          name: "Embedding",
          endpoints: ["/api/v1/embeddings"],
          architecture: { output_modalities: ["text"] },
          pricing: { prompt: "0", completion: "0" }
        }
      ]
    }), { status: 200 });
  }, async () => {
    const models = await listProviderModels({ OPENROUTER_API_KEY: "test-openrouter-key" }, "openrouter");
    assert.equal(models[0].id, "openrouter/free");
    assert.equal(models.find(model => model.id === "provider/free-chat").free, true);
    assert.equal(models.find(model => model.id === "provider/paid-chat").free, false);
    assert.equal(models.some(model => model.id === "provider/embedding"), false);
  });
});

test("Gemini is the default provider model and a missing key fails clearly", async () => {
  assert.equal(getDefaultModel({ AI_PROVIDER: "gemini" }, "gemini"), "gemini-3.8-flash");
  await assert.rejects(
    listProviderModels({}, "gemini"),
    /GEMINI_API_KEY is not configured/
  );
});
