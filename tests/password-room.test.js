import test from "node:test";
import assert from "node:assert/strict";
import { createPasswordSession, isPasswordAnswerCorrect } from "../src/components/PasswordRoom.js";

test("password mission begins in the intro with an empty score sheet", () => {
  const session = createPasswordSession();
  assert.equal(session.missionId, "password-security");
  assert.equal(session.phase, "intro");
  assert.deepEqual(session.scores, []);
});

test("password checks recognize risky, weak, and unverified examples separately", () => {
  assert.equal(isPasswordAnswerCorrect(0, "risky"), true);
  assert.equal(isPasswordAnswerCorrect(0, "suitable"), false);
  assert.equal(isPasswordAnswerCorrect(1, "improve"), true);
  assert.equal(isPasswordAnswerCorrect(2, "review"), true);
  assert.equal(isPasswordAnswerCorrect(2, "appearance"), false);
});

test("model passphrase requires exactly its four distinct example words", () => {
  assert.equal(isPasswordAnswerCorrect(3, ["kometa", "želva", "klavír", "bambus"]), true);
  assert.equal(isPasswordAnswerCorrect(3, ["kometa", "želva", "klavír", "škola"]), false);
  assert.equal(isPasswordAnswerCorrect(3, ["kometa", "želva", "klavír", "klavír"]), false);
  assert.equal(isPasswordAnswerCorrect(3, ["kometa", "želva", "klavír"]), false);
});

test("unsolicited multi-factor requests must be declined", () => {
  assert.equal(isPasswordAnswerCorrect(4, "decline"), true);
  assert.equal(isPasswordAnswerCorrect(4, "approve"), false);
});

test("password room restores attempts and selected model words", () => {
  const saved = {
    missionId: "password-security",
    phase: "tasks",
    stepIndex: 3,
    attempts: 1,
    hintUsed: true,
    scores: [100, 80, 60],
    selectedWords: ["kometa", "bambus"],
    feedback: "saved feedback",
    feedbackType: "hint",
    canContinue: false
  };
  assert.deepEqual(createPasswordSession(saved), saved);
});
