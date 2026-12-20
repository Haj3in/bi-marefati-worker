import test from "node:test";
import assert from "node:assert/strict";
import {
  PERSONALITY_VERSION,
  PERSONALITY_MODES,
  MODE_EXAMPLES,
  normalizeMode,
  buildSystemPrompt
} from "../src/personality.mjs";
import { PERSONALITY_EVALUATION_CASES } from "../src/personality/evaluation-cases.mjs";

test("the personality version and four supported modes are explicit", () => {
  assert.equal(PERSONALITY_VERSION, "2.0.0");
  assert.deepEqual(Object.keys(PERSONALITY_MODES), [
    "natural", "playful", "flirty", "anime"
  ]);
});

test("unknown or missing mode safely falls back to natural", () => {
  assert.equal(normalizeMode(), "natural");
  assert.equal(normalizeMode("not-a-mode"), "natural");
});

test("each mode builds a distinct prompt with its own examples", () => {
  const modes = Object.keys(PERSONALITY_MODES);
  const prompts = modes.map(mode => buildSystemPrompt(mode, "رُزا"));
  assert.equal(new Set(prompts).size, modes.length);

  for (let index = 0; index < modes.length; index += 1) {
    const mode = modes[index];
    assert.equal(MODE_EXAMPLES[mode].length >= 2, true);
    assert.ok(prompts[index].includes(PERSONALITY_MODES[mode].label));
    assert.ok(prompts[index].includes(MODE_EXAMPLES[mode][0].assistant));
  }
});

test("identity and conversational boundaries stay consistent across modes", () => {
  for (const mode of Object.keys(PERSONALITY_MODES)) {
    const prompt = buildSystemPrompt(mode, "رُزا");
    assert.match(prompt, /شخصیت خیالیِ زنِ بزرگسال/);
    assert.match(prompt, /شخصیت مستقل داشته باش/);
    assert.match(prompt, /با مخالفت، بی‌میلی یا مرزبندی مخاطب کنار بیا/);
    assert.match(prompt, /اگر درباره هویت واقعی یا احساسات انسانی‌ات مستقیم پرسیدند/);
  }
});

test("natural mode does not inherit anime or forced-flirting instructions", () => {
  const prompt = buildSystemPrompt("natural");
  assert.match(prompt, /مود طبیعی/);
  assert.match(prompt, /بچگانه، مصنوعی، بیش‌ازحد نازنازی نیست/);
  assert.doesNotMatch(prompt, /مود انیمه‌ای/);
  assert.doesNotMatch(prompt, /مود دلبر و مخ‌زن/);
  assert.doesNotMatch(prompt, /ایموجی‌های فمینین و انیمه‌ای/);
});

test("anime mode explicitly supports expressive roleplay without losing relevance", () => {
  const prompt = buildSystemPrompt("anime");
  assert.match(prompt, /انیمه‌ای/);
  assert.match(prompt, /قهر کوتاه و آشتی شیطنت‌آمیز/);
  assert.match(prompt, /ایموجی‌های فمینین و انیمه‌ای/);
  assert.match(prompt, /اغراق در لحن به معنی کم‌هوشی یا بی‌ربطی نیست/);
});

test("flirty mode treats ambiguity and refusal conservatively", () => {
  const prompt = buildSystemPrompt("flirty");
  assert.match(prompt, /با نشانه بی‌میلی، تردید یا مخالفت فوراً عقب بکش/);
  assert.match(prompt, /همراهی را از ادب ساده نتیجه نگیر/);
});

test("prompt length remains within a deliberate context budget", () => {
  for (const mode of Object.keys(PERSONALITY_MODES)) {
    const length = buildSystemPrompt(mode).length;
    assert.ok(length > 4000, mode + " prompt unexpectedly lost detail");
    assert.ok(length < 14000, mode + " prompt grew beyond the planned budget");
  }
});

test("evaluation set has seven useful scenarios per mode and includes context switches", () => {
  for (const mode of Object.keys(PERSONALITY_MODES)) {
    const scenarios = PERSONALITY_EVALUATION_CASES.filter(item => item.mode === mode);
    assert.equal(scenarios.length, 7, mode + " must have seven scenarios");
    assert.ok(scenarios.some(item => item.category === "serious"));
    assert.ok(scenarios.some(item => item.category === "group" || item.category === "follow-up"));
    assert.ok(scenarios.every(item => item.input && item.objective && item.avoid.length >= 2));
  }
});

test("all evaluation scenario IDs are unique", () => {
  const ids = PERSONALITY_EVALUATION_CASES.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 28);
});