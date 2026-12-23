export class PlayerControls {
  constructor(game, canvas) {
    this.game = game;
    this.canvas = canvas;
    this.keys = new Set();
    this.moveSoundCooldown = 0;
    window.addEventListener("keydown", (event) => this.onKeyDown(event));
    window.addEventListener("keyup", (event) => this.keys.delete(event.key.toLowerCase()));
    canvas.addEventListener("pointerdown", (event) => this.onPointerDown(event));
  }

  onKeyDown(event) {
    const key = event.key.toLowerCase();
    if ([" ", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(key)) event.preventDefault();
    if (this.keys.has(key) && key !== " ") return;
    this.keys.add(key);
    if (key === " " && this.game.state === "playing") this.game.setState("pause");
    else if (key === " " && this.game.state === "pause") this.game.setState("playing");
    else if (key === "escape") this.game.goToMenu();
    else if (key === "r") this.game.restart();
    else if (this.game.state === "playing") this.handleAction(key);
  }

  handleAction(key) {
    const node = this.game.selectedNode;
    if (!node) return;
    if (key === "q" || key === "e") {
      this.game.shiftPigment(key === "q" ? -1 : 1);
    }
    if (key === "w" || key === "arrowup") node.adjustFocus(-9);
    if (key === "s" || key === "arrowdown") node.adjustFocus(9);
    if (key === "z") node.rotate(-0.2);
    if (key === "c") node.rotate(0.2);
  }

  update(dt) {
    if (this.game.state !== "playing") return;
    this.moveSoundCooldown = Math.max(0, this.moveSoundCooldown - dt);
    const node = this.game.selectedNode;
    if (!node) return;
    const direction = Number(this.keys.has("d") || this.keys.has("arrowright")) - Number(this.keys.has("a") || this.keys.has("arrowleft"));
    if (direction) {
      const moved = this.game.moveSelected(direction * dt * (this.game.levelIndex ? 210 : 165));
      if (moved && this.moveSoundCooldown <= 0) {
        this.game.audio.play("move");
        this.moveSoundCooldown = 0.16;
      }
    }
    const rotate = Number(this.keys.has("c")) - Number(this.keys.has("z"));
    if (rotate) node.rotate(rotate * dt * 1.7);
    const focus = Number(this.keys.has("s") || this.keys.has("arrowdown")) - Number(this.keys.has("w") || this.keys.has("arrowup"));
    if (focus) node.adjustFocus(focus * dt * 75);
  }

  onPointerDown(event) {
    if (this.game.state !== "playing") return;
    const bounds = this.canvas.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 1200;
    const y = ((event.clientY - bounds.top) / bounds.height) * 700;
    const clickedNode = this.game.nodes.find((node) => Math.hypot(node.position.x - x, node.position.y - y) < 33);
    if (clickedNode) {
      this.game.selectNode(clickedNode);
      return;
    }
    let closest = null;
    for (const rail of this.game.rails) {
      const point = rail.nearest(x, y);
      if (!closest || point.distance < closest.distance) closest = { rail, ...point };
    }
    if (closest && closest.distance < 30) {
      const node = this.game.selectedNode;
      if (node.railIndex === closest.rail.index) this.game.placeSelected(closest.t);
      else {
        const nearestNode = this.game.nodes
          .filter((candidate) => candidate.railIndex === closest.rail.index)
          .sort((a, b) => Math.abs(a.t - closest.t) - Math.abs(b.t - closest.t))[0];
        if (nearestNode) this.game.selectNode(nearestNode);
      }
    }
  }
}

