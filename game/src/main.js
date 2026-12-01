// Sunpetal Acres — boot and game loop. The canvas is a fixed 1280x800 stage,
// scaled by CSS to fit the window; the game itself never makes a network request.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { freshState } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, handleMove, toCanvas } from './input.js';
import { stageShot } from './shots.js';
import { SoundBank } from './sound.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261201;
const shot = params.get('shot');

const game = {
  state: freshState(seed),
  sound: new SoundBank(),
};
window.__sunpetalAcres = game;

// A staged screenshot scene (?shot=start|play|harvest|season) plays the real
// rules forward and parks the frame; a plain load opens the title screen.
if (shot) {
  game.state.screen = stageShot(shot, game.state);
} else {
  game.state.screen = 'title';
}

const ctx = canvas.getContext('2d');

function frame(time) {
  render(ctx, game.state, time);
  const screen = game.state.screen;
  const message =
    screen === 'title'
      ? 'Sunpetal Acres. Press Enter to start gardening.'
      : screen === 'pause'
        ? 'Paused. Press P to continue.'
        : screen === 'season'
          ? 'Season summary. Press Space for the next season.'
          : screen === 'year'
            ? 'Year complete. Press R to plant a new year.'
            : game.state.message || 'Gardening.';
  if (statusLine.textContent !== message) statusLine.textContent = message;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

canvas.addEventListener('click', (event) => {
  const point = toCanvas(canvas, event.clientX, event.clientY);
  handleClick(game, point.x, point.y);
});

canvas.addEventListener('mousemove', (event) => {
  const point = toCanvas(canvas, event.clientX, event.clientY);
  handleMove(game, point.x, point.y);
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  handleKey(game, event.key);
});
