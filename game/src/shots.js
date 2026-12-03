// The screenshot scenes behind ?shot=start|day|night. Each one stages a
// real, deterministic state of the game — the same numbers the GDD and the
// design mockups show — so the frame is what the game really looks like and
// the same seed always gives the same frame.
import { GRID_COLS } from './config.js';
import { assignJob } from './colonists.js';
import { tileAt } from './tiles.js';

/** Put a building on the tile (c, r), for staging only. */
function place(state, kind, c, r) {
  const t = tileAt(state.tiles, c, r);
  if (t) {
    t.type = 'grass';
    t.building = kind;
  }
}

function findNode(state, type, skip = []) {
  return state.tiles.find((t) => t.type === type && !t.building
    && !skip.some((s) => s.c === t.c && s.r === t.r));
}

/**
 * Set `state` to the named scene (start, day or night; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, state) {
  if (name === 'day') {
    state.phase = 'play';
    state.day = 2;
    state.survived = 1;
    state.dayTime = 26;
    state.wood = 12;
    state.food = 9;
    state.warmth = 78;
    place(state, 'HUT', 2, 1);
    place(state, 'FARM', 6, 3);
    place(state, 'HEARTH', 4, 4);
    const woodNodes = [];
    const foodNodes = [];
    const jobs = ['wood', 'food', 'build', 'wood', 'food'];
    const siteTile = tileAt(state.tiles, 7, 1);
    if (siteTile) {
      siteTile.type = 'grass';
      siteTile.building = null;
    }
    state.colonists.forEach((col, i) => {
      if (jobs[i] === 'build') {
        const site = tileAt(state.tiles, 7, 1);
        col.job = 'build';
        col.target = { c: 7, r: 1 };
        col.tile = { c: 7, r: 1 };
        col.progress = 2.4;
        state.pendingBuild = 'HUT';
        state.pendingBuildName = 'Pondok';
      } else {
        const want = jobs[i] === 'wood' ? 'tree' : 'bush';
        const node = findNode(state, want, jobs[i] === 'wood' ? woodNodes : foodNodes);
        if (node) {
          (jobs[i] === 'wood' ? woodNodes : foodNodes).push(node);
          assignJob(state, col, jobs[i], node);
          col.progress = [4.1, 5.6, 0, 2.4, 4.8][i];
        }
      }
    });
    state.buildOpen = true;
    state.selectedBuilding = 'HUT';
    state.buildSite = { c: 7, r: 1 };
    state.message = 'Day 2 — Sari is building a Pondok. The hearth is lit for tonight.';
    return { screen: 'play' };
  }
  if (name === 'night') {
    state.phase = 'night';
    state.day = 3;
    state.survived = 3;
    state.dayTime = 60;
    state.wood = 10;
    state.food = 4;
    state.warmth = 74;
    place(state, 'HUT', 2, 1);
    place(state, 'FARM', 6, 3);
    place(state, 'HEARTH', 4, 4);
    state.nightReport = {
      woodBurned: 2,
      foodEaten: 5,
      warmthLoss: 4,
      warmthBefore: 78,
      warmthAfter: 74,
      hearthLit: true,
      left: [],
    };
    state.message = 'Night 3 survived.';
    return { screen: 'night' };
  }
  state.phase = 'title';
  return { screen: 'title' };
}
