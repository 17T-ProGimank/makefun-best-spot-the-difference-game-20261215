// Heads-up display and menus: the dense header with the giant LEFT counter,
// the checklist strip, the campaign map, and the clear / pause overlays.
// Buttons register themselves into app.buttons each frame for input.js.

import { SCENES, PANEL_WIDTH, PANEL_HEIGHT, buildSceneElements, parForScene, TOTAL_STARS } from './scenes.js';
import { drawPanelPicture } from './draw.js';
import {
  MODES, remainingCount, accuracyPercent, streakMultiplier,
  formatClock, isSceneUnlocked, totalStars, STREAK_WINDOW_SECONDS,
} from './state.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const PANEL_Y = 100;
export const LEFT_PANEL_X = 14;
export const RIGHT_PANEL_X = 654;

const INK = '#f7f3e8';
const DIM = '#b9b3d6';
const AMBER = '#ffb703';
const LIME = '#a3e635';

export function setFont(ctx, size, weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, 'Segoe UI', Roboto, sans-serif`;
}

export function drawText(ctx, text, x, y, size, color = INK, align = 'left', weight = 800) {
  setFont(ctx, size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function roundedRectPath(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

export function drawButton(ctx, app, id, x, y, width, height, label, options = {}) {
  const hovered = app.mouse.x >= x && app.mouse.x <= x + width
    && app.mouse.y >= y && app.mouse.y <= y + height;
  const fill = options.active ? '#ffb703' : hovered ? '#4a3f7d' : '#342c5c';
  roundedRectPath(ctx, x, y, width, height, 12);
  ctx.fillStyle = options.disabled ? '#2a2547' : fill;
  ctx.fill();
  ctx.strokeStyle = options.active ? '#ffe29a' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawText(ctx, label, x + width / 2, y + height / 2 + 1, options.fontSize || 21,
    options.disabled ? '#7d76a3' : options.active ? '#2c1f14' : INK, 'center', 900);
  if (!options.disabled) app.buttons.push({ id, x, y, width, height });
}

function drawBackdropGlow(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, '#1d1b4b');
  gradient.addColorStop(0.55, '#2a2358');
  gradient.addColorStop(1, '#171233');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % VIEW_WIDTH;
    const y = (i * 97) % VIEW_HEIGHT;
    ctx.fillStyle = `rgba(255,230,170,${0.1 + (i % 4) * 0.05})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawScreenBackground(ctx) {
  drawBackdropGlow(ctx);
}

function drawProgressPips(ctx, run, x, y) {
  for (let i = 0; i < run.differenceCount; i++) {
    const pipX = x + i * 27;
    ctx.beginPath();
    ctx.arc(pipX, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = run.found[i] ? LIME : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.strokeStyle = run.found[i] ? '#ecfccb' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (run.found[i]) drawText(ctx, '✓', pipX, y + 1, 12, '#1d2b0a', 'center', 900);
  }
}

function drawStreakMeter(ctx, run, x, y, width) {
  roundedRectPath(ctx, x, y, width, 10, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  const fraction = Math.max(0, Math.min(1, run.streakTimer / STREAK_WINDOW_SECONDS));
  if (run.streak > 0 && fraction > 0) {
    roundedRectPath(ctx, x, y, width * fraction, 10, 5);
    ctx.fillStyle = '#fb7185';
    ctx.fill();
  }
}

export function drawPlayHeader(ctx, app) {
  const run = app.run;
  const def = SCENES[app.sceneIndex];
  const left = remainingCount(run);

  drawText(ctx, `SCENE ${app.sceneIndex + 1}/10 · ${MODES[run.mode].label}${app.daily ? ' · DAILY' : ''}`,
    16, 22, 19, AMBER, 'left', 900);
  drawText(ctx, def.name.toUpperCase(), 16, 52, 36, INK, 'left', 900);
  drawProgressPips(ctx, run, 26, 82);

  // The giant counter the whole game is about.
  roundedRectPath(ctx, 452, 6, 376, 86, 18);
  const pill = ctx.createLinearGradient(452, 6, 828, 92);
  pill.addColorStop(0, '#ffb703');
  pill.addColorStop(1, '#fb8500');
  ctx.fillStyle = pill;
  ctx.fill();
  ctx.strokeStyle = '#ffe29a';
  ctx.lineWidth = 3;
  ctx.stroke();
  drawText(ctx, `${left} LEFT`, 640, 40, 58, '#2c1f14', 'center', 900);
  drawText(ctx, `${run.foundCount} of ${run.differenceCount} found`, 640, 76, 22, '#5c3a10', 'center', 900);

  const rightX = 848;
  drawText(ctx, 'SCORE', rightX, 20, 17, DIM, 'left', 900);
  drawText(ctx, run.score.toLocaleString('en-US'), rightX + 74, 22, 32, INK, 'left', 900);
  const multiplier = streakMultiplier(run.streak);
  drawText(ctx, `STREAK ×${multiplier.toFixed(1)}`, rightX + 238, 20, 21,
    run.streak >= 2 ? '#fb7185' : DIM, 'left', 900);
  drawStreakMeter(ctx, run, rightX + 238, 34, 150);

  const clockLabel = run.mode === 'blitz' ? 'TIME LEFT' : run.mode === 'classic' ? 'CLOCK / PAR' : 'CLOCK';
  const clockValue = run.mode === 'blitz'
    ? formatClock(run.timeLeft)
    : run.mode === 'classic'
      ? `${formatClock(run.elapsed)} / ${formatClock(parForScene(app.sceneIndex))}`
      : `${formatClock(run.elapsed)} · COZY`;
  drawText(ctx, clockLabel, rightX, 58, 16, DIM, 'left', 900);
  drawText(ctx, clockValue, rightX + 104, 60, 27,
    run.mode === 'blitz' && run.timeLeft < 20 ? '#fb7185' : INK, 'left', 900);
  drawText(ctx, `ACC ${accuracyPercent(run)}%`, rightX + 300, 60, 21, INK, 'left', 900);
  const hintDots = '●'.repeat(run.hintsLeft) + '○'.repeat(3 - run.hintsLeft);
  drawText(ctx, `HINTS ${hintDots}`, rightX, 84, 19, AMBER, 'left', 900);
  drawText(ctx, `MISS ${run.mistakes}`, rightX + 168, 84, 19, DIM, 'left', 900);
  drawText(ctx, `BEST ×${streakMultiplier(run.bestStreak).toFixed(1)}`, rightX + 286, 84, 19, DIM, 'left', 900);
}

export function drawChecklistAndButtons(ctx, app) {
  const run = app.run;
  const def = SCENES[app.sceneIndex];
  const chipWidth = 192;
  const chipHeight = 52;
  def.differences.forEach((difference, index) => {
    const col = index % 5;
    const row = Math.floor(index / 5);
    const x = 14 + col * (chipWidth + 8);
    const y = 672 + row * (chipHeight + 8);
    const isFound = run.found[index];
    roundedRectPath(ctx, x, y, chipWidth, chipHeight, 12);
    ctx.fillStyle = isFound ? '#365314' : '#241d4d';
    ctx.fill();
    ctx.strokeStyle = isFound ? LIME : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (isFound) {
      drawText(ctx, '✓', x + 20, y + chipHeight / 2, 26, LIME, 'center', 900);
      let fontSize = 18;
      setFont(ctx, fontSize, 800);
      while (ctx.measureText(difference.label).width > chipWidth - 48 && fontSize > 12) {
        fontSize -= 1;
        setFont(ctx, fontSize, 800);
      }
      drawText(ctx, difference.label, x + 38, y + chipHeight / 2, fontSize, '#ecfccb', 'left', 800);
    } else {
      drawText(ctx, `${index + 1}`, x + 20, y + chipHeight / 2, 18, DIM, 'center', 900);
      drawText(ctx, '? ? ?', x + chipWidth / 2 + 12, y + chipHeight / 2, 24, '#8f88b8', 'center', 900);
    }
  });

  drawButton(ctx, app, 'hint', 1014, 672, 122, 52, `HINT −150`, { fontSize: 19, disabled: run.hintsLeft <= 0 });
  drawButton(ctx, app, 'pause', 1144, 672, 122, 52, 'PAUSE', { fontSize: 19 });
  drawButton(ctx, app, 'lens', 1014, 732, 122, 52, 'LENS 🔍', { fontSize: 19, active: app.lensHeld });
  drawButton(ctx, app, 'map', 1144, 732, 122, 52, 'MAP', { fontSize: 19 });
}

const mapPreviewCache = new Map();
function mapPreviewElements(sceneIndex) {
  if (!mapPreviewCache.has(sceneIndex)) {
    mapPreviewCache.set(sceneIndex, buildSceneElements(sceneIndex, 12345));
  }
  return mapPreviewCache.get(sceneIndex);
}

function drawStars(ctx, x, y, earned, size = 30) {
  for (let i = 0; i < 3; i++) {
    drawText(ctx, '★', x + i * (size + 6), y, size, i < earned ? AMBER : 'rgba(255,255,255,0.22)', 'center', 900);
  }
}

export function drawCampaignMap(ctx, app) {
  drawScreenBackground(ctx);
  drawText(ctx, '🏮 DOUBLETAKE 🏮', VIEW_WIDTH / 2, 48, 62, INK, 'center', 900);
  drawText(ctx, 'The Twin Lanterns — 10 scenes · 100 lies · one of each picture is lying',
    VIEW_WIDTH / 2, 92, 25, DIM, 'center', 700);
  drawText(ctx, `★ ${totalStars(app.progress)}/${TOTAL_STARS}`, 1256, 44, 30, AMBER, 'right', 900);

  const modeIds = Object.keys(MODES);
  modeIds.forEach((modeId, i) => {
    drawButton(ctx, app, `mode-${modeId}`, 290 + i * 196, 114, 184, 48,
      MODES[modeId].label, { active: app.mode === modeId, fontSize: 22 });
  });
  drawButton(ctx, app, 'daily', 886, 114, 184, 48, app.daily ? 'DAILY ✓' : 'DAILY', { active: app.daily, fontSize: 22 });
  drawText(ctx, MODES[app.mode].blurb, VIEW_WIDTH / 2, 178, 19, DIM, 'center', 700);

  const cardWidth = 244;
  const cardHeight = 238;
  SCENES.forEach((def, index) => {
    const col = index % 5;
    const row = Math.floor(index / 5);
    const x = 14 + col * (cardWidth + 8);
    const y = 196 + row * (cardHeight + 12);
    const unlocked = isSceneUnlocked(app.progress, index);
    roundedRectPath(ctx, x, y, cardWidth, cardHeight, 16);
    ctx.fillStyle = '#241d4d';
    ctx.fill();
    ctx.strokeStyle = unlocked ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    roundedRectPath(ctx, x + 8, y + 8, cardWidth - 16, 138, 12);
    ctx.clip();
    ctx.translate(x + 8, y + 8);
    ctx.scale((cardWidth - 16) / PANEL_WIDTH, (cardWidth - 16) / PANEL_WIDTH);
    drawPanelPicture(ctx, index, mapPreviewElements(index), 'left');
    ctx.restore();
    void PANEL_HEIGHT;

    let nameSize = 22;
    setFont(ctx, nameSize, 900);
    while (ctx.measureText(`${index + 1}. ${def.name}`).width > cardWidth - 24 && nameSize > 14) {
      nameSize -= 1;
      setFont(ctx, nameSize, 900);
    }
    drawText(ctx, `${index + 1}. ${def.name}`, x + 14, y + 166, nameSize, unlocked ? INK : DIM, 'left', 900);
    if (unlocked) {
      drawStars(ctx, x + 28, y + 198, app.progress.stars[index], 23);
      drawText(ctx, `10 lies · par ${formatClock(parForScene(index))}`, x + 108, y + 198, 16, DIM, 'left', 700);
      if (app.progress.best[index] > 0) {
        drawText(ctx, `best ${app.progress.best[index].toLocaleString('en-US')}`, x + 14, y + 224, 16, AMBER, 'left', 800);
      }
    }
    if (!unlocked) {
      roundedRectPath(ctx, x, y, cardWidth, cardHeight, 16);
      ctx.fillStyle = 'rgba(16,12,40,0.62)';
      ctx.fill();
      drawText(ctx, '🔒', x + cardWidth / 2, y + 84, 52, INK, 'center', 900);
      drawText(ctx, 'Clear the scene before', x + cardWidth / 2, y + 204, 18, DIM, 'center', 800);
    } else {
      app.buttons.push({ id: `scene-${index}`, x, y, width: cardWidth, height: cardHeight });
    }
  });

  drawText(ctx, 'Click a scene (or press 1–9, 0) · H hint · hold M or mouse for magnifier · arrows + Enter crosshair · P pause',
    VIEW_WIDTH / 2, 712 + 62, 20, DIM, 'center', 700);
}

function drawOverlayPanel(ctx, width, height) {
  ctx.fillStyle = 'rgba(12,9,34,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const x = (VIEW_WIDTH - width) / 2;
  const y = (VIEW_HEIGHT - height) / 2;
  roundedRectPath(ctx, x, y, width, height, 24);
  const gradient = ctx.createLinearGradient(x, y, x, y + height);
  gradient.addColorStop(0, '#342c5c');
  gradient.addColorStop(1, '#241d4d');
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 3;
  ctx.stroke();
  return { x, y };
}

export function drawClearOverlay(ctx, app) {
  const run = app.run;
  const { x, y } = drawOverlayPanel(ctx, 600, 566);
  drawText(ctx, '🎉 SCENE CLEAR!', VIEW_WIDTH / 2, y + 56, 48, AMBER, 'center', 900);
  drawText(ctx, SCENES[app.sceneIndex].name, VIEW_WIDTH / 2, y + 102, 28, INK, 'center', 800);
  const pop = app.frozen ? 1 : Math.min(1, (app.time - app.clearShownAt) * 2.2);
  drawStars(ctx, VIEW_WIDTH / 2 - 66, y + 158, app.lastStars, Math.round(30 + 26 * pop));

  const rows = [
    ['Differences found', `${run.foundCount} / ${run.differenceCount}`],
    ['Best streak', `×${streakMultiplier(run.bestStreak).toFixed(1)} (${run.bestStreak} in a row)`],
    ['Accuracy', `${accuracyPercent(run)}% · ${run.mistakes} misses`],
    ['Hints used', `${run.hintsUsed}`],
    ['Time', run.mode === 'classic'
      ? `${formatClock(run.elapsed)} (par ${formatClock(parForScene(app.sceneIndex))})`
      : formatClock(run.elapsed)],
  ];
  if (run.clearBonus > 0) rows.push(['Under-par bonus', `+${run.clearBonus.toLocaleString('en-US')}`]);
  rows.forEach(([label, value], i) => {
    const rowY = y + 208 + i * 34;
    drawText(ctx, label, x + 64, rowY, 22, DIM, 'left', 700);
    drawText(ctx, value, x + 536, rowY, 22, INK, 'right', 900);
  });
  const scoreY = y + 208 + rows.length * 34 + 16;
  drawText(ctx, `SCORE  ${run.score.toLocaleString('en-US')}`, VIEW_WIDTH / 2, scoreY, 40, LIME, 'center', 900);

  const buttonY = y + 566 - 76;
  const hasNext = app.sceneIndex < SCENES.length - 1;
  if (hasNext) drawButton(ctx, app, 'next', x + 36, buttonY, 196, 56, 'NEXT ▶', { active: true, fontSize: 23 });
  drawButton(ctx, app, 'replay', x + (hasNext ? 248 : 120), buttonY, 150, 56, 'REPLAY', { fontSize: 21 });
  drawButton(ctx, app, 'map', x + (hasNext ? 414 : 330), buttonY, 150, 56, 'MAP', { fontSize: 21 });
}

export function drawFailedOverlay(ctx, app) {
  const { x, y } = drawOverlayPanel(ctx, 560, 420);
  drawText(ctx, '⏰ TIME UP!', VIEW_WIDTH / 2, y + 70, 50, '#fb7185', 'center', 900);
  drawText(ctx, `${remainingCount(app.run)} lies still hiding in ${SCENES[app.sceneIndex].name}`,
    VIEW_WIDTH / 2, y + 128, 24, INK, 'center', 800);
  drawText(ctx, `Found ${app.run.foundCount} of ${app.run.differenceCount} · score ${app.run.score.toLocaleString('en-US')}`,
    VIEW_WIDTH / 2, y + 172, 24, DIM, 'center', 700);
  drawText(ctx, 'Blitz tip: finds add +6s, misses cost −5s.', VIEW_WIDTH / 2, y + 216, 21, DIM, 'center', 700);
  drawButton(ctx, app, 'retry', x + 70, y + 300, 196, 58, 'RETRY', { active: true, fontSize: 24 });
  drawButton(ctx, app, 'map', x + 294, y + 300, 196, 58, 'MAP', { fontSize: 24 });
}

export function drawPauseOverlay(ctx, app) {
  const { x, y } = drawOverlayPanel(ctx, 560, 470);
  drawText(ctx, '⏸ PAUSED', VIEW_WIDTH / 2, y + 62, 46, INK, 'center', 900);
  const lines = [
    'Click either picture where it lies.',
    'H — hint (−150) · hold M / mouse — magnifier',
    'Arrows + Enter — keyboard crosshair',
    'Streaks multiply finds up to ×3.0.',
    'Wrong clicks cost −75 and break the streak.',
  ];
  lines.forEach((lineText, i) => {
    drawText(ctx, lineText, VIEW_WIDTH / 2, y + 124 + i * 36, 22, DIM, 'center', 700);
  });
  drawButton(ctx, app, 'resume', x + 52, y + 356, 150, 56, 'RESUME', { active: true, fontSize: 21 });
  drawButton(ctx, app, 'restart', x + 216, y + 356, 150, 56, 'RESTART', { fontSize: 21 });
  drawButton(ctx, app, 'map', x + 380, y + 356, 128, 56, 'MAP', { fontSize: 21 });
}
