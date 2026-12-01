// Mouse and keyboard input for Sunpetal Acres. The functions here take the
// `game` holder ({ state, sound }) and act on it; main.js wires the DOM events.

import { BED_COLS, TOOLS } from './config.js';
import {
  SCREEN_HELP, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_SEASON, SCREEN_TITLE,
  SCREEN_YEAR, beginDay, buySeed, endDay, freshState, nextSeason, say,
  useToolOnPlot,
} from './state.js';
import {
  endDayButtonRect, plotAtPoint, seedBuyButtonAtPoint, seedRowAtPoint,
  toolButtonRect,
} from './render.js';

/** Convert a client (page) point to canvas coordinates. */
export function toCanvas(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height),
  };
}

function toolForKey(key) {
  const tool = TOOLS.find((t) => t.key === key);
  return tool ? tool.id : null;
}

function startPlaying(game) {
  if (game.state.screen === SCREEN_TITLE) {
    game.state.screen = SCREEN_PLAY;
    beginDay(game.state);
    game.sound.unlock();
    game.sound.daybreak();
    say(game.state, 'Day 1 of Spring! Plant seeds, then water them.');
  }
}

export function handleKey(game, key) {
  const { state, sound } = game;
  if (key === 'm' || key === 'M') {
    state.muted = sound.toggleMute();
    say(state, state.muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (key === 'r' || key === 'R') {
    game.state = freshState(state.seed ?? 20261201);
    game.state.screen = SCREEN_PLAY;
    beginDay(game.state);
    say(game.state, 'A new year begins! Plant seeds, then water them.');
    sound.daybreak();
    return;
  }
  if (state.screen === SCREEN_TITLE) {
    if (key === 'Enter' || key === ' ') startPlaying(game);
    if (key === 'h' || key === 'H') state.screen = SCREEN_HELP;
    return;
  }
  if (state.screen === SCREEN_HELP) {
    if (key === 'h' || key === 'H' || key === 'Escape') state.screen = SCREEN_PLAY;
    return;
  }
  if (state.screen === SCREEN_PAUSE) {
    if (key === 'p' || key === 'P' || key === 'Escape') state.screen = SCREEN_PLAY;
    return;
  }
  if (state.screen === SCREEN_SEASON) {
    if (key === ' ' || key === 'Enter') {
      const wasLast = state.seasonIndex >= 3;
      nextSeason(state);
      if (!wasLast) {
        sound.seasonFanfare();
        say(state, `Day 1 of the new season — plant for its goal!`);
      } else {
        sound.seasonFanfare();
      }
    }
    return;
  }
  if (state.screen === SCREEN_YEAR) return;
  // SCREEN_PLAY from here.
  if (key === 'p' || key === 'P') {
    state.screen = SCREEN_PAUSE;
    return;
  }
  if (key === 'h' || key === 'H') {
    state.screen = SCREEN_HELP;
    return;
  }
  if (key === ' ') {
    finishDay(game);
    return;
  }
  const tool = toolForKey(key);
  if (tool) {
    state.tool = tool;
    sound.unlock();
    return;
  }
}

function finishDay(game) {
  const { state, sound } = game;
  const result = endDay(state);
  sound.daybreak();
  if (result.seasonOver) {
    sound.seasonFanfare();
    say(state, `${state.seasonSummary.season} is over — see how you did!`);
  } else {
    const bits = [];
    if (result.grew > 0) bits.push(`${result.grew} crop${result.grew === 1 ? '' : 's'} grew`);
    if (result.thirsty > 0) bits.push(`${result.thirsty} stayed thirsty`);
    say(state, `Day ${state.day} dawns. ${bits.join('; ') || 'Nothing grew overnight.'}`);
  }
}

export function handleClick(game, x, y) {
  const { state, sound } = game;
  sound.unlock();
  if (state.screen === SCREEN_TITLE) {
    startPlaying(game);
    return;
  }
  if (state.screen === SCREEN_SEASON) {
    const wasLast = state.seasonIndex >= 3;
    nextSeason(state);
    if (!wasLast) sound.seasonFanfare();
    return;
  }
  if (state.screen === SCREEN_YEAR) return;
  if (state.screen === SCREEN_PAUSE) {
    state.screen = SCREEN_PLAY;
    return;
  }
  if (state.screen === SCREEN_HELP) {
    state.screen = SCREEN_PLAY;
    return;
  }
  // SCREEN_PLAY: tool bar, End Day, seed box, then the plots.
  for (let i = 0; i < TOOLS.length; i += 1) {
    const r = toolButtonRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      state.tool = TOOLS[i].id;
      return;
    }
  }
  const end = endDayButtonRect();
  if (x >= end.x && x <= end.x + end.w && y >= end.y && y <= end.y + end.h) {
    finishDay(game);
    return;
  }
  const buyCrop = seedBuyButtonAtPoint(x, y);
  if (buyCrop) {
    const result = buySeed(state, buyCrop.id);
    say(state, result.why);
    if (result.ok) sound.coin();
    else sound.error();
    return;
  }
  const seedRow = seedRowAtPoint(state, x, y);
  if (seedRow) {
    state.tool = `seed-${seedRow.id}`;
    return;
  }
  const plotPos = plotAtPoint(x, y);
  if (plotPos) {
    const plot = state.plots[plotPos.row * BED_COLS + plotPos.col];
    const result = useToolOnPlot(state, plot);
    say(state, result.why);
    if (!result.ok) {
      sound.error();
      return;
    }
    if (state.tool === 'can') sound.water();
    else if (state.tool === 'glove') {
      sound.harvest();
      sound.coin();
    } else if (state.tool.startsWith('seed-')) sound.plant();
    else sound.plant();
  }
}

export function handleMove(game, x, y) {
  const { state } = game;
  state.cursor = { x, y };
  state.hover = plotAtPoint(x, y);
}
