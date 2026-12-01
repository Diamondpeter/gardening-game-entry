// Sunpetal Acres — shared constants: canvas size, layout, crops, seasons, tools.
// Every value here is original to this game; no asset or name is borrowed from another game.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// Layout: top bar, left seed panel, right harvest + calendar panel, bottom tool bar.
export const TOP_BAR_HEIGHT = 64;
export const LEFT_PANEL_WIDTH = 200;
export const RIGHT_PANEL_WIDTH = 200;
export const BOTTOM_BAR_HEIGHT = 96;
export const GARDEN_X = LEFT_PANEL_WIDTH + 8;
export const GARDEN_Y = TOP_BAR_HEIGHT + 16;
export const GARDEN_WIDTH = CANVAS_WIDTH - LEFT_PANEL_WIDTH - RIGHT_PANEL_WIDTH - 16;
export const GARDEN_HEIGHT = CANVAS_HEIGHT - TOP_BAR_HEIGHT - BOTTOM_BAR_HEIGHT - 32;

// The garden holds three beds of eight plots.
export const BED_ROWS = 3;
export const BED_COLS = 8;
export const PLOT_SIZE = 102;
export const PLOT_GAP_X = 6;
export const PLOT_GAP_Y = 46;

// One season lasts this many days; a full year is four seasons.
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', goal: 120, sky: '#bfe8a8' },
  { name: 'Summer', color: '#f2b705', goal: 220, sky: '#ffe9a8' },
  { name: 'Autumn', color: '#e07b39', goal: 320, sky: '#f6c89a' },
  { name: 'Winter', color: '#7fb3d5', goal: 450, sky: '#d7e8f5' },
];

// Crops: each pays off on its own schedule, so the player chooses between a quick
// small return and a slow big one. `days` is watered days needed to ripen.
export const CROPS = [
  {
    id: 'sunpetal', name: 'Sunpetal', seedPrice: 3, sellPrice: 8, days: 2,
    petal: '#ffd23f', centre: '#e07b39', leaf: '#3f9e4d', key: '1',
    blurb: 'Quick yellow bloom. Ready in 2 watered days.',
  },
  {
    id: 'moonberry', name: 'Moonberry', seedPrice: 6, sellPrice: 16, days: 3,
    petal: '#9b59d0', centre: '#5b2d8e', leaf: '#2f7d3a', key: '2',
    blurb: 'Purple berries that glow at dusk. 3 watered days.',
  },
  {
    id: 'embercarrot', name: 'Ember Carrot', seedPrice: 10, sellPrice: 26, days: 4,
    petal: '#ff7a1a', centre: '#c24e00', leaf: '#4caf50', key: '3',
    blurb: 'Sweet orange root, dug from deep soil. 4 days.',
  },
  {
    id: 'starmelon', name: 'Star Melon', seedPrice: 16, sellPrice: 45, days: 5,
    petal: '#58b368', centre: '#1f7a33', leaf: '#2e8b57', key: '4',
    blurb: 'A striped giant worth a fortune. 5 watered days.',
  },
];

// Tools the player picks from the bottom bar (keys 1-7 share the bar with the seeds).
export const TOOLS = [
  { id: 'seed-sunpetal', label: 'Sunpetal seed', key: '1' },
  { id: 'seed-moonberry', label: 'Moonberry seed', key: '2' },
  { id: 'seed-embercarrot', label: 'Ember Carrot seed', key: '3' },
  { id: 'seed-starmelon', label: 'Star Melon seed', key: '4' },
  { id: 'can', label: 'Watering can', key: '5' },
  { id: 'glove', label: 'Harvest glove', key: '6' },
  { id: 'shovel', label: 'Shovel (clear plot)', key: '7' },
];

export const WEATHER = {
  sunny: { label: 'Sunny', icon: '☀', rain: false, dry: 1 },
  cloudy: { label: 'Cloudy', icon: '☁', rain: false, dry: 0 },
  rainy: { label: 'Rainy', icon: '☂', rain: true, dry: 0 },
};

// How much water the can holds each morning, and the starting purse.
export const CAN_CAPACITY = 12;
export const STARTING_COINS = 40;
export const STARTING_SEEDS = { sunpetal: 6, moonberry: 4, embercarrot: 2, starmelon: 1 };

// Points behind the end-of-year rank.
export const RANKS = [
  { min: 900, title: 'Master Gardener' },
  { min: 600, title: 'Head Grower' },
  { min: 350, title: 'Seasoned Gardener' },
  { min: 150, title: 'Sprouting Gardener' },
  { min: 0, title: 'New Sprout' },
];
