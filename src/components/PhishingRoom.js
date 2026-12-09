import { scoreQuestion } from "../js/scoring.js";
import { playSound } from "../js/audio.js";

const clues = [
  {
    id: "sender",
    label: "Doména odesílatele",
    prompt: "Co je podezřelé na adrese odesílatele?",
    explanation: "Doména skola-overeni.example není ověřená oficiální doména školy.",
    hint: "Porovnej doménu s oficiální adresou školy."
  },
  {
    id: "urgency",
    label: "Časový nátlak",
    prompt: "Která část zprávy vytváří časový nátlak?",
    explanation: "Hrozba zablokováním účtu za 15 minut tě má přimět jednat bez ověření.",
    hint: "Všímej si krátké lhůty a hrozby."
  },
  {
    id: "password",
    label: "Požadavek na heslo",
    prompt: "Který požadavek by seriózní podpora neměla posílat e-mailem?",
    explanation: "Školní podpora by po tobě neměla chtít poslat ani zadat heslo přes odkaz z e-mailu.",
    hint: "Tajné přihlašovací údaje do e-mailu nepatří."
  },
  {
    id: "link",
    label: "Odkaz k přihlášení",
    prompt: "Který prvek vede na neověřenou přihlašovací stránku?",
    explanation: "Tlačítko vede na odkaz, jehož cíl nebyl ověřen nezávislým kanálem.",
    hint: "Nepoužívej přihlašovací tlačítko z podezřelé zprávy."
  }
];

const choices = [
  { id: "A", text: "Otevřu odkaz a změním heslo." },
  { id: "B", text: "Ověřím zprávu přes oficiální školní kontakt." },
  { id: "C", text: "Přepošlu zprávu všem spolužákům." }
];

export function createPhishingSession(existing, grade = null) {
  return existing || {
    missionId: "phishing-detection",
    grade,
    phase: "intro",
    clueIndex: 0,
    attempts: 0,
    hintUsed: false,
    scores: [],
    foundClues: [],
    feedback: "",
    canContinue: false
  };
}

export function PhishingRoom({ session: initialSession, grade = null, onChange, onBack, onComplete, soundEnabled = true, onSoundChange = () => {} }) {
  const root = document.createElement("main");
  root.className = "screen phishing-room";
  let session = structuredClone(createPhishingSession(initialSession));
  if (!session.grade && grade) session.grade = grade;
  const gradeLevel = Number(session.grade || grade || 7);
  const gradeNote = gradeLevel <= 4
    ? "Jednoduché zadání: najdi podezřelé části a říkej bezpečný postup."
    : gradeLevel >= 8
      ? "Pokročilé zadání: rozliš podezření, důkaz a bezpečné ověřování mimo zprávu."
      : "Rozhoduj podle varovných signálů a ověřuj důvěryhodným kanálem.";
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
  const showIntro = () => {
    root.innerHTML = `
      <section class="mission-intro">
        <img src="./assets/photos/server-room.jpg" alt="" class="intro-photo">
        <div class="cyber-intro-overlay" aria-hidden="true"><span>SECURITY PROTOCOL // 01</span><i></i><i></i><i></i></div>
        <div class="intro-copy">
          <p class="eyebrow">Simulovaný incident · Digitální pevnost</p>
          <p class="grade-level-label">Otázky pro ${gradeLevel}. ročník</p>
          <p class="grade-level-label">${gradeNote}</p>
          <h1>Škola pod digitálním útokem</h1>
          <div class="incident-alert">
            <strong>07:45 · PONDĚLÍ</strong>
            <p>Nejde přihlášení do školních počítačů, některé soubory jsou nedostupné a školní systém hlásí neobvyklou aktivitu.</p>
            <p><strong>Aktivovat protokol DIGITÁLNÍ PEVNOST?</strong></p>
          </div>
          <div class="nora-briefing">
            <img src="./assets/images/nora.svg" alt="" class="nora-portrait">
            <p class="nora-line"><strong>NORA:</strong> „Ahoj, agente! Jsem NORA, školní bezpečnostní asistentka. Tohle je výuková simulace — nezasahujeme do skutečné školní sítě. Začneme analýzou podezřelé zprávy.“</p>
          </div>
          <div class="intro-actions">
            <button type="button" class="secondary-button" data-back>Zpět na mise</button>
            <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk zapnutý" : "🔇 Zvuk vypnutý"}</button>
            <button type="button" class="primary-button" data-start>🚀 Zahájit misi</button>
          </div>
        </div>
      </section>
    `;
    bindSoundToggle();
    root.querySelector("[data-back]").addEventListener("click", onBack);
    root.querySelector("[data-start]").addEventListener("click", () => {
      playSound("tap", soundOn);
      session.phase = "clues";
      persist();
      render();
    });
  };

  const showRoom = () => {
    const clue = clues[session.clueIndex];
    const gradePrompt = gradeLevel <= 4
      ? clue.prompt.replace("Který", "Která").replace("Která", "Co")
      : gradeLevel >= 8
        ? `${clue.prompt} Vysvětli, proč je to podezřelé a jak ho ověřit mimo zprávu.`
        : clue.prompt;
    const gradeHint = gradeLevel <= 4
      ? `Jednoduše: ${clue.hint}`
      : gradeLevel >= 8
        ? `Pokročilý postup: ${clue.hint} Uveď důkaz a alternativní ověření.`
        : clue.hint;
    root.innerHTML = `
      <header class="room-hud">
        <div>
          <p class="eyebrow">Místnost 1 z 5 · Poštovní centrum</p>
          <p class="grade-level-label">Otázky pro ${gradeLevel}. ročník · ${gradeLevel <= 4 ? "základní vysvětlení" : gradeLevel >= 8 ? "analytická úroveň" : "střední úroveň"}</p>
          <h1>Úkol ${session.clueIndex + 1 <= 4 ? session.clueIndex + 1 : 5} z 5 · ${session.phase === "decision" ? "Rozhodnutí" : "Podezřelý e-mail"}</h1>
        </div>
        <div class="room-stats">
          <span>Body: ${session.scores.reduce((sum, score) => sum + score, 0)}</span>
          <span>Bezpečnostní klíče: 0 / 1</span>
          <button type="button" class="sound-toggle" data-sound aria-pressed="${soundOn}">${soundOn ? "🔊 Zvuk" : "🔇 Zvuk"}</button>
          <button type="button" class="icon-button" data-back aria-label="Zpět na mise">×</button>
        </div>
      </header>
      <div class="room-progress" aria-label="Postup místností">
        ${["Pošta", "Hesla", "Síť", "Archiv", "Velín"].map((name, index) =>
          `<span class="${index === 0 ? "active" : ""}">${index + 1}. ${name}</span>`
        ).join("")}
      </div>
      <section class="email-room">
        <div class="nora-panel">
          <img src="./assets/images/nora.svg" alt="" class="nora-avatar">
          <p><strong>NORA</strong><br>${session.phase === "decision"
            ? "Našli jsme čtyři varovné signály. Jak bezpečně ověříme zprávu?"
            : gradePrompt}</p>
        </div>
        <aside class="security-display ${session.phase === "decision" && session.canContinue && session.scores[4] > 0 ? "key-awarded" : ""}" aria-label="Stav zabezpečení školy">
          <div class="holo-caption"><span>ŠKOLNÍ SÍŤ</span><span class="live-indicator">SIMULACE</span></div>
          <div class="security-readout">
            <span>ÚROVEŇ ZABEZPEČENÍ</span>
            <strong>${session.phase === "decision" && session.canContinue ? 100 : 10 + session.foundClues.length * 17}%</strong>
          </div>
          <div class="security-track" role="progressbar" aria-label="Úroveň zabezpečení školy" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${session.phase === "decision" && session.canContinue ? 100 : 10 + session.foundClues.length * 17}">
            <span style="--security-progress: ${session.phase === "decision" && session.canContinue ? 100 : 10 + session.foundClues.length * 17}%"></span>
          </div>
          <div class="holo-signals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <p class="holo-footnote">${session.foundClues.length} / 4 varovných signálů analyzováno</p>
        </aside>
        ${session.phase === "clues" ? `
          <div class="email-terminal">
            <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><span>MAIL TERMINAL // 04</span><span class="terminal-status">OFFLINE SIM</span></div>
            <div class="email-card">
              <div class="email-topline">SIMULOVANÁ ZPRÁVA · pouze výukový příklad</div>
              <div class="email-meta"><span>Odesílatel</span><button type="button" class="email-target ${session.foundClues.includes("sender") ? "found" : ""}" data-clue="sender">podpora@skola-overeni.example</button></div>
              <div class="email-meta"><span>Předmět</span><button type="button" class="email-target ${session.foundClues.includes("urgency") ? "found" : ""}" data-clue="urgency">URGENTNÍ OBNOVENÍ ÚČTU</button></div>
              <div class="email-body">
                <p>Vážený uživateli,</p>
                <button type="button" class="email-target inline-target ${session.foundClues.includes("urgency") ? "found" : ""}" data-clue="urgency">Váš školní účet bude za 15 minut zablokován.</button>
                <button type="button" class="email-target inline-target ${session.foundClues.includes("password") ? "found" : ""}" data-clue="password">Pro zachování přístupu okamžitě potvrďte své heslo.</button>
                <button type="button" class="email-target link-target ${session.foundClues.includes("link") ? "found" : ""}" data-clue="link">OVĚŘIT ÚČET ↗</button>
                <p>IT podpora školy</p>
              </div>
            </div>
          </div>
        ` : `
          <div class="decision-card email-terminal">
            <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><span>SECURITY CONSOLE // 05</span><span class="terminal-status">READY</span></div>
            <div class="decision-screen">
            <p class="eyebrow">Navazující rozhodnutí · 5. hodnocený krok</p>
            <h2>Co uděláš?</h2>
            <div class="decision-options">
              ${choices.map(choice => `<button type="button" class="decision-option" data-choice="${choice.id}">${choice.id}. ${choice.text}</button>`).join("")}
            </div>
            </div>
          </div>
        `}
        <div class="room-feedback ${session.feedbackType || ""}" role="status" aria-live="polite">${session.feedback}</div>
        <div class="room-controls">
          <button type="button" class="secondary-button" data-hint ${session.hintUsed || session.canContinue ? "disabled" : ""}>Nápověda −20 bodů</button>
          ${session.canContinue ? `<button type="button" class="primary-button" data-continue>${session.phase === "decision" ? "Dokončit místnost" : "Další krok"}</button>` : ""}
        </div>
      </section>
    `;

    bindSoundToggle();
    root.querySelector("[data-back]").addEventListener("click", onBack);
    root.querySelector("[data-hint]").addEventListener("click", () => {
      if (session.hintUsed || session.canContinue) return;
      playSound("hint", soundOn);
      session.hintUsed = true;
      const hint = session.phase === "decision"
        ? (gradeLevel <= 4
          ? "Zeptat se dospělé osoby a ověřit zprávu přes známý školní kontakt."
          : gradeLevel >= 8
            ? "Ověř zprávu mimo podezřelý kanál a zdůvodni, proč je důkaz spolehlivý."
            : "Ověř zprávu přes kontakt, který znáš nezávisle na tomto e-mailu.")
        : gradeHint;
      session.feedback = `NORA napovídá: ${hint}`;
      session.feedbackType = "hint";
      persist();
      render();
    });
    root.querySelector("[data-continue]")?.addEventListener("click", () => {
      session.canContinue = false;
      session.feedback = "";
      session.feedbackType = "";
      session.attempts = 0;
      session.hintUsed = false;
      if (session.phase === "decision") {
        onComplete(session.scores);
        return;
      }
      playSound("tap", soundOn);
      session.clueIndex += 1;
      if (session.clueIndex >= clues.length) session.phase = "decision";
      persist();
      render();
    });

    root.querySelectorAll("[data-clue]").forEach(button => button.addEventListener("click", () => {
      if (session.canContinue || session.phase !== "clues") return;
      const target = clues[session.clueIndex];
      session.attempts += 1;
      if (button.dataset.clue === target.id) {
        playSound("success", soundOn);
        session.foundClues.push(target.id);
        session.scores[session.clueIndex] = scoreQuestion(session.attempts, session.hintUsed, true);
        session.feedback = `Správně! ${target.explanation}`;
        session.feedbackType = "correct";
        session.canContinue = true;
      } else if (session.attempts >= 3) {
        playSound("error", soundOn);
        session.scores[session.clueIndex] = 0;
        session.feedback = `Třetí pokus. Podezřelý prvek je „${target.label}“. ${target.explanation}`;
        session.feedbackType = "wrong";
        session.canContinue = true;
      } else {
        playSound("error", soundOn);
        session.feedback = `To není hledaný prvek. Pokus ${session.attempts} ze 3. Prozkoumej zprávu znovu.`;
        session.feedbackType = "wrong";
      }
      persist();
      render();
    }));

    root.querySelectorAll("[data-choice]").forEach(button => button.addEventListener("click", () => {
      if (session.canContinue || session.phase !== "decision") return;
      session.attempts += 1;
      if (button.dataset.choice === "B") {
        playSound("key", soundOn);
        session.scores[4] = scoreQuestion(session.attempts, session.hintUsed, true);
        session.feedback = "Správně! Ověř zprávu přes oficiální školní kontakt, ne přes odkaz v e-mailu. Získáváš klíč DŮVĚRA.";
        session.feedbackType = "correct";
        session.canContinue = true;
      } else if (session.attempts >= 3) {
        playSound("error", soundOn);
        session.scores[4] = 0;
        session.feedback = "Správným postupem je ověřit zprávu přes oficiální školní kontakt. Zprávu nešiř dál a neotvírej její odkaz.";
        session.feedbackType = "wrong";
        session.canContinue = true;
      } else {
        playSound("error", soundOn);
        session.feedback = `Zkus to znovu. Pokus ${session.attempts} ze 3. Nejednej přes podezřelou zprávu.`;
        session.feedbackType = "wrong";
      }
      persist();
      render();
    }));
  };

  function render() {
    if (session.phase === "intro") showIntro();
    else showRoom();
  }

  render();
  return root;
}
