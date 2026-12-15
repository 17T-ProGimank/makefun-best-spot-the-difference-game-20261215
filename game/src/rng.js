// rng.js — deterministic seeded randomness for DOUBLETAKE.
// Everything visual that looks "scattered" (stars, cobbles, bubbles, leaves)
// comes from these generators, so both panels of a scene always match and a
// given seed always paints the same picture. No Math.random anywhere in the
// game: the daily shuffle and the screenshot staging rely on that.

/** Hash a string or number seed into a 32-bit unsigned integer. */
export function hashSeed(seed) {
  const text = String(seed);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Final avalanche so nearby seeds (dates) scatter far apart.
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return h >>> 0;
}

/** A small fast PRNG (mulberry32) returning floats in [0, 1). */
export function makeRng(seed) {
  let state = hashSeed(seed) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Float in [min, max) from an rng. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

/** Integer in [min, max] inclusive from an rng. */
export function intRange(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Pick one element of a list with an rng. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

/** A shuffled copy of a list (Fisher-Yates), leaving the input untouched. */
export function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/**
 * The daily-shuffle seed: one seed per calendar day, so everyone who opens
 * the game on the same day gets the same variant colours and decoration
 * scatter, and tomorrow's twin pictures differ from today's.
 */
export function dailySeed(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `doubletake-${y}-${m}-${d}`;
}

/**
 * Which variant (0 or 1) a named difference takes under a seed. Colour-change
 * differences use this to swap which pair of colours they flip between, so
 * memorising "the lantern turns green" stops working on a new day.
 */
export function variantOf(seed, id) {
  return hashSeed(`${seed}::${id}`) & 1;
}

/** Choose between two values by a difference's seeded variant. */
export function variantPick(seed, id, whenZero, whenOne) {
  return variantOf(seed, id) === 0 ? whenZero : whenOne;
}

/**
 * A stable scatter of points inside a rectangle, generated from a seed key.
 * Scene painters call this with the same key for both panels, which is what
 * keeps the twin pictures identical apart from the planted differences.
 */
export function scatter(seed, key, count, x0, y0, x1, y1) {
  const rng = makeRng(`${seed}::${key}`);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({
      x: range(rng, x0, x1),
      y: range(rng, y0, y1),
      s: range(rng, 0.4, 1.6),
      a: range(rng, 0, Math.PI * 2),
      k: rng(),
    });
  }
  return points;
}
