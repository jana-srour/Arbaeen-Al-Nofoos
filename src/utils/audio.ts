class SoundSynthesizer {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Gentle soft bowl / bell chime
  playBell(freq = 432, duration = 1.2) {
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.98, now + duration);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Audio playback silently guarded
    }
  }

  // Soft bead click for Dhikr / Tasbih
  playBeadClick() {
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(780, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // Audio guarded
    }
  }

  // Celebratory peaceful chord for completing a step
  playCompletionHarmonic() {
    try {
      this.init();
      if (!this.ctx) return;

      const notes = [329.63, 440.0, 523.25, 659.25]; // E4, A4, C5, E5
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playBell(freq, 2.0);
        }, idx * 120);
      });
    } catch {
      // Guarded
    }
  }
}

export const soundFx = new SoundSynthesizer();

export function triggerHaptic(type: 'light' | 'medium' | 'success' | 'alarm' = 'light') {
  if (typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator) {
    try {
      if (type === 'light') {
        navigator.vibrate(25);
      } else if (type === 'medium') {
        navigator.vibrate(60);
      } else if (type === 'success') {
        navigator.vibrate([40, 50, 40, 50]);
      } else if (type === 'alarm') {
        navigator.vibrate([100, 80, 100, 80, 150]);
      }
    } catch {
      // Ignore vibration errors if blocked by platform
    }
  }
}
