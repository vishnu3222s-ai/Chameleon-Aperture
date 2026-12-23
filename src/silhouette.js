export class Silhouette {
  constructor(definition, index) {
    Object.assign(this, definition);
    this.id = index;
    this.captured = false;
    this.time = definition.phase;
    this.x = definition.x;
    this.y = definition.y;
    this.captureBy = null;
  }

  update(dt, levelSpeed) {
    this.time += dt * this.speed * levelSpeed;
    this.x = this.baseX + Math.sin(this.time) * this.rx;
    this.y = this.baseY + Math.cos(this.time * 0.83) * this.ry;
  }

  get baseX() { return this._baseX ?? (this._baseX = this.x); }
  get baseY() { return this._baseY ?? (this._baseY = this.y); }
}

