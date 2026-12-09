import test from "node:test";
import assert from "node:assert/strict";
import { scoreAttempt, scoreQuestion, missionScore } from "../src/js/scoring.js";

test("first attempt is 100 points", () => {
  assert.equal(scoreAttempt(1, false), 100);
});

test("three wrong attempts give no question points", () => {
  assert.equal(scoreQuestion(3, false, false), 0);
});

test("second attempt and hint affect the score", () => {
  assert.equal(scoreAttempt(2, false), 60);
  assert.equal(scoreAttempt(1, true), 80);
});

test("replaying mission does not duplicate completion bonus", () => {
  assert.equal(missionScore([100, 100], false), 200);
  assert.equal(missionScore([100, 100], true), 300);
});
