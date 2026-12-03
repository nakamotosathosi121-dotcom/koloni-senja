// The four buildings: what each costs, what it does, and the one-line
// description the build menu shows. Costs are wood (and food for the farm);
// a builder finishes one in BUILD_SECONDS.
import { BUILD_SECONDS } from './config.js';

export const BUILDINGS = {
  HUT: {
    name: 'Pondok', short: 'HUT', cost: { wood: 6, food: 0 },
    desc: 'Shelter: −2 cold each night (max 2 huts)',
  },
  FARM: {
    name: 'Ladang', short: 'FARM', cost: { wood: 4, food: 2 },
    desc: '+3 food every dawn, automatically',
  },
  HEARTH: {
    name: 'Perapian', short: 'HEARTH', cost: { wood: 4, food: 0 },
    desc: 'Burns 2 wood: cold −10 becomes −4',
  },
  STORE: {
    name: 'Gudang', short: 'STORE', cost: { wood: 6, food: 0 },
    desc: 'Stock cap 20 → 40 (wood & food)',
  },
};

export const BUILD_ORDER = ['HUT', 'FARM', 'HEARTH', 'STORE'];
export { BUILD_SECONDS };

/** Can the settlement afford `kind` right now? */
export function canAfford(state, kind) {
  const c = BUILDINGS[kind].cost;
  return state.wood >= c.wood && state.food >= c.food;
}

/** Pay for `kind` (assumes canAfford was true). */
export function payFor(state, kind) {
  const c = BUILDINGS[kind].cost;
  state.wood -= c.wood;
  state.food -= c.food;
}
