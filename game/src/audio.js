// Synthesized sound for the lighthouse night: wind, gull, ratchet, horn.
// Every effect is built from oscillators and filtered noise, so the game
// ships no audio files and stays fully offline.

function makeNoiseBuffer(ctx, seconds) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function tone(ctx, freq, dur, type, gainVal, slideTo) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(gainVal || 0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur + 0.05);
}

function noiseBurst(ctx, dur, filterFreq, gainVal) {
  const src = ctx.createBufferSource();
  src.buffer = makeNoiseBuffer(ctx, dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal || 0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  src.stop(ctx.currentTime + dur + 0.05);
}

export function createSoundBank() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  return {
    setMuted(value) { muted = !!value; },
    isMuted() { return muted; },
    click() { const c = ensure(); if (c) tone(c, 660, 0.07, 'triangle', 0.08); },
    step() { const c = ensure(); if (c) noiseBurst(c, 0.06, 500, 0.05); },
    ratchet() {
      const c = ensure(); if (!c) return;
      for (let i = 0; i < 6; i++) {
        setTimeout(() => tone(c, 180 + i * 30, 0.05, 'square', 0.06), i * 70);
      }
    },
    gullCry() { const c = ensure(); if (c) tone(c, 1400, 0.35, 'sawtooth', 0.05, 700); },
    pour() { const c = ensure(); if (c) noiseBurst(c, 0.7, 900, 0.12); },
    chime() { const c = ensure(); if (c) { tone(c, 880, 0.25, 'sine', 0.1); tone(c, 1320, 0.35, 'sine', 0.08); } },
    horn() { const c = ensure(); if (c) tone(c, 196, 1.1, 'triangle', 0.16, 185); },
    wind() { const c = ensure(); if (c) noiseBurst(c, 1.6, 400, 0.06); },
    lampHum() { const c = ensure(); if (c) tone(c, 120, 0.8, 'sine', 0.05); },
  };
}
