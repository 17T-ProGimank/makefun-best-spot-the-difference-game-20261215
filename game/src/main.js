// main.js — DOUBLETAKE boot and wiring: builds the state, renderer, input
// and sound bank, routes button/keyboard actions into state transitions,
// and runs the animation loop. Screenshot staging (?shot=...) freezes the
// clock after arranging its scene; normal play ticks with real time.

import { GameState } from './state.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';
import { SCENES } from './scenes.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const state = new GameState();
const renderer = new Renderer(canvas);
const sound = new SoundBank();
sound.enabled = state.soundOn;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
let shotView = null;
if (shotName) {
  shotView = stageShot(state, shotName);
}

/** Announce state changes to screen readers via the status line. */
function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

/** Start a scene and its ambient pad, with a UI tick. */
function beginScene(index) {
  if (!state.startScene(index)) return;
  sound.unlock();
  sound.click();
  if (state.soundOn) sound.startPad(index);
  announce(`${state.scene.name}. Find ${state.scene.diffs.length} differences.`);
}

/** Every button id the renderer can emit, routed to one action. */
function onButton(id) {
  sound.unlock();
  if (id.startsWith('mode:')) {
    state.setMode(id.slice(5));
    sound.click();
    return;
  }
  if (id.startsWith('scene:')) {
    beginScene(Number(id.slice(6)));
    return;
  }
  switch (id) {
    case 'start':
      beginScene(Math.min(state.unlocked, SCENES.length) - 1);
      break;
    case 'map':
      state.screen = 'map';
      state.paused = false;
      sound.click();
      break;
    case 'title':
      state.screen = 'title';
      sound.click();
      break;
    case 'pause':
    case 'resume':
      state.togglePause();
      sound.click();
      break;
    case 'sound':
      state.soundOn = !state.soundOn;
      sound.setEnabled(state.soundOn);
      if (state.soundOn && state.screen === 'play') sound.startPad(state.sceneIndex);
      break;
    case 'hint': {
      const target = state.useHint();
      if (target) sound.hint();
      break;
    }
    case 'magnifier':
      state.magnifierOn = !state.magnifierOn;
      sound.click();
      break;
    case 'restart':
    case 'replay':
      beginScene(state.sceneIndex);
      break;
    case 'next':
      beginScene(state.sceneIndex + 1);
      break;
    default:
      break;
  }
}

/** A click on either twin panel, in scene space. */
function onPanelClick(x, y, panel) {
  if (state.screen !== 'play' || state.paused) return 'ignored';
  sound.unlock();
  const result = state.clickAt(x, y, panel);
  if (result === 'found') {
    sound.find(state.streak);
    announce(`Found. ${state.remaining} differences remain.`);
    if (state.cleared) {
      sound.fanfare();
      announce(`Scene clear. Score ${state.clearReport.score}.`);
    }
  } else if (result === 'mistake') {
    sound.mistake();
    if (state.failed) sound.fail();
  }
  return result;
}

/** Keyboard actions that are not panel marks (input.js handles those). */
function onKey(action) {
  if (action.startsWith('scene:')) {
    if (state.screen === 'map' || state.screen === 'title') {
      beginScene(Number(action.slice(6)));
    }
    return;
  }
  switch (action) {
    case 'hint':
      onButton('hint');
      break;
    case 'magnifier':
      onButton('magnifier');
      break;
    case 'pause':
      onButton('pause');
      break;
    case 'restart':
      if (state.screen === 'play' || state.screen === 'clear') beginScene(state.sceneIndex);
      break;
    case 'escape':
      if (state.paused) state.togglePause();
      else if (state.screen === 'play') state.screen = 'map';
      break;
    default:
      break;
  }
}

const input = new Input(canvas, { onButton, onPanelClick, onKey });

let lastTime = performance.now();
let lastWholeSecond = -1;

/** Animation loop: tick rules, warn on low Blitz time, paint, re-arm. */
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
  lastTime = nowMs;
  if (!shotView) {
    state.tick(dt);
    // Blitz clock warning ticks in the final ten seconds.
    if (state.screen === 'play' && state.mode === 'blitz' && !state.paused) {
      const whole = Math.ceil(state.timeLeft);
      if (whole <= 10 && whole !== lastWholeSecond && whole > 0) {
        lastWholeSecond = whole;
        sound.tick();
      }
      if (state.failed && lastWholeSecond !== 0) {
        lastWholeSecond = 0;
        sound.fail();
      }
    }
  }
  const view = shotView || input.view();
  const buttons = renderer.draw(state, view);
  input.setButtons(buttons);
  requestAnimationFrame(frame);
}

announce('DOUBLETAKE — The Twin Lanterns. Pick a mode and hunt the differences.');
requestAnimationFrame(frame);
