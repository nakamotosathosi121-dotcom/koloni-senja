// KOLONI SENJA — constants. One place for every number the GDD fixes, so the
// balancing the design doc promises is the balancing the game runs.
export const VIEW_W = 1280;
export const VIEW_H = 800;

// Fixed simulation step: 1/60 s, like the starter's loop.
export const STEP = 1 / 60;

// Grid: 10 columns x 6 rows of 92 px tiles, top-left at (20, 76).
export const GRID_COLS = 10;
export const GRID_ROWS = 6;
export const TILE = 92;
export const GRID_X = 20;
export const GRID_Y = 76;

// Build panel: right of the grid. Bottom bar: controls + speed.
export const PANEL_X = 956;
export const PANEL_W = 304;
export const BAR_Y = 644;

// Day / night economy (GDD: one day ~60 s at 1x, 5 days = one game).
export const DAY_LENGTH = 60;
export const DAYS_TO_WIN = 5;
export const TRIP_SECONDS = 8;
export const TRIP_YIELD = 2;
export const BUILD_SECONDS = 6;
export const FARM_YIELD = 3;
export const CAP_BASE = 20;
export const CAP_STORE = 40;
export const HEARTH_WOOD = 2;
export const WARMTH_START = 100;
export const WARMTH_COLD_RESET = 25;

// Starting stock: enough to build a hearth (4 wood) on day 1, not enough to idle.
export const START_WOOD = 6;
export const START_FOOD = 8;

// The five colonists, in the order they leave when the night goes wrong.
export const COLONIST_DEFS = [
  { name: 'Rani', color: '#e2574c' },
  { name: 'Budi', color: '#3f7fbf' },
  { name: 'Sari', color: '#e8a13a' },
  { name: 'Agus', color: '#58a05c' },
  { name: 'Dewi', color: '#9b6bc4' },
];

export const JOB_LABEL = { idle: 'IDLE', wood: 'KAYU', food: 'MAKANAN', build: 'BANGUN' };
export const SPEEDS = [1, 2, 3];
