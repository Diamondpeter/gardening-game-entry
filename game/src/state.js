// Sunpetal Acres' state and rules: plots, moisture, growth, weather, seasons,
// the shop, the harvest basket and the season goals. No rendering lives here.

import {
  BED_COLS, BED_ROWS, CAN_CAPACITY, CROPS, DAYS_PER_SEASON, RANKS, SEASONS,
  STARTING_COINS, STARTING_SEEDS,
} from './config.js';
import { makeRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_SEASON = 'season';
export const SCREEN_YEAR = 'year';
export const SCREEN_HELP = 'help';

/** A plot's growth stage: 0 seed, 1 sprout, 2 growing, 3 ripe and ready. */
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS.find((c) => c.id === plot.crop);
  const share = crop.days <= 1 ? 1 : plot.growth / crop.days;
  if (plot.growth >= crop.days) return 3;
  if (share >= 0.66) return 2;
  if (share >= 0.33) return 1;
  return 0;
}

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function makePlot() {
  return { crop: null, growth: 0, moisture: 0, justWatered: false };
}

export function freshState(seed = 20261201) {
  const rng = makeRandom(seed);
  const plots = [];
  for (let i = 0; i < BED_ROWS * BED_COLS; i += 1) plots.push(makePlot());
  return {
    rng,
    seed,
    screen: SCREEN_TITLE,
    seasonIndex: 0,
    day: 1,
    weather: 'sunny',
    coins: STARTING_COINS,
    seeds: { ...STARTING_SEEDS },
    basket: { sunpetal: 0, moonberry: 0, embercarrot: 0, starmelon: 0 },
    harvestedThisSeason: 0,
    earnedThisSeason: 0,
    earnedTotal: 0,
    waterLeft: CAN_CAPACITY,
    plots,
    tool: 'can',
    hover: null,
    message: 'Welcome to Sunpetal Acres! Pick a seed, plant it, water it daily.',
    messageUntil: 0,
    seasonSummary: null,
    yearSummary: null,
    muted: false,
    dayLog: [],
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function seasonGoal(state) {
  return SEASONS[state.seasonIndex].goal;
}

export function seasonMet(state) {
  return state.earnedThisSeason >= seasonGoal(state);
}

export function plotAt(state, row, col) {
  if (row < 0 || row >= BED_ROWS || col < 0 || col >= BED_COLS) return null;
  return state.plots[row * BED_COLS + col];
}

export function say(state, text) {
  state.message = text;
  state.messageUntil = performance.now() + 4200;
}

function rollWeather(state) {
  const roll = state.rng();
  if (roll < 0.22) return 'rainy';
  if (roll < 0.5) return 'cloudy';
  return 'sunny';
}

/** Start a fresh morning: new weather, a full can, rain waters every plot. */
export function beginDay(state) {
  state.weather = rollWeather(state);
  state.waterLeft = CAN_CAPACITY;
  for (const plot of state.plots) {
    plot.justWatered = false;
    if (state.weather === 'rainy') {
      plot.moisture = 2;
      plot.justWatered = true;
    }
  }
}

export function plantSeed(state, plot, cropId) {
  if (plot.crop) return { ok: false, why: 'That plot is already planted.' };
  if ((state.seeds[cropId] ?? 0) <= 0) {
    return { ok: false, why: `No ${cropById(cropId).name} seeds left — buy more in the seed box.` };
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.moisture = plot.moisture; // soil keeps whatever water it had
  return { ok: true, why: `${cropById(cropId).name} planted! Water it every day.` };
}

export function waterPlot(state, plot) {
  if (!plot.crop) return { ok: false, why: 'Nothing planted here to water.' };
  if (plot.moisture >= 2) return { ok: false, why: 'This soil is already soaked.' };
  if (state.waterLeft <= 0) {
    return { ok: false, why: 'The can is empty — it refills tomorrow morning.' };
  }
  state.waterLeft -= 1;
  plot.moisture = 2;
  plot.justWatered = true;
  return { ok: true, why: 'Watered! The soil is dark and damp.' };
}

export function harvestPlot(state, plot) {
  if (!plot.crop) return { ok: false, why: 'Nothing planted here.' };
  const crop = cropById(plot.crop);
  if (plot.growth < crop.days) {
    return { ok: false, why: `${crop.name} is not ripe yet — give it more watered days.` };
  }
  state.basket[plot.crop] += 1;
  state.coins += crop.sellPrice;
  state.earnedThisSeason += crop.sellPrice;
  state.earnedTotal += crop.sellPrice;
  state.harvestedThisSeason += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  return { ok: true, why: `${crop.name} harvested for ${crop.sellPrice} coins!` };
}

export function clearPlot(state, plot) {
  if (!plot.crop) return { ok: false, why: 'This plot is already empty.' };
  const name = cropById(plot.crop).name;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  return { ok: true, why: `${name} cleared from the plot.` };
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedPrice) {
    return { ok: false, why: `A ${crop.name} seed costs ${crop.seedPrice} coins — not enough yet.` };
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return { ok: true, why: `Bought a ${crop.name} seed for ${crop.seedPrice} coins.` };
}

/** Apply the selected tool to a plot; returns the outcome to announce and sound. */
export function useToolOnPlot(state, plot) {
  if (state.tool.startsWith('seed-')) {
    return plantSeed(state, plot, state.tool.slice(5));
  }
  if (state.tool === 'can') return waterPlot(state, plot);
  if (state.tool === 'glove') return harvestPlot(state, plot);
  if (state.tool === 'shovel') return clearPlot(state, plot);
  return { ok: false, why: 'Pick a tool first.' };
}

/** End the day: watered crops grow, soil dries, the calendar moves on. */
export function endDay(state) {
  let grew = 0;
  let thirsty = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    if (plot.growth >= crop.days) continue;
    if (plot.moisture > 0) {
      plot.growth += 1;
      grew += 1;
    } else {
      thirsty += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
    plot.justWatered = false;
  }
  state.dayLog.push({ day: state.day, season: seasonOf(state).name, grew, thirsty, weather: state.weather });

  if (state.day >= DAYS_PER_SEASON) {
    const met = seasonMet(state);
    state.seasonSummary = {
      season: seasonOf(state).name,
      earned: state.earnedThisSeason,
      goal: seasonGoal(state),
      harvested: state.harvestedThisSeason,
      met,
    };
    state.screen = SCREEN_SEASON;
    return { seasonOver: true, grew, thirsty };
  }
  state.day += 1;
  beginDay(state);
  return { seasonOver: false, grew, thirsty };
}

/** Step into the next season (or the year's end) after the summary screen. */
export function nextSeason(state) {
  state.seasonSummary = null;
  state.earnedThisSeason = 0;
  state.harvestedThisSeason = 0;
  if (state.seasonIndex >= SEASONS.length - 1) {
    state.yearSummary = {
      earned: state.earnedTotal,
      rank: rankFor(state.earnedTotal),
    };
    state.screen = SCREEN_YEAR;
    return;
  }
  state.seasonIndex += 1;
  state.day = 1;
  state.screen = SCREEN_PLAY;
  beginDay(state);
}

export function rankFor(earned) {
  for (const rank of RANKS) {
    if (earned >= rank.min) return rank.title;
  }
  return 'New Sprout';
}

/** A short, honest tip for the current garden, shown under the beds. */
export function gardenTip(state) {
  const planted = state.plots.filter((p) => p.crop).length;
  const ripe = state.plots.filter((p) => p.crop && growthStage(p) === 3).length;
  const dry = state.plots.filter((p) => p.crop && p.moisture === 0).length;
  if (ripe > 0) return `Tip: ${ripe} crop${ripe > 1 ? 's' : ''} ripe — harvest with the glove (6) before the day ends.`;
  if (dry > 0) return `Tip: ${dry} planted plot${dry > 1 ? 's are' : ' is'} dry — water with the can (5). Rain does it free.`;
  if (planted === 0) return 'Tip: pick a seed (1–4), click a plot to plant, then water it (5).';
  if (state.weather === 'rainy') return 'Tip: rain is watering everything today — plant while the soil is wet.';
  return 'Tip: crops only grow on days their soil is watered. Water every morning.';
}
