import { PENTATONIC_FREQUENCIES } from './types';

// Declare WebKit AudioContext without inline cast
interface WindowWithWebKitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

/** Idle time after the last note's decay before the audio hardware is released. */
const AUDIO_SUSPEND_DELAY_MS = 4000;

class CalmMiniAudio {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private suspendTimer: number | undefined = undefined;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlockHandler = () => {
        this.unlock();
      };
      window.addEventListener('pointerdown', unlockHandler, { capture: true, passive: true });
      window.addEventListener('touchstart', unlockHandler, { capture: true, passive: true });
      window.addEventListener('touchend', unlockHandler, { capture: true, passive: true });
      window.addEventListener('click', unlockHandler, { capture: true, passive: true });
      window.addEventListener('keydown', unlockHandler, { capture: true, passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.unlock();
        } else {
          this.scheduleSuspend(0);
        }
      });
    }
  }

  /** Release the audio hardware after the given delay (resets any pending timer). */
  private scheduleSuspend(delayMs: number): void {
    if (!this.ctx) return;
    clearTimeout(this.suspendTimer);
    this.suspendTimer = window.setTimeout(() => {
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    }, delayMs);
  }

  /** Parent-facing mute control (icon toggle in the game corner) */
  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public unlock(): void {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume();
        }
        // Force CoreAudio / WebKit hardware output activation with a 1-sample buffer
        const buffer = this.ctx.createBuffer(1, 1, 22050);
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this.ctx.destination);
        source.start(0);
      }
    } catch {
      // Ignore
    }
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

      const play = () => {
        const ctx = this.ctx;
        if (!ctx || this.isMuted) return;

        const now = Math.max(ctx.currentTime + 0.01, 0.02);
        const safeIndex = Math.abs(tileIndex);
        const freq = PENTATONIC_FREQUENCIES[safeIndex % PENTATONIC_FREQUENCIES.length] || 261.63;

        // Primary warm wooden fundamental (sine wave)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now);

        gain1.gain.setValueAtTime(0.0001, now);
        gain1.gain.linearRampToValueAtTime(0.55, now + 0.02);
        gain1.gain.exponentialRampToValueAtTime(0.06, now + 0.65);
        gain1.gain.linearRampToValueAtTime(0.0001, now + 0.80);

        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.80);

        // Overtone for wooden bar strike (triangle wave at 2x harmonic)
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2.01, now);

        gain2.gain.setValueAtTime(0.0001, now);
        gain2.gain.linearRampToValueAtTime(0.18, now + 0.015);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.40);
        gain2.gain.linearRampToValueAtTime(0.0001, now + 0.50);

        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now);
        osc2.stop(now + 0.50);
      };

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      play();
      this.scheduleSuspend(AUDIO_SUSPEND_DELAY_MS);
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

      const play = () => {
        const ctx = this.ctx;
        if (!ctx || this.isMuted) return;

        const now = ctx.currentTime + 0.01;
        // 3 gentle crunch / munch micro-chimes
        for (let i = 0; i < 3; i++) {
          const timeOffset = now + i * 0.28;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          const baseFreq = 523.25 * (1 + i * 0.2); // C5 upwards
          osc.frequency.setValueAtTime(baseFreq, timeOffset);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, timeOffset + 0.15);

          gain.gain.setValueAtTime(0.0001, timeOffset);
          gain.gain.linearRampToValueAtTime(0.12, timeOffset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, timeOffset + 0.22);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(timeOffset);
          osc.stop(timeOffset + 0.25);
        }
      };

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      play();
      this.scheduleSuspend(AUDIO_SUSPEND_DELAY_MS);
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

      const play = () => {
        const ctx = this.ctx;
        if (!ctx || this.isMuted) return;

        const now = ctx.currentTime + 0.01;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.1);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);
      };

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      play();
      this.scheduleSuspend(AUDIO_SUSPEND_DELAY_MS);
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

      const play = () => {
        if (!this.ctx || this.isMuted) return;

        const ctx = this.ctx;
        const now = ctx.currentTime + 0.01;
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

        notes.forEach((freq, i) => {
          const t = now + i * 0.14;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);

          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(t);
          osc.stop(t + 1.15);
        });
      };

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      play();
      this.scheduleSuspend(AUDIO_SUSPEND_DELAY_MS);
    } catch {
      // Ignore
    }
  }

  /**
   * Play a gentle, organic water drop sound when touching the pond water surface.
   */
  public playWaterDrop() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const play = () => {
        const ctx = this.ctx;
        if (!ctx || this.isMuted) return;

        const now = ctx.currentTime + 0.01;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        // Gentle upward droplet swoop
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(540, now + 0.08);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.06, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.3);
      };

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      play();
      this.scheduleSuspend(AUDIO_SUSPEND_DELAY_MS);
    } catch {
      // Ignore
    }
  }

  /**
   * Play a delicate, fluttery chime when interacting with the pond dragonfly.
   */
  public playDragonflyChime() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const play = () => {
        const ctx = this.ctx;
        if (!ctx || this.isMuted) return;

        const now = ctx.currentTime + 0.01;
        const notes = [659.25, 880.0]; // E5, A5
        notes.forEach((freq, idx) => {
          const t = now + idx * 0.09;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);

          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.07, t + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(t);
          osc.stop(t + 0.5);
        });
      };

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      play();
      this.scheduleSuspend(AUDIO_SUSPEND_DELAY_MS);
    } catch {
      // Ignore
    }
  }

  /**
   * Play a cheerful, warm two-tone peek-a-boo chime when tapping the snail directly.
   */
  public playSnailPeek() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const play = () => {
        const ctx = this.ctx;
        if (!ctx || this.isMuted) return;

        const now = ctx.currentTime + 0.01;
        const notes = [329.63, 440.0]; // E4, A4
        notes.forEach((freq, idx) => {
          const t = now + idx * 0.12;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);

          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(t);
          osc.stop(t + 0.55);
        });
      };

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      play();
      this.scheduleSuspend(AUDIO_SUSPEND_DELAY_MS);
    } catch {
      // Ignore
    }
  }
}

export const calmAudio = new CalmMiniAudio();
