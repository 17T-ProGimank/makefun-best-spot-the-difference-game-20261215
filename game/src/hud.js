// hud.js — the frame around the twin pictures: layout constants, the top
// bar, the checklist sidebar, the bottom strip and the button painter.
// The HUD is deliberately dense — score, streak, clock, remaining counter,
// hint stock and the found-label checklist are all readable at a glance,
// because a spot-the-difference hunt lives or dies on knowing where you
// stand. Buttons drawn here register their rectangles so input.js can hit
// test the same geometry the player sees.

import { MODES, RULES, formatClock, streakMultiplier } from './state.js';
import { diffById } from './scenes.js';

export const VIEW = { w: 1280, h: 800 };
export const TOP_H = 62;
export const PANEL = { y: 76, w: 458, h: 548, leftX: 14, rightX: 486 };
export const SIDE = { x: 958, y: 76, w: 308, h: 548 };
export const BOTTOM = { x: 14, y: 638, w: 1252, h: 148 };

export const INK = '#f4ead8';
export const DIM = '#b8aed6';
export const PANEL_BG = '#221a44';
export const PANEL_EDGE = '#4a3a7e';
export const GOLD = '#ffd166';
export const ROSE = '#ff7a9e';
export const MINT = '#5ee6b8';

const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

/** Set a font of the given size/weight. */
export function font(ctx, size, weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
}

/** Rounded rectangle path (fill/stroke left to the caller). */
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Filled rounded panel with a soft edge. */
export function card(ctx, x, y, w, h, fill = PANEL_BG, edge = PANEL_EDGE, r = 16) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Left-aligned text with optional colour/size/weight. */
export function text(ctx, str, x, y, size = 16, colour = INK, weight = 700, align = 'left') {
  font(ctx, size, weight);
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Small caps label above a value (SCORE, STREAK, ...). */
export function label(ctx, str, x, y, colour = DIM) {
  text(ctx, str, x, y, 11, colour, 800);
}

/**
 * Draw a button and register its hit rectangle. `active` fills it gold;
 * `disabled` greys it and input ignores it.
 */
export function button(ctx, buttons, id, x, y, w, h, str, opts = {}) {
  const { active = false, disabled = false, size = 16, colour = null } = opts;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = disabled ? '#2c2450' : active ? GOLD : (colour || '#3a2c6e');
  ctx.fill();
  ctx.strokeStyle = active ? '#fff3c8' : PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, str, x + w / 2, y + h / 2 + 1, size,
    disabled ? '#6e6396' : active ? '#3a2a10' : INK, 800, 'center');
  if (!disabled) buttons.push({ id, x, y, w, h });
}

/** Star row (filled/empty) centred on x. */
export function stars(ctx, x, y, filled, size = 15) {
  for (let i = 0; i < 3; i++) {
    const sx = x + (i - 1) * size * 2.3;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 === 0 ? size : size * 0.45;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = sx + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < filled ? GOLD : 'rgba(184,174,214,0.28)';
    ctx.fill();
  }
}

/** Twin-lantern logo mark: two glowing lanterns, one ringed. */
export function logoMark(ctx, x, y, s = 1) {
  for (const [dx, ringed] of [[-17, false], [17, true]]) {
    const g = ctx.createRadialGradient(x + dx * s, y, 0, x + dx * s, y, 30 * s);
    g.addColorStop(0, 'rgba(255,190,90,0.5)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x + (dx - 30) * s, y - 30 * s, 60 * s, 60 * s);
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y, 13 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = ringed ? '#ff7a6b' : '#ffb454';
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x + (dx - 6) * s, y - 19 * s, 12 * s, 5 * s);
    ctx.fillRect(x + (dx - 6) * s, y + 14 * s, 12 * s, 5 * s);
    if (ringed) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y, 21 * s, 21 * s, 0, 0, Math.PI * 2);
      ctx.strokeStyle = MINT;
      ctx.lineWidth = 3 * s;
      ctx.stroke();
    }
  }
}

/**
 * The top bar: logo + title, scene name, mode, score, streak flame with
 * multiplier, clock, and pause/sound buttons. Drawn on every screen so the
 * game's identity and state are always in frame.
 */
export function drawTopBar(ctx, state, buttons) {
  const grad = ctx.createLinearGradient(0, 0, 0, TOP_H);
  grad.addColorStop(0, '#2c2060');
  grad.addColorStop(1, '#1d1544');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, TOP_H);
  ctx.fillStyle = PANEL_EDGE;
  ctx.fillRect(0, TOP_H - 2, VIEW.w, 2);
  logoMark(ctx, 52, 31, 0.92);
  text(ctx, 'DOUBLETAKE', 96, 24, 23, INK, 900);
  text(ctx, 'THE TWIN LANTERNS', 97, 45, 10.5, GOLD, 800);
  // Scene identity.
  label(ctx, `SCENE ${state.sceneIndex + 1} OF 6`, 330, 18);
  text(ctx, state.scene.name, 330, 41, 19, INK, 800);
  // Mode chip.
  rr(ctx, 640, 14, 108, 34, 17);
  ctx.fillStyle = '#3a2c6e';
  ctx.fill();
  ctx.strokeStyle = state.scene.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, MODES[state.mode].name.toUpperCase(), 694, 32, 15, state.scene.accent, 900, 'center');
  // Score.
  label(ctx, 'SCORE', 772, 18);
  text(ctx, String(state.score).padStart(5, '0'), 772, 41, 22, GOLD, 900);
  // Streak flame + multiplier.
  label(ctx, 'STREAK', 884, 18);
  const mult = streakMultiplier(state.streak);
  if (state.streak > 0) {
    drawFlame(ctx, 898, 40, 13 + Math.min(8, state.streak * 1.6), state.now);
    text(ctx, `x${state.streak}  ·  ${mult.toFixed(2).replace(/0$/, '')}x pts`,
      920, 41, 18, '#ffb454', 900);
  } else {
    text(ctx, '—', 920, 41, 18, DIM, 800);
  }
  // Clock (red pulse when Blitz runs low).
  label(ctx, state.mode === 'blitz' ? 'TIME LEFT' : state.mode === 'classic' ? 'TIME · PAR' : 'CLOCK',
    1064, 18);
  const lowTime = state.mode === 'blitz' && state.timeLeft <= 15 && state.screen === 'play';
  const clockColour = lowTime && Math.sin(state.now * 8) > 0 ? '#ff5d5d' : INK;
  const clock = state.mode === 'classic'
    ? `${state.clockText()} / ${formatClock(state.scene.par)}`
    : state.clockText();
  text(ctx, clock, 1064, 41, 21, clockColour, 900);
  // Pause + sound.
  button(ctx, buttons, 'pause', 1186, 12, 38, 38, state.paused ? '▶' : '❚❚', { size: 14 });
  button(ctx, buttons, 'sound', 1232, 12, 38, 38, state.soundOn ? '♪' : '∅', { size: 17 });
}

/** Little animated flame for the streak meter. */
export function drawFlame(ctx, x, y, s, t) {
  const wob = Math.sin(t * 11) * s * 0.14;
  const layers = [['#e85d26', 1], ['#f59a23', 0.68], ['#ffd166', 0.4]];
  for (const [colour, f] of layers) {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 1.5 * f);
    ctx.quadraticCurveTo(x + s * f + wob, y - s * 0.2 * f, x, y + s * 0.72 * f);
    ctx.quadraticCurveTo(x - s * f + wob, y - s * 0.2 * f, x, y - s * 1.5 * f);
    ctx.fillStyle = colour;
    ctx.fill();
  }
}

/**
 * Right sidebar during play: the big remaining counter, progress pips, the
 * found-label checklist (unfound entries stay "???"), hint stock and the
 * scene controls.
 */
export function drawSidebar(ctx, state, buttons) {
  card(ctx, SIDE.x, SIDE.y, SIDE.w, SIDE.h);
  const cx = SIDE.x + SIDE.w / 2;
  label(ctx, 'DIFFERENCES REMAINING', SIDE.x + 20, SIDE.y + 24);
  // The counter the whole game is about, huge.
  const pulse = 1 + Math.sin(state.now * 3) * 0.02;
  text(ctx, String(state.remaining), cx - 52, SIDE.y + 82, 76 * pulse,
    state.remaining === 0 ? MINT : GOLD, 900, 'center');
  text(ctx, 'TO FIND', cx + 44, SIDE.y + 70, 21, INK, 900, 'left');
  text(ctx, `${state.found.size} of ${state.scene.diffs.length} found`,
    cx + 44, SIDE.y + 96, 14, DIM, 700, 'left');
  // Progress pips.
  const total = state.scene.diffs.length;
  for (let i = 0; i < total; i++) {
    const px = SIDE.x + 34 + i * ((SIDE.w - 68) / (total - 1));
    ctx.beginPath();
    ctx.arc(px, SIDE.y + 132, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? MINT : 'rgba(184,174,214,0.25)';
    ctx.fill();
    if (i < state.found.size) {
      text(ctx, '✓', px, SIDE.y + 133, 12, '#12302a', 900, 'center');
    }
  }
  // Checklist of labels, revealed as differences are found.
  label(ctx, 'THE HUNT LIST', SIDE.x + 20, SIDE.y + 164);
  state.checklist.forEach((id, i) => {
    const y = SIDE.y + 190 + i * 33;
    const found = state.found.has(id);
    rr(ctx, SIDE.x + 16, y - 14, SIDE.w - 32, 28, 8);
    ctx.fillStyle = found ? 'rgba(94,230,184,0.13)' : 'rgba(184,174,214,0.07)';
    ctx.fill();
    text(ctx, found ? '✓' : '·', SIDE.x + 34, y + 1, 15,
      found ? MINT : DIM, 900, 'center');
    const labelText = found ? diffById(id).label : '? ? ?';
    text(ctx, truncate(ctx, labelText, SIDE.w - 78, 12.5), SIDE.x + 52, y + 1,
      12.5, found ? INK : DIM, found ? 700 : 800);
  });
  // Hint stock + controls.
  const by = SIDE.y + SIDE.h - 96;
  label(ctx, `HINTS  ${'●'.repeat(state.hintsLeft)}${'○'.repeat(RULES.hintsPerScene - state.hintsLeft)}`,
    SIDE.x + 20, by - 14, GOLD);
  button(ctx, buttons, 'hint', SIDE.x + 16, by, 132, 42,
    `Hint  −${RULES.hintCost}`, { disabled: state.hintsLeft <= 0, size: 15 });
  button(ctx, buttons, 'magnifier', SIDE.x + 158, by, 134, 42,
    state.magnifierOn ? 'Lens ON' : 'Lens  (M)', { active: state.magnifierOn, size: 15 });
  button(ctx, buttons, 'restart', SIDE.x + 16, by + 52, 132, 38, 'Restart', { size: 15 });
  button(ctx, buttons, 'map', SIDE.x + 158, by + 52, 134, 38, 'Scene map', { size: 15 });
}

/** Truncate text with an ellipsis to fit maxWidth at the given size. */
export function truncate(ctx, str, maxWidth, size) {
  font(ctx, size, 700);
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = str;
  while (out.length > 4 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

/**
 * Bottom strip during play: the latest message, accuracy/mistakes ledger,
 * streak window meter and the control reminders.
 */
export function drawBottomStrip(ctx, state) {
  card(ctx, BOTTOM.x, BOTTOM.y, BOTTOM.w, BOTTOM.h);
  const x = BOTTOM.x + 22;
  label(ctx, 'LANTERN KEEPER SAYS', x, BOTTOM.y + 24, GOLD);
  const msg = state.now < state.messageUntil ? state.message
    : 'Click either picture where the twins disagree.';
  text(ctx, truncate(ctx, msg, 700, 19), x, BOTTOM.y + 54, 19, INK, 700);
  // Ledger: mistakes, hints, accuracy, best streak.
  const ledger = [
    ['MISTAKES', String(state.mistakes)],
    ['HINTS USED', String(state.hintsUsed)],
    ['ACCURACY', `${Math.round(state.accuracy * 100)}%`],
    ['BEST STREAK', `x${Math.max(state.bestStreak, state.streak)}`],
    ['CAMPAIGN', `${state.totalScore + (state.screen === 'clear' ? 0 : state.score)} pts · ${state.totalStars}/18 ★`],
  ];
  ledger.forEach(([k, v], i) => {
    const lx = x + i * 196;
    label(ctx, k, lx, BOTTOM.y + 92);
    text(ctx, v, lx, BOTTOM.y + 116, 19, i === 4 ? GOLD : INK, 800);
  });
  // Streak window meter: how long the current streak stays alive.
  const mx = BOTTOM.x + BOTTOM.w - 262;
  label(ctx, 'STREAK WINDOW', mx, BOTTOM.y + 24);
  rr(ctx, mx, BOTTOM.y + 40, 238, 14, 7);
  ctx.fillStyle = 'rgba(184,174,214,0.2)';
  ctx.fill();
  if (state.streak > 0) {
    const left = Math.max(0, 1 - (state.now - state.lastFindAt) / RULES.streakWindow);
    rr(ctx, mx, BOTTOM.y + 40, 238 * left, 14, 7);
    ctx.fillStyle = left > 0.35 ? '#ffb454' : '#ff5d5d';
    ctx.fill();
  }
  text(ctx, 'H hint · M lens · P pause · arrows + Enter',
    mx, BOTTOM.y + 78, 12.5, DIM, 700);
  text(ctx, `Daily shuffle ${state.seed.replace('doubletake-', '')}`,
    mx, BOTTOM.y + 104, 12.5, DIM, 700);
}
