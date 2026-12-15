// DOUBLETAKE — The Twin Lanterns: 10 scenes, 100 lies.
// Entry point: owns the app state, the frame loop, click resolution,
// progress persistence and every button/keyboard action.

import { SCENES, buildSceneElements, differenceAtPoint, heroVariant, parForScene } from './scenes.js';
import {
  createRun, applyFind, applyMistake, applyHint, tickRun,
  applyClearBonus, starsForRun, emptyProgress, recordClear,
  isSceneUnlocked, remainingCount, streakMultiplier,
} from './state.js';
import { dailySeed } from './rng.js';
import { renderFrame, panelPointAt, panelOrigin } from './render.js';
import { attachInput } from './input.js';
import { shotNameFromLocation, stageShot } from './shots.js';
import {
  unlockAudio, toggleMute, playFindChime, playMistakeThud,
  playHintShimmer, playButtonClick, playClearFanfare, playFailTone,
} from './audio.js';

const FIXED_SEED = 12345;
const PROGRESS_KEY = 'doubletake-progress-v2';

function loadProgress() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY));
    if (saved && Array.isArray(saved.stars) && saved.stars.length === SCENES.length) return saved;
  } catch { /* fresh start below */ }
  return emptyProgress(SCENES.length);
}

function saveProgress() {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(app.progress));
  } catch { /* private mode: progress simply will not persist */ }
}

const app = {
  screen: 'map',
  mode: 'classic',
  daily: false,
  sceneIndex: 0,
  elements: [],
  run: createRun(0, 'classic', 10),
  progress: loadProgress(),
  buttons: [],
  mouse: { x: -100, y: -100, downAt: 0, downX: 0, downY: 0 },
  lensHeld: false,
  lensKeyHeld: false,
  lensPoint: null,
  crosshair: { active: false, side: 'left', x: 306, y: 280 },
  hintIndex: -1,
  hintUntil: 0,
  wrongMarks: [],
  particles: [],
  popups: [],
  shakeUntil: 0,
  message: '',
  messageUntil: 0,
  paused: false,
  frozen: false,
  time: 0,
  lastStars: 0,
  clearShownAt: 0,
  clearAt: 0,
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

function showMessage(text, seconds = 2.6) {
  app.message = text;
  app.messageUntil = app.time + seconds;
}

function burstParticles(screenX, screenY, colors) {
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 150;
    app.particles.push({
      x: screenX, y: screenY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      size: 3 + Math.random() * 4.5,
      color: colors[i % colors.length],
      at: app.time,
      life: 0.65 + Math.random() * 0.4,
    });
  }
}

function startScene(sceneIndex, mode = app.mode) {
  app.sceneIndex = sceneIndex;
  app.mode = mode;
  const seed = app.daily ? dailySeed() : FIXED_SEED;
  app.elements = buildSceneElements(sceneIndex, seed);
  app.run = createRun(sceneIndex, mode, SCENES[sceneIndex].differences.length);
  app.screen = 'play';
  app.paused = false;
  app.hintIndex = -1;
  app.wrongMarks = [];
  app.particles = [];
  app.popups = [];
  app.clearAt = 0;
  app.crosshair.active = false;
  announce(`${SCENES[sceneIndex].name}. ${app.run.differenceCount} differences to find.`);
}

function finishScene() {
  applyClearBonus(app.run, parForScene(app.sceneIndex));
  app.lastStars = starsForRun(app.run);
  recordClear(app.progress, app.sceneIndex, app.lastStars, app.run.score);
  saveProgress();
  app.screen = 'clear';
  app.clearShownAt = app.time;
  playClearFanfare();
  announce(`Scene clear. ${app.lastStars} stars. Score ${app.run.score}.`);
}

function guessAt(side, panelX, panelY) {
  if (app.screen !== 'play' || app.paused || app.run.finished) return;
  const index = differenceAtPoint(app.sceneIndex, panelX, panelY, app.run.found);
  const origin = panelOrigin(side);
  if (index >= 0) {
    const streakBefore = app.run.streak;
    const points = applyFind(app.run, index);
    const difference = SCENES[app.sceneIndex].differences[index];
    playFindChime(streakBefore);
    for (const ringSide of ['left', 'right']) {
      const variant = heroVariant(difference, ringSide);
      const ringOrigin = panelOrigin(ringSide);
      burstParticles(ringOrigin.x + variant.x, ringOrigin.y + variant.y,
        ['#a3e635', '#ffb703', '#ffffff', '#fb7185']);
    }
    app.popups.push({
      x: origin.x + panelX, y: origin.y + panelY - 34,
      text: `+${points}`, color: '#a3e635', at: app.time, size: 38,
    });
    if (app.run.streak >= 3) {
      showMessage(`Streak ×${streakMultiplier(app.run.streak).toFixed(1)} — the lanterns approve!`);
    }
    announce(`Found: ${difference.label}. ${remainingCount(app.run)} left.`);
    if (app.run.foundCount >= app.run.differenceCount) {
      app.clearAt = app.time + 1.0;
    }
  } else {
    applyMistake(app.run);
    playMistakeThud();
    app.wrongMarks.push({ side, x: panelX, y: panelY, at: app.time });
    app.shakeUntil = app.time + 0.32;
    app.popups.push({
      x: origin.x + panelX, y: origin.y + panelY - 34,
      text: '−75', color: '#fb7185', at: app.time, size: 34,
    });
    announce(`Not a difference. ${remainingCount(app.run)} still hiding.`);
  }
}

const actions = {
  unlockAudio,
  startScene,

  clickAt(screenX, screenY) {
    const button = [...app.buttons].reverse().find((candidate) =>
      screenX >= candidate.x && screenX <= candidate.x + candidate.width
      && screenY >= candidate.y && screenY <= candidate.y + candidate.height);
    if (button) {
      actions.pressButton(button.id);
      return;
    }
    const panel = panelPointAt(screenX, screenY);
    if (panel) guessAt(panel.side, panel.x, panel.y);
  },

  pressButton(id) {
    playButtonClick();
    if (id.startsWith('mode-')) app.mode = id.slice(5);
    else if (id === 'daily') {
      app.daily = !app.daily;
      announce(app.daily ? 'Daily scatter on.' : 'Daily scatter off.');
    } else if (id.startsWith('scene-')) {
      const sceneIndex = Number(id.slice(6));
      if (isSceneUnlocked(app.progress, sceneIndex)) startScene(sceneIndex);
    } else if (id === 'hint') actions.useHint();
    else if (id === 'pause') actions.togglePause();
    else if (id === 'resume') app.paused = false;
    else if (id === 'lens') showMessage('Hold M (or hold the mouse) to magnify.', 2.2);
    else if (id === 'map') { app.screen = 'map'; app.paused = false; }
    else if (id === 'restart' || id === 'replay' || id === 'retry') startScene(app.sceneIndex);
    else if (id === 'next') startScene(Math.min(SCENES.length - 1, app.sceneIndex + 1));
  },

  useHint() {
    if (app.screen !== 'play' || app.paused) return;
    const index = applyHint(app.run);
    if (index < 0) {
      showMessage(app.run.hintsLeft <= 0 ? 'No hints left in this scene.' : 'Nothing left to hint.');
      return;
    }
    app.hintIndex = index;
    app.hintUntil = app.time + 2.8;
    playHintShimmer();
    showMessage('A lantern flickers where a lie hides… (−150)');
  },

  togglePause() {
    if (app.screen === 'play') app.paused = !app.paused;
  },

  restartScene() {
    if (app.screen === 'play' || app.screen === 'clear' || app.screen === 'failed') {
      startScene(app.sceneIndex);
    }
  },

  toggleMute() {
    showMessage(toggleMute() ? 'Sound off (N).' : 'Sound on (N).', 1.6);
  },

  crosshairClick() {
    if (app.screen !== 'play' || !app.crosshair.active) return;
    guessAt(app.crosshair.side, app.crosshair.x, app.crosshair.y);
  },

  jumpToScene(sceneIndex) {
    if (app.screen !== 'map') return;
    if (isSceneUnlocked(app.progress, sceneIndex)) startScene(sceneIndex);
    else announce('That scene is still locked.');
  },
};

attachInput(canvas, app, actions);

const shot = shotNameFromLocation();
if (shot) stageShot(app, actions, shot);

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(1280 * scale * pixelRatio);
  canvas.height = Math.round(800 * scale * pixelRatio);
  canvas.style.width = `${Math.round(1280 * scale)}px`;
  canvas.style.height = `${Math.round(800 * scale)}px`;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let lastTimestamp = performance.now();
function frame(timestamp) {
  const delta = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (!app.frozen) {
    app.time += delta;
    if (app.screen === 'play' && !app.paused) {
      const wasFailed = app.run.failed;
      tickRun(app.run, delta);
      if (app.run.failed && !wasFailed) {
        app.screen = 'failed';
        playFailTone();
        announce('Time up.');
      }
      if (app.clearAt && app.time >= app.clearAt && app.screen === 'play') {
        app.clearAt = 0;
        finishScene();
      }
    }
    app.wrongMarks = app.wrongMarks.filter((mark) => app.time - mark.at < 1);
    app.particles = app.particles.filter((particle) => app.time - particle.at < particle.life);
    app.popups = app.popups.filter((popup) => app.time - popup.at < 1.3);
  }
  const mouseHeld = app.mouse.downAt > 0 && performance.now() - app.mouse.downAt > 240;
  if (!app.frozen) app.lensHeld = app.lensKeyHeld || mouseHeld;

  ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 800, 0, 0);
  renderFrame(ctx, app);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
