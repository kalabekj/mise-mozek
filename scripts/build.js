import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
fs.mkdirSync(dist, { recursive: true });

let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html.replace(
  /<link rel="stylesheet" href="\.\/src\/css\/[^"]+" \/>/g,
  ""
);

const css = [
  "main.css",
  "themes.css",
  "animations.css",
  "responsive.css"
].map(file => fs.readFileSync(path.join(root, "src", "css", file), "utf8")).join("\n");
html = html.replace("</head>", `<style>\n${css}\n</style>\n</head>`);

function moduleSource(file) {
  return fs.readFileSync(path.join(root, file), "utf8")
    .replace(/^import .*;?\n/gm, "")
    .replace(/^export function /gm, "function ")
    .replace(/^export async function /gm, "async function ")
    .replace(/^export const /gm, "const ")
    .replace(/^export default /gm, "");
}

const bundle = [
  moduleSource("src/js/storage.js"),
  moduleSource("src/js/scoring.js"),
  moduleSource("src/js/missionManager.js"),
  moduleSource("src/js/gameEngine.js"),
  moduleSource("src/js/questionEngine.js"),
  moduleSource("src/js/audio.js"),
  moduleSource("src/js/effects.js"),
  moduleSource("src/components/WorldMap.js"),
  moduleSource("src/components/MissionScreen.js"),
  moduleSource("src/components/QuestionCard.js"),
  moduleSource("src/components/ResultScreen.js"),
  moduleSource("src/components/TeacherPanel.js"),
  moduleSource("src/components/PhishingRoom.js"),
  moduleSource("src/components/PasswordRoom.js"),
  moduleSource("src/components/NetworkRoom.js"),
  moduleSource("src/components/DataRoom.js"),
  moduleSource("src/components/IncidentRoom.js"),
  moduleSource("src/components/FinalChallenge.js"),
  moduleSource("src/js/app.js")
].join("\n");

html = html.replace(
  '<script type="module" src="./src/js/app.js"></script>',
  `<script>\n${bundle}\n</script>`
);

for (const name of ["words", "numbers", "continent", "laboratory", "time", "digital-fortress", "nora", "password-vault", "network-defense", "data-recovery", "incident-response", "final-challenge"]) {
  const svg = fs.readFileSync(path.join(root, "assets", "images", `${name}.svg`), "utf8");
  const dataUrl = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
  html = html.replaceAll(`./assets/images/${name}.svg`, dataUrl);
}
for (const name of ["server-room", "library", "laboratory", "world-map"]) {
  const jpg = fs.readFileSync(path.join(root, "assets", "photos", `${name}.jpg`));
  const dataUrl = "data:image/jpeg;base64," + jpg.toString("base64");
  html = html.replaceAll(`./assets/photos/${name}.jpg`, dataUrl);
}
fs.writeFileSync(path.join(dist, "index.html"), html);
console.log("Offline build created at dist/index.html");
