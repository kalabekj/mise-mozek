export function QuestionCard({ question, questionNumber, total, onHint, onSubmit, onBack }) {
  const el = document.createElement("main");
  el.className = "screen question-screen";
  const missionScenes = {
    "password-security": { image: "./assets/images/password-vault.svg", label: "TREZOR PŘÍSTUPŮ // 02" },
    "network-defense": { image: "./assets/images/network-defense.svg", label: "SÍŤOVÝ VELÍN // 03" },
    "phishing-detection": { image: "./assets/photos/server-room.jpg", label: "POŠTOVNÍ CENTRUM // 01" }
  };
  const worldImages = {
    words: "./assets/images/words.svg",
    numbers: "./assets/images/numbers.svg",
    continent: "./assets/images/continent.svg",
    laboratory: "./assets/images/laboratory.svg",
    time: "./assets/images/time.svg",
    "digital-fortress": "./assets/images/digital-fortress.svg"
  };
  const scene = missionScenes[question.mission] || {
    image: worldImages[question.world] || "./assets/photos/server-room.jpg",
    label: "VÝUKOVÁ SIMULACE"
  };

  const answerMarkup = () => {
    if (question.type === "single-choice") {
      return `<div class="answer-list">${question.answers.map(answer =>
        `<label class="answer-option"><input type="radio" name="answer" value="${answer.id}"><span>${answer.text}</span></label>`
      ).join("")}</div>`;
    }
    if (question.type === "multi-choice") {
      return `<div class="answer-list">${question.answers.map(answer =>
        `<label class="answer-option"><input type="checkbox" name="answer" value="${answer.id}"><span>${answer.text}</span></label>`
      ).join("")}</div>`;
    }
    if (question.type === "ordering") {
      return `<div class="answer-list ordering-list">${question.answers.map(answer =>
        `<button type="button" class="order-item" data-answer="${answer.id}" aria-pressed="false">${answer.text}</button>`
      ).join("")}</div><p class="order-status">Klikni na položky ve správném pořadí.</p>`;
    }
    if (question.type === "matching") {
      return `
        <div class="matching-exercise">
          <div class="matching-column"><p>Zadání</p>${question.answers.map(answer =>
            `<button type="button" class="matching-item matching-left" data-left="${answer.id}">${answer.text}</button>`
          ).join("")}</div>
          <div class="matching-column"><p>Přiřaď k</p>${(question.rightAnswers || []).map(answer =>
            `<button type="button" class="matching-item matching-right" data-right="${answer.id}">${answer.text}</button>`
          ).join("")}</div>
        </div>
        <p class="matching-status" aria-live="polite">Vyber nejprve položku vlevo, potom její dvojici vpravo.</p>
      `;
    }
    if (question.type === "classification") {
      return `
        <div class="classification-exercise">
          ${question.answers.map(answer =>
            `<button type="button" class="classification-item" data-classify="${answer.id}">${answer.text}<span data-assigned="${answer.id}">Nepřiřazeno</span></button>`
          ).join("")}
          <div class="classification-categories">
            ${(question.categories || []).map(category =>
              `<button type="button" class="classification-category" data-category="${category.id}">${category.text}</button>`
            ).join("")}
          </div>
        </div>
        <p class="classification-status" aria-live="polite">Vyber položku a potom kategorii.</p>
      `;
    }
    return `<label class="text-answer">Odpověď<input type="text" name="answer" autocomplete="off"></label>`;
  };

  el.innerHTML = `
    <header class="screen-header">
      <div>
        <p class="eyebrow">Úloha ${questionNumber} z ${total}</p>
        <h1>${question.title}</h1>
      </div>
      <button class="icon-button" type="button" data-back aria-label="Zpět na mise">×</button>
    </header>
    <div class="progress-track"><span style="width:${questionNumber / total * 100}%"></span></div>
    <section class="question-card">
      <div class="question-card-chrome" aria-hidden="true">
        <span class="terminal-lights"><i></i><i></i><i></i></span>
        <span>AKADEMICKÝ TERMINÁL // ${String(questionNumber).padStart(2, "0")}</span>
        <span class="terminal-status">ONLINE SIM</span>
      </div>
      <div class="question-layout">
        <figure class="question-scene">
          <img class="question-art" src="${scene.image}" alt="" />
          <figcaption class="scene-label">${scene.label}</figcaption>
          <img class="scene-nora" src="./assets/images/nora.svg" alt="" />
        </figure>
        <div class="question-content">
          <p class="question-text">${question.question}</p>
          <form id="question-form">
            ${answerMarkup()}
            <div class="question-actions">
              <button class="secondary-button" type="button" data-hint>Chci nápovědu</button>
              <button class="primary-button" type="submit">Ověřit odpověď</button>
            </div>
            <p class="hint-box" hidden></p>
            <p class="feedback" role="status"></p>
          </form>
        </div>
      </div>
    </section>
  `;

  let hintUsed = false;
  let order = [];
  let selectedLeft = null;
  const pairs = {};
  let selectedItem = null;
  const categories = {};
  el.querySelector("[data-back]").addEventListener("click", onBack);
  el.querySelector("[data-hint]").addEventListener("click", event => {
    hintUsed = true;
    const box = el.querySelector(".hint-box");
    box.textContent = question.hint;
    box.hidden = false;
    event.currentTarget.disabled = true;
    onHint();
  });

  el.querySelectorAll(".order-item").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.answer;
      if (button.getAttribute("aria-pressed") === "true") return;
      order.push(id);
      button.setAttribute("aria-pressed", "true");
      button.classList.add("selected");
      el.querySelector(".order-status").textContent = `Vybráno: ${order.length}. položky`;
    });
  });
  el.querySelectorAll(".matching-left").forEach(button => button.addEventListener("click", () => {
    el.querySelectorAll(".matching-left").forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
    selectedLeft = button.dataset.left;
    el.querySelector(".matching-status").textContent = "Vybráno vlevo. Nyní vyber správnou položku vpravo.";
  }));
  el.querySelectorAll(".matching-right").forEach(button => button.addEventListener("click", () => {
    if (!selectedLeft) {
      el.querySelector(".matching-status").textContent = "Nejprve vyber položku vlevo.";
      return;
    }
    const rightId = button.dataset.right;
    for (const [left, right] of Object.entries(pairs)) {
      if (right === rightId) delete pairs[left];
    }
    pairs[selectedLeft] = rightId;
    el.querySelectorAll(".matching-left").forEach(item => item.classList.toggle("paired", Boolean(pairs[item.dataset.left])));
    el.querySelectorAll(".matching-right").forEach(item => item.classList.toggle("paired", Object.values(pairs).includes(item.dataset.right)));
    el.querySelector(".matching-status").textContent = `Přiřazeno ${Object.keys(pairs).length} z ${question.answers.length} dvojic.`;
  }));
  el.querySelectorAll(".classification-item").forEach(button => button.addEventListener("click", () => {
    el.querySelectorAll(".classification-item").forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
    selectedItem = button.dataset.classify;
    el.querySelector(".classification-status").textContent = "Vybrána položka. Nyní vyber kategorii.";
  }));
  el.querySelectorAll(".classification-category").forEach(button => button.addEventListener("click", () => {
    if (!selectedItem) {
      el.querySelector(".classification-status").textContent = "Nejprve vyber položku.";
      return;
    }
    const categoryId = button.dataset.category;
    categories[selectedItem] = categoryId;
    const assigned = el.querySelector(`[data-assigned="${selectedItem}"]`);
    assigned.textContent = button.textContent;
    el.querySelectorAll(".classification-item").forEach(item => item.classList.toggle("paired", Boolean(categories[item.dataset.classify])));
    el.querySelector(".classification-status").textContent = `Přiřazeno ${Object.keys(categories).length} z ${question.answers.length} položek.`;
  }));

  el.querySelector("#question-form").addEventListener("submit", event => {
    event.preventDefault();
    let answer;
    if (question.type === "single-choice") {
      answer = event.currentTarget.querySelector('input[name="answer"]:checked')?.value;
    } else if (question.type === "multi-choice") {
      answer = [...event.currentTarget.querySelectorAll('input[name="answer"]:checked')].map(input => input.value);
    } else if (question.type === "ordering") {
      answer = order;
    } else if (question.type === "matching") {
      answer = Object.entries(pairs).map(([left, right]) => `${left}:${right}`).sort();
    } else if (question.type === "classification") {
      answer = Object.entries(categories).sort();
    } else {
      answer = event.currentTarget.querySelector('[name="answer"]').value.trim();
    }
    onSubmit(answer, hintUsed);
  });

  el.showFeedback = (message, correct) => {
    const feedback = el.querySelector(".feedback");
    feedback.textContent = message;
    feedback.className = `feedback ${correct ? "correct" : "wrong"}`;
  };
  el.disableSubmit = (disabled) => {
    el.querySelector('[type="submit"]').disabled = disabled;
  };
  el.addContinue = (label, callback) => {
    const action = document.createElement("button");
    action.type = "button";
    action.className = "primary-button continue-button";
    action.textContent = label;
    action.addEventListener("click", callback);
    el.querySelector(".question-actions").append(action);
  };
  el.resetAnswer = () => {
    el.querySelectorAll('input[name="answer"]').forEach(input => {
      if (input.type === "checkbox" || input.type === "radio") input.checked = false;
      else input.value = "";
    });
  };
  return el;
}
