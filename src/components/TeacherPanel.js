import { validateQuestion, validateQuestions } from "../js/questionEngine.js";

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
})[character]);

const answerText = question => (question.answers || [])
  .map(answer => `${answer.id}|${answer.text}`)
  .join("\n");

export function TeacherPanel({ questions, worlds, missions, onBack, onExport, onSave }) {
  const el = document.createElement("main");
  el.className = "screen teacher-screen";
  let draft = questions.map(question => structuredClone(question));
  let activeWorld = "";
  let activeGrade = "";
  let editingIndex = null;

  el.innerHTML = `
    <header class="screen-header">
      <div>
        <p class="eyebrow">Lokální editor, bez autentizace</p>
        <h1>Učitelský režim</h1>
      </div>
      <button class="icon-button" type="button" data-back aria-label="Zpět">×</button>
    </header>
    <div class="teacher-layout">
      <aside class="teacher-sidebar">
        <h2>Svety</h2>
        <div class="teacher-world-list">
          ${worlds.map(world => `<button type="button" data-world="${escapeHtml(world.id)}"><strong>${escapeHtml(world.name)}</strong><small>${escapeHtml(world.subject)}</small></button>`).join("")}
        </div>
      </aside>
      <section class="teacher-main">
        <div class="teacher-toolbar">
          <label>Ročník
            <select id="teacher-grade"><option value="">Vše</option>${[3,4,5,6,7,8,9].map(grade => `<option value="${grade}">${grade}</option>`).join("")}</select>
          </label>
          <button class="secondary-button" type="button" data-add>+ Nová otázka</button>
          <button class="secondary-button" type="button" data-import>Importovat JSON</button>
          <button class="secondary-button" type="button" data-export>Exportovat JSON</button>
          <button class="primary-button" type="button" data-save>Uložit změny</button>
        </div>
        <div class="validation-box" data-validation></div>
        <p class="editor-status" role="status" aria-live="polite"></p>
        <div class="question-editor" data-question-list></div>
      </section>
    </div>
    <dialog class="json-dialog" aria-label="Editor otázky">
      <form id="question-form">
        <h2 data-form-title>Nová otázka</h2>
        <label>ID otázky<input name="id" required></label>
        <div class="form-pair">
          <label>Svět<select name="world" required>${worlds.map(world => `<option value="${escapeHtml(world.id)}">${escapeHtml(world.name)}</option>`).join("")}</select></label>
          <label>Mise ID<input name="mission" list="mission-options" required><datalist id="mission-options"></datalist></label>
        </div>
        <div class="form-pair">
          <label>Ročník<select name="grade" required>${[3,4,5,6,7,8,9].map(grade => `<option value="${grade}">${grade}</option>`).join("")}</select></label>
          <label>Obtížnost<select name="difficulty" required><option value="1">1 – snadná</option><option value="2">2 – střední</option><option value="3">3 – náročná</option></select></label>
        </div>
        <label>Typ úlohy<select name="type" required>
          <option value="single-choice">Výběr odpovědi</option>
          <option value="multi-choice">Více správných odpovědí</option>
          <option value="ordering">Řazení</option>
          <option value="fill-text">Doplňování textu</option>
          <option value="matching">Přiřazování dvojic</option>
          <option value="classification">Třídění do kategorií</option>
        </select></label>
        <label>Název<input name="title" required maxlength="120"></label>
        <label>Zadání<textarea name="question" rows="3" required maxlength="1000"></textarea></label>
        <label class="answers-field">Možnosti odpovědí <small>(každá na řádek ve formátu ID|text)</small><textarea name="answers" rows="5"></textarea></label>
        <label class="right-answers-field">Pravé položky při přiřazování <small>(každá na řádek ve formátu ID|text)</small><textarea name="rightAnswers" rows="4"></textarea></label>
        <label class="categories-field">Kategorie třídění <small>(každá na řádek ve formátu ID|text)</small><textarea name="categories" rows="4"></textarea></label>
        <label>Správná odpověď / ID odpovědí <small>(odděl více správných čárkou; u doplňování zadej text)</small><input name="correctAnswers" required></label>
        <div class="form-pair">
          <label>Nápověda<input name="hint" required maxlength="300"></label>
          <label>Body<input name="points" type="number" min="1" max="1000" required></label>
        </div>
        <label>Vysvětlení<textarea name="explanation" rows="3" required maxlength="1000"></textarea></label>
        <p class="form-error" role="alert"></p>
        <div class="result-actions">
          <button class="secondary-button" type="button" data-cancel>Storno</button>
          <button class="primary-button" type="submit">Potvrdit otázku</button>
        </div>
      </form>
    </dialog>
    <dialog class="json-dialog" aria-label="Import otázek" data-import-dialog>
      <form method="dialog" id="json-form">
        <h2>Import JSON otázek</h2>
        <textarea id="json-input" rows="12" spellcheck="false"></textarea>
        <p class="import-error" role="alert"></p>
        <div class="result-actions">
          <button class="secondary-button" value="cancel">Zrušit</button>
          <button class="primary-button" id="json-submit" value="default">Nahrát do editoru</button>
        </div>
      </form>
    </dialog>
  `;

  const form = el.querySelector("#question-form");
  const editorDialog = form.closest("dialog");
  const importDialog = el.querySelector("[data-import-dialog]");
  const missionInput = form.elements.mission;
  const missionOptionsList = el.querySelector("#mission-options");
  const answerField = form.elements.answers.closest(".answers-field");
  const rightAnswersField = form.elements.rightAnswers.closest(".right-answers-field");
  const categoriesField = form.elements.categories.closest(".categories-field");
  const missionOptions = worldId => missions.filter(mission => mission.world === worldId);

  function populateMissions(worldId, selectedId) {
    const available = missionOptions(worldId);
    missionOptionsList.innerHTML = available.map(mission =>
      `<option value="${escapeHtml(mission.id)}">${escapeHtml(mission.name)}</option>`
    ).join("");
    missionInput.value = selectedId || available[0]?.id || "";
  }

  function renderList() {
    const errors = validateQuestions(draft);
    const validation = el.querySelector("[data-validation]");
    validation.className = `validation-box ${errors.length ? "invalid" : "valid"}`;
    validation.textContent = errors.length
      ? `Kontrola dat: ${errors.join("; ")}`
      : `Kontrola dat: bez chyb · ${draft.length} otázek`;
    const list = el.querySelector("[data-question-list]");
    const filtered = draft.map((question, index) => ({ question, index })).filter(({ question }) =>
      (!activeWorld || question.world === activeWorld) &&
      (!activeGrade || question.grade === Number(activeGrade))
    );
    list.innerHTML = filtered.length ? filtered.map(({ question, index }) => `
      <article class="question-row">
        <div>
          <span class="question-id">${escapeHtml(question.id)} · ${escapeHtml(question.type)}</span>
          <h3>${escapeHtml(question.title)}</h3>
          <p>${escapeHtml(question.question)}</p>
        </div>
        <div class="question-row-actions">
          <button type="button" class="secondary-button" data-edit="${index}">Upravit</button>
          <button type="button" class="secondary-button" data-preview="${index}">Náhled</button>
          <button type="button" class="secondary-button delete-question" data-delete="${index}">Smazat</button>
        </div>
      </article>
    `).join("") : "<p>Pro tento filtr tu zatím žádné otázky nejsou.</p>";

    list.querySelectorAll("[data-edit]").forEach(button => button.addEventListener("click", () => openEditor(Number(button.dataset.edit))));
    list.querySelectorAll("[data-delete]").forEach(button => button.addEventListener("click", () => {
      const index = Number(button.dataset.delete);
      if (!confirm(`Opravdu smazat otázku „${draft[index].title}“?`)) return;
      draft.splice(index, 1);
      renderList();
    }));
    list.querySelectorAll("[data-preview]").forEach(button => button.addEventListener("click", () => {
      const question = draft[Number(button.dataset.preview)];
      alert(`${question.title}\n\n${question.question}\n\nSprávně: ${question.correctAnswers.join(", ")}\n\n${question.explanation}`);
    }));
  }

  function openEditor(index = null) {
    editingIndex = index;
    const question = index === null ? {
      id: `CUSTOM-${Date.now()}`, world: activeWorld || worlds[0]?.id || "",
      mission: "", grade: 7, difficulty: 1, type: "single-choice",
      title: "", question: "", answers: [], correctAnswers: [],
      explanation: "", hint: "", points: 100, skills: ["vlastní obsah"]
    } : draft[index];
    el.querySelector("[data-form-title]").textContent = index === null ? "Nová otázka" : `Upravit ${question.id}`;
    form.elements.id.value = question.id;
    form.elements.world.value = question.world;
    populateMissions(question.world, question.mission);
    form.elements.grade.value = question.grade;
    form.elements.difficulty.value = question.difficulty;
    form.elements.type.value = question.type;
    form.elements.title.value = question.title;
    form.elements.question.value = question.question;
    form.elements.answers.value = answerText(question);
    form.elements.rightAnswers.value = (question.rightAnswers || []).map(answer => `${answer.id}|${answer.text}`).join("\n");
    form.elements.categories.value = (question.categories || []).map(category => `${category.id}|${category.text}`).join("\n");
    form.elements.correctAnswers.value = question.correctAnswers.join(", ");
    form.elements.explanation.value = question.explanation;
    form.elements.hint.value = question.hint;
    form.elements.points.value = question.points;
    el.querySelector(".form-error").textContent = "";
    answerField.hidden = question.type === "fill-text";
    rightAnswersField.hidden = question.type !== "matching";
    categoriesField.hidden = question.type !== "classification";
    editorDialog.showModal();
  }

  el.querySelector("[data-back]").addEventListener("click", onBack);
  el.querySelector("[data-add]").addEventListener("click", () => openEditor());
  el.querySelector("[data-export]").addEventListener("click", () => onExport(draft));
  el.querySelector("[data-import]").addEventListener("click", () => importDialog.showModal());
  el.querySelector("[data-save]").addEventListener("click", () => {
    const errors = validateQuestions(draft);
    if (errors.length) {
      el.querySelector(".editor-status").textContent = `Neuloženo: ${errors.join("; ")}`;
      return;
    }
    const persisted = onSave(draft);
    el.querySelector(".editor-status").textContent = persisted
      ? "Změny uloženy v tomto prohlížeči."
      : "Změny platí jen do zavření aplikace: místní úložiště není dostupné.";
  });
  el.querySelectorAll("[data-world]").forEach(button => button.addEventListener("click", () => {
    el.querySelectorAll("[data-world]").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    activeWorld = button.dataset.world;
    renderList();
  }));
  el.querySelector("#teacher-grade").addEventListener("change", event => {
    activeGrade = event.target.value;
    renderList();
  });
  form.elements.world.addEventListener("change", event => populateMissions(event.target.value));
  form.elements.type.addEventListener("change", event => {
    answerField.hidden = event.target.value === "fill-text";
    rightAnswersField.hidden = event.target.value !== "matching";
    categoriesField.hidden = event.target.value !== "classification";
  });
  el.querySelector("[data-cancel]").addEventListener("click", () => editorDialog.close());
  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    const type = String(data.get("type"));
    let parsedAnswers;
    try {
      parsedAnswers = String(data.get("answers"))
        .split("\n").map(line => line.trim()).filter(Boolean).map(line => {
          const separator = line.indexOf("|");
          if (separator <= 0 || !line.slice(separator + 1).trim()) {
            throw new Error("Každou možnost zapiš ve formátu ID|text.");
          }
          return { id: line.slice(0, separator).trim(), text: line.slice(separator + 1).trim() };
        });
    } catch (error) {
      el.querySelector(".form-error").textContent = error.message;
      return;
    }
    const correctAnswers = String(data.get("correctAnswers")).split(",").map(value => value.trim()).filter(Boolean);
    const parseIdText = value => String(value).split("\n").map(line => line.trim()).filter(Boolean).map(line => {
      const separator = line.indexOf("|");
      if (separator <= 0 || !line.slice(separator + 1).trim()) throw new Error("Pravé položky i kategorie zapiš ve formátu ID|text.");
      return { id: line.slice(0, separator).trim(), text: line.slice(separator + 1).trim() };
    });
    let rightAnswers = [];
    let categories = [];
    try {
      if (type === "matching") rightAnswers = parseIdText(data.get("rightAnswers"));
      if (type === "classification") categories = parseIdText(data.get("categories"));
    } catch (error) {
      el.querySelector(".form-error").textContent = error.message;
      return;
    }
    const question = {
      ...(editingIndex === null ? {} : draft[editingIndex]),
      id: String(data.get("id")).trim(),
      world: String(data.get("world")),
      mission: String(data.get("mission")),
      grade: Number(data.get("grade")),
      difficulty: Number(data.get("difficulty")),
      type,
      title: String(data.get("title")).trim(),
      question: String(data.get("question")).trim(),
      ...(type === "fill-text" ? { answers: undefined } : { answers: parsedAnswers }),
      ...(type === "matching" ? { rightAnswers } : {}),
      ...(type === "classification" ? { categories } : {}),
      correctAnswers,
      explanation: String(data.get("explanation")).trim(),
      hint: String(data.get("hint")).trim(),
      points: Number(data.get("points")),
      timeLimit: null,
      skills: editingIndex === null ? ["vlastní obsah"] : (draft[editingIndex].skills || ["vlastní obsah"])
    };
    const errors = validateQuestion(question);
    if (type !== "fill-text") {
      const answerIds = new Set(parsedAnswers.map(answer => answer.id));
      if (!parsedAnswers.length) errors.push("Přidej alespoň jednu možnost odpovědi.");
      if (answerIds.size !== parsedAnswers.length) errors.push("ID možností odpovědí musí být jedinečná.");
      if (!["matching","classification"].includes(type) &&
          correctAnswers.some(answer => !answerIds.has(answer))) errors.push("Každá správná odpověď musí odpovídat ID možnosti.");
      if (type === "single-choice" && correctAnswers.length !== 1) errors.push("Výběr odpovědi musí mít právě jednu správnou možnost.");
    }
    if (type === "matching") {
      if (!rightAnswers.length) errors.push("Přidej pravé položky přiřazování.");
      if (correctAnswers.some(pair => {
        const [left, right] = pair.split(":");
        return !answerIds.has(left) || !rightAnswers.some(answer => answer.id === right);
      })) errors.push("Správná přiřazení musí odkazovat na existující položky.");
    }
    if (type === "classification") {
      if (categories.length < 2) errors.push("Přidej alespoň dvě kategorie.");
      const categoryIds = new Set(categories.map(category => category.id));
      if (correctAnswers.some(pair => {
        const [item, category] = pair.split(":");
        return !answerIds.has(item) || !categoryIds.has(category);
      })) errors.push("Správné třídění musí odkazovat na položku i existující kategorii.");
    }
    const duplicate = draft.some((item, index) => index !== editingIndex && item.id === question.id);
    if (duplicate) errors.push(`ID otázky ${question.id} už existuje.`);
    if (errors.length) {
      el.querySelector(".form-error").textContent = errors.join("; ");
      return;
    }
    if (editingIndex === null) draft.push(question);
    else draft[editingIndex] = question;
    editorDialog.close();
    renderList();
  });
  el.querySelector("#json-submit").addEventListener("click", event => {
    event.preventDefault();
    try {
      const imported = JSON.parse(el.querySelector("#json-input").value);
      if (!Array.isArray(imported)) throw new Error("JSON musí obsahovat pole otázek.");
      const errors = validateQuestions(imported);
      if (errors.length) throw new Error(errors.join("; "));
      draft = imported.map(question => structuredClone(question));
      importDialog.close();
      el.querySelector(".editor-status").textContent = "Import načten do editoru. Zvol „Uložit změny“, pokud jej chceš zachovat.";
      renderList();
    } catch (error) {
      el.querySelector(".import-error").textContent = error.message;
    }
  });

  renderList();
  return el;
}
