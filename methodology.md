# DOUBLETAKE — methodology

## Design

A spot-the-difference game is judged first on whether the screenshots show a
complete hunt: two near-identical pictures, markers on found differences,
several still unfound, and a remaining counter. DOUBLETAKE is built around
that frame — twin panels labelled ORIGINAL / THE TWIN, mint rings with check
badges mirrored on both panels, a huge "N TO FIND" counter, progress pips and
a hunt-list checklist — and then layers depth underneath: six scenes, three
modes, streak scoring, hints, a magnifier lens, stars and unlocks.

All art is procedural canvas painting in a 1000×1000 scene space. Each scene
painter takes a mutation set: the left panel is painted with an empty set,
the right with all eight difference ids, and the painter checks `has(id)` at
exactly the spot the difference table in `scenes.js` describes. Decoration
scatter (stars, cobbles, bubbles, snow) comes from a seeded RNG shared by
both panels, so the twins are pixel-identical apart from the planted lies
and subtle animation (water, lantern flicker, smoke, bubbles — all functions
of one clock, so freezing the clock freezes the frame).

Density is the difficulty dial: every scene carries 60+ drawn elements and
the eight differences mix kinds (gone / added / colour / moved / resized /
pattern / count / flipped) so no single scanning habit finds them all.
Colour differences take a seeded variant: the daily shuffle seed (the date)
picks which colour pair they flip between, and also shuffles the checklist
order, so memorised answers expire at midnight.

## Scenes and differences

| Scene | Par | The eight lies (kinds) |
|---|---|---|
| 1 Harbor at Dawn | 2:30 | pennant gone, lighthouse band colour, gull gone, crate added, sail colour, sun resized, barrel moved, extra lit window (count) |
| 2 Night Market of Two Moons | 2:50 | lantern colour, awning stripes gone (pattern), spice jar gone, cat added, small moon gone, banner emblem (pattern), bowl stack +1 (count), sign moved |
| 3 Alpine Cabin in Snow | 3:00 | smoke puff gone, window dark, scarf colour, pine added, sled moved, roof-snow patch gone, bright star gone, wreath gone |
| 4 Botanical Greenhouse | 3:10 | butterfly colour, pot gone, extra bloom (count), watering-can colour, hanging fern moved, cactus flower added, sun resized, mushrooms gone |
| 5 Desert Observatory | 3:20 | planet ring gone, telescope flipped, cactus arm gone, tent window lit, campfire resized, constellation star added (count), dome-slit colour, flag gone |
| 6 Undersea Garden | 3:30 | fish colour, big bubble (count), chest gem gone, starfish gone, jellyfish added, kelp resized, turtle spots (pattern), coral colour |

Hit radii are 74–108 scene units (of 1000), generous enough for a click on
the object, tight enough that neighbouring differences never overlap; the
self-test enforces >110 units between centres in a scene.

## Scoring math

- Find: 100 × streak multiplier. A find within 8 s of the previous extends
  the streak; multiplier = min(3, 1 + 0.25 × (streak − 1)), so a perfect
  eight-find run pays 100+125+150+175+200+225+250+275 = 1500.
- Mistake: −75 points, streak reset, red-X flash and panel shake; in Blitz
  also −5 s.
- Hint: −150 points, 3 per scene; shrinking dashed rings converge on the
  unfound difference nearest the panel centre.
- Classic time bonus: 5 points per second under par. Blitz: 5 per second
  left on the clock; finds add +6 s to the 90 s start.
- Stars: 1 for clearing, +1 for a clean hunt (≤2 mistakes, ≤1 hint), +1 for
  beating par (Classic), a 1100+ score (Blitz), or a flawless hunt (Cozy).
- Score is floored at 0; accuracy = finds / (finds + mistakes).

## Modes and flow

Title (mode picker, campaign ledger, how-to) → scene map (live painted
thumbnails, stars, locks, mode picker) → hunt (twin panels + sidebar +
bottom strip) → clear report (stars, breakdown, next/replay/map). Pause
overlay, restart, sound toggle. Keyboard: H hint, M lens, P pause, arrows +
Enter/Space crosshair marking, Tab flips crosshair panel, 1–6 scene jump.
Progress (stars, unlocks, best campaign score, mode) persists in
`localStorage`, best-effort.

## Sound

WebAudio synthesis only: find chimes climb a pentatonic ladder with the
streak, mistake thud (filtered noise + low square), hint shimmer arpeggio,
UI ticks, Blitz countdown ticks, clear fanfare, and a quiet detuned-triangle
ambient pad retuned per scene.

## Verification

- `node tools/selftest.mjs` — 560 headless checks over the pure modules:
  difference tables (6×8, unique ids, bounds, radii, labels, separation),
  RNG/shuffle/variant determinism, scoring/streak/hint/mistake math, mode
  clocks (Blitz buy/cost/timeout, Cozy no-fail, Classic par bonus), pause,
  restart, unlock and checklist seeding. 0 failures.
- `MAKEFUN_OUTPUT_DIR=… node main.ts` run twice: byte-identical outputs,
  `dossier.json` written under the scorer caps.
- Screenshots are real headless-Chromium renders at 1280×800 of
  `?shot=cover|map|hard|clear`, staged through the normal state functions
  (`startScene`, `registerFind`, `useHint`) with a frozen clock, converted
  to JPEG under the 256 KiB cap, and visually inspected: cover shows the
  night market mid-hunt (3 ringed finds on both panels, 5 TO FIND,
  checklist, streak), map shows campaign + mode picker, hard shows the
  undersea Blitz hunt with lens and hint rings, clear shows the report.
- Kit check run against the entry directory before submission.
