export class ParticleSystem {
  constructor() {
    this.items = [];
  }

  burst(x, y, color, count = 18) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 25 + Math.random() * 105;
      this.items.push({
        x, y, color, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 0.5 + Math.random() * 0.75, maxLife: 1.25, size: 1 + Math.random() * 3
      });
    }
  }

  update(dt) {
    for (const particle of this.items) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 15 * dt;
      particle.life -= dt;
    }
    this.items = this.items.filter((particle) => particle.life > 0);
  }
}

