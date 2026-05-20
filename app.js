// Synthesized pigeon-call audio. No real recordings are used — every sound is
// built from oscillators and noise routed through filters in the Web Audio API.
// The goal is the rhythm and pitch contour, not photoreal mimicry.

const SOUND_RECIPES = {
  advertising: {
    // long-oo, longer-roo, three quick clicks, long-oooo
    schedule: [
      { type: 'coo', start: 0.00, dur: 0.55, f0: 360, f1: 330 },
      { type: 'rest', dur: 0.15 },
      { type: 'coo', start: 0.70, dur: 0.95, f0: 380, f1: 320, vib: true },
      { type: 'rest', dur: 0.20 },
      { type: 'click', start: 1.85 },
      { type: 'click', start: 1.97 },
      { type: 'click', start: 2.09 },
      { type: 'coo', start: 2.30, dur: 1.10, f0: 360, f1: 300, vib: true },
    ],
    totalDur: 3.6,
  },
  nest: {
    schedule: [
      { type: 'coo', start: 0.00, dur: 0.45, f0: 340, f1: 320, gain: 0.6 },
      { type: 'coo', start: 0.55, dur: 0.55, f0: 360, f1: 320, gain: 0.5 },
      { type: 'coo', start: 1.20, dur: 0.65, f0: 340, f1: 300, gain: 0.4 },
    ],
    totalDur: 2.1,
  },
  bow: {
    schedule: [
      { type: 'coo', start: 0.00, dur: 0.45, f0: 420, f1: 360, swell: true, gain: 1.0 },
      { type: 'coo', start: 0.55, dur: 0.30, f0: 340, f1: 300, gain: 0.6 },
      { type: 'coo', start: 0.95, dur: 0.40, f0: 320, f1: 280, gain: 0.6 },
      { type: 'coo', start: 1.65, dur: 0.50, f0: 420, f1: 360, swell: true, gain: 1.0 },
      { type: 'coo', start: 2.25, dur: 0.30, f0: 340, f1: 300, gain: 0.6 },
      { type: 'coo', start: 2.65, dur: 0.40, f0: 320, f1: 280, gain: 0.6 },
    ],
    totalDur: 3.2,
  },
  greeting: {
    schedule: [
      { type: 'coo', start: 0.00, dur: 0.50, f0: 360, f1: 340 },
      { type: 'coo', start: 0.70, dur: 0.50, f0: 360, f1: 340 },
      { type: 'coo', start: 1.40, dur: 0.50, f0: 360, f1: 340 },
    ],
    totalDur: 2.0,
  },
  alarm: {
    schedule: [
      { type: 'grunt', start: 0.00, dur: 0.18, f0: 280, f1: 200 },
    ],
    totalDur: 0.4,
  },
  hiss: {
    schedule: [
      { type: 'hiss', start: 0.00, dur: 1.30 },
      { type: 'thump', start: 1.10 },
    ],
    totalDur: 1.6,
  },
  begging: {
    schedule: [
      { type: 'squeak', start: 0.00, dur: 0.18, f0: 1400 },
      { type: 'squeak', start: 0.22, dur: 0.18, f0: 1450 },
      { type: 'squeak', start: 0.44, dur: 0.18, f0: 1400 },
      { type: 'squeak', start: 0.66, dur: 0.18, f0: 1500 },
      { type: 'squeak', start: 0.88, dur: 0.18, f0: 1400 },
    ],
    totalDur: 1.3,
  },
  content: {
    schedule: [
      { type: 'murmur', start: 0.00, dur: 1.8, f0: 220 },
    ],
    totalDur: 2.0,
  },
  wingclap: {
    schedule: [
      { type: 'clap', start: 0.00 },
      { type: 'clap', start: 0.07 },
    ],
    totalDur: 0.4,
  },
  'bill-snap': {
    schedule: [
      { type: 'snap', start: 0.00 },
    ],
    totalDur: 0.2,
  },
};

let audioCtx = null;
function ensureCtx() {
  if (!audioCtx) {
    const C = window.AudioContext || window.webkitAudioContext;
    audioCtx = new C();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// Master "voice" of a pigeon coo: a low triangle + sine pair shaped by a
// bandpass filter, with envelope and optional vibrato/swell.
function scheduleCoo(ctx, when, dur, f0, f1, opts = {}) {
  const gainAmt = opts.gain ?? 1.0;

  const osc1 = ctx.createOscillator(); // body
  osc1.type = 'triangle';
  const osc2 = ctx.createOscillator(); // upper harmonic warmth
  osc2.type = 'sine';

  // Pitch contour: rise a little then settle from f0 to f1
  const peakTime = when + dur * 0.20;
  osc1.frequency.setValueAtTime(f0 * 0.95, when);
  osc1.frequency.linearRampToValueAtTime(f0, peakTime);
  osc1.frequency.exponentialRampToValueAtTime(Math.max(60, f1), when + dur);
  osc2.frequency.setValueAtTime(f0 * 1.99, when);
  osc2.frequency.linearRampToValueAtTime(f0 * 2.02, peakTime);
  osc2.frequency.exponentialRampToValueAtTime(Math.max(60, f1) * 2.0, when + dur);

  // Vibrato for longer coos
  if (opts.vib) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 7;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 5;
    lfo.connect(lfoGain).connect(osc1.frequency);
    lfo.start(when);
    lfo.stop(when + dur + 0.05);
  }

  const mix = ctx.createGain();
  mix.gain.value = 0;
  // Coo envelope: slow attack, soft decay
  const attack = opts.swell ? dur * 0.25 : 0.06;
  const peak = gainAmt * 0.35;
  mix.gain.setValueAtTime(0, when);
  mix.gain.linearRampToValueAtTime(peak, when + attack);
  mix.gain.linearRampToValueAtTime(peak * 0.9, when + dur * 0.7);
  mix.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  // Body resonance: bandpass around the fundamental for that muffled coo
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(f0 * 2.0, when);
  bp.frequency.linearRampToValueAtTime(f0 * 1.7, when + dur);
  bp.Q.value = 4;

  // Gentle low-pass on top
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1400;
  lp.Q.value = 0.7;

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.value = 0.25;

  osc1.connect(mix);
  osc2.connect(osc2Gain).connect(mix);
  mix.connect(bp).connect(lp).connect(ctx.destination);

  osc1.start(when);
  osc2.start(when);
  osc1.stop(when + dur + 0.05);
  osc2.stop(when + dur + 0.05);
}

function scheduleClick(ctx, when) {
  // The "cuk" — a brief noise burst, low-mid focused.
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 600;
  bp.Q.value = 2;
  const g = ctx.createGain();
  g.gain.value = 0.5;
  src.connect(bp).connect(g).connect(ctx.destination);
  src.start(when);
}

function scheduleGrunt(ctx, when, dur, f0, f1) {
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(f0, when);
  osc.frequency.exponentialRampToValueAtTime(Math.max(60, f1), when + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(0.45, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1200;
  osc.connect(g).connect(lp).connect(ctx.destination);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

function scheduleHiss(ctx, when, dur) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 2500;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 4500;
  bp.Q.value = 1.2;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(0.25, when + 0.10);
  g.gain.setValueAtTime(0.25, when + dur - 0.10);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  src.connect(hp).connect(bp).connect(g).connect(ctx.destination);
  src.start(when);
}

function scheduleThump(ctx, when) {
  // Wing-thump on the ledge: a low filtered noise burst.
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 180;
  lp.Q.value = 2;
  const g = ctx.createGain();
  g.gain.value = 0.9;
  src.connect(lp).connect(g).connect(ctx.destination);
  src.start(when);
}

function scheduleSqueak(ctx, when, dur, f0) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f0, when);
  osc.frequency.exponentialRampToValueAtTime(f0 * 0.85, when + dur);
  const osc2 = ctx.createOscillator();
  osc2.type = 'square';
  osc2.frequency.value = f0 * 0.5;
  const osc2g = ctx.createGain();
  osc2g.gain.value = 0.05;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(0.18, when + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = f0;
  bp.Q.value = 8;
  osc.connect(g);
  osc2.connect(osc2g).connect(g);
  g.connect(bp).connect(ctx.destination);
  osc.start(when); osc.stop(when + dur + 0.05);
  osc2.start(when); osc2.stop(when + dur + 0.05);
}

function scheduleMurmur(ctx, when, dur, f0) {
  // Quiet pulsing hum.
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = f0;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 18;
  const lfoG = ctx.createGain();
  lfoG.gain.value = 8;
  lfo.connect(lfoG).connect(osc.frequency);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(0.07, when + 0.4);
  g.gain.linearRampToValueAtTime(0.07, when + dur - 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 500;

  osc.connect(g).connect(lp).connect(ctx.destination);
  osc.start(when); osc.stop(when + dur + 0.1);
  lfo.start(when); lfo.stop(when + dur + 0.1);
}

function scheduleClap(ctx, when) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1800;
  bp.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.value = 0.9;
  src.connect(bp).connect(g).connect(ctx.destination);
  src.start(when);
}

function scheduleSnap(ctx, when) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 3500;
  bp.Q.value = 3;
  const g = ctx.createGain();
  g.gain.value = 0.7;
  src.connect(bp).connect(g).connect(ctx.destination);
  src.start(when);
}

function playRecipe(name, button) {
  const recipe = SOUND_RECIPES[name];
  if (!recipe) return;
  const ctx = ensureCtx();
  const t0 = ctx.currentTime + 0.05;

  for (const ev of recipe.schedule) {
    switch (ev.type) {
      case 'coo':
        scheduleCoo(ctx, t0 + ev.start, ev.dur, ev.f0, ev.f1, { vib: ev.vib, swell: ev.swell, gain: ev.gain });
        break;
      case 'click': scheduleClick(ctx, t0 + ev.start); break;
      case 'grunt': scheduleGrunt(ctx, t0 + ev.start, ev.dur, ev.f0, ev.f1); break;
      case 'hiss':  scheduleHiss(ctx, t0 + ev.start, ev.dur); break;
      case 'thump': scheduleThump(ctx, t0 + ev.start); break;
      case 'squeak': scheduleSqueak(ctx, t0 + ev.start, ev.dur, ev.f0); break;
      case 'murmur': scheduleMurmur(ctx, t0 + ev.start, ev.dur, ev.f0); break;
      case 'clap': scheduleClap(ctx, t0 + ev.start); break;
      case 'snap': scheduleSnap(ctx, t0 + ev.start); break;
    }
  }

  button.classList.add('playing');
  const label = button.textContent;
  button.textContent = '♪ Cooing…';
  setTimeout(() => {
    button.classList.remove('playing');
    button.textContent = label;
  }, recipe.totalDur * 1000);
}

document.querySelectorAll('.card.sound').forEach(card => {
  const name = card.dataset.sound;
  const btn = card.querySelector('button.play');
  if (!btn) return;
  btn.addEventListener('click', () => playRecipe(name, btn));
});
