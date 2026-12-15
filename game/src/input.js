// input.js — mouse and keyboard for DOUBLETAKE. Pointer positions are
// converted from CSS pixels into the 1280x800 logical view, panel clicks
// into 1000x1000 scene space, and button clicks dispatched by the ids the
// renderer registered. Keyboard: H hint, M lens, P pause, arrows move a
// crosshair that Enter/Space marks with, 1-6 jump scenes on the map.

import { PANEL, VIEW } from './hud.js';

/** Which panel (0 left, 1 right, null neither) a view point falls in. */
export function panelAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) return 0;
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) return 1;
  return null;
}

/** View point -> scene-space coordinates within its panel. */
export function toScene(x, y, panel) {
  const px = panel === 0 ? PANEL.leftX : PANEL.rightX;
  return {
    x: ((x - px) / PANEL.w) * 1000,
    y: ((y - PANEL.y) / PANEL.h) * 1000,
  };
}

export class Input {
  /**
   * @param canvas the game canvas
   * @param handlers { onButton(id), onPanelClick(x, y, panel), onKey(action) }
   */
  constructor(canvas, handlers) {
    this.canvas = canvas;
    this.handlers = handlers;
    this.buttons = [];
    this.mouse = { x: -100, y: -100, panel: null };
    this.mouseDown = false;
    this.crosshair = null; // {x, y, panel} in scene space, once arrows used
    this.shakePanel = null;
    canvas.addEventListener('pointermove', (e) => this.onMove(e));
    canvas.addEventListener('pointerdown', (e) => this.onDown(e));
    globalThis.addEventListener('pointerup', () => {
      this.mouseDown = false;
    });
    globalThis.addEventListener('keydown', (e) => this.onKey(e));
  }

  /** Renderer hands over the live button rectangles each frame. */
  setButtons(buttons) {
    this.buttons = buttons;
  }

  /** CSS-pixel event -> logical view coordinates. */
  toView(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * VIEW.w,
      y: ((e.clientY - rect.top) / rect.height) * VIEW.h,
    };
  }

  onMove(e) {
    const { x, y } = this.toView(e);
    this.mouse = { x, y, panel: panelAt(x, y) };
    this.canvas.style.cursor = this.mouse.panel !== null ? 'crosshair' : 'default';
  }

  onDown(e) {
    const { x, y } = this.toView(e);
    this.mouse = { x, y, panel: panelAt(x, y) };
    this.mouseDown = true;
    // Buttons win over panels (pause/sound sit above the play field).
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const b = this.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.handlers.onButton(b.id);
        return;
      }
    }
    if (this.mouse.panel !== null) {
      const scene = toScene(x, y, this.mouse.panel);
      const result = this.handlers.onPanelClick(scene.x, scene.y, this.mouse.panel);
      if (result === 'mistake') this.shakePanel = this.mouse.panel;
    }
  }

  onKey(e) {
    const key = e.key.toLowerCase();
    const arrows = {
      arrowleft: [-42, 0], arrowright: [42, 0],
      arrowup: [0, -42], arrowdown: [0, 42],
    };
    if (arrows[key]) {
      e.preventDefault();
      if (!this.crosshair) this.crosshair = { x: 500, y: 500, panel: 1 };
      const step = e.shiftKey ? 10 : 1;
      this.crosshair.x = clamp(this.crosshair.x + arrows[key][0] * step, 12, 988);
      this.crosshair.y = clamp(this.crosshair.y + arrows[key][1] * step, 12, 988);
      this.handlers.onKey('crosshair');
      return;
    }
    if (key === 'enter' || key === ' ') {
      if (this.crosshair) {
        e.preventDefault();
        const result = this.handlers.onPanelClick(
          this.crosshair.x, this.crosshair.y, this.crosshair.panel);
        if (result === 'mistake') this.shakePanel = this.crosshair.panel;
        return;
      }
    }
    if (key === 'tab') {
      // Tab flips the crosshair between panels.
      if (this.crosshair) {
        e.preventDefault();
        this.crosshair.panel = 1 - this.crosshair.panel;
      }
      return;
    }
    const actions = {
      h: 'hint', m: 'magnifier', p: 'pause', r: 'restart',
      escape: 'escape', '1': 'scene:0', '2': 'scene:1', '3': 'scene:2',
      '4': 'scene:3', '5': 'scene:4', '6': 'scene:5',
    };
    if (actions[key]) this.handlers.onKey(actions[key]);
  }

  /** Snapshot the renderer needs each frame. */
  view() {
    return {
      mouse: this.mouse,
      mouseDown: this.mouseDown,
      crosshair: this.crosshair,
      shakePanel: this.shakePanel,
    };
  }
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
