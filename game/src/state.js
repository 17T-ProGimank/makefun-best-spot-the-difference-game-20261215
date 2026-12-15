// state.js — DOUBLETAKE's rules, with no DOM and no canvas: screens, modes,
// scoring, streaks, hints, mistakes, stars and campaign progress. Keeping
// the rules pure lets tools/selftest.mjs exercise them headlessly, and the
// renderer/input layers stay thin shells around this state.

import { SCENES, sceneAt } from './scenes.js';
import { dailySeed, makeRng, shuffled } from './rng.js';

export const MODES = {
  cozy: {
    id: 'cozy', name: 'Cozy', blurb: 'No clock. Just the hunt.',
    timed: false, countdown: false,
  },
  classic: {
    id: 'classic', name: 'Classic', blurb: 'Beat the par for a bonus.',
    timed: true, countdown: false,
  },
  blitz: {
    id: 'blitz', name: 'Blitz', blurb: '90s. Finds buy time.',
    timed: true, countdown: true,
  },
};

export const RULES = {
  basePoints: 100,       // per difference found, before the streak multiplier
  streakWindow: 8,       // seconds between finds that keep a streak alive
  streakStep: 0.25,      // multiplier added per streak link
  streakCap: 3,          // highest multiplier
  mistakePenalty: 75,    // points lost per wrong click
  hintCost: 150,         // points per hint
  hintsPerScene: 3,
  blitzStart: 90,        // seconds on the Blitz clock
  blitzFindBonus: 6,     // seconds per find in Blitz
  blitzMistakeCost: 5,   // seconds per mistake in Blitz
  parBonusPerSecond: 5,  // Classic: points per second under par
};

/** Streak multiplier for a streak of `streak` consecutive quick finds. */
export function streakMultiplier(streak) {
  if (streak <= 1) return 1;
  return Math.min(RULES.streakCap, 1 + RULES.streakStep * (streak - 1));
}

/** Points a find is worth at a given streak length. */
export function findPoints(streak) {
  return Math.round(RULES.basePoints * streakMultiplier(streak));
}

/** Format seconds as m:ss for the HUD clock. */
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Stars for a cleared scene: one for finishing, one for a clean hunt
 * (few mistakes/hints), one for speed or a big score. Cozy cannot earn the
 * speed star by time, so it earns it by accuracy instead.
 */
export function starsFor({ mode, elapsed, par, mistakes, hintsUsed, score }) {
  let stars = 1;
  if (mistakes <= 2 && hintsUsed <= 1) stars++;
  if (mode === 'cozy') {
    if (mistakes === 0 && hintsUsed === 0) stars++;
  } else if (mode === 'blitz') {
    if (score >= 1100) stars++;
  } else if (elapsed <= par) {
    stars++;
  }
  return Math.min(3, stars);
}

export class GameState {
  constructor(seed = dailySeed()) {
    this.seed = seed;
    this.screen = 'title'; // title | map | play | clear
    this.mode = 'classic';
    this.sceneIndex = 0;
    this.paused = false;
    this.soundOn = true;
    this.magnifierOn = false;
    this.totalScore = 0;
    this.bestScore = 0;
    this.stars = SCENES.map(() => 0);
    this.unlocked = 1; // scenes playable: index < unlocked
    this.loadProgress();
    this.resetScene();
    this.message = '';
    this.messageUntil = 0;
    this.now = 0; // seconds since boot, advanced by tick()
  }

  // ---------------------------------------------------------- persistence
  loadProgress() {
    try {
      const raw = globalThis.localStorage?.getItem('doubletake-progress-v1');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data.stars)) {
        this.stars = SCENES.map((_, i) => Math.max(0, Math.min(3, data.stars[i] | 0)));
      }
      this.unlocked = Math.max(1, Math.min(SCENES.length, data.unlocked | 0 || 1));
      this.bestScore = Math.max(0, data.bestScore | 0);
      if (MODES[data.mode]) this.mode = data.mode;
    } catch {
      // Private-mode storage failures just mean progress is session-only.
    }
  }

  saveProgress() {
    try {
      globalThis.localStorage?.setItem('doubletake-progress-v1', JSON.stringify({
        stars: this.stars,
        unlocked: this.unlocked,
        bestScore: this.bestScore,
        mode: this.mode,
      }));
    } catch {
      // See loadProgress: storage is best-effort.
    }
  }

  // -------------------------------------------------------------- scenes
  get scene() {
    return sceneAt(this.sceneIndex);
  }

  get modeInfo() {
    return MODES[this.mode];
  }

  /** Fresh attempt at the current scene. */
  resetScene() {
    this.found = new Set();
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.lastFindAt = -Infinity;
    this.mistakes = 0;
    this.hintsLeft = RULES.hintsPerScene;
    this.hintsUsed = 0;
    this.elapsed = 0;
    this.timeLeft = RULES.blitzStart;
    this.hintTarget = null; // diff id the hint ring is pulsing on
    this.hintUntil = 0;
    this.wrongMarks = []; // {x, y, panel, until} red-X flashes
    this.findBursts = []; // {x, y, at} celebration rings
    this.cleared = false;
    this.failed = false; // Blitz clock ran out
    this.clearReport = null;
    // Checklist order is seeded per scene/day so it is not always table order.
    const rng = makeRng(`${this.seed}::checklist::${this.scene.id}`);
    this.checklist = shuffled(rng, this.scene.diffs.map((d) => d.id));
  }

  /** Start (or restart) a scene by index, if it is unlocked. */
  startScene(index, mode = this.mode) {
    if (index < 0 || index >= SCENES.length) return false;
    if (index >= this.unlocked) return false;
    this.sceneIndex = index;
    this.mode = MODES[mode] ? mode : 'classic';
    this.resetScene();
    this.screen = 'play';
    this.paused = false;
    this.say(`${this.scene.name} — find ${this.scene.diffs.length} differences!`);
    return true;
  }

  setMode(mode) {
    if (!MODES[mode]) return;
    this.mode = mode;
    this.saveProgress();
  }

  get remaining() {
    return this.scene.diffs.length - this.found.size;
  }

  get accuracy() {
    const clicks = this.found.size + this.mistakes;
    return clicks === 0 ? 1 : this.found.size / clicks;
  }

  say(text, seconds = 2.6) {
    this.message = text;
    this.messageUntil = this.now + seconds;
  }

  // ---------------------------------------------------------------- play
  /**
   * A click at scene-space (x, y) on either panel. Returns 'found',
   * 'mistake', 'already' or 'ignored'. The nearest unfound difference whose
   * radius covers the click counts, so overlapping radii stay fair.
   */
  clickAt(x, y, panel = 0) {
    if (this.screen !== 'play' || this.paused || this.cleared || this.failed) {
      return 'ignored';
    }
    let best = null;
    let bestDist = Infinity;
    for (const d of this.scene.diffs) {
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist <= d.r && dist < bestDist) {
        best = d;
        bestDist = dist;
      }
    }
    if (best && this.found.has(best.id)) return 'already';
    if (best) {
      this.registerFind(best);
      return 'found';
    }
    this.registerMistake(x, y, panel);
    return 'mistake';
  }

  /** Mark a difference found: streak, points, Blitz time, clear check. */
  registerFind(diff) {
    if (this.found.has(diff.id)) return 0;
    const quick = this.now - this.lastFindAt <= RULES.streakWindow;
    this.streak = quick ? this.streak + 1 : 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.lastFindAt = this.now;
    const points = findPoints(this.streak);
    this.score += points;
    this.found.add(diff.id);
    this.findBursts.push({ x: diff.x, y: diff.y, at: this.now, points });
    if (this.hintTarget === diff.id) this.hintTarget = null;
    if (this.mode === 'blitz') this.timeLeft += RULES.blitzFindBonus;
    if (this.remaining === 0) this.finishScene();
    else this.say(`Found it! ${diff.label}. ${this.remaining} to go.`);
    return points;
  }

  /** Wrong click: penalty, streak reset, red-X flash, Blitz time cost. */
  registerMistake(x, y, panel = 0) {
    this.mistakes++;
    this.streak = 0;
    this.score = Math.max(0, this.score - RULES.mistakePenalty);
    this.wrongMarks.push({ x, y, panel, until: this.now + 0.9 });
    if (this.mode === 'blitz') this.timeLeft -= RULES.blitzMistakeCost;
    this.say('Not a difference — the twins agree there.');
    if (this.mode === 'blitz' && this.timeLeft <= 0) this.failScene();
  }

  /**
   * Spend a hint: pulse a shrinking ring on the unfound difference nearest
   * the panel centre (the one a stuck player is most likely staring past).
   * Returns the diff id, or null when no hint can be spent.
   */
  useHint() {
    if (this.screen !== 'play' || this.paused || this.cleared || this.failed) return null;
    if (this.hintsLeft <= 0 || this.remaining === 0) return null;
    const unfound = this.scene.diffs.filter((d) => !this.found.has(d.id));
    unfound.sort((a, b) =>
      Math.hypot(a.x - 500, a.y - 500) - Math.hypot(b.x - 500, b.y - 500));
    const target = unfound[0];
    this.hintsLeft--;
    this.hintsUsed++;
    this.score = Math.max(0, this.score - RULES.hintCost);
    this.hintTarget = target.id;
    this.hintUntil = this.now + 3.2;
    this.say('Hint: watch the shrinking ring…');
    return target.id;
  }

  /** Scene cleared: time bonus, stars, unlock, campaign totals. */
  finishScene() {
    this.cleared = true;
    let timeBonus = 0;
    if (this.mode === 'classic') {
      timeBonus = Math.max(0, Math.round((this.scene.par - this.elapsed)
        * RULES.parBonusPerSecond));
    } else if (this.mode === 'blitz') {
      timeBonus = Math.max(0, Math.round(this.timeLeft * RULES.parBonusPerSecond));
    }
    this.score += timeBonus;
    const stars = starsFor({
      mode: this.mode,
      elapsed: this.elapsed,
      par: this.scene.par,
      mistakes: this.mistakes,
      hintsUsed: this.hintsUsed,
      score: this.score,
    });
    this.stars[this.sceneIndex] = Math.max(this.stars[this.sceneIndex], stars);
    this.unlocked = Math.max(this.unlocked,
      Math.min(SCENES.length, this.sceneIndex + 2));
    this.totalScore += this.score;
    this.bestScore = Math.max(this.bestScore, this.totalScore);
    this.clearReport = {
      sceneName: this.scene.name,
      score: this.score,
      timeBonus,
      stars,
      elapsed: this.elapsed,
      timeLeft: this.timeLeft,
      mistakes: this.mistakes,
      hintsUsed: this.hintsUsed,
      bestStreak: this.bestStreak,
      accuracy: this.accuracy,
      mode: this.mode,
      hasNext: this.sceneIndex + 1 < SCENES.length,
    };
    this.screen = 'clear';
    this.say(`Scene clear! ${this.scene.name} solved for ${this.score} points.`, 60);
    this.saveProgress();
  }

  /** Blitz clock hit zero with differences still hiding. */
  failScene() {
    this.failed = true;
    this.timeLeft = 0;
    this.clearReport = {
      sceneName: this.scene.name,
      score: this.score,
      timeBonus: 0,
      stars: 0,
      elapsed: this.elapsed,
      timeLeft: 0,
      mistakes: this.mistakes,
      hintsUsed: this.hintsUsed,
      bestStreak: this.bestStreak,
      accuracy: this.accuracy,
      mode: this.mode,
      hasNext: false,
      failed: true,
      remaining: this.remaining,
    };
    this.screen = 'clear';
  }

  togglePause() {
    if (this.screen === 'play') this.paused = !this.paused;
    return this.paused;
  }

  // ---------------------------------------------------------------- tick
  /** Advance clocks by dt seconds (called every animation frame). */
  tick(dt) {
    this.now += dt;
    if (this.screen !== 'play' || this.paused || this.cleared || this.failed) return;
    this.elapsed += dt;
    if (this.mode === 'blitz') {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) this.failScene();
    }
    if (this.hintTarget && this.now > this.hintUntil) this.hintTarget = null;
    this.wrongMarks = this.wrongMarks.filter((m) => m.until > this.now);
    this.findBursts = this.findBursts.filter((b) => this.now - b.at < 1.4);
    // A stale streak quietly cools off so the HUD flame tells the truth.
    if (this.streak > 0 && this.now - this.lastFindAt > RULES.streakWindow) {
      this.streak = 0;
    }
  }

  /** Clock text for the HUD, per mode. */
  clockText() {
    if (this.mode === 'cozy') return '--:--';
    if (this.mode === 'blitz') return formatClock(this.timeLeft);
    return formatClock(this.elapsed);
  }

  /** Total stars across the campaign (out of 18). */
  get totalStars() {
    return this.stars.reduce((a, b) => a + b, 0);
  }
}
