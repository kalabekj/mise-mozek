import { scoreQuestion } from "../js/scoring.js";
import { playSound } from "../js/audio.js";

const backups = [
  { id: "A", age: "1 hodina", state: "Podezření na poškození" },
  { id: "B", age: "1 den", state: "Ověřená a izolovaná" },
  { id: "C", age: "14 dní", state: "Ověřená, ale zastaralá" }
];

const dataSteps = [
  {
    title: "Vyber vhodnou zálohu",
    nora: "Máme tři zálohy. Vyber variantu, která je dostatečně důvěryhodná a nepoškozená.",
    hint: "Nejdříve vyluč podezřelou zálohu a poté porovnej stáří a důvěryhodnost.",
    solution: "Záloha B je 1 den stará, ověřená a izolovaná. Je vhodnější než poškozená záloha A i zastaralá záloha C.",
  },
  {
    title: "Vyhodnoť důležité kritéria",
    nora: "Které skutečnosti správně ovlivní bezpečnost obnovy? Vyber podložená kritéria.",
    hint: "Hledej informace o stáří, důvěryhodnosti, poškození i možné ztrátě.",
    solution: "Při obnově posuzujeme stáří, důvěryhodnost, poškození i možnou ztrátu dat.",
  },
  {
    title: "Zajisti bezpečné prostředí",
    nora: "Před obnovením musíme připravit prostředí. Co je první?",
    hint: "Obnova nesmí pokračovat na zařízení, které může být stále ohrožené.",
    solution: "Nejdříve zajistíme izolované bezpečné prostředí a ověřený postup obnovy.",
  },
  {
    title: "Ověř a vyzkoušej obnovu",
    nora: "Jak pokračuješ po výběru zálohy B?",
    hint: "Neprováděj plnou obnovu hned; nejprve ověř integritu a použij testovací prostředí.",
    solution: "Ověříme stav zálohy, provedeme testovací obnovu a zkontrolujeme obnovená data.",
  },
  {
    title: "Obnov provoz",
    nora: "Jaký je závěrečný krok po kontrole dat?",
    hint: "Bezpečná obnova potřebuje ověření i schválení odpovědnou osobou.",
    solution: "Po ověření data a schválení odpovědnou osobou obnovíme provoz.",
  }
];

const recoveryCriteria = ["age", "trust", "damage", "loss"];
const recoveryTestChoices = ["verify", "test", "check"];

const dataSameSet = (actual, expected) => Array.isArray(actual) &&
  actual.length === expected.length &&
  new Set(actual).size === expected.length &&
  expected.every(item => actual.includes(item));

export function createDataSession(existing) {
  return existing || {
    missionId: "data-recovery",
    phase: "intro",
    stepIndex: 0,
    attempts: 0,
    hintUsed: false,
    scores: [],
    selectedIds: [],
    feedback: "",
    feedbackType: "",
    canContinue: false
  };
}

export function isDataAnswerCorrect(stepIndex, answer) {
  if (stepIndex === 0) return answer === "B";
  if (stepIndex === 1) return dataSameSet(answer, recoveryCriteria);
  if (stepIndex === 2) return answer === "safe";
  if (stepIndex === 3) return dataSameSet(answer, recoveryTestChoices);
  if (stepIndex === 4) return answer === "approve";
  return false;
}

export function DataRoom({
  session: initialSession,
  grade = null,
  earnedKeys = [],
  soundEnabled = true,
  onSoundChange = () => {},
  onChange,
  onBack,
  onComplete
}) {
  const root = document.createElement("main");
  root.className = "screen data-room";
  let session = structuredClone(createDataSession(initialSession));
  const gradeLevel = Number(session.grade || grade || 7);
  let soundOn = soundEnabled;

  const persist = () => onChange(structuredClone(session));
  const bindSoundToggle = () => {
    root.querySelector("[data-sound]").addEventListener("click", () => {
      soundOn = !soundOn;
      onSoundChange(soundOn);
      playSound("tap", soundOn);
      render();
    });
  };

  const renderIntro = () => {
    root.innerHTML = `
      <section class="data-intro">
        <img class="data-intro-art" src="./assets/images/data-recovery.svg" alt="" />
        <div class="data-intro-copy">
          <p class="eyebrow">Místnost 4 z 5 · Datový archiv</p>
          <p class="grade-level-label">Otázky pro ${gradeLevel}. ročník</p>
          <h1>Bezpečná obnova</h1>
          <p>Vyhodnoť tři zálohy a sestav bezpečný postup obnovy bez zbytečné ztráty dat.</p>
          <div class="data-briefing">
            <img src="./assets/images/nora.svg" alt="" />
            <p><strong>NORA:</strong> „Nejnovější záloha nemusí být nejbezpečnější. Nejprve ověříme integritu a teprve potom obnovíme provoz.“</p>
          </div>
          <div class="intro-actions">
            <button type="button" class="secondary-button" data-back>Zpět na mise</button>
            <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk zapnutý" : "🔇 Zvuk vypnutý"}</button>
            <button type="button" class="primary-button" data-start>Vstoupit do archivu</button>
          </div>
        </div>
      </section>
    `;
    bindSoundToggle();
    root.querySelector("[data-back]").addEventListener("click", onBack);
    root.querySelector("[data-start]").addEventListener("click", () => {
      playSound("tap", soundOn);
      session.phase = "tasks";
      persist();
      render();
    });
  };

  const answerQuestion = answer => {
    if (session.canContinue) return;
    session.attempts += 1;
    if (isDataAnswerCorrect(session.stepIndex, answer)) {
      playSound(session.stepIndex === 4 ? "key" : "success", soundOn);
      session.scores[session.stepIndex] = scoreQuestion(session.attempts, session.hintUsed, true);
      session.feedback = `Správně! ${dataSteps[session.stepIndex].solution}`;
      session.feedbackType = "correct";
      session.canContinue = true;
    } else if (session.attempts >= 3) {
      playSound("error", soundOn);
      session.scores[session.stepIndex] = 0;
      session.feedback = `Třetí pokus. Řešení: ${dataSteps[session.stepIndex].solution}`;
      session.feedbackType = "wrong";
      session.canContinue = true;
    } else {
      playSound("error", soundOn);
      session.feedback = `Tato volba není bezpečná. Pokus ${session.attempts} ze 3.`;
      session.feedbackType = "wrong";
    }
    persist();
    render();
  };

  const renderTasks = () => {
    const step = dataSteps[session.stepIndex];
    const completedSteps = session.stepIndex + (session.canContinue ? 1 : 0);
    const integrity = Math.min(100, 40 + completedSteps * 12);
    root.innerHTML = `
      <header class="room-hud">
        <div>
          <p class="eyebrow">Místnost 4 z 5 · Datový archiv</p>
          <h1>Úkol ${session.stepIndex + 1} z 5 · ${step.title}</h1>
        </div>
        <div class="room-stats">
          <span>Body: ${session.scores.reduce((sum, score) => sum + score, 0)}</span>
          <span>Klíče: ${earnedKeys.length} / 4</span>
          <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk" : "🔇 Zvuk"}</button>
          <button type="button" class="icon-button" data-back aria-label="Zpět na mise">×</button>
        </div>
      </header>
      <div class="room-progress" aria-label="Postup místností">
        ${["Pošta", "Hesla", "Síť", "Archiv", "Velín"].map((name, index) =>
          `<span class="${index === 3 ? "active" : index < 3 ? "done" : ""}">${index + 1}. ${name}</span>`
        ).join("")}
      </div>
      <section class="data-room-layout">
        <div class="nora-panel">
          <img src="./assets/images/nora.svg" alt="" class="nora-avatar" />
          <p><strong>NORA</strong><br>${step.nora}</p>
        </div>
        <aside class="security-display ${session.stepIndex === 4 && session.canContinue && session.scores[4] > 0 ? "key-awarded" : ""}">
          <div class="holo-caption"><span>ARCHIVNÍ MONITOR</span><span class="live-indicator">IZOLACE</span></div>
          <div class="security-readout"><span>INTEGRITA DAT</span><strong>${integrity}%</strong></div>
          <div class="security-track" role="progressbar" aria-label="Integrita dat" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${integrity}"><span style="--security-progress: ${integrity}%"></span></div>
          <div class="holo-signals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <p class="holo-footnote">${completedSteps} / 5 kroků obnovy dokončeno</p>
        </aside>
        <section class="data-terminal">
          <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><span>DATA VAULT // ${String(session.stepIndex + 1).padStart(2, "0")}</span><span class="terminal-status">OFFLINE</span></div>
          <div class="data-console">
            ${session.stepIndex === 0 ? `
              <p class="email-topline">DOSTUPNÉ ZÁLOHY</p>
              <div class="backup-grid">
                ${backups.map(backup => `
                  <button type="button" class="backup-card" data-backup="${backup.id}" ${session.canContinue ? "disabled" : ""}>
                    <strong>ZÁLOHA ${backup.id}</strong><span>${backup.age}</span><small>${backup.state}</small>
                  </button>
                `).join("")}
              </div>
            ` : session.stepIndex === 1 ? `
              <p class="email-topline">KRITÉRIA BEZPEČNÉ OBNOVY</p>
              <div class="data-choice-list">
                ${[
                  ["age","Stáří zálohy"],["trust","Důvěryhodnost a integrita"],["damage","Riziko poškození"],["loss","Možná ztráta dat"],["speed","Pouze rychlost obnovy"],["popularity","Počet stažení zálohy"]
                ].map(([id,text]) => `<button type="button" class="data-choice ${session.selectedIds.includes(id) ? "selected" : ""}" data-select="${id}" aria-pressed="${session.selectedIds.includes(id)}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
              <button type="button" class="primary-button data-check" data-check ${session.canContinue || !session.selectedIds.length ? "disabled" : ""}>Vyhodnotit kritéria</button>
            ` : session.stepIndex === 2 ? `
              <p class="email-topline">PRVNÍ KROK OBNOVY</p>
              <div class="data-choice-list single-choice-list">
                ${[
                  ["unsafe","Obnovit rovnou na síť školních počítačů."],
                  ["safe","Izolovat prostředí a ověřit postup i zálohu."],
                  ["delete","Smazat podezřelé soubory a přitom ponechat provoz."]
                ].map(([id,text]) => `<button type="button" class="data-choice" data-choice="${id}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
            ` : session.stepIndex === 3 ? `
              <p class="email-topline">TESTOVACÍ POSTUP</p>
              <div class="data-choice-list">
                ${[
                  ["verify","Ověřit stav zálohy"],["test","Provést testovací obnovu"],["check","Zkontrolovat obnovená data"],["skip","Přeskočit kontrolu"],["production","Obnovit produkci bez testu"],["sync","Synchronizovat neznámé soubory"]
                ].map(([id,text]) => `<button type="button" class="data-choice ${session.selectedIds.includes(id) ? "selected" : ""}" data-select="${id}" aria-pressed="${session.selectedIds.includes(id)}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
              <button type="button" class="primary-button data-check" data-check ${session.canContinue || !session.selectedIds.length ? "disabled" : ""}>Dokončit testovací postup</button>
            ` : `
              <p class="email-topline">SCHVÁLENÍ OBNOVY</p>
              <div class="data-choice-list single-choice-list">
                ${[
                  ["now","Okamžitě obnovit všechny služby."],
                  ["approve","Po ověření dat počkat na schválení odpovědnou osobou."],
                  ["ignore","Obnovit bez kontroly a bez záznamu."]
                ].map(([id,text]) => `<button type="button" class="data-choice" data-choice="${id}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
            `}
          </div>
        </section>
        <div class="room-feedback ${session.feedbackType || ""}" role="status" aria-live="polite">${session.feedback}</div>
        <div class="room-controls">
          <button type="button" class="secondary-button" data-hint ${session.hintUsed || session.canContinue ? "disabled" : ""}>Nápověda −20 bodů</button>
          ${session.canContinue ? `<button type="button" class="primary-button" data-continue>${session.stepIndex === 4 ? "Dokončit obnovu" : "Další krok"}</button>` : ""}
        </div>
      </section>
    `;

    bindSoundToggle();
    root.querySelector("[data-back]").addEventListener("click", onBack);
    root.querySelector("[data-hint]").addEventListener("click", () => {
      if (session.hintUsed || session.canContinue) return;
      session.hintUsed = true;
      session.feedback = `NORA napovídá: ${step.hint}`;
      session.feedbackType = "hint";
      persist();
      render();
    });
    root.querySelectorAll("[data-backup]").forEach(button => button.addEventListener("click", () => answerQuestion(button.dataset.backup)));
    root.querySelectorAll("[data-choice]").forEach(button => button.addEventListener("click", () => answerQuestion(button.dataset.choice)));
    root.querySelectorAll("[data-select]").forEach(button => button.addEventListener("click", () => {
      if (session.canContinue) return;
      const id = button.dataset.select;
      session.selectedIds = session.selectedIds.includes(id)
        ? session.selectedIds.filter(selected => selected !== id)
        : [...session.selectedIds, id];
      persist();
      render();
    }));
    root.querySelector("[data-check]")?.addEventListener("click", () => answerQuestion(session.selectedIds));
    root.querySelector("[data-continue]")?.addEventListener("click", () => {
      if (session.stepIndex === dataSteps.length - 1) {
        onComplete(session.scores);
        return;
      }
      playSound("tap", soundOn);
      session.stepIndex += 1;
      session.attempts = 0;
      session.hintUsed = false;
      session.selectedIds = [];
      session.feedback = "";
      session.feedbackType = "";
      session.canContinue = false;
      persist();
      render();
    });
  };

  function render() {
    if (session.phase === "intro") renderIntro();
    else renderTasks();
  }

  render();
  return root;
}
