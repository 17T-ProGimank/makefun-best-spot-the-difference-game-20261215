# Methodology — DOUBLETAKE: The Twin Lanterns (round 2)

## What changed and why

Round 1 shipped 6 scenes × 8 differences. The entries ranked just above it
all carried more content (8–12 scenes, 75–121 differences), so this round is a
measured iteration on the same twin-lantern theme rather than a new game:

- **Content depth:** 10 scenes × 10 differences = 100 planted lies, each scene
  using all ten difference kinds exactly once (missing, added, recolor, moved,
  resized, pattern, count, flipped, lit/unlit, sign/text).
- **Denser pictures:** every panel carries 84+ seeded scatter props plus a
  distinct backdrop silhouette (lighthouse, festoon market, snow peaks, glass
  panes, observatory dome, sunken arch, boardwalk, bookshelf wall, oasis pool,
  village pine), so heroes hide among lookalikes instead of sitting on empty
  ground. Scatter is generated once per scene from a fixed seed and shared by
  both panels, which guarantees the pictures match except for the ten lies.
- **Legible HUD:** a giant amber "N LEFT" pill with "x of 10 found" under it,
  progress pips, score, streak multiplier with its decay meter, clock/par,
  accuracy, hints and misses — all sized to survive being shrunk to 768×480.
  A checklist strip names each found lie and shows `? ? ?` for the rest.
- **Screenshot staging:** `?shot=cover|map|hard|clear` freezes real states
  (real scene, real rings, frozen clock) so every screenshot is actual play:
  cover mid-hunt with four rings on both panels and six left, campaign map,
  a late scene with hint rings and the magnifier open, and the clear screen.

## Fairness rules the code enforces

- Heroes keep at least 74 panel pixels from each other, and scatter is kept
  clear of hero centres, so every lie is findable and rings never overlap.
- Clicking either picture counts; the nearest unfound hero within reach wins.
- `tools/selftest.mjs` imports the pure modules (scenes/state/rng — no DOM)
  and asserts, among other things, that every hero is clickable on both
  sides, both sides genuinely differ, scatter is dense and deterministic,
  and the scoring/streak/hint/blitz/star/unlock math is exact.
  It currently reports **3,137 checks passed**.

## Systems

- Modes: Cozy (no clock), Classic (under-par bonus 5 pts/s), Blitz
  (120 s, find +6 s, mistake −5 s).
- Streak multiplier 1.0×→3.0× with an 8-second window meter; wrong click
  −75, shake and a red X; three hints per scene at −150 with pulsing rings.
- Magnifier: hold M or hold the mouse for a 2.1× lens with a mirrored dot on
  the twin picture. Keyboard crosshair (arrows + Enter) is mirrored too.
- Campaign map with per-scene previews, 3 stars per scene (30 total),
  unlocking, best scores and localStorage persistence; optional daily
  scatter seed.
- Sound is fully synthesised WebAudio: pentatonic find chimes that climb with
  the streak, mistake thud, hint shimmer, fanfare and a quiet ambient pad.
  No images, fonts or audio files; the game makes no network requests.

## Layout of the code

`game/src/` splits one job per file: `rng.js` (seeded randomness),
`scenes.js` (the 100 lies + scatter), `painters.js` (46 canvas prop
painters), `draw.js` (panel backdrops), `state.js` (pure rules),
`hud.js` (header/checklist/map/overlays), `render.js` (rings, lens,
particles), `input.js` (mouse/keyboard), `audio.js`, `shots.js`, `main.js`.
