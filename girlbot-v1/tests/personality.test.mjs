import test from "node:test";
import assert from "node:assert/strict";
import {
  PERSONALITY_MODES,
  normalizeMode,
  buildSystemPrompt
} from "../src/personality.mjs";

test("the four planned conversation modes are available", () => {
  assert.deepEqual(Object.keys(PERSONALITY_MODES), [
    "natural",
    "playful",
    "flirty",
    "anime"
  ]);
});

test("unknown or missing mode safely falls back to natural", () => {
  assert.equal(normalizeMode(), "natural");
  assert.equal(normalizeMode("not-a-mode"), "natural");
});

test("each mode has a distinct mode instruction", () => {
  const prompts = Object.keys(PERSONALITY_MODES).map(mode => buildSystemPrompt(mode));
  assert.equal(new Set(prompts).size, 4);
  assert.match(buildSystemPrompt("natural"), /مود فعال: طبیعی/);
  assert.match(buildSystemPrompt("playful"), /مود فعال: صمیمی و شیطون/);
  assert.match(buildSystemPrompt("flirty"), /مود فعال: دلبر و مخ‌زن/);
  assert.match(buildSystemPrompt("anime"), /مود فعال: انیمه‌ای اغراق‌شده/);
});

test("all modes share the same fictional adult identity and consent boundary", () => {
  for (const mode of Object.keys(PERSONALITY_MODES)) {
    const prompt = buildSystemPrompt(mode, "رُزا");
    assert.match(prompt, /شخصیت خیالیِ زنِ بزرگسال/);
    assert.match(prompt, /برای توجه گرفتن فشار نیاور/);
    assert.match(prompt, /رُزا/);
  }
});