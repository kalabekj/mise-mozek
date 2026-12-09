export function validateQuestion(question) {
  if (!question || typeof question !== "object" || Array.isArray(question)) {
    return ["Otázka musí být objekt"];
  }
  const errors = [];
  const required = ["id", "world", "mission", "grade", "difficulty", "type", "title", "question",
    "correctAnswers", "explanation", "hint", "points", "skills"];
  required.forEach(field => {
    if (question[field] === undefined || question[field] === null || question[field] === "") {
      errors.push(`Chybí povinná položka: ${field}`);
    }
  });
  if (!Array.isArray(question.correctAnswers)) errors.push("correctAnswers musí být pole");
  if (Array.isArray(question.correctAnswers) && question.correctAnswers.length === 0) {
    errors.push("Musí být uvedena alespoň jedna správná odpověď");
  }
  if (typeof question.points !== "number") errors.push("points musí být číslo");
  if (!["single-choice", "multi-choice", "ordering", "fill-text", "matching", "classification"].includes(question.type)) {
    errors.push("Neznámý typ úlohy");
  }
  if (!Number.isInteger(question.grade) || question.grade < 3 || question.grade > 9) {
    errors.push("grade musí být celé číslo od 3 do 9");
  }
  if (!Number.isInteger(question.difficulty) || question.difficulty < 1 || question.difficulty > 3) {
    errors.push("difficulty musí být celé číslo od 1 do 3");
  }
  if (question.type !== "fill-text" && !Array.isArray(question.answers)) {
    errors.push("answers musí být pole");
  }
  if (question.answers !== undefined && !Array.isArray(question.answers)) errors.push("answers musí být pole");
  if (question.type === "matching" && (!Array.isArray(question.rightAnswers) || question.rightAnswers.length === 0)) {
    errors.push("matching musí mít rightAnswers");
  }
  if (question.type === "classification" && (!Array.isArray(question.categories) || question.categories.length < 2)) {
    errors.push("classification musí mít alespoň dvě categories");
  }
  if (Array.isArray(question.answers)) {
    if (question.answers.some(answer => !answer || typeof answer.id !== "string" || typeof answer.text !== "string")) {
      errors.push("Každá možnost musí mít textové ID a text");
    }
    const ids = question.answers.map(answer => answer?.id);
    if (new Set(ids).size !== ids.length) errors.push("Duplicitní ID odpovědí");
    if (Array.isArray(question.correctAnswers) && !["fill-text","matching","classification"].includes(question.type) &&
        question.correctAnswers.some(answer => !ids.includes(answer))) {
      errors.push("Správná odpověď odkazuje na neexistující možnost");
    }
  }
  return errors;
}

export function validateQuestions(questions) {
  const errors = [];
  const ids = new Set();
  const texts = new Set();
  questions.forEach((question, index) => {
    const questionErrors = validateQuestion(question);
    errors.push(...questionErrors.map(error => `Otázka ${index + 1}: ${error}`));
    if (ids.has(question.id)) errors.push(`Duplicitní ID otázky: ${question.id}`);
    ids.add(question.id);
    const normalized = typeof question.question === "string"
      ? question.question.toLowerCase().replace(/\s+/g, " ").trim()
      : "";
    if (normalized && texts.has(normalized)) errors.push(`Téměř totožná otázka: ${question.id}`);
    texts.add(normalized);
  });
  return errors;
}

const gradeLabels = {
  3: "Začátečnické",
  4: "Základní",
  5: "Rozšiřující",
  6: "Středně pokročilé",
  7: "Pokročilé",
  8: "Analytické",
  9: "Pokročilé odborné"
};

export function adaptQuestionsForGrade(questions, grade) {
  const selectedGrade = Number(grade);
  if (!Number.isInteger(selectedGrade) || selectedGrade < 3 || selectedGrade > 9) {
    return [];
  }

  const digitalQuestions = questions.filter(question => question.world === "digital-fortress");
  const adapted = digitalQuestions.map(question => {
    if (question.grade === selectedGrade) return structuredClone(question);

    const difficultyOffset = selectedGrade <= 4 ? -1 : selectedGrade >= 8 ? 1 : 0;
    const difficulty = Math.max(1, Math.min(3, question.difficulty + difficultyOffset));
    const levelLabel = gradeLabels[selectedGrade];
    const adapted = structuredClone(question);
    adapted.id = `${question.id}-G${selectedGrade}`;
    adapted.grade = selectedGrade;
    adapted.difficulty = difficulty;
    adapted.title = `${adapted.title} · ${levelLabel}`;
    adapted.question = `${adapted.question} [Úloha pro ${selectedGrade}. ročník]`;
    adapted.hint = selectedGrade <= 4
      ? `Nápověda pro mladší žáky: ${adapted.hint}`
      : selectedGrade >= 8
        ? `Prohledej souvislosti a zdůvodni: ${adapted.hint}`
        : adapted.hint;
    return adapted;
  });

  const gradeExtraTemplates = {
    3: {
      phishing: ["Vidíš e-mail, který tě prosí o heslo. Co uděláš?", "Heslo nesdělím a obrátím se na dospělou osobu.", "Útok, který se snaží přimět člověka zadat heslo, se nazývá: phishing."],
      password: ["Co je bezpečnější: krátké aha123 nebo dlouhá smysluplná věta?", "Dlouhá jedinečná přístupová fráze.", "Vícefaktorové ověření je ochrana účtu."],
      network: ["Co uděláš, když neznámý e-mail upozorní na neobvyklý soubor?", "Neotevřu ho a nahlásím dospělé osobě.", "Podezřelý soubor nahlásíš, nešíříš."]
    },
    4: {
      phishing: ["Vyber bezpečný postup po podezřelé zprávě.", "Nahlásit zprávu a ověřit ji přes oficiální školní kontakt.", "E-mail se spěcháním a výzvou k heslu je podezřelý."],
      password: ["Který postup lépe chrání školní účet?", "Jedinečné heslo s dalším ověřením.", "Druhý faktor potvrzuje identitu."],
      network: ["Po neznámém přihlášení se objeví pokus o soubor. Co uděláš?", "Neignorovat to, ale nahlásit správci.", "Nahlásit podezřelou událost."]
    },
    5: {
      phishing: ["Co můžeš věrohodně ověřit bez kliknutí na podezřelý odkaz?", "Odesílatele přes známý oficiální kanál.", "Podvodná komunikace se snaží získat důvěru nebo strach."],
      password: ["Proč je delší jedinečná fráze vhodnější?", "Lze ji obtížněji odhadnout a nepoužívá se na dalších účtech.", "Vícefaktorové ověření přidává další důkaz identity."],
      network: ["Záznamy ukazují neznámé zařízení a pokus o soubory. Co z nich usoudíš?", "Události jsou podezřelé a musí se ověřit.", "Samotné logy ještě nedokazují celý průnik."]
    },
    6: {
      phishing: ["Která volba nejlépe popisuje důvěryhodné ověřování?", "Kontakt přes známé telefonní nebo webové číslo mimo zprávu.", "Phishing využívá naléhavost, důvěru nebo strach."],
      password: ["Porovnej heslo, správce hesel a druhý faktor.", "Každý mechanismus má jinou úlohu a nejlépe spolu fungují.", "Vícefaktorové ověření snižuje riziko při krádeži hesla."],
      network: ["Jak odlišíš podezření od potvrzeného průniku?", "Podezření je nutné ověřit důkazy a kontextem.", "Izolace zařízení se provede podle pokynů správce."]
    },
    7: {
      phishing: ["E-mail vytvořený opravdově může být podvodný. Co ověřuješ?", "Zdroj mimo zprávu, kontext a účel požadavku.", "Podezřelý e-mail hlásíme a ověřujeme důvěryhodným kanálem."],
      password: ["Který postup nejlépe omezuje dopad průniku?", "Jedinečné heslo, správce hesel a vícefaktorové ověření.", "Nevyžádaný faktor odmítáme a nahlásíme."],
      network: ["Jak ověříš podezřelé síťové události?", "Porovnat zdroj, čas a související události podle důkazů.", "Podezření nahlásíme a nevyvozujeme příliš jistý závěr."]
    },
    8: {
      phishing: ["Navrhni postup ověřování podezřelé zprávy bez zásahu do potenciálního důkazu.", "Neotevřít odkaz, uchovat údaje, ověřit oficiálním kanálem a nahlásit.", "Falešná naléhavost není důkazem pravosti odesílatele."],
      password: ["Zhodnoť riziko opětovného použití přístupové fráze.", "Opakování zvyšuje dopad průniku na více systémů.", "Vícefaktorové ověření je nejúčinnější po jedinečném hesle."],
      network: ["Jaký je vhodný závěr z neúplných síťových záznamů?", "Události označit za podezřelé a ověřit jejich souvislost.", "Záznamy nestačí k jednoznačnému tvrzení o průniku."]
    },
    9: {
      phishing: ["Analyzuj phishing jako sociálně-technický útok.", "Posuzujeme technickou adresu, naléhavost, žádost i mimo-kanálové ověřování.", "Bez ověření nelze pravost odesílatele potvrdit."],
      password: ["Navrhni vrstvenou identitní ochranu.", "Jedinečné heslo, správa hesel, MFA, monitorování a reakční postup.", "MFA snižuje riziko, ale samo neřeší ohrozený účet."],
      network: ["Navrhni důkazově založenou reakci na síťové události.", "Chronologicky vyhodnotit záznamy, ověřit zdroje a předat výsledky správci.", "Ověřená analýza odděluje podezření od potvrzeného incidentu."]
    }
  };

  const profile = gradeExtraTemplates[selectedGrade] || gradeExtraTemplates[7];
  const missionTemplates = [
    ["phishing-detection", "GRADE-PHISH", profile.phishing],
    ["password-security", "GRADE-PASS", profile.password],
    ["network-defense", "GRADE-NET", profile.network]
  ];

  for (const [mission, prefix, template] of missionTemplates) {
    if (!template) continue;
    const [questionText, expectedText, explanationText] = template;
    adapted.push({
      id: `${prefix}-${selectedGrade}`,
      world: "digital-fortress",
      mission,
      grade: selectedGrade,
      difficulty: selectedGrade <= 4 ? 1 : selectedGrade <= 7 ? 2 : 3,
      type: "single-choice",
      title: `${mission === "phishing-detection" ? "Phishing pro ročník" : mission === "password-security" ? "Identita pro ročník" : "Síť pro ročník"} ${selectedGrade}`,
      question: questionText,
      answers: [
        { id: "A", text: expectedText },
        { id: "B", text: "Reagovat odhadem a údaje ihned veřejně sdílet." },
        { id: "C", text: "Ponechat situaci bez kontroly nebo nahlášení." }
      ],
      correctAnswers: ["A"],
      explanation: explanationText,
      hint: selectedGrade <= 5
        ? "Hledej nejbezpečnější krok, který chrání účet i žáka."
        : "Zdůvodni výběr podle důkazů, rizika a odpovědné reakce.",
      points: 100,
      timeLimit: null,
      skills: ["kritické myšlení", "kyberbezpečnost"]
    });
  }

  return adapted;
}

export function expandQuestionsForAllGrades(questions) {
  const byGrade = [];
  for (let grade = 3; grade <= 9; grade += 1) {
    byGrade.push(...adaptQuestionsForGrade(questions, grade));
  }
  return byGrade;
}
