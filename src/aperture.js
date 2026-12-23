import { PALETTE } from "./levels.js";

export class ApertureNode {
  constructor(definition, rails) {
    this.id = definition.id;
    this.railIndex = definition.rail;
    this.rail = rails[definition.rail];
    this.t = definition.t;
    this.charge = definition.charge;
    this.focus = definition.focus;
    this.angle = definition.angle;
    this.captureProgress = new Map();
    this.position = this.rail.at(this.t);
  }

  updatePosition() {
    this.position = this.rail.at(this.t);
  }

  get pigment() {
    return PALETTE[this.charge];
  }

  adjustFocus(amount) {
    this.focus = Math.max(55, Math.min(260, this.focus + amount));
  }

  shiftPigment(amount) {
    this.charge = (this.charge + amount + PALETTE.length) % PALETTE.length;
    this.captureProgress.clear();
  }

  rotate(amount) {
    this.angle = (this.angle + amount + Math.PI * 2) % (Math.PI * 2);
  }
}

