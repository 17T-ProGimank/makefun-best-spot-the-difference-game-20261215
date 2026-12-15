// scenes.js — the campaign data for DOUBLETAKE: six hand-authored scenes and
// the eight planted differences in each. Coordinates live in a 1000x1000
// scene space; the painters in painters.js draw in the same space and the
// hit test in state.js measures clicks against (x, y, r) here, so a
// difference is exactly where its label says it is.
//
// Difference types are deliberately varied so no single scanning habit finds
// them all: gone (missing), added, colour, moved, resized, pattern, count
// and flipped. `label` is what the checklist reveals once the difference is
// found; until then the checklist shows "???".

export const DIFF_TYPES = [
  'gone', 'added', 'colour', 'moved', 'resized', 'pattern', 'count', 'flipped',
];

/** Shorthand constructor keeping the tables below readable. */
function diff(id, type, x, y, r, label) {
  return { id, type, x, y, r, label };
}

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor at Dawn',
    tagline: 'Fishing boats, one lighthouse, and a sky full of gulls.',
    par: 150,
    accent: '#ffb454',
    sky: ['#2b4a7a', '#e88ca0', '#ffd9a0'],
    diffs: [
      diff('h-flag', 'gone', 415, 415, 78, 'The tall mast pennant is gone'),
      diff('h-stripe', 'colour', 148, 335, 82, 'The lighthouse band changed colour'),
      diff('h-gull', 'gone', 712, 172, 74, 'One gull left the morning flock'),
      diff('h-crate', 'added', 828, 884, 80, 'An extra crate appeared on the dock'),
      diff('h-sail', 'colour', 762, 592, 92, 'The small boat repainted its sail'),
      diff('h-sun', 'resized', 838, 168, 96, 'The rising sun shrank'),
      diff('h-barrel', 'moved', 292, 886, 105, 'The dock barrel rolled sideways'),
      diff('h-window', 'count', 148, 478, 74, 'The lighthouse lit one more window'),
    ],
  },
  {
    id: 'market',
    name: 'Night Market of Two Moons',
    tagline: 'Lanterns, spice jars and a cat who owns the whole street.',
    par: 170,
    accent: '#ff7a9e',
    sky: ['#141033', '#33205e', '#5b2a6e'],
    diffs: [
      diff('m-lantern', 'colour', 300, 252, 80, 'One lantern changed colour'),
      diff('m-awning', 'pattern', 218, 428, 105, 'The left awning lost its stripes'),
      diff('m-jar', 'gone', 562, 758, 78, 'A spice jar vanished from the stall'),
      diff('m-cat', 'added', 852, 852, 84, 'A cat arrived to supervise'),
      diff('m-moon', 'gone', 824, 138, 86, 'The small second moon is gone'),
      diff('m-banner', 'pattern', 502, 332, 80, 'The banner emblem changed'),
      diff('m-bowls', 'count', 722, 716, 82, 'The bowl stack grew by one'),
      diff('m-sign', 'moved', 148, 566, 100, 'The hanging shop sign swung across'),
    ],
  },
  {
    id: 'cabin',
    name: 'Alpine Cabin in Snow',
    tagline: 'Woodsmoke, a patient snowman and very quiet pines.',
    par: 180,
    accent: '#8fd0ff',
    sky: ['#1d2f57', '#4a6fa5', '#cfe6ff'],
    diffs: [
      diff('a-smoke', 'gone', 632, 292, 88, 'A puff of chimney smoke is missing'),
      diff('a-window', 'colour', 428, 562, 80, 'One cabin window went dark'),
      diff('a-scarf', 'colour', 182, 752, 84, 'The snowman swapped its scarf'),
      diff('a-pine', 'added', 884, 624, 88, 'A young pine sprouted by the fence'),
      diff('a-sled', 'moved', 742, 862, 108, 'The sled slid down the slope'),
      diff('a-roofsnow', 'gone', 502, 424, 96, 'A patch of roof snow slid off'),
      diff('a-star', 'gone', 764, 148, 76, 'The brightest star winked out'),
      diff('a-wreath', 'gone', 562, 646, 78, 'The door wreath is gone'),
    ],
  },
  {
    id: 'greenhouse',
    name: 'Botanical Greenhouse',
    tagline: 'Glass, ferns, butterflies and one very proud cactus.',
    par: 190,
    accent: '#7fe0a8',
    sky: ['#dff5e2', '#a8e0c0', '#5da87e'],
    diffs: [
      diff('g-butterfly', 'colour', 704, 298, 80, 'A butterfly changed colour'),
      diff('g-pot', 'gone', 252, 784, 82, 'A terracotta pot left the bench'),
      diff('g-bloom', 'count', 482, 516, 84, 'The rose bush opened one more bloom'),
      diff('g-can', 'colour', 824, 824, 86, 'The watering can was repainted'),
      diff('g-hanging', 'moved', 352, 238, 102, 'A hanging fern swung to a new hook'),
      diff('g-cactus', 'added', 622, 696, 82, 'The cactus grew a flower overnight'),
      diff('g-sun', 'resized', 152, 152, 92, 'The sun through the glass shrank'),
      diff('g-mushroom', 'gone', 384, 884, 80, 'The mushroom cluster is gone'),
    ],
  },
  {
    id: 'observatory',
    name: 'Desert Observatory',
    tagline: 'A brass telescope, a ringed planet and cold campfire tea.',
    par: 200,
    accent: '#ffd166',
    sky: ['#0d1230', '#26306b', '#7a4a7e'],
    diffs: [
      diff('o-ring', 'gone', 802, 182, 100, 'The planet lost its ring'),
      diff('o-scope', 'flipped', 486, 428, 104, 'The telescope swung around'),
      diff('o-cactus', 'gone', 152, 716, 88, 'The tall cactus lost an arm'),
      diff('o-tent', 'colour', 824, 756, 90, 'The tent window lit up'),
      diff('o-fire', 'resized', 652, 856, 90, 'The campfire burned down smaller'),
      diff('o-star', 'added', 262, 140, 78, 'A new star joined the constellation'),
      diff('o-dome', 'colour', 352, 382, 84, 'The dome slit window changed colour'),
      diff('o-flag', 'gone', 352, 238, 78, 'The observatory flag is gone'),
    ],
  },
  {
    id: 'undersea',
    name: 'Undersea Garden',
    tagline: 'Coral towers, a treasure chest and a turtle in no hurry.',
    par: 210,
    accent: '#5ee6e6',
    sky: ['#062a4a', '#0b4a6e', '#12809a'],
    diffs: [
      diff('u-fish', 'colour', 602, 348, 84, 'One fish changed colour'),
      diff('u-bubble', 'count', 302, 298, 86, 'A big bubble joined the column'),
      diff('u-chest', 'gone', 722, 826, 96, 'The chest lost its glowing gem'),
      diff('u-starfish', 'gone', 182, 882, 82, 'The orange starfish wandered off'),
      diff('u-jelly', 'added', 862, 262, 90, 'A jellyfish drifted into the garden'),
      diff('u-kelp', 'resized', 122, 648, 96, 'The tall kelp was trimmed shorter'),
      diff('u-turtle', 'pattern', 452, 518, 98, 'The turtle shell spots rearranged'),
      diff('u-coral', 'colour', 884, 698, 88, 'A coral branch changed colour'),
    ],
  },
];

/** Look a scene up by index, clamped into range. */
export function sceneAt(index) {
  return SCENES[Math.max(0, Math.min(SCENES.length - 1, index))];
}

/** Total planted differences across the whole campaign. */
export function totalDiffs() {
  return SCENES.reduce((sum, scene) => sum + scene.diffs.length, 0);
}

/** Find one difference definition by id across all scenes (or null). */
export function diffById(id) {
  for (const scene of SCENES) {
    const found = scene.diffs.find((d) => d.id === id);
    if (found) return found;
  }
  return null;
}
