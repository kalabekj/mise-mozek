import test from "node:test";
import assert from "node:assert/strict";
import { createIncidentSession, isIncidentAnswerCorrect } from "../src/components/IncidentRoom.js";

test("incident room starts in intro", () => {
  const session = createIncidentSession();
  assert.equal(session.missionId, "incident-response");
  assert.equal(session.phase, "intro");
  assert.deepEqual(session.scores, []);
});

test("incident response starts with responsible notification", () => {
  assert.equal(isIncidentAnswerCorrect(0, "inform"), true);
  assert.equal(isIncidentAnswerCorrect(0, "everything"), false);
});

test("incident documentation accepts all evidence fields", () => {
  assert.equal(isIncidentAnswerCorrect(1, ["time","source","findings","actions"]), true);
  assert.equal(isIncidentAnswerCorrect(1, ["time","source","findings","rumors"]), false);
});

test("incident device isolation follows administrator rules", () => {
  assert.equal(isIncidentAnswerCorrect(2, "isolate"), true);
  assert.equal(isIncidentAnswerCorrect(2, "delete"), false);
});

test("incident scope is verified rather than guessed", () => {
  assert.equal(isIncidentAnswerCorrect(3, "verify"), true);
  assert.equal(isIncidentAnswerCorrect(3, "guess"), false);
});

test("incident restoration requires approval and checks", () => {
  assert.equal(isIncidentAnswerCorrect(4, "approve"), true);
  assert.equal(isIncidentAnswerCorrect(4, "instant"), false);
});
