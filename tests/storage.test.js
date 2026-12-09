import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { importState, loadQuestionSet, loadState, saveQuestionSet, saveState } from "../src/js/storage.js";

test("storage module source is present and documents unavailable fallback", () => {
  const source = fs.readFileSync("src/js/storage.js", "utf8");
  assert.match(source, /catch/);
  assert.match(source, /schemaVersion/);
});

test("storage import rejects invalid structure", () => {
  assert.throws(() => importState("[]"), /Neplatná struktura uloženého postupu/);
});

test("custom questions persist in browser storage", () => {
  const values = new Map();
  globalThis.localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  const questions = [{ id: "CUSTOM-1", question: "Test" }];
  assert.equal(saveQuestionSet(questions), true);
  assert.deepEqual(loadQuestionSet(), questions);
  delete globalThis.localStorage;
});

test("custom question save reports unavailable storage", () => {
  delete globalThis.localStorage;
  assert.equal(saveQuestionSet([]), false);
  assert.equal(loadQuestionSet(), null);
});

test("active phishing room is restored after page reload", () => {
  const values = new Map();
  globalThis.localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  const state = loadState();
  state.progress.activeMissionSession = {
    missionId: "phishing-detection",
    phase: "clues",
    clueIndex: 2,
    attempts: 1
  };
  assert.equal(saveState(state), true);
  assert.deepEqual(loadState().progress.activeMissionSession, state.progress.activeMissionSession);
  delete globalThis.localStorage;
});

test("sound preference is preserved after reload", () => {
  const values = new Map();
  globalThis.localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  const state = loadState();
  state.settings.sound = false;
  assert.equal(saveState(state), true);
  assert.equal(loadState().settings.sound, false);
  delete globalThis.localStorage;
});
