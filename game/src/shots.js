// Screenshot staging: ?shot=cover|map|hard|clear freezes a real game state
// (real scene, real rings, real HUD) so screenshots show actual play.
// The clock is frozen; nothing here is reachable during normal play.

import { emptyProgress } from './state.js';

export function shotNameFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return ['cover', 'map', 'hard', 'clear'].includes(shot) ? shot : null;
}

export function stageShot(app, actions, shot) {
  app.frozen = true;
  app.time = 12.4;

  if (shot === 'map') {
    app.progress = emptyProgress(10);
    app.progress.stars = [3, 2, 3, 1, 2, 0, 0, 0, 0, 0];
    app.progress.best = [2840, 2310, 2950, 1640, 2080, 0, 0, 0, 0, 0];
    app.mode = 'classic';
    app.screen = 'map';
    return;
  }

  if (shot === 'cover') {
    // Lantern Market mid-hunt: 4 rings on both panels, 6 still hiding.
    actions.startScene(1, 'classic');
    for (const index of [0, 2, 4, 6]) app.run.found[index] = true;
    Object.assign(app.run, {
      foundCount: 4, score: 2450, streak: 2, bestStreak: 3,
      streakTimer: 5.2, mistakes: 1, clicks: 5, hintsLeft: 2,
      hintsUsed: 1, elapsed: 74,
    });
    return;
  }

  if (shot === 'hard') {
    // Caravan Oasis late-game: hint rings pulsing, magnifier over the liar.
    actions.startScene(8, 'blitz');
    for (const index of [0, 2, 5]) app.run.found[index] = true;
    Object.assign(app.run, {
      foundCount: 3, score: 1780, streak: 1, bestStreak: 2,
      streakTimer: 6.4, mistakes: 2, clicks: 5, hintsLeft: 1,
      hintsUsed: 2, elapsed: 96, timeLeft: 47,
    });
    app.hintIndex = 1;
    app.hintUntil = app.time + 60;
    app.lensHeld = true;
    app.lensPoint = { side: 'right', x: 318, y: 352 };
    return;
  }

  if (shot === 'clear') {
    actions.startScene(1, 'classic');
    app.run.found.fill(true);
    Object.assign(app.run, {
      foundCount: 10, score: 3410, streak: 4, bestStreak: 6,
      mistakes: 2, clicks: 12, hintsLeft: 2, hintsUsed: 1,
      elapsed: 108, finished: true, clearBonus: 170,
    });
    app.lastStars = 2;
    app.clearShownAt = app.time - 2;
    app.screen = 'clear';
  }
}
