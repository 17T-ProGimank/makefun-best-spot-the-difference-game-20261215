// painters.js — the six illustrated scenes. Each painter draws one panel in
// 1000x1000 scene space. The left panel is painted with an empty mutation
// set; the right panel with the set of planted difference ids, and each
// painter checks `has(id)` at exactly the spot scenes.js describes. Both
// panels share the same seed, so every scattered star, cobble and bubble
// lands identically — only the eight planted differences diverge.
//
// Density is the difficulty: every scene carries 60+ drawn elements (bunting,
// jars, pines, panes, coral...) so differences hide in a busy picture rather
// than sitting alone on a blank ground.

import { scatter, variantPick } from './rng.js';

/** Dispatch to the painter for a scene id. */
export function paintScene(pen, sceneId, opts) {
  const paint = PAINTERS[sceneId] || paintHarbor;
  paint(pen, opts);
}

/** Convenience: is this difference active on the panel being painted? */
function has(opts, id) {
  return opts.mutated.has(id);
}

// ---------------------------------------------------------------- harbor
function paintHarbor(p, o) {
  p.sky(['#33507e', '#c97b96', '#f7c489', '#ffe3ae']);
  // Rising sun (h-sun: smaller on the twin) with halo and rays.
  const sunR = has(o, 'h-sun') ? 44 : 68;
  p.glow(838, 168, 190, 'rgba(255,205,120,0.45)');
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + o.t * 0.02;
    p.line(838 + Math.cos(a) * (sunR + 14), 168 + Math.sin(a) * (sunR + 14),
      838 + Math.cos(a) * (sunR + 38), 168 + Math.sin(a) * (sunR + 38),
      'rgba(255,190,110,0.7)', 7);
  }
  p.circle(838, 168, sunR, '#ffd98a');
  p.circle(838, 168, sunR * 0.78, '#ffe9b8');
  // Dawn clouds.
  p.cloud(300, 130, 1.15, 'rgba(255,214,196,0.85)');
  p.cloud(560, 86, 0.8, 'rgba(255,226,210,0.75)');
  p.cloud(120, 250, 0.7, 'rgba(244,190,196,0.7)');
  p.cloud(660, 250, 0.62, 'rgba(255,220,200,0.65)');
  // Gull flock (h-gull: one bird missing on the twin).
  const gulls = [[712, 172], [640, 128], [776, 108], [560, 190], [470, 120], [820, 300], [380, 210]];
  gulls.forEach(([gx, gy], i) => {
    if (i === 0 && has(o, 'h-gull')) return;
    const flap = Math.sin(o.t * 5 + i * 1.3) * 7;
    p.curve(gx - 26, gy + flap, gx - 8, gy - 12, gx, gy, '#33415e', 5);
    p.curve(gx, gy, gx + 8, gy - 12, gx + 26, gy + flap, '#33415e', 5);
  });
  // Distant headland and far sailboats.
  p.poly([[0, 520], [210, 452], [430, 520], [430, 560], [0, 560]], '#5d6f96');
  p.poly([[700, 540], [880, 486], [1000, 530], [1000, 565], [700, 565]], '#6b7ca3');
  for (const [bx, by, s] of [[300, 528, 0.5], [620, 540, 0.42], [910, 522, 0.36]]) {
    p.tri(bx, by - 62 * s, bx, by, bx + 40 * s, by, 'rgba(255,244,224,0.9)');
    p.rect(bx - 26 * s, by, 58 * s, 9 * s, '#4a3a30');
  }
  // Sea with sun glitter path.
  p.band(545, 1000, ['#3e7ea6', '#2b5f86', '#1d4768']);
  p.waves(o.seed, 'harbor-sea', 575, 830, 'rgba(190,230,250,0.5)', o.t);
  for (let i = 0; i < 9; i++) {
    const gy = 575 + i * 34;
    const gw = 46 + i * 13;
    p.line(838 - gw / 2 + Math.sin(o.t * 2 + i) * 8, gy, 838 + gw / 2, gy,
      'rgba(255,205,130,0.55)', 6);
  }
  // Lighthouse on its rock (h-stripe: band colour; h-window: extra lit window).
  p.poly([[52, 860], [96, 700], [205, 700], [252, 860]], '#4c5468');
  p.poly([[80, 860], [118, 730], [190, 730], [222, 860]], '#5d677e');
  const stripe = has(o, 'h-stripe')
    ? variantPick(o.seed, 'h-stripe', '#2e8f86', '#7a4fa3')
    : '#d94f4f';
  p.poly([[104, 712], [116, 300], [182, 300], [196, 712]], '#f4ead8');
  p.poly([[110, 560], [114, 430], [186, 430], [190, 560]], stripe);
  p.poly([[108, 660], [110, 600], [192, 600], [194, 660]], stripe);
  p.rect(106, 268, 88, 34, '#33415e');
  p.tri(96, 270, 204, 270, 150, 208, '#33415e');
  p.circle(150, 285, 15, '#ffe9a8');
  p.glow(150, 285, 90, 'rgba(255,225,150,0.4)');
  // Rotating light beam, subtle at dawn.
  const beamA = Math.sin(o.t * 0.35) * 0.22;
  p.poly([[150, 285],
    [150 + Math.cos(beamA) * 420, 285 + Math.sin(beamA) * 420 - 44],
    [150 + Math.cos(beamA) * 420, 285 + Math.sin(beamA) * 420 + 44]],
  'rgba(255,240,190,0.13)');
  p.roundRect(136, 356, 28, 40, 12, '#ffe9a8');
  p.roundRect(136, 458, 28, 40, 12, has(o, 'h-window') ? '#ffe9a8' : '#33415e');
  p.roundRect(134, 622, 32, 56, 14, '#6b4a2f');
  // Big fishing boat, centre-left (h-flag: pennant gone on the twin).
  const bob = Math.sin(o.t * 1.6) * 5;
  p.line(415, 420 + bob, 415, 660 + bob, '#5a3d26', 9);
  p.tri(415, 440 + bob, 415, 630 + bob, 545, 630 + bob, '#f7ecd4');
  p.tri(415, 470 + bob, 415, 630 + bob, 300, 630 + bob, '#e8d9bc');
  p.line(415, 440 + bob, 545, 630 + bob, 'rgba(90,61,38,0.6)', 3.4);
  p.line(415, 470 + bob, 300, 630 + bob, 'rgba(90,61,38,0.6)', 3.4);
  if (!has(o, 'h-flag')) {
    const wave = Math.sin(o.t * 6) * 6;
    p.poly([[415, 398 + bob], [478, 414 + bob + wave], [415, 434 + bob]], '#d94f4f');
  }
  p.poly([[272, 656 + bob], [572, 656 + bob], [522, 726 + bob], [322, 726 + bob]], '#8a4a34');
  p.rect(272, 642 + bob, 300, 18, '#a85f40');
  for (const px of [340, 415, 490]) p.circle(px, 688 + bob, 13, '#ffe9a8');
  p.crate(360, 622 + bob, 0.62, '#b07a45', '#7a5228');
  p.barrel(492, 618 + bob, 0.6, '#96683a', '#5a3d26');
  p.ellipse(420, 738 + bob, 180, 13, 'rgba(20,50,80,0.35)');
  // Small boat, right (h-sail: sail colour).
  const bob2 = Math.sin(o.t * 1.6 + 2.1) * 6;
  const sail = has(o, 'h-sail')
    ? variantPick(o.seed, 'h-sail', '#7a4fa3', '#2e8f86')
    : '#e8b84b';
  p.line(762, 500 + bob2, 762, 700 + bob2, '#5a3d26', 8);
  p.tri(762, 516 + bob2, 762, 688 + bob2, 868, 688 + bob2, sail);
  p.tri(762, 545 + bob2, 762, 688 + bob2, 678, 688 + bob2, '#f7ecd4');
  p.poly([[656, 700 + bob2], [884, 700 + bob2], [842, 758 + bob2], [698, 758 + bob2]], '#3f6d8e');
  p.rect(656, 688 + bob2, 228, 16, '#5588ab');
  p.circle(770, 726 + bob2, 11, '#ffe9a8');
  p.ellipse(770, 772 + bob2, 140, 11, 'rgba(20,50,80,0.35)');
  // Buoys bobbing between the boats.
  for (const [bx, by] of [[610, 800], [180, 790], [930, 820]]) {
    const bb = Math.sin(o.t * 2 + bx) * 6;
    p.tri(bx - 20, by + bb, bx + 20, by + bb, bx, by - 42 + bb, '#d94f4f');
    p.rect(bx - 20, by + bb, 40, 12, '#f4ead8');
    p.circle(bx, by - 48 + bb, 7, '#ffe9a8');
  }
  // Dock across the bottom: planks, posts, lantern, crates, barrels.
  p.rect(0, 852, 1000, 148, '#7a5a3a');
  for (let i = 0; i < 10; i++) p.line(0, 866 + i * 15, 1000, 866 + i * 15, 'rgba(60,40,22,0.45)', 3);
  for (let i = 0; i < 8; i++) p.line(70 + i * 130, 852, 70 + i * 130, 1000, 'rgba(60,40,22,0.35)', 3);
  for (const px of [60, 330, 600, 870]) {
    p.rect(px, 800, 22, 70, '#5a3d26');
    p.circle(px + 11, 796, 9, '#ffe9a8');
    p.glow(px + 11, 796, 52, 'rgba(255,220,150,0.35)');
  }
  p.crate(120, 918, 0.95, '#b07a45', '#7a5228');
  p.crate(120, 838, 0.72, '#c08a50', '#7a5228');
  p.crate(640, 922, 0.9, '#b07a45', '#7a5228');
  p.crate(716, 930, 0.7, '#c08a50', '#7a5228');
  if (has(o, 'h-crate')) p.crate(828, 884, 0.85, '#a8703e', '#6e4a24');
  else p.ellipse(828, 928, 52, 10, 'rgba(60,40,22,0.3)');
  // h-barrel: the barrel stands left, or rolled right on the twin.
  p.barrel(has(o, 'h-barrel') ? 336 : 248, 886, 0.95, '#96683a', '#4c3420');
  p.barrel(540, 916, 0.8, '#a8703e', '#4c3420');
  // Coiled rope, fish basket, gull perched on a post.
  for (let i = 0; i < 3; i++) p.ring(452, 934, 34 - i * 9, '#c9a86a', 6);
  p.poly([[892, 936], [964, 936], [948, 990], [908, 990]], '#8a6a42');
  p.fish(928, 928, 0.55, '#9fc6d8', '#5d8aa8', 1);
  p.ellipse(71, 762, 26, 17, '#f4f6f8');
  p.circle(92, 746, 13, '#f4f6f8');
  p.tri(103, 744, 124, 750, 103, 756, '#f59a23');
  p.circle(95, 743, 3.4, '#22304a');
  // Bunting from lighthouse to a dock pole.
  p.bunting(196, 330, 600, 800, 90, ['#d94f4f', '#f2c14e', '#2e8f86', '#f4ead8'], 10);
}

// ---------------------------------------------------------------- market
function paintMarket(p, o) {
  p.sky(['#120e2e', '#2c1c56', '#4a2560', '#6e3468']);
  p.twinkles(o.seed, 'market-stars', 90, [10, 10, 990, 420], o.t, '#ffe9f4');
  // Big moon and its small twin (m-moon: the small one is gone).
  p.glow(150, 140, 150, 'rgba(255,230,190,0.35)');
  p.circle(150, 140, 62, '#f7e8c8');
  p.circle(128, 122, 13, '#e3d0a8');
  p.circle(172, 162, 10, '#e3d0a8');
  p.circle(146, 176, 8, '#e3d0a8');
  if (!has(o, 'm-moon')) {
    p.glow(824, 138, 96, 'rgba(255,230,190,0.3)');
    p.crescent(824, 138, 42, '#f7e8c8', '#241a4e', 1);
  }
  // Rooftop silhouettes behind the stalls.
  p.poly([[0, 470], [0, 350], [120, 300], [240, 350], [240, 470]], '#1d1440');
  p.poly([[760, 470], [760, 330], [880, 282], [1000, 330], [1000, 470]], '#1d1440');
  p.poly([[330, 470], [330, 380], [500, 332], [670, 380], [670, 470]], '#241a4e');
  for (const [wx, wy] of [[70, 392], [150, 392], [420, 412], [540, 412], [840, 380], [930, 380]]) {
    p.roundRect(wx, wy, 34, 44, 8, 'rgba(255,214,140,0.9)');
  }
  // Two strings of lanterns (m-lantern: one lantern recoloured).
  const lanternColour = variantPick(o.seed, 'm-lantern', '#37c8a8', '#5a8fe8');
  p.lanternString(30, 150, 970, 120, 120,
    ['#ff7a6b', '#ffb454', '#ff7a9e', '#ffd166'], 9, o.t,
    has(o, 'm-lantern') ? 2 : -1, lanternColour);
  p.lanternString(60, 300, 940, 272, 96,
    ['#ffd166', '#ff7a9e', '#ffb454', '#ff8a5c'], 8, o.t + 2);
  // Centre banner pole (m-banner: star becomes a moon emblem).
  p.line(502, 250, 502, 560, '#3a2a1a', 9);
  p.poly([[448, 272], [556, 272], [556, 392], [502, 362], [448, 392]], '#8e2f56');
  p.poly([[448, 272], [556, 272], [556, 296], [448, 296]], '#c94f7c');
  if (has(o, 'm-banner')) p.crescent(502, 332, 26, '#ffd166', '#8e2f56', 1);
  else p.star(502, 332, 27, '#ffd166');
  p.circle(502, 244, 11, '#ffd166');
  // Three market stalls. Left awning stripes vanish on the twin (m-awning).
  stall(p, o, 218, '#c94f4f', '#f4ead8', !has(o, 'm-awning'));
  stall(p, o, 502, '#2e8f86', '#f4ead8', true);
  stall(p, o, 786, '#7a4fa3', '#ffd166', true);
  // Back shelves of bottles and hanging herb bundles fill each stall.
  for (const cx of [218, 502, 786]) {
    p.rect(cx - 128, 664, 256, 12, '#54382a');
    const bottleCols = ['#37c8a8', '#c94f7c', '#f2c14e', '#5a8fe8', '#ff8a5c', '#7fe0a8'];
    bottleCols.forEach((bc, i) => {
      const bx = cx - 108 + i * 42;
      p.roundRect(bx - 13, 606, 26, 58, 9, bc);
      p.rect(bx - 5, 588, 10, 20, bc);
      p.rect(bx - 13, 632, 26, 9, 'rgba(255,244,224,0.75)');
    });
    for (let i = 0; i < 4; i++) {
      const hx = cx - 96 + i * 64;
      p.line(hx, 540, hx, 572, 'rgba(60,40,26,0.9)', 3.4);
      p.blob(hx, 596, 30, 52, i % 2 ? '#3d995e' : '#57b877', 0);
    }
  }
  // Stall goods: spice jars (m-jar: one missing), fruit piles, fabrics.
  const jars = [[470, 758, '#e85d26'], [562, 758, '#f2c14e'], [654, 758, '#37c8a8']];
  jars.forEach(([jx, jy, jc], i) => {
    if (i === 1 && has(o, 'm-jar')) return;
    p.roundRect(jx - 34, jy - 58, 68, 86, 16, jc);
    p.ellipse(jx, jy - 58, 34, 12, '#f7e8c8');
    p.circle(jx, jy - 66, 17, jc);
    p.rect(jx - 34, jy - 6, 68, 10, 'rgba(60,30,20,0.35)');
  });
  for (const [fx, fy, fc] of [[140, 760, '#ff8a5c'], [196, 752, '#f2c14e'], [168, 716, '#ff7a6b'],
    [716, 700, '#c94f7c'], [772, 692, '#ff7a9e']]) {
    p.circle(fx, fy, 27, fc);
    p.circle(fx - 9, fy - 10, 8, 'rgba(255,255,255,0.35)');
    p.ellipse(fx + 8, fy - 28, 12, 6, '#3d995e', 0.6);
  }
  // Hanging fabrics on the right stall.
  ['#ff7a6b', '#37c8a8', '#f2c14e'].forEach((fc, i) => {
    const fx = 700 + i * 62;
    p.poly([[fx, 560], [fx + 44, 560], [fx + 38, 668], [fx + 6, 668]], fc);
    p.line(fx + 8, 600, fx + 38, 600, 'rgba(255,255,255,0.4)', 5);
    p.line(fx + 8, 632, fx + 38, 632, 'rgba(255,255,255,0.4)', 5);
  });
  // Bowl stack (m-bowls: one extra bowl on the twin).
  const bowls = has(o, 'm-bowls') ? 5 : 4;
  for (let i = 0; i < bowls; i++) {
    const by = 756 - i * 21;
    p.poly([[682, by], [762, by], [746, by + 24], [698, by + 24]],
      ['#5a8fe8', '#37c8a8', '#ff7a9e', '#ffd166', '#ff8a5c'][i]);
    p.ellipse(722, by, 40, 8, '#f4ead8');
  }
  // Hanging sign on the left stall (m-sign: swung to a new spot).
  const signX = has(o, 'm-sign') ? 236 : 118;
  p.line(signX, 486, signX, 528, '#3a2a1a', 4);
  p.roundRect(signX - 44, 528, 88, 64, 10, '#6b4a2f');
  p.star(signX, 560, 20, '#ffd166');
  // Cobblestone street with lantern reflections.
  p.band(812, 1000, ['#3a2a5e', '#2a1e4a']);
  for (const pt of scatterPts(o.seed, 'market-cobbles', 60, 20, 830, 980, 985)) {
    p.ellipse(pt.x, pt.y, 30 * pt.s, 11 * pt.s, 'rgba(150,130,200,0.22)');
  }
  for (const lx of [180, 420, 660, 880]) {
    p.ellipse(lx, 880, 60, 12, 'rgba(255,190,110,0.16)');
  }
  p.crate(90, 900, 0.9, '#8a6a42', '#5a4226');
  p.crate(90, 822, 0.66, '#9a7a4e', '#5a4226');
  p.barrel(330, 912, 0.85, '#7a5a3a', '#46301c');
  p.barrel(620, 922, 0.75, '#8a6a42', '#46301c');
  // The market cat (m-cat: only on the twin), sitting by the right stall.
  if (has(o, 'm-cat')) drawCat(p, 852, 852, '#2e2438', '#ffd166');
  else p.ellipse(852, 906, 54, 11, 'rgba(20,12,44,0.4)');
  // String of small flags low over the street.
  p.bunting(40, 640, 960, 612, 70, ['#ff7a6b', '#ffd166', '#37c8a8', '#ff7a9e'], 12);
}

/** One market stall: posts, counter, striped or plain awning, lantern. */
function stall(p, o, cx, colourA, colourB, striped) {
  p.rect(cx - 150, 520, 16, 300, '#4c3420');
  p.rect(cx + 134, 520, 16, 300, '#4c3420');
  p.rect(cx - 168, 782, 336, 34, '#6b4a2f');
  p.rect(cx - 168, 782, 336, 10, '#8a6238');
  p.rect(cx - 150, 816, 300, 60, '#54382a');
  // Awning: trapezoid with scalloped edge; stripes optional (the difference).
  p.poly([[cx - 178, 520], [cx + 178, 520], [cx + 140, 408], [cx - 140, 408]], colourA);
  if (striped) {
    for (let i = 0; i < 6; i++) {
      const fx = cx - 140 + i * 47;
      p.poly([[fx, 408], [fx + 23, 408], [fx + 34, 520], [fx - 6, 520]], colourB);
    }
  }
  for (let i = 0; i < 8; i++) {
    p.circle(cx - 156 + i * 45, 524, 23, i % 2 === 0 ? colourA : (striped ? colourB : colourA));
  }
  p.glow(cx, 610, 130, 'rgba(255,200,120,0.22)');
  p.lantern(cx - 118, 586, 0.66, '#ffb454', 'rgba(90,40,30,0.55)');
  p.lantern(cx + 118, 586, 0.66, '#ff7a9e', 'rgba(90,40,30,0.55)');
}

/** Sitting cat silhouette with glowing eyes and a curled tail. */
function drawCat(p, x, y, fur, eye) {
  p.ellipse(x, y + 18, 44, 52, fur);
  p.circle(x, y - 44, 34, fur);
  p.tri(x - 30, y - 66, x - 8, y - 66, x - 26, y - 96, fur);
  p.tri(x + 8, y - 66, x + 30, y - 66, x + 26, y - 96, fur);
  p.curve(x + 40, y + 58, x + 92, y + 52, x + 84, y - 6, fur, 15);
  p.ellipse(x - 13, y - 46, 6, 9, eye);
  p.ellipse(x + 13, y - 46, 6, 9, eye);
  p.ellipse(x - 24, y + 66, 20, 10, fur);
  p.ellipse(x + 24, y + 66, 20, 10, fur);
  p.arc(x, y - 18, 30, 0.25, Math.PI - 0.25, '#c94f7c', 8);
  p.circle(x, y + 8, 8, '#ffd166');
}

/** Local alias so painters read cleanly (seeded scatter points). */
function scatterPts(seed, key, count, x0, y0, x1, y1) {
  return scatter(seed, key, count, x0, y0, x1, y1);
}

// ----------------------------------------------------------------- cabin
function paintCabin(p, o) {
  p.sky(['#16264a', '#33507e', '#7aa3cc', '#cfe2f2']);
  p.twinkles(o.seed, 'cabin-stars', 80, [10, 10, 990, 380], o.t);
  // Brightest star (a-star: winked out on the twin).
  if (!has(o, 'a-star')) {
    p.glow(764, 148, 70, 'rgba(255,240,200,0.5)');
    p.sparkle(764, 148, 30, '#fff3c8');
  }
  p.crescent(128, 128, 46, '#f2ecd8', '#1d3260', 1);
  // Layered snowy ridges.
  p.poly([[0, 520], [180, 380], [360, 500], [540, 372], [720, 492], [900, 392], [1000, 460],
    [1000, 640], [0, 640]], '#8fb0d4');
  p.poly([[0, 600], [220, 486], [440, 590], [660, 478], [880, 580], [1000, 530],
    [1000, 720], [0, 720]], '#b9d2ea');
  for (const [px, py] of [[180, 380], [540, 372], [900, 392]]) {
    p.poly([[px - 52, py + 42], [px, py], [px + 52, py + 42], [px + 18, py + 30],
      [px, py + 48], [px - 20, py + 28]], '#ffffff');
  }
  // Pine forest band.
  const pines = [[60, 640, 0.9], [150, 668, 1.15], [262, 636, 0.8], [770, 642, 0.95],
    [872, 676, 1.2], [952, 630, 0.82], [700, 612, 0.66], [330, 606, 0.62]];
  for (const [px, py, s] of pines) {
    p.pine(px, py, s, '#1f4a3e', '#2c6650');
    p.ellipse(px, py - 262 * s, 20 * s, 9 * s, '#ffffff');
  }
  // Snowfield.
  p.band(660, 1000, ['#eaf3fc', '#c9ddef']);
  for (const pt of scatterPts(o.seed, 'cabin-drifts', 26, 20, 700, 980, 980)) {
    p.ellipse(pt.x, pt.y, 46 * pt.s, 10 * pt.s, 'rgba(170,200,232,0.5)');
  }
  // Extra young pine by the fence (a-pine: only on the twin).
  if (has(o, 'a-pine')) {
    p.pine(884, 780, 0.72, '#1f4a3e', '#2c6650');
    p.ellipse(884, 780 - 190, 15, 7, '#ffffff');
  }
  // Cabin body: log walls, stone base.
  p.rect(330, 500, 360, 250, '#8a5a36');
  for (let i = 0; i < 7; i++) p.line(330, 532 + i * 34, 690, 532 + i * 34, 'rgba(70,42,20,0.55)', 5);
  for (const lx of [330, 690]) {
    for (let i = 0; i < 7; i++) p.circle(lx, 518 + i * 34, 13, '#a8703e');
  }
  p.rect(318, 736, 384, 34, '#7d8698');
  for (let i = 0; i < 6; i++) p.ellipse(352 + i * 62, 753, 26, 13, '#97a2b5');
  // Roof with snow cap (a-roofsnow: a patch slid off on the twin).
  p.poly([[292, 512], [510, 356], [728, 512], [680, 512], [510, 404], [340, 512]], '#5d3d26');
  p.poly([[292, 512], [510, 356], [728, 512], [700, 512], [510, 378], [320, 512]], '#f4f9ff');
  if (!has(o, 'a-roofsnow')) {
    p.ellipse(502, 424, 74, 24, '#ffffff', -0.42);
    p.ellipse(448, 452, 46, 17, '#ffffff', -0.42);
  } else {
    p.poly([[440, 470], [560, 392], [600, 420], [486, 496]], '#6e4a2e');
  }
  // Icicles along the eaves.
  for (let i = 0; i < 9; i++) {
    const ix = 330 + i * 45;
    p.tri(ix - 7, 512, ix + 7, 512, ix, 512 + 30 + (i % 3) * 12, 'rgba(210,235,255,0.9)');
  }
  // Chimney and woodsmoke (a-smoke: one puff missing on the twin).
  p.rect(596, 330, 62, 118, '#8d5a4a');
  p.rect(588, 316, 78, 20, '#6e4438');
  p.rect(588, 306, 78, 12, '#ffffff');
  const puffs = [[632, 292, 30], [660, 238, 40], [700, 178, 52], [752, 116, 64]];
  puffs.forEach(([px, py, pr], i) => {
    if (i === 0 && has(o, 'a-smoke')) return;
    const drift = Math.sin(o.t * 0.9 + i * 1.4) * 7;
    p.circle(px + drift, py, pr, 'rgba(240,246,252,0.75)');
    p.circle(px + drift - pr * 0.5, py + pr * 0.3, pr * 0.66, 'rgba(240,246,252,0.6)');
  });
  // Windows (a-window: the left one goes dark on the twin).
  cabinWindow(p, 428, 562, !has(o, 'a-window'));
  cabinWindow(p, 624, 562, true);
  // Door with wreath (a-wreath: gone on the twin).
  p.roundRect(522, 586, 80, 152, 34, '#5d3d26');
  p.roundRect(532, 596, 60, 132, 26, '#6e4a2e');
  p.circle(584, 666, 6, '#ffd166');
  if (!has(o, 'a-wreath')) {
    p.ring(562, 646, 27, '#2c6650', 13);
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      p.circle(562 + Math.cos(a) * 27, 646 + Math.sin(a) * 27, 6, '#d94f4f');
    }
    p.tri(548, 618, 576, 618, 562, 638, '#d94f4f');
  }
  // Porch lantern and woodpile.
  p.line(486, 520, 486, 552, '#3a2a1a', 4);
  p.lantern(486, 586, 0.72, '#ffb454', 'rgba(90,40,30,0.55)');
  p.glow(486, 586, 80, 'rgba(255,200,120,0.3)');
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
      const lx = 724 + i * 40 + row * 18;
      const ly = 724 - row * 34;
      p.circle(lx, ly, 19, '#a8703e');
      p.ring(lx, ly, 11, '#7a5228', 4);
      p.circle(lx, ly, 4, '#7a5228');
    }
  }
  // Snowman with scarf (a-scarf: colour swap on the twin).
  p.ellipse(182, 856, 74, 16, 'rgba(160,190,225,0.6)');
  p.circle(182, 800, 62, '#ffffff');
  p.circle(182, 706, 44, '#ffffff');
  p.circle(182, 632, 32, '#ffffff');
  p.circle(170, 624, 4.4, '#22304a');
  p.circle(194, 624, 4.4, '#22304a');
  p.tri(182, 632, 182, 644, 222, 640, '#f59a23');
  p.circle(182, 692, 5.4, '#22304a');
  p.circle(182, 722, 5.4, '#22304a');
  p.line(140, 700, 82, 648, '#6e4a2e', 8);
  p.line(82, 648, 62, 622, '#6e4a2e', 6);
  p.line(224, 700, 284, 656, '#6e4a2e', 8);
  const scarf = has(o, 'a-scarf')
    ? variantPick(o.seed, 'a-scarf', '#2e8f86', '#7a4fa3')
    : '#d94f4f';
  p.arc(182, 664, 34, 0.15, Math.PI - 0.15, scarf, 17);
  p.rect(202, 676, 24, 62, scarf);
  p.line(202, 724, 226, 724, 'rgba(255,255,255,0.55)', 5);
  // Fence, sled (a-sled: slid sideways on the twin), footprints.
  for (let i = 0; i < 5; i++) {
    const fx = 788 + i * 52;
    p.rect(fx, 806, 13, 74, '#7a5a3a');
    p.tri(fx - 3, 806, fx + 16, 806, fx + 6, 786, '#7a5a3a');
  }
  p.line(782, 832, 1000, 824, '#8a6a42', 9);
  p.line(782, 862, 1000, 854, '#8a6a42', 9);
  const sledX = has(o, 'a-sled') ? 828 : 688;
  drawSled(p, sledX, 862);
  for (let i = 0; i < 6; i++) {
    p.ellipse(540 + i * 26 + (i % 2) * 14, 782 + i * 30, 13, 7, 'rgba(160,190,225,0.65)', 0.5);
  }
  // Falling snow, same flakes on both panels.
  for (const pt of scatterPts(o.seed, 'cabin-snow', 70, 10, 10, 990, 990)) {
    const fall = (pt.y + o.t * 26 * pt.s) % 1000;
    p.circle(pt.x + Math.sin(o.t + pt.a * 6) * 9, fall, 2.6 * pt.s, 'rgba(255,255,255,0.85)');
  }
}

/** Lit or dark cabin window with cross frame and sill snow. */
function cabinWindow(p, x, y, lit) {
  p.roundRect(x - 42, y - 48, 84, 96, 10, '#4c3420');
  p.roundRect(x - 34, y - 40, 68, 80, 7, lit ? '#ffd98a' : '#2c3e5e');
  if (lit) p.glow(x, y, 86, 'rgba(255,205,120,0.35)');
  p.line(x, y - 40, x, y + 40, '#4c3420', 7);
  p.line(x - 34, y, x + 34, y, '#4c3420', 7);
  p.rect(x - 48, y + 46, 96, 12, '#ffffff');
}

/** Wooden sled with runners and a rope. */
function drawSled(p, x, y) {
  p.curve(x - 86, y + 44, x + 40, y + 58, x + 104, y + 18, '#8a4a34', 9);
  p.curve(x - 86, y + 30, x + 40, y + 44, x + 100, y + 6, '#a85f40', 7);
  for (let i = 0; i < 4; i++) {
    p.rect(x - 72 + i * 42, y - 16, 34, 13, '#b07a45');
  }
  p.line(x - 60, y - 4, x - 60, y + 34, '#6e4a2e', 8);
  p.line(x + 52, y - 4, x + 52, y + 30, '#6e4a2e', 8);
  p.curve(x + 96, y + 2, x + 150, y - 26, x + 176, y + 8, '#c9a86a', 5);
}

// ------------------------------------------------------------ greenhouse
function paintGreenhouse(p, o) {
  p.sky(['#cdeeda', '#a8e0c0', '#74bd92']);
  // Sun through the glass (g-sun: smaller on the twin).
  const sunR = has(o, 'g-sun') ? 38 : 60;
  p.glow(152, 152, 170, 'rgba(255,240,170,0.55)');
  p.circle(152, 152, sunR, '#ffe9a8');
  p.circle(152, 152, sunR * 0.76, '#fff6d8');
  // Glasshouse frame: arched panes over the whole scene.
  p.arc(500, 1020, 880, Math.PI * 1.12, Math.PI * 1.88, 'rgba(240,255,248,0.75)', 14);
  p.arc(500, 1020, 700, Math.PI * 1.14, Math.PI * 1.86, 'rgba(240,255,248,0.5)', 9);
  for (let i = 0; i <= 6; i++) {
    const fx = 60 + i * 147;
    p.line(fx, 60 + Math.abs(i - 3) * 46, fx, 1000, 'rgba(240,255,248,0.4)', 8);
  }
  for (const fy of [300, 540, 780]) {
    p.line(0, fy, 1000, fy, 'rgba(240,255,248,0.32)', 7);
  }
  // Sun rays slanting through.
  for (let i = 0; i < 4; i++) {
    p.poly([[120 + i * 210, 0], [230 + i * 210, 0], [60 + i * 210, 1000], [-50 + i * 210, 1000]],
      'rgba(255,250,210,0.10)');
  }
  // Back shelf of small pots.
  p.rect(40, 452, 920, 18, '#7a5a3a');
  const shelfPots = [[110, '#c96f4a'], [300, '#a85f40'], [700, '#c96f4a'], [880, '#8a5a8e']];
  for (const [px, pc] of shelfPots) p.pottedPlant(px, 452, 0.62, pc, '#3d995e', '#2f7a4a');
  p.pottedPlant(500, 452, 0.7, '#b07a45', '#57b877', '#3d995e');
  // Hanging ferns (g-hanging: one swung to another hook on the twin).
  hangingFern(p, 150, 120);
  hangingFern(p, has(o, 'g-hanging') ? 468 : 352, 96);
  hangingFern(p, 850, 120);
  // Butterflies (g-butterfly: wing colour swap).
  const wing = has(o, 'g-butterfly')
    ? variantPick(o.seed, 'g-butterfly', '#37c8a8', '#5a8fe8')
    : '#ff8a5c';
  p.butterfly(704, 298 + Math.sin(o.t * 2.4) * 10, 1.05, wing, '#fff3c8', o.t * 9);
  p.butterfly(240, 330 + Math.sin(o.t * 2 + 2) * 9, 0.8, '#c94f7c', '#ffe9f4', o.t * 8 + 2);
  p.butterfly(880, 470 + Math.sin(o.t * 2.8 + 4) * 8, 0.66, '#f2c14e', '#8a5a2e', o.t * 10 + 4);
  // Central rose bush (g-bloom: one extra bloom on the twin).
  p.ellipse(482, 640, 150, 118, '#2f7a4a');
  p.ellipse(410, 596, 96, 80, '#3d995e');
  p.ellipse(560, 600, 92, 76, '#357f52');
  p.ellipse(482, 548, 88, 66, '#45a868');
  const blooms = [[420, 560], [520, 530], [566, 612], [446, 640], [482, 516]];
  blooms.forEach(([bx, by], i) => {
    if (i === 4 && !has(o, 'g-bloom')) return;
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5;
      p.circle(bx + Math.cos(a) * 15, by + Math.sin(a) * 15, 13, '#e85d8a');
    }
    p.circle(bx, by, 9, '#ffd166');
  });
  for (const pt of scatterPts(o.seed, 'green-leaves', 40, 350, 500, 620, 720)) {
    p.ellipse(pt.x, pt.y, 15 * pt.s, 7 * pt.s, 'rgba(120,220,160,0.5)', pt.a);
  }
  p.poly([[408, 726], [556, 726], [532, 826], [432, 826]], '#a85f40');
  p.rect(398, 706, 168, 26, '#c96f4a');
  // Bench with plants; one pot missing on the twin (g-pot).
  p.rect(60, 826, 880, 22, '#7a5a3a');
  p.rect(96, 848, 20, 110, '#5d452a');
  p.rect(884, 848, 20, 110, '#5d452a');
  if (!has(o, 'g-pot')) p.pottedPlant(252, 826, 1.0, '#c96f4a', '#3d995e', '#2f7a4a');
  else p.ellipse(252, 822, 46, 9, 'rgba(60,90,60,0.3)');
  p.pottedPlant(120, 826, 0.86, '#8a5a8e', '#57b877', '#3d995e');
  // Cactus in a pot (g-cactus: flower appears on the twin).
  p.poly([[576, 748], [668, 748], [652, 826], [592, 826]], '#b07a45');
  p.rect(568, 730, 108, 22, '#c98a50');
  p.roundRect(598, 560, 48, 176, 24, '#2f8f5e');
  p.roundRect(552, 610, 34, 86, 17, '#2f8f5e');
  p.roundRect(552, 672, 62, 30, 15, '#2f8f5e');
  p.roundRect(658, 588, 34, 96, 17, '#359e68');
  p.roundRect(630, 652, 62, 30, 15, '#359e68');
  for (const pt of scatterPts(o.seed, 'cactus-spines', 22, 560, 575, 685, 725)) {
    p.line(pt.x, pt.y, pt.x + 7, pt.y - 7, 'rgba(240,255,240,0.8)', 2.6);
  }
  if (has(o, 'g-cactus')) {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      p.circle(622 + Math.cos(a) * 17, 548 + Math.sin(a) * 17, 14, '#ff7a9e');
    }
    p.circle(622, 548, 10, '#ffd166');
  }
  // Watering can (g-can: repainted on the twin).
  const can = has(o, 'g-can')
    ? variantPick(o.seed, 'g-can', '#c94f4f', '#7a4fa3')
    : '#2e8f86';
  p.roundRect(772, 764, 104, 76, 18, can);
  p.poly([[772, 786], [706, 742], [692, 764], [772, 822]], can);
  p.circle(696, 750, 17, can);
  p.arc(824, 764, 40, Math.PI, Math.PI * 2, can, 11);
  p.line(876, 780, 916, 742, can, 13);
  for (let i = 0; i < 5; i++) {
    p.circle(672 - i * 4, 786 + i * 13 + Math.sin(o.t * 7 + i) * 2, 4.4, 'rgba(120,200,240,0.85)');
  }
  // Floor: stone tiles, mushroom cluster (g-mushroom: gone), tools, hose.
  p.band(958, 1000, ['#9db8a4', '#7d9c88']);
  for (let i = 0; i < 7; i++) p.line(80 + i * 140, 958, 40 + i * 140, 1000, 'rgba(70,100,80,0.5)', 4);
  if (!has(o, 'g-mushroom')) {
    for (const [mx, ms] of [[384, 1], [338, 0.7], [428, 0.78]]) {
      p.rect(mx - 9 * ms, 884, 18 * ms, 44 * ms, '#f4ead8');
      p.arc(mx, 888, 34 * ms, Math.PI, Math.PI * 2, '#d94f4f', 26 * ms);
      p.circle(mx - 13 * ms, 866, 5 * ms, '#ffffff');
      p.circle(mx + 12 * ms, 858, 4 * ms, '#ffffff');
    }
  }
  p.curve(120, 940, 260, 900, 420, 946, '#2e8f86', 10);
  p.curve(420, 946, 560, 986, 700, 940, '#2e8f86', 10);
  p.line(880, 700, 916, 826, '#8a6a42', 9);
  p.poly([[862, 664], [898, 664], [890, 712], [870, 712]], '#97a2b5');
  // Seedling tray and scattered petals.
  p.rect(596, 884, 190, 34, '#5d452a');
  for (let i = 0; i < 5; i++) {
    p.blob(622 + i * 36, 856, 26, 52, i % 2 ? '#57b877' : '#3d995e', 0);
  }
  for (const pt of scatterPts(o.seed, 'green-petals', 30, 40, 850, 960, 985)) {
    p.ellipse(pt.x, pt.y, 10 * pt.s, 5 * pt.s, 'rgba(255,170,200,0.55)', pt.a);
  }
  // Tall sunflower at the left edge and a fern at the right.
  p.curve(66, 826, 56, 640, 76, 470, '#2f7a4a', 9);
  for (let k = 0; k < 10; k++) {
    const a = (k * Math.PI) / 5;
    p.ellipse(76 + Math.cos(a) * 34, 428 + Math.sin(a) * 34, 22, 11, '#f2c14e', a);
  }
  p.circle(76, 428, 27, '#6e4a2e');
  for (let i = 0; i < 6; i++) {
    const a = -0.4 - i * 0.34;
    p.curve(940, 826, 940 + Math.cos(a) * 90, 826 + Math.sin(a) * 130,
      940 + Math.cos(a) * 150, 826 + Math.sin(a) * 190, '#2f7a4a', 8);
  }
}

/** Hanging fern basket on chains. */
function hangingFern(p, x, y) {
  p.line(x - 40, y + 90, x, y, 'rgba(90,70,50,0.8)', 3.6);
  p.line(x + 40, y + 90, x, y, 'rgba(90,70,50,0.8)', 3.6);
  p.line(x, y + 96, x, y, 'rgba(90,70,50,0.8)', 3.6);
  p.poly([[x - 52, y + 92], [x + 52, y + 92], [x + 36, y + 140], [x - 36, y + 140]], '#a85f40');
  for (let i = -3; i <= 3; i++) {
    p.curve(x, y + 96, x + i * 30, y + 60, x + i * 44, y + 128 + Math.abs(i) * 12,
      i % 2 ? '#3d995e' : '#2f7a4a', 7);
  }
  p.ellipse(x, y + 84, 52, 24, '#45a868');
}

// ----------------------------------------------------------- observatory
function paintObservatory(p, o) {
  p.sky(['#0a0f2c', '#1d2760', '#4a2f6e', '#8a4a6e']);
  p.twinkles(o.seed, 'obs-stars', 130, [10, 10, 990, 560], o.t);
  // Milky-way band.
  for (const pt of scatterPts(o.seed, 'obs-milky', 70, 60, 40, 940, 330)) {
    const bandY = 60 + (pt.x / 1000) * 240 + (pt.y - 185) * 0.35;
    p.circle(pt.x, bandY, 1.8 * pt.s, 'rgba(220,225,255,0.5)');
  }
  // Ringed planet (o-ring: ring gone on the twin) and a small moon.
  p.glow(802, 182, 130, 'rgba(255,200,160,0.3)');
  if (!has(o, 'o-ring')) {
    p.ellipse(802, 182, 108, 26, 'rgba(255,214,170,0.85)', -0.32);
  }
  p.circle(802, 182, 52, '#e8a87c');
  p.arc(802, 168, 48, 0.25, Math.PI - 0.25, '#c97b5a', 11);
  p.arc(802, 196, 50, 0.25, Math.PI - 0.25, '#d98f66', 9);
  p.circle(782, 162, 12, 'rgba(255,230,200,0.7)');
  if (!has(o, 'o-ring')) {
    p.arc(802, 182, 104, -0.32, Math.PI - 0.32, 'rgba(255,226,190,0.95)', 13);
  }
  p.crescent(120, 116, 40, '#e8e4f4', '#141c4a', -1);
  // Constellation with connecting lines (o-star: extra star on the twin).
  const cons = [[170, 222], [222, 178], [262, 140], [316, 178], [364, 128]];
  for (let i = 0; i < cons.length - 1; i++) {
    p.line(cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1],
      'rgba(180,200,255,0.45)', 2.6);
  }
  cons.forEach(([sx, sy], i) => {
    if (i === 2 && !has(o, 'o-star')) {
      p.circle(sx, sy, 3, 'rgba(255,255,255,0.35)');
      return;
    }
    p.sparkle(sx, sy, i === 2 ? 17 : 12, '#ffffff');
  });
  // Shooting star, periodic.
  const shoot = (o.t % 7) / 7;
  if (shoot < 0.16) {
    const sx = 560 + shoot * 1600;
    const sy = 90 + shoot * 700;
    p.line(sx, sy, sx - 90, sy - 42, 'rgba(255,255,255,0.85)', 4.4);
    p.sparkle(sx, sy, 11, '#ffffff');
  }
  // Mesa silhouettes.
  p.poly([[0, 640], [0, 520], [150, 520], [190, 580], [320, 580], [320, 640]], '#3a2a56');
  p.poly([[720, 640], [760, 548], [920, 548], [960, 600], [1000, 600], [1000, 640]], '#33244e');
  // Observatory: tower, dome with slit (o-dome colour), flag (o-flag gone).
  p.rect(252, 470, 200, 300, '#cbb8a0');
  for (let i = 0; i < 6; i++) p.line(252, 512 + i * 44, 452, 512 + i * 44, 'rgba(120,95,70,0.5)', 4);
  p.rect(238, 452, 228, 24, '#8a6a4e');
  p.arc(352, 452, 118, Math.PI, Math.PI * 2, '#5d7a9e', 118);
  p.arc(352, 452, 118, Math.PI, Math.PI * 2, '#7d9cbd', 26);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i + 0.5) * Math.PI / 5;
    p.line(352, 452, 352 + Math.cos(a) * 116, 452 + Math.sin(a) * 116,
      'rgba(50,70,100,0.55)', 4.4);
  }
  // Dome slit window.
  const slit = has(o, 'o-dome')
    ? variantPick(o.seed, 'o-dome', '#37c8a8', '#ff7a9e')
    : '#ffd166';
  p.poly([[330, 452], [374, 452], [366, 348], [338, 348]], slit);
  p.glow(352, 400, 74, 'rgba(255,215,140,0.3)');
  p.roundRect(322, 560, 60, 96, 26, '#6e4a2e');
  p.circle(370, 612, 5.4, '#ffd166');
  p.roundRect(282, 520, 40, 52, 8, '#ffd98a');
  p.roundRect(392, 520, 40, 52, 8, '#ffd98a');
  p.line(352, 336, 352, 238, '#d8d2c4', 6);
  if (!has(o, 'o-flag')) {
    const wave = Math.sin(o.t * 5) * 5;
    p.poly([[352, 238], [424, 254 + wave], [352, 276]], '#c94f7c');
    p.star(378, 256 + wave * 0.4, 10, '#ffd166');
  }
  // Brass telescope on a tripod (o-scope: swung to the other side).
  const dir = has(o, 'o-scope') ? -1 : 1;
  const tx = 486;
  const ty = 470;
  p.line(tx, ty + 60, tx - 66, ty + 196, '#5a4632', 11);
  p.line(tx, ty + 60, tx + 66, ty + 196, '#5a4632', 11);
  p.line(tx, ty + 60, tx, ty + 200, '#6e563e', 11);
  p.circle(tx, ty + 52, 17, '#8a6a42');
  const tipX = tx + dir * 128;
  const tipY = ty - 78;
  p.line(tx - dir * 44, ty + 34, tipX, tipY, '#b08a4a', 34);
  p.line(tx - dir * 44, ty + 34, tipX, tipY, '#c9a35e', 22);
  p.circle(tipX, tipY, 21, '#8a6a42');
  p.circle(tipX, tipY, 13, '#9fd8f0');
  p.line(tx - dir * 44, ty + 34, tx - dir * 74, ty + 52, '#6e563e', 13);
  p.circle(tx - dir * 80, ty + 55, 10, '#3a2e22');
  p.ring(tx + dir * 40, ty - 8, 24, '#8a6a42', 6);
  // Desert floor with dunes.
  p.band(640, 1000, ['#8a5a4e', '#6e443e', '#54322e']);
  p.poly([[0, 760], [260, 690], [560, 762], [820, 700], [1000, 752], [1000, 1000], [0, 1000]], '#7d5049');
  p.poly([[0, 880], [340, 812], [700, 884], [1000, 836], [1000, 1000], [0, 1000]], '#8f5f52');
  for (const pt of scatterPts(o.seed, 'obs-pebbles', 46, 20, 700, 980, 985)) {
    p.ellipse(pt.x, pt.y, 13 * pt.s, 5.5 * pt.s, 'rgba(60,36,34,0.45)');
  }
  for (const pt of scatterPts(o.seed, 'obs-tufts', 24, 20, 720, 980, 960)) {
    p.curve(pt.x, pt.y, pt.x - 8, pt.y - 22 * pt.s, pt.x - 16, pt.y - 30 * pt.s, '#a88a5e', 3.4);
    p.curve(pt.x, pt.y, pt.x + 4, pt.y - 26 * pt.s, pt.x + 10, pt.y - 36 * pt.s, '#b89a6a', 3.4);
  }
  // Tall saguaro (o-cactus: left arm missing) and small cacti.
  saguaro(p, 152, 880, 1.15, !has(o, 'o-cactus'), true);
  saguaro(p, 920, 920, 0.72, true, true);
  saguaro(p, 596, 812, 0.5, true, false);
  // Tent (o-tent: window lit on the twin).
  p.poly([[724, 852], [824, 692], [924, 852]], '#c96f4a');
  p.poly([[824, 692], [924, 852], [872, 852]], '#a85a38');
  p.poly([[788, 852], [824, 760], [860, 852]], '#5d3426');
  p.poly([[806, 852], [824, 792], [842, 852]], has(o, 'o-tent') ? '#ffd98a' : '#3a241c');
  if (has(o, 'o-tent')) p.glow(824, 812, 70, 'rgba(255,205,120,0.4)');
  p.line(824, 692, 824, 656, '#d8d2c4', 5);
  p.tri(824, 656, 866, 668, 824, 682, '#37c8a8');
  p.line(724, 852, 676, 884, 'rgba(230,220,200,0.6)', 3.4);
  p.line(924, 852, 968, 884, 'rgba(230,220,200,0.6)', 3.4);
  // Campfire (o-fire: burned down smaller), logs, kettle, stools.
  p.glow(652, 856, 120, 'rgba(255,170,80,0.32)');
  const fireS = has(o, 'o-fire') ? 0.58 : 1.0;
  p.flame(652, 880, fireS, o.t);
  for (const a of [-0.5, 0.1, 0.6]) {
    p.line(652 - Math.cos(a) * 52, 892 + Math.sin(a) * 10,
      652 + Math.cos(a) * 52, 892 - Math.sin(a) * 10, '#5a3a26', 13);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    p.ellipse(652 + Math.cos(a) * 78, 892 + Math.sin(a) * 20, 17, 11, '#7d7268');
  }
  for (let i = 0; i < 6; i++) {
    const rise = (o.t * 30 + i * 26) % 150;
    p.circle(652 + Math.sin(o.t * 3 + i * 2) * 14, 850 - rise, 3.6, 'rgba(255,190,110,0.9)');
  }
  p.rect(540, 884, 54, 14, '#6e4a2e');
  p.line(550, 898, 544, 930, '#6e4a2e', 8);
  p.line(584, 898, 590, 930, '#6e4a2e', 8);
  p.circle(760, 906, 24, '#4c5a68');
  p.arc(760, 906, 24, Math.PI, Math.PI * 2, '#6e7f8e', 7);
  // Star chart on an easel and a crate of bottles.
  p.line(300, 880, 268, 984, '#6e4a2e', 8);
  p.line(372, 880, 404, 984, '#6e4a2e', 8);
  p.rect(286, 792, 104, 92, '#e8dfc8');
  p.twinkles(o.seed, 'obs-chart', 16, [296, 802, 380, 874], o.t, '#5d6f96');
  p.ring(338, 838, 15, '#c94f4f', 3.4);
  p.crate(452, 936, 0.8, '#8a6a42', '#5a4226');
  p.roundRect(430, 856, 17, 44, 7, '#37c8a8');
  p.roundRect(458, 850, 17, 50, 7, '#c94f7c');
}

// ---------------------------------------------------------------- undersea
function paintUndersea(p, o) {
  p.sky(['#0b4a6e', '#083a5e', '#062a4a', '#041e38']);
  // God rays from the surface.
  for (let i = 0; i < 5; i++) {
    const sway = Math.sin(o.t * 0.5 + i) * 26;
    p.poly([[90 + i * 200, 0], [190 + i * 200, 0],
      [300 + i * 200 + sway, 1000], [170 + i * 200 + sway, 1000]],
    'rgba(160,230,255,0.07)');
  }
  // Surface shimmer and plankton motes.
  for (let i = 0; i < 7; i++) {
    p.ellipse(90 + i * 140 + Math.sin(o.t * 1.8 + i * 2) * 16, 26, 62, 11,
      'rgba(190,240,255,0.35)');
  }
  for (const pt of scatterPts(o.seed, 'sea-motes', 80, 10, 40, 990, 960)) {
    p.circle(pt.x + Math.sin(o.t + pt.a * 8) * 6, pt.y, 2 * pt.s, 'rgba(200,240,255,0.5)');
  }
  // Distant rock silhouettes.
  p.poly([[0, 1000], [0, 620], [120, 520], [230, 640], [230, 1000]], '#0a3552');
  p.poly([[1000, 1000], [1000, 560], [880, 470], [790, 620], [790, 1000]], '#0a3552');
  // Kelp forest (u-kelp: the tall strand trimmed on the twin).
  kelp(p, o, 122, 980, has(o, 'u-kelp') ? 430 : 700, '#1e7a5e');
  kelp(p, o, 66, 980, 540, '#17634c');
  kelp(p, o, 188, 980, 470, '#238a68');
  kelp(p, o, 940, 980, 560, '#1e7a5e');
  // Fish school (u-fish: one fish recoloured).
  const school = [[520, 300], [602, 348], [676, 296], [560, 402], [648, 404], [726, 352], [470, 356]];
  school.forEach(([fx, fy], i) => {
    const swim = Math.sin(o.t * 2.2 + i * 0.9) * 9;
    if (i === 1 && has(o, 'u-fish')) {
      const colour = variantPick(o.seed, 'u-fish', '#c94f7c', '#7a4fa3');
      p.fish(fx + swim, fy, 0.95, colour, '#8e2f56', 1);
    } else {
      p.fish(fx + swim, fy, 0.95, '#f2a541', '#d97b2e', 1);
    }
  });
  // Lone fish elsewhere for density.
  p.fish(240 + Math.sin(o.t * 1.7) * 12, 220, 0.8, '#5ec8e6', '#2e8fb8', 1);
  p.fish(830 + Math.sin(o.t * 1.9 + 3) * 12, 470, 0.86, '#ff8a9e', '#d95d7c', -1);
  p.fish(360 + Math.sin(o.t * 1.5 + 5) * 10, 640, 0.7, '#a8e07a', '#6fae4a', 1);
  // Turtle (u-turtle: shell spots rearranged on the twin).
  drawTurtle(p, o, 452 + Math.sin(o.t * 0.8) * 14, 518 + Math.sin(o.t * 1.3) * 8,
    has(o, 'u-turtle'));
  // Jellyfish (u-jelly: an extra one drifts in on the twin).
  jellyfish(p, o, 240, 430, 0.8, '#c9a8f0');
  if (has(o, 'u-jelly')) jellyfish(p, o, 862, 262, 1.0, '#ff9ec4');
  // Bubble column (u-bubble: one extra big bubble on the twin).
  for (let i = 0; i < 8; i++) {
    const rise = (o.t * 46 + i * 92) % 720;
    const bx = 302 + Math.sin(o.t * 2.4 + i * 1.8) * 16;
    const by = 940 - rise;
    p.ring(bx, by, 9 + (i % 3) * 5, 'rgba(200,240,255,0.75)', 3.4);
    p.circle(bx - 4, by - 5, 3, 'rgba(255,255,255,0.85)');
  }
  if (has(o, 'u-bubble')) {
    p.ring(302, 298, 30, 'rgba(200,240,255,0.9)', 4.4);
    p.circle(290, 284, 7, 'rgba(255,255,255,0.9)');
  }
  for (let i = 0; i < 6; i++) {
    const rise = (o.t * 38 + i * 130) % 640;
    p.ring(790 + Math.sin(o.t * 2 + i) * 12, 900 - rise, 7 + (i % 2) * 5,
      'rgba(200,240,255,0.6)', 3);
  }
  // Sandy floor with ripples and shells.
  p.band(884, 1000, ['#d9c49a', '#b89a6e']);
  for (const pt of scatterPts(o.seed, 'sea-sand', 34, 20, 900, 980, 985)) {
    p.arc(pt.x, pt.y, 22 * pt.s, Math.PI * 1.1, Math.PI * 1.9, 'rgba(140,110,70,0.5)', 3.4);
  }
  for (const [sx, sy] of [[420, 940], [560, 962], [120, 952], [920, 946]]) {
    p.arc(sx, sy, 22, Math.PI, Math.PI * 2, '#f2c9d4', 15);
    p.line(sx, sy - 4, sx - 14, sy - 22, 'rgba(190,130,150,0.8)', 3);
    p.line(sx, sy - 4, sx + 14, sy - 22, 'rgba(190,130,150,0.8)', 3);
  }
  // Coral towers (u-coral: right branch recoloured).
  coral(p, 300, 920, 1.1, '#ff7a6b', '#e85d4a');
  coral(p, 884, 920, 1.25,
    has(o, 'u-coral') ? variantPick(o.seed, 'u-coral', '#37c8a8', '#5a8fe8') : '#ff9e5c',
    '#e87f3a');
  coral(p, 620, 940, 0.72, '#c94f7c', '#a83a66');
  // Sea anemones and tube sponges.
  for (const [ax, ay, ac] of [[470, 906, '#7fe0a8'], [180, 916, '#ff9ec4'], [770, 930, '#a8c8f0']]) {
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.32;
      p.curve(ax, ay, ax + Math.cos(a) * 26, ay + Math.sin(a) * 30,
        ax + Math.cos(a) * 42, ay + Math.sin(a) * 52, ac, 7);
    }
    p.ellipse(ax, ay, 26, 12, ac);
  }
  for (const [sx, sh, sc] of [[540, 110, '#f2c14e'], [576, 76, '#e8a83a'], [96, 92, '#c9a8f0']]) {
    p.roundRect(sx - 17, 940 - sh, 34, sh, 15, sc);
    p.ellipse(sx, 940 - sh, 17, 8, 'rgba(90,60,30,0.55)');
  }
  // Treasure chest (u-chest: glowing gem gone on the twin).
  p.rect(632, 812, 180, 96, '#6e4a2e');
  p.arc(722, 812, 90, Math.PI, Math.PI * 2, '#7d5636', 62);
  for (const bx of [652, 722, 792]) p.rect(bx - 9, 756, 18, 152, '#4c5a68');
  p.rect(632, 806, 180, 14, '#4c5a68');
  p.roundRect(700, 800, 44, 52, 9, '#c9a35e');
  p.circle(722, 822, 9, '#5d452a');
  for (let i = 0; i < 9; i++) {
    p.circle(652 + i * 18, 900 + (i % 2) * 10, 11, '#ffd166');
    p.ring(652 + i * 18, 900 + (i % 2) * 10, 6, '#d9a83a', 2.6);
  }
  if (!has(o, 'u-chest')) {
    p.glow(722, 826, 66, 'rgba(94,230,230,0.55)');
    p.poly([[722, 796], [744, 826], [722, 858], [700, 826]], '#5ee6e6');
    p.poly([[722, 796], [736, 826], [722, 858], [708, 826]], '#a8f4f4');
  }
  // Starfish (u-starfish: gone on the twin), anchor, crab.
  if (!has(o, 'u-starfish')) {
    p.star(182, 882, 44, '#f28a3c', -Math.PI / 2 + 0.3);
    for (const [dx, dy] of [[0, 0], [-16, 10], [16, 10], [0, -20], [-8, 24], [8, 24]]) {
      p.circle(182 + dx, 882 + dy, 4.6, '#ffd9ae');
    }
  }
  p.line(96, 700, 96, 836, '#5d6f7e', 13);
  p.ring(96, 684, 19, '#5d6f7e', 8);
  p.line(56, 726, 136, 726, '#5d6f7e', 11);
  p.arc(96, 788, 58, 0.15, Math.PI - 0.15, '#5d6f7e', 12);
  p.tri(38, 812, 66, 786, 72, 824, '#5d6f7e');
  p.tri(154, 812, 126, 786, 120, 824, '#5d6f7e');
  drawCrab(p, o, 486, 942);
}

/** Saguaro cactus with optional arms and a flower. */
function saguaro(p, x, y, s, leftArm, rightArm) {
  p.roundRect(x - 26 * s, y - 300 * s, 52 * s, 300 * s, 26 * s, '#2f7a52');
  if (leftArm) {
    p.roundRect(x - 86 * s, y - 238 * s, 36 * s, 110 * s, 18 * s, '#2f7a52');
    p.roundRect(x - 86 * s, y - 158 * s, 66 * s, 34 * s, 17 * s, '#2f7a52');
  }
  if (rightArm) {
    p.roundRect(x + 50 * s, y - 262 * s, 36 * s, 126 * s, 18 * s, '#35905e');
    p.roundRect(x + 20 * s, y - 170 * s, 66 * s, 34 * s, 17 * s, '#35905e');
  }
  for (let i = -1; i <= 1; i++) {
    p.line(x + i * 15 * s, y - 288 * s, x + i * 15 * s, y - 16 * s,
      'rgba(20,80,50,0.55)', 3.4 * s);
  }
  p.circle(x, y - 306 * s, 13 * s, '#ff7a9e');
  p.circle(x, y - 306 * s, 6 * s, '#ffd166');
}

/** One swaying kelp strand with leaf blades. */
function kelp(p, o, x, baseY, height, colour) {
  const sway = Math.sin(o.t * 1.1 + x * 0.05) * 30;
  p.curve(x, baseY, x - sway * 0.4, baseY - height * 0.55,
    x + sway, baseY - height, colour, 13);
  for (let i = 1; i <= 6; i++) {
    const f = i / 7;
    const lx = x + sway * f * f;
    const ly = baseY - height * f;
    const side = i % 2 === 0 ? 1 : -1;
    p.blob(lx + side * 30, ly, 40, 96, colour, side * 22);
  }
}

/** Sea turtle; `spotted` rearranges the shell pattern (the difference). */
function drawTurtle(p, o, x, y, spotted) {
  const paddle = Math.sin(o.t * 2.6) * 12;
  p.ellipse(x - 78, y + 34 + paddle * 0.4, 42, 17, '#4a9e7a', 0.7);
  p.ellipse(x + 66, y + 42 - paddle * 0.4, 42, 17, '#4a9e7a', -0.7);
  p.ellipse(x - 66, y - 40 - paddle * 0.3, 36, 15, '#57b088', -0.6);
  p.ellipse(x, y, 104, 74, '#2f7a5e');
  p.ellipse(x, y - 6, 88, 60, '#3d995e');
  const spotsA = [[-44, -26], [6, -38], [48, -18], [-18, 8], [34, 16], [-52, 22]];
  const spotsB = [[-30, -36], [30, -30], [-58, -2], [58, 6], [-6, 26], [16, -6]];
  for (const [sx, sy] of (spotted ? spotsB : spotsA)) {
    p.ellipse(x + sx, y + sy, 17, 13, '#2f7a5e');
    p.ellipse(x + sx, y + sy, 10, 7, '#57b877');
  }
  p.circle(x + 118, y - 14, 30, '#57b088');
  p.circle(x + 130, y - 22, 5.4, '#12302a');
  p.arc(x + 128, y - 4, 13, 0.2, Math.PI * 0.75, '#2f7a5e', 4);
  p.circle(x + 104, y - 2, 7, 'rgba(255,170,180,0.7)');
}

/** Jellyfish with trailing tentacles. */
function jellyfish(p, o, x, y, s, colour) {
  const bob = Math.sin(o.t * 1.6 + x) * 12;
  p.glow(x, y + bob, 90 * s, 'rgba(255,180,220,0.25)');
  p.arc(x, y + bob, 52 * s, Math.PI, Math.PI * 2, colour, 52 * s);
  p.ellipse(x, y + bob, 52 * s, 14 * s, colour);
  p.circle(x - 18 * s, y - 26 * s + bob, 9 * s, 'rgba(255,255,255,0.55)');
  for (let i = -2; i <= 2; i++) {
    const tx = x + i * 19 * s;
    p.curve(tx, y + bob + 8 * s, tx + Math.sin(o.t * 2.6 + i * 1.6) * 16 * s,
      y + bob + 66 * s, tx + Math.sin(o.t * 2.2 + i) * 22 * s, y + bob + 124 * s,
      colour, 6.4 * s);
  }
}

/** Branching coral from a base rock. */
function coral(p, x, y, s, colour, dark) {
  p.ellipse(x, y + 6, 74 * s, 22 * s, '#5d6f7e');
  const branches = [[0, -150, 0], [-52, -108, -34], [54, -116, 36], [-24, -76, -58], [28, -70, 60]];
  for (const [dx, dy, lean] of branches) {
    p.curve(x, y, x + dx * 0.6 * s, y + dy * 0.6 * s, x + (dx + lean * 0.3) * s, y + dy * s,
      colour, 21 * s);
    p.circle(x + (dx + lean * 0.3) * s, y + dy * s, 13 * s, dark);
  }
  for (const [dx, dy] of [[-30, -52], [18, -88], [44, -40], [-58, -84]]) {
    p.circle(x + dx * s, y + dy * s, 7 * s, dark);
  }
}

/** Small crab sidling along the sand. */
function drawCrab(p, o, x, y) {
  const sidle = Math.sin(o.t * 1.4) * 16;
  p.ellipse(x + sidle, y, 40, 26, '#e85d4a');
  p.circle(x + sidle - 16, y - 30, 8, '#e85d4a');
  p.circle(x + sidle + 16, y - 30, 8, '#e85d4a');
  p.circle(x + sidle - 16, y - 32, 3.6, '#2e1a14');
  p.circle(x + sidle + 16, y - 32, 3.6, '#2e1a14');
  p.circle(x + sidle - 56, y - 16, 19, '#f0735c');
  p.circle(x + sidle + 56, y - 16, 19, '#f0735c');
  p.tri(x + sidle - 72, y - 30, x + sidle - 44, y - 34, x + sidle - 58, y - 12, '#f0735c');
  p.tri(x + sidle + 72, y - 30, x + sidle + 44, y - 34, x + sidle + 58, y - 12, '#f0735c');
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      p.curve(x + sidle + side * 36, y + 8 + i * 7,
        x + sidle + side * 66, y + 16 + i * 8,
        x + sidle + side * 80, y + 30 + i * 6, '#d94f3a', 6.4);
    }
  }
  p.arc(x + sidle, y + 2, 16, 0.3, Math.PI - 0.3, '#a83a2a', 4.4);
}

const PAINTERS = {
  harbor: paintHarbor,
  market: paintMarket,
  cabin: paintCabin,
  greenhouse: paintGreenhouse,
  observatory: paintObservatory,
  undersea: paintUndersea,
};
