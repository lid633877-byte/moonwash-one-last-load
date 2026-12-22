// All of MOONWASH's art, drawn in code: one lunar laundromat in a single
// frame — price-board cabinet with keypad on the left, the giant moon
// tumbling in its washer in the centre, the pink LAST EXIT door on the
// right, symbol towels on the line above, inventory along the bottom.
// Big shapes, thick outlines, huge type: it has to read at thumbnail size.

import { BOX, DIAL_CENTRES, HINT_BUTTON, OBJECTIVES, PRICES, SLOTS, SOUND_BUTTON } from './config.js';
import { gradeFor } from './state.js';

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
  const glow = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.9);
  glow.addColorStop(0, awake ? 'rgba(255,232,150,0.85)' : 'rgba(255,230,150,0.5)');
  glow.addColorStop(0.55, 'rgba(255,214,110,0.32)');
  glow.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2); ctx.fill();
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
// Arched starfield window behind the washer: Earth hangs over the towels,
// so the room reads as a lunar outpost, not a flat purple wall.
function drawArchWindow(ctx, t) {
  const x = 372; const y = 128; const w = 536; const h = 424; const r = w / 2;
  const arch = () => {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  };
  ctx.save();
  arch();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1440');
  sky.addColorStop(0.6, '#16266b');
  sky.addColorStop(1, '#1d3a7a');
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 90; i += 1) {
    const sx = x + ((i * 61) % w);
    const sy = y + ((i * 43) % h);
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 2.1))})`;
    ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 2.6 : 1.5, 0, Math.PI * 2); ctx.fill();
  }
  // Earth, top-right of the arch, clear of the crescent towel
  const ex = 868; const ey = 296; const er = 32;
  const earthGlow = ctx.createRadialGradient(ex, ey, er * 0.5, ex, ey, er * 2.1);
  earthGlow.addColorStop(0, 'rgba(90,180,255,0.5)');
  earthGlow.addColorStop(1, 'rgba(90,180,255,0)');
  ctx.fillStyle = earthGlow;
  ctx.beginPath(); ctx.arc(ex, ey, er * 2.1, 0, Math.PI * 2); ctx.fill();
  circle(ctx, ex, ey, er, '#2a7fd4', INK, 4);
  ctx.save();
  ctx.beginPath(); ctx.arc(ex, ey, er - 2, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#3ecf7a';
  for (const [gx, gy, gr] of [[-14, -10, 13], [12, 4, 15], [-4, 18, 10], [18, -16, 8]]) {
    ctx.beginPath(); ctx.ellipse(ex + gx, ey + gy, gr, gr * 0.62, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [gx, gy, gw] of [[-16, 6, 26], [4, -20, 30], [-2, 24, 22]]) {
    ctx.beginPath(); ctx.ellipse(ex + gx, ey + gy, gw / 2, 4.5, -0.25, 0, Math.PI * 2); ctx.fill();
  }
  const shade = ctx.createLinearGradient(ex - er, ey, ex + er, ey);
  shade.addColorStop(0, 'rgba(4,8,40,0.55)');
  shade.addColorStop(0.45, 'rgba(4,8,40,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
  ctx.restore();
  // small ringed planet, top-left
  circle(ctx, 412, 300, 15, '#ff9ecb', INK, 3);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(412, 300, 28, 8, -0.35, 0, Math.PI * 2); ctx.stroke();
  // window mullions
  ctx.strokeStyle = 'rgba(140,220,255,0.28)';
  ctx.lineWidth = 5;
  for (const mx of [x + w / 3, x + (2 * w) / 3]) {
    ctx.beginPath(); ctx.moveTo(mx, y + 40); ctx.lineTo(mx, y + h); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x, y + 250); ctx.lineTo(x + w, y + 250); ctx.stroke();
  // glass sheen
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(x + 70, y + h); ctx.lineTo(x + 230, y); ctx.lineTo(x + 330, y); ctx.lineTo(x + 170, y + h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  arch();
  ctx.strokeStyle = '#0e7c86';
  ctx.lineWidth = 14;
  ctx.stroke();
  arch();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawRoom(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 624);
  wall.addColorStop(0, '#24104e');
  wall.addColorStop(0.55, '#3d1e7a');
  wall.addColorStop(1, '#2a1454');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 624);
  // wall tiles: grout lines give the flat wall a surface
  ctx.strokeStyle = 'rgba(255,255,255,0.055)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 550); ctx.stroke();
  }
  for (let y = 0; y <= 550; y += 62) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  for (let x = 40; x <= 1280; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 550); ctx.stroke();
  }
  // side walls fall away in perspective
  for (const side of [0, 1]) {
    const grad = ctx.createLinearGradient(side ? 1280 : 0, 0, side ? 1150 : 130, 0);
    grad.addColorStop(0, 'rgba(6,2,24,0.62)');
    grad.addColorStop(1, 'rgba(6,2,24,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(side ? 1150 : 0, 0, 130, 624);
  }
  // wallpaper stars
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 173) % 1280;
    const y = (i * 97) % 500;
    const tw = 0.3 + 0.3 * Math.sin(t * 2 + i * 1.7);
    ctx.fillStyle = `rgba(255,240,190,${tw})`;
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  drawArchWindow(ctx, t);
  // warm light pool spilling from the neon sign
  const pool = ctx.createRadialGradient(640, 60, 60, 640, 300, 620);
  pool.addColorStop(0, 'rgba(255,120,190,0.20)');
  pool.addColorStop(0.55, 'rgba(255,190,90,0.07)');
  pool.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, 1280, 624);
  // floor: big checker tiles in perspective
  ctx.fillStyle = '#101c3e';
  ctx.fillRect(0, 550, 1280, 74);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = row === 0 ? '#1d3a6e' : '#24477f';
        ctx.fillRect(col * 80, 550 + row * 37, 80, 37);
      }
    }
  }
  ctx.strokeStyle = 'rgba(140,200,255,0.16)';
  ctx.lineWidth = 2;
  for (let col = 0; col <= 16; col += 1) {
    ctx.beginPath();
    ctx.moveTo(col * 80, 550);
    ctx.lineTo(640 + (col * 80 - 640) * 1.14, 624);
    ctx.stroke();
  }
  // glossy reflections of the three machines on the wet floor
  const reflections = [
    [36, 324, 'rgba(23,182,166,'], [452, 376, 'rgba(255,230,150,'], [932, 312, 'rgba(255,79,154,'],
  ];
  for (const [rx, rw, rgba] of reflections) {
    const rg = ctx.createLinearGradient(0, 550, 0, 624);
    rg.addColorStop(0, `${rgba}0.34)`);
    rg.addColorStop(1, `${rgba}0)`);
    ctx.fillStyle = rg;
    ctx.fillRect(rx + 8, 550, rw - 16, 74);
    ctx.fillStyle = `${rgba}0.20)`;
    for (let i = 0; i < 5; i += 1) {
      const sx = rx + 26 + i * ((rw - 52) / 4) + Math.sin(t * 2.2 + i * 1.9) * 3;
      ctx.fillRect(sx, 554, 7, 52 - i * 5);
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
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-10, 112); ctx.lineTo(414, 112); ctx.lineTo(414, 200); ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-10, 127); ctx.lineTo(420, 127); ctx.stroke();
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
  // clock: closing time looms, ringed in alarm red
  const alarmPulse = 0.55 + 0.45 * Math.sin(t * 3.2);
  ctx.save();
  ctx.shadowColor = `rgba(255,45,70,${alarmPulse})`;
  ctx.shadowBlur = 26;
  circle(ctx, 1206, 76, 42, '#fff8e1', '#ff2d46', 6);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1206, 76); ctx.lineTo(1206, 48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1206, 76); ctx.lineTo(1226, 86); ctx.stroke();
  circle(ctx, 1206, 76, 5, '#ff2d46', null);
  text(ctx, 'CLOSING!', 1154, 76, 18, '#ff5d73', 'right');
}

// Drifting steam and stray foam bubbles: the room is alive and damp.
function drawSteam(ctx, t) {
  for (let i = 0; i < 22; i += 1) {
    const lane = i % 3;
    const baseX = [400, 640, 880][lane] + ((i * 47) % 90) - 45;
    const rise = ((t * (16 + (i % 5) * 5) + i * 61) % 330);
    const x = baseX + Math.sin(t * 0.9 + i * 1.8) * 16;
    const y = 548 - rise;
    const r = 9 + (i % 4) * 6 + rise * 0.045;
    const alpha = 0.19 * Math.sin(Math.PI * Math.min(1, rise / 330));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(235,248,255,${alpha})`);
    g.addColorStop(1, 'rgba(235,248,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 14; i += 1) {
    const x = 90 + ((i * 89 + Math.sin(t * 0.7 + i) * 22) % 1100);
    const y = 180 + ((i * 67 + t * 12) % 340);
    circle(ctx, x, y, 3.5 + (i % 3) * 1.8, 'rgba(200,240,255,0.28)', 'rgba(255,255,255,0.5)', 1.2);
  }
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 340, 380, 640, 360, 860);
  v.addColorStop(0, 'rgba(5,2,18,0)');
  v.addColorStop(0.72, 'rgba(5,2,18,0.16)');
  v.addColorStop(1, 'rgba(5,2,18,0.52)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 624);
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
  // objective pill: alarm-red frame so the goal reads before anything else
  const objective = OBJECTIVES[state.stage] || OBJECTIVES.start;
  const won = state.stage === 'won';
  const pulse = won ? 1 : 0.6 + 0.4 * Math.sin(t * 3.2);
  ctx.save();
  if (!won) { ctx.shadowColor = `rgba(255,45,70,${pulse})`; ctx.shadowBlur = 18; }
  box(ctx, 340, 94, 600, 44, 22, won ? 'rgba(10,6,28,0.92)' : '#5c0a24', won ? '#7dff9a' : '#ff2d46', 4);
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  text(ctx, (won ? '★ ' : '⚠ ') + objective, 640, 117, objective.length > 30 ? 21 : 26, won ? '#7dff9a' : '#ffffff');
  ctx.restore();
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
  // drop shadow, then body with a lit left edge and shaded right flank
  ctx.fillStyle = 'rgba(4,2,16,0.45)';
  rr(ctx, b.x + 10, b.y + 14, b.w, b.h, 18); ctx.fill();
  box(ctx, b.x, b.y, b.w, b.h, 18, '#0e7c86');
  const cabShade = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
  cabShade.addColorStop(0, 'rgba(255,255,255,0.20)');
  cabShade.addColorStop(0.25, 'rgba(255,255,255,0)');
  cabShade.addColorStop(1, 'rgba(2,20,28,0.38)');
  ctx.fillStyle = cabShade;
  rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
  box(ctx, b.x, b.y, b.w, 34, 18, '#0a5a63', null);
  for (const [rx, ry] of [[b.x + 14, b.y + 16], [b.x + b.w - 14, b.y + 16], [b.x + 14, b.y + b.h - 14], [b.x + b.w - 14, b.y + b.h - 14]]) {
    circle(ctx, rx, ry, 5, '#bfe9ff', INK, 2);
  }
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
  ctx.fillStyle = 'rgba(4,2,16,0.45)';
  rr(ctx, b.x + 12, b.y + 14, b.w, b.h, 26); ctx.fill();
  box(ctx, b.x, b.y, b.w, b.h, 26, '#e8f4f8');
  const washShade = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
  washShade.addColorStop(0, 'rgba(255,255,255,0.55)');
  washShade.addColorStop(0.3, 'rgba(255,255,255,0)');
  washShade.addColorStop(1, 'rgba(20,50,90,0.30)');
  ctx.fillStyle = washShade;
  rr(ctx, b.x, b.y, b.w, b.h, 26); ctx.fill();
  box(ctx, b.x, b.y, b.w, 40, 26, TEAL, null);
  // vents on the flanks
  ctx.strokeStyle = 'rgba(20,60,90,0.35)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(b.x + 18, b.y + 120 + i * 16); ctx.lineTo(b.x + 44, b.y + 120 + i * 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.x + b.w - 44, b.y + 120 + i * 16); ctx.lineTo(b.x + b.w - 18, b.y + 120 + i * 16); ctx.stroke();
  }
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
  // drum lifters + tick ring rotate once the crank has woken the moon
  const drumAngle = (view.spinAngle || 0) + (state.dialPowered ? t * 0.55 : 0.4);
  ctx.save();
  ctx.translate(w.cx, w.cy);
  ctx.rotate(drumAngle);
  for (let i = 0; i < 3; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 3);
    box(ctx, -16, -w.r + 4, 32, 34, 12, 'rgba(160,210,240,0.5)', 'rgba(220,245,255,0.55)', 3);
    ctx.restore();
  }
  for (let i = 0; i < 24; i += 1) {
    const a = (i * Math.PI) / 12;
    ctx.strokeStyle = i % 6 === 0 ? 'rgba(255,217,77,0.85)' : 'rgba(200,235,255,0.5)';
    ctx.lineWidth = i % 6 === 0 ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (w.r - 6), Math.sin(a) * (w.r - 6));
    ctx.lineTo(Math.cos(a) * (w.r - (i % 6 === 0 ? 22 : 15)), Math.sin(a) * (w.r - (i % 6 === 0 ? 22 : 15)));
    ctx.stroke();
  }
  ctx.restore();
  const moonLift = state.washerOpen ? -34 : Math.sin(t * 1.1) * 5;
  const spin = view.spinAngle || 0;
  drawMoon(ctx, w.cx, w.cy + moonLift, 92, t, state.dialPowered, spin);
  // sparkles orbiting the awake moon
  if (state.dialPowered) {
    for (let i = 0; i < 6; i += 1) {
      const a = t * 1.3 + (i * Math.PI) / 3;
      const sx = w.cx + Math.cos(a) * 108;
      const sy = w.cy + moonLift + Math.sin(a) * 100;
      drawSymbol(ctx, 'star', sx, sy, 7 + 3 * Math.sin(t * 4 + i * 2), 'rgba(255,240,170,0.95)');
    }
  }
  // suds along the bottom, with foam highlights
  for (let i = 0; i < 9; i += 1) {
    const fx = w.cx - w.r + 22 + i * 29;
    const fy = w.cy + w.r - 16 + Math.sin(t * 2 + i) * 3;
    circle(ctx, fx, fy, 20, 'rgba(255,255,255,0.94)', null);
    circle(ctx, fx - 6, fy - 7, 6, 'rgba(255,255,255,1)', null);
    circle(ctx, fx + 8, fy - 3, 4, 'rgba(190,230,255,0.9)', null);
  }
  for (let i = 0; i < 7; i += 1) {
    circle(ctx, w.cx - 84 + i * 28, w.cy + w.r - 44 + Math.sin(t * 2.6 + i * 1.4) * 4, 11, 'rgba(255,255,255,0.75)', null);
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
    // glass shine: two diagonal streaks and a rim highlight
    ctx.save();
    ctx.beginPath(); ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath();
    ctx.ellipse(w.cx - 52, w.cy - 62, 80, 30, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.beginPath();
    ctx.ellipse(w.cx + 58, w.cy + 74, 62, 20, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(w.cx, w.cy, w.r - 12, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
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

// Heavy chain across the LAST EXIT: one padlock per lock in the chain.
// Lock 1's padlock falls when the cabinet opens; the third correct dial
// symbol strains lock 2's chain until it snaps (a wrong press re-chains
// it); lock 3's big red padlock hangs on the keyhole until the moon key
// turns. So the cover frame — cabinet open, dial 3/4 — shows one padlock
// left between the player and freedom.
function drawChain(ctx, x1, y1, x2, y2) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const links = Math.floor(dist / 27);
  for (let i = 0; i <= links; i += 1) {
    const x = x1 + ((x2 - x1) * i) / links;
    const y = y1 + ((y2 - y1) * i) / links;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + (i % 2 ? Math.PI / 2 : 0));
    ctx.strokeStyle = '#23262f';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(210,225,245,0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(-2, -3, 11, 5.5, 0, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
    ctx.restore();
  }
}
function drawPadlock(ctx, cx, cy, scale, bodyColor, label, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(t * 1.7 + cx) * 0.045);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  // shackle
  ctx.strokeStyle = '#c9d4e2';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(0, -14, 19, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -14, 25, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -14, 13, Math.PI, 0); ctx.stroke();
  // body
  box(ctx, -29, -14, 58, 52, 10, bodyColor);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  rr(ctx, -29, -14, 58, 16, 10); ctx.fill();
  circle(ctx, 0, 6, 8, INK, null);
  box(ctx, -4, 8, 8, 15, 3, INK, null);
  text(ctx, label, 0, 29, 18, '#ffffff');
  ctx.restore();
}
function drawHazardStrip(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = GOLD;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = INK;
  for (let i = -2; i < w / 26 + 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 26, y + h);
    ctx.lineTo(x + i * 26 + 13, y);
    ctx.lineTo(x + i * 26 + 26, y);
    ctx.lineTo(x + i * 26 + 13, y + h);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function drawDoor(ctx, state, t) {
  const d = BOX.door;
  // alarm beacons on the frame corners, pulsing red until the door opens
  if (!state.doorOpen) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
    for (const bx of [d.x + 16, d.x + d.w - 16]) {
      const glow = ctx.createRadialGradient(bx, d.y - 18, 4, bx, d.y - 18, 86);
      glow.addColorStop(0, `rgba(255,45,70,${0.5 * pulse + 0.18})`);
      glow.addColorStop(1, 'rgba(255,45,70,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(bx, d.y - 18, 86, 0, Math.PI * 2); ctx.fill();
      box(ctx, bx - 13, d.y - 24, 26, 10, 3, INK, null);
      ctx.beginPath();
      ctx.arc(bx, d.y - 24, 13, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = pulse > 0.5 ? '#ff2d46' : '#a30f2c';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
      circle(ctx, bx - 4, d.y - 32, 3.5, 'rgba(255,255,255,0.85)', null);
    }
  }
  // frame + starfield beyond
  ctx.fillStyle = 'rgba(4,2,16,0.45)';
  rr(ctx, d.x - 4, d.y, d.w + 28, d.h + 14, 16); ctx.fill();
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
    const doorShade = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0);
    doorShade.addColorStop(0, 'rgba(255,255,255,0.22)');
    doorShade.addColorStop(0.3, 'rgba(255,255,255,0)');
    doorShade.addColorStop(1, 'rgba(70,4,40,0.42)');
    ctx.fillStyle = doorShade;
    rr(ctx, d.x, d.y, d.w, d.h, 12); ctx.fill();
    box(ctx, d.x + 22, d.y + 22, d.w - 44, d.h - 44, 10, null, 'rgba(22,11,46,0.55)', 5);
    // hazard stripes top and bottom, chains slung corner to corner
    drawHazardStrip(ctx, d.x + 10, d.y + 10, d.w - 20, 24);
    drawHazardStrip(ctx, d.x + 10, d.y + d.h - 36, d.w - 20, 26);
    drawChain(ctx, d.x + 18, d.y + 44, d.x + d.w - 18, d.y + d.h - 48);
    drawChain(ctx, d.x + d.w - 18, d.y + 44, d.x + 18, d.y + d.h - 48);
    // porthole with stars
    circle(ctx, d.x + d.w / 2, d.y + 104, 56, '#141c44');
    for (let i = 0; i < 14; i += 1) {
      const x = d.x + d.w / 2 - 44 + ((i * 29) % 88);
      const y = d.y + 104 - 40 + ((i * 23) % 80);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
    }
    drawSymbol(ctx, 'crescent', d.x + d.w / 2 + 18, d.y + 88, 20, CREAM);
    // LAST EXIT sign, as big as the door allows
    ctx.save();
    ctx.shadowColor = 'rgba(255,45,70,0.8)';
    ctx.shadowBlur = 16;
    box(ctx, d.x + 24, d.y + 176, d.w - 48, 58, 12, '#160b2e', '#ff2d46', 5);
    ctx.restore();
    text(ctx, 'LAST EXIT', d.x + d.w / 2, d.y + 206, 40, GOLD);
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
    // one padlock per lock, falling away as the chain is solved
    if (!state.cabinetOpen) drawPadlock(ctx, d.x + 48, d.y + 142, 1, TEAL, '1', t);
    if (!state.washerOpen && state.dialProgress < 3) drawPadlock(ctx, d.x + d.w - 48, d.y + 142, 1, '#8a6cff', '2', t + 2);
    drawPadlock(ctx, kh.cx, d.y + 318, 1.18, '#c40f38', '3', t + 4);
  }
}

// Numbered lock tags so the three-lock chain reads at a glance in any frame.
function lockTag(ctx, x, y, label, solved) {
  box(ctx, x, y, 196, 34, 17, solved ? '#1d5c2e' : 'rgba(10,6,28,0.92)', solved ? '#7dff9a' : GOLD, 3);
  text(ctx, label + (solved ? ' ✓' : ''), x + 98, y + 18, 19, solved ? '#7dff9a' : GOLD);
}
function drawLockTags(ctx, state) {
  // headline badge, top-left: the stakes, in the biggest type that fits
  box(ctx, 14, 18, 334, 46, 23, '#c40f38', INK, 4);
  text(ctx, '⚠ ESCAPE BEFORE CLOSING!', 181, 42, 20, '#ffffff');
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
  ctx.save();
  ctx.shadowColor = 'rgba(255,45,70,0.65)';
  ctx.shadowBlur = 26;
  box(ctx, 420, 92, 440, 516, 24, '#123a4d', GOLD, 5);
  ctx.restore();
  drawPadlock(ctx, 458, 142, 0.55, TEAL, '1', view.t);
  text(ctx, 'DETERGENT CABINET', 670, 134, 30, '#d9fff8');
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
  text(ctx, '← PRICE BOARD KNOWS · ESC CLOSES', 640, 584, 18, GOLD);
}

export const WIN_BUTTON = { x: 520, y: 428, w: 240, h: 64 };
function drawWin(ctx, state, t) {
  // confetti rain + starbursts behind the headline
  const colors = ['#ffd94d', '#ff4f9a', '#37e0c8', '#8a6cff', '#7dff9a', '#ffffff'];
  for (let i = 0; i < 110; i += 1) {
    const fall = (t * (55 + (i % 5) * 17) + i * 83) % 640;
    const x = (i * 113) % 1280 + Math.sin(t * 2.4 + i * 1.7) * 18;
    const y = fall - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * (1.5 + (i % 4) * 0.7) + i);
    ctx.globalAlpha = 0.92;
    if (i % 4 === 0) drawSymbol(ctx, 'star', 0, 0, 8, colors[i % colors.length]);
    else { ctx.fillStyle = colors[i % colors.length]; ctx.fillRect(-7, -3.5, 14, 7); }
    ctx.restore();
  }
  for (const [bx, by] of [[300, 210], [980, 190], [640, 150]]) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(t * 0.5 + bx);
    ctx.strokeStyle = 'rgba(255,240,170,0.8)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      const r1 = 26 + 8 * Math.sin(t * 5 + i);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * (r1 + 20), Math.sin(a) * (r1 + 20));
      ctx.stroke();
    }
    ctx.restore();
  }
  const bounce = Math.abs(Math.sin(t * 2.4)) * 8;
  ctx.save();
  ctx.shadowColor = 'rgba(255,170,40,0.85)';
  ctx.shadowBlur = 30;
  outlinedText(ctx, 'CLEAN GETAWAY!', 640, 268 - bounce, 84, GOLD);
  ctx.restore();
  const secs = Math.round((state.finishedMs || 0) / 1000);
  box(ctx, 430, 318, 420, 86, 16, 'rgba(10,6,28,0.92)', GOLD, 3);
  text(ctx, `ESCAPED IN ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} · ${state.clicks} CLICKS`, 640, 346, 25, '#ffffff');
  const secretsFound = state.secrets ? Object.values(state.secrets).filter(Boolean).length : 0;
  const bestSecs = state.bestMs != null ? Math.round(state.bestMs / 1000) : null;
  const bestLine = state.newBest
    ? '★ NEW BEST TIME! ★'
    : bestSecs != null ? `BEST ${Math.floor(bestSecs / 60)}:${String(bestSecs % 60).padStart(2, '0')} · ${secretsFound}/3 SECRETS` : null;
  text(ctx, secretsFound === 3 ? 'ALL 3 SECRETS FOUND!' : state.mistakes === 0 ? 'FLAWLESS — NOT ONE WRONG CODE!' : `${state.mistakes} WRONG TRY${state.mistakes === 1 ? '' : 'IES'} · ${state.hintsUsed} HINT${state.hintsUsed === 1 ? '' : 'S'}`, 640, bestLine ? 372 : 378, 20, '#bfe9ff');
  if (bestLine) text(ctx, bestLine, 640, 394, 16, GOLD);
  // grade seal overlapping the stats card corner
  const grade = gradeFor(state);
  ctx.save();
  ctx.translate(884, 356);
  ctx.rotate(-0.1 + Math.sin(t * 2.4) * 0.03);
  ctx.fillStyle = '#c40f38';
  ctx.beginPath();
  ctx.moveTo(-16, 34); ctx.lineTo(-30, 84); ctx.lineTo(-6, 68); ctx.lineTo(4, 86); ctx.lineTo(10, 36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.shadowColor = 'rgba(255,190,40,0.9)';
  ctx.shadowBlur = 24;
  circle(ctx, 0, 0, 54, GOLD, INK, 5);
  ctx.shadowBlur = 0;
  circle(ctx, 0, 0, 43, null, '#b97e10', 3);
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6;
    circle(ctx, Math.cos(a) * 48, Math.sin(a) * 48, 3, '#b97e10', null);
  }
  text(ctx, grade, 0, -8, grade.length > 1 ? 44 : 56, '#7a4a12');
  text(ctx, 'RANK', 0, 26, 16, '#7a4a12');
  ctx.restore();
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
    // rotating sunburst + halo so the key is unmissable at thumbnail size
    ctx.save();
    ctx.translate(812, 272 + bob);
    const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 118);
    halo.addColorStop(0, 'rgba(255,225,130,0.75)');
    halo.addColorStop(1, 'rgba(255,225,130,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(t * 0.7);
    ctx.fillStyle = 'rgba(255,217,77,0.35)';
    for (let i = 0; i < 12; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 6);
      ctx.beginPath();
      ctx.moveTo(34, -9); ctx.lineTo(112, 0); ctx.lineTo(34, 9);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 34;
    drawMoonKey(ctx, 812, 272 + bob, 1.5, -0.45 + Math.sin(t * 2) * 0.08);
    ctx.restore();
    for (let i = 0; i < 5; i += 1) {
      const a = t * 2.2 + (i * Math.PI * 2) / 5;
      drawSymbol(ctx, 'star', 812 + Math.cos(a) * 86, 272 + bob + Math.sin(a) * 62, 9, '#fff3c4');
    }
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
  drawSteam(ctx, t);
  drawVignette(ctx);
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
