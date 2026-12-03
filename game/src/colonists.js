// The five named colonists. Scope-cut, committed in the GDD: a colonist
// TELEPORTS to the job's tile and works there with a progress bar — no
// pathfinding, but the work is visible in every screenshot.
import { COLONIST_DEFS, GRID_COLS, TRIP_SECONDS, BUILD_SECONDS } from './config.js';
import { resourceCap } from './economy.js';

/** The five colonists, standing on the grass near the middle of the grid. */
export function createColonists() {
  const spots = [
    { c: 4, r: 2 }, { c: 5, r: 2 }, { c: 4, r: 3 }, { c: 5, r: 3 }, { c: 3, r: 2 },
  ];
  return COLONIST_DEFS.map((def, i) => ({
    id: i,
    name: def.name,
    color: def.color,
    job: 'idle',
    tile: { ...spots[i] },
    progress: 0,
    target: null,
  }));
}

/**
 * Give `colonist` a job. Wood/food teleport them onto the nearest matching
 * node; build teleports them onto the build site. Returns false when the
 * job has nowhere to go (no tree, no bush, no site).
 */
export function assignJob(state, colonist, job, target) {
  if (job === 'wood' || job === 'food') {
    const want = job === 'wood' ? 'tree' : 'bush';
    const node = target
      || state.tiles.find((t) => t.type === want && !t.building);
    if (!node) return false;
    colonist.job = job;
    colonist.target = { c: node.c, r: node.r };
    colonist.tile = { c: node.c, r: node.r };
    colonist.progress = 0;
    return true;
  }
  if (job === 'build') {
    if (!target) return false;
    colonist.job = 'build';
    colonist.target = { c: target.c, r: target.r };
    colonist.tile = { c: target.c, r: target.r };
    colonist.progress = 0;
    return true;
  }
  colonist.job = 'idle';
  colonist.target = null;
  colonist.progress = 0;
  return true;
}

/** One colonist's work for `dt` seconds of day time. */
export function stepColonist(state, colonist, dt) {
  if (colonist.job === 'wood' || colonist.job === 'food') {
    colonist.progress += dt;
    if (colonist.progress >= TRIP_SECONDS) {
      colonist.progress = 0;
      const cap = resourceCap(state);
      if (colonist.job === 'wood') state.wood = Math.min(cap, state.wood + 2);
      else state.food = Math.min(cap, state.food + 2);
    }
  } else if (colonist.job === 'build' && colonist.target) {
    colonist.progress += dt;
    if (colonist.progress >= BUILD_SECONDS) {
      const site = state.tiles[colonist.target.r * GRID_COLS + colonist.target.c];
      if (site && !site.building && state.pendingBuild) {
        site.building = state.pendingBuild;
        state.pendingBuild = null;
        state.message = `${colonist.name} finished the ${state.pendingBuildName}!`;
      }
      colonist.job = 'idle';
      colonist.target = null;
      colonist.progress = 0;
    }
  }
}
