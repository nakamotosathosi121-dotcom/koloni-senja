// The settlement grid: seeded terrain (grass with two tones, trees to chop,
// bushes to pick) and the procedural drawing of every tile and building —
// no image files, everything is drawn from the code.
import { GRID_COLS, GRID_ROWS, TILE } from './config.js';
import { randInt, shuffled } from './random.js';

const GRASS = ['#7ba05b', '#6b9150', '#86ac66'];

/** Fresh 10x6 grid: 6 trees, 5 bushes, the rest grass. Deterministic per seed. */
export function createTiles(rng) {
  const tiles = [];
  for (let r = 0; r < GRID_ROWS; r += 1) {
    for (let c = 0; c < GRID_COLS; c += 1) {
      tiles.push({ c, r, type: 'grass', tone: randInt(rng, 0, 2), building: null });
    }
  }
  const spots = shuffled(rng, tiles.filter((t) => !(t.c >= 4 && t.c <= 5 && t.r >= 2 && t.r <= 3)));
  for (let i = 0; i < 6; i += 1) spots[i].type = 'tree';
  for (let i = 6; i < 11; i += 1) spots[i].type = 'bush';
  return tiles;
}

export function tileAt(tiles, c, r) {
  if (c < 0 || r < 0 || c >= GRID_COLS || r >= GRID_ROWS) return null;
  return tiles[r * GRID_COLS + c];
}

export function tileCenter(t, originX, originY) {
  return { x: originX + t.c * TILE + TILE / 2, y: originY + t.r * TILE + TILE / 2 };
}

/** A tree trunk + two-tone canopy, drawn at tile (x, y) of size TILE. */
export function drawTree(ctx, x, y) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x + TILE / 2 - 5, y + TILE - 34, 10, 26);
  ctx.fillStyle = '#2f6b33';
  ctx.beginPath();
  ctx.arc(x + TILE / 2, y + 40, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a7d3f';
  ctx.beginPath();
  ctx.arc(x + TILE / 2 - 10, y + 30, 16, 0, Math.PI * 2);
  ctx.arc(x + TILE / 2 + 12, y + 32, 14, 0, Math.PI * 2);
  ctx.fill();
}

/** A berry bush: dark green blob, red berries, light speckles. */
export function drawBush(ctx, x, y) {
  ctx.fillStyle = '#4e7d46';
  ctx.beginPath();
  ctx.arc(x + TILE / 2, y + TILE / 2 + 6, 26, 0, Math.PI * 2);
  ctx.arc(x + TILE / 2 - 18, y + TILE / 2 + 12, 16, 0, Math.PI * 2);
  ctx.arc(x + TILE / 2 + 18, y + TILE / 2 + 12, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d94f3d';
  for (const [dx, dy] of [[-12, -2], [6, 2], [14, -8], [-2, 12]]) {
    ctx.beginPath();
    ctx.arc(x + TILE / 2 + dx, y + TILE / 2 + dy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A building on its tile: HUT, FARM, HEARTH or STORE. */
export function drawBuilding(ctx, kind, x, y, lit) {
  if (kind === 'HUT') {
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(x + 14, y + 34, 64, 44);
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 38);
    ctx.lineTo(x + TILE / 2, y + 8);
    ctx.lineTo(x + TILE - 8, y + 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e2013';
    ctx.fillRect(x + TILE / 2 - 8, y + 52, 16, 26);
  } else if (kind === 'FARM') {
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(x + 12, y + 26, 68, 48);
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 34 + i * 11);
      ctx.lineTo(x + 76, y + 34 + i * 11);
      ctx.stroke();
    }
    ctx.fillStyle = '#58a05c';
    for (const dx of [20, 38, 56]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + 30, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'HEARTH') {
    ctx.fillStyle = '#8d8d94';
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2 + 10, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e6e75';
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2 + 10, 18, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = '#f2a541';
      ctx.beginPath();
      ctx.arc(x + TILE / 2, y + TILE / 2 + 4, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7dc6f';
      ctx.beginPath();
      ctx.arc(x + TILE / 2, y + TILE / 2 + 6, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'STORE') {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x + 10, y + 30, 72, 48);
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 34);
    ctx.lineTo(x + TILE / 2, y + 10);
    ctx.lineTo(x + TILE - 6, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2c1e';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 18, y + 44, 56, 30);
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 44);
    ctx.lineTo(x + 74, y + 74);
    ctx.moveTo(x + 74, y + 44);
    ctx.lineTo(x + 18, y + 74);
    ctx.stroke();
  }
}

/** One tile: grass tone, speckles, then its tree / bush / building. */
export function drawTile(ctx, tile, x, y, night) {
  ctx.fillStyle = GRASS[tile.tone];
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(x + 8 + (tile.tone * 13) % 40, y + 12 + (tile.tone * 29) % 50, 5, 5);
  ctx.fillRect(x + 50 - (tile.tone * 7) % 30, y + 60, 4, 4);
  ctx.strokeStyle = 'rgba(46,32,19,0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
  if (tile.building) drawBuilding(ctx, tile.building, x, y, !night);
  else if (tile.type === 'tree') drawTree(ctx, x, y);
  else if (tile.type === 'bush') drawBush(ctx, x, y);
}
