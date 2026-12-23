export class PredatorManager {
  constructor(definitions, enabled) {
    this.enabled = enabled;
    this.eyes = definitions.map((eye, index) => ({
      ...eye,
      index,
      threat: 0,
      x: eye.x,
      y: eye.y,
      attack: 0
    }));
    this.globalThreat = 0;
    this.active = false;
  }

  update(dt, elapsed, nodes) {
    if (!this.enabled) return;
    this.active = elapsed > 9;
    if (!this.active) return;
    for (const eye of this.eyes) {
      let nearest = Infinity;
      let target = null;
      for (const node of nodes) {
        const distance = Math.hypot(node.position.x - eye.x, node.position.y - eye.y);
        if (distance < nearest) {
          nearest = distance;
          target = node;
        }
      }
      if (target) {
        const pressure = nearest < 165 ? 1.45 : nearest < 260 ? 0.55 : 0.12;
        eye.threat = Math.min(1, eye.threat + dt * (0.055 + pressure * 0.065));
        const dx = target.position.x - eye.x;
        const dy = target.position.y - eye.y;
        const reach = 20 + eye.threat * 13;
        if (nearest > reach) {
          eye.x += (dx / nearest) * dt * (5 + eye.threat * 10);
          eye.y += (dy / nearest) * dt * (5 + eye.threat * 10);
        }
        eye.attack = nearest < 105 ? Math.min(1, eye.attack + dt * 0.35) : Math.max(0, eye.attack - dt * 0.25);
        if (eye.attack >= 1) {
          eye.attack = 0;
          eye.threat = Math.max(0, eye.threat - 0.2);
          this.globalThreat = Math.min(100, this.globalThreat + 17);
        }
      }
    }
    this.globalThreat = Math.min(100, this.globalThreat + dt * (0.08 + elapsed * 0.0012));
  }

  get warning() {
    if (!this.enabled) return "DORMANT";
    if (!this.active) return "STIRRING";
    if (this.globalThreat > 67) return "OVERRUN IMMINENT";
    if (this.globalThreat > 34) return "EYES CLOSING IN";
    return "EYES IN THE CANOPY";
  }
}

