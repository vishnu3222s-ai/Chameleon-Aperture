export class Player {
  constructor() {
    this.selectedIndex = 0;
  }

  select(index, count) {
    this.selectedIndex = Math.max(0, Math.min(count - 1, index));
  }
}

