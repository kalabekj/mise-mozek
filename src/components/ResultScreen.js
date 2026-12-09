export function ResultScreen({ score, best, completed, unlockedName, earnedKeys = [], onReplay, onMap }) {
  const el = document.createElement("main");
  el.className = "screen result-screen";
  el.innerHTML = `
    <section class="result-card">
      <div class="result-console-bar"><span>MISE MOZEK // DEBRIEF</span><span class="terminal-status">SIMULACE UKONČENA</span></div>
      <img class="result-nora" src="./assets/images/nora.svg" alt="" />
      <div class="reward" aria-hidden="true">★</div>
      <p class="eyebrow">${completed ? "Mise dokončena" : "Výsledek mise"}</p>
      <h1>${score} bodů</h1>
      <p>Nejlepší výsledek: <strong>${best}</strong></p>
      ${completed && unlockedName ? `<p class="unlock-message">Odemčená další mise: <strong>${unlockedName}</strong></p>` : ""}
      ${earnedKeys.length ? `<p class="earned-keys">Získané klíče: ${earnedKeys.map(key => `<strong>${key}</strong>`).join(" · ")}</p>` : ""}
      <div class="result-actions">
        <button class="secondary-button" type="button" data-replay>Hrát znovu</button>
        <button class="primary-button" type="button" data-map>Zpět na mise</button>
      </div>
    </section>
  `;
  el.querySelector("[data-replay]").addEventListener("click", onReplay);
  el.querySelector("[data-map]").addEventListener("click", onMap);
  return el;
}
