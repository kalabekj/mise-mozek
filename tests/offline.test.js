import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("offline build is standalone and contains no external modules", () => {
  const html = fs.readFileSync("dist/index.html", "utf8");
  assert.doesNotMatch(html, /<script[^>]+type=["']module["']/);
  assert.doesNotMatch(html, /<link[^>]+stylesheet[^>]+src=/);
  assert.match(html, /data:image\/svg\+xml;base64,/);
  assert.match(html, /data:image\/jpeg;base64,/);
});

test("all media files exist locally", () => {
  for (const file of [
    "assets/photos/server-room.jpg",
    "assets/photos/library.jpg",
    "assets/photos/laboratory.jpg",
    "assets/photos/world-map.jpg",
    "assets/images/nora.svg",
    "assets/images/password-vault.svg",
    "assets/images/network-defense.svg",
    "assets/images/data-recovery.svg",
    "assets/images/incident-response.svg",
    "assets/images/final-challenge.svg"
  ]) {
    assert.ok(fs.existsSync(file), `${file} must exist`);
  }
});

test("offline build embeds the full-screen mission illustrations", () => {
  const html = fs.readFileSync("dist/index.html", "utf8");
  for (const file of [
    "assets/images/nora.svg",
    "assets/images/password-vault.svg",
    "assets/images/network-defense.svg",
    "assets/images/data-recovery.svg",
    "assets/images/incident-response.svg",
    "assets/images/final-challenge.svg"
  ]) {
    const dataUrl = `data:image/svg+xml;base64,${fs.readFileSync(file).toString("base64")}`;
    assert.ok(html.includes(dataUrl), `${file} must be included in the offline build`);
  }
});

test("offline bundle includes the interactive password mission", () => {
  const html = fs.readFileSync("dist/index.html", "utf8");
  assert.match(html, /function PasswordRoom/);
  assert.match(html, /IDENTITY VAULT/);
  assert.match(html, /createPasswordSession/);
});

test("offline bundle includes the interactive network mission", () => {
  const html = fs.readFileSync("dist/index.html", "utf8");
  assert.match(html, /function NetworkRoom/);
  assert.match(html, /NETWORK TRACE/);
  assert.match(html, /createNetworkSession/);
});

test("offline bundle includes the interactive data recovery mission", () => {
  const html = fs.readFileSync("dist/index.html", "utf8");
  assert.match(html, /function DataRoom/);
  assert.match(html, /DATA VAULT/);
  assert.match(html, /createDataSession/);
});

test("offline bundle includes incident response and final challenge", () => {
  const html = fs.readFileSync("dist/index.html", "utf8");
  assert.match(html, /function IncidentRoom/);
  assert.match(html, /INCIDENT CONTROL/);
  assert.match(html, /function FinalChallenge/);
  assert.match(html, /DIGITAL FORTRESS/);
});
