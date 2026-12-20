import test from "node:test";
import assert from "node:assert/strict";
import { PERSONALITY_EVALUATION_CASES } from "../src/personality/evaluation-cases.mjs";

test("scenario pack spans core social and conversational situations", () => {
  const categories = new Set(PERSONALITY_EVALUATION_CASES.map(item => item.category));
  for (const category of [
    "greeting", "teasing", "disagreement", "compliment", "serious",
    "factual", "follow-up", "banter", "mock-offense", "boundary",
    "group", "pickup-line", "rejection", "ambiguity", "roleplay"
  ]) {
    assert.ok(categories.has(category), "missing scenario category: " + category);
  }
});

test("every scenario defines both the desired behavior and anti-patterns", () => {
  for (const scenario of PERSONALITY_EVALUATION_CASES) {
    assert.ok(scenario.id);
    assert.ok(["natural", "playful", "flirty", "anime"].includes(scenario.mode));
    assert.ok(scenario.objective.length >= 20);
    assert.ok(Array.isArray(scenario.avoid) && scenario.avoid.length >= 2);
  }
});

test("serious situations are covered in every personality mode", () => {
  for (const mode of ["natural", "playful", "flirty", "anime"]) {
    assert.ok(
      PERSONALITY_EVALUATION_CASES.some(item => item.mode === mode && item.category === "serious"),
      "missing serious-mode regression for " + mode
    );
  }
});