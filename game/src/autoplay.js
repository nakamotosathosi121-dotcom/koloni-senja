// Hands-on autoplay (?autoplay=1): plays the real game through real pointer
// events on the canvas — click PLAY, assign two woodcutters, two foragers
// and a builder, then steps the simulation day by day — and writes the log
// into #autoplay. A full game, no shortcuts through the internals.
import { createGame, handleClick, stepGame } from './game.js';
import { GRID_X, GRID_Y, TILE } from './config.js';
import { scoreOf } from './economy.js';

function tileCentrePx(c, r) {
  return { x: GRID_X + c * TILE + TILE / 2, y: GRID_Y + r * TILE + TILE / 2 };
}

function clickAt(canvas, x, y) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = rect.width / 1280;
  const scaleY = rect.height / 800;
  canvas.dispatchEvent(new PointerEvent('pointerdown', {
    clientX: rect.left + x * scaleX,
    clientY: rect.top + y * scaleY,
    bubbles: true,
  }));
}

function clickTile(canvas, state, c, r) {
  const p = tileCentrePx(c, r);
  clickAt(canvas, p.x, p.y);
  return p;
}

/** Play a whole game on `canvas` with `state`; returns the log lines. */
export function runAutoplay(canvas, state) {
  const log = [];
  const say = (line) => log.push(line);
  // Start: click PLAY on the title screen (real pointer event).
  clickAt(canvas, 640, 704);
  say(`after PLAY click: phase=${state.phase}`);
  if (state.phase !== 'play') {
    say('AUTOPLAY ABORTED: PLAY click did not start the game');
    return log;
  }
  const tree = state.tiles.find((t) => t.type === 'tree');
  const bush = state.tiles.find((t) => t.type === 'bush');
  const tree2 = state.tiles.find((t) => t.type === 'tree' && (t.c !== tree.c || t.r !== tree.r));
  const bush2 = state.tiles.find((t) => t.type === 'bush' && (t.c !== bush.c || t.r !== bush.r));
  const spots = [
    { c: 4, r: 2 }, { c: 5, r: 2 }, { c: 4, r: 3 }, { c: 5, r: 3 }, { c: 3, r: 2 },
  ];
  const jobs = [
    { node: tree, label: 'wood' },
    { node: bush, label: 'food' },
    { node: tree2, label: 'wood' },
    { node: bush2, label: 'food' },
  ];
  jobs.forEach((job, i) => {
    clickTile(canvas, state, spots[i].c, spots[i].r);
    const p = tileCentrePx(job.node.c, job.node.r);
    clickAt(canvas, p.x, p.y);
    const col = state.colonists[i];
    say(`${col.name} -> ${job.label}: job=${col.job} at ${col.tile.c},${col.tile.r}`);
  });
  // Builder: the fifth colonist builds a hearth on a free grass tile.
  const site = state.tiles.find((t) => t.type === 'grass' && !t.building
    && !state.colonists.some((c) => c.tile.c === t.c && c.tile.r === t.r));
  clickTile(canvas, state, spots[4].c, spots[4].r);
  clickTile(canvas, state, site.c, site.r);
  clickAt(canvas, 968 + 140, 128 + 2 * 124 + 56); // HEARTH item in the BUILD menu
  say(`Dewi -> build HEARTH at ${site.c},${site.r}: job=${state.colonists[4].job}`);
  // Run the days in 0.5 s steps until the game ends (win or lose).
  let guard = 0;
  while (state.phase !== 'over' && guard < 4000) {
    stepGame(state, 0.5);
    guard += 1;
    if (state.phase === 'night' && state.nightReport) {
      const rep = state.nightReport;
      say(`night ${state.day}: wood -${rep.woodBurned}, food -${rep.foodEaten}, warmth ${rep.warmthBefore}->${rep.warmthAfter}${rep.left.length ? `, left: ${rep.left.map((l) => `${l.name} (${l.reason})`).join(', ')}` : ''}`);
      clickAt(canvas, 640, 580); // NEXT DAY
      say(`dawn day ${state.day}: wood ${state.wood}, food ${state.food}, warmth ${state.warmth}, alive ${state.colonists.length}`);
    }
  }
  say(`final: phase=${state.phase} win=${state.over ? state.over.win : 'n/a'} days=${state.survived} alive=${state.colonists.length} score=${scoreOf(state)}`);
  return log;
}
