export function MissionScreen({ missions, onBack, onPlay, activeMissionId, activeMissionName, onResume }) {
  const el = document.createElement("section");
  el.className = "screen mission-screen";
  const missionArt = {
    "password-security": "./assets/images/password-vault.svg",
    "network-defense": "./assets/images/network-defense.svg",
    "data-recovery": "./assets/images/data-recovery.svg",
    "incident-response": "./assets/images/incident-response.svg",
    "final-challenge": "./assets/images/final-challenge.svg"
  };
  el.innerHTML = `
    <header class="screen-header">
      <div>
        <p class="eyebrow">Digitální pevnost</p>
        <h1>Volba mise</h1>
      </div>
      <button class="icon-button" type="button" data-action="back" aria-label="Zpět na mapu">←</button>
    </header>
    ${activeMissionId ? `
      <button class="resume-mission" type="button" data-resume>
        <span class="resume-icon">▶</span>
          <span><strong>Pokračovat v rozehrané misi</strong><small>${activeMissionName || "Digitální pevnost"}</small></span>
      </button>
    ` : ""}
    <div class="mission-list">
      ${missions.map(mission => `
        <article class="mission-card ${mission.status}">
          <img class="mission-art" src="${missionArt[mission.id] || "./assets/photos/server-room.jpg"}" alt="" />
          <div>
            <h2>${mission.name}</h2>
            <p>${mission.description}</p>
          </div>
          <button type="button" data-mission="${mission.id}" ${mission.status === "locked" ? "disabled" : ""}>
            ${mission.status === "locked" ? "Zamčeno" : "Vstoupit"}
          </button>
        </article>
      `).join("")}
    </div>
  `;
  el.querySelector('[data-action="back"]').addEventListener("click", onBack);
  el.querySelector("[data-resume]")?.addEventListener("click", onResume);
  el.querySelectorAll("[data-mission]:not([disabled])").forEach(button => {
    button.addEventListener("click", () => onPlay(button.dataset.mission));
  });
  return el;
}
