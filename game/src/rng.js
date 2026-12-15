// Deterministic seeded random numbers: the same seed always scatters the same
// props, so both twin panels match exactly and every player sees a fair scene.

export function hashStringToSeed(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    range: (low, high) => low + next() * (high - low),
    int: (low, high) => Math.floor(low + next() * (high - low + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (probability) => next() < probability,
  };
}

// The daily variant: one shared scatter seed per calendar day.
export function dailySeed(date = new Date()) {
  const stamp = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  return hashStringToSeed(`doubletake-daily-${stamp}`);
}

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const lerp = (a, b, t) => a + (b - a) * t;
