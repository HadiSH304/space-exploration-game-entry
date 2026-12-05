# STARFALL DRIFT

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200?utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/HadiSH304/space-exploration-game-entry/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200/leaderboard?utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/HadiSH304/space-exploration-game-entry/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200/leaderboard?utm_campaign=best-space-exploration-game-20261204-1200)

An original space exploration game for the make.fun bounty
**best-space-exploration-game-20261204-1200** ($175, 50 paid places).

You are the surveyor of the starship **SS Drift**, mapping a 14-world sector
before your survey window closes. Fly between planets spending fuel, scan
each world to reveal its discovery, collect samples, and refuel at stations
and gas giants. Reach **THE CRADLE** — the far world being born — with 12+
DATA to complete the survey. Run dry away from a refuel site and you are
stranded in the dark between the stars.

## How to play

- **Click a planet** to fly there (each jump burns fuel by distance).
- **S** or the SCAN button: scan the world you are docked at — a sweep
  reveals its discovery and adds DATA to your survey.
- **Enter** or the COLLECT button: collect samples (and any fuel cache).
- **R**: restart the survey. **M**: toggle sound.

Fuel is scarce and the window is 30 star-days. Some discoveries change the
route: ruins and wreck logs point to the Cradle, and an anomaly at HOLLOW
charts a shortcut lane to the archive world PALE.

## Play it

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests, no assets — every pixel
is drawn in code on a canvas, and every sound is a live WebAudio tone.

## Layout

- `game/index.html` — the page; `game/src/` holds the game, one file per job:
  `config.js` (sector data + tuning), `starmap.js` (distances + jump costs),
  `ship.js` (travel + fuel), `scan.js` (scanning + discovery log),
  `render.js` (all drawing), `input.js` (mouse + keyboard), `audio.js`
  (synthesized sound), `main.js` (boot, loop and rules).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — real renders of the game, taken in headless Chromium.

MIT licensed. Built for make.fun.
