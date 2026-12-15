# DOUBLETAKE — Twin Lanterns: 10 Scenes, 100 Lies

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/17T-ProGimank/makefun-best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/17T-ProGimank/makefun-best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two lantern-lit pictures hang side by side. They look identical. One of them
is lying — ten times over. Find every lie before your streak burns out.

**10 scenes · 100 differences · 30 stars.** Harbor Dawn, Lantern Market,
Alpine Cabin, Glass Greenhouse, Desert Observatory, Undersea Garden, Festival
Pier, Clock Library, Caravan Oasis and Winter Village — each with its own
palette, backdrop and 84+ seeded props hiding the heroes. Every scene plants
all ten kinds of lie exactly once: missing, added, recoloured, moved,
resized, pattern-stripped, multiplied, flipped, lit/unlit and a rewritten sign.

## How to play

- Click either picture where it lies. Found lies get a bright ring on **both**
  panels and their name revealed in the checklist strip; the giant counter
  always shows how many are LEFT.
- **Streaks** multiply finds from ×1.0 to ×3.0 inside an 8-second window.
  A wrong click costs −75, shakes the pictures and breaks the streak.
- **Hints:** 3 per scene, −150 each, pulsing rings on both panels (`H`).
- **Magnifier:** hold `M` or hold the mouse for a 2.1× lens with a mirrored
  dot on the twin picture.
- **Keyboard:** arrows move a mirrored crosshair, `Enter` guesses, `P`
  pauses, `R` restarts, `N` mutes, `1`–`9`/`0` jump to a scene on the map.
- **Modes:** Cozy (no clock), Classic (under-par time bonus), Blitz
  (120 s, find +6 s, miss −5 s). Optional daily scatter seed.
- Campaign map with scene previews, unlocking, 3 stars per scene and best
  scores saved locally. Sound is synthesised WebAudio — pentatonic chimes
  that climb with your streak — with no audio files and no network requests.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
node tools/selftest.mjs   # 3,137 checks over scenes, scoring and scatter
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

Static files under `game/`, no build step, no dependencies. Screenshots are
real frozen states via `?shot=cover|map|hard|clear` (see `shots.json`).
Design notes live in `methodology.md`. MIT licensed.

<sub>Entered on [make.fun](https://make.fun/?ref=m4psg5rh&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
