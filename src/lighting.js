export class Lighting {
  constructor(seconds) {
    this.duration = seconds;
    this.remaining = seconds;
    this.intensity = 1;
  }

  update(dt) {
    this.remaining = Math.max(0, this.remaining - dt);
    this.intensity = this.remaining / this.duration;
  }

  get urgency() {
    return 1 - this.intensity;
  }
}

