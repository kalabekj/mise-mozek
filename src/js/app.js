import { loadState, saveState, exportState, importState, loadQuestionSet, saveQuestionSet } from "./storage.js";
import { WorldMap } from "../components/WorldMap.js";
import { MissionScreen } from "../components/MissionScreen.js";
import { QuestionCard } from "../components/QuestionCard.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { TeacherPanel } from "../components/TeacherPanel.js";
import { createPhishingSession, PhishingRoom } from "../components/PhishingRoom.js";
import { createPasswordSession, PasswordRoom } from "../components/PasswordRoom.js";
import { createNetworkSession, NetworkRoom } from "../components/NetworkRoom.js";
import { createDataSession, DataRoom } from "../components/DataRoom.js";
import { createIncidentSession, IncidentRoom } from "../components/IncidentRoom.js";
import { createFinalSession, FinalChallenge } from "../components/FinalChallenge.js";
import { scoreQuestion, missionScore } from "./scoring.js";
import { unlockMissions, updateBestScore } from "./missionManager.js";
import { adaptQuestionsForGrade, expandQuestionsForAllGrades } from "./questionEngine.js";
import { initInterfaceEffects, createParticles } from "./effects.js";
import { playSound } from "./audio.js";

const offlineWorlds = [
  { id: "words", name: "Království slov", subject: "Český jazyk", status: "locked", icon: "A", image: "./assets/images/words.svg", photo: "./assets/photos/library.jpg" },
  { id: "numbers", name: "Město čísel", subject: "Matematika", status: "locked", icon: "123", image: "./assets/images/numbers.svg", photo: null },
  { id: "continent", name: "Ztracený kontinent", subject: "Zeměpis", status: "locked", icon: "MAP", image: "./assets/images/continent.svg", photo: "./assets/photos/world-map.jpg" },
  { id: "laboratory", name: "Tajná laboratoř", subject: "Přírodověda", status: "locked", icon: "TEST", image: "./assets/images/laboratory.svg", photo: "./assets/photos/laboratory.jpg" },
  { id: "time", name: "Brána času", subject: "Dějepis", status: "locked", icon: "CAS", image: "./assets/images/time.svg", photo: null },
  { id: "digital-fortress", name: "Digitální pevnost", subject: "Informatika", status: "available", icon: "D", image: "./assets/images/digital-fortress.svg", photo: "./assets/photos/server-room.jpg" }
];

const offlineMissions = [
  { id: "phishing-detection", world: "digital-fortress", name: "Útok na školní síť", status: "available", description: "Rozpoznáš digitální past a ochráníš školní účet.", prerequisite: null },
  { id: "password-security", world: "digital-fortress", name: "Tajemný přístup", status: "locked", description: "Ověříš slabá hesla a sestavíš bezpečnou přístupovou frázi.", prerequisite: "phishing-detection" },
  { id: "network-defense", world: "digital-fortress", name: "Síťové centrum", status: "locked", description: "Vyhodnotíš síťové události a oddělíš podezření od důkazu.", prerequisite: "password-security" },
  { id: "data-recovery", world: "digital-fortress", name: "Datový archiv", status: "locked", description: "Prověříš zálohy a zvolíš bezpečný postup obnovy.", prerequisite: "network-defense" },
  { id: "incident-response", world: "digital-fortress", name: "Bezpečnostní velín", status: "locked", description: "Sestavíš odpovědnou reakci na simulovaný incident.", prerequisite: "data-recovery" },
  { id: "final-challenge", world: "digital-fortress", name: "Aktivace Digitální pevnosti", status: "locked", description: "Spojíš získané znalosti v závěrečné výzvě.", prerequisite: "incident-response" }
];

const offlineQuestions = [
  ["CYBER-001","phishing-detection","Podezřelá zpráva","Co uděláš při e-mailu s výzvou zadat heslo?","single-choice",["Otevřít odkaz","Ověřit zprávu jiným kanálem"],["B"],"Ověření přes známý kanál chrání před phishingem.","Neotvírej odkaz ze spěchavé výzvy."],
  ["CYBER-002","phishing-detection","Signály podvodu","Vyber signály podezřelého e-mailu.","multi-choice",["Spěchající výzva","Neznámý odkaz","Podepsaný oddělením","Chybná adresa odesílatele"],["A","B","D"],"Spěchání, neznámé odkazy a nesoulad adresy jsou rizikové signály.","Podvod často vytváří tlak."],
  ["CYBER-003","phishing-detection","Bezpečný postup","Seřaď kroky po podezřelém e-mailu.","ordering",["Neotevírat odkaz","Nahlásit zprávu","Ověřit situaci","Smazat zprávu"],["1","2","3","4"],"Nejprve přerušíš riziko, potom ověříš a nahlásíš.","Nejrychlejší bezpečný krok je neotevřít odkaz."],
  ["CYBER-004","phishing-detection","Tajný pojem","Podvodná zpráva hledající hesla se nazývá.","fill-text",[],"phishing","Výraz phishing označuje podvodné získávání údajů.","Začněte na phi."],
  ["CYBER-005","phishing-detection","Rozhodnutí po telefonu","Neznámý volající žádá heslo. Co uděláš?","single-choice",["Heslo sdělím","Heslo nesdělím a zavolám známému číslu"],["B"],"Správný odpůrce heslo nikdy nepožaduje.","Identitu ověř jiným kanálem."],
  ["CYBER-006","phishing-detection","Ochrana účtu","Vyber kroky po možném průniku.","multi-choice",["Změnit heslo","Zapnout vícefaktorové ověření","Sdílet heslo"],["A","B"],"Změna hesla a další faktor omezuje zneužití.","Hledáš ochranu účtu, ne sdílení."],
  ["CYBER-007","password-security","Síla hesla","Která přístupová fráze je nejsilnější?","single-choice",["ahoj123","M!sto7-KnihA-Slunce"],["B"],"Dlouhá jedinečná fráze je odolnější.","Zaměř se na délku a jedinečnost."],
  ["CYBER-008","password-security","Druhý faktor","Přihlášení heslem i jednorázovým kódem je vícefaktorové.","fill-text",[],"ověření","Vícefaktorové ověření kombinuje více důkazů identity.","Slovo začíná na ově."],
  ["CYBER-009","password-security","Vytvoření fráze","Seřaď postup vytváření bezpečné fráze.","ordering",["Vybrat dlouhou frázi","Přidat znaky","Použít ji jednou","Uložit ve správci hesel"],["1","2","3","4"],"Jedinečnost a správce hesel zvyšují bezpečnost.","Začni volbou fráze."],
  ["CYBER-010","password-security","Nevhodné použití","Vyber nevhodná použití hesla.","multi-choice",["Použít stejné heslo všude","Sdílet heslo e-mailem","Uložit ve správci hesel"],["A","B"],"Opakované a sdílené heslo lze zneužít vícenásobně.","Hledáš riziko pro více účtů."],
  ["CYBER-011","password-security","Správce hesel","K čemu slouží správce hesel?","single-choice",["Generuje a ukládá jedinečné hesla","Posílá hesla všem"],["A"],"Správce pomáhá vytvářet a uchovávat silná hesla.","Je to bezpečný trezor pro hesla."],
  ["CYBER-012","network-defense","Finální rozhodnutí","Po útoku máš podezřelé zařízení. Co uděláš?","single-choice",["Odpojím ho a nahlásím","Ignoruji to"],["A"],"Izolace zařízení zastaví šíření útoku.","Chraň síť a vyhledej pomoc."],
  ["CYBER-013","network-defense","Obranná sada","Vyber kroky reakce na útok.","multi-choice",["Aktualizovat systém","Nahlásit incident","Sdílet podezřelý soubor"],["A","B"],"Aktualizace a nahlášení jsou bezpečné kroky.","Nešíříš podezřelý soubor."],
  ["CYBER-014","network-defense","Reakční plán","Seřaď finální reakční plán.","ordering",["Odpojit zařízení","Zaznamenat incident","Nahlásit správci","Nechat důkazy"],["1","2","3","4"],"Nejprve zastavíš šíření, potom dokumentuješ a nahlásíš.","Izolace je první krok."],
  ["CYBER-015","network-defense","Nahlášení incidentu","Podezřelou zprávu musíš vyřešit bezpečně. Co uděláš?","fill-text",[],"nahlásit","Podezřelou zprávu nahlás do správného kanálu.","Slovo začíná na nahla."],
  ["CYBER-016","network-defense","Závěrečná kontrola","Kterou přílohu lze bezpečně otevřít?","single-choice",["Neznámý EXE","Příloha potvrzená mimo zprávu"],["B"],"Přílohu potvrď nezávislým důvěryhodným kanálem.","Potvrzení musí přijít mimo podezřelou zprávu."],
  ["CYBER-017","network-defense","Přiřaď událost k reakci","Přiřaď každou síťovou událost k bezpečné reakci.","matching",["Neznámé přihlášení","Podezřelá příloha"],["A:X","B:Y"],"Neznámé přihlášení ověřujeme a podezřelou přílohu neotevíráme.","Přiřazuj událost k bezpečnému dalšímu kroku.","right","Ověřit zařízení a zprávu|Neotevírat a nahlásit"],
  ["CYBER-018","phishing-detection","Třídění bezpečnostních signálů","Roztřiď položky do kategorií Bezpečné ověření nebo Podezřelý signál.","classification",["Kontrola přes známý školní kontakt","Nápadný časový nátlak","Požadavek na heslo"],["A:safe","B:risk","C:risk"],"Nezávislé ověření je bezpečné; nátlak a žádost o heslo jsou podezřelé.","Nejprve položku a potom kategorii.","categories","safe|Bezpečné ověření,risk|Podezřelý signál"]
].map(item => {
  const [id, mission, title, question, type, answers, correct, explanation, hint, extraType, extraData] = item;
  const renderedAnswers = answers.length
    ? answers.map((text, index) => ({ id: type === "ordering" ? String(index + 1) : ["A","B","C","D"][index], text }))
    : undefined;
  const rightAnswers = extraType === "right"
    ? String(extraData).split("|").map((text, index) => ({ id: ["X","Y","Z","W"][index], text }))
    : undefined;
  const categories = extraType === "categories"
    ? String(extraData).split(",").map(pair => {
        const [id, text] = pair.split("|");
        return { id, text };
      })
    : undefined;
  return { id, world:"digital-fortress", mission, grade:7, difficulty:2, type, title, question,
    ...(renderedAnswers ? {answers:renderedAnswers} : {}),
    ...(rightAnswers ? {rightAnswers} : {}),
    ...(categories ? {categories} : {}),
    correctAnswers: Array.isArray(correct) ? correct : [correct], explanation, hint, points:100, timeLimit:null, skills:["kyberbezpečnost"] };
});

const app = document.querySelector("#app");
let state = loadState();
let questionSetOverride = loadQuestionSet();

document.body.dataset.theme = "scifi";
initInterfaceEffects(() => state.settings.sound);

function renderSetup() {
  app.innerHTML = `
    <main class="screen setup-screen">
      <div class="hero-orb" aria-hidden="true"><span>MM</span></div>
      <p class="eyebrow">Vzdělávací dobrodružství</p>
      <h1>MISE MOZEK</h1>
      <p class="subtitle">Ztracený svět vědomostí</p>
      <form class="setup-card" id="setup-form">
        <fieldset>
          <legend>Vyber ročník</legend>
          <div class="grade-grid">
            ${[3,4,5,6,7,8,9].map(grade => `
              <label>
                <input type="radio" name="grade" value="${grade}" ${state.player.grade === grade ? "checked" : ""}>
                <span>${grade}</span>
              </label>
            `).join("")}
          </div>
        </fieldset>
        <fieldset>
          <legend>Herní režim</legend>
          <div class="mode-grid">
            <label><input type="radio" name="mode" value="single" ${state.player.mode !== "team" ? "checked" : ""}><span>Samostatně</span></label>
            <label><input type="radio" name="mode" value="team" ${state.player.mode === "team" ? "checked" : ""}><span>Tým</span></label>
          </div>
        </fieldset>
        <button class="primary-button" type="submit">Pokračovat na mapu</button>
        <button class="teacher-link" type="button" data-teacher>Učitelský režim</button>
        <div class="progress-actions">
          <button class="progress-link" type="button" data-export-progress>Exportovat postup</button>
          <button class="progress-link" type="button" data-import-progress>Importovat postup</button>
        </div>
        <input type="file" id="progress-file" accept="application/json" hidden>
      </form>
    </main>
  `;
  document.querySelector("[data-teacher]").addEventListener("click", renderTeacher);
  document.querySelector("[data-export-progress]").addEventListener("click", () => {
    const blob = new Blob([exportState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mise-mozek-progress.json";
    link.click();
    URL.revokeObjectURL(url);
  });
  document.querySelector("[data-import-progress]").addEventListener("click", () => {
    document.querySelector("#progress-file").click();
  });
  document.querySelector("#progress-file").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      state = importState(await file.text());
      saveState(state);
      document.body.dataset.theme = "scifi";
      renderSetup();
    } catch (error) {
      alert(`Import selhal: ${error.message}`);
    }
  });
  document.querySelector("#setup-form").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const grade = Number(data.get("grade"));
    if (!grade) {
      document.querySelector(".setup-card").classList.remove("shake");
      void document.querySelector(".setup-card").offsetWidth;
      document.querySelector(".setup-card").classList.add("shake");
      document.querySelector('[name="grade"]').focus();
      return;
    }
    state.player.grade = grade;
    state.player.mode = data.get("mode");
    state.settings.theme = "scifi";
    document.body.dataset.theme = "scifi";
    saveState(state);
    renderWorldMap();
  });
}

async function renderWorldMap() {
  const worlds = await fetch("./src/data/worlds.json").then(r => r.json()).catch(() => offlineWorlds);
  app.replaceChildren(WorldMap({
    worlds,
    onSelect(value) {
      if (value === "setup") renderSetup();
      else if (value === "digital-fortress") renderMissionMap();
    }
  }));
}

async function renderMissionMap() {
  const missions = await fetch("./src/data/missions.json").then(r => r.json()).catch(() => offlineMissions);
  const dynamicMissions = missions.map(mission => ({
    ...mission,
    status: mission.id === "phishing-detection" ||
      state.progress.unlockedMissions.includes(mission.id) ||
      state.progress.completedMissions.includes(mission.prerequisite)
      ? "available"
      : "locked"
  }));
  app.replaceChildren(MissionScreen({
    missions: dynamicMissions.filter(mission => mission.world === "digital-fortress"),
    activeMissionId: state.progress.activeMissionSession?.missionId,
    activeMissionName: dynamicMissions.find(mission => mission.id === state.progress.activeMissionSession?.missionId)?.name,
    onBack: renderWorldMap,
    onResume: () => startMission(state.progress.activeMissionSession.missionId),
    onPlay: missionId => startMission(missionId)
  }));
}

function completeGuidedMission(missionId, scores, key, unlockedName) {
  const completedBefore = state.progress.completedMissions.includes(missionId);
  const total = missionScore(scores, !completedBefore);
  unlockMissions(state, missionId);
  updateBestScore(state, missionId, total);
  if (!state.progress.securityKeys.includes(key)) state.progress.securityKeys.push(key);
  state.progress.activeMissionSession = null;
  saveState(state);
  createParticles(document.body, 34);
  playSound("victory", state.settings.sound);
  app.replaceChildren(ResultScreen({
    score: total,
    best: state.progress.bestScores[missionId],
    completed: true,
    unlockedName,
    earnedKeys: [key],
    onReplay: () => startMission(missionId),
    onMap: renderMissionMap
  }));
}

async function startMission(missionId) {
  if (missionId === "phishing-detection") {
    const savedSession = state.progress.activeMissionSession?.missionId === missionId
      ? state.progress.activeMissionSession
      : null;
    state.progress.activeMissionSession = createPhishingSession(savedSession, state.player.grade);
    saveState(state);
    app.replaceChildren(PhishingRoom({
      session: state.progress.activeMissionSession,
      grade: state.player.grade,
      soundEnabled: state.settings.sound,
      onSoundChange(enabled) {
        state.settings.sound = enabled;
        saveState(state);
      },
      onBack: renderMissionMap,
      onChange(session) {
        state.progress.activeMissionSession = session;
        saveState(state);
      },
      onComplete(scores) {
        completeGuidedMission(missionId, scores, "DŮVĚRA", "Tajemný přístup");
      }
    }));
    return;
  }

  if (missionId === "network-defense") {
    const savedSession = state.progress.activeMissionSession?.missionId === missionId
      ? state.progress.activeMissionSession
      : null;
    state.progress.activeMissionSession = createNetworkSession(savedSession);
    saveState(state);
    app.replaceChildren(NetworkRoom({
      session: state.progress.activeMissionSession,
      grade: state.player.grade,
      earnedKeys: state.progress.securityKeys,
      soundEnabled: state.settings.sound,
      onSoundChange(enabled) {
        state.settings.sound = enabled;
        saveState(state);
      },
      onBack: renderMissionMap,
      onChange(session) {
        state.progress.activeMissionSession = session;
        saveState(state);
      },
      onComplete(scores) {
        completeGuidedMission(missionId, scores, "ANALÝZA", "Datový archiv");
      }
    }));
    return;
  }

  if (missionId === "data-recovery") {
    const savedSession = state.progress.activeMissionSession?.missionId === missionId
      ? state.progress.activeMissionSession
      : null;
    state.progress.activeMissionSession = createDataSession(savedSession);
    saveState(state);
    app.replaceChildren(DataRoom({
      session: state.progress.activeMissionSession,
      grade: state.player.grade,
      earnedKeys: state.progress.securityKeys,
      soundEnabled: state.settings.sound,
      onSoundChange(enabled) {
        state.settings.sound = enabled;
        saveState(state);
      },
      onBack: renderMissionMap,
      onChange(session) {
        state.progress.activeMissionSession = session;
        saveState(state);
      },
      onComplete(scores) {
        completeGuidedMission(missionId, scores, "OBNOVA", "Bezpečnostní velín");
      }
    }));
    return;
  }

  if (missionId === "incident-response") {
    const savedSession = state.progress.activeMissionSession?.missionId === missionId
      ? state.progress.activeMissionSession
      : null;
    state.progress.activeMissionSession = createIncidentSession(savedSession);
    saveState(state);
    app.replaceChildren(IncidentRoom({
      session: state.progress.activeMissionSession,
      grade: state.player.grade,
      earnedKeys: state.progress.securityKeys,
      soundEnabled: state.settings.sound,
      onSoundChange(enabled) {
        state.settings.sound = enabled;
        saveState(state);
      },
      onBack: renderMissionMap,
      onChange(session) {
        state.progress.activeMissionSession = session;
        saveState(state);
      },
      onComplete(scores) {
        completeGuidedMission(missionId, scores, "ODPOVĚDNOST", "Aktivace Digitální pevnosti");
      }
    }));
    return;
  }

  if (missionId === "final-challenge") {
    if (!["DŮVĚRA","IDENTITA","ANALÝZA","OBNOVA","ODPOVĚDNOST"].every(key => state.progress.securityKeys.includes(key))) {
      app.innerHTML = `<main class="screen placeholder-screen"><section class="placeholder-console"><p class="eyebrow">Finální obrana</p><h1>Nejprve získáš všech pět klíčů.</h1><button class="primary-button" type="button" data-back>Zpět na mise</button></section></main>`;
      document.querySelector("[data-back]").addEventListener("click", renderMissionMap);
      return;
    }
    const savedSession = state.progress.activeMissionSession?.missionId === missionId
      ? state.progress.activeMissionSession
      : null;
    state.progress.activeMissionSession = createFinalSession(savedSession);
    saveState(state);
    app.replaceChildren(FinalChallenge({
      session: state.progress.activeMissionSession,
      grade: state.player.grade,
      earnedKeys: state.progress.securityKeys,
      soundEnabled: state.settings.sound,
      onSoundChange(enabled) {
        state.settings.sound = enabled;
        saveState(state);
      },
      onBack: renderMissionMap,
      onChange(session) {
        state.progress.activeMissionSession = session;
        saveState(state);
      },
      onComplete(scores) {
        completeGuidedMission(missionId, scores, "STRÁŽCE DIGITÁLNÍ PEVNOSTI", null);
      }
    }));
    return;
  }

  if (missionId === "password-security") {
    const savedSession = state.progress.activeMissionSession?.missionId === missionId
      ? state.progress.activeMissionSession
      : null;
    state.progress.activeMissionSession = createPasswordSession(savedSession, state.player.grade);
    saveState(state);
    app.replaceChildren(PasswordRoom({
      session: state.progress.activeMissionSession,
      grade: state.player.grade,
      earnedKeys: state.progress.securityKeys,
      soundEnabled: state.settings.sound,
      onSoundChange(enabled) {
        state.settings.sound = enabled;
        saveState(state);
      },
      onBack: renderMissionMap,
      onChange(session) {
        state.progress.activeMissionSession = session;
        saveState(state);
      },
      onComplete(scores) {
        completeGuidedMission(missionId, scores, "IDENTITA", "Síťové centrum");
      }
    }));
    return;
  }

  const questions = await loadQuestions();
  const missionQuestions = questions.filter(question => question.mission === missionId).slice(0, 6);
  if (!missionQuestions.length) {
    app.innerHTML = `
      <main class="screen placeholder-screen">
        <section class="placeholder-console">
          <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><span>MISE MOZEK // ARCHIV</span><span class="terminal-status">PŘIPRAVUJE SE</span></div>
          <img src="./assets/images/nora.svg" alt="" class="placeholder-nora">
          <p class="eyebrow">Školní bezpečnostní simulace</p>
          <h1>V této misi zatím nejsou úlohy.</h1>
          <p>NORA připravuje další výukový scénář.</p>
          <button class="primary-button" type="button" data-back>Zpět na mise</button>
        </section>
      </main>
    `;
    document.querySelector("[data-back]").addEventListener("click", renderMissionMap);
    return;
  }

  let index = 0;
  let attempts = 0;
  let usedHint = false;
  const scores = [];

  const renderQuestion = () => {
    attempts = 0;
    usedHint = false;
    const question = missionQuestions[index];
    const card = QuestionCard({
      question,
      questionNumber: index + 1,
      total: missionQuestions.length,
      onHint: () => { usedHint = true; },
      onBack: renderMissionMap,
      onSubmit(answer, hintUsed) {
        usedHint = usedHint || hintUsed;
        attempts += 1;

        let correct = false;
        if (question.type === "multi-choice") {
          const selected = [...answer].sort();
          const expected = [...question.correctAnswers].sort();
          correct = selected.length === expected.length && selected.every((item, position) => item === expected[position]);
        } else if (question.type === "ordering") {
          correct = JSON.stringify(answer) === JSON.stringify(question.correctAnswers);
        } else if (question.type === "matching") {
          const selected = [...answer].sort();
          const expected = [...question.correctAnswers].sort();
          correct = selected.length === expected.length && selected.every((pair, position) => pair === expected[position]);
        } else if (question.type === "classification") {
          correct = Array.isArray(answer) && answer.length === question.correctAnswers.length &&
            answer.every(pair => question.correctAnswers.includes(`${pair[0]}:${pair[1]}`));
        } else if (question.type === "fill-text") {
          correct = question.correctAnswers.some(expected =>
            String(answer).trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() ===
            String(expected).trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
          );
        } else {
          correct = question.correctAnswers.includes(answer);
        }

        if (correct) {
          const points = scoreQuestion(attempts, usedHint, true);
          scores[index] = points;
          card.showFeedback(`Správně! ${question.explanation}`, true);
          card.disableSubmit(true);
          card.addContinue(index === missionQuestions.length - 1 ? "Dokončit misi" : "Další úloha", advance);
        } else if (attempts >= 3) {
          scores[index] = 0;
          card.showFeedback(`Správné řešení: ${formatSolution(question)}. ${question.explanation}`, false);
          card.disableSubmit(true);
          card.addContinue(index === missionQuestions.length - 1 ? "Dokončit misi" : "Další úloha", advance);
        } else {
          card.showFeedback(`Zkus to ještě jednou. Pokus ${attempts} z 3.`, false);
          card.resetAnswer();
        }
      }
    });
    app.replaceChildren(card);
  };

  const advance = () => {
    if (index < missionQuestions.length - 1) {
      index += 1;
      renderQuestion();
      return;
    }

    const completedBefore = state.progress.completedMissions.includes(missionId);
    const base = missionScore(scores, !completedBefore);
    unlockMissions(state, missionId);
    updateBestScore(state, missionId, base);
    saveState(state);
    createParticles(document.body, 34);
    playSound("victory", state.settings.sound);
    const best = state.progress.bestScores[missionId];
    app.replaceChildren(ResultScreen({
      score: base,
      best,
      completed: true,
      unlockedName: missionId === "phishing-detection"
        ? "Tajemný přístup"
        : missionId === "password-security"
          ? "Síťové centrum"
          : null,
      onReplay: () => startMission(missionId),
      onMap: renderMissionMap
    }));
  };

  renderQuestion();
}

async function renderTeacher() {
  const worlds = await fetch("./src/data/worlds.json").then(response => response.ok ? response.json() : offlineWorlds).catch(() => offlineWorlds);
  const missions = await fetch("./src/data/missions.json").then(response => response.ok ? response.json() : offlineMissions).catch(() => offlineMissions);
  const source = questionSetOverride
    ? questionSetOverride
    : await fetch("./src/data/questions.json")
      .then(response => response.ok ? response.json() : offlineQuestions)
      .catch(() => offlineQuestions);
  const coveredGrades = new Set(source.map(question => Number(question.grade)).filter(Boolean));
  const coversEveryGrade = [3,4,5,6,7,8,9].every(grade => coveredGrades.has(grade));
  const questions = coversEveryGrade ? source : expandQuestionsForAllGrades(source);

  const openPanel = questionsToEdit => app.replaceChildren(TeacherPanel({
    questions: questionsToEdit,
    worlds,
    missions,
    onBack: state.player.grade ? renderWorldMap : renderSetup,
    onSave(updated) {
      questionSetOverride = updated;
      return saveQuestionSet(updated);
    },
    onExport(exported) {
      const blob = new Blob([JSON.stringify(exported, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "mise-mozek-questions.json";
      link.click();
      URL.revokeObjectURL(url);
    }
  }));
  openPanel(questions);
}

async function loadQuestions() {
  const source = questionSetOverride
    ? questionSetOverride
    : await fetch("./src/data/questions.json")
    .then(response => response.ok ? response.json() : offlineQuestions)
    .catch(() => offlineQuestions);
  if (!state.player.grade) return source;
  return adaptQuestionsForGrade(source, state.player.grade);
}
function formatSolution(question) {
  if (question.type === "fill-text") return question.correctAnswers.join(", ");
  if (question.type === "matching") {
    const left = new Map((question.answers || []).map(answer => [answer.id, answer.text]));
    const right = new Map((question.rightAnswers || []).map(answer => [answer.id, answer.text]));
    return question.correctAnswers.map(pair => {
      const [a, b] = pair.split(":");
      return `${left.get(a)} → ${right.get(b)}`;
    }).join("; ");
  }
  if (question.type === "classification") {
    const categories = new Map((question.categories || []).map(category => [category.id, category.text]));
    const items = new Map((question.answers || []).map(answer => [answer.id, answer.text]));
    return question.correctAnswers.map(pair => {
      const [item, category] = pair.split(":");
      return `${items.get(item)} · ${categories.get(category)}`;
    }).join("; ");
  }
  if (question.type === "ordering") {
    const map = new Map((question.answers || []).map(answer => [answer.id, answer.text]));
    return question.correctAnswers.map(id => map.get(id)).join(" → ");
  }
  const map = new Map((question.answers || []).map(answer => [answer.id, answer.text]));
  return question.correctAnswers.map(id => map.get(id) || id).join(", ");
}

renderSetup();
