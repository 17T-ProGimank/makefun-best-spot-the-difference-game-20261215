// The ten twin-lantern scenes: palettes, seeded scatter and 100 planted lies.
// Pure data + generation (no DOM), so the self-test can audit every scene.
// Panel space is 612x560; both panels share one element list, and only the
// ten hero props differ between the left picture and the right picture.

import { makeRng } from './rng.js';

export const PANEL_WIDTH = 612;
export const PANEL_HEIGHT = 560;
export const DIFFERENCE_KINDS = [
  'missing', 'added', 'recolor', 'moved', 'resized',
  'pattern', 'count', 'flipped', 'lit', 'sign',
];

// hero tuple: [kind, propType, x, y, size, checklistLabel, options?]
function scene(name, backdrop, horizon, palette, scatter, heroes) {
  return {
    name, backdrop, horizon, palette, scatter,
    par: 140 + heroes.length * 4,
    differences: heroes.map(([kind, type, x, y, size, label, options = {}], index) => ({
      index, kind, type, x, y, size, label,
      colorA: options.a || palette.accent,
      colorB: options.b || palette.accent2,
      textA: options.textA || '', textB: options.textB || '',
      dx: options.dx ?? 48, dy: options.dy ?? 0,
      scale: options.scale ?? 1.55, extra: options.extra ?? 2,
      flip: Boolean(options.flip), lit: options.lit ?? true,
    })),
  };
}

export const SCENES = [
  scene('Harbor Dawn', 'harbor', 372,
    { skyTop: '#2b4a7a', skyBot: '#f2a65a', ground: '#1d5f73', ground2: '#174a5c', silhouette: '#22355c', accent: '#ffd166', accent2: '#ef476f', props: ['#ffd166', '#f4f1de', '#e07a5f', '#81b29a', '#f2cc8f'] },
    [['star', 22, 'sky', 8, 15], ['cloud', 6, 'sky', 34, 58], ['bird', 7, 'sky', 16, 24], ['wave', 26, 'ground', 22, 40], ['boat', 5, 'mid', 30, 46], ['barrel', 6, 'shore', 24, 34], ['crate', 5, 'shore', 24, 34], ['lantern', 6, 'shore', 22, 30]],
    [
      ['missing', 'anchor', 86, 452, 52, 'Anchor gone'],
      ['recolor', 'boat', 300, 408, 74, 'Sail changed colour', { a: '#f4f1de', b: '#ef476f' }],
      ['lit', 'lantern', 520, 300, 46, 'Lamp went dark'],
      ['moved', 'barrel', 150, 512, 44, 'Barrel rolled away', { dx: 54 }],
      ['sign', 'sign', 430, 150, 62, 'Harbour sign renamed', { textA: 'PIER 9', textB: 'PIER 6' }],
      ['added', 'fish', 228, 460, 44, 'Fish jumped in'],
      ['resized', 'moon', 96, 84, 52, 'Moon swelled', { scale: 1.6 }],
      ['pattern', 'flag', 352, 238, 48, 'Flag lost its stripes'],
      ['count', 'bird', 470, 84, 30, 'Two extra gulls', { extra: 2 }],
      ['flipped', 'boat', 486, 452, 66, 'Boat turned around', { a: '#81b29a' }],
    ]),

  scene('Lantern Market', 'market', 400,
    { skyTop: '#1d1b4b', skyBot: '#7b2d8b', ground: '#3a2a52', ground2: '#2c1f42', silhouette: '#241a3d', accent: '#ffb703', accent2: '#fb7185', props: ['#ffb703', '#fb7185', '#f4f1de', '#8ecae6', '#95d5b2'] },
    [['star', 26, 'sky', 7, 13], ['lantern', 16, 'sky', 20, 34], ['jar', 10, 'ground', 22, 34], ['crate', 8, 'ground', 26, 40], ['flower', 10, 'ground', 18, 28], ['flag', 8, 'sky', 24, 36], ['barrel', 6, 'ground', 26, 36], ['gift', 6, 'ground', 24, 34]],
    [
      ['lit', 'lantern', 92, 128, 54, 'Big lantern unlit'],
      ['missing', 'teapot', 210, 452, 50, 'Teapot vanished'],
      ['recolor', 'umbrella', 420, 330, 78, 'Awning changed colour', { a: '#fb7185', b: '#2ec4b6' }],
      ['sign', 'sign', 306, 120, 66, 'Stall sign rewritten', { textA: 'TEA 5', textB: 'TEA 9' }],
      ['added', 'cat', 512, 486, 48, 'Cat moved in'],
      ['moved', 'jar', 140, 330, 46, 'Jar slid sideways', { dx: -52 }],
      ['pattern', 'gift', 330, 486, 50, 'Gift wrap went plain'],
      ['count', 'lantern', 500, 150, 36, 'Extra lanterns lit', { extra: 2 }],
      ['resized', 'moon', 540, 66, 44, 'Moon shrank', { scale: 0.58 }],
      ['flipped', 'flag', 190, 210, 52, 'Banner mirrored'],
    ]),

  scene('Alpine Cabin', 'alpine', 392,
    { skyTop: '#7fb2e5', skyBot: '#dceefb', ground: '#eef6fb', ground2: '#d7e8f4', silhouette: '#5b7fa6', accent: '#d64541', accent2: '#2a9d8f', props: ['#2f6f4e', '#d64541', '#f4f1de', '#8a5a3b', '#4361ee'] },
    [['cloud', 7, 'sky', 36, 60], ['pine', 18, 'mid', 44, 84], ['snowflake', 24, 'sky', 10, 18], ['stone', 10, 'ground', 16, 30], ['flower', 8, 'ground', 14, 22], ['bird', 5, 'sky', 16, 24], ['mushroom', 6, 'ground', 20, 30], ['grass', 12, 'ground', 18, 30]],
    [
      ['missing', 'snowman', 110, 462, 66, 'Snowman melted away'],
      ['recolor', 'house', 330, 330, 104, 'Cabin roof repainted', { a: '#d64541', b: '#4361ee' }],
      ['lit', 'lantern', 486, 282, 44, 'Trail lantern dark'],
      ['moved', 'pine', 510, 420, 84, 'Pine shifted downhill', { dx: -50, dy: 18 }],
      ['sign', 'sign', 150, 250, 60, 'Trail sign changed', { textA: 'SUMMIT', textB: 'VALLEY' }],
      ['added', 'owl', 472, 166, 44, 'Owl arrived'],
      ['resized', 'gift', 220, 500, 44, 'Parcel grew', { scale: 1.6 }],
      ['pattern', 'tent', 478, 506, 66, 'Tent stripes gone'],
      ['count', 'mushroom', 66, 372, 34, 'More mushrooms', { extra: 3 }],
      ['flipped', 'flag', 392, 218, 46, 'Summit flag flipped'],
    ]),

  scene('Glass Greenhouse', 'greenhouse', 420,
    { skyTop: '#bfe8d8', skyBot: '#eafaf1', ground: '#7a5c3e', ground2: '#654a30', silhouette: '#4e7a63', accent: '#ef476f', accent2: '#ffd166', props: ['#2a9d8f', '#ef476f', '#ffd166', '#95d5b2', '#f4f1de'] },
    [['leaf', 20, 'sky', 18, 32], ['flower', 16, 'ground', 20, 34], ['jar', 10, 'ground', 24, 36], ['mushroom', 8, 'ground', 20, 32], ['butterfly', 8, 'sky', 20, 30], ['grass', 14, 'ground', 20, 34], ['stone', 8, 'ground', 14, 26], ['cloud', 4, 'sky', 34, 52]],
    [
      ['recolor', 'flower', 100, 452, 54, 'Orchid changed colour', { a: '#ef476f', b: '#4361ee' }],
      ['missing', 'teapot', 486, 486, 48, 'Watering can gone'],
      ['added', 'butterfly', 300, 170, 46, 'Butterfly landed'],
      ['moved', 'jar', 196, 330, 48, 'Pot slid along bench', { dx: 54 }],
      ['sign', 'sign', 420, 110, 64, 'Label rewritten', { textA: 'FERNS', textB: 'ROSES' }],
      ['resized', 'mushroom', 520, 340, 52, 'Mushroom ballooned', { scale: 1.6 }],
      ['pattern', 'umbrella', 150, 190, 70, 'Parasol went plain'],
      ['count', 'flower', 350, 500, 36, 'Extra blooms', { extra: 3 }],
      ['flipped', 'leaf', 76, 120, 52, 'Big leaf mirrored'],
      ['lit', 'lantern', 540, 150, 44, 'Grow lamp switched off'],
    ]),

  scene('Desert Observatory', 'observatory', 404,
    { skyTop: '#141433', skyBot: '#5c3a7a', ground: '#d9a05b', ground2: '#c2853f', silhouette: '#2c2350', accent: '#ffd166', accent2: '#8ecae6', props: ['#ffd166', '#f4f1de', '#e07a5f', '#8ecae6', '#95d5b2'] },
    [['star', 34, 'sky', 7, 14], ['cactus', 9, 'ground', 36, 64], ['stone', 12, 'ground', 14, 28], ['grass', 10, 'ground', 16, 26], ['lantern', 6, 'ground', 20, 30], ['crate', 5, 'ground', 24, 34], ['bird', 4, 'sky', 16, 22], ['flower', 6, 'ground', 14, 22]],
    [
      ['missing', 'telescope', 430, 300, 84, 'Telescope packed away'],
      ['lit', 'window', 196, 300, 42, 'Dome window dark'],
      ['recolor', 'tent', 110, 486, 72, 'Tent changed colour', { a: '#e07a5f', b: '#2a9d8f' }],
      ['moved', 'cactus', 540, 462, 70, 'Cactus walked off', { dx: -56 }],
      ['sign', 'sign', 306, 470, 62, 'Star chart renamed', { textA: 'ORION', textB: 'LYRA' }],
      ['added', 'cat', 230, 518, 44, 'Desert cat appeared'],
      ['resized', 'moon', 84, 80, 54, 'Moon swelled', { scale: 1.55 }],
      ['pattern', 'flag', 500, 160, 48, 'Flag lost its dots'],
      ['count', 'star', 360, 90, 26, 'New stars appeared', { extra: 3 }],
      ['flipped', 'camel', 392, 502, 76, 'Camel faced away'],
    ]),

  scene('Undersea Garden', 'undersea', 430,
    { skyTop: '#0b3d66', skyBot: '#12708a', ground: '#d9c08a', ground2: '#c2a66d', silhouette: '#0a2f4d', accent: '#ff8fab', accent2: '#ffd166', props: ['#ff8fab', '#ffd166', '#95d5b2', '#f4f1de', '#e07a5f'] },
    [['bubble', 28, 'sky', 8, 20], ['coral', 14, 'ground', 34, 64], ['fish', 10, 'sky', 24, 40], ['shell', 10, 'ground', 18, 30], ['leaf', 12, 'ground', 26, 44], ['stone', 8, 'ground', 16, 30], ['star', 8, 'ground', 18, 28], ['jellyfish', 5, 'sky', 30, 48]],
    [
      ['added', 'crab', 120, 500, 54, 'Crab scuttled in'],
      ['recolor', 'coral', 470, 452, 76, 'Coral changed colour', { a: '#ff8fab', b: '#8ecae6' }],
      ['missing', 'key', 306, 500, 44, 'Sunken key gone'],
      ['moved', 'shell', 210, 420, 46, 'Shell drifted', { dx: 52, dy: -16 }],
      ['sign', 'sign', 430, 140, 62, 'Wreck sign renamed', { textA: 'SS PEARL', textB: 'SS CORAL' }],
      ['resized', 'jellyfish', 110, 160, 62, 'Jellyfish grew', { scale: 1.55 }],
      ['pattern', 'fish', 330, 250, 58, 'Fish stripes vanished'],
      ['count', 'bubble', 520, 260, 26, 'Extra bubbles', { extra: 3 }],
      ['flipped', 'fish', 180, 300, 56, 'Fish turned around', { a: '#ffd166' }],
      ['lit', 'lantern', 548, 408, 46, 'Diver lamp went out'],
    ]),

  scene('Festival Pier', 'pier', 386,
    { skyTop: '#35507a', skyBot: '#f2a65a', ground: '#8a5a3b', ground2: '#74482c', silhouette: '#2c3e63', accent: '#ef476f', accent2: '#ffd166', props: ['#ef476f', '#ffd166', '#2ec4b6', '#f4f1de', '#fb7185'] },
    [['flag', 18, 'sky', 22, 36], ['balloon', 10, 'sky', 26, 42], ['lantern', 10, 'sky', 20, 32], ['crate', 8, 'ground', 26, 40], ['barrel', 7, 'ground', 26, 38], ['star', 14, 'sky', 7, 12], ['gift', 7, 'ground', 24, 36], ['bird', 6, 'sky', 16, 24]],
    [
      ['pattern', 'balloon', 104, 150, 60, 'Balloon went plain'],
      ['missing', 'wheel', 452, 210, 120, 'Ferris wheel vanished'],
      ['recolor', 'umbrella', 190, 420, 80, 'Stall awning recoloured', { a: '#2ec4b6', b: '#ef476f' }],
      ['added', 'cat', 530, 500, 46, 'Pier cat appeared'],
      ['moved', 'barrel', 330, 500, 48, 'Barrel rolled', { dx: 56 }],
      ['sign', 'sign', 300, 120, 66, 'Pier sign rewritten', { textA: 'RIDES 5', textB: 'RIDES 8' }],
      ['count', 'flag', 150, 250, 34, 'Extra bunting flags', { extra: 3 }],
      ['resized', 'gift', 430, 496, 46, 'Prize box grew', { scale: 1.6 }],
      ['flipped', 'boat', 96, 330, 62, 'Boat mirrored'],
      ['lit', 'lantern', 548, 120, 46, 'Pier lamp unlit'],
    ]),

  scene('Clock Library', 'library', 428,
    { skyTop: '#4a3226', skyBot: '#6b4a33', ground: '#5c4030', ground2: '#4a3325', silhouette: '#38261b', accent: '#ffd166', accent2: '#95d5b2', props: ['#c1666b', '#ffd166', '#95d5b2', '#8ecae6', '#e07a5f'] },
    [['book', 30, 'mid', 24, 40], ['jar', 8, 'ground', 22, 34], ['lantern', 7, 'sky', 20, 32], ['crate', 6, 'ground', 26, 40], ['flower', 6, 'ground', 18, 28], ['star', 10, 'sky', 7, 12], ['gift', 5, 'ground', 24, 34], ['leaf', 8, 'ground', 18, 30]],
    [
      ['missing', 'clock', 306, 140, 84, 'Grand clock gone'],
      ['recolor', 'book', 110, 330, 56, 'Big book recoloured', { a: '#c1666b', b: '#2a9d8f' }],
      ['moved', 'teapot', 470, 486, 48, 'Teapot slid', { dx: -54 }],
      ['sign', 'sign', 150, 120, 64, 'Shelf sign changed', { textA: 'POEMS', textB: 'MAPS' }],
      ['added', 'owl', 520, 180, 48, 'Owl on the shelf'],
      ['resized', 'key', 210, 486, 48, 'Brass key grew', { scale: 1.6 }],
      ['pattern', 'gift', 350, 500, 50, 'Parcel wrap plain'],
      ['count', 'lantern', 90, 200, 34, 'Extra reading lamps', { extra: 2 }],
      ['flipped', 'cat', 430, 340, 52, 'Library cat mirrored'],
      ['lit', 'window', 522, 316, 52, 'Window went dark'],
    ]),

  scene('Caravan Oasis', 'oasis', 398,
    { skyTop: '#f2a65a', skyBot: '#f7d08a', ground: '#e3b26a', ground2: '#d09c4e', silhouette: '#b0763a', accent: '#2a9d8f', accent2: '#c1666b', props: ['#2a9d8f', '#c1666b', '#f4f1de', '#e07a5f', '#4361ee'] },
    [['palm', 8, 'mid', 70, 110], ['grass', 16, 'ground', 18, 32], ['stone', 10, 'ground', 14, 28], ['jar', 9, 'ground', 24, 38], ['crate', 7, 'ground', 26, 40], ['flower', 10, 'ground', 16, 26], ['bird', 9, 'sky', 16, 24], ['cloud', 6, 'sky', 36, 58], ['balloon', 5, 'sky', 26, 40], ['flag', 6, 'sky', 24, 36]],
    [
      ['flipped', 'camel', 150, 452, 88, 'Lead camel turned'],
      ['missing', 'tent', 440, 430, 92, 'Tent struck camp'],
      ['recolor', 'umbrella', 300, 330, 76, 'Shade cloth recoloured', { a: '#c1666b', b: '#4361ee' }],
      ['moved', 'jar', 530, 510, 46, 'Water jar moved', { dx: -52 }],
      ['sign', 'sign', 110, 150, 62, 'Oasis sign renamed', { textA: 'WELLS 3', textB: 'WELLS 5' }],
      ['added', 'cat', 350, 510, 44, 'Oasis cat appeared'],
      ['resized', 'sun', 520, 84, 56, 'Sun shrank', { scale: 0.6 }],
      ['pattern', 'gift', 220, 510, 48, 'Trade bundle plain'],
      ['count', 'palm', 70, 330, 70, 'Extra palm sprouted', { extra: 1 }],
      ['lit', 'lantern', 400, 210, 46, 'Caravan lantern out'],
    ]),

  scene('Winter Village', 'winter', 404,
    { skyTop: '#1d2b53', skyBot: '#4a5a8a', ground: '#eef4fb', ground2: '#d9e6f5', silhouette: '#2c3a63', accent: '#ef476f', accent2: '#ffd166', props: ['#ef476f', '#ffd166', '#95d5b2', '#f4f1de', '#8ecae6'] },
    [['snowflake', 30, 'sky', 9, 17], ['pine', 14, 'mid', 48, 92], ['lantern', 9, 'ground', 20, 32], ['gift', 8, 'ground', 24, 36], ['stone', 7, 'ground', 14, 26], ['star', 16, 'sky', 7, 12], ['barrel', 5, 'ground', 24, 34], ['bird', 4, 'sky', 16, 22]],
    [
      ['lit', 'window', 150, 360, 48, 'Cottage window dark'],
      ['missing', 'snowman', 480, 470, 72, 'Snowman vanished'],
      ['recolor', 'house', 330, 340, 110, 'Cottage repainted', { a: '#ef476f', b: '#2ec4b6' }],
      ['added', 'owl', 90, 180, 46, 'Owl in the pine'],
      ['moved', 'gift', 220, 510, 48, 'Gift slid in snow', { dx: 54 }],
      ['sign', 'sign', 470, 140, 64, 'Village sign changed', { textA: 'NORTH', textB: 'SOUTH' }],
      ['resized', 'moon', 84, 76, 50, 'Moon grew', { scale: 1.6 }],
      ['pattern', 'flag', 300, 180, 50, 'Banner went plain'],
      ['count', 'lantern', 540, 300, 34, 'Extra street lamps', { extra: 2 }],
      ['flipped', 'cat', 380, 500, 48, 'Village cat mirrored'],
    ]),
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.differences.length, 0);
export const TOTAL_STARS = SCENES.length * 3;
export const parForScene = (sceneIndex) => 130 + sceneIndex * 12;

// Seeded scatter: identical for both panels, kept clear of the hero props so
// every planted lie stays findable, but dense enough to hide in plain sight.
export function buildSceneElements(sceneIndex, seed) {
  const def = SCENES[sceneIndex];
  const rng = makeRng(seed + sceneIndex * 7919);
  const elements = [];
  const zoneRange = {
    sky: [26, Math.max(60, def.horizon - 120)],
    mid: [def.horizon - 90, def.horizon + 30],
    shore: [def.horizon + 70, PANEL_HEIGHT - 36],
    ground: [def.horizon + 26, PANEL_HEIGHT - 30],
  };
  for (const [type, count, zone, sizeMin, sizeMax] of def.scatter) {
    const [yLow, yHigh] = zoneRange[zone];
    for (let i = 0; i < count; i++) {
      const x = rng.range(24, PANEL_WIDTH - 24);
      const y = rng.range(yLow, yHigh);
      const tooClose = def.differences.some(
        (d) => Math.hypot(d.x - x, d.y - y) < d.size * 0.72 + 16,
      );
      if (tooClose) continue;
      elements.push({
        type, x, y,
        size: rng.range(sizeMin, sizeMax),
        color: rng.pick(def.palette.props),
        flip: rng.chance(0.5),
        lit: rng.chance(0.75),
        pattern: rng.chance(0.5),
        seed: rng.int(1, 99999),
      });
    }
  }
  // Top up with small filler props until the picture is properly dense:
  // at least 84 scattered elements hide the ten heroes in plain sight.
  const fillerTypes = def.scatter.filter(([, , , , sizeMax]) => sizeMax <= 64);
  let attempts = 0;
  while (elements.length < 84 && attempts < 600) {
    attempts += 1;
    const [type, , zone, sizeMin, sizeMax] = rng.pick(fillerTypes);
    const [yLow, yHigh] = zoneRange[zone];
    const x = rng.range(20, PANEL_WIDTH - 20);
    const y = rng.range(yLow, yHigh);
    const tooClose = def.differences.some(
      (d) => Math.hypot(d.x - x, d.y - y) < d.size * 0.62 + 12,
    );
    if (tooClose) continue;
    elements.push({
      type, x, y,
      size: rng.range(sizeMin, sizeMax) * 0.82,
      color: rng.pick(def.palette.props),
      flip: rng.chance(0.5),
      lit: rng.chance(0.75),
      pattern: rng.chance(0.5),
      seed: rng.int(1, 99999),
    });
  }
  elements.sort((a, b) => a.y - b.y);
  return elements;
}

// How one hero prop appears on a given side ('left' is the original picture).
export function heroVariant(difference, side) {
  const base = {
    visible: true, x: difference.x, y: difference.y, size: difference.size,
    color: difference.colorA, flip: difference.flip, lit: difference.lit,
    pattern: true, extra: 0, text: difference.textA,
  };
  if (side === 'left') {
    if (difference.kind === 'added') base.visible = false;
    return base;
  }
  switch (difference.kind) {
    case 'missing': base.visible = false; break;
    case 'recolor': base.color = difference.colorB; break;
    case 'moved': base.x += difference.dx; base.y += difference.dy; break;
    case 'resized': base.size = difference.size * difference.scale; break;
    case 'pattern': base.pattern = false; break;
    case 'count': base.extra = difference.extra; break;
    case 'flipped': base.flip = !difference.flip; break;
    case 'lit': base.lit = !difference.lit; break;
    case 'sign': base.text = difference.textB; break;
    default: break;
  }
  return base;
}

// Nearest unfound difference within click range of a panel-space point.
export function differenceAtPoint(sceneIndex, x, y, found) {
  const def = SCENES[sceneIndex];
  let best = -1;
  let bestDistance = Infinity;
  def.differences.forEach((d, index) => {
    if (found && found[index]) return;
    for (const side of ['left', 'right']) {
      const variant = heroVariant(d, side);
      const distance = Math.hypot(variant.x - x, variant.y - y);
      const reach = Math.max(34, variant.size * 0.62);
      if (distance < reach && distance < bestDistance) {
        best = index;
        bestDistance = distance;
      }
    }
  });
  return best;
}
