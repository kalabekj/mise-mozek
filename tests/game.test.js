import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { unlockMissions, updateBestScore } from "../src/js/missionManager.js";

test("mission completion unlocks the next mission", () => {
  const state = {
    progress: { completedMissions: [], unlockedMissions: ["phishing-detection"], bestScores: {} }
  };
  unlockMissions(state, "phishing-detection");
  assert.deepEqual(state.progress.completedMissions, ["phishing-detection"]);
  assert.ok(state.progress.unlockedMissions.includes("password-security"));
});

test("guided missions unlock in a complete chain", () => {
  const state = {
    progress: { completedMissions: [], unlockedMissions: ["phishing-detection"], bestScores: {} }
  };
  for (const missionId of [
    "phishing-detection",
    "password-security",
    "network-defense",
    "data-recovery",
    "incident-response"
  ]) unlockMissions(state, missionId);
  assert.deepEqual(state.progress.completedMissions, [
    "phishing-detection","password-security","network-defense","data-recovery","incident-response"
  ]);
  assert.ok(state.progress.unlockedMissions.includes("final-challenge"));
});

test("interface effects module and victory sound are wired", () => {
  const appSource = fs.readFileSync("src/js/app.js", "utf8");
  const effectsSource = fs.readFileSync("src/js/effects.js", "utf8");
  const audioSource = fs.readFileSync("src/js/audio.js", "utf8");
  assert.match(appSource, /initInterfaceEffects/);
  assert.match(appSource, /createParticles/);
  assert.match(effectsSource, /particle-burst/);
  assert.match(audioSource, /victory/);
});

test("offline question fallbacks exist in app", () => {
  const source = fs.readFileSync("src/js/app.js", "utf8");
  assert.match(source, /CYBER-016/);
});

test("visual theme is fixed to Sci-fi", () => {
  const source = fs.readFileSync("src/js/app.js", "utf8");
  assert.doesNotMatch(source, /name="theme"/);
  assert.match(source, /document\.body\.dataset\.theme = "scifi"/);
});

test("final mission unlock name is not shown", () => {
  const source = fs.readFileSync("src/components/ResultScreen.js", "utf8");
  assert.match(source, /unlockedName/);
  assert.doesNotMatch(source, /Odemčená další mise:.*Tajemný přístup/);
});
