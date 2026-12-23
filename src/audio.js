export class AudioManager {
  constructor() {
    this.enabled = true;
    this.context = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  tone(frequency, duration, type = "sine", volume = 0.035) {
    if (!this.enabled) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context ||= new AudioContext();
    if (this.context.state === "suspended") this.context.resume();
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    gain.gain.setValueAtTime(volume, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }

  play(name) {
    const sounds = {
      select: [460, 0.07, "sine", 0.018],
      shift: [330, 0.13, "triangle", 0.025],
      move: [180, 0.05, "sine", 0.012],
      capture: [740, 0.35, "sine", 0.055],
      error: [105, 0.19, "sawtooth", 0.025],
      win: [880, 0.65, "triangle", 0.045],
      danger: [135, 0.4, "sawtooth", 0.035]
    };
    const [frequency, duration, type, volume] = sounds[name] || sounds.select;
    this.tone(frequency, duration, type, volume);
    if (name === "capture") setTimeout(() => this.tone(frequency * 1.5, duration * 0.72, "sine", volume * 0.65), 90);
  }
}

