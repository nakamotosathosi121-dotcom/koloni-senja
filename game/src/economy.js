// The night economy, as pure functions over a plain state, so the selftest
// can prove every number without a browser: a trip pays +2, a hearth burns
// 2 wood to cut the cold from -10 to -4, a hut cuts 2 more, each colonist
// eats 1 food a night, and the score is days x100 + colonists x50 + stock.
import {
  BUILD_SECONDS, CAP_BASE, CAP_STORE, DAYS_TO_WIN, FARM_YIELD, HEARTH_WOOD,
  TRIP_SECONDS, TRIP_YIELD, WARMTH_COLD_RESET,
} from './config.js';

export { BUILD_SECONDS, TRIP_SECONDS, TRIP_YIELD };

/** Resource cap: 20, or 40 once a Store (Gudang) stands. */
export function resourceCap(state) {
  return state.tiles.some((t) => t.building === 'STORE') ? CAP_STORE : CAP_BASE;
}

export function countBuildings(state, kind) {
  let n = 0;
  for (const t of state.tiles) if (t.building === kind) n += 1;
  return n;
}

/**
 * What tonight will cost, before it is applied. A lit hearth (a hearth built
 * and 2 wood to burn) holds the cold to -4 instead of -10; each hut (max 2)
 * shelters 2 more warmth away. Hunger and cold each cost colonists.
 */
export function nightPlan(state) {
  const alive = state.colonists.length;
  const hearths = countBuildings(state, 'HEARTH');
  const huts = Math.min(countBuildings(state, 'HUT'), 2);
  const hearthLit = hearths > 0 && state.wood >= HEARTH_WOOD;
  const warmthLoss = Math.max(0, (hearthLit ? 4 : 10) - 2 * huts);
  const foodEaten = Math.min(state.food, alive);
  const hungry = alive - foodEaten;
  const warmthAfter = state.warmth - warmthLoss;
  const cold = warmthAfter <= 0 ? 1 : 0;
  return {
    hearthLit,
    warmthLoss,
    woodBurned: hearthLit ? HEARTH_WOOD : 0,
    foodEaten,
    hungry,
    cold,
    warmthAfter: cold ? WARMTH_COLD_RESET : warmthAfter,
  };
}

/**
 * Apply one night to `state` and return its report (what the night screen
 * shows). The hungry leave last-hired first; the cold takes one colonist,
 * the first idle one, and the survivors huddle back to 25 warmth.
 */
export function resolveNight(state) {
  const plan = nightPlan(state);
  const warmthBefore = state.warmth;
  const left = [];
  state.wood = Math.max(0, state.wood - plan.woodBurned);
  state.food = Math.max(0, state.food - plan.foodEaten);
  state.warmth = plan.warmthAfter;
  for (let i = 0; i < plan.hungry; i += 1) {
    const gone = state.colonists.pop();
    if (gone) left.push({ name: gone.name, reason: 'too hungry!' });
  }
  if (plan.cold && state.colonists.length > 0) {
    let at = state.colonists.findIndex((c) => c.job === 'idle');
    if (at === -1) at = 0;
    const gone = state.colonists.splice(at, 1)[0];
    left.push({ name: gone.name, reason: 'too cold!' });
  }
  state.survived += 1;
  return {
    woodBurned: plan.woodBurned,
    foodEaten: plan.foodEaten,
    warmthLoss: plan.warmthLoss,
    warmthBefore,
    warmthAfter: state.warmth,
    hearthLit: plan.hearthLit,
    left,
  };
}

/** Dawn: each farm pays +3 food, and one tree + one bush regrow. */
export function applyDawn(state) {
  const farms = countBuildings(state, 'FARM');
  const cap = resourceCap(state);
  state.food = Math.min(cap, state.food + farms * FARM_YIELD);
  const empty = state.tiles.filter((t) => t.type === 'grass' && !t.building);
  if (empty.length > 0) {
    const treeSpot = empty[Math.floor(state.rng() * empty.length)];
    treeSpot.type = 'tree';
  }
  const empty2 = state.tiles.filter((t) => t.type === 'grass' && !t.building);
  if (empty2.length > 0) {
    const bushSpot = empty2[Math.floor(state.rng() * empty2.length)];
    bushSpot.type = 'bush';
  }
  return farms * FARM_YIELD;
}

/** Score: nights survived x100 + colonists alive x50 + wood + food in stock. */
export function scoreOf(state) {
  return state.survived * 100 + state.colonists.length * 50 + state.wood + state.food;
}

export function hasWon(state) {
  return state.survived >= DAYS_TO_WIN && state.colonists.length > 0;
}

export function hasLost(state) {
  return state.colonists.length === 0;
}
