// shots.js — deterministic screenshot staging. Opening the game with
// ?shot=cover|map|hard|clear freezes the clock and arranges a real game
// state through the same state functions a player drives (startScene,
// registerFind, useHint), so each screenshot is an honest render of the
// game mid-hunt — markers, counter, checklist and all. No shot code draws
// anything itself; it only sets up state and a virtual cursor.

import { PANEL } from './hud.js';

/** Scene-space point -> view coordinates on a panel (for the fake cursor). */
function viewPoint(sceneX, sceneY, panel) {
  const px = panel === 0 ? PANEL.leftX : PANEL.rightX;
  return {
    x: px + (sceneX / 1000) * PANEL.w,
    y: PANEL.y + (sceneY / 1000) * PANEL.h,
    panel,
  };
}

/** Find differences by id through the real scoring path. */
function findByIds(state, ids) {
  for (const id of ids) {
    const diff = state.scene.diffs.find((d) => d.id === id);
    if (diff) state.registerFind(diff);
  }
}

/**
 * Stage a named shot. Returns a view override {mouse, mouseDown, crosshair,
 * shakePanel} for the renderer, or null when no shot was requested.
 * The caller freezes state.now so timers, pulses and water hold still.
 */
export function stageShot(state, name) {
  if (name === 'cover') {
    // Night market mid-hunt: three found, five to go, streak alive.
    state.unlocked = 6;
    state.stars = [3, 2, 0, 0, 0, 0];
    state.totalScore = 1450;
    state.startScene(1, 'classic');
    state.elapsed = 74;
    state.now = 120;
    state.lastFindAt = 118.4;
    findByIds(state, ['m-lantern', 'm-moon', 'm-cat']);
    state.streak = 3;
    state.bestStreak = 3;
    state.lastFindAt = 119.2;
    state.say('Found it! A cat arrived to supervise the market. 5 to go.', 60);
    return { mouse: viewPoint(640, 560, 0), mouseDown: false, crosshair: null, shakePanel: null };
  }
  if (name === 'map') {
    // Campaign map: three scenes lit, stars banked, Classic selected.
    state.unlocked = 4;
    state.stars = [3, 2, 1, 0, 0, 0];
    state.totalScore = 3980;
    state.mode = 'classic';
    state.screen = 'map';
    state.now = 90;
    return { mouse: { x: -100, y: -100, panel: null }, mouseDown: false, crosshair: null, shakePanel: null };
  }
  if (name === 'hard') {
    // Undersea garden in Blitz: lens up, hint ring converging, clock low.
    state.unlocked = 6;
    state.stars = [3, 3, 2, 2, 1, 0];
    state.totalScore = 6120;
    state.startScene(5, 'blitz');
    state.now = 200;
    state.elapsed = 63;
    findByIds(state, ['u-fish', 'u-starfish']);
    state.timeLeft = 42;
    state.streak = 2;
    state.bestStreak = 2;
    state.lastFindAt = 198.8;
    state.useHint();
    state.hintUntil = 260;
    state.magnifierOn = true;
    state.say('Hint: watch the shrinking ring…', 60);
    return {
      mouse: viewPoint(722, 800, 1),
      mouseDown: false,
      crosshair: null,
      shakePanel: null,
    };
  }
  if (name === 'clear') {
    // Harbor cleared: full report over panels ringed with all eight finds.
    state.unlocked = 6;
    state.stars = [0, 0, 0, 0, 0, 0];
    state.startScene(0, 'classic');
    state.now = 300;
    state.elapsed = 118;
    state.mistakes = 1;
    findByIds(state, state.scene.diffs.map((d) => d.id));
    state.now = 300;
    return { mouse: { x: -100, y: -100, panel: null }, mouseDown: false, crosshair: null, shakePanel: null };
  }
  return null;
}
