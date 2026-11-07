import { PENTATONIC_FREQUENCIES } from './types';

// Declare WebKit AudioContext without inline cast
interface WindowWithWebKitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

class CalmMiniAudio {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  /** Parent-facing mute control (icon toggle in the game corner) */
  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const win = window as WindowWithWebKitAudio;
      const AudioCtx = window.AudioContext || win.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Play a gentle marimba/kalimba-like wooden chime using sine/triangle oscillators
   * with soft attack and natural exponential decay.
   */
  public playStepNote(tileIndex: number) {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const freq = PENTATONIC_FREQUENCIES[tileIndex % PENTATONIC_FREQUENCIES.length];

      // Primary tone (warm fundamental - sine wave)
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      // Soft attack: 15ms ramp up
      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.exponentialRampToValueAtTime(0.28, now + 0.015);
      // Natural wood decay: decay down smoothly over 750ms
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.75);

      // Overtone for wooden bar chime (subtle 2nd harmonic with triangle wave)
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2.01, now); // slight wooden inharmonicity

      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.exponentialRampToValueAtTime(0.08, now + 0.008);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);

      osc2.start(now);
      osc2.stop(now + 0.35);
    } catch {
      // Audio playback fails silently without interrupting gameplay
    }
  }

  /**
   * Play a very soft, joyful munch sound for eating leaves / reaching the finish
   */
  public playMunchSound() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      // 3 gentle crunch / munch micro-chimes
      for (let i = 0; i < 3; i++) {
        const timeOffset = now + i * 0.28;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        const baseFreq = 523.25 * (1 + i * 0.2); // C5 upwards
        osc.frequency.setValueAtTime(baseFreq, timeOffset);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, timeOffset + 0.15);

        gain.gain.setValueAtTime(0.0001, timeOffset);
        gain.gain.exponentialRampToValueAtTime(0.12, timeOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, timeOffset + 0.22);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(timeOffset);
        osc.stop(timeOffset + 0.25);
      }
    } catch {
      // Ignore
    }
  }

  /**
   * Play an ultra-subtle rustle when wiggling (e.g. invalid tap or backward touch)
   */
  public playSoftWiggle() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.1);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.04, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // Ignore
    }
  }

  /**
   * Soft ascending pentatonic arpeggio (C5, E5, G5, C6) as a gentle
   * level-completion reward layered after the munch chimes.
   */
  public playLevelCompleteChime() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const ctx = this.ctx;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

      notes.forEach((freq, i) => {
        const t = now + i * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.1, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 1.15);
      });
    } catch {
      // Ignore
    }
  }
}

export const calmAudio = new CalmMiniAudio();
