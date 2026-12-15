// Mouse and keyboard: clicks on either picture, hold-to-magnify, a mirrored
// keyboard crosshair, and shortcuts for hint / pause / scene jumping.
// Actions are supplied by main.js; this file only translates events.

import { VIEW_WIDTH, VIEW_HEIGHT } from './hud.js';
import { panelPointAt } from './render.js';
import { PANEL_WIDTH, PANEL_HEIGHT } from './scenes.js';
import { clamp } from './rng.js';

export function attachInput(canvas, app, actions) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event);
    app.mouse.x = point.x;
    app.mouse.y = point.y;
    const panel = panelPointAt(point.x, point.y);
    if (panel) app.lensPoint = panel;
  });

  canvas.addEventListener('pointerdown', (event) => {
    actions.unlockAudio();
    const point = toLogical(event);
    app.mouse.x = point.x;
    app.mouse.y = point.y;
    app.mouse.downAt = performance.now();
    app.mouse.downX = point.x;
    app.mouse.downY = point.y;
    const panel = panelPointAt(point.x, point.y);
    if (panel) app.lensPoint = panel;
  });

  canvas.addEventListener('pointerup', (event) => {
    const point = toLogical(event);
    const heldMs = performance.now() - (app.mouse.downAt || 0);
    const travelled = Math.hypot(point.x - app.mouse.downX, point.y - app.mouse.downY);
    app.mouse.downAt = 0;
    // A long hold was a magnifier look, not a guess.
    if (heldMs > 240 || travelled > 26) return;
    actions.clickAt(point.x, point.y);
  });

  canvas.addEventListener('pointerleave', () => {
    app.mouse.downAt = 0;
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    actions.unlockAudio();
    if (key === 'm') { app.lensKeyHeld = true; return; }
    if (event.repeat) {
      if (key.startsWith('arrow')) moveCrosshair(app, key, event.shiftKey ? 42 : 14);
      return;
    }
    if (key === 'h') actions.useHint();
    else if (key === 'p' || key === 'escape') actions.togglePause();
    else if (key === 'r') actions.restartScene();
    else if (key === 'n') actions.toggleMute();
    else if (key.startsWith('arrow')) moveCrosshair(app, key, event.shiftKey ? 42 : 14);
    else if (key === 'enter' || key === ' ') actions.crosshairClick();
    else if (/^[0-9]$/.test(key)) actions.jumpToScene(key === '0' ? 9 : Number(key) - 1);
  });

  window.addEventListener('keyup', (event) => {
    if (event.key.toLowerCase() === 'm') app.lensKeyHeld = false;
  });
}

function moveCrosshair(app, key, step) {
  if (app.screen !== 'play') return;
  if (!app.crosshair.active) {
    app.crosshair.active = true;
    app.crosshair.side = 'left';
    app.crosshair.x = PANEL_WIDTH / 2;
    app.crosshair.y = PANEL_HEIGHT / 2;
  }
  if (key === 'arrowleft') app.crosshair.x -= step;
  if (key === 'arrowright') app.crosshair.x += step;
  if (key === 'arrowup') app.crosshair.y -= step;
  if (key === 'arrowdown') app.crosshair.y += step;
  // Crossing the middle swaps which picture is "yours"; both stay mirrored.
  if (app.crosshair.x > PANEL_WIDTH) { app.crosshair.x = 8; app.crosshair.side = 'right'; }
  if (app.crosshair.x < 0) { app.crosshair.x = PANEL_WIDTH - 8; app.crosshair.side = 'left'; }
  app.crosshair.y = clamp(app.crosshair.y, 8, PANEL_HEIGHT - 8);
  app.lensPoint = { side: app.crosshair.side, x: app.crosshair.x, y: app.crosshair.y };
}
