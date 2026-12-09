import test from "node:test";
import assert from "node:assert/strict";
import { createDataSession, isDataAnswerCorrect } from "../src/components/DataRoom.js";

test("data mission starts in intro with an empty score sheet", () => {
  const session = createDataSession();
  assert.equal(session.missionId, "data-recovery");
  assert.equal(session.phase, "intro");
  assert.equal(session.stepIndex, 0);
  assert.deepEqual(session.scores, []);
});

test("data mission selects the verified isolated backup", () => {
  assert.equal(isDataAnswerCorrect(0, "B"), true);
  assert.equal(isDataAnswerCorrect(0, "A"), false);
  assert.equal(isDataAnswerCorrect(0, "C"), false);
});

test("data mission accepts all safety criteria and rejects extras", () => {
  assert.equal(isDataAnswerCorrect(1, ["age", "trust", "damage", "loss"]), true);
  assert.equal(isDataAnswerCorrect(1, ["age", "trust", "damage", "loss", "speed"]), false);
});

test("data mission requires safe isolated recovery environment", () => {
  assert.equal(isDataAnswerCorrect(2, "safe"), true);
  assert.equal(isDataAnswerCorrect(2, "unsafe"), false);
});

test("data mission requires verification test and data check", () => {
  assert.equal(isDataAnswerCorrect(3, ["verify", "test", "check"]), true);
  assert.equal(isDataAnswerCorrect(3, ["verify", "test", "skip"]), false);
});

test("data mission requires responsible approval before restoration", () => {
  assert.equal(isDataAnswerCorrect(4, "approve"), true);
  assert.equal(isDataAnswerCorrect(4, "now"), false);
});

test("data mission restores a saved session unchanged", () => {
  const saved = {
    missionId: "data-recovery",
    phase: "tasks",
    stepIndex: 3,
    attempts: 1,
    hintUsed: true,
    scores: [100, 80, 60],
    selectedIds: ["verify", "test"],
    feedback: "saved",
    feedbackType: "hint",
    canContinue: false
  };
  assert.deepEqual(createDataSession(saved), saved);
});
