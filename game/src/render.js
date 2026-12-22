// All of MOONWASH's art, drawn in code: one lunar laundromat in a single
// frame — price-board cabinet with keypad on the left, the giant moon
// tumbling in its washer in the centre, the pink LAST EXIT door on the
// right, symbol towels on the line above, inventory along the bottom.
// Big shapes, thick outlines, huge type: it has to read at thumbnail size.

import { BOX, DIAL_CENTRES, HINT_BUTTON, OBJECTIVES, PRICES, SLOTS, SOUND_BUTTON } from './config.js';

const INK = '#160b2e';
const GOLD = '#ffd94d';
const CREAM = '#fff3c4';
const TEAL = '#17b6a6';
const PINK = '#ff4f9a';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function box(ctx, x, y, w, h, r, fill, stroke = INK, line = 5) {
  rr(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function circle(ctx, cx, cy, r, fill, stroke = INK, line = 5) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function text(ctx, str, x, y, size, color = '#ffffff', align = 'center', weight = 900) {
  ctx.font = `${weight} ${size}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
function outlinedText(ctx, str, x, y, size, color, align = 'center') {
  ctx.font = `900 ${size}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(4, size / 7);
  ctx.strokeStyle = INK;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// ---- symbols (towels + dial buttons share these) ----
export function drawSymbol(ctx, symbol, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? size : size * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'wave') {
    ctx.lineWidth = size * 0.34;
    ctx.lineCap = 'round';
    for (const dy of [-size * 0.42, size * 0.42]) {
      ctx.beginPath();
      ctx.moveTo(-size, dy);
      ctx.bezierCurveTo(-size * 0.4, dy - size * 0.75, size * 0.4, dy + size * 0.75, size, dy);
      ctx.stroke();
    }
  } else if (symbol === 'sun') {
    ctx.lineWidth = size * 0.26;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.62, Math.sin(a) * size * 0.62);
      ctx.lineTo(Math.cos(a) * size * 1.05, Math.sin(a) * size * 1.05);
      ctx.stroke();
    }
    circle(ctx, 0, 0, size * 0.5, color, null);
  } else if (symbol === 'crescent') {
    ctx.beginPath();
    ctx.arc(0, 0, size, Math.PI * 0.32, Math.PI * 1.68);
    ctx.arc(size * 0.45, 0, size * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ---- item icons (inventory + room pickups) ----
export function drawTicket(ctx, cx, cy, scale = 1, angle = -0.12) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  box(ctx, -46, -24, 92, 48, 6, '#fff8e1');
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -24); ctx.lineTo(-14, 24); ctx.stroke();
  ctx.setLineDash([]);
  drawSymbol(ctx, 'crescent', -30, 0, 13, '#e8a13a');
  text(ctx, 'ONE', 16, -9, 15, '#7a4a12');
  text(ctx, 'MOON', 16, 10, 15, '#7a4a12');
  ctx.restore();
}
export function drawCrank(ctx, cx, cy, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(34, 0); ctx.lineTo(34, -30);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, 0); ctx.lineTo(34, -30); ctx.stroke();
  circle(ctx, 34, -38, 12, PINK);
  circle(ctx, 0, 0, 13, '#e8a13a');
  ctx.restore();
}
export function drawMoonKey(ctx, cx, cy, scale = 1, angle = -0.5) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(58, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(42, 20); ctx.moveTo(58, 0); ctx.lineTo(58, 26); ctx.stroke();
  drawSymbol(ctx, 'crescent', -30, 0, 27, GOLD);
  ctx.restore();
}

// ---- the moon ----
function drawMoon(ctx, cx, cy, r, t, awake, spinAngle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spinAngle);
  const glow = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.55);
  glow.addColorStop(0, 'rgba(255,230,150,0.55)');
  glow.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2); ctx.fill();
  circle(ctx, 0, 0, r, CREAM, INK, 6);
  // craters
  for (const [x, y, cr] of [[-0.55, -0.45, 0.16], [0.62, -0.55, 0.12], [-0.68, 0.35, 0.11], [0.55, 0.55, 0.15]]) {
    circle(ctx, x * r, y * r, cr * r, '#f2d98c', null);
  }
  // cheeks
  circle(ctx, -r * 0.48, r * 0.18, r * 0.14, 'rgba(255,122,184,0.75)', null);
  circle(ctx, r * 0.48, r * 0.18, r * 0.14, 'rgba(255,122,184,0.75)', null);
  // eyes: asleep curves until the crank wakes it, then big and bright
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(4, r * 0.055);
  ctx.lineCap = 'round';
  const blink = awake && (t % 3.4) > 3.25;
  for (const sx of [-1, 1]) {
    if (!awake || blink) {
      ctx.beginPath();
      ctx.arc(sx * r * 0.34, -r * 0.12, r * 0.15, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else {
      circle(ctx, sx * r * 0.34, -r * 0.14, r * 0.13, INK, null);
      circle(ctx, sx * r * 0.34 + r * 0.045, -r * 0.19, r * 0.045, '#ffffff', null);
    }
  }
  // mouth: sleepy small o, awake grin, free = open cheer
  if (!awake) {
    circle(ctx, 0, r * 0.28, r * 0.07, INK, null);
  } else {
    ctx.beginPath();
    ctx.arc(0, r * 0.16, r * 0.26, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- room pieces ----
function drawRoom(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 624);
  wall.addColorStop(0, '#2c1660');
  wall.addColorStop(0.75, '#3d1e7a');
  wall.addColorStop(1, '#2a1454');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 624);
  // wallpaper stars
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 173) % 1280;
    const y = (i * 97) % 500;
    const tw = 0.35 + 0.3 * Math.sin(t * 2 + i * 1.7);
    ctx.fillStyle = `rgba(255,240,190,${tw})`;
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // floor: big checker tiles
  ctx.fillStyle = '#14224a';
  ctx.fillRect(0, 550, 1280, 74);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = '#1d3a6e';
        ctx.fillRect(col * 80, 550 + row * 37, 80, 37);
      }
    }
  }
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 546, 1280, 5);
  // turquoise pipes along the top-left into the washer
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 118); ctx.lineTo(420, 118); ctx.lineTo(420, 208);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-10, 110); ctx.lineTo(420, 110); ctx.stroke();
  // valve wheel
  ctx.save();
  ctx.translate(120, 118);
  ctx.rotate(t * 0.15);
  circle(ctx, 0, 0, 26, null, PINK, 8);
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3;
    ctx.strokeStyle = PINK;
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.stroke();
  }
  ctx.restore();
  // clock: closing time looms
  circle(ctx, 1206, 76, 42, '#fff8e1');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1206, 76); ctx.lineTo(1206, 48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1206, 76); ctx.lineTo(1226, 86); ctx.stroke();
  text(ctx, 'CLOSING!', 1154, 76, 18, GOLD, 'right');
}

function drawSign(ctx, state, t) {
  const flicker = Math.sin(t * 23) > 0.96 ? 0.55 : 1;
  box(ctx, 356, 12, 568, 76, 18, '#1b0f3d', PINK, 5);
  ctx.save();
  ctx.globalAlpha = flicker;
  ctx.shadowColor = PINK;
  ctx.shadowBlur = 22;
  text(ctx, 'MOONWASH', 656, 52, 56, '#ffe9f4');
  ctx.restore();
  drawSymbol(ctx, 'crescent', 402, 50, 24, GOLD);
  // objective pill
  const objective = OBJECTIVES[state.stage] || OBJECTIVES.start;
  box(ctx, 340, 96, 600, 40, 20, 'rgba(10,6,28,0.88)', GOLD, 3);
  text(ctx, objective, 640, 117, 25, GOLD);
}

const TOWELS = [
  { symbol: 'star', color: '#ff7ab8' },
  { symbol: 'wave', color: '#37b6e0' },
  { symbol: 'sun', color: '#ffb03a' },
  { symbol: 'crescent', color: '#8a6cff' },
];
function drawTowels(ctx, t) {
  ctx.strokeStyle = '#e8ddff';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(392, 148); ctx.lineTo(896, 148); ctx.stroke();
  // reading-direction arrow
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(896, 138); ctx.lineTo(926, 148); ctx.lineTo(896, 158);
  ctx.closePath(); ctx.fill();
  TOWELS.forEach((towel, i) => {
    const x = 408 + i * 122;
    const sway = Math.sin(t * 1.4 + i * 1.3) * 0.03;
    ctx.save();
    ctx.translate(x + 52, 148);
    ctx.rotate(sway);
    box(ctx, -52, 0, 104, 88, 8, towel.color);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-52, 62, 104, 10);
    drawSymbol(ctx, towel.symbol, 0, 40, 27, '#ffffff');
    // pegs
    box(ctx, -40, -8, 12, 18, 3, GOLD, INK, 3);
    box(ctx, 28, -8, 12, 18, 3, GOLD, INK, 3);
    ctx.restore();
  });
}

function drawCabinet(ctx, state, t, hoverId) {
  const b = BOX.cabinet;
  // detergent bottles on top
  const bottles = [['#ff7ab8', 84], ['#37e0c8', 150], ['#ffd94d', 216]];
  for (const [color, x] of bottles) {
    box(ctx, x, 152, 46, 58, 9, color);
    box(ctx, x + 13, 136, 20, 18, 4, '#ffffff', INK, 4);
    drawSymbol(ctx, 'crescent', x + 23, 180, 12, 'rgba(255,255,255,0.9)');
  }
  box(ctx, b.x, b.y, b.w, b.h, 18, '#0e7c86');
  box(ctx, b.x, b.y, b.w, 34, 18, '#0a5a63', null);
  // price board — the clue in plain sight
  const p = BOX.priceBoard;
  box(ctx, p.x, p.y, p.w, p.h, 12, '#160b2e', GOLD, 4);
  PRICES.forEach((row, i) => {
    const y = p.y + 26 + i * 40;
    text(ctx, row.label, p.x + 22, y, 32, row.color, 'left');
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 3;
    ctx.setLineDash([2, 7]);
    ctx.beginPath(); ctx.moveTo(p.x + 168, y + 8); ctx.lineTo(p.x + 206, y + 8); ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, `$${row.price}`, p.x + p.w - 20, y, 38, '#ffffff', 'right');
  });
  // keypad face
  const k = BOX.keypadFace;
  const glow = hoverId === 'keypad' && !state.cabinetOpen;
  box(ctx, k.x, k.y, k.w, k.h, 12, '#123a4d', glow ? GOLD : INK, glow ? 6 : 5);
  const display = state.cabinetOpen ? '314 ✓' : (state.keypadEntry.padEnd(3, '·') || '···');
  box(ctx, k.x + 16, k.y + 12, 128, 46, 8, state.cabinetOpen ? '#1d5c2e' : '#0a1c28', null);
  text(ctx, display, k.x + 80, k.y + 36, 34, state.cabinetOpen ? '#7dff9a' : TEAL);
  text(ctx, state.cabinetOpen ? 'OPEN!' : 'KEYPAD', k.x + 80, k.y + 78, 20, '#bfe9ff');
  // mini digit grid
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      circle(ctx, k.x + 178 + c * 38, k.y + 24 + r * 30, 12, '#1d5a73', INK, 3);
    }
  }
  // drawer
  const d = BOX.drawer;
  if (state.cabinetOpen) {
    box(ctx, d.x, d.y, d.w, d.h, 10, '#08333a');
    box(ctx, d.x - 6, d.y + 34, d.w + 12, 40, 10, '#12a3b4');
    if (!state.inventory.crank) {
      const bob = Math.sin(t * 3.2) * 4;
      ctx.save();
      ctx.shadowColor = GOLD;
      ctx.shadowBlur = 24 + Math.sin(t * 5) * 8;
      drawCrank(ctx, d.x + d.w / 2 - 18, d.y + 26 + bob, 1.15, -0.2);
      ctx.restore();
      text(ctx, 'TAKE IT!', d.x + d.w / 2 + 78, d.y + 22, 22, GOLD);
    } else {
      text(ctx, 'EMPTY ✓', d.x + d.w / 2, d.y + 30, 22, '#7dff9a');
    }
  } else {
    box(ctx, d.x, d.y, d.w, d.h, 10, '#0a5a63');
    box(ctx, d.x + d.w / 2 - 52, d.y + 22, 104, 16, 8, GOLD);
    text(ctx, 'LOCKED', d.x + d.w / 2, d.y + 50, 17, '#bfe9ff');
  }
}

function drawWasher(ctx, state, t, view) {
  const b = BOX.washer;
  const w = BOX.washerWindow;
  box(ctx, b.x, b.y, b.w, b.h, 26, '#e8f4f8');
  box(ctx, b.x, b.y, b.w, 40, 26, TEAL, null);
  // feet
  box(ctx, b.x + 26, b.y + b.h - 6, 44, 18, 5, INK, null);
  box(ctx, b.x + b.w - 70, b.y + b.h - 6, 44, 18, 5, INK, null);

  // window: soapy water, bubbles, the moon
  ctx.save();
  ctx.beginPath(); ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2); ctx.clip();
  const water = ctx.createLinearGradient(0, w.cy - w.r, 0, w.cy + w.r);
  water.addColorStop(0, '#1c4d8f');
  water.addColorStop(1, '#123a6e');
  ctx.fillStyle = water;
  ctx.fillRect(w.cx - w.r, w.cy - w.r, w.r * 2, w.r * 2);
  for (let i = 0; i < 26; i += 1) {
    const bx = w.cx - w.r + ((i * 53) % (w.r * 2));
    const speed = state.dialPowered ? 46 : 14;
    const by = w.cy + w.r - ((t * speed + i * 37) % (w.r * 2));
    circle(ctx, bx, by, 4 + (i % 4) * 2.4, 'rgba(200,240,255,0.5)', 'rgba(255,255,255,0.65)', 1.5);
  }
  const moonLift = state.washerOpen ? -34 : Math.sin(t * 1.1) * 5;
  const spin = view.spinAngle || 0;
  drawMoon(ctx, w.cx, w.cy + moonLift, 92, t, state.dialPowered, spin);
  // suds along the bottom
  for (let i = 0; i < 9; i += 1) {
    circle(ctx, w.cx - w.r + 22 + i * 29, w.cy + w.r - 16 + Math.sin(t * 2 + i) * 3, 20, 'rgba(255,255,255,0.92)', null);
  }
  ctx.restore();
  // porthole ring (swings open when solved)
  if (state.washerOpen) {
    ctx.save();
    ctx.translate(w.cx - w.r - 6, w.cy);
    ctx.rotate(-0.18);
    ctx.scale(0.42, 1);
    circle(ctx, 0, 0, w.r + 12, null, '#9fb6c4', 16);
    circle(ctx, 0, 0, w.r + 12, null, INK, 3);
    ctx.restore();
    // (moon key drawn in render(), in front of the towels)
  } else {
    circle(ctx, w.cx, w.cy, w.r + 10, null, '#9fb6c4', 18);
    circle(ctx, w.cx, w.cy, w.r + 19, null, INK, 4);
    circle(ctx, w.cx, w.cy, w.r + 1, null, INK, 4);
    // glass shine
    ctx.save();
    ctx.beginPath(); ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.beginPath();
    ctx.ellipse(w.cx - 52, w.cy - 62, 74, 30, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // symbol dial + progress pips
  for (let i = 0; i < 4; i += 1) {
    const lit = state.washerOpen || i < state.dialProgress;
    circle(ctx, 592 + i * 32, 472, 10, lit ? '#7dff9a' : '#33506b', INK, 3);
  }
  for (const btn of DIAL_CENTRES) {
    const hover = view.hoverId === `dial-${btn.symbol}`;
    const face = state.dialPowered ? (hover ? '#ffe9a8' : '#fff3c4') : '#5a6b7d';
    if (state.dialPowered) {
      ctx.save();
      ctx.shadowColor = GOLD;
      ctx.shadowBlur = hover ? 26 : 12;
      circle(ctx, btn.cx, btn.cy, btn.r, face);
      ctx.restore();
    } else {
      circle(ctx, btn.cx, btn.cy, btn.r, face);
    }
    drawSymbol(ctx, btn.symbol, btn.cx, btn.cy, 17, state.dialPowered ? '#8a4a12' : '#33404f');
  }

  // crank socket on the right flank
  const s = BOX.crankSocket;
  circle(ctx, s.cx, s.cy, 30, '#0e7c86');
  if (state.crankInstalled) {
    const angle = view.crankAngle ?? -0.6;
    drawCrank(ctx, s.cx, s.cy, 1.25, angle);
    if (!state.dialPowered) outlinedText(ctx, 'TURN IT!', s.cx, s.cy - 66, 24, GOLD);
  } else {
    circle(ctx, s.cx, s.cy, 15, INK, null);
    drawSymbol(ctx, 'crescent', s.cx, s.cy + 52, 0.001, 'transparent');
    text(ctx, 'CRANK?', s.cx, s.cy + 56, 17, '#bfe9ff');
  }
}

function drawDoor(ctx, state, t) {
  const d = BOX.door;
  // frame + starfield beyond
  box(ctx, d.x - 14, d.y - 14, d.w + 28, d.h + 14, 16, '#5a2a6e');
  if (state.doorOpen) {
    const sky = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    sky.addColorStop(0, '#0a1030');
    sky.addColorStop(1, '#27407a');
    ctx.fillStyle = sky;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    for (let i = 0; i < 60; i += 1) {
      const x = d.x + ((i * 67) % d.w);
      const y = d.y + ((i * 41) % d.h);
      ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 3 + i)})`;
      ctx.beginPath(); ctx.arc(x, y, i % 5 === 0 ? 3 : 1.8, 0, Math.PI * 2); ctx.fill();
    }
    drawSymbol(ctx, 'crescent', d.x + d.w - 66, d.y + 74, 38, CREAM);
    // light spill
    ctx.fillStyle = 'rgba(255,240,190,0.28)';
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + d.h); ctx.lineTo(d.x + d.w, d.y + d.h);
    ctx.lineTo(d.x + d.w + 60, 624); ctx.lineTo(d.x - 90, 624);
    ctx.closePath(); ctx.fill();
    // swung-open panel at the right edge
    ctx.save();
    ctx.translate(d.x + d.w, d.y);
    ctx.transform(0.32, 0.06, 0, 1, 0, 0);
    box(ctx, -d.w, 0, d.w, d.h, 12, '#d63d7f');
    ctx.restore();
    outlinedText(ctx, 'FREEDOM!', d.x + d.w / 2, d.y + 210, 44, GOLD);
  } else {
    box(ctx, d.x, d.y, d.w, d.h, 12, PINK);
    box(ctx, d.x + 22, d.y + 22, d.w - 44, d.h - 44, 10, null, 'rgba(22,11,46,0.55)', 5);
    // porthole with stars
    circle(ctx, d.x + d.w / 2, d.y + 104, 56, '#141c44');
    for (let i = 0; i < 14; i += 1) {
      const x = d.x + d.w / 2 - 44 + ((i * 29) % 88);
      const y = d.y + 104 - 40 + ((i * 23) % 80);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
    }
    drawSymbol(ctx, 'crescent', d.x + d.w / 2 + 18, d.y + 88, 20, CREAM);
    // LAST EXIT sign
    box(ctx, d.x + 46, d.y + 178, d.w - 92, 48, 10, '#160b2e', GOLD, 4);
    text(ctx, 'LAST EXIT', d.x + d.w / 2, d.y + 203, 34, GOLD);
    // crescent keyhole plate
    const kh = BOX.doorKeyhole;
    const pulse = state.inventory.key ? 1 + Math.sin(t * 4) * 0.05 : 1;
    ctx.save();
    ctx.translate(kh.cx, kh.cy);
    ctx.scale(pulse, pulse);
    if (state.inventory.key) { ctx.shadowColor = GOLD; ctx.shadowBlur = 28; }
    circle(ctx, 0, 0, 46, GOLD);
    ctx.restore();
    drawSymbol(ctx, 'crescent', kh.cx - 4, kh.cy, 26, INK);
    circle(ctx, kh.cx + 12, kh.cy + 16, 8, INK, null);
    // handle + bolts
    box(ctx, d.x + d.w - 44, d.y + 250, 16, 74, 8, GOLD);
    for (const y of [d.y + 60, d.y + 200, d.y + 340]) circle(ctx, d.x + 18, y, 9, GOLD, INK, 3);
  }
}

// Numbered lock tags so the three-lock chain reads at a glance in any frame.
function lockTag(ctx, x, y, label, solved) {
  box(ctx, x, y, 196, 34, 17, solved ? '#1d5c2e' : 'rgba(10,6,28,0.92)', solved ? '#7dff9a' : GOLD, 3);
  text(ctx, label + (solved ? ' ✓' : ''), x + 98, y + 18, 19, solved ? '#7dff9a' : GOLD);
}
function drawLockTags(ctx, state) {
  // headline badge, top-left
  box(ctx, 14, 18, 334, 46, 23, PINK, INK, 4);
  text(ctx, '🔒 3 LOCKS · 1 MOON KEY', 181, 42, 22, '#ffffff');
  lockTag(ctx, 20, 556, 'LOCK 1 · KEYPAD', state.cabinetOpen);
  lockTag(ctx, 542, 556, 'LOCK 2 · SYMBOL DIAL', state.washerOpen);
  lockTag(ctx, 1064, 556, 'LOCK 3 · MOON KEY', state.doorOpen);
}

function drawInventory(ctx, state, view) {
  const bar = BOX.inventory;
  ctx.fillStyle = '#120a2a';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, bar.y, 1280, 4);
  text(ctx, 'FOUND:', 28, bar.y - 0 + 0, 1, 'transparent', 'left'); // layout anchor, invisible
  for (const slot of SLOTS) {
    const owned = state.inventory[slot.item];
    const selected = state.selected === slot.item;
    box(ctx, slot.x, slot.y, slot.w, slot.h, 12,
      owned ? '#2a1a5e' : 'rgba(255,255,255,0.05)',
      selected ? GOLD : 'rgba(255,255,255,0.35)', selected ? 5 : 3);
    if (!owned) ctx.setLineDash([7, 6]);
    if (owned) {
      if (slot.item === 'ticket') drawTicket(ctx, slot.x + 42, slot.y + 34, 0.72, -0.08);
      if (slot.item === 'crank') drawCrank(ctx, slot.x + 34, slot.y + 42, 0.8, -0.5);
      if (slot.item === 'key') drawMoonKey(ctx, slot.x + 34, slot.y + 34, 0.72, -0.35);
      const used = (slot.item === 'crank' && state.crankInstalled) || (slot.item === 'key' && state.doorOpen);
      text(ctx, slot.label + (used ? ' ✓' : ''), slot.x + slot.w - 12, slot.y + 34, 18,
        used ? '#7dff9a' : '#ffffff', 'right');
    } else {
      text(ctx, '?', slot.x + 44, slot.y + 34, 34, 'rgba(255,255,255,0.4)');
      text(ctx, slot.label, slot.x + slot.w - 12, slot.y + 34, 17, 'rgba(255,255,255,0.45)', 'right');
    }
    ctx.setLineDash([]);
  }
  // stats
  const secs = state.finishedMs != null
    ? Math.round(state.finishedMs / 1000)
    : state.startedAt ? Math.max(0, Math.round((view.now - state.startedAt) / 1000)) : 0;
  text(ctx, `⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 760, 656, 26, '#bfe9ff');
  text(ctx, `CLICKS ${state.clicks}`, 760, 690, 19, 'rgba(191,233,255,0.75)');
  const secretsFound = state.secrets ? Object.values(state.secrets).filter(Boolean).length : 0;
  text(ctx, `★ SECRETS ${secretsFound}/3`, 905, 656, 18, secretsFound === 3 ? '#7dff9a' : GOLD);
  text(ctx, 'H = HINT · R = RESTART', 905, 690, 15, 'rgba(255,255,255,0.55)');
  // buttons
  box(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 12, '#3d1e7a', GOLD, 3);
  text(ctx, '💡 HINT', HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 34, 23, GOLD);
  box(ctx, SOUND_BUTTON.x, SOUND_BUTTON.y, SOUND_BUTTON.w, SOUND_BUTTON.h, 12, '#3d1e7a', 'rgba(255,255,255,0.4)', 3);
  text(ctx, view.muted ? '🔇 OFF' : '🔊 ON', SOUND_BUTTON.x + SOUND_BUTTON.w / 2, SOUND_BUTTON.y + 34, 21, '#ffffff');
}

// ---- keypad overlay ----
export function keypadButtons() {
  const buttons = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  labels.forEach((label, i) => {
    buttons.push({
      label,
      x: 470 + (i % 3) * 122,
      y: 300 + Math.floor(i / 3) * 72,
      w: 106,
      h: 60,
    });
  });
  return buttons;
}
function drawKeypadOverlay(ctx, state, view) {
  ctx.fillStyle = 'rgba(8,4,24,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  box(ctx, 420, 92, 440, 516, 24, '#123a4d', GOLD, 5);
  text(ctx, 'DETERGENT CABINET', 640, 134, 32, '#d9fff8');
  text(ctx, 'ENTER THE 3-DIGIT CODE', 640, 170, 20, '#bfe9ff');
  for (let i = 0; i < 3; i += 1) {
    const digit = state.keypadEntry[i];
    box(ctx, 520 + i * 88, 196, 72, 80, 12, digit ? '#1d5c2e' : '#0a1c28', GOLD, 3);
    text(ctx, digit || '·', 556 + i * 88, 238, 52, digit ? '#7dff9a' : 'rgba(255,255,255,0.4)');
  }
  for (const btn of keypadButtons()) {
    const hover = view.hoverId === `pad-${btn.label}`;
    box(ctx, btn.x, btn.y, btn.w, btn.h, 14, hover ? '#ffe9a8' : '#e8f4f8');
    text(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 36, INK);
  }
  text(ctx, '← THE PRICE BOARD KNOWS · ESC TO CLOSE', 640, 584, 19, GOLD);
}

export const WIN_BUTTON = { x: 520, y: 428, w: 240, h: 64 };
function drawWin(ctx, state, t) {
  const bounce = Math.abs(Math.sin(t * 2.4)) * 8;
  outlinedText(ctx, 'CLEAN GETAWAY!', 640, 268 - bounce, 84, GOLD);
  const secs = Math.round((state.finishedMs || 0) / 1000);
  box(ctx, 430, 318, 420, 86, 16, 'rgba(10,6,28,0.9)', GOLD, 3);
  text(ctx, `ESCAPED IN ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} · ${state.clicks} CLICKS`, 640, 346, 25, '#ffffff');
  const secretsFound = state.secrets ? Object.values(state.secrets).filter(Boolean).length : 0;
  text(ctx, secretsFound === 3 ? 'ALL 3 SECRETS FOUND — MASTER OF THE MOONWASH!' : state.mistakes === 0 ? 'FLAWLESS — NOT ONE WRONG CODE!' : `${state.mistakes} WRONG TRY${state.mistakes === 1 ? '' : 'IES'} · ${state.hintsUsed} HINT${state.hintsUsed === 1 ? '' : 'S'}`, 640, 378, 20, '#bfe9ff');
  box(ctx, WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 16, PINK);
  text(ctx, '▶ PLAY AGAIN', WIN_BUTTON.x + WIN_BUTTON.w / 2, WIN_BUTTON.y + 33, 28, '#ffffff');
}

export function render(ctx, state, view) {
  const t = view.t;
  ctx.save();
  if (view.shake > 0) {
    ctx.translate((Math.random() - 0.5) * view.shake, (Math.random() - 0.5) * view.shake);
  }
  drawRoom(ctx, t);
  drawSign(ctx, state, t);
  drawCabinet(ctx, state, t, view.hoverId);
  drawWasher(ctx, state, t, view);
  drawDoor(ctx, state, t);
  drawTowels(ctx, t);
  if (state.washerOpen && !state.inventory.key) {
    const bob = Math.sin(t * 2.6) * 7;
    ctx.save();
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 30;
    drawMoonKey(ctx, 812, 272 + bob, 1.5, -0.45 + Math.sin(t * 2) * 0.08);
    ctx.restore();
    outlinedText(ctx, 'MOON KEY!', 812, 332, 27, GOLD);
  }
  // claim ticket on the floor
  if (!state.inventory.ticket) {
    const bob = Math.sin(t * 3) * 3;
    ctx.save();
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 20 + Math.sin(t * 4) * 7;
    drawTicket(ctx, BOX.ticket.x + 46, BOX.ticket.y + 22 + bob, 1.05);
    ctx.restore();
  }
  drawLockTags(ctx, state);
  drawInventory(ctx, state, view);
  // particles
  for (const p of view.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    if (p.star) drawSymbol(ctx, 'star', p.x, p.y, p.size, p.color);
    else circle(ctx, p.x, p.y, p.size, p.color, null);
    ctx.restore();
  }
  // toast
  if (state.toast && view.now < state.toastUntil) {
    ctx.font = '900 25px "Arial Black", Arial, sans-serif';
    const w = Math.min(1120, ctx.measureText(state.toast).width + 56);
    box(ctx, 640 - w / 2, 566, w, 48, 24, 'rgba(10,6,28,0.94)', GOLD, 3);
    text(ctx, state.toast, 640, 591, 25, '#ffffff');
  }
  if (state.keypadOpen) drawKeypadOverlay(ctx, state, view);
  if (state.stage === 'won') drawWin(ctx, state, t);
  // hover label follows the cursor
  if (view.hoverLabel && !state.keypadOpen && state.stage !== 'won') {
    ctx.font = '900 21px "Arial Black", Arial, sans-serif';
    const w = ctx.measureText(view.hoverLabel).width + 30;
    const x = Math.min(1264 - w, Math.max(16, view.mouse.x + 18));
    const y = Math.max(16, view.mouse.y - 52);
    box(ctx, x, y, w, 38, 19, 'rgba(10,6,28,0.92)', GOLD, 2);
    text(ctx, view.hoverLabel, x + w / 2, y + 20, 21, '#ffffff');
  }
  ctx.restore();
}
