import { PALETTE } from "./levels.js";

export class HUD {
  constructor() {
    this.elements = {
      level: document.querySelector("#hud-level"),
      captured: document.querySelector("#captured-count"),
      total: document.querySelector("#total-count"),
      progress: document.querySelector("#progress-fill"),
      timer: document.querySelector("#timer-text"),
      light: document.querySelector("#light-fill"),
      selected: document.querySelector("#selected-node"),
      pigment: document.querySelector("#pigment-value"),
      focus: document.querySelector("#focus-value"),
      rail: document.querySelector("#rail-value"),
      predator: document.querySelector("#predator-value"),
      predatorReadout: document.querySelector("#predator-readout")
    };
  }

  update(game) {
    const level = game.levelDefinition;
    const captured = game.targets.filter((target) => target.captured).length;
    const selected = game.selectedNode;
    const seconds = Math.ceil(game.lighting.remaining);
    this.elements.level.textContent = `${String(game.levelIndex + 1).padStart(2, "0")} / ${level.name}`;
    this.elements.captured.textContent = captured;
    this.elements.total.textContent = level.required;
    this.elements.progress.style.width = `${(captured / level.required) * 100}%`;
    this.elements.timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    this.elements.light.style.width = `${game.lighting.intensity * 100}%`;
    this.elements.light.style.background = game.lighting.intensity < 0.24 ? "#ff725d" : "#dbf27c";
    if (selected) {
      this.elements.selected.textContent = `${selected.id} — NODE ${String(game.nodes.indexOf(selected) + 1).padStart(2, "0")}`;
      const pigment = PALETTE[selected.charge];
      this.elements.pigment.innerHTML = `<i class="pigment-dot" style="background:${pigment.color};box-shadow:0 0 8px ${pigment.glow}"></i> ${pigment.name}`;
      this.elements.focus.textContent = `${selected.focus < 115 ? "NEAR" : selected.focus > 205 ? "FAR" : "MID"} · ${Math.round(selected.focus)}`;
      const conflict = game.railBlockedTimer > 0 || game.hasConflict(selected);
      this.elements.rail.textContent = conflict ? "BLOCKED" : "CLEAR";
      this.elements.rail.style.color = conflict ? "#ff927f" : "#b7f47b";
    }
    this.elements.predator.textContent = game.predators.warning;
    this.elements.predatorReadout.classList.toggle("active", game.predators.enabled && game.predators.globalThreat > 34);
  }
}

