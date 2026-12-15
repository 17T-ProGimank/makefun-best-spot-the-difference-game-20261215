// Frame rendering for the play screen: twin panels, found rings on both
// pictures, hint pulses, wrong-click marks, particles, the magnifier lens
// and the keyboard crosshair. Menus and the header live in hud.js.

import { SCENES, PANEL_WIDTH, PANEL_HEIGHT, heroVariant } from './scenes.js';
import { drawPanelPicture } from './draw.js';
import {
  VIEW_WIDTH, VIEW_HEIGHT, PANEL_Y, LEFT_PANEL_X, RIGHT_PANEL_X,
  drawScreenBackground, drawPlayHeader, drawChecklistAndButtons,
  drawCampaignMap, drawClearOverlay, drawFailedOverlay, drawPauseOverlay,
  drawText,
} from './hud.js';

export function panelOrigin(side) {
  return { x: side === 'left' ? LEFT_PANEL_X : RIGHT_PANEL_X, y: PANEL_Y };
}

// Which panel a screen point is over, and where inside it (panel space).
export function panelPointAt(screenX, screenY) {
  for (const side of ['left', 'right']) {
    const origin = panelOrigin(side);
    const x = screenX - origin.x;
    const y = screenY - origin.y;
    if (x >= 0 && x <= PANEL_WIDTH && y >= 0 && y <= PANEL_HEIGHT) {
      return { side, x, y };
    }
  }
  return null;
}

function drawFoundRing(ctx, x, y, radius, time, index) {
  const pulse = 1 + Math.sin(time * 3 + index) * 0.03;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.beginPath();
  ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,40,10,0.55)';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#a3e635';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius - 6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Check badge on the ring's shoulder.
  const badgeX = radius * 0.72;
  const badgeY = -radius * 0.72;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#65a30d';
  ctx.fill();
  ctx.strokeStyle = '#ecfccb';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  drawText(ctx, '✓', badgeX, badgeY + 1, 17, '#ffffff', 'center', 900);
  ctx.restore();
}

function drawHintRing(ctx, x, y, radius, time) {
  const wave = (time * 1.6) % 1;
  for (let i = 0; i < 2; i++) {
    const phase = (wave + i * 0.5) % 1;
    ctx.beginPath();
    ctx.arc(x, y, radius * (0.55 + phase * 0.75), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,183,3,${0.95 - phase * 0.8})`;
    ctx.lineWidth = 6 - phase * 3;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.5, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawWrongMark(ctx, mark, time) {
  const age = time - mark.at;
  if (age > 0.9) return;
  const alpha = 1 - age / 0.9;
  const origin = panelOrigin(mark.side);
  const x = origin.x + mark.x;
  const y = origin.y + mark.y;
  const arm = 20 + age * 14;
  ctx.strokeStyle = `rgba(244,63,94,${alpha})`;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - arm, y - arm);
  ctx.lineTo(x + arm, y + arm);
  ctx.moveTo(x + arm, y - arm);
  ctx.lineTo(x - arm, y + arm);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, arm + 12, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(244,63,94,${alpha * 0.6})`;
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawParticles(ctx, app) {
  for (const particle of app.particles) {
    const age = app.time - particle.at;
    if (age < 0 || age > particle.life) continue;
    const t = age / particle.life;
    const x = particle.x + particle.vx * age;
    const y = particle.y + particle.vy * age + 130 * age * age;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(x, y, particle.size * (1 - t * 0.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPopups(ctx, app) {
  for (const popup of app.popups) {
    const age = app.time - popup.at;
    if (age < 0 || age > 1.25) continue;
    const rise = age * 54;
    ctx.globalAlpha = Math.min(1, 1.6 - age * 1.3);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 6;
    drawText(ctx, popup.text, popup.x, popup.y - rise, popup.size || 34, popup.color, 'center', 900);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawCrosshair(ctx, app) {
  if (!app.crosshair.active) return;
  for (const side of ['left', 'right']) {
    const origin = panelOrigin(side);
    const x = origin.x + app.crosshair.x;
    const y = origin.y + app.crosshair.y;
    ctx.strokeStyle = side === app.crosshair.side ? '#ffb703' : 'rgba(255,183,3,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 34, y);
    ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y);
    ctx.lineTo(x + 34, y);
    ctx.moveTo(x, y - 34);
    ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12);
    ctx.lineTo(x, y + 34);
    ctx.stroke();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The magnifier: a 2.1x lens over one picture, a mirrored dot on its twin.
function drawMagnifier(ctx, app) {
  if (!app.lensHeld || !app.lensPoint) return;
  const { side, x, y } = app.lensPoint;
  const origin = panelOrigin(side);
  const centreX = origin.x + x;
  const centreY = origin.y + y;
  const lensRadius = 118;
  const zoom = 2.1;

  // Mirrored marker on the other panel.
  const twinOrigin = panelOrigin(side === 'left' ? 'right' : 'left');
  ctx.beginPath();
  ctx.arc(twinOrigin.x + x, twinOrigin.y + y, 16, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.arc(twinOrigin.x + x, twinOrigin.y + y, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(centreX, centreY, lensRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#1d1b4b';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(centreX, centreY, lensRadius - 4, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(centreX, centreY);
  ctx.scale(zoom, zoom);
  ctx.translate(-x, -y);
  drawPanelPicture(ctx, app.sceneIndex, app.elements, side);
  // Found rings stay visible through the glass.
  const def = SCENES[app.sceneIndex];
  def.differences.forEach((difference, index) => {
    if (!app.run.found[index]) return;
    const variant = heroVariant(difference, side);
    ctx.beginPath();
    ctx.arc(variant.x, variant.y, Math.max(28, variant.size * 0.62), 0, Math.PI * 2);
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  });
  ctx.restore();

  ctx.beginPath();
  ctx.arc(centreX, centreY, lensRadius, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(centreX, centreY, lensRadius - 8, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Handle and glass glint.
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(centreX + lensRadius * 0.7, centreY + lensRadius * 0.7);
  ctx.lineTo(centreX + lensRadius * 1.18, centreY + lensRadius * 1.18);
  ctx.stroke();
  ctx.save();
  ctx.translate(centreX - lensRadius * 0.42, centreY - lensRadius * 0.48);
  ctx.rotate(-0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.30)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawText(ctx, '2.1×', centreX, centreY + lensRadius - 24, 21, '#2c1f14', 'center', 900);
}

function drawPlayScreen(ctx, app) {
  drawScreenBackground(ctx);
  drawPlayHeader(ctx, app);
  const shake = app.time < app.shakeUntil
    ? Math.sin(app.time * 90) * 6 * (app.shakeUntil - app.time)
    : 0;
  const def = SCENES[app.sceneIndex];

  for (const side of ['left', 'right']) {
    const origin = panelOrigin(side);
    ctx.save();
    ctx.translate(origin.x + shake, origin.y);
    drawPanelPicture(ctx, app.sceneIndex, app.elements, side);
    ctx.restore();
    // Side labels so players can say "top of the right one".
    drawText(ctx, side === 'left' ? 'ORIGINAL' : 'THE LIAR', origin.x + 16, origin.y + 24, 19,
      'rgba(255,255,255,0.92)', 'left', 900);
  }

  // Rings and marks sit above both pictures, mirrored per side.
  def.differences.forEach((difference, index) => {
    for (const side of ['left', 'right']) {
      const origin = panelOrigin(side);
      const variant = heroVariant(difference, side);
      const radius = Math.max(30, variant.size * 0.62);
      if (app.run.found[index]) {
        drawFoundRing(ctx, origin.x + variant.x + shake, origin.y + variant.y, radius, app.time, index);
      } else if (app.hintIndex === index && app.time < app.hintUntil) {
        drawHintRing(ctx, origin.x + variant.x, origin.y + variant.y, radius + 14, app.time);
      }
    }
  });

  for (const mark of app.wrongMarks) drawWrongMark(ctx, mark, app.time);
  drawCrosshair(ctx, app);
  drawParticles(ctx, app);
  drawChecklistAndButtons(ctx, app);
  drawMagnifier(ctx, app);
  drawPopups(ctx, app);

  if (app.message && app.time < app.messageUntil) {
    const width = 620;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (app.messageUntil - app.time) * 2);
    ctx.beginPath();
    ctx.roundRect((VIEW_WIDTH - width) / 2, PANEL_Y + PANEL_HEIGHT - 64, width, 48, 14);
    ctx.fillStyle = 'rgba(20,16,48,0.88)';
    ctx.fill();
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText(ctx, app.message, VIEW_WIDTH / 2, PANEL_Y + PANEL_HEIGHT - 40, 24, '#ffe29a', 'center', 900);
    ctx.restore();
  }
}

export function renderFrame(ctx, app) {
  app.buttons = [];
  if (app.screen === 'map') {
    drawCampaignMap(ctx, app);
    return;
  }
  drawPlayScreen(ctx, app);
  if (app.screen === 'clear') drawClearOverlay(ctx, app);
  else if (app.screen === 'failed') drawFailedOverlay(ctx, app);
  else if (app.paused) drawPauseOverlay(ctx, app);
  void VIEW_HEIGHT;
}
