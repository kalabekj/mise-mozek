import test from "node:test";
import assert from "node:assert/strict";
import { createNetworkSession, isNetworkAnswerCorrect } from "../src/components/NetworkRoom.js";

test("network mission starts in the intro with an empty score sheet", () => {
  const session = createNetworkSession();
  assert.equal(session.missionId, "network-defense");
  assert.equal(session.phase, "intro");
  assert.equal(session.stepIndex, 0);
  assert.deepEqual(session.scores, []);
});

test("network timeline requires the exact chronological event order", () => {
  const correct = ["login", "failures", "device", "files", "update"];
  assert.equal(isNetworkAnswerCorrect(0, correct), true);
  assert.equal(isNetworkAnswerCorrect(0, ["login", "failures", "update", "files", "device"]), false);
});

test("network room recognizes all suspicious events without regular activity", () => {
  assert.equal(isNetworkAnswerCorrect(1, ["failures", "device", "files"]), true);
  assert.equal(isNetworkAnswerCorrect(1, ["failures", "device", "files", "update"]), false);
  assert.equal(isNetworkAnswerCorrect(1, ["failures", "device"]), false);
});

test("network room validates related event pairs independently of order", () => {
  assert.equal(isNetworkAnswerCorrect(2, ["device-files", "failures-device"]), true);
  assert.equal(isNetworkAnswerCorrect(2, ["failures-device", "login-update"]), false);
});

test("network room requires supported conclusions and excludes overclaims", () => {
  assert.equal(isNetworkAnswerCorrect(3, ["related", "verify", "files", "no-proof"]), true);
  assert.equal(isNetworkAnswerCorrect(3, ["related", "verify", "files", "confirmed"]), false);
});

test("network room recommends escalation to the network administrator", () => {
  assert.equal(isNetworkAnswerCorrect(4, "report"), true);
  assert.equal(isNetworkAnswerCorrect(4, "delete"), false);
  assert.equal(isNetworkAnswerCorrect(4, "shutdown"), false);
});

test("network room restores a saved session unchanged", () => {
  const saved = {
    missionId: "network-defense",
    phase: "tasks",
    stepIndex: 2,
    attempts: 1,
    hintUsed: true,
    scores: [100, 80],
    selectedIds: ["failures-device"],
    feedback: "saved feedback",
    feedbackType: "hint",
    canContinue: false
  };
  assert.deepEqual(createNetworkSession(saved), saved);
});
