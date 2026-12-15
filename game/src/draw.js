// draw.js — the painter's toolbox. Scene painters work in a 1000x1000
// coordinate space whatever the panel's pixel size; a Pen maps that space
// onto a canvas and offers the shapes the scenes are built from (gradients,
// lanterns, pines, fish, stars...). Every helper is a pure function of its
// arguments plus the animation clock `t`, so a frozen t paints a frozen
// frame — that is what makes the screenshots deterministic.

import { scatter } from './rng.js';

/** Map scene-space coordinates onto one panel canvas. */
export class Pen {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.w = width;
    this.h = height;
    this.sx = width / 1000;
    this.sy = height / 1000;
  }

  x(v) { return v * this.sx; }
  y(v) { return v * this.sy; }

  /** Vertical gradient fill over the whole panel from colour stops. */
  sky(stops) {
    const g = this.ctx.createLinearGradient(0, 0, 0, this.h);
    stops.forEach((colour, i) => g.addColorStop(i / (stops.length - 1), colour));
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0, 0, this.w, this.h);
  }

  /** Gradient band between two scene-space heights. */
  band(y0, y1, stops) {
    const g = this.ctx.createLinearGradient(0, this.y(y0), 0, this.y(y1));
    stops.forEach((colour, i) => g.addColorStop(i / (stops.length - 1), colour));
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0, this.y(y0), this.w, this.y(y1 - y0));
  }

  rect(x, y, w, h, colour) {
    this.ctx.fillStyle = colour;
    this.ctx.fillRect(this.x(x), this.y(y), this.x(w), this.y(h));
  }

  roundRect(x, y, w, h, r, colour) {
    const c = this.ctx;
    c.beginPath();
    c.roundRect(this.x(x), this.y(y), this.x(w), this.y(h), this.x(r));
    c.fillStyle = colour;
    c.fill();
  }

  circle(x, y, r, colour) {
    const c = this.ctx;
    c.beginPath();
    c.ellipse(this.x(x), this.y(y), this.x(r), this.y(r), 0, 0, Math.PI * 2);
    c.fillStyle = colour;
    c.fill();
  }

  ellipse(x, y, rx, ry, colour, rot = 0) {
    const c = this.ctx;
    c.beginPath();
    c.ellipse(this.x(x), this.y(y), this.x(rx), this.y(ry), rot, 0, Math.PI * 2);
    c.fillStyle = colour;
    c.fill();
  }

  ring(x, y, r, colour, width = 6) {
    const c = this.ctx;
    c.beginPath();
    c.ellipse(this.x(x), this.y(y), this.x(r), this.y(r), 0, 0, Math.PI * 2);
    c.strokeStyle = colour;
    c.lineWidth = this.x(width);
    c.stroke();
  }

  poly(points, colour) {
    const c = this.ctx;
    c.beginPath();
    points.forEach(([px, py], i) => {
      if (i === 0) c.moveTo(this.x(px), this.y(py));
      else c.lineTo(this.x(px), this.y(py));
    });
    c.closePath();
    c.fillStyle = colour;
    c.fill();
  }

  tri(x1, y1, x2, y2, x3, y3, colour) {
    this.poly([[x1, y1], [x2, y2], [x3, y3]], colour);
  }

  line(x1, y1, x2, y2, colour, width = 5) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(this.x(x1), this.y(y1));
    c.lineTo(this.x(x2), this.y(y2));
    c.strokeStyle = colour;
    c.lineWidth = this.x(width);
    c.lineCap = 'round';
    c.stroke();
  }

  /** Quadratic curve through a control point. */
  curve(x1, y1, cx, cy, x2, y2, colour, width = 5) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(this.x(x1), this.y(y1));
    c.quadraticCurveTo(this.x(cx), this.y(cy), this.x(x2), this.y(y2));
    c.strokeStyle = colour;
    c.lineWidth = this.x(width);
    c.lineCap = 'round';
    c.stroke();
  }

  /** Filled quadratic blob: two curves closing a lens/teardrop shape. */
  blob(x, y, w, h, colour, lean = 0) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(this.x(x), this.y(y - h / 2));
    c.quadraticCurveTo(this.x(x + w / 2 + lean), this.y(y), this.x(x), this.y(y + h / 2));
    c.quadraticCurveTo(this.x(x - w / 2 + lean), this.y(y), this.x(x), this.y(y - h / 2));
    c.fillStyle = colour;
    c.fill();
  }

  /** Arc stroke (for rainbows, smoke curls, jellyfish bells). */
  arc(x, y, r, a0, a1, colour, width = 6) {
    const c = this.ctx;
    c.beginPath();
    c.ellipse(this.x(x), this.y(y), this.x(r), this.y(r), 0, a0, a1);
    c.strokeStyle = colour;
    c.lineWidth = this.x(width);
    c.lineCap = 'round';
    c.stroke();
  }

  /** Soft radial glow centred on a point (lanterns, moons, gems). */
  glow(x, y, r, colour) {
    const c = this.ctx;
    const g = c.createRadialGradient(this.x(x), this.y(y), 0, this.x(x), this.y(y), this.x(r));
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(this.x(x - r), this.y(y - r), this.x(r * 2), this.y(r * 2));
  }

  /** Five-pointed star. */
  star(x, y, r, colour, rot = -Math.PI / 2) {
    const points = [];
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = rot + (i * Math.PI) / 5;
      points.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
    }
    this.poly(points, colour);
  }

  /** Four-point sparkle (bright star / glint). */
  sparkle(x, y, r, colour) {
    this.poly([
      [x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22],
      [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22],
    ], colour);
  }

  /** Crescent moon: disc minus an offset disc of sky colour. */
  crescent(x, y, r, colour, skyColour, flip = 1) {
    this.circle(x, y, r, colour);
    this.circle(x + flip * r * 0.45, y - r * 0.18, r * 0.85, skyColour);
  }

  /** Puffy cloud from overlapping ellipses. */
  cloud(x, y, s, colour) {
    this.ellipse(x, y, 70 * s, 26 * s, colour);
    this.ellipse(x - 45 * s, y + 8 * s, 45 * s, 20 * s, colour);
    this.ellipse(x + 48 * s, y + 6 * s, 50 * s, 22 * s, colour);
    this.ellipse(x + 5 * s, y - 16 * s, 42 * s, 24 * s, colour);
  }

  /** Pine tree: trunk plus three stacked frond triangles. */
  pine(x, y, s, dark, light) {
    this.rect(x - 7 * s, y - 40 * s, 14 * s, 44 * s, '#5a3d26');
    this.tri(x - 62 * s, y - 30 * s, x + 62 * s, y - 30 * s, x, y - 150 * s, dark);
    this.tri(x - 50 * s, y - 105 * s, x + 50 * s, y - 105 * s, x, y - 215 * s, dark);
    this.tri(x - 36 * s, y - 175 * s, x + 36 * s, y - 175 * s, x, y - 275 * s, light);
  }

  /** Round leafy tree. */
  roundTree(x, y, s, dark, light) {
    this.rect(x - 8 * s, y - 90 * s, 16 * s, 94 * s, '#5a3d26');
    this.circle(x, y - 150 * s, 72 * s, dark);
    this.circle(x - 48 * s, y - 112 * s, 48 * s, dark);
    this.circle(x + 50 * s, y - 116 * s, 50 * s, light);
    this.circle(x + 6 * s, y - 178 * s, 46 * s, light);
  }

  /** Hanging paper lantern with ribs and a tassel. */
  lantern(x, y, s, colour, rib) {
    this.line(x, y - 46 * s, x, y - 26 * s, 'rgba(20,16,40,0.8)', 3 * s);
    this.ellipse(x, y, 30 * s, 36 * s, colour);
    for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
      this.arc(x + f * 30 * s, y, 34 * s, -Math.PI * 0.42, Math.PI * 0.42, rib, 2.4 * s);
    }
    this.rect(x - 12 * s, y - 40 * s, 24 * s, 9 * s, '#3a2a1a');
    this.rect(x - 12 * s, y + 31 * s, 24 * s, 9 * s, '#3a2a1a');
    this.line(x, y + 40 * s, x, y + 58 * s, rib, 3 * s);
    this.circle(x, y + 62 * s, 5 * s, rib);
  }

  /** Simple fish facing left or right (dir = 1 right, -1 left). */
  fish(x, y, s, colour, fin, dir = 1) {
    this.ellipse(x, y, 42 * s, 22 * s, colour);
    this.tri(x - dir * 38 * s, y, x - dir * 66 * s, y - 24 * s, x - dir * 66 * s, y + 24 * s, fin);
    this.tri(x - 4 * s, y - 18 * s, x + 14 * s, y - 18 * s, x + 4 * s, y - 36 * s, fin);
    this.circle(x + dir * 24 * s, y - 4 * s, 5 * s, '#10222e');
    this.arc(x + dir * 12 * s, y, 16 * s, -1.1, 1.1, fin, 3.4 * s);
  }

  /** Butterfly with two wing pairs and antennae. */
  butterfly(x, y, s, wing, spot, flap = 0) {
    const lift = Math.sin(flap) * 8 * s;
    this.ellipse(x - 26 * s, y - 14 * s - lift, 28 * s, 19 * s, wing, -0.6);
    this.ellipse(x + 26 * s, y - 14 * s - lift, 28 * s, 19 * s, wing, 0.6);
    this.ellipse(x - 20 * s, y + 16 * s, 21 * s, 15 * s, wing, 0.5);
    this.ellipse(x + 20 * s, y + 16 * s, 21 * s, 15 * s, wing, -0.5);
    this.circle(x - 28 * s, y - 16 * s - lift, 7 * s, spot);
    this.circle(x + 28 * s, y - 16 * s - lift, 7 * s, spot);
    this.ellipse(x, y, 7 * s, 26 * s, '#2e2438');
    this.curve(x, y - 24 * s, x - 16 * s, y - 44 * s, x - 26 * s, y - 48 * s, '#2e2438', 3 * s);
    this.curve(x, y - 24 * s, x + 16 * s, y - 44 * s, x + 26 * s, y - 48 * s, '#2e2438', 3 * s);
  }

  /** Flower: stem, leaves, petals around a centre. */
  flower(x, y, s, petal, centre) {
    this.curve(x, y, x + 6 * s, y - 40 * s, x, y - 78 * s, '#2f7a4a', 5 * s);
    this.ellipse(x - 16 * s, y - 34 * s, 17 * s, 8 * s, '#3d995e', -0.6);
    this.ellipse(x + 16 * s, y - 48 * s, 17 * s, 8 * s, '#3d995e', 0.6);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      this.circle(x + Math.cos(a) * 17 * s, y - 92 * s + Math.sin(a) * 17 * s, 14 * s, petal);
    }
    this.circle(x, y - 92 * s, 11 * s, centre);
  }

  /** Terracotta-style pot with a leafy plant. */
  pottedPlant(x, y, s, pot, leaf, leafDark) {
    this.poly([
      [x - 34 * s, y - 52 * s], [x + 34 * s, y - 52 * s],
      [x + 26 * s, y], [x - 26 * s, y],
    ], pot);
    this.rect(x - 38 * s, y - 64 * s, 76 * s, 15 * s, pot);
    for (let i = -2; i <= 2; i++) {
      const sway = i * 22 * s;
      this.blob(x + sway, y - 108 * s - (2 - Math.abs(i)) * 14 * s, 34 * s, 92 * s,
        i % 2 === 0 ? leaf : leafDark, sway * 0.35);
    }
  }

  /** Wooden crate with cross braces. */
  crate(x, y, s, wood, edge) {
    this.rect(x - 42 * s, y - 42 * s, 84 * s, 84 * s, wood);
    this.line(x - 42 * s, y - 42 * s, x + 42 * s, y + 42 * s, edge, 6 * s);
    this.line(x + 42 * s, y - 42 * s, x - 42 * s, y + 42 * s, edge, 6 * s);
    this.rect(x - 42 * s, y - 42 * s, 84 * s, 10 * s, edge);
    this.rect(x - 42 * s, y + 32 * s, 84 * s, 10 * s, edge);
  }

  /** Barrel with hoops. */
  barrel(x, y, s, wood, hoop) {
    this.ellipse(x, y - 38 * s, 34 * s, 13 * s, wood);
    this.rect(x - 34 * s, y - 38 * s, 68 * s, 76 * s, wood);
    this.ellipse(x, y + 38 * s, 34 * s, 13 * s, wood);
    this.rect(x - 35 * s, y - 22 * s, 70 * s, 8 * s, hoop);
    this.rect(x - 35 * s, y + 14 * s, 70 * s, 8 * s, hoop);
    this.line(x - 12 * s, y - 38 * s, x - 12 * s, y + 38 * s, hoop, 3 * s);
    this.line(x + 12 * s, y - 38 * s, x + 12 * s, y + 38 * s, hoop, 3 * s);
  }

  /** Campfire flame stack, flickering with t. */
  flame(x, y, s, t) {
    const wob = Math.sin(t * 9 + x) * 5 * s;
    this.blob(x, y - 34 * s, 62 * s, 96 * s, '#e85d26', wob);
    this.blob(x, y - 26 * s, 42 * s, 70 * s, '#f59a23', -wob * 0.7);
    this.blob(x, y - 16 * s, 24 * s, 44 * s, '#ffd166', wob * 0.5);
  }

  /** Deterministic starfield / speckle field from the seeded scatter. */
  speckles(seed, key, count, box, colour, maxR = 4) {
    for (const p of scatter(seed, key, count, box[0], box[1], box[2], box[3])) {
      this.circle(p.x, p.y, 1 + p.s * maxR * 0.6, colour);
    }
  }

  /** Twinkling stars: size breathes with t and each star's own phase. */
  twinkles(seed, key, count, box, t, colour = '#ffffff') {
    for (const p of scatter(seed, key, count, box[0], box[1], box[2], box[3])) {
      const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + p.a * 7);
      if (p.k > 0.82) this.sparkle(p.x, p.y, 7 * p.s * tw, colour);
      else this.circle(p.x, p.y, 2.4 * p.s * tw, colour);
    }
  }

  /** Rows of little wave marks on water. */
  waves(seed, key, y0, y1, colour, t) {
    const pts = scatter(seed, key, 46, 20, y0, 980, y1);
    for (const p of pts) {
      const drift = Math.sin(t * 1.4 + p.a * 5) * 7;
      this.arc(p.x + drift, p.y, 15 * p.s, Math.PI * 1.08, Math.PI * 1.92, colour, 3.4);
    }
  }

  /** Bunting: a sagging string with triangle flags. */
  bunting(x1, y1, x2, y2, sag, colours, count = 9, skipIndex = -1) {
    const midX = (x1 + x2) / 2;
    const midY = Math.max(y1, y2) + sag;
    this.curve(x1, y1, midX, midY, x2, y2, 'rgba(30,24,48,0.75)', 3.4);
    for (let i = 0; i < count; i++) {
      if (i === skipIndex) continue;
      const f = (i + 0.5) / count;
      // Point on the quadratic string.
      const px = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * midX + f * f * x2;
      const py = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * midY + f * f * y2;
      this.tri(px - 17, py, px + 17, py, px, py + 42, colours[i % colours.length]);
    }
  }

  /** String of glowing lanterns sagging between two points. */
  lanternString(x1, y1, x2, y2, sag, colours, count, t, specialIndex = -1, specialColour = null) {
    const midX = (x1 + x2) / 2;
    const midY = Math.max(y1, y2) + sag;
    this.curve(x1, y1, midX, midY, x2, y2, 'rgba(16,12,36,0.9)', 3.6);
    for (let i = 0; i < count; i++) {
      const f = (i + 0.5) / count;
      const px = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * midX + f * f * x2;
      const py = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * midY + f * f * y2;
      const colour = i === specialIndex && specialColour ? specialColour : colours[i % colours.length];
      const flicker = 0.9 + 0.1 * Math.sin(t * 6 + i * 1.7);
      this.glow(px, py + 34, 58 * flicker, 'rgba(255,190,90,0.20)');
      this.lantern(px, py + 36, 0.82, colour, 'rgba(90,40,30,0.55)');
    }
  }
}

/** Clamp helper shared by painters and renderers. */
export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

/** Linear interpolation between two numbers. */
export function lerp(a, b, f) {
  return a + (b - a) * f;
}
