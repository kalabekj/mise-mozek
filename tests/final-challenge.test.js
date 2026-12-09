import test from "node:test";
import assert from "node:assert/strict";
import { createFinalSession, isFinalAnswerCorrect } from "../src/components/FinalChallenge.js";

test("final challenge starts in intro", () => {
  const session = createFinalSession();
  assert.equal(session.missionId, "final-challenge");
  assert.equal(session.phase, "intro");
  assert.deepEqual(session.scores, []);
});

test("final challenge combines identity and incident knowledge", () => {
  assert.equal(isFinalAnswerCorrect(0, "decline"), true);
  assert.equal(isFinalAnswerCorrect(1, "verify"), true);
  assert.equal(isFinalAnswerCorrect(2, "protect"), true);
  assert.equal(isFinalAnswerCorrect(3, "report"), true);
  assert.equal(isFinalAnswerCorrect(4, "activate"), true);
});

test("final challenge rejects unsafe shortcuts", () => {
  assert.equal(isFinalAnswerCorrect(0, "approve"), false);
  assert.equal(isFinalAnswerCorrect(1, "claim"), false);
  assert.equal(isFinalAnswerCorrect(4, "erase"), false);
});
