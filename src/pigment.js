import { PALETTE } from "./levels.js";

export class PigmentManager {
  constructor() {
    this.palette = PALETTE;
    this.phase = 0;
  }

  update(dt) {
    this.phase += dt;
  }

  color(index) {
    return this.palette[index % this.palette.length];
  }
}

