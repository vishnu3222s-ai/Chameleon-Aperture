import { LEVELS, PALETTE } from "./levels.js";
import { Rail } from "./rail.js";
import { ApertureNode } from "./aperture.js";
import { Silhouette } from "./silhouette.js";
import { Lighting } from "./lighting.js";
import { railConflict, moveNode, placeNode } from "./collision.js";
import { PredatorManager } from "./predators.js";
import { ParticleSystem } from "./particles.js";
import { AudioManager } from "./audio.js";
import { Player } from "./player.js";
import { HUD } from "./hud.js";
import { PlayerControls } from "./controls.js";
import { Renderer } from "./renderer.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.hud = new HUD();
    this.audio = new AudioManager();
    this.player = new Player();
    this.controls = new PlayerControls(this, canvas);
    this.particles = new ParticleSystem();
    this.levelIndex = 0;
    this.state = "menu";
    this.elapsed = 0;
    this.lastTime = 0;
    this.railBlockedTimer = 0;
    this.frame = this.frame.bind(this);
    this.setState("menu");
    requestAnimationFrame(this.frame);
  }

  get levelDefinition() { return LEVELS[this.levelIndex]; }
  get selectedNode() { return this.nodes?.[this.player.selectedIndex] || null; }

  startLevel(index) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = this.levelDefinition;
    this.rails = level.rails.map((definition, railIndex) => new Rail(definition, railIndex));
    this.nodes = level.nodes.map((definition) => new ApertureNode(definition, this.rails));
    this.targets = level.targets.map((definition, indexInLevel) => new Silhouette(definition, indexInLevel));
    this.lighting = new Lighting(level.seconds);
    this.predators = new PredatorManager(level.eyes, level.predators);
    this.particles = new ParticleSystem();
    this.elapsed = 0;
    this.railBlockedTimer = 0;
    this.controls.keys.clear();
    this.controls.moveSoundCooldown = 0;
    this.player.select(0, this.nodes.length);
    this.setState("playing");
    this.updateHud();
  }

  setState(state) {
    this.state = state;
    const overlay = document.querySelector("#overlay");
    const hud = document.querySelector("#hud");
    const screens = document.querySelectorAll(".screen");
    const shouldShowOverlay = ["menu", "levels", "tutorial", "pause", "won", "lost"].includes(state);
    overlay.classList.toggle("visible", shouldShowOverlay);
    hud.classList.toggle("visible", state === "playing");
    const activeScreen = state === "won" || state === "lost" ? "result" : state;
    screens.forEach((screen) => screen.classList.toggle("active", screen.dataset.screen === activeScreen));
    if (state === "won") this.showResult(true);
    if (state === "lost") this.showResult(false);
    this.updateHud();
  }

  showResult(won) {
    const title = document.querySelector("#result-title");
    const eyebrow = document.querySelector("#result-eyebrow");
    const copy = document.querySelector("#result-copy");
    const primary = document.querySelector("#result-primary");
    const completeGame = won && this.levelIndex === LEVELS.length - 1;
    eyebrow.textContent = won ? "EXPEDITION COMPLETE" : "THE CANOPY FELL QUIET";
    title.innerHTML = won ? "A perfect<br><em>moment.</em>" : "The light<br><em>has faded.</em>";
    copy.textContent = won
      ? completeGame ? "Both field studies complete. The jungle gave up its secrets." : "A sharp silhouette, held in perfect color. The next canopy awaits."
      : this.predators.globalThreat >= 100 ? "Camouflage eyes overwhelmed the aperture network. Reposition, refocus, and keep moving." : "Not every silhouette made it into the light. Try a new pigment or a sharper focus.";
    primary.textContent = won && !completeGame ? "NEXT EXPEDITION ↗" : won ? "PLAY AGAIN ↗" : "RETRY EXPEDITION ↗";
    primary.dataset.action = won && !completeGame ? "next" : "restart";
  }

  moveSelected(distance) {
    const moved = moveNode(this.selectedNode, distance, this.nodes);
    if (!moved) {
      this.railBlockedTimer = 0.8;
      this.audio.play("error");
    }
    this.updateHud();
    return moved;
  }

  shiftPigment(direction) {
    const node = this.selectedNode;
    const nextCharge = (node.charge + direction + PALETTE.length) % PALETTE.length;
    const blocked = this.nodes.some((other) =>
      other !== node &&
      other.railIndex === node.railIndex &&
      other.charge === nextCharge &&
      Math.abs(other.t - node.t) * node.rail.length < 48
    );
    if (blocked) {
      this.railBlockedTimer = 0.8;
      this.audio.play("error");
      return false;
    }
    node.shiftPigment(direction);
    this.audio.play("shift");
    this.updateHud();
    return true;
  }

  placeSelected(t) {
    const placed = placeNode(this.selectedNode, t, this.nodes);
    if (!placed) {
      this.railBlockedTimer = 0.8;
      this.audio.play("error");
    } else this.audio.play("move");
    this.updateHud();
  }

  selectNode(node) {
    this.player.select(this.nodes.indexOf(node), this.nodes.length);
    this.audio.play("select");
    this.updateHud();
  }

  hasConflict(node) {
    return railConflict(node, node.t, this.nodes);
  }

  captureCheck(dt) {
    for (const node of this.nodes) {
      for (const target of this.targets) {
        if (target.captured) continue;
        const dx = target.x - node.position.x;
        const dy = target.y - node.position.y;
        const distance = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const difference = Math.atan2(Math.sin(angle - node.angle), Math.cos(angle - node.angle));
        const sharp = Math.abs(distance - node.focus) < 43;
        const aligned = distance >= 58 && distance <= 280 && Math.abs(difference) < 0.22;
        const matched = node.charge === target.color;
        if (sharp && aligned && matched) {
          const progress = (node.captureProgress.get(target.id) || 0) + dt;
          node.captureProgress.set(target.id, progress);
          if (progress >= 0.8) {
            target.captured = true;
            target.captureBy = node.id;
            this.particles.burst(target.x, target.y, node.pigment.color, 24);
            this.audio.play("capture");
            if (this.targets.every((item) => item.captured)) {
              this.audio.play("win");
              this.setState("won");
              return;
            }
          }
        } else {
          node.captureProgress.delete(target.id);
        }
      }
    }
  }

  update(dt) {
    if (this.state !== "playing") {
      this.particles.update(dt);
      return;
    }
    this.elapsed += dt;
    this.railBlockedTimer = Math.max(0, this.railBlockedTimer - dt);
    this.controls.update(dt);
    this.lighting.update(dt);
    this.targets.forEach((target) => target.update(dt, this.levelIndex ? 1.35 : 0.8));
    this.predators.update(dt, this.elapsed, this.nodes);
    this.particles.update(dt);
    this.captureCheck(dt);
    if (this.state === "playing" && this.predators.globalThreat >= 100) {
      this.audio.play("danger");
      this.setState("lost");
    } else if (this.state === "playing" && this.lighting.remaining <= 0) {
      this.audio.play("danger");
      this.setState("lost");
    }
    this.updateHud();
  }

  updateHud() {
    if (this.levelDefinition && this.nodes) this.hud.update(this);
  }

  goToMenu() {
    this.setState("menu");
  }

  restart() {
    if (this.nodes) this.startLevel(this.levelIndex);
    else this.setState("menu");
  }

  handleAction(action, button) {
    switch (action) {
      case "menu": this.goToMenu(); break;
      case "levels": this.setState("levels"); break;
      case "tutorial": this.setState("tutorial"); break;
      case "start": this.startLevel(Number(button.dataset.level)); break;
      case "pause": if (this.state === "playing") this.setState("pause"); break;
      case "resume": if (this.state === "pause") this.setState("playing"); break;
      case "restart": this.restart(); break;
      case "next": this.startLevel(Math.min(this.levelIndex + 1, LEVELS.length - 1)); break;
    }
  }

  frame(timestamp) {
    const dt = this.lastTime ? Math.min((timestamp - this.lastTime) / 1000, 0.05) : 0;
    this.lastTime = timestamp;
    this.update(dt);
    this.renderer.render(this, dt);
    requestAnimationFrame(this.frame);
  }
}

