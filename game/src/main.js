// MOONWASH — One Last Load: a one-room lunar laundromat escape game.
// You're locked in at closing time with the moon tumbling in the washer.
// Three locks: a keypad cabinet (the price board is the clue), a symbol
// dial (the towels are the clue), and the pink LAST EXIT that takes the
// crescent moon key. Mouse clicks everything; keyboard works the keypad
// (0-9), H hints, R restarts, M mutes, Tab+Enter walks the hotspots.

import { BOX, DIAL_CENTRES, HINTS, HINT_BUTTON, SLOTS, SOUND_BUTTON, STAGE } from './config.js';
import {
  freshState, installCrank, pressDial, pressKeypadDigit, takeCrank,
  findSecret, takeKey, takeTicket, tryDoor, turnCrank, useHint,
} from './state.js';
import { keypadButtons, render, WIN_BUTTON } from './render.js';
import { isMuted, play, setMuted } from './audio.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// Fastest escape persists on this device; shot scenes keep their own.
const BEST_KEY = 'moonwash-best-ms';
function loadBest() {
  try {
    const v = Number(localStorage.getItem(BEST_KEY));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch { return null; }
}
function newGame() {
  const s = freshState();
  s.bestMs = loadBest();
  return s;
}
let state = shot ? shotState(shot) : newGame();
const view = {
  t: shot ? 2.3 : 0,
  now: shot ? 85000 : performance.now(),
  hoverId: null,
  hoverLabel: '',
  mouse: { x: 0, y: 0 },
  particles: [],
  shake: 0,
  spinAngle: 0,
  crankAngle: -0.6,
  muted: false,
};
let spinStart = -1;
let focusIndex = -1;

function announce() {
  status.textContent = state.toast || '';
}

function burst(x, y, colors = ['#ffd94d', '#ff7ab8', '#37e0c8', '#ffffff'], count = 26) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 90 + Math.random() * 190;
    view.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 70,
      life: 1,
      size: 5 + Math.random() * 7,
      color: colors[i % colors.length],
      star: i % 3 === 0,
    });
  }
}

// Every clickable thing in the room, rebuilt from state so labels always
// describe what a click will do right now.
function hotspots() {
  if (state.stage === 'won') {
    return [{ id: 'again', label: 'PLAY AGAIN', ...WIN_BUTTON }];
  }
  if (state.keypadOpen) {
    return keypadButtons().map((b) => ({ id: `pad-${b.label}`, label: b.label, ...b }));
  }
  const spots = [];
  if (!state.inventory.ticket) {
    spots.push({ id: 'ticket', label: 'CLAIM TICKET — TAKE IT', x: BOX.ticket.x - 8, y: BOX.ticket.y - 14, w: BOX.ticket.w + 16, h: BOX.ticket.h + 28 });
  }
  spots.push({
    id: 'keypad',
    label: state.cabinetOpen ? 'CABINET — OPEN ✓' : 'KEYPAD — ENTER CODE',
    ...BOX.keypadFace,
  });
  if (state.cabinetOpen && !state.inventory.crank) {
    spots.push({ id: 'crank-pickup', label: 'HAND CRANK — TAKE IT', ...BOX.drawer });
  }
  spots.push({ id: 'washer', label: state.washerOpen ? 'THE MOON, DELIVERED' : 'THE MOON IN THE WASH', cx: BOX.washerWindow.cx, cy: BOX.washerWindow.cy, r: BOX.washerWindow.r });
  for (const btn of DIAL_CENTRES) {
    spots.push({
      id: `dial-${btn.symbol}`,
      label: state.dialPowered ? `PRESS ${btn.symbol.toUpperCase()}` : 'SYMBOL DIAL — NO POWER',
      cx: btn.cx, cy: btn.cy, r: btn.r + 4,
    });
  }
  spots.push({
    id: 'socket',
    label: state.crankInstalled
      ? (state.dialPowered ? 'CRANK — SPENT ✓' : 'TURN THE CRANK!')
      : (state.inventory.crank ? 'FIT THE CRANK HERE' : 'EMPTY CRANK SOCKET'),
    cx: BOX.crankSocket.cx, cy: BOX.crankSocket.cy, r: 52,
  });
  if (state.washerOpen && !state.inventory.key) {
    spots.push({ id: 'key-pickup', label: 'MOON KEY — GRAB IT!', cx: 812, cy: 272, r: 78 });
  }
  spots.push({
    id: 'door',
    label: state.inventory.key ? 'UNLOCK THE LAST EXIT!' : 'LAST EXIT — LOCKED',
    ...BOX.door,
  });
  for (const slot of SLOTS) {
    if (state.inventory[slot.item]) {
      spots.push({ id: `slot-${slot.item}`, label: slot.label, ...slot });
    }
  }
  spots.push({ id: 'secret-bottles', label: 'DETERGENT BOTTLES', x: 78, y: 130, w: 190, h: 86 });
  spots.push({ id: 'secret-clock', label: 'THE CLOSING CLOCK', cx: 1206, cy: 76, r: 46 });
  spots.push({ id: 'secret-valve', label: 'SQUEAKY VALVE', cx: 120, cy: 118, r: 34 });
  spots.push({ id: 'hint', label: 'GET A HINT (H)', ...HINT_BUTTON });
  spots.push({ id: 'sound', label: 'SOUND ON/OFF (M)', ...SOUND_BUTTON });
  return spots;
}

function hit(spot, x, y) {
  if (spot.r) return Math.hypot(x - spot.cx, y - spot.cy) <= spot.r;
  return x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h;
}
function spotAt(x, y) {
  const spots = hotspots();
  // Later spots sit on top (key pickup over washer, dial over body).
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    if (hit(spots[i], x, y)) return spots[i];
  }
  return null;
}

function react(event, x, y) {
  if (!event) return;
  play(event);
  if (event === 'unlock' || event === 'pickup') burst(x, y);
  if (event === 'win') {
    if (state.finishedMs != null && (state.bestMs == null || state.finishedMs < state.bestMs)) {
      state.bestMs = state.finishedMs;
      state.newBest = true;
      try { localStorage.setItem(BEST_KEY, String(state.finishedMs)); } catch { /* private mode */ }
    }
    burst(1088, 360, ['#ffd94d', '#ffffff', '#ff7ab8'], 60);
    burst(640, 300, ['#37e0c8', '#ffd94d', '#ffffff'], 40);
  }
  if (event === 'buzz' || event === 'denied') view.shake = 9;
  if (event === 'spin') spinStart = view.t;
  announce();
}

function activate(id, x = 640, y = 360) {
  const now = performance.now();
  if (!state.startedAt && state.stage !== 'won') state.startedAt = now;
  state.clicks += 1;
  let event = null;
  if (id === 'again') {
    state = newGame();
    focusIndex = -1;
    play('pickup');
    return;
  }
  if (id.startsWith('pad-')) {
    const label = id.slice(4);
    if (label === 'C') { state.keypadEntry = ''; event = 'beep'; }
    else if (label === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); event = 'beep'; }
    else event = pressKeypadDigit(state, label, now);
    react(event, 198, 505);
    return;
  }
  switch (id) {
    case 'ticket': event = takeTicket(state, now); break;
    case 'keypad':
      if (state.cabinetOpen) { state.toast = 'THE CABINET STANDS OPEN. 314 — WASH, RINSE, SPIN.'; state.toastUntil = now + 2600; event = 'beep'; }
      else { state.keypadOpen = true; event = 'beep'; }
      break;
    case 'crank-pickup': event = takeCrank(state, now); break;
    case 'washer':
      state.toast = state.washerOpen
        ? 'THE MOON IS CLEAN, DRY AND VERY PLEASED WITH ITSELF.'
        : 'THE MOON TUMBLES IN THE SUDS, HUMMING. IT IS HIDING SOMETHING.';
      state.toastUntil = now + 2600;
      event = 'beep';
      break;
    case 'socket':
      event = state.crankInstalled ? turnCrank(state, now) : installCrank(state, now);
      break;
    case 'key-pickup': event = takeKey(state, now); break;
    case 'door': event = tryDoor(state, now); break;
    case 'hint': event = useHint(state, now, HINTS); break;
    case 'sound':
      setMuted(!isMuted());
      view.muted = isMuted();
      event = 'beep';
      break;
    default:
      if (id.startsWith('secret-')) event = findSecret(state, id.slice(7), now);
      else if (id.startsWith('dial-')) event = pressDial(state, id.slice(5), now);
      else if (id.startsWith('slot-')) {
        const item = id.slice(5);
        state.selected = state.selected === item ? null : item;
        state.toast = item === 'ticket'
          ? '“ONE MOON — PICKUP AT CLOSING.” THAT WOULD BE NOW.'
          : item === 'crank' ? 'A STURDY HAND CRANK. WASHER-SHAPED, SOMEHOW.' : 'A CRESCENT KEY, WARM FROM THE WASH.';
        state.toastUntil = now + 2600;
        event = 'beep';
      }
  }
  react(event, x, y);
}

// ---- input plumbing: letterbox the 1280x720 stage into any window ----
let scale = 1;
let offsetX = 0;
let offsetY = 0;
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
  offsetX = (canvas.width - STAGE.width * scale) / 2;
  offsetY = (canvas.height - STAGE.height * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}
canvas.addEventListener('pointermove', (event) => {
  const p = toStage(event);
  view.mouse = p;
  const spot = spotAt(p.x, p.y);
  view.hoverId = spot ? spot.id : null;
  view.hoverLabel = spot ? spot.label : '';
  canvas.style.cursor = spot ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (event) => {
  if (shot) return;
  const p = toStage(event);
  const spot = spotAt(p.x, p.y);
  if (spot) activate(spot.id, p.x, p.y);
  else if (state.keypadOpen) state.keypadOpen = false;
});
window.addEventListener('keydown', (event) => {
  if (shot) return;
  const key = event.key;
  if (state.keypadOpen && /^[0-9]$/.test(key)) { activate(`pad-${key}`); return; }
  if (key === 'Escape') { state.keypadOpen = false; return; }
  if (key === 'Backspace' && state.keypadOpen) { activate('pad-⌫'); return; }
  if (key === 'Tab') {
    event.preventDefault();
    const spots = hotspots();
    focusIndex = (focusIndex + (event.shiftKey ? -1 : 1) + spots.length) % spots.length;
    const spot = spots[focusIndex];
    view.hoverId = spot.id;
    view.hoverLabel = spot.label;
    view.mouse = { x: spot.cx ?? spot.x + spot.w / 2, y: (spot.cy ?? spot.y) + 60 };
    return;
  }
  if ((key === 'Enter' || key === ' ') && focusIndex >= 0) {
    const spot = hotspots()[focusIndex];
    if (spot) activate(spot.id, spot.cx ?? spot.x + spot.w / 2, spot.cy ?? spot.y + spot.h / 2);
    return;
  }
  if (key === 'h' || key === 'H') activate('hint');
  else if (key === 'm' || key === 'M') activate('sound');
  else if (key === 'r' || key === 'R') { state = newGame(); focusIndex = -1; }
});

// ---- main loop ----
let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!shot) {
    view.t += dt;
    view.now = nowMs;
  }
  if (spinStart >= 0) {
    const p = Math.min(1, (view.t - spinStart) / 1.3);
    const eased = 1 - (1 - p) ** 3;
    view.crankAngle = -0.6 + eased * Math.PI * 8;
    view.spinAngle = eased * Math.PI * 4;
    if (p >= 1) { spinStart = -1; view.spinAngle = 0; }
  }
  view.shake = Math.max(0, view.shake - dt * 42);
  view.particles = view.particles.filter((p) => p.life > 0);
  for (const p of view.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt * 0.85;
  }
  ctx.fillStyle = '#17102e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.rect(0, 0, STAGE.width, STAGE.height);
  ctx.clip();
  render(ctx, state, view);
  // keyboard focus ring
  if (focusIndex >= 0 && !shot) {
    const spot = hotspots()[focusIndex];
    if (spot) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      if (spot.r) ctx.arc(spot.cx, spot.cy, spot.r + 8, 0, Math.PI * 2);
      else ctx.roundRect(spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: the playthrough script reads stage/inventory from here.
window.__moonwash = {
  get state() { return state; },
  activate,
};
