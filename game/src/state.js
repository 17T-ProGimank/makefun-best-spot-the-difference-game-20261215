// Pure game rules: scoring, streaks, hints, timers, stars and unlocking.
// No DOM here, so tools/selftest.mjs can import and verify every number.

export const MODES = {
  cozy: { id: 'cozy', label: 'COZY', blurb: 'No clock. Just look.' },
  classic: { id: 'classic', label: 'CLASSIC', blurb: 'Beat par for a time bonus.' },
  blitz: { id: 'blitz', label: 'BLITZ', blurb: '120s. Find +6s, miss -5s.' },
};

export const FIND_POINTS = 200;
export const MISTAKE_PENALTY = 75;
export const HINT_COST = 150;
export const HINTS_PER_SCENE = 3;
export const STREAK_WINDOW_SECONDS = 8;
export const BLITZ_START_SECONDS = 120;
export const BLITZ_FIND_BONUS = 6;
export const BLITZ_MISTAKE_PENALTY = 5;

export function streakMultiplier(streak) {
  return Math.min(3, 1 + streak * 0.5);
}

export function createRun(sceneIndex, mode, differenceCount) {
  return {
    sceneIndex,
    mode,
    differenceCount,
    found: new Array(differenceCount).fill(false),
    foundCount: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    streakTimer: 0,
    mistakes: 0,
    clicks: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    elapsed: 0,
    timeLeft: mode === 'blitz' ? BLITZ_START_SECONDS : Infinity,
    finished: false,
    failed: false,
    clearBonus: 0,
  };
}

export function remainingCount(run) {
  return run.differenceCount - run.foundCount;
}

export function accuracyPercent(run) {
  if (run.clicks === 0) return 100;
  return Math.round((run.foundCount / run.clicks) * 100);
}

// Returns the points earned, or 0 when that difference was already found.
export function applyFind(run, differenceIndex) {
  if (run.finished || run.found[differenceIndex]) return 0;
  const points = Math.round(FIND_POINTS * streakMultiplier(run.streak));
  run.found[differenceIndex] = true;
  run.foundCount += 1;
  run.clicks += 1;
  run.score += points;
  run.streak += 1;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  run.streakTimer = STREAK_WINDOW_SECONDS;
  if (run.mode === 'blitz') run.timeLeft += BLITZ_FIND_BONUS;
  if (run.foundCount >= run.differenceCount) run.finished = true;
  return points;
}

export function applyMistake(run) {
  if (run.finished) return 0;
  run.clicks += 1;
  run.mistakes += 1;
  run.streak = 0;
  run.streakTimer = 0;
  run.score = Math.max(0, run.score - MISTAKE_PENALTY);
  if (run.mode === 'blitz') run.timeLeft -= BLITZ_MISTAKE_PENALTY;
  return MISTAKE_PENALTY;
}

// Spend a hint: returns the index of a still-hidden difference, or -1.
export function applyHint(run, random = Math.random) {
  if (run.finished || run.hintsLeft <= 0) return -1;
  const hidden = [];
  run.found.forEach((isFound, index) => { if (!isFound) hidden.push(index); });
  if (hidden.length === 0) return -1;
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.score = Math.max(0, run.score - HINT_COST);
  return hidden[Math.floor(random() * hidden.length)];
}

export function tickRun(run, deltaSeconds) {
  if (run.finished || run.failed) return;
  run.elapsed += deltaSeconds;
  if (run.streak > 0) {
    run.streakTimer -= deltaSeconds;
    if (run.streakTimer <= 0) run.streak = 0;
  }
  if (run.mode === 'blitz') {
    run.timeLeft -= deltaSeconds;
    if (run.timeLeft <= 0) {
      run.timeLeft = 0;
      run.failed = true;
      run.finished = true;
    }
  }
}

// Classic mode pays for finishing under par; other modes pay nothing extra.
export function applyClearBonus(run, parSeconds) {
  if (run.mode !== 'classic' || run.failed) return 0;
  run.clearBonus = Math.max(0, Math.round((parSeconds - run.elapsed) * 5));
  run.score += run.clearBonus;
  return run.clearBonus;
}

export function starsForRun(run) {
  if (run.failed || run.foundCount < run.differenceCount) return 0;
  if (run.mistakes <= 1 && run.hintsUsed === 0) return 3;
  if (run.mistakes <= 4 && run.hintsUsed <= 1) return 2;
  return 1;
}

// Progress shape: { stars: [0..3 per scene], best: [score per scene] }
export function emptyProgress(sceneCount) {
  return { stars: new Array(sceneCount).fill(0), best: new Array(sceneCount).fill(0) };
}

export function isSceneUnlocked(progress, sceneIndex) {
  if (sceneIndex === 0) return true;
  return progress.stars[sceneIndex - 1] > 0;
}

export function recordClear(progress, sceneIndex, stars, score) {
  progress.stars[sceneIndex] = Math.max(progress.stars[sceneIndex], stars);
  progress.best[sceneIndex] = Math.max(progress.best[sceneIndex], score);
  return progress;
}

export function totalStars(progress) {
  return progress.stars.reduce((sum, value) => sum + value, 0);
}

export function formatClock(totalSeconds) {
  if (!Number.isFinite(totalSeconds)) return '--:--';
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}
