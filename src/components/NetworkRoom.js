import { scoreQuestion } from "../js/scoring.js";
import { playSound } from "../js/audio.js";

const events = [
  { id: "files", time: "07:36", text: "Pokus o přístup k chráněným souborům", suspicious: true },
  { id: "login", time: "07:32", text: "Úspěšné přihlášení učitele", suspicious: false },
  { id: "update", time: "07:40", text: "Pravidelná aktualizace systému", suspicious: false },
  { id: "failures", time: "07:34", text: "Pět neúspěšných přihlášení", suspicious: true },
  { id: "device", time: "07:35", text: "Přihlášení z neznámého zařízení", suspicious: true }
];

const choicesByStep = [
  null,
  events.map(event => ({ id: event.id, text: `${event.time} · ${event.text}` })),
  [
    { id: "failures-device", text: "Neúspěšná přihlášení následovalo přihlášení z neznámého zařízení." },
    { id: "device-files", text: "Po neznámém přihlášení následoval pokus o chráněné soubory." },
    { id: "update-files", text: "Pravidelná aktualizace přímo dokazuje přístup k souborům." },
    { id: "login-update", text: "Úspěšné přihlášení učitele a aktualizace jsou určitě součástí útoku." }
  ],
  [
    { id: "related", text: "Neúspěšná přihlášení mohou souviset s dalšími událostmi." },
    { id: "verify", text: "Přihlášení z neznámého zařízení je třeba ověřit." },
    { id: "files", text: "Pokus o chráněné soubory může být součástí incidentu." },
    { id: "no-proof", text: "Samotné logy nepotvrzují, že útočník skutečně získal přístup." },
    { id: "confirmed", text: "Záznamy dokazují, že útočník ovládl síť." },
    { id: "update", text: "Každá pravidelná aktualizace je známkou útoku." }
  ],
  [
    { id: "report", text: "Předat podezřelé události správci sítě a postupovat podle bezpečnostních pravidel." },
    { id: "delete", text: "Smazat záznamy, aby se předešlo panice." },
    { id: "broadcast", text: "Rozeslat celý záznam všem spolužákům a doplnit vlastní odhad." },
    { id: "shutdown", text: "Označit útok za potvrzený a vypnout všechny školní počítače." }
  ]
];

const chronologicalOrder = ["login", "failures", "device", "files", "update"];
const suspiciousEvents = ["failures", "device", "files"];
const relatedPairs = ["failures-device", "device-files"];
const supportedConclusions = ["related", "verify", "files", "no-proof"];

const networkSteps = [
  {
    title: "Seřaď události",
    nora: "Nejdřív seřaď pět simulovaných záznamů podle času. Klikni na ně od nejstaršího po nejnovější.",
    hint: "Sleduj časy od 07:32 do 07:40 a postupuj po minutách.",
    solution: "Správná časová osa je 07:32 přihlášení, 07:34 neúspěšné pokusy, 07:35 neznámé zařízení, 07:36 chráněné soubory a 07:40 aktualizace."
  },
  {
    title: "Označ podezřelé události",
    nora: "Které záznamy potřebují prověřit? Vyber všechny podezřelé události, ne běžné činnosti.",
    hint: "Zaměř se na opakované neúspěchy, neznámé zařízení a pokus o chráněné soubory.",
    solution: "Podezřelé jsou opakovaná neúspěšná přihlášení, přihlášení z neznámého zařízení a pokus o chráněné soubory."
  },
  {
    title: "Propoj související události",
    nora: "Které dvojice mohou tvořit souvislou řadu? Časová blízkost je důvod k prověření, ne důkaz příčiny.",
    hint: "Podívej se na neúspěšná přihlášení a na to, co následovalo po neznámém přihlášení.",
    solution: "Neúspěšné přihlášení může souviset s následným neznámým přihlášením; po něm následuje pokus o chráněné soubory."
  },
  {
    title: "Vyhodnoť důkazy",
    nora: "Co z těchto logů můžeme a nemůžeme s jistotou tvrdit? Vyber všechny podložené závěry.",
    hint: "Podezřelá posloupnost vyžaduje ověření. Záznam o pokusu sám nepotvrzuje úspěšný přístup.",
    solution: "Události mohou souviset a zaslouží ověření, ale samotné záznamy nedokazují, že útočník získal přístup."
  },
  {
    title: "Zvol bezpečnou reakci",
    nora: "Máme podezřelé události, ne potvrzený závěr. Jaký je správný další krok?",
    hint: "Předávej zjištění odpovědnému správci a drž se školních bezpečnostních pravidel.",
    solution: "Předat podezřelé události správci sítě a postupovat podle bezpečnostních pravidel."
  }
];

const sameSet = (actual, expected) => Array.isArray(actual) &&
  actual.length === expected.length &&
  new Set(actual).size === expected.length &&
  expected.every(item => actual.includes(item));

export function createNetworkSession(existing) {
  return existing || {
    missionId: "network-defense",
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

export function isNetworkAnswerCorrect(stepIndex, answer) {
  if (stepIndex === 0) {
    return Array.isArray(answer) &&
      answer.length === chronologicalOrder.length &&
      answer.every((id, index) => id === chronologicalOrder[index]);
  }
  if (stepIndex === 1) return sameSet(answer, suspiciousEvents);
  if (stepIndex === 2) return sameSet(answer, relatedPairs);
  if (stepIndex === 3) return sameSet(answer, supportedConclusions);
  if (stepIndex === 4) return answer === "report";
  return false;
}

export function NetworkRoom({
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
  root.className = "screen network-room";
  let session = structuredClone(createNetworkSession(initialSession));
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
      <section class="network-intro">
        <img src="./assets/images/network-defense.svg" class="network-intro-art" alt="" />
        <div class="network-intro-copy">
          <p class="eyebrow">Místnost 3 z 5 · Síťové centrum</p>
          <p class="grade-level-label">Otázky pro ${gradeLevel}. ročník</p>
          <h1>Stopy v síti</h1>
          <p>Prozkoumej časovou osu, spoj související záznamy a rozliš podezření od důkazu.</p>
          <div class="network-briefing">
            <img src="./assets/images/nora.svg" alt="" />
            <p><strong>NORA:</strong> „Pracujeme jen se simulovanými událostmi. Záznamy nám pomáhají klást otázky — samy o sobě ještě nepotvrzují úspěšný útok.“</p>
          </div>
          <div class="intro-actions">
            <button type="button" class="secondary-button" data-back>Zpět na mise</button>
            <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk zapnutý" : "🔇 Zvuk vypnutý"}</button>
            <button type="button" class="primary-button" data-start>Vstoupit do centra</button>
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
    if (isNetworkAnswerCorrect(session.stepIndex, answer)) {
      playSound(session.stepIndex === 4 ? "key" : "success", soundOn);
      session.scores[session.stepIndex] = scoreQuestion(session.attempts, session.hintUsed, true);
      session.feedback = `Správně! ${networkSteps[session.stepIndex].solution}`;
      session.feedbackType = "correct";
      session.canContinue = true;
    } else if (session.attempts >= 3) {
      playSound("error", soundOn);
      session.scores[session.stepIndex] = 0;
      session.feedback = `Třetí pokus. Řešení: ${networkSteps[session.stepIndex].solution}`;
      session.feedbackType = "wrong";
      session.canContinue = true;
    } else {
      playSound("error", soundOn);
      session.feedback = `Tato volba není podpořena záznamy. Pokus ${session.attempts} ze 3.`;
      session.feedbackType = "wrong";
      if (session.stepIndex === 0) session.selectedIds = [];
    }
    persist();
    render();
  };

  const renderTasks = () => {
    const step = networkSteps[session.stepIndex];
    const completedSteps = session.stepIndex + (session.canContinue ? 1 : 0);
    const securityLevel = Math.min(100, 55 + completedSteps * 9);
    const multiSelect = session.stepIndex >= 1 && session.stepIndex <= 3;
    const renderMultiChoices = () => `
      <div class="network-choice-list">
        ${choicesByStep[session.stepIndex].map(choice => `
          <button type="button" class="network-choice ${session.selectedIds.includes(choice.id) ? "selected" : ""}" data-select="${choice.id}" aria-pressed="${session.selectedIds.includes(choice.id)}" ${session.canContinue ? "disabled" : ""}>${choice.text}</button>
        `).join("")}
      </div>
      <button type="button" class="primary-button network-check" data-check ${session.canContinue || !session.selectedIds.length ? "disabled" : ""}>Vyhodnotit výběr</button>
    `;
    root.innerHTML = `
      <header class="room-hud">
        <div>
          <p class="eyebrow">Místnost 3 z 5 · Síťové centrum</p>
          <h1>Úkol ${session.stepIndex + 1} z 5 · ${step.title}</h1>
        </div>
        <div class="room-stats">
          <span>Body: ${session.scores.reduce((sum, score) => sum + score, 0)}</span>
          <span>Klíče: ${earnedKeys.length} / 3</span>
          <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk" : "🔇 Zvuk"}</button>
          <button type="button" class="icon-button" data-back aria-label="Zpět na mise">×</button>
        </div>
      </header>
      <div class="room-progress" aria-label="Postup místností">
        ${["Pošta", "Hesla", "Síť", "Archiv", "Velín"].map((name, index) =>
          `<span class="${index === 2 ? "active" : index < 2 ? "done" : ""}">${index + 1}. ${name}</span>`
        ).join("")}
      </div>
      <section class="network-room-layout">
        <div class="nora-panel">
          <img src="./assets/images/nora.svg" alt="" class="nora-avatar" />
          <p><strong>NORA</strong><br>${step.nora}</p>
        </div>
        <aside class="security-display ${session.stepIndex === 4 && session.canContinue && session.scores[4] > 0 ? "key-awarded" : ""}" aria-label="Stav zabezpečení školy">
          <div class="holo-caption"><span>SÍŤOVÝ MONITOR</span><span class="live-indicator">SIMULACE</span></div>
          <div class="security-readout">
            <span>ÚROVEŇ ZABEZPEČENÍ</span>
            <strong>${securityLevel}%</strong>
          </div>
          <div class="security-track" role="progressbar" aria-label="Úroveň zabezpečení školy" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${securityLevel}">
            <span style="--security-progress: ${securityLevel}%"></span>
          </div>
          <div class="holo-signals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <p class="holo-footnote">${completedSteps} / 5 kroků analýzy dokončeno</p>
        </aside>
        <section class="network-terminal">
          <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><span>NETWORK TRACE // ${String(session.stepIndex + 1).padStart(2, "0")}</span><span class="terminal-status">OFFLINE SIM</span></div>
          <div class="network-console">
            ${session.stepIndex === 0 ? `
              <p class="email-topline">SIMULOVANÝ ZÁZNAM · SEŘAĎ UDÁLOSTI CHRONOLOGICKY</p>
              <div class="network-timeline">
                ${events.map(event => `
                  <button type="button" class="network-event ${session.selectedIds.includes(event.id) ? "selected" : ""}" data-event="${event.id}" ${session.selectedIds.includes(event.id) || session.canContinue ? "disabled" : ""}>
                    <span>${event.time}</span><strong>${event.text}</strong>
                  </button>
                `).join("")}
              </div>
              <div class="network-order-preview" aria-live="polite">
                <span>TVÉ POŘADÍ · ${session.selectedIds.length} / 5</span>
                <strong>${session.selectedIds.map(id => events.find(event => event.id === id)?.time).join(" → ") || "Vyber nejstarší událost."}</strong>
              </div>
              ${session.selectedIds.length ? `<button type="button" class="secondary-button network-undo" data-undo ${session.canContinue ? "disabled" : ""}>Odebrat poslední událost</button>` : ""}
            ` : session.stepIndex === 4 ? `
              <p class="email-topline">DOPORUČENÝ POSTUP · PŘEDEJ ROZHODNUTÍ ODPOVĚDNÉ OSOBĚ</p>
              <div class="network-choice-list single-choice-list">
                ${choicesByStep[4].map(choice => `<button type="button" class="network-choice" data-final-choice="${choice.id}" ${session.canContinue ? "disabled" : ""}>${choice.text}</button>`).join("")}
              </div>
            ` : `
              <p class="email-topline">SIMULOVANÝ ZÁZNAM · ${multiSelect ? "VYBER VŠECHNY PODLOŽENÉ MOŽNOSTI" : "ANALÝZA UDÁLOSTÍ"}</p>
              <p class="network-question">${step.title}</p>
              ${renderMultiChoices()}
            `}
          </div>
        </section>
        <div class="room-feedback ${session.feedbackType || ""}" role="status" aria-live="polite">${session.feedback}</div>
        <div class="room-controls">
          <button type="button" class="secondary-button" data-hint ${session.hintUsed || session.canContinue ? "disabled" : ""}>Nápověda −20 bodů</button>
          ${session.canContinue ? `<button type="button" class="primary-button" data-continue>${session.stepIndex === 4 ? "Dokončit analýzu" : "Další krok"}</button>` : ""}
        </div>
      </section>
    `;

    bindSoundToggle();
    root.querySelector("[data-back]").addEventListener("click", onBack);
    root.querySelector("[data-hint]").addEventListener("click", () => {
      if (session.hintUsed || session.canContinue) return;
      playSound("hint", soundOn);
      session.hintUsed = true;
      session.feedback = `NORA napovídá: ${step.hint}`;
      session.feedbackType = "hint";
      persist();
      render();
    });
    root.querySelectorAll("[data-event]").forEach(button => button.addEventListener("click", () => {
      if (session.canContinue) return;
      session.selectedIds.push(button.dataset.event);
      if (session.selectedIds.length === chronologicalOrder.length) {
        answerQuestion(session.selectedIds);
        return;
      }
      session.feedback = "";
      session.feedbackType = "";
      persist();
      render();
    }));
    root.querySelector("[data-undo]")?.addEventListener("click", () => {
      session.selectedIds.pop();
      session.feedback = "";
      session.feedbackType = "";
      persist();
      render();
    });
    root.querySelectorAll("[data-select]").forEach(button => button.addEventListener("click", () => {
      if (session.canContinue) return;
      const id = button.dataset.select;
      session.selectedIds = session.selectedIds.includes(id)
        ? session.selectedIds.filter(selected => selected !== id)
        : [...session.selectedIds, id];
      session.feedback = "";
      session.feedbackType = "";
      persist();
      render();
    }));
    root.querySelector("[data-check]")?.addEventListener("click", () => {
      answerQuestion(session.selectedIds);
    });
    root.querySelectorAll("[data-final-choice]").forEach(button => button.addEventListener("click", () => {
      answerQuestion(button.dataset.finalChoice);
    }));
    root.querySelector("[data-continue]")?.addEventListener("click", () => {
      if (session.stepIndex === networkSteps.length - 1) {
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
