import { playSound } from "../js/audio.js";

const finalSteps = [
  {
    title: "Odmítni nevyžádané přihlášení",
    text: "Přišla nevyžádaná žádost o přihlášení a zároveň upozornění na neobvyklý přístup k souborům.",
    choices: [
      ["decline", "Odmítni žádost o přihlášení a nevyžádaný druhý faktor nepotvrď."],
      ["approve", "Potvrď žádost, aby ses mohl bezpečně přihlásit."],
      ["ignore", "Neodpovídej a počkej, až upozornění zmizí."]
    ],
    correct: "decline",
    explanation: "Nevyžádanou žádost nepřipouštíme, protože může potvrdit nelegální přihlášení.",
    hint: "Důležitější než kód je skutečnost, že se žák nepřihlašoval."
  },
  {
    title: "Prověř neobvyklý přístup",
    text: "Nahlas podezřelý přístup a ověř, co záznamy skutečně dokazují.",
    choices: [
      ["verify", "Ověřit zařízení, účet a související události podle důkazů."],
      ["claim", "Okamžitě prohlásit, že útok určitě proběhl."],
      ["delete", "Smazat logy, aby vznikl čistý systém."]
    ],
    correct: "verify",
    explanation: "Z událostí formulujeme podezření a hledáme ověření, nikoli příliš jistý závěr.",
    hint: "Logy jsou důkazové stopy, ne potvrzení úspěšného průniku."
  },
  {
    title: "Ochraň důkaz a identitu",
    text: "Vyber bezpečný postup pro účet i možné ohrožené zařízení.",
    choices: [
      ["protect", "Ponechat důkazy, změnit ohrožené přihlášení a izolovat zařízení."],
      ["share", "Sdílet podezřelé soubory a heslo všem spolužákům."],
      ["reuse", "Pokračovat se stejným heslem na všech účtech."]
    ],
    correct: "protect",
    explanation: "Chráníme identitu, zachováváme důkazy a omezuje šíření incidentu.",
    hint: "Spoj ochranu účtu, izolaci a zachování záznamu."
  },
  {
    title: "Dokumentuj a informuj",
    text: "Jak předáš případ odpovědnému správci?",
    choices: [
      ["report", "Nahlásit incident, předat časovou osu a neověřené závěry označit."],
      ["ignore", "Neinformovat nikoho, dokud se problém neopraví."],
      ["public", "Publikovat všechny osobní údaje a logy veřejně."]
    ],
    correct: "report",
    explanation: "Odpovědnému poskytneme podložená fakta a jasné nejistoty.",
    hint: "Důležitý je bezpečný a odpovědný informační kanál."
  },
  {
    title: "Aktivuj Digitální pevnost",
    text: "Máš všechny zásady: důvěru, identitu, analýzu, obnovu a odpovědnost. Co potvrzuješ?",
    choices: [
      ["activate", "Po ověření a schválení předat bezpečný postup obnovy a aktivovat protokol."],
      ["instant", "Aktivovat ihned bez kontroly a schválení."],
      ["erase", "Smazat incidentní záznamy a rozběhnout všechny služby."]
    ],
    correct: "activate",
    explanation: "Digitální pevnost se aktivuje bezpečně: ověření, dokumentace, schválení a kontrola.",
    hint: "Poslední krok nelze oddělit od odpovědnosti a schválení."
  }
];

export function createFinalSession(existing) {
  return existing || {
    missionId: "final-challenge",
    phase: "intro",
    stepIndex: 0,
    attempts: 0,
    hintUsed: false,
    scores: [],
    feedback: "",
    feedbackType: "",
    canContinue: false
  };
}

export function isFinalAnswerCorrect(stepIndex, answer) {
  return finalSteps[stepIndex]?.correct === answer;
}

export function FinalChallenge({
  session: initialSession,
  grade = null,
  earnedKeys = [],
  soundEnabled = true,
  onSoundChange = () => {},
  onBack,
  onChange,
  onComplete
}) {
  const root = document.createElement("main");
  root.className = "screen final-room";
  let session = structuredClone(createFinalSession(initialSession));
  const gradeLevel = Number(session.grade || grade || 7);
  let soundOn = soundEnabled;
  const persist = () => onChange(structuredClone(session));

  const renderIntro = () => {
    root.innerHTML = `
      <section class="final-intro">
        <div class="final-orbit" aria-hidden="true"><span>DP</span></div>
        <div class="final-intro-copy">
          <p class="eyebrow">Finální obrana · Digitální pevnost</p>
          <p class="grade-level-label">Finální úrovně pro ${gradeLevel}. ročník</p>
          <h1>Aktivace protokolu</h1>
          <p>NORA předává nový incident. Spoj znalosti ze všech pěti místností a potvrď bezpečný postup.</p>
          <div class="final-key-row">
            ${["DŮVĚRA","IDENTITA","ANALÝZA","OBNOVA","ODPOVĚDNOST"].map(key =>
              `<span class="${earnedKeys.includes(key) ? "earned" : ""}">${earnedKeys.includes(key) ? "◆" : "◇"} ${key}</span>`
            ).join("")}
          </div>
          <div class="intro-actions">
            <button type="button" class="secondary-button" data-back>Zpět na mise</button>
            <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk zapnutý" : "🔇 Zvuk vypnutý"}</button>
            <button type="button" class="primary-button" data-start ${earnedKeys.length < 5 ? "disabled" : ""}>Aktivovat výzvu</button>
          </div>
        </div>
      </section>
    `;
    root.querySelector("[data-sound]").addEventListener("click", () => {
      soundOn = !soundOn;
      onSoundChange(soundOn);
      playSound("tap", soundOn);
      render();
    });
    root.querySelector("[data-back]").addEventListener("click", onBack);
    root.querySelector("[data-start]").addEventListener("click", () => {
      if (earnedKeys.length < 5) return;
      playSound("tap", soundOn);
      session.phase = "tasks";
      persist();
      render();
    });
  };

  const answer = answerId => {
    if (session.canContinue) return;
    session.attempts += 1;
    if (isFinalAnswerCorrect(session.stepIndex, answerId)) {
      playSound(session.stepIndex === 4 ? "key" : "success", soundOn);
      session.scores[session.stepIndex] = session.hintUsed
        ? (session.attempts === 1 ? 80 : session.attempts === 2 ? 40 : 10)
        : (session.attempts === 1 ? 100 : session.attempts === 2 ? 60 : 30);
      session.feedback = `Správně! ${finalSteps[session.stepIndex].explanation}`;
      session.feedbackType = "correct";
      session.canContinue = true;
    } else if (session.attempts >= 3) {
      playSound("error", soundOn);
      session.scores[session.stepIndex] = 0;
      session.feedback = `Třetí pokus. ${finalSteps[session.stepIndex].explanation}`;
      session.feedbackType = "wrong";
      session.canContinue = true;
    } else {
      playSound("error", soundOn);
      session.feedback = `Není to nejlepší bezpečný krok. Pokus ${session.attempts} ze 3.`;
      session.feedbackType = "wrong";
    }
    persist();
    render();
  };

  const renderTasks = () => {
    const step = finalSteps[session.stepIndex];
    const completed = session.stepIndex + (session.canContinue ? 1 : 0);
    root.innerHTML = `
      <header class="room-hud">
        <div><p class="eyebrow">Finální výzva · Digitální pevnost</p><h1>${session.stepIndex + 1} / 5 · ${step.title}</h1></div>
        <div class="room-stats">
          <span>Body: ${session.scores.reduce((sum, score) => sum + score, 0)}</span>
          <button type="button" class="sound-toggle" data-sound>${soundOn ? "🔊 Zvuk" : "🔇 Zvuk"}</button>
          <button type="button" class="icon-button" data-back aria-label="Zpět na mise">×</button>
        </div>
      </header>
      <section class="final-room-layout">
        <div class="nora-panel"><img src="./assets/images/nora.svg" alt="" class="nora-avatar" /><p><strong>NORA</strong><br>${step.text}</p></div>
        <aside class="security-display ${session.stepIndex === 4 && session.canContinue ? "key-awarded" : ""}">
          <div class="holo-caption"><span>PROTOKOL DP</span><span class="live-indicator">AKTIVACE</span></div>
          <div class="security-readout"><span>JEDNOTA PEVNOSTI</span><strong>${completed * 20}%</strong></div>
          <div class="security-track" role="progressbar" aria-label="Aktivace protokolu" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${completed * 20}"><span style="--security-progress: ${completed * 20}%"></span></div>
          <div class="final-key-stack">${earnedKeys.map(key => `<span>◆ ${key}</span>`).join("")}</div>
        </aside>
        <section class="final-terminal">
          <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><span>DIGITAL FORTRESS // ${String(session.stepIndex + 1).padStart(2, "0")}</span><span class="terminal-status">FINAL</span></div>
          <div class="final-console">
            <p class="email-topline">NOVÝ INCIDENT · VYBER NEJBEZPEČNĚJŠÍ ODPOVĚĎ</p>
            <div class="final-choice-list">
              ${step.choices.map(([id,text]) => `<button type="button" class="final-choice" data-choice="${id}" ${session.canContinue ? "disabled" : ""}>${text}</button>`).join("")}
            </div>
          </div>
        </section>
        <div class="room-feedback ${session.feedbackType || ""}" role="status" aria-live="polite">${session.feedback}</div>
        <div class="room-controls">
          <button type="button" class="secondary-button" data-hint ${session.hintUsed || session.canContinue ? "disabled" : ""}>Nápověda −20 bodů</button>
          ${session.canContinue ? `<button type="button" class="primary-button" data-continue>${session.stepIndex === 4 ? "Aktivovat Digitální pevnost" : "Další krok"}</button>` : ""}
        </div>
      </section>
    `;
    root.querySelector("[data-sound]").addEventListener("click", () => {
      soundOn = !soundOn;
      onSoundChange(soundOn);
      playSound("tap", soundOn);
      render();
    });
    root.querySelector("[data-back]").addEventListener("click", onBack);
    root.querySelector("[data-hint]").addEventListener("click", () => {
      if (session.hintUsed || session.canContinue) return;
      session.hintUsed = true;
      session.feedback = `NORA napovídá: ${step.hint}`;
      session.feedbackType = "hint";
      persist();
      render();
    });
    root.querySelectorAll("[data-choice]").forEach(button => button.addEventListener("click", () => answer(button.dataset.choice)));
    root.querySelector("[data-continue]")?.addEventListener("click", () => {
      if (session.stepIndex === finalSteps.length - 1) {
        onComplete(session.scores);
        return;
      }
      playSound("tap", soundOn);
      session.stepIndex += 1;
      session.attempts = 0;
      session.hintUsed = false;
      session.feedback = "";
      session.feedbackType = "";
      session.canContinue = false;
      persist();
      render();
    });
  };

  const render = () => {
    if (session.phase === "intro") renderIntro();
    else renderTasks();
  };
  render();
  return root;
}
