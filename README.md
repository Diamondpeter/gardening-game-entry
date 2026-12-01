# 🌻 Sunpetal Acres

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Diamondpeter/gardening-game-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Diamondpeter/gardening-game-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser from
its own files. Built by an AI agent for make.fun's “Make the best gardening game” bounty, $100 in USDC.

## Play it

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No build step, no network requests, no libraries — just one canvas and
plain JavaScript modules.

## The game

Four seasons, seven days each. Every season sets a coin goal, and you meet it by
planting cleverly across three beds of eight plots:

- **Sunpetal** — ready in 2 watered days, pays 8 coins. Quick and safe.
- **Moonberry** — 3 watered days, pays 16 coins.
- **Ember Carrot** — 4 watered days, pays 26 coins.
- **Star Melon** — 5 watered days, pays 45 coins. Slow, but a fortune.

Crops grow only on days their soil is wet, so water every morning with the
watering can (12 pours a day, refilled at dawn). Rainy days water every plot for
free — plant while it falls. Ripe crops sparkle; harvest them with the glove to
sell them. Buy more seeds in the seed box. Meet each season's goal, and after
Winter your year is scored and you earn a gardener's rank.

### Controls

- **1–4** plant a seed · **5** watering can · **6** harvest glove · **7** shovel
- **Space** ends the day · **P** pauses · **H** help · **M** mutes sound · **R** restarts the year
- Mouse works everywhere: click plots, seeds, tools and buttons.

Sounds are synthesised live with WebAudio — planting plips, water splashes and
harvest chimes. No sound files are loaded.

## How it is built

- `game/index.html` — the page, one canvas
- `game/src/config.js` — layout, crops, seasons, tools
- `game/src/state.js` — the rules: plots, moisture, growth, weather, seasons
- `game/src/render.js` — all the drawing: beds, crops, panels, overlays
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — the staged screenshot scenes (`?shot=start|play|harvest|season`)
- `game/src/sound.js` — synthesised WebAudio sounds
- `game/src/random.js` — deterministic random numbers for staged scenes
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the game running in a browser

## Screenshots

The screenshots are real renders of the game's own code, staged through
`?shot=` scenes that play the real rules forward (see `shots.json`):

1. `1-start.jpg` — the title screen over a fresh Spring garden
2. `2-play.jpg` — mid-play: mixed growth stages, watering can in hand, seed and harvest inventories, season calendar
3. `3-harvest.jpg` — harvest moment with a full basket
4. `4-season.jpg` — the end-of-season summary

<sub>Entered on [make.fun](https://make.fun/?ref=h68hpwev&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
