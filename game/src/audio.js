// Tiny WebAudio synth: no audio files, every sound is an oscillator shaped here.
// The context starts on the first gesture, so a silent page load stays silent.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, seconds, type, gainValue, when = 0) {
    const ctx = ensure();
    if (!ctx || muted) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(gainValue, ctx.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + seconds);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + seconds);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      tone(420, 0.12, 'sine', 0.08);
      tone(640, 0.1, 'sine', 0.05, 0.05);
    },
    pickup() {
      tone(880, 0.09, 'triangle', 0.07);
      tone(1320, 0.12, 'triangle', 0.06, 0.07);
    },
    nearMiss() {
      tone(1200, 0.07, 'sine', 0.06);
      tone(1600, 0.09, 'sine', 0.05, 0.05);
    },
    hit() {
      tone(160, 0.25, 'sawtooth', 0.12);
      tone(90, 0.3, 'square', 0.08, 0.05);
    },
    caught() {
      tone(220, 0.3, 'sawtooth', 0.1);
      tone(165, 0.35, 'sawtooth', 0.1, 0.25);
      tone(110, 0.5, 'sawtooth', 0.1, 0.55);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((freq, index) => tone(freq, 0.22, 'triangle', 0.08, index * 0.12));
    },
  };
}
