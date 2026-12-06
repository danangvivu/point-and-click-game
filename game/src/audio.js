// Synthesised sounds, WebAudio only: no audio file is loaded, so the game
// plays with no network request. Every sound is a small function that builds
// its own oscillators and noise, then stops them.

let ctx = null;
let muted = false;

/** Create the context on the first user gesture; browsers block it before one. */
export function ensureAudio() {
  if (ctx !== null) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

export function resumeAudio() {
  ensureAudio();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

function tone({ freq = 440, freqEnd = null, type = 'sine', at = 0, dur = 0.15, gain = 0.12 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ at = 0, dur = 0.2, gain = 0.1, lowpass = 1200 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

/** A soft click for a hotspot. */
export function playClick() {
  tone({ freq: 660, freqEnd: 520, type: 'triangle', dur: 0.07, gain: 0.08 });
}

/** A two-note chime for picking something up. */
export function playPickup() {
  tone({ freq: 523, type: 'sine', dur: 0.12, gain: 0.1 });
  tone({ freq: 784, type: 'sine', at: 0.09, dur: 0.18, gain: 0.1 });
}

/** The scratch and flare of a struck match. */
export function playMatch() {
  noise({ dur: 0.12, gain: 0.14, lowpass: 3200 });
  tone({ freq: 220, freqEnd: 440, type: 'sawtooth', at: 0.05, dur: 0.25, gain: 0.05 });
}

/** The lamp catching: a low swell as the flame takes hold. */
export function playLampCatch() {
  noise({ dur: 0.9, gain: 0.08, lowpass: 700 });
  tone({ freq: 110, freqEnd: 220, type: 'sine', dur: 0.9, gain: 0.07 });
  tone({ freq: 165, freqEnd: 330, type: 'triangle', at: 0.3, dur: 0.7, gain: 0.05 });
}

/** The brass crank turning, three short ratchet clicks. */
export function playCrank() {
  tone({ freq: 300, type: 'square', dur: 0.05, gain: 0.05 });
  tone({ freq: 300, type: 'square', at: 0.12, dur: 0.05, gain: 0.05 });
  tone({ freq: 380, type: 'square', at: 0.24, dur: 0.08, gain: 0.06 });
}

/** The Kestrel's horn, low and long, when the light comes back. */
export function playHorn() {
  tone({ freq: 98, type: 'sine', dur: 1.6, gain: 0.14 });
  tone({ freq: 147, type: 'sine', dur: 1.6, gain: 0.09 });
  tone({ freq: 196, type: 'triangle', dur: 1.4, gain: 0.05 });
}

/** A dull knock for a thing that will not move. */
export function playThud() {
  tone({ freq: 140, freqEnd: 70, type: 'sine', dur: 0.12, gain: 0.12 });
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
