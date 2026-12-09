import { playSound } from "./audio.js";

export function createParticles(container, count = 18) {
  const layer = document.createElement("div");
  layer.className = "particle-burst";
  container.append(layer);
  for (let index = 0; index < count; index += 1) {
    const particle = document.createElement("i");
    const angle = (360 / count) * index + Math.random() * 18;
    const distance = 55 + Math.random() * 95;
    particle.style.setProperty("--particle-angle", `${angle}deg`);
    particle.style.setProperty("--particle-distance", `${distance}px`);
    particle.style.setProperty("--particle-delay", `${Math.random() * 90}ms`);
    layer.append(particle);
  }
  window.setTimeout(() => layer.remove(), 1100);
}

export function initInterfaceEffects(getSoundEnabled = () => true) {
  document.addEventListener("pointerdown", event => {
    const target = event.target.closest("button, .answer-option");
    if (!target || target.disabled) return;
    target.classList.remove("tap-effect");
    void target.offsetWidth;
    target.classList.add("tap-effect");
    playSound("tap", getSoundEnabled());
  });

  document.addEventListener("animationend", event => {
    if (event.animationName === "tap-pop") event.target.classList.remove("tap-effect");
  });
}
