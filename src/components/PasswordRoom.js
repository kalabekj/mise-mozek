import { scoreQuestion } from "../js/scoring.js";
import { playSound } from "../js/audio.js";

const accounts = [
  { name: "Učebna 1", sample: "123456" },
  { name: "Učebna 2", sample: "Skola2026" },
  { name: "Učebna 3", sample: "Modry!Les7" },
  { name: "Učebna 4", sample: "Dlouhá jedinečná přístupová fráze" }
];

const categories = [
  { id: "risky", text: "Rizikové heslo" },
  { id: "improve", text: "Potřebuje zlepšení" },
  { id: "suitable", text: "Vhodnější přístup" }
];

const phraseWords = ["kometa", "bambus", "želva", "klavír", "škola", "heslo"];
const correctPhrase = ["kometa", "bambus", "želva", "klavír"];

const steps = [
  {
    title: "Najdi kritické heslo",
    nora: "Začneme kontrolou účtu Učebna 1. Která kategorie nejlépe popisuje ukázku?",
    hint: "Krátké číselné řady patří mezi první tipy při hádání hesel.",
    solution: "123456 je rizikové heslo. Je krátké a běžně předvídatelné.",
    choices: categories
  },
  {
    title: "Posuď slabé heslo",
    nora: "Teď prověř účet Učebna 2. Je spojení názvu školy a roku bezpečnou volbou?",
    hint: "Rok a školní název bývají snadno odhadnutelné.",
    solution: "Skola2026 potřebuje zlepšení. Název školy a rok tvoří předvídatelný vzor.",
    choices: categories
  },
  {
    title: "Ověř přístupovou frázi",
    nora: "Modry!Les7 vypadá složitěji. Co ale dokážeme z jeho vzhledu skutečně poznat?",
    hint: "Nestačí, aby heslo vypadalo složitě. Důležitá je i jedinečnost a to, zda nebylo prozrazeno.",
    solution: "Z pouhého vzhledu nelze potvrdit bezpečnost. Heslo má být dlouhé, jedinečné, tajné a neodhalené.",
    choices: [
      { id: "appearance", text: "Je bezpečné, protože obsahuje symbol a číslo." },
      { id: "review", text: "Vzhled nestačí; musí být jedinečné, tajné a neodhalené." },
      { id: "reuse", text: "Mohu ho použít pro všechny školní účty." }
    ]
  },
  {
    title: "Sestav modelovou frázi",
    nora: "Vyber čtyři různá slova a sestav z nich modelovou frázi. Použij jen nabídnuté výukové příklady.",
    hint: "Vyber čtyři různá, nesouvisející slova. Vynech obecná slova jako „škola“ a „heslo“.",
    solution: "Ukázková fráze: kometa – bambus – želva – klavír. Skutečné heslo do hry nikdy nezadávej."
  },
  {
    title: "Odmítni nevyžádané ověření",
    nora: "Přihlašovací systém chce druhý faktor, ale ty ses právě nepřihlašoval. Jak zareaguješ?",
    hint: "Když jsi přihlášení sám nespustil, žádost nepotvrzuj. Podezření oznam odpovědné osobě.",
    solution: "Odmítni nevyžádané ověření a nahlas podezřelou aktivitu.",
    choices: [
      { id: "approve", text: "Potvrdím žádost, aby upozornění zmizelo." },
      { id: "decline", text: "Odmítnu ji a oznámím podezřelou aktivitu." },
      { id: "ignore", text: "Schválím ji později, až budu mít čas." }
    ]
  }
];

export function createPasswordSession(existing, grade = null) {
  return existing || {
    missionId: "password-security",
    grade,
    phase: "intro",
    stepIndex: 0,
    attempts: 0,
    hintUsed: false,
    scores: [],
    selectedWords: [],
    feedback: "",
    feedbackType: "",
    canContinue: false
  };
}

export function isPasswordAnswerCorrect(stepIndex, answer) {
  if (stepIndex === 0) return answer === "risky";
  if (stepIndex === 1) return answer === "improve";
  if (stepIndex === 2) return answer === "review";
  if (stepIndex === 3) {
    return Array.isArray(answer) &&
      answer.length === correctPhrase.length &&
      new Set(answer).size === correctPhrase.length &&
      correctPhrase.every(word => answer.includes(word));
  }
  if (stepIndex === 4) return answer === "decline";
  return false;
}

export function PasswordRoom({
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
  root.className = "screen password-room";
  let session = structuredClone(createPasswordSession(initialSession));
  if (!session.grade && grade) session.grade = grade;
  const gradeLevel = Number(session.grade || grade || 7);
  const gradeNote = gradeLevel <= 4
    ? "Jednoduchá úroveň: porovnej krátká a dlouhá hesla."
    : gradeLevel >= 8
      ? "Pokročilá úroveň: posuzuj riziko opakování, více faktorů a dopad průniku."
      : "Posuzuj sílu hesla, jedinečnost a bezpečný postup.";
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
      <section class="password-intro">
        <img class="password-intro-art" src="./assets/images/password-vault.svg" alt="" />
        <div class="password-intro-copy">
          <p class="eyebrow">Místnost 2 z 5 · Trezor hesel</p>
          <p class="grade-level-label">Otázky pro ${gradeLevel}. ročník</p>
          <p class="grade-level-label">${gradeNote}</p>
          <h1>Tajemný přístup</h1>
          <p>Prověř fiktivní ukázky, sestav bezpečnou modelovou frázi a rozhodni, co udělat s nevyžádaným ověřením.</p>
          <p class="password-safety-note"><strong>Důležité:</strong> Nikdy sem nezadávej své skutečné heslo. Všechny příklady jsou pouze výukové.</p>
          <div class="password-nora">
            <img src="./assets/images/nora.svg" alt="" />
            <p><strong>NORA:</strong> „Trezor je simulovaný. Naučíme se chránit identitu, aniž bychom použili jakékoli skutečné přihlašovací údaje.“</p>
          </div>
          <div class="intro-actions">
            <button type="button" class="secondary-button" data-back>Zpět na mise</button>
            <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk zapnutý" : "🔇 Zvuk vypnutý"}</button>
            <button type="button" class="primary-button" data-start>Otevřít trezor</button>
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
    if (isPasswordAnswerCorrect(session.stepIndex, answer)) {
      playSound(session.stepIndex === 4 ? "key" : "success", soundOn);
      session.scores[session.stepIndex] = scoreQuestion(session.attempts, session.hintUsed, true);
      session.feedback = `Správně! ${steps[session.stepIndex].solution}`;
      session.feedbackType = "correct";
      session.canContinue = true;
    } else if (session.attempts >= 3) {
      playSound("error", soundOn);
      session.scores[session.stepIndex] = 0;
      session.feedback = `Třetí pokus. Řešení: ${steps[session.stepIndex].solution}`;
      session.feedbackType = "wrong";
      session.canContinue = true;
    } else {
      playSound("error", soundOn);
      session.feedback = `To není bezpečná volba. Pokus ${session.attempts} ze 3.`;
      session.feedbackType = "wrong";
    }
    persist();
    render();
  };

  const renderTasks = () => {
    const baseStep = steps[session.stepIndex];
    const gradeStep = gradeLevel <= 4
      ? { ...baseStep, nora: `Jednoduché vysvětlení: ${baseStep.nora}`, hint: `Začni jednoduše: ${baseStep.hint}` }
      : gradeLevel >= 8
        ? { ...baseStep, nora: `Pokročilá úroveň: ${baseStep.nora} Zdůvodni riziko a dopad.`, hint: `Analyzuj důsledky: ${baseStep.hint}` }
        : baseStep;
    const step = gradeStep;
    const completedSteps = session.stepIndex + (session.canContinue ? 1 : 0);
    const securityLevel = Math.min(100, 35 + completedSteps * 13);
    const accountTask = session.stepIndex < 3;
    root.innerHTML = `
      <header class="room-hud">
        <div>
          <p class="eyebrow">Místnost 2 z 5 · Trezor hesel</p>
          <h1>Úkol ${session.stepIndex + 1} z 5 · ${step.title}</h1>
        </div>
        <div class="room-stats">
          <span>Body: ${session.scores.reduce((sum, score) => sum + score, 0)}</span>
          <span>Klíče: ${earnedKeys.length} / 2</span>
          <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk" : "🔇 Zvuk"}</button>
          <button type="button" class="icon-button" data-back aria-label="Zpět na mise">×</button>
        </div>
      </header>
      <div class="room-progress" aria-label="Postup místností">
        ${["Pošta", "Hesla", "Síť", "Archiv", "Velín"].map((name, index) =>
          `<span class="${index === 1 ? "active" : index < 1 ? "done" : ""}">${index + 1}. ${name}</span>`
        ).join("")}
      </div>
      <section class="password-room-layout">
        <div class="nora-panel">
          <img src="./assets/images/nora.svg" alt="" class="nora-avatar" />
          <p><strong>NORA</strong><br>${step.nora}</p>
        </div>
        <aside class="security-display ${session.stepIndex === 4 && session.canContinue && session.scores[4] > 0 ? "key-awarded" : ""}" aria-label="Stav zabezpečení školy">
          <div class="holo-caption"><span>OCHRANA IDENTITY</span><span class="live-indicator">SIMULACE</span></div>
          <div class="security-readout">
            <span>ÚROVEŇ ZABEZPEČENÍ</span>
            <strong>${securityLevel}%</strong>
          </div>
          <div class="security-track" role="progressbar" aria-label="Úroveň zabezpečení školy" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${securityLevel}">
            <span style="--security-progress: ${securityLevel}%"></span>
          </div>
          <div class="holo-signals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <p class="holo-footnote">${completedSteps} / 5 kroků zabezpečení dokončeno</p>
        </aside>
        <section class="vault-terminal">
          <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><span>IDENTITY VAULT // ${String(session.stepIndex + 1).padStart(2, "0")}</span><span class="terminal-status">OFFLINE SIM</span></div>
          <div class="vault-screen">
            ${accountTask ? `
              <p class="email-topline">FIKTIVNÍ ÚČTY · NIKDY NEPOUŽÍVEJ SVÉ SKUTEČNÉ HESLO</p>
              <div class="vault-account-grid">
                ${accounts.map((account, index) => `
                  <article class="vault-account ${index === session.stepIndex ? "current" : ""}" ${index === session.stepIndex ? 'aria-current="step"' : ""}>
                    <span>${account.name}</span>
                    <strong>${account.sample}</strong>
                    <small>${index < session.stepIndex ? "Prozkoumáno" : index === session.stepIndex ? "Aktuální kontrola" : index === 3 ? "Referenční fráze" : "Čeká na posouzení"}</small>
                  </article>
                `).join("")}
              </div>
              ${session.stepIndex < 2 ? `
                <p class="vault-question">Do které kategorie patří <strong>${accounts[session.stepIndex].name}</strong>?</p>
              ` : `
                <p class="vault-question">Co můžeš bezpečně vyvodit o ukázce <strong>${accounts[2].sample}</strong>?</p>
              `}
              <div class="vault-choices">
                ${step.choices.map(choice => `
                  <button type="button" class="vault-choice" data-choice="${choice.id}" ${session.canContinue ? "disabled" : ""}>${choice.text}</button>
                `).join("")}
              </div>
            ` : session.stepIndex === 3 ? `
              <p class="email-topline">MODEL FRAZE · VYBER PŘESNĚ ČTYŘI SLOVA</p>
              <p class="vault-question">Poskládaná ukázka: <strong>${session.selectedWords.length ? session.selectedWords.join(" – ") : "vyber slova níže"}</strong></p>
              <div class="phrase-word-list">
                ${phraseWords.map(word => `
                  <button type="button" class="phrase-word ${session.selectedWords.includes(word) ? "selected" : ""}" data-word="${word}" aria-pressed="${session.selectedWords.includes(word)}" ${session.canContinue ? "disabled" : ""}>${word}</button>
                `).join("")}
              </div>
              <p class="phrase-disclaimer">Toto je pouze cvičný příklad. Skutečné heslo ani přístupovou frázi do hry nezadávej.</p>
              <button type="button" class="primary-button phrase-submit" data-submit-phrase ${session.canContinue || session.selectedWords.length !== 4 ? "disabled" : ""}>Ověřit modelovou frázi</button>
            ` : `
              <p class="email-topline">NEVYŽÁDANÁ ŽÁDOST O DRUHÝ FAKTOR</p>
              <div class="mfa-prompt">
                <span class="mfa-icon" aria-hidden="true">✓?</span>
                <div><strong>Potvrdit přihlášení?</strong><p>Právě ses o přihlášení nepokoušel.</p></div>
              </div>
              <div class="vault-choices">
                ${step.choices.map(choice => `
                  <button type="button" class="vault-choice" data-choice="${choice.id}" ${session.canContinue ? "disabled" : ""}>${choice.text}</button>
                `).join("")}
              </div>
            `}
          </div>
        </section>
        <div class="room-feedback ${session.feedbackType || ""}" role="status" aria-live="polite">${session.feedback}</div>
        <div class="room-controls">
          <button type="button" class="secondary-button" data-hint ${session.hintUsed || session.canContinue ? "disabled" : ""}>Nápověda −20 bodů</button>
          ${session.canContinue ? `<button type="button" class="primary-button" data-continue>${session.stepIndex === 4 ? "Dokončit trezor" : "Další krok"}</button>` : ""}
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
    root.querySelectorAll("[data-choice]").forEach(button => button.addEventListener("click", () => {
      answerQuestion(button.dataset.choice);
    }));
    root.querySelectorAll("[data-word]").forEach(button => button.addEventListener("click", () => {
      if (session.canContinue) return;
      const word = button.dataset.word;
      session.selectedWords = session.selectedWords.includes(word)
        ? session.selectedWords.filter(selected => selected !== word)
        : [...session.selectedWords, word];
      session.feedback = "";
      session.feedbackType = "";
      persist();
      render();
    }));
    root.querySelector("[data-submit-phrase]")?.addEventListener("click", () => {
      answerQuestion(session.selectedWords);
    });
    root.querySelector("[data-continue]")?.addEventListener("click", () => {
      if (session.stepIndex === steps.length - 1) {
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
      session.selectedWords = [];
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
