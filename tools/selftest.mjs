// tools/selftest.mjs — headless logic tests for DOUBLETAKE. Imports the
// game's pure modules (scenes, rng, state) and checks the difference
// tables, scoring/streak/hint/mistake math, mode clocks, state transitions
// and daily-shuffle determinism. Run: node tools/selftest.mjs
// Exits non-zero and prints every failure if anything is off.

import { SCENES, DIFF_TYPES, totalDiffs, diffById } from '../game/src/scenes.js';
import { makeRng, shuffled, variantOf, dailySeed, scatter } from '../game/src/rng.js';
import {
  GameState, RULES, MODES, streakMultiplier, findPoints, starsFor, formatClock,
} from '../game/src/state.js';

let passed = 0;
const failures = [];

function check(name, condition, detail = '') {
  if (condition) {
    passed++;
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function eq(name, actual, expected) {
  check(name, actual === expected, `expected ${expected}, got ${actual}`);
}

// ------------------------------------------------------------ scene tables
eq('six scenes', SCENES.length, 6);
eq('48 differences total', totalDiffs(), 48);
const seenIds = new Set();
for (const scene of SCENES) {
  eq(`${scene.id} has 8 diffs`, scene.diffs.length, 8);
  check(`${scene.id} has a name and tagline`,
    scene.name.length > 3 && scene.tagline.length > 10);
  check(`${scene.id} par is sane`, scene.par >= 120 && scene.par <= 300);
  const types = new Set(scene.diffs.map((d) => d.type));
  check(`${scene.id} mixes at least 4 diff types`, types.size >= 4,
    `types: ${[...types].join(',')}`);
  for (const d of scene.diffs) {
    check(`${d.id} unique`, !seenIds.has(d.id));
    seenIds.add(d.id);
    check(`${d.id} type known`, DIFF_TYPES.includes(d.type), d.type);
    check(`${d.id} in bounds`,
      d.x >= 40 && d.x <= 960 && d.y >= 40 && d.y <= 960, `${d.x},${d.y}`);
    check(`${d.id} radius fair`, d.r >= 60 && d.r <= 120, String(d.r));
    check(`${d.id} label present`, typeof d.label === 'string' && d.label.length > 12);
    eq(`${d.id} findable by id`, diffById(d.id), d);
  }
  // No two differences in a scene sit on top of each other.
  for (let i = 0; i < scene.diffs.length; i++) {
    for (let j = i + 1; j < scene.diffs.length; j++) {
      const a = scene.diffs[i];
      const b = scene.diffs[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      check(`${a.id}/${b.id} separated`, dist > 110, `dist ${dist.toFixed(0)}`);
    }
  }
}
eq('diffById unknown is null', diffById('nope'), null);

// -------------------------------------------------------------------- rng
const rngA = makeRng('seed-1');
const rngB = makeRng('seed-1');
eq('rng deterministic', rngA(), rngB());
check('rng in [0,1)', (() => {
  const r = makeRng('range');
  for (let i = 0; i < 500; i++) {
    const v = r();
    if (v < 0 || v >= 1) return false;
  }
  return true;
})());
const deck = [1, 2, 3, 4, 5, 6, 7, 8];
eq('shuffle deterministic',
  shuffled(makeRng('x'), deck).join(','), shuffled(makeRng('x'), deck).join(','));
eq('shuffle keeps elements',
  shuffled(makeRng('x'), deck).sort((a, b) => a - b).join(','), deck.join(','));
eq('variant deterministic', variantOf('2026-12-15', 'm-lantern'),
  variantOf('2026-12-15', 'm-lantern'));
check('variant is 0 or 1', [0, 1].includes(variantOf('s', 'h-sail')));
check('variants differ across days sometimes', (() => {
  const ids = SCENES.flatMap((s) => s.diffs.map((d) => d.id));
  return ids.some((id) => variantOf('day-1', id) !== variantOf('day-2', id));
})());
check('daily seed shape', /^doubletake-\d{4}-\d{2}-\d{2}$/.test(dailySeed(new Date(2026, 11, 15))));
eq('daily seed value', dailySeed(new Date(2026, 11, 15)), 'doubletake-2026-12-15');
const scatterA = scatter('seed', 'stars', 10, 0, 0, 100, 100);
eq('scatter deterministic', JSON.stringify(scatterA),
  JSON.stringify(scatter('seed', 'stars', 10, 0, 0, 100, 100)));
check('scatter in box', scatterA.every((p) => p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100));

// ------------------------------------------------------- scoring primitives
eq('streak x1 multiplier', streakMultiplier(1), 1);
eq('streak x2 multiplier', streakMultiplier(2), 1.25);
eq('streak x5 multiplier', streakMultiplier(5), 2);
eq('streak multiplier caps', streakMultiplier(99), RULES.streakCap);
eq('first find points', findPoints(1), 100);
eq('third find points', findPoints(3), 150);
eq('clock format', formatClock(74), '1:14');
eq('clock format zero', formatClock(0), '0:00');
eq('clock format ceil', formatClock(59.2), '1:00');
eq('stars: clean fast classic', starsFor({
  mode: 'classic', elapsed: 100, par: 150, mistakes: 0, hintsUsed: 0, score: 900,
}), 3);
eq('stars: slow messy classic', starsFor({
  mode: 'classic', elapsed: 400, par: 150, mistakes: 6, hintsUsed: 3, score: 300,
}), 1);
eq('stars: perfect cozy', starsFor({
  mode: 'cozy', elapsed: 999, par: 150, mistakes: 0, hintsUsed: 0, score: 800,
}), 3);
eq('stars: blitz big score', starsFor({
  mode: 'blitz', elapsed: 60, par: 150, mistakes: 1, hintsUsed: 0, score: 1300,
}), 3);
check('three modes exist', ['cozy', 'classic', 'blitz'].every((m) => MODES[m]));

// ------------------------------------------------------------ state machine
function freshState() {
  const s = new GameState('doubletake-2026-12-15');
  s.unlocked = 6;
  s.stars = [0, 0, 0, 0, 0, 0];
  s.totalScore = 0;
  return s;
}

const s = freshState();
eq('boots to title', s.screen, 'title');
check('locked scene refused', (() => {
  const locked = freshState();
  locked.unlocked = 1;
  return locked.startScene(3) === false && locked.screen === 'title';
})());
check('start scene 2', s.startScene(1, 'classic'));
eq('screen is play', s.screen, 'play');
eq('remaining starts at 8', s.remaining, 8);
eq('checklist covers all diffs', s.checklist.length, 8);
eq('checklist is a permutation',
  [...s.checklist].sort().join(','), s.scene.diffs.map((d) => d.id).sort().join(','));

// Clicking a difference centre finds it; clicking it again is 'already'.
const first = s.scene.diffs[0];
eq('click finds', s.clickAt(first.x, first.y, 1), 'found');
eq('remaining drops', s.remaining, 7);
eq('score after first find', s.score, 100);
eq('re-click is already', s.clickAt(first.x, first.y, 0), 'already');
eq('already costs nothing', s.score, 100);

// Quick second find builds the streak and pays the multiplier.
s.now += 3;
const second = s.scene.diffs[1];
eq('second find', s.clickAt(second.x, second.y, 0), 'found');
eq('streak is 2', s.streak, 2);
eq('score pays 125 for streak find', s.score, 225);

// A wrong click: penalty, streak reset, mistake counted.
eq('wrong click is a mistake', s.clickAt(500, 60, 1), 'mistake');
eq('mistake penalty', s.score, 225 - RULES.mistakePenalty);
eq('streak reset', s.streak, 0);
eq('mistakes counted', s.mistakes, 1);
check('accuracy reflects clicks', Math.abs(s.accuracy - 2 / 3) < 1e-9);

// Score never goes below zero.
const broke = freshState();
broke.startScene(0, 'classic');
broke.clickAt(500, 60, 0);
eq('score floored at 0', broke.score, 0);

// Streak cools off after the window.
const cool = freshState();
cool.startScene(0, 'classic');
cool.clickAt(cool.scene.diffs[0].x, cool.scene.diffs[0].y, 0);
cool.tick(RULES.streakWindow + 1);
eq('streak cools', cool.streak, 0);
cool.clickAt(cool.scene.diffs[1].x, cool.scene.diffs[1].y, 0);
eq('slow find restarts streak at 1', cool.streak, 1);

// Hints: cost, stock, target is unfound, exhaustion.
const hinted = freshState();
hinted.startScene(2, 'classic');
hinted.score = 500;
const target = hinted.useHint();
check('hint returns a diff id', typeof target === 'string');
check('hint target unfound', !hinted.found.has(target));
eq('hint cost deducted', hinted.score, 500 - RULES.hintCost);
eq('hints left drops', hinted.hintsLeft, RULES.hintsPerScene - 1);
hinted.useHint();
hinted.useHint();
eq('hints exhaust', hinted.useHint(), null);
eq('hint stock empty', hinted.hintsLeft, 0);

// Pause blocks clicks and clocks.
const paused = freshState();
paused.startScene(0, 'classic');
paused.togglePause();
eq('paused click ignored',
  paused.clickAt(paused.scene.diffs[0].x, paused.scene.diffs[0].y, 0), 'ignored');
paused.tick(10);
eq('paused clock frozen', paused.elapsed, 0);
paused.togglePause();
paused.tick(2);
eq('resumed clock runs', paused.elapsed, 2);

// Classic clear: par bonus, stars, unlock, report.
const clear = freshState();
clear.unlocked = 1;
clear.startScene(0, 'classic');
clear.elapsed = 100; // par 150 -> 50s * 5 = 250 bonus
for (const d of clear.scene.diffs) clear.registerFind(d);
eq('clear screen', clear.screen, 'clear');
check('cleared flag', clear.cleared);
eq('par bonus in report', clear.clearReport.timeBonus, 250);
check('stars awarded', clear.stars[0] >= 2);
eq('next scene unlocked', clear.unlocked, 2);
check('campaign total banked', clear.totalScore === clear.score && clear.score > 1000);
eq('remaining zero', clear.remaining, 0);

// Blitz: finds buy time, mistakes cost time, timeout fails the scene.
const blitz = freshState();
blitz.startScene(3, 'blitz');
eq('blitz starts at 90', blitz.timeLeft, RULES.blitzStart);
blitz.clickAt(blitz.scene.diffs[0].x, blitz.scene.diffs[0].y, 1);
eq('blitz find buys time', blitz.timeLeft, RULES.blitzStart + RULES.blitzFindBonus);
blitz.clickAt(500, 60, 1);
eq('blitz mistake costs time',
  blitz.timeLeft, RULES.blitzStart + RULES.blitzFindBonus - RULES.blitzMistakeCost);
blitz.tick(200);
check('blitz timeout fails', blitz.failed);
eq('failed report screen', blitz.screen, 'clear');
check('failed report counts remaining', blitz.clearReport.remaining === 7);

// Cozy: no clock pressure, clock text is dashes.
const cozy = freshState();
cozy.startScene(4, 'cozy');
cozy.tick(600);
eq('cozy never fails', cozy.failed, false);
eq('cozy clock text', cozy.clockText(), '--:--');
eq('classic clock text', (() => {
  const c = freshState();
  c.startScene(0, 'classic');
  c.elapsed = 65;
  return c.clockText();
})(), '1:05');

// Restart resets the attempt but keeps campaign progress.
const again = freshState();
again.startScene(0, 'classic');
again.clickAt(again.scene.diffs[0].x, again.scene.diffs[0].y, 0);
again.startScene(0, 'classic');
eq('restart clears found', again.found.size, 0);
eq('restart clears score', again.score, 0);
eq('restart restores hints', again.hintsLeft, RULES.hintsPerScene);

// Checklist order is seeded: same seed same order, different day differs.
const dayA = new GameState('doubletake-2026-12-15');
dayA.unlocked = 6;
dayA.startScene(1, 'classic');
const dayB = new GameState('doubletake-2026-12-15');
dayB.unlocked = 6;
dayB.startScene(1, 'classic');
eq('checklist deterministic per seed', dayA.checklist.join(','), dayB.checklist.join(','));

// ------------------------------------------------------------------ report
if (failures.length > 0) {
  console.error(`SELFTEST FAILED: ${failures.length} failure(s), ${passed} passed`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`SELFTEST OK: ${passed} checks passed, 0 failures`);
