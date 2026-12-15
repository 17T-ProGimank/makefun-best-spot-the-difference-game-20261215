// Self-test for DOUBLETAKE's pure logic (scenes, state, rng).
// Run: node tools/selftest.mjs   — prints the assertion count, exits 1 on failure.
import assert from 'node:assert/strict';
import {
  SCENES, TOTAL_DIFFERENCES, TOTAL_STARS, DIFFERENCE_KINDS,
  PANEL_WIDTH, PANEL_HEIGHT, buildSceneElements, heroVariant,
  differenceAtPoint, parForScene,
} from '../game/src/scenes.js';
import {
  createRun, applyFind, applyMistake, applyHint, tickRun, applyClearBonus,
  starsForRun, streakMultiplier, remainingCount, accuracyPercent,
  emptyProgress, isSceneUnlocked, recordClear, totalStars, formatClock,
  FIND_POINTS, MISTAKE_PENALTY, HINT_COST, BLITZ_START_SECONDS,
} from '../game/src/state.js';
import { makeRng, hashStringToSeed, dailySeed } from '../game/src/rng.js';

let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };
const equal = (actual, expected, message) => { assert.equal(actual, expected, message); checks += 1; };

// ---- Campaign shape -------------------------------------------------------
equal(SCENES.length, 10, 'ten scenes');
equal(TOTAL_DIFFERENCES, 100, 'one hundred differences');
equal(TOTAL_STARS, 30, 'thirty stars');
equal(new Set(SCENES.map((s) => s.name)).size, 10, 'scene names unique');
equal(new Set(SCENES.map((s) => s.backdrop)).size, 10, 'backdrops unique');
for (let i = 1; i < SCENES.length; i++) {
  check(parForScene(i) > parForScene(i - 1), 'par rises with scene index');
}

// ---- Every scene's ten lies ----------------------------------------------
for (const [sceneIndex, def] of SCENES.entries()) {
  equal(def.differences.length, 10, `${def.name} has ten differences`);
  const kinds = new Set(def.differences.map((d) => d.kind));
  equal(kinds.size, 10, `${def.name} uses all ten kinds`);
  for (const kind of DIFFERENCE_KINDS) check(kinds.has(kind), `${def.name} has a ${kind}`);
  const labels = new Set(def.differences.map((d) => d.label));
  equal(labels.size, 10, `${def.name} labels unique`);
  for (const d of def.differences) {
    check(d.x > 30 && d.x < PANEL_WIDTH - 30, `${def.name}/${d.label} x in bounds`);
    check(d.y > 30 && d.y < PANEL_HEIGHT - 24, `${def.name}/${d.label} y in bounds`);
    check(d.size >= 26 && d.size <= 130, `${def.name}/${d.label} size sane`);
    check(d.label.length >= 6 && d.label.length <= 26, `${def.name}/${d.label} label length`);
    if (d.kind === 'sign') check(d.textA && d.textB && d.textA !== d.textB, 'sign texts differ');
    if (d.kind === 'recolor') check(d.colorA !== d.colorB, 'recolor colours differ');
    if (d.kind === 'moved') check(Math.abs(d.dx) >= 40, 'moved travels far enough');
    if (d.kind === 'resized') check(d.scale > 1.4 || d.scale < 0.7, 'resized is obvious once seen');
    // The two sides must actually differ.
    const left = heroVariant(d, 'left');
    const right = heroVariant(d, 'right');
    check(JSON.stringify(left) !== JSON.stringify(right), `${def.name}/${d.label} sides differ`);
    // Clicking the hero on either side finds exactly this difference
    // (unless another hero overlaps it, which the layout must prevent).
    const noneFound = new Array(10).fill(false);
    equal(differenceAtPoint(sceneIndex, left.x, left.y, noneFound), d.index,
      `${def.name}/${d.label} clickable on the left`);
    equal(differenceAtPoint(sceneIndex, right.x, right.y, noneFound), d.index,
      `${def.name}/${d.label} clickable on the right`);
  }
  // Heroes keep their distance so rings never swallow a neighbour.
  for (let a = 0; a < 10; a++) {
    for (let b = a + 1; b < 10; b++) {
      const da = def.differences[a];
      const db = def.differences[b];
      check(Math.hypot(da.x - db.x, da.y - db.y) > 74, `${def.name} heroes ${a}/${b} apart`);
    }
  }
  // Dense seeded scatter, identical on rebuild (both panels share it).
  const elements = buildSceneElements(sceneIndex, 12345);
  check(elements.length >= 70, `${def.name} scatter dense (${elements.length})`);
  equal(JSON.stringify(elements), JSON.stringify(buildSceneElements(sceneIndex, 12345)),
    `${def.name} scatter deterministic`);
  check(JSON.stringify(elements) !== JSON.stringify(buildSceneElements(sceneIndex, 999)),
    `${def.name} scatter varies with seed`);
  for (const element of elements) {
    check(element.x >= 0 && element.x <= PANEL_WIDTH, 'scatter x in panel');
    check(element.y >= 0 && element.y <= PANEL_HEIGHT, 'scatter y in panel');
  }
}

// ---- RNG ------------------------------------------------------------------
const rngA = makeRng(42);
const rngB = makeRng(42);
for (let i = 0; i < 50; i++) equal(rngA.next(), rngB.next(), 'rng deterministic');
check(hashStringToSeed('doubletake') !== hashStringToSeed('doubletakf'), 'hash separates');
equal(dailySeed(new Date(2026, 11, 15)), dailySeed(new Date(2026, 11, 15)), 'daily seed stable');
check(dailySeed(new Date(2026, 11, 15)) !== dailySeed(new Date(2026, 11, 16)), 'daily seed rotates');

// ---- Scoring, streaks, mistakes, hints ------------------------------------
equal(streakMultiplier(0), 1, 'streak x1 at zero');
equal(streakMultiplier(2), 2, 'streak x2 at two');
equal(streakMultiplier(4), 3, 'streak x3 at four');
equal(streakMultiplier(99), 3, 'streak capped at x3');

const run = createRun(0, 'classic', 10);
equal(remainingCount(run), 10, 'ten left at start');
equal(applyFind(run, 0), FIND_POINTS, 'first find pays base');
equal(applyFind(run, 0), 0, 'refinding pays nothing');
equal(applyFind(run, 1), Math.round(FIND_POINTS * 1.5), 'second find streak bonus');
equal(run.streak, 2, 'streak grows');
equal(remainingCount(run), 8, 'eight left');
const scoreBeforeMistake = run.score;
applyMistake(run);
equal(run.score, scoreBeforeMistake - MISTAKE_PENALTY, 'mistake penalty');
equal(run.streak, 0, 'mistake breaks streak');
equal(accuracyPercent(run), 67, 'accuracy math');
const scoreBeforeHint = run.score;
const hinted = applyHint(run, () => 0);
check(hinted >= 0 && !run.found[hinted], 'hint points at a hidden lie');
equal(run.score, scoreBeforeHint - HINT_COST, 'hint cost');
equal(run.hintsLeft, 2, 'hint spent');
applyHint(run, () => 0.5);
applyHint(run, () => 0.9);
equal(applyHint(run), -1, 'hints run out');

// Streak window expiry.
const streakRun = createRun(0, 'cozy', 10);
applyFind(streakRun, 0);
tickRun(streakRun, 4);
equal(streakRun.streak, 1, 'streak survives inside window');
tickRun(streakRun, 5);
equal(streakRun.streak, 0, 'streak expires after window');
check(streakRun.timeLeft === Infinity, 'cozy has no countdown');

// ---- Blitz clock ------------------------------------------------------------
const blitz = createRun(3, 'blitz', 10);
equal(blitz.timeLeft, BLITZ_START_SECONDS, 'blitz starts at 120');
applyFind(blitz, 0);
equal(blitz.timeLeft, BLITZ_START_SECONDS + 6, 'blitz find adds 6s');
applyMistake(blitz);
equal(blitz.timeLeft, BLITZ_START_SECONDS + 1, 'blitz mistake costs 5s');
tickRun(blitz, BLITZ_START_SECONDS + 2);
check(blitz.failed && blitz.finished, 'blitz times out');
equal(starsForRun(blitz), 0, 'failed run earns no stars');

// ---- Clear bonus and stars --------------------------------------------------
const classic = createRun(0, 'classic', 10);
for (let i = 0; i < 10; i++) applyFind(classic, i);
check(classic.finished, 'finding all ten finishes');
classic.elapsed = parForScene(0) - 20;
equal(applyClearBonus(classic, parForScene(0)), 100, 'under-par bonus 5/s');
equal(starsForRun(classic), 3, 'clean run is three stars');
classic.mistakes = 3;
equal(starsForRun(classic), 2, 'three misses is two stars');
classic.hintsUsed = 2;
equal(starsForRun(classic), 1, 'hints and misses is one star');
const cozy = createRun(0, 'cozy', 10);
for (let i = 0; i < 10; i++) applyFind(cozy, i);
equal(applyClearBonus(cozy, parForScene(0)), 0, 'cozy pays no time bonus');

// ---- Progress, unlocking ------------------------------------------------------
const progress = emptyProgress(10);
check(isSceneUnlocked(progress, 0), 'first scene open');
check(!isSceneUnlocked(progress, 1), 'second scene locked');
recordClear(progress, 0, 2, 2100);
check(isSceneUnlocked(progress, 1), 'clearing unlocks next');
recordClear(progress, 0, 1, 1500);
equal(progress.stars[0], 2, 'stars keep the best');
equal(progress.best[0], 2100, 'best score keeps the best');
equal(totalStars(progress), 2, 'star total');
equal(formatClock(74), '1:14', 'clock format');
equal(formatClock(600), '10:00', 'clock format minutes');
equal(formatClock(Infinity), '--:--', 'clock format infinity');

console.log(`selftest: ${checks} checks passed`);
