// In-page selftest (?selftest=1): proves the economy, the day/night rules
// and the staged screenshot states by running the real code — no browser
// automation beyond loading the page. Results go into #selftest and
// window.__selftestDone for the headless check.
import { createGame, handleClick, resetGame, stepGame } from './game.js';
import { createTiles } from './tiles.js';
import { createRandom } from './random.js';
import { nightPlan, resourceCap, scoreOf } from './economy.js';
import { stageShot } from './shots.js';
import { GRID_X, GRID_Y, TILE } from './config.js';

function check(name, cond, detail) {
  return { name, pass: !!cond, detail: detail ?? '' };
}

function tileCentrePx(c, r) {
  return { x: GRID_X + c * TILE + TILE / 2, y: GRID_Y + r * TILE + TILE / 2 };
}

export function runSelftest() {
  const out = [];
  // 1. A wood trip pays +2 after 8 s.
  let g = createGame(1);
  g.phase = 'play';
  const tree = g.tiles.find((t) => t.type === 'tree');
  const p = tileCentrePx(tree.c, tree.r);
  handleClick(g, GRID_X + 4 * TILE + TILE / 2, GRID_Y + 2 * TILE + TILE / 2);
  handleClick(g, p.x, p.y);
  const wood0 = g.wood;
  stepGame(g, 8.1);
  out.push(check('trip pays +2 wood in 8 s', g.wood === wood0 + 2, `wood ${wood0} -> ${g.wood}`));
  // 2. Night with no hearth: -10 warmth.
  g = createGame(2);
  g.phase = 'play';
  g.warmth = 100;
  stepGame(g, 60.5);
  out.push(check('night, no hearth: warmth -10', g.nightReport && g.nightReport.warmthLoss === 10, `loss ${g.nightReport && g.nightReport.warmthLoss}`));
  // 3. Night with a lit hearth: -4 warmth, 2 wood burned.
  g = createGame(3);
  g.phase = 'play';
  g.tiles[11].type = 'grass';
  g.tiles[11].building = 'HEARTH';
  g.wood = 10;
  g.warmth = 78;
  stepGame(g, 60.5);
  out.push(check('night, hearth lit: -4 warmth, -2 wood', g.nightReport && g.nightReport.warmthLoss === 4 && g.nightReport.woodBurned === 2, `loss ${g.nightReport && g.nightReport.warmthLoss}, burned ${g.nightReport && g.nightReport.woodBurned}`));
  // 4. A hut shelters 2 more warmth (max 2 huts).
  g = createGame(4);
  g.phase = 'play';
  g.tiles[11].type = 'grass';
  g.tiles[11].building = 'HUT';
  g.tiles[12].type = 'grass';
  g.tiles[12].building = 'HUT';
  g.warmth = 100;
  stepGame(g, 60.5);
  out.push(check('two huts: night loss 10 -> 6', g.nightReport && g.nightReport.warmthLoss === 6, `loss ${g.nightReport && g.nightReport.warmthLoss}`));
  // 5. Five colonists eat 5 food; a shortfall costs colonists.
  g = createGame(5);
  g.phase = 'play';
  g.food = 3;
  stepGame(g, 60.5);
  out.push(check('food shortfall: 3 eaten, 2 leave hungry', g.nightReport && g.nightReport.foodEaten === 3 && g.nightReport.left.length === 2 && g.colonists.length === 3, `eaten ${g.nightReport && g.nightReport.foodEaten}, left ${g.nightReport && g.nightReport.left.length}`));
  // 6. Warmth 0: one colonist leaves cold, survivors huddle to 25.
  g = createGame(6);
  g.phase = 'play';
  g.warmth = 5;
  stepGame(g, 60.5);
  out.push(check('warmth 0: 1 leaves cold, warmth back to 25', g.colonists.length === 4 && g.warmth === 25 && g.nightReport.left.some((l) => l.reason === 'too cold!'), `alive ${g.colonists.length}, warmth ${g.warmth}`));
  // 7. A farm pays +3 food at dawn.
  g = createGame(7);
  g.phase = 'play';
  g.tiles[11].type = 'grass';
  g.tiles[11].building = 'FARM';
  g.food = 10;
  g.wood = 10;
  g.warmth = 100;
  stepGame(g, 60.5);
  const before = g.food; // 5 left after the night's meal
  handleClick(g, 640, 580); // NEXT DAY button
  out.push(check('farm pays +3 food at dawn', g.phase === 'play' && g.food === before + 3, `food ${before} -> ${g.food}`));
  // 8. Stock cap 20, 40 with a Store.
  g = createGame(8);
  out.push(check('stock cap 20 without Store', resourceCap(g) === 20, `cap ${resourceCap(g)}`));
  g.tiles[11].type = 'grass';
  g.tiles[11].building = 'STORE';
  out.push(check('stock cap 40 with Store', resourceCap(g) === 40, `cap ${resourceCap(g)}`));
  // 9. Score formula: 3 nights x100 + 5 alive x50 + 10 wood + 4 food = 564.
  g = createGame(9);
  g.survived = 3;
  g.wood = 10;
  g.food = 4;
  out.push(check('score 3x100 + 5x50 + 14 = 564', scoreOf(g) === 564, `score ${scoreOf(g)}`));
  // 10. Win after the 5th night; lose when nobody is left.
  g = createGame(10);
  g.phase = 'play';
  g.survived = 4;
  g.food = 20;
  g.warmth = 100;
  stepGame(g, 60.5);
  out.push(check('5th night survived = win', g.phase === 'over' && g.over.win, `phase ${g.phase}`));
  g = createGame(11);
  g.phase = 'play';
  g.food = 0;
  g.warmth = 5;
  stepGame(g, 60.5);
  out.push(check('all colonists gone = lose', g.phase === 'over' && !g.over.win, `phase ${g.phase}, alive ${g.colonists.length}`));
  // 11. Staged day shot shows the GDD numbers.
  g = createGame(1);
  stageShot('day', g);
  out.push(check('day shot: DAY 2, WOOD 12, FOOD 9, WARMTH 78', g.day === 2 && g.wood === 12 && g.food === 9 && g.warmth === 78, `day ${g.day} wood ${g.wood} food ${g.food} warmth ${g.warmth}`));
  out.push(check('day shot: 5 colonists working, BUILD menu open', g.colonists.filter((c) => c.job !== 'idle').length === 5 && g.buildOpen, `working ${g.colonists.filter((c) => c.job !== 'idle').length}`));
  // 12. Staged night shot shows the GDD drain.
  g = createGame(1);
  stageShot('night', g);
  const rep = g.nightReport;
  out.push(check('night shot: DAY 3, -2 wood, -5 food, -4 warmth', g.day === 3 && rep.woodBurned === 2 && rep.foodEaten === 5 && rep.warmthLoss === 4 && rep.warmthAfter === 74, `day ${g.day} -${rep.woodBurned}/-${rep.foodEaten}/-${rep.warmthLoss}`));
  // 13. Same seed grows the same settlement.
  const a = createTiles(createRandom(42)).map((t) => t.type).join('');
  const b = createTiles(createRandom(42)).map((t) => t.type).join('');
  out.push(check('grid deterministic per seed', a === b, `tiles ${a.length}`));
  // 14. A Pondok costs 6 wood and takes 6 s to build.
  g = createGame(14);
  g.phase = 'play';
  g.wood = 10;
  const site = g.tiles.find((t) => t.type === 'grass' && !t.building);
  handleClick(g, GRID_X + site.c * TILE + TILE / 2, GRID_Y + site.r * TILE + TILE / 2);
  const before2 = g.wood;
  handleClick(g, 968 + 140, 128 + 56);
  out.push(check('HUT costs 6 wood on order', g.wood === before2 - 6, `wood ${before2} -> ${g.wood}`));
  stepGame(g, 6.5);
  out.push(check('HUT stands after 6 s of building', site.building === 'HUT', `building ${site.building}`));
  // 15. Assigning a job teleports the colonist onto the node (scope-cut).
  g = createGame(15);
  g.phase = 'play';
  const bush = g.tiles.find((t) => t.type === 'bush');
  const bp = tileCentrePx(bush.c, bush.r);
  handleClick(g, GRID_X + 4 * TILE + TILE / 2, GRID_Y + 2 * TILE + TILE / 2);
  handleClick(g, bp.x, bp.y);
  const dew = g.colonists[0];
  out.push(check('job teleports colonist onto the node', dew.tile.c === bush.c && dew.tile.r === bush.r, `at ${dew.tile.c},${dew.tile.r} node ${bush.c},${bush.r}`));
  // 16. Night plan is honest before the night runs.
  g = createGame(16);
  g.warmth = 50;
  g.food = 5;
  const plan = nightPlan(g);
  out.push(check('night plan: -10, eat 5, nobody leaves', plan.warmthLoss === 10 && plan.foodEaten === 5 && plan.hungry === 0 && plan.cold === 0, `loss ${plan.warmthLoss} eaten ${plan.foodEaten}`));
  const passed = out.filter((t) => t.pass).length;
  return { tests: out, passed, total: out.length };
}
