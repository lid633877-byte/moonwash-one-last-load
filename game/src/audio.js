// Procedural WebAudio for MOONWASH: no assets, everything synthesized.
// A soft laundromat hum under the room, chunky mechanical clicks for the
// locks, and a warm three-note chime when the last exit opens.

let ctx = null;
let muted = false;
let humNodes = null;

export function setMuted(value) {
  muted = value;
  if (humNodes) humNodes.gain.gain.value = muted ? 0 : 0.035;
}
export function isMuted() {
  return muted;
}

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  // Washer hum: two detuned low sines through a slow tremolo.
  const gain = ctx.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  const tremolo = ctx.createOscillator();
  tremolo.frequency.value = 0.6;
  const tremoloGain = ctx.createGain();
  tremoloGain.gain.value = 0.012;
  tremolo.connect(tremoloGain).connect(gain.gain);
  for (const freq of [58, 87]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(gain);
    osc.start();
  }
  tremolo.start();
  gain.connect(ctx.destination);
  humNodes = { gain };
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.15, vol = 0.16, delay = 0, slide = 0 } = {}) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.2, vol = 0.12, delay = 0, freq = 800 } = {}) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

const SOUNDS = {
  beep: () => tone(880, { type: 'square', dur: 0.07, vol: 0.05 }),
  buzz: () => tone(140, { type: 'sawtooth', dur: 0.28, vol: 0.1, slide: -40 }),
  denied: () => { tone(220, { type: 'square', dur: 0.09, vol: 0.06 }); tone(185, { type: 'square', dur: 0.12, vol: 0.06, delay: 0.1 }); },
  clunk: () => { noise({ dur: 0.12, vol: 0.2, freq: 300 }); tone(90, { dur: 0.18, vol: 0.2, slide: -30 }); },
  pickup: () => { tone(660, { dur: 0.1, vol: 0.12 }); tone(990, { dur: 0.16, vol: 0.12, delay: 0.08 }); },
  chime: () => tone(1046, { dur: 0.25, vol: 0.12 }),
  unlock: () => {
    noise({ dur: 0.1, vol: 0.18, freq: 500 });
    [523, 659, 784].forEach((f, i) => tone(f, { dur: 0.22, vol: 0.13, delay: 0.06 + i * 0.09 }));
  },
  spin: () => {
    noise({ dur: 1.1, vol: 0.1, freq: 600 });
    tone(120, { type: 'triangle', dur: 1.1, vol: 0.12, slide: 160 });
    [392, 523, 659, 784].forEach((f, i) => tone(f, { dur: 0.2, vol: 0.1, delay: 0.55 + i * 0.13 }));
  },
  win: () => {
    noise({ dur: 0.5, vol: 0.08, freq: 400 });
    [523, 659, 784, 1046].forEach((f, i) => tone(f, { dur: 0.5, vol: 0.14, delay: i * 0.16 }));
    tone(1318, { dur: 0.9, vol: 0.1, delay: 0.7 });
  },
};

export function play(name) {
  if (SOUNDS[name]) SOUNDS[name]();
}
