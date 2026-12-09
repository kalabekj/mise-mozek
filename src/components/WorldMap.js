export function WorldMap({ worlds, onSelect }) {
  const el = document.createElement("section");
  el.className = "screen world-screen";
  el.innerHTML = `
    <header class="screen-header">
      <div>
        <p class="eyebrow">Mapa světa</p>
        <h1>Ztracený svět vědomostí</h1>
      </div>
      <button class="icon-button" type="button" data-action="back" aria-label="Zpět">←</button>
    </header>
    <div class="world-grid">
      ${worlds.map(world => `
        <button class="world-card ${world.status}" type="button" data-world="${world.id}"
          ${world.status === "locked" ? "aria-disabled=\"true\"" : ""}>
          ${world.photo ? `<img class="world-photo" src="${world.photo}" alt="" />` : ""}
          <img class="world-art" src="${world.image || "./assets/images/" + world.id + ".svg"}" alt="" />
          <span class="world-icon" aria-hidden="true">${world.icon}</span>
          <span class="world-name">${world.name}</span>
          <span class="world-subject">${world.subject}</span>
          ${world.status === "locked" ? '<span class="lock-label">Připravuje se</span>' : '<span class="status-label">Dostupný svět</span>'}
        </button>
      `).join("")}
    </div>
  `;
  el.querySelectorAll("[data-world]").forEach(button => {
    button.addEventListener("click", () => {
      if (button.classList.contains("locked")) return;
      onSelect(button.dataset.world);
    });
  });
  el.querySelector('[data-action="back"]').addEventListener("click", () => onSelect("setup"));
  return el;
}
