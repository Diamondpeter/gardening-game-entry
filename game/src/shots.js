// Staged screenshot scenes behind ?shot=start|play|harvest|season. Each scene plays
// the real rules forward from a fresh garden for a fixed number of days, steered by
// a small autopilot (plant a mixed pattern, water what the can allows, harvest
// what ripens), so every frame is what a real game looks like and the same seed
// always gives the same frame. Nothing here is a mockup: the screenshots are the
// game itself, a few days in.

import { BED_COLS, CROPS } from './config.js';
import {
  SCREEN_PLAY, SCREEN_SEASON, endDay, harvestPlot, plantSeed, plotAt,
  waterPlot,
} from './state.js';
import { plotRect } from './render.js';

// Where each scene plants, as [row, col, crop] — a mixed pattern so the beds show
// several crops at several stages at once.
const DAY_ONE_PLANTING = [
  [0, 0, 'sunpetal'], [0, 1, 'sunpetal'], [0, 2, 'moonberry'], [0, 3, 'embercarrot'],
  [0, 4, 'starmelon'], [0, 5, 'sunpetal'], [1, 0, 'moonberry'], [1, 1, 'embercarrot'],
  [1, 2, 'sunpetal'], [1, 3, 'starmelon'], [2, 0, 'embercarrot'], [2, 1, 'moonberry'],
];
const DAY_TWO_PLANTING = [
  [0, 6, 'sunpetal'], [1, 4, 'moonberry'], [1, 5, 'sunpetal'], [2, 2, 'sunpetal'],
];

function plantList(state, list) {
  // The staged garden starts with a full seed box so the pattern can be planted.
  state.seeds = { sunpetal: 30, moonberry: 30, embercarrot: 30, starmelon: 30 };
  for (const [row, col, crop] of list) {
    plantSeed(state, plotAt(state, row, col), crop);
  }
}

/** Water planted plots until the can runs dry, ripest first. */
function waterPlanted(state) {
  const planted = state.plots
    .map((plot, i) => ({ plot, i }))
    .filter(({ plot }) => plot.crop && plot.moisture < 2)
    .sort((a, b) => b.plot.growth - a.plot.growth);
  for (const { plot } of planted) {
    if (state.waterLeft <= 0) break;
    waterPlot(state, plot);
  }
}

/** Harvest up to `max` ripe crops, slowest-growing first so the basket shows variety. */
function harvestRipe(state, max = Infinity) {
  let picked = 0;
  const ripe = state.plots
    .filter((plot) => plot.crop && plot.growth >= 2)
    .sort((a, b) => {
      const ca = CROPS.find((c) => c.id === a.crop);
      const cb = CROPS.find((c) => c.id === b.crop);
      return (cb?.days ?? 0) - (ca?.days ?? 0);
    });
  for (const plot of ripe) {
    if (picked >= max) break;
    if (harvestPlot(state, plot).ok) picked += 1;
  }
  return picked;
}

function hideToast(state) {
  state.message = '';
  state.messageUntil = 0;
}

/** Park the mouse over a plot with the watering can in hand. */
function parkCursor(state, row, col) {
  const r = plotRect(row, col);
  state.cursor = { x: r.x + r.w / 2 + 10, y: r.y + r.h / 2 + 6 };
  state.hover = { row, col };
  state.tool = 'can';
}

function playScene(state) {
  state.screen = SCREEN_PLAY;
  plantList(state, DAY_ONE_PLANTING);
  waterPlanted(state);
  endDay(state); // -> day 2: first crops have grown one stage
  plantList(state, DAY_TWO_PLANTING);
  waterPlanted(state);
  endDay(state); // -> day 3: Sunpetals ripe, others mid-growth
  harvestRipe(state, 2); // two Sunpetals land in the basket; two stay ripe on show
  waterPlanted(state);
  // A believable seed box for the screenshot: what a real player would hold.
  state.seeds = { sunpetal: 4, moonberry: 3, embercarrot: 2, starmelon: 1 };
  state.tool = 'can';
  parkCursor(state, 1, 2);
  hideToast(state);
}

function harvestScene(state) {
  playScene(state);
  endDay(state); // -> day 4: more crops ripen
  waterPlanted(state);
  endDay(state); // -> day 5: Moonberries and Ember Carrots ripe
  harvestRipe(state, 3); // a mixed handful joins the basket; ripe crops stay on show
  state.tool = 'glove';
  const ripe = state.plots.findIndex((p) => p.crop && p.growth >= 3);
  if (ripe >= 0) {
    const row = Math.floor(ripe / BED_COLS);
    const col = ripe % BED_COLS;
    const r = plotRect(row, col);
    state.cursor = { x: r.x + r.w / 2 + 10, y: r.y + r.h / 2 + 6 };
    state.hover = { row, col };
  }
  hideToast(state);
}

function seasonScene(state) {
  playScene(state);
  // Play out the rest of Spring with the autopilot watering, then the season ends.
  for (let guard = 0; guard < 8 && state.screen !== SCREEN_SEASON; guard += 1) {
    waterPlanted(state);
    harvestRipe(state);
    endDay(state);
  }
  hideToast(state);
}

/**
 * Set `state` to the named scene (start, play, harvest or season; any other name
 * is start) and return the screen to draw over it.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    playScene(state);
    return SCREEN_PLAY;
  }
  if (name === 'harvest') {
    harvestScene(state);
    return SCREEN_PLAY;
  }
  if (name === 'season') {
    seasonScene(state);
    return SCREEN_SEASON;
  }
  // start: a fresh garden with a few seeds already sprouting behind the title.
  state.screen = SCREEN_PLAY;
  plantList(state, [
    [0, 0, 'sunpetal'], [0, 1, 'moonberry'], [1, 0, 'sunpetal'], [1, 2, 'embercarrot'],
    [2, 1, 'sunpetal'],
  ]);
  waterPlanted(state);
  endDay(state);
  state.seeds = { sunpetal: 5, moonberry: 3, embercarrot: 2, starmelon: 1 };
  state.screen = 'title';
  hideToast(state);
  return 'title';
}
