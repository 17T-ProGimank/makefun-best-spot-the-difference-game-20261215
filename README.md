# makefun-best-spot-the-difference-game-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/17T-ProGimank/makefun-best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/17T-ProGimank/makefun-best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**DOUBLETAKE — The Twin Lanterns** is a spot-the-difference hunt across six
hand-illustrated scenes — a harbor at dawn, a night market under two moons,
an alpine cabin in snow, a botanical greenhouse, a desert observatory and an
undersea garden. Every scene is painted twice, side by side, with eight lies
hidden in the twin: things gone missing, things that arrived, recolours,
moves, resizes, pattern swaps and count changes. Click either picture to
call a difference out; rings mark it on both panels and the hunt list names
what you found.

## Run it

```
node serve.ts
```

Then open http://localhost:8080. No build step, no dependencies, no network:
the game is plain HTML and ES modules under `game/`, every picture is drawn
in code on canvas, and every sound is synthesised with WebAudio.

To check the hand-in program locally:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node tools/selftest.mjs
```

## Features

- **Six dense scenes, 48 differences** — each panel carries 60+ drawn
  elements (lantern strings, spice jars, pine forests, glass panes, coral)
  so differences hide in a busy picture, and each of the eight per scene is a
  different kind of lie.
- **Campaign with a scene map** — clear a scene to unlock the next, earn up
  to 3 stars per scene (18 total), progress saved in `localStorage`.
- **Three modes** — Cozy (no clock), Classic (race the par time for a
  bonus), Blitz (90 seconds; finds buy +6s, mistakes cost −5s).
- **Streak scoring** — finds are worth 100 points times a streak multiplier
  that climbs 1.25x per quick consecutive find up to 3x; wrong clicks cost
  75 points and break the streak, with a shake and a red X.
- **Hints** — three per scene; a hint pulses shrinking rings on one unfound
  difference for −150 points.
- **Magnifier lens** — hold the mouse or press `M` for a 2.1x zoom lens that
  follows your cursor, with a mirrored position dot on the twin panel.
- **Dense HUD** — big remaining counter, progress pips, found-label
  checklist (unfound entries stay `???`), score, streak flame and window
  meter, clock, accuracy ledger.
- **Keyboard play** — `H` hint, `M` lens, `P` pause, arrows move a crosshair
  on both panels, Enter/Space marks, `1`–`6` jump scenes on the map.
- **Synthesised sound** — find chimes climb a pentatonic ladder with your
  streak, mistake thuds, hint shimmers, a scene-clear fanfare and a soft
  ambient pad per scene. No audio files.
- **Daily shuffle** — variant colours and checklist order are seeded by the
  date, so today's twins differ from tomorrow's; decoration scatter is
  seeded too, keeping both panels identical apart from the planted lies.
- **Deterministic screenshots** — `?shot=cover|map|hard|clear` stages real
  game states through the normal state code with a frozen clock.

## Layout

- `game/index.html` — the page; `game/src/` holds one-job modules:
  `rng.js` (seeded randomness), `scenes.js` (campaign + difference tables),
  `draw.js` (painter's toolbox), `painters.js` (the six scenes),
  `state.js` (rules, scoring, modes), `hud.js` (frame and checklist),
  `render.js` (screens and panels), `input.js` (mouse/keyboard),
  `audio.js` (WebAudio synth), `shots.js` (screenshot staging),
  `main.js` (boot and wiring).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`.
- `serve.ts` — tiny static server for local play.
- `tools/selftest.mjs` — headless logic tests (560 checks).
- `methodology.md` — design notes, the difference table and scoring math.

<sub>Entered on [make.fun](https://make.fun/?ref=m4psg5rh&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
