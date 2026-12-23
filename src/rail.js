export class Rail {
  constructor(definition, index) {
    this.id = definition.id;
    this.index = index;
    this.points = definition.points.map(([x, y]) => ({ x, y }));
    this.segments = [];
    this.length = 0;
    for (let i = 0; i < this.points.length - 1; i += 1) {
      const a = this.points[i];
      const b = this.points[i + 1];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      this.segments.push({ a, b, length, start: this.length });
      this.length += length;
    }
  }

  at(t) {
    const distance = Math.max(0, Math.min(1, t)) * this.length;
    const segment = this.segments.find((part) => distance <= part.start + part.length) || this.segments[this.segments.length - 1];
    const ratio = segment.length ? Math.max(0, Math.min(1, (distance - segment.start) / segment.length)) : 0;
    return {
      x: segment.a.x + (segment.b.x - segment.a.x) * ratio,
      y: segment.a.y + (segment.b.y - segment.a.y) * ratio
    };
  }

  nearest(x, y) {
    let best = { t: 0, distance: Infinity };
    for (const segment of this.segments) {
      const dx = segment.b.x - segment.a.x;
      const dy = segment.b.y - segment.a.y;
      const lengthSquared = dx * dx + dy * dy;
      const ratio = lengthSquared ? Math.max(0, Math.min(1, ((x - segment.a.x) * dx + (y - segment.a.y) * dy) / lengthSquared)) : 0;
      const px = segment.a.x + dx * ratio;
      const py = segment.a.y + dy * ratio;
      const distance = Math.hypot(x - px, y - py);
      if (distance < best.distance) {
        best = { t: (segment.start + segment.length * ratio) / this.length, distance };
      }
    }
    return best;
  }
}

