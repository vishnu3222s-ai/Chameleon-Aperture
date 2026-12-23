import { Game } from "./game.js";

const canvas = document.querySelector("#game-canvas");
const game = new Game(canvas);

document.querySelector("#overlay").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (button) game.handleAction(button.dataset.action, button);
});

document.querySelector("#hud").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (button) game.handleAction(button.dataset.action, button);
});

const soundToggle = document.querySelector("#sound-toggle");
soundToggle.addEventListener("click", () => {
  const enabled = game.audio.toggle();
  document.querySelector("#sound-state").textContent = enabled ? "ON" : "OFF";
  if (enabled) game.audio.play("select");
});

