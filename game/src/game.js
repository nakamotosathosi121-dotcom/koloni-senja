// The game itself: state, the day loop, clicks and keys. Rendering lives in
// render.js, the economy in economy.js — this file only decides what happens.
import {
  GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, START_FOOD, START_WOOD, TILE,
  VIEW_H, VIEW_W, WARMTH_START,
} from './config.js';
import { createRandom } from './random.js';
import { createTiles, tileAt } from './tiles.js';
import { assignJob, createColonists, stepColonist } from './colonists.js';
import { BUILDINGS, canAfford, payFor } from './buildings.js';
import { nextDay, stepDay } from './daynight.js';
import {
  againRect, buildItemRect, jobPickerButtons, nextDayRect, pauseRect,
  playRect, speedRect,
} from './render.js';
import { BUILD_ORDER } from './buildings.js';

/** A fresh settlement on day 1: 5 colonists, 6 wood, 8 food, full warmth. */
export function createGame(seed) {
  const rng = createRandom(seed);
  return {
    seed,
    rng,
    day: 1,
    survived: 0,
    dayTime: 0,
    phase: 'title',
    paused: false,
    speed: 1,
    wood: START_WOOD,
    food: START_FOOD,
    warmth: WARMTH_START,
    score: 0,
    tiles: createTiles(rng),
    colonists: createColonists(),
    selectedColonist: null,
    buildSite: null,
    buildOpen: true,
    selectedBuilding: null,
    pendingBuild: null,
    pendingBuildName: null,
    message: 'Click a colonist to give them a job — wood, food, or build.',
    nightReport: null,
    over: null,
  };
}

/** Restart the same settlement (same seed, same terrain) from day 1. */
export function resetGame(state) {
  const fresh = createGame(state.seed);
  for (const k of Object.keys(fresh)) state[k] = fresh[k];
  state.phase = 'play';
}

/** Advance `dt` real seconds (scaled by the speed setting) of day time. */
export function stepGame(state, dt) {
  if (state.phase !== 'play' || state.paused) return;
  const scaled = dt * state.speed;
  for (const col of state.colonists) stepColonist(state, col, scaled);
  stepDay(state, scaled);
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function colonistAt(state, x, y) {
  for (const col of state.colonists) {
    const cx = GRID_X + col.tile.c * TILE + TILE / 2;
    const cy = GRID_Y + col.tile.r * TILE + TILE / 2;
    if (Math.hypot(x - cx, y - cy) <= 34) return col;
  }
  return null;
}

/** Try to start the selected building on the selected grass tile. */
export function tryBuild(state) {
  if (!state.buildSite || !state.selectedBuilding) return false;
  const kind = state.selectedBuilding;
  const tile = tileAt(state.tiles, state.buildSite.c, state.buildSite.r);
  if (!tile || tile.type !== 'grass' || tile.building) {
    state.message = 'That tile cannot hold a building.';
    return false;
  }
  if (!canAfford(state, kind)) {
    state.message = `Not enough stock for a ${BUILDINGS[kind].name}.`;
    return false;
  }
  const builder = state.colonists.find((c) => c.job === 'idle') || state.colonists[0];
  if (!builder) return false;
  payFor(state, kind);
  state.pendingBuild = kind;
  state.pendingBuildName = BUILDINGS[kind].name;
  assignJob(state, builder, 'build', state.buildSite);
  state.message = `${builder.name} is building a ${BUILDINGS[kind].name}…`;
  state.buildSite = null;
  return true;
}

function clickPlay(state, x, y) {
  if (state.phase === 'title' && inside(x, y, playRect())) {
    state.phase = 'play';
    state.message = 'Day 1 — gather wood and food before dark!';
    return true;
  }
  if (state.phase === 'over' && inside(x, y, againRect())) {
    resetGame(state);
    return true;
  }
  if (state.phase === 'night' && inside(x, y, nextDayRect())) {
    nextDay(state);
    return true;
  }
  return false;
}

/** One click at logical (x, y). Buttons first, then the grid. */
export function handleClick(state, x, y) {
  if (clickPlay(state, x, y)) return;
  if (state.phase !== 'play') return;
  if (state.paused) {
    state.paused = false;
    return;
  }
  for (let i = 0; i < 3; i += 1) {
    if (inside(x, y, speedRect(i))) {
      state.speed = i + 1;
      return;
    }
  }
  if (inside(x, y, pauseRect())) {
    state.paused = true;
    return;
  }
  if (state.selectedColonist !== null) {
    for (const b of jobPickerButtons(state)) {
      if (inside(x, y, b.rect)) {
        const col = state.colonists.find((c) => c.id === state.selectedColonist);
        if (col) {
          assignJob(state, col, b.job, null);
          state.message = b.job === 'idle'
            ? `${col.name} is resting.`
            : `${col.name} is gathering ${b.job === 'wood' ? 'wood' : 'food'}.`;
        }
        state.selectedColonist = null;
        return;
      }
    }
  }
  if (state.buildOpen) {
    for (let i = 0; i < BUILD_ORDER.length; i += 1) {
      if (inside(x, y, buildItemRect(i))) {
        state.selectedBuilding = BUILD_ORDER[i];
        if (state.buildSite) tryBuild(state);
        else state.message = `Now click a grass tile to place the ${BUILDINGS[BUILD_ORDER[i]].name}.`;
        return;
      }
    }
  }
  const c = Math.floor((x - GRID_X) / TILE);
  const r = Math.floor((y - GRID_Y) / TILE);
  if (c < 0 || r < 0 || c >= GRID_COLS || r >= GRID_ROWS) return;
  const col = colonistAt(state, x, y);
  if (col) {
    state.selectedColonist = col.id;
    state.buildSite = null;
    return;
  }
  const tile = tileAt(state.tiles, c, r);
  if (!tile) return;
  if ((tile.type === 'tree' || tile.type === 'bush') && state.selectedColonist !== null) {
    const who = state.colonists.find((cc) => cc.id === state.selectedColonist);
    if (who) {
      assignJob(state, who, tile.type === 'tree' ? 'wood' : 'food', tile);
      state.message = `${who.name} is gathering ${tile.type === 'tree' ? 'wood' : 'food'}.`;
    }
    state.selectedColonist = null;
    return;
  }
  if (tile.type === 'grass' && !tile.building) {
    state.buildSite = { c, r };
    state.buildOpen = true;
    state.selectedColonist = null;
    state.message = state.selectedBuilding
      ? `Building a ${BUILDINGS[state.selectedBuilding].name} here — click it in the menu to confirm.`
      : 'Pick a building in the BUILD menu for this tile.';
    if (state.selectedBuilding) tryBuild(state);
    return;
  }
  if (tile.building) {
    state.message = `${BUILDINGS[tile.building].name}: ${BUILDINGS[tile.building].desc}`;
  }
}

/** Keys: Space pause/start, 1/2/3 speed, B build menu, N next day, Esc clear. */
export function handleKey(state, key) {
  if (key === ' ') {
    if (state.phase === 'title') state.phase = 'play';
    else if (state.phase === 'night') nextDay(state);
    else if (state.phase === 'over') resetGame(state);
    else if (state.phase === 'play') state.paused = !state.paused;
    return;
  }
  if (key === 'Enter') {
    if (state.phase === 'title') state.phase = 'play';
    else if (state.phase === 'night') nextDay(state);
    else if (state.phase === 'over') resetGame(state);
    return;
  }
  if (state.phase !== 'play') return;
  if (key === '1' || key === '2' || key === '3') state.speed = Number(key);
  else if (key === 'b' || key === 'B') state.buildOpen = !state.buildOpen;
  else if (key === 'Escape') {
    state.selectedColonist = null;
    state.buildSite = null;
  }
}
