import test from "node:test";
import assert from "node:assert/strict";
import { createPhishingSession } from "../src/components/PhishingRoom.js";

test("phishing mission begins with a simulated intro and five score slots", () => {
  const session = createPhishingSession();
  assert.equal(session.missionId, "phishing-detection");
  assert.equal(session.phase, "intro");
  assert.deepEqual(session.scores, []);
});

test("phishing room restores saved progress without resetting attempts", () => {
  const saved = {
    missionId: "phishing-detection",
    phase: "clues",
    clueIndex: 2,
    attempts: 1,
    hintUsed: true,
    scores: [100, 80],
    foundClues: ["sender", "urgency"],
    feedback: "saved feedback",
    canContinue: false
  };
  assert.deepEqual(createPhishingSession(saved), saved);
});
