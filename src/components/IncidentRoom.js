import { scoreQuestion } from "../js/scoring.js";
import { playSound } from "../js/audio.js";

const incidentSteps = [
  {
    title: "Informuj odpovědnou osobu",
    nora: "Incident jsme ověřili natolik, že potřebujeme odpovědnou osobu. Co uděláš jako první krok?",
    hint: "Tým musí vědět o situaci a zodpovědnost musí být jasná.",
    solution: "Nejprve informujeme odpovědnou osobu a zajistíme jasnou komunikaci."
  },
  {
    title: "Zdokumentuj zjištění",
    nora: "S informovanou osobou můžeme začít bezpečně zpracovávat důkazy. Co dokumentuješ?",
    hint: "Důležité jsou čas, zdroj, pozorování a krok, který vznikl.",
    solution: "Dokumentujeme čas, zdroj záznamu, zjištění i bezpečné kroky."
  },
  {
    title: "Izoluj ohrožené zařízení",
    nora: "Máme podezření na ohrožené zařízení. Jak zabráníme dalšímu šíření?",
    hint: "Izolace se provádí podle pokynů správce a nesmí bezdůvodně smazat důkazy.",
    solution: "Zařízení izolujeme podle pokynů správce a zároveň zachováme důkazy."
  },
  {
    title: "Ověř rozsah incidentu",
    nora: "Jak ověříme, zda incident zasáhl pouze jedno zařízení?",
    hint: "Zjisti souvislosti, účty, zařízení i síťové události — nehádej rozsah.",
    solution: "Ověřujeme účty, zařízení a síťové záznamy podle dostupných důkazů."
  },
  {
    title: "Obnov a ověř provoz",
    nora: "Po schválení může být obnovení dokončeno. Jak pokračuješ?",
    hint: "Nezapomeň kontrolovat funkčnost, bezpečnost i odpovědné schválení.",
    solution: "Provedeme schválenou obnovu a zkontrolujeme funkčnost i bezpečnost."
  }
];

const incidentSameSet = (actual, expected) => Array.isArray(actual) &&
  actual.length === expected.length &&
  new Set(actual).size === expected.length &&
  expected.every(item => actual.includes(item));

export function createIncidentSession(existing) {
  return existing || {
    missionId: "incident-response",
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

export function isIncidentAnswerCorrect(stepIndex, answer) {
  if (stepIndex === 0) return answer === "inform";
  if (stepIndex === 1) return incidentSameSet(answer, ["time", "source", "findings", "actions"]);
  if (stepIndex === 2) return answer === "isolate";
  if (stepIndex === 3) return answer === "verify";
  if (stepIndex === 4) return answer === "approve";
  return false;
}

export function IncidentRoom({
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
  root.className = "screen incident-room";
  let session = structuredClone(createIncidentSession(initialSession));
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
      <section class="incident-intro">
        <img class="incident-intro-art" src="./assets/images/incident-response.svg" alt="" />
        <div class="incident-intro-copy">
          <p class="eyebrow">Místnost 5 z 5 · Bezpečnostní velín</p>
          <p class="grade-level-label">Otázky pro ${gradeLevel}. ročník</p>
          <h1>Odpovědný zásah</h1>
          <p>Sestav bezpečný postup reakce podle dostupných důkazů a rolí ve škole.</p>
          <div class="incident-briefing">
            <img src="./assets/images/nora.svg" alt="" />
            <p><strong>NORA:</strong> „Nejde o univerzální recept. Pro tento incident nejprve informujeme, dokumentujeme, izolujeme a ověřujeme.“</p>
          </div>
          <div class="intro-actions">
            <button type="button" class="secondary-button" data-back>Zpět na mise</button>
            <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk zapnutý" : "🔇 Zvuk vypnutý"}</button>
            <button type="button" class="primary-button" data-start>Otevřít velín</button>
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
    if (isIncidentAnswerCorrect(session.stepIndex, answer)) {
      playSound(session.stepIndex === 4 ? "key" : "success", soundOn);
      session.scores[session.stepIndex] = scoreQuestion(session.attempts, session.hintUsed, true);
      session.feedback = `Správně! ${incidentSteps[session.stepIndex].solution}`;
      session.feedbackType = "correct";
      session.canContinue = true;
    } else if (session.attempts >= 3) {
      playSound("error", soundOn);
      session.scores[session.stepIndex] = 0;
      session.feedback = `Třetí pokus. Řešení: ${incidentSteps[session.stepIndex].solution}`;
      session.feedbackType = "wrong";
      session.canContinue = true;
    } else {
      playSound("error", soundOn);
      session.feedback = `Tato volba není vhodná pro tento scénář. Pokus ${session.attempts} ze 3.`;
      session.feedbackType = "wrong";
    }
    persist();
    render();
  };

  const renderTasks = () => {
    const step = incidentSteps[session.stepIndex];
    const completedSteps = session.stepIndex + (session.canContinue ? 1 : 0);
    const readiness = Math.min(100, 45 + completedSteps * 11);
    root.innerHTML = `
      <header class="room-hud">
        <div><p class="eyebrow">Místnost 5 z 5 · Bezpečnostní velín</p><h1>Úkol ${session.stepIndex + 1} z 5 · ${step.title}</h1></div>
        <div class="room-stats">
          <span>Body: ${session.scores.reduce((sum, score) => sum + score, 0)}</span>
          <span>Klíče: ${earnedKeys.length} / 5</span>
          <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk" : "🔇 Zvuk"}</button>
          <button type="button" class="icon-button" data-back aria-label="Zpět na mise">×</button>
        </div>
      </header>
      <div class="room-progress" aria-label="Postup místností">
        ${["Pošta", "Hesla", "Síť", "Archiv", "Velín"].map((name, index) =>
          `<span class="${index === 4 ? "active" : index < 4 ? "done" : ""}">${index + 1}. ${name}</span>`
        ).join("")}
      </div>
      <section class="incident-room-layout">
        <div class="nora-panel"><img src="./assets/images/nora.svg" alt="" class="nora-avatar" /><p><strong>NORA</strong><br>${step.nora}</p></div>
        <aside class="security-display ${session.stepIndex === 4 && session.canContinue && session.scores[4] > 0 ? "key-awarded" : ""}">
          <div class="holo-caption"><span>REAKEČNÍ KONZOLE</span><span class="live-indicator">ŘÍZENÍ</span></div>
          <div class="security-readout"><span>PŘIPRAVENOST</span><strong>${readiness}%</strong></div>
          <div class="security-track" role="progressbar" aria-label="Připravenost reakce" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${readiness}"><span style="--security-progress: ${readiness}%"></span></div>
          <div class="holo-signals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <p class="holo-footnote">${completedSteps} / 5 kroků reakce dokončeno</p>
        </aside>
        <section class="incident-terminal">
          <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><span>INCIDENT CONTROL // ${String(session.stepIndex + 1).padStart(2, "0")}</span><span class="terminal-status">SIMULACE</span></div>
          <div class="incident-console">
            ${session.stepIndex === 0 ? `
              <p class="email-topline">PRVNÍ KOMUNIKAČNÍ KROK</p>
              <div class="incident-choice-list">
                ${[
                  ["inform","Informovat odpovědnou osobu."],
                  ["everything","Okamžitě zapnout všechny služby."],
                  ["ignore","Počkat, zda se incident opraví sám."]
                ].map(([id,text]) => `<button type="button" class="incident-choice" data-choice="${id}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
            ` : session.stepIndex === 1 ? `
              <p class="email-topline">INCIDENT REPORT · VYBER VŠECHNY ZÁZNAMOVÉ ÚDAJE</p>
              <div class="incident-choice-list">
                ${[
                  ["time","Čas zjištění"],["source","Zdroj události"],["findings","Podložená zjištění"],["actions","Bezpečné kroky"],["rumors","Neověřené fámy"],["panic","Emocionální hodnocení"]
                ].map(([id,text]) => `<button type="button" class="incident-choice ${session.selectedIds.includes(id) ? "selected" : ""}" data-select="${id}" aria-pressed="${session.selectedIds.includes(id)}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
              <button type="button" class="primary-button incident-check" data-check ${session.canContinue || !session.selectedIds.length ? "disabled" : ""}>Uložit dokumentaci</button>
            ` : session.stepIndex === 2 ? `
              <p class="email-topline">IZOLACE ZAŘÍZENÍ</p>
              <div class="incident-choice-list">
                ${[
                  ["isolate","Izolovat podle pokynů správce."],
                  ["delete","Smazat vše, co vypadá podezřele."],
                  ["broadcast","Rozeslat soubory incidentu veřejně."]
                ].map(([id,text]) => `<button type="button" class="incident-choice" data-choice="${id}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
            ` : session.stepIndex === 3 ? `
              <p class="email-topline">PROVĚŘENÍ ROZSAHU</p>
              <div class="incident-choice-list">
                ${[
                  ["verify","Ověřit účty, zařízení a síťové záznamy."],
                  ["guess","Doplnit rozsah odhadem."],
                  ["shutdown","Označit celý systém za ohrožený bez ověření."]
                ].map(([id,text]) => `<button type="button" class="incident-choice" data-choice="${id}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
            ` : `
              <p class="email-topline">SCHVÁLENÁ OBNOVA</p>
              <div class="incident-choice-list">
                ${[
                  ["approve","Po schválení obnovit a zkontrolovat funkčnost i bezpečnost."],
                  ["instant","Zapnout všechny služby ihned bez kontroly."],
                  ["erase","Smazat záznamy incidentu po obnovení."]
                ].map(([id,text]) => `<button type="button" class="incident-choice" data-choice="${id}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
              </div>
            `}
          </div>
        </section>
        <div class="room-feedback ${session.feedbackType || ""}" role="status" aria-live="polite">${session.feedback}</div>
        <div class="room-controls">
          <button type="button" class="secondary-button" data-hint ${session.hintUsed || session.canContinue ? "disabled" : ""}>Nápověda −20 bodů</button>
          ${session.canContinue ? `<button type="button" class="primary-button" data-continue>${session.stepIndex === 4 ? "Dokončit velín" : "Další krok"}</button>` : ""}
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
      if (session.stepIndex === incidentSteps.length - 1) {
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
