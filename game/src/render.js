// render.js — paints every screen of DOUBLETAKE onto the 1280x800 canvas:
// title, scene map, the twin-panel hunt, and the scene-clear report.
// Panels are painted to offscreen canvases first (scene + found markers),
// then blitted, which is what lets the magnifier lens show a true zoomed
// slice of the very pixels on screen. All animation is a function of
// state.now, so freezing that clock freezes the frame for screenshots.

import { Pen } from './draw.js';
import { paintScene } from './painters.js';
import { SCENES } from './scenes.js';
import { MODES, formatClock } from './state.js';
import {
  VIEW, PANEL, SIDE, BOTTOM, INK, DIM, GOLD, ROSE, MINT, PANEL_EDGE,
  card, text, label, button, stars, logoMark, rr, drawTopBar, drawSidebar,
  drawBottomStrip, truncate,
} from './hud.js';

const ALL_MUTATED = new Map(SCENES.map((s) => [s.id, new Set(s.diffs.map((d) => d.id))]));
const NONE = new Set();

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.buttons = [];
    this.panelCanvas = [document.createElement('canvas'), document.createElement('canvas')];
    for (const c of this.panelCanvas) {
      c.width = PANEL.w;
      c.height = PANEL.h;
    }
  }

  /** Paint the current screen; returns the clickable button rectangles. */
  draw(state, view) {
    const ctx = this.ctx;
    this.buttons = [];
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h);
    bg.addColorStop(0, '#191038');
    bg.addColorStop(1, '#0f0a28');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    if (state.screen === 'title') this.drawTitle(state);
    else if (state.screen === 'map') this.drawMap(state);
    else this.drawPlay(state, view);
    drawTopBar(ctx, state, this.buttons);
    if (state.paused && state.screen === 'play') this.drawPause(state);
    return this.buttons;
  }

  // ------------------------------------------------------------- panels
  /** Paint one twin panel (scene + markers) into its offscreen canvas. */
  paintPanel(state, side) {
    const canvas = this.panelCanvas[side];
    const ctx = canvas.getContext('2d');
    const pen = new Pen(ctx, PANEL.w, PANEL.h);
    paintScene(pen, state.scene.id, {
      seed: state.seed,
      t: state.now,
      mutated: side === 1 ? ALL_MUTATED.get(state.scene.id) : NONE,
    });
    // Found markers baked in, so the magnifier lens shows them too.
    for (const d of state.scene.diffs) {
      if (!state.found.has(d.id)) continue;
      this.marker(ctx, (d.x / 1000) * PANEL.w, (d.y / 1000) * PANEL.h, 26, 1);
    }
    return canvas;
  }

  /** One found marker: mint ring, soft halo, check tick. */
  marker(ctx, x, y, r, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, r + 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(94,230,184,0.18)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = MINT;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Check badge at the ring's lower right.
    const bx = x + r * 0.72;
    const by = y + r * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 11, 0, Math.PI * 2);
    ctx.fillStyle = MINT;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by);
    ctx.lineTo(bx - 1.5, by + 4.5);
    ctx.lineTo(bx + 6, by - 4.5);
    ctx.strokeStyle = '#12302a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  /** Blit both panels with frames, labels and live overlays. */
  drawPanels(state, view) {
    const ctx = this.ctx;
    const shake = state.wrongMarks.length > 0
      ? Math.sin(state.now * 70) * 3 * Math.max(0, state.wrongMarks[0].until - state.now)
      : 0;
    for (let side = 0; side < 2; side++) {
      const px = (side === 0 ? PANEL.leftX : PANEL.rightX) + (side === view.shakePanel ? shake : 0);
      const img = this.paintPanel(state, side);
      ctx.save();
      rr(ctx, px, PANEL.y, PANEL.w, PANEL.h, 14);
      ctx.clip();
      ctx.drawImage(img, px, PANEL.y);
      ctx.restore();
      rr(ctx, px, PANEL.y, PANEL.w, PANEL.h, 14);
      ctx.strokeStyle = side === 0 ? '#6e5aa8' : state.scene.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      // Panel caption chip.
      const caption = side === 0 ? 'ORIGINAL' : 'THE TWIN';
      rr(ctx, px + 12, PANEL.y + 12, 118, 28, 14);
      ctx.fillStyle = 'rgba(18,12,44,0.78)';
      ctx.fill();
      text(ctx, caption, px + 71, PANEL.y + 27, 13.5,
        side === 0 ? INK : state.scene.accent, 900, 'center');
      // Animated pulse over each found marker.
      for (const d of state.scene.diffs) {
        if (!state.found.has(d.id)) continue;
        const mx = px + (d.x / 1000) * PANEL.w;
        const my = PANEL.y + (d.y / 1000) * PANEL.h;
        const pulse = 30 + Math.sin(state.now * 3.4 + d.x) * 3;
        ctx.beginPath();
        ctx.arc(mx, my, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(94,230,184,0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      // Find bursts: expanding ring + floating points.
      for (const b of state.findBursts) {
        const age = state.now - b.at;
        const mx = px + (b.x / 1000) * PANEL.w;
        const my = PANEL.y + (b.y / 1000) * PANEL.h;
        ctx.beginPath();
        ctx.arc(mx, my, 30 + age * 70, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,209,102,${Math.max(0, 0.8 - age * 0.6)})`;
        ctx.lineWidth = 4;
        ctx.stroke();
        if (side === 1) {
          text(ctx, `+${b.points}`, mx, my - 46 - age * 34, 21, GOLD, 900, 'center');
        }
      }
      // Wrong-click red X flashes (only on the clicked panel).
      for (const m of state.wrongMarks) {
        if (m.panel !== side) continue;
        const mx = px + (m.x / 1000) * PANEL.w;
        const my = PANEL.y + (m.y / 1000) * PANEL.h;
        const a = Math.max(0, Math.min(1, (m.until - state.now) / 0.9));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(mx, my, 24, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,70,70,0.25)';
        ctx.fill();
        ctx.strokeStyle = '#ff5d5d';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mx - 13, my - 13);
        ctx.lineTo(mx + 13, my + 13);
        ctx.moveTo(mx + 13, my - 13);
        ctx.lineTo(mx - 13, my + 13);
        ctx.stroke();
        ctx.restore();
      }
      // Hint ring: shrinking circles converging on the target region.
      if (state.hintTarget) {
        const d = state.scene.diffs.find((dd) => dd.id === state.hintTarget);
        if (d) {
          const mx = px + (d.x / 1000) * PANEL.w;
          const my = PANEL.y + (d.y / 1000) * PANEL.h;
          for (let i = 0; i < 3; i++) {
            const phase = ((state.now * 0.9 + i / 3) % 1);
            const r = 86 - phase * 46;
            ctx.beginPath();
            ctx.arc(mx, my, r, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255,209,102,${0.25 + phase * 0.65})`;
            ctx.lineWidth = 3.5;
            ctx.setLineDash([10, 8]);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          text(ctx, 'HINT', mx, my - 72, 13, GOLD, 900, 'center');
        }
      }
    }
    // Versus badge between the panels.
    const vx = PANEL.leftX + PANEL.w + 7;
    ctx.beginPath();
    ctx.arc(vx, PANEL.y + PANEL.h / 2, 21, 0, Math.PI * 2);
    ctx.fillStyle = '#2c2060';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    text(ctx, 'VS', vx, PANEL.y + PANEL.h / 2 + 1, 14, GOLD, 900, 'center');
    this.drawLensAndCursor(state, view);
  }

  /** Magnifier lens, mirrored indicator and keyboard crosshair. */
  drawLensAndCursor(state, view) {
    const ctx = this.ctx;
    const mouse = view.mouse;
    if (state.screen !== 'play' || state.paused) return;
    // Keyboard crosshair (scene-space), drawn on both panels.
    if (view.crosshair) {
      for (let side = 0; side < 2; side++) {
        const px = side === 0 ? PANEL.leftX : PANEL.rightX;
        const cx = px + (view.crosshair.x / 1000) * PANEL.w;
        const cy = PANEL.y + (view.crosshair.y / 1000) * PANEL.h;
        ctx.strokeStyle = side === view.crosshair.panel ? GOLD : 'rgba(255,209,102,0.45)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 8, cy);
        ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 26, cy);
        ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 8);
        ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 26);
        ctx.stroke();
      }
    }
    if (!mouse || mouse.panel === null) return;
    const side = mouse.panel;
    const px = side === 0 ? PANEL.leftX : PANEL.rightX;
    const otherX = side === 0 ? PANEL.rightX : PANEL.leftX;
    const localX = mouse.x - px;
    const localY = mouse.y - PANEL.y;
    // Mirrored position dot on the twin panel, always.
    ctx.beginPath();
    ctx.arc(otherX + localX, PANEL.y + localY, 9, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(otherX + localX, PANEL.y + localY, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
    if (!state.magnifierOn && !view.mouseDown) return;
    // Zoom lens: 2.1x slice of the panel's own pixels.
    const zoom = 2.1;
    const lensR = 96;
    const srcR = lensR / zoom;
    ctx.save();
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, lensR, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(this.panelCanvas[side],
      localX - srcR, localY - srcR, srcR * 2, srcR * 2,
      mouse.x - lensR, mouse.y - lensR, lensR * 2, lensR * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, lensR, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, lensR + 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,209,102,0.4)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Lens handle and label.
    ctx.beginPath();
    ctx.moveTo(mouse.x + lensR * 0.72, mouse.y + lensR * 0.72);
    ctx.lineTo(mouse.x + lensR * 1.12, mouse.y + lensR * 1.12);
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.stroke();
    rr(ctx, mouse.x - 52, mouse.y - lensR - 34, 104, 26, 13);
    ctx.fillStyle = 'rgba(18,12,44,0.85)';
    ctx.fill();
    text(ctx, 'LENS 2.1x', mouse.x, mouse.y - lensR - 20, 13, GOLD, 900, 'center');
  }

  // --------------------------------------------------------------- play
  drawPlay(state, view) {
    this.drawPanels(state, view);
    drawSidebar(this.ctx, state, this.buttons);
    drawBottomStrip(this.ctx, state);
    if (state.screen === 'clear') this.drawClear(state);
  }

  /** Scene-clear / Blitz-failed report card over the dimmed panels. */
  drawClear(state) {
    const ctx = this.ctx;
    const report = state.clearReport;
    ctx.fillStyle = 'rgba(10,6,30,0.62)';
    ctx.fillRect(0, 62, VIEW.w, VIEW.h - 62);
    const w = 560;
    const h = 548;
    const x = (VIEW.w - w) / 2;
    const y = 100;
    card(ctx, x, y, w, h, '#241a52', GOLD, 22);
    logoMark(ctx, x + w / 2, y + 52, 1.25);
    text(ctx, report.failed ? 'THE LANTERNS WENT OUT' : 'SCENE CLEAR!',
      x + w / 2, y + 104, 34, report.failed ? ROSE : GOLD, 900, 'center');
    text(ctx, report.sceneName, x + w / 2, y + 136, 18, INK, 700, 'center');
    if (report.failed) {
      text(ctx, `${report.remaining} differences were still hiding.`,
        x + w / 2, y + 168, 16, DIM, 700, 'center');
    } else {
      stars(ctx, x + w / 2, y + 172, report.stars, 24);
    }
    const rows = [
      ['Mode', MODES[report.mode].name],
      ['Finds', `${state.found.size} / ${state.scene.diffs.length}`],
      ['Time', report.mode === 'blitz'
        ? `${formatClock(report.timeLeft)} left on the clock`
        : `${formatClock(report.elapsed)} (par ${formatClock(state.scene.par)})`],
      ['Best streak', `x${report.bestStreak}`],
      ['Mistakes', String(report.mistakes)],
      ['Hints used', String(report.hintsUsed)],
      ['Accuracy', `${Math.round(report.accuracy * 100)}%`],
      ['Time bonus', `+${report.timeBonus}`],
    ];
    rows.forEach(([k, v], i) => {
      const ry = y + 208 + i * 28;
      if (i % 2 === 0) {
        rr(ctx, x + 44, ry - 14, w - 88, 28, 8);
        ctx.fillStyle = 'rgba(184,174,214,0.08)';
        ctx.fill();
      }
      text(ctx, k, x + 64, ry + 1, 15.5, DIM, 700);
      text(ctx, v, x + w - 64, ry + 1, 15.5, INK, 800, 'right');
    });
    text(ctx, 'SCENE SCORE', x + w / 2, y + h - 112, 13, DIM, 800, 'center');
    text(ctx, String(report.score), x + w / 2, y + h - 80, 40, GOLD, 900, 'center');
    const by = y + h - 52;
    if (report.hasNext && !report.failed) {
      button(ctx, this.buttons, 'next', x + 44, by, 196, 42, 'Next scene ▶', { active: true });
    }
    button(ctx, this.buttons, 'replay', x + (report.hasNext && !report.failed ? 256 : 44),
      by, 150, 42, report.failed ? 'Try again' : 'Replay');
    button(ctx, this.buttons, 'map', x + w - 44 - 150, by, 150, 42, 'Scene map');
  }

  drawPause(state) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(10,6,30,0.66)';
    ctx.fillRect(0, 62, VIEW.w, VIEW.h - 62);
    card(ctx, 440, 268, 400, 264, '#241a52', GOLD, 22);
    text(ctx, 'PAUSED', 640, 330, 38, GOLD, 900, 'center');
    text(ctx, 'The twins wait patiently.', 640, 366, 16, DIM, 700, 'center');
    button(ctx, this.buttons, 'resume', 520, 398, 240, 46, 'Resume  (P)', { active: true });
    button(ctx, this.buttons, 'restart', 520, 458, 116, 42, 'Restart');
    button(ctx, this.buttons, 'map', 644, 458, 116, 42, 'Scene map');
  }

  // -------------------------------------------------------------- title
  drawTitle(state) {
    const ctx = this.ctx;
    // Live twin panels of the night market as the backdrop, dimmed.
    const savedScene = state.sceneIndex;
    state.sceneIndex = 1;
    for (let side = 0; side < 2; side++) {
      const px = side === 0 ? PANEL.leftX : PANEL.rightX;
      const img = this.paintPanel(state, side);
      ctx.save();
      rr(ctx, px, PANEL.y, PANEL.w, PANEL.h, 14);
      ctx.clip();
      ctx.drawImage(img, px, PANEL.y);
      ctx.fillStyle = 'rgba(16,10,44,0.42)';
      ctx.fillRect(px, PANEL.y, PANEL.w, PANEL.h);
      ctx.restore();
      rr(ctx, px, PANEL.y, PANEL.w, PANEL.h, 14);
      ctx.strokeStyle = PANEL_EDGE;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    state.sceneIndex = savedScene;
    // Title card over the seam.
    card(ctx, 330, 96, 620, 300, 'rgba(28,20,70,0.94)', GOLD, 24);
    logoMark(ctx, 640, 152, 1.5);
    text(ctx, 'DOUBLETAKE', 640, 208, 56, INK, 900, 'center');
    text(ctx, 'THE TWIN LANTERNS', 640, 244, 17, GOLD, 900, 'center');
    text(ctx, 'Six illustrated scenes, each painted twice — with eight lies',
      640, 282, 16.5, INK, 700, 'center');
    text(ctx, 'hidden in the twin. Click either picture to call one out.',
      640, 306, 16.5, INK, 700, 'center');
    text(ctx, 'Quick finds build a streak multiplier · wrong clicks cost 75',
      640, 336, 14.5, DIM, 700, 'center');
    text(ctx, 'Hold the mouse (or press M) for the magnifier lens · H for a hint',
      640, 360, 14.5, DIM, 700, 'center');
    // Mode picker + start.
    this.drawModePicker(state, 640, 440, 620);
    button(ctx, this.buttons, 'start', 470, 512, 340, 56,
      `▶  Hunt scene ${Math.min(state.unlocked, 6)}: ${SCENES[Math.min(state.unlocked, 6) - 1].name}`,
      { active: true, size: 17 });
    button(ctx, this.buttons, 'map', 470, 580, 340, 46, 'Scene map — pick a picture', { size: 16 });
    // Sidebar: campaign ledger.
    card(ctx, SIDE.x, SIDE.y, SIDE.w, SIDE.h);
    label(ctx, 'YOUR CAMPAIGN', SIDE.x + 20, SIDE.y + 26);
    text(ctx, `${state.totalStars} / 18 ★`, SIDE.x + 20, SIDE.y + 62, 30, GOLD, 900);
    text(ctx, `Best campaign score ${state.bestScore}`, SIDE.x + 20, SIDE.y + 94, 15, DIM, 700);
    SCENES.forEach((scene, i) => {
      const y = SIDE.y + 138 + i * 56;
      const locked = i >= state.unlocked;
      rr(ctx, SIDE.x + 16, y - 24, SIDE.w - 32, 48, 10);
      ctx.fillStyle = 'rgba(184,174,214,0.08)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(SIDE.x + 42, y, 13, 0, Math.PI * 2);
      ctx.fillStyle = locked ? '#4a3a7e' : scene.accent;
      ctx.fill();
      text(ctx, locked ? '🔒' : String(i + 1), SIDE.x + 42, y + 1, 13, '#241a52', 900, 'center');
      text(ctx, truncate(ctx, scene.name, 168, 14.5), SIDE.x + 66, y - 8, 14.5,
        locked ? DIM : INK, 800);
      stars(ctx, SIDE.x + 92, y + 13, state.stars[i], 8);
      if (!locked) {
        this.buttons.push({ id: `scene:${i}`, x: SIDE.x + 16, y: y - 24, w: SIDE.w - 32, h: 48 });
      }
    });
    text(ctx, 'Daily shuffle: variant colours and', SIDE.x + 20, SIDE.y + SIDE.h - 44, 13, DIM, 700);
    text(ctx, 'checklist order change every midnight.', SIDE.x + 20, SIDE.y + SIDE.h - 24, 13, DIM, 700);
    // Bottom strip: how to play in three beats.
    card(ctx, BOTTOM.x, BOTTOM.y, BOTTOM.w, BOTTOM.h);
    const beats = [
      ['1 · STUDY THE TWINS', 'Two near-identical pictures. Eight differences hide in the right-hand twin — missing, moved, recoloured, resized…'],
      ['2 · CLICK TO CALL IT', 'Click either panel on a difference. Rings mark it on both. Quick consecutive finds raise your streak multiplier to 3x.'],
      ['3 · CLEAR THE SCENE', 'Find all eight for stars and the next scene. Hints pulse a shrinking ring; the lens zooms 2.1x wherever you point.'],
    ];
    beats.forEach(([head, body], i) => {
      const bx = BOTTOM.x + 24 + i * 418;
      text(ctx, head, bx, BOTTOM.y + 30, 15, GOLD, 900);
      wrapText(ctx, body, bx, BOTTOM.y + 58, 386, 14.5, INK, 21);
    });
  }

  /** Three mode buttons with blurbs, centred on cx. */
  drawModePicker(state, cx, y, width) {
    const ctx = this.ctx;
    const bw = (width - 24) / 3;
    Object.values(MODES).forEach((mode, i) => {
      const x = cx - width / 2 + i * (bw + 12);
      button(ctx, this.buttons, `mode:${mode.id}`, x, y, bw, 46, mode.name,
        { active: state.mode === mode.id, size: 17 });
      text(ctx, mode.blurb, x + bw / 2, y + 62, 12.5, DIM, 700, 'center');
    });
  }

  // ---------------------------------------------------------------- map
  drawMap(state) {
    const ctx = this.ctx;
    text(ctx, 'SCENE MAP', 40, 104, 34, INK, 900);
    text(ctx, 'Clear a scene to light the next lantern. Keys 1-6 jump straight in.',
      40, 136, 16, DIM, 700);
    text(ctx, `${state.totalStars} / 18 ★   ·   campaign ${state.totalScore} pts`,
      1240, 104, 20, GOLD, 900, 'right');
    this.drawModePicker(state, 640, 158, 760);
    // Six scene cards with live painted thumbnails.
    SCENES.forEach((scene, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 40 + col * 410;
      const y = 238 + row * 246;
      const w = 390;
      const h = 234;
      const locked = i >= state.unlocked;
      card(ctx, x, y, w, h, '#221a44', locked ? PANEL_EDGE : scene.accent, 18);
      // Thumbnail: paint the scene itself, scaled into the card.
      ctx.save();
      rr(ctx, x + 14, y + 14, 196, 196, 12);
      ctx.clip();
      ctx.translate(x + 14, y + 14);
      const pen = new Pen(ctx, 196, 196);
      paintScene(pen, scene.id, { seed: state.seed, t: state.now, mutated: NONE });
      if (locked) {
        ctx.fillStyle = 'rgba(14,9,40,0.68)';
        ctx.fillRect(0, 0, 196, 196);
      }
      ctx.restore();
      if (locked) text(ctx, '🔒', x + 112, y + 112, 40, INK, 900, 'center');
      const tx = x + 228;
      label(ctx, `SCENE ${i + 1}`, tx, y + 34, scene.accent);
      wrapText(ctx, scene.name, tx, y + 62, 148, 19, locked ? DIM : INK, 23, 900);
      stars(ctx, tx + 40, y + 122, state.stars[i], 12);
      text(ctx, `${scene.diffs.length} differences`, tx, y + 150, 14, DIM, 700);
      text(ctx, `Par ${formatClock(scene.par)}`, tx, y + 172, 14, DIM, 700);
      if (locked) {
        text(ctx, 'Clear the scene', tx, y + 204, 13.5, DIM, 700);
        text(ctx, 'before to unlock', tx, y + 222, 13.5, DIM, 700);
      } else {
        button(ctx, this.buttons, `scene:${i}`, tx, y + 188, 140, 38,
          state.stars[i] > 0 ? 'Hunt again' : 'Hunt ▶', { active: state.stars[i] === 0, size: 15 });
      }
    });
    button(ctx, this.buttons, 'title', 40, 776 - 34, 180, 40, '← Title', { size: 15 });
    text(ctx, 'Cozy never rushes you · Classic races the par · Blitz buys time with every find',
      1240, 776 - 14, 14, DIM, 700, 'right');
  }
}

/** Word-wrap text into a column; returns the y after the last line. */
export function wrapText(ctx, str, x, y, maxWidth, size, colour, lineHeight, weight = 700) {
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    ctx.font = `${weight} ${size}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
    if (ctx.measureText(trial).width > maxWidth && line) {
      text(ctx, line, x, cy, size, colour, weight);
      line = word;
      cy += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) text(ctx, line, x, cy, size, colour, weight);
  return cy + lineHeight;
}
