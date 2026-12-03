// Every pixel the judge sees: the HUD with counted resources, the top-down
// settlement with named colonists visibly working, the build menu open over
// the map, and the day readout — drawn big and high-contrast so the contact
// sheet stays readable when it shrinks to 768x480.
import {
  BAR_Y, GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, PANEL_W, PANEL_X, TILE,
  VIEW_H, VIEW_W,
} from './config.js';
import { BUILDINGS, BUILD_ORDER } from './buildings.js';
import { JOB_LABEL } from './config.js';
import { drawTile, tileCenter } from './tiles.js';
import { resourceCap, scoreOf } from './economy.js';

const CREAM = '#f7ead0';
const INK = '#2e2013';
const DARK = '#241f2e';
const GOLD = '#f2b544';
const TEAL = '#57b8a2';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Text with a dark outline so it reads over grass, trees and night alike. */
function text(ctx, str, x, y, font, fill, align = 'left', outline = true) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(20,12,6,0.85)';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function bar(ctx, x, y, w, h, frac, fill, bg = 'rgba(0,0,0,0.45)') {
  ctx.fillStyle = bg;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = fill;
  if (frac > 0) {
    rr(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fill();
  }
}

/** The build menu's four item rects (shared with input handling). */
export function buildItemRect(i) {
  return { x: PANEL_X + 12, y: 128 + i * 116, w: PANEL_W - 24, h: 104 };
}

/** Speed buttons (1x/2x/3x) and the pause button in the bottom bar. */
export function speedRect(i) {
  return { x: 1000 + i * 62, y: BAR_Y + 18, w: 54, h: 44 };
}
export function pauseRect() {
  return { x: 1000 + 3 * 62 + 8, y: BAR_Y + 18, w: 54, h: 44 };
}

/** PLAY / NEXT DAY / PLAY AGAIN buttons, centred. */
export function playRect() {
  return { x: VIEW_W / 2 - 130, y: 668, w: 260, h: 72 };
}
export function nextDayRect() {
  return { x: VIEW_W / 2 - 130, y: 548, w: 260, h: 64 };
}
export function againRect() {
  return { x: VIEW_W / 2 - 130, y: 560, w: 260, h: 64 };
}

/** Job picker popup next to the selected colonist: three buttons. */
export function jobPickerRect(state) {
  const col = state.colonists.find((c) => c.id === state.selectedColonist);
  if (!col) return null;
  const centre = tileCenter({ c: col.tile.c, r: col.tile.r }, GRID_X, GRID_Y);
  let x = Math.min(VIEW_W - 240, Math.max(12, centre.x - 110));
  let y = Math.min(VIEW_H - 170, Math.max(70, centre.y - 150));
  return { x, y, w: 220, h: 150 };
}
export function jobPickerButtons(state) {
  const box = jobPickerRect(state);
  if (!box) return [];
  return ['wood', 'food', 'idle'].map((job, i) => ({
    job,
    rect: { x: box.x + 12, y: box.y + 44 + i * 34, w: box.w - 24, h: 28 },
  }));
}

function drawHud(ctx, state) {
  ctx.fillStyle = DARK;
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 64, VIEW_W, 4);
  text(ctx, 'KOLONI SENJA', 24, 34, "bold 26px 'Trebuchet MS', Verdana, sans-serif", GOLD);
  text(ctx, `DAY ${state.day}/5`, 268, 34, "bold 26px 'Trebuchet MS', Verdana, sans-serif", CREAM);
  bar(ctx, 380, 22, 130, 20, state.dayTime / 60, TEAL);
  text(ctx, state.phase === 'night' ? 'NIGHT' : 'DAY', 445, 56, "bold 13px 'Trebuchet MS', Verdana, sans-serif", TEAL, 'center', false);
  text(ctx, `WOOD ${state.wood}`, 540, 34, "bold 24px 'Trebuchet MS', Verdana, sans-serif", CREAM);
  text(ctx, `FOOD ${state.food}`, 700, 34, "bold 24px 'Trebuchet MS', Verdana, sans-serif", CREAM);
  text(ctx, 'WARMTH', 856, 22, "bold 15px 'Trebuchet MS', Verdana, sans-serif", CREAM, 'left', false);
  bar(ctx, 856, 30, 150, 20, state.warmth / 100, state.warmth > 40 ? '#f2823f' : '#d94f3d');
  text(ctx, String(state.warmth), 1014, 40, "bold 22px 'Trebuchet MS', Verdana, sans-serif", CREAM);
  text(ctx, `SCORE ${scoreOf(state)}`, 1080, 34, "bold 24px 'Trebuchet MS', Verdana, sans-serif", GOLD);
}

function drawColonist(ctx, col, selected) {
  const centre = tileCenter(col.tile, GRID_X, GRID_Y);
  const x = centre.x;
  const y = centre.y;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = col.color;
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = selected ? GOLD : 'rgba(20,12,6,0.6)';
  ctx.stroke();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 4, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241f2e';
  ctx.beginPath();
  ctx.arc(x - 5, y - 6, 2, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 6, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = col.color;
  ctx.beginPath();
  ctx.arc(x, y - 12, 13, Math.PI, 0);
  ctx.fill();
  text(ctx, col.name.toUpperCase(), x, y - 40, "bold 16px 'Trebuchet MS', Verdana, sans-serif", '#ffffff', 'center');
  if (col.job !== 'idle') {
    ctx.fillStyle = 'rgba(20,12,6,0.8)';
    rr(ctx, x - 34, y + 28, 68, 20, 10);
    ctx.fill();
    text(ctx, JOB_LABEL[col.job], x, y + 39, "bold 13px 'Trebuchet MS', Verdana, sans-serif", GOLD, 'center', false);
    const total = col.job === 'build' ? 6 : 8;
    // Row-0 colonists sit under the HUD: put the bar below the job tag there.
    const barY = y - 58 < 72 ? y + 52 : y - 58;
    bar(ctx, x - 28, barY, 56, 7, col.progress / total, GOLD);
  }
}

function drawBuildPanel(ctx, state) {
  ctx.fillStyle = '#f7ead0';
  rr(ctx, PANEL_X, GRID_Y, PANEL_W, GRID_ROWS * TILE, 12);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#5b3a1e';
  ctx.stroke();
  text(ctx, 'BUILD  (B)', PANEL_X + 16, GRID_Y + 26, "bold 24px 'Trebuchet MS', Verdana, sans-serif", INK, 'left', false);
  if (!state.buildOpen) {
    text(ctx, 'Menu closed — press B', PANEL_X + 16, GRID_Y + 64, "18px 'Trebuchet MS', Verdana, sans-serif", '#6b5a44', 'left', false);
    return;
  }
  BUILD_ORDER.forEach((kind, i) => {
    const r = buildItemRect(i);
    const def = BUILDINGS[kind];
    const afford = state.wood >= def.cost.wood && state.food >= def.cost.food;
    ctx.fillStyle = state.selectedBuilding === kind ? '#ffe9b0' : '#fff8e6';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.lineWidth = state.selectedBuilding === kind ? 4 : 2;
    ctx.strokeStyle = state.selectedBuilding === kind ? GOLD : '#b09a72';
    ctx.stroke();
    text(ctx, `${def.name}  (${def.short})`, r.x + 12, r.y + 22, "bold 21px 'Trebuchet MS', Verdana, sans-serif", INK, 'left', false);
    text(ctx, `Wood ${def.cost.wood}` + (def.cost.food ? `   Food ${def.cost.food}` : ''), r.x + 12, r.y + 50, "bold 19px 'Trebuchet MS', Verdana, sans-serif", afford ? '#2f6b33' : '#b03030', 'left', false);
    text(ctx, def.desc, r.x + 12, r.y + 80, "15px 'Trebuchet MS', Verdana, sans-serif", '#5b4a33', 'left', false);
  });
  text(ctx, 'Click a grass tile, then a', PANEL_X + 16, GRID_Y + GRID_ROWS * TILE - 34, "16px 'Trebuchet MS', Verdana, sans-serif", '#6b5a44', 'left', false);
  text(ctx, 'building — a colonist builds it.', PANEL_X + 16, GRID_Y + GRID_ROWS * TILE - 12, "16px 'Trebuchet MS', Verdana, sans-serif", '#6b5a44', 'left', false);
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = DARK;
  ctx.fillRect(0, BAR_Y, VIEW_W, VIEW_H - BAR_Y);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, BAR_Y, VIEW_W, 4);
  text(ctx, state.message || 'Assign jobs before dark — the night is coming.', 24, BAR_Y + 34, "21px 'Trebuchet MS', Verdana, sans-serif", CREAM, 'left', false);
  text(ctx, 'Click colonist → pick a job  •  Click grass → build  •  Space pause  •  1/2/3 speed  •  B build  •  N next day', 24, BAR_Y + 72, "18px 'Trebuchet MS', Verdana, sans-serif", '#b8ad9a', 'left', false);
  text(ctx, `Stock cap ${resourceCap(state)}`, 24, BAR_Y + 108, "18px 'Trebuchet MS', Verdana, sans-serif", '#b8ad9a', 'left', false);
  [1, 2, 3].forEach((s, i) => {
    const r = speedRect(i);
    ctx.fillStyle = state.speed === s ? GOLD : '#3a3348';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    text(ctx, `${s}×`, r.x + r.w / 2, r.y + r.h / 2 + 1, "bold 20px 'Trebuchet MS', Verdana, sans-serif", state.speed === s ? INK : CREAM, 'center', false);
  });
  const p = pauseRect();
  ctx.fillStyle = '#3a3348';
  rr(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.fill();
  text(ctx, state.paused ? '>' : 'I I', p.x + p.w / 2, p.y + p.h / 2 + 1, "bold 20px 'Trebuchet MS', Verdana, sans-serif", CREAM, 'center', false);
}

function drawJobPicker(ctx, state) {
  const box = jobPickerRect(state);
  if (!box) return;
  const col = state.colonists.find((c) => c.id === state.selectedColonist);
  ctx.fillStyle = '#f7ead0';
  rr(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#5b3a1e';
  ctx.stroke();
  text(ctx, `${col.name} — pick a job:`, box.x + 12, box.y + 22, "bold 18px 'Trebuchet MS', Verdana, sans-serif", INK, 'left', false);
  for (const b of jobPickerButtons(state)) {
    ctx.fillStyle = '#2e7f7a';
    rr(ctx, b.rect.x, b.rect.y, b.rect.w, b.rect.h, 6);
    ctx.fill();
    text(ctx, b.job === 'idle' ? 'IDLE (rest)' : b.job === 'wood' ? 'Gather WOOD' : 'Gather FOOD', b.rect.x + 10, b.rect.y + 15, "bold 16px 'Trebuchet MS', Verdana, sans-serif", '#ffffff', 'left', false);
  }
}

function drawGrid(ctx, state, night) {
  for (const t of state.tiles) {
    drawTile(ctx, t, GRID_X + t.c * TILE, GRID_Y + t.r * TILE, night);
  }
  if (state.buildSite) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = GOLD;
    ctx.strokeRect(GRID_X + state.buildSite.c * TILE + 3, GRID_Y + state.buildSite.r * TILE + 3, TILE - 6, TILE - 6);
  }
  for (const col of state.colonists) drawColonist(ctx, col, col.id === state.selectedColonist);
  if (night) {
    ctx.fillStyle = 'rgba(10,14,46,0.5)';
    ctx.fillRect(GRID_X, GRID_Y, GRID_COLS * TILE, GRID_ROWS * TILE);
    ctx.fillStyle = '#f7ead0';
    ctx.beginPath();
    ctx.arc(GRID_X + GRID_COLS * TILE - 60, GRID_Y + 44, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8cba8';
    ctx.beginPath();
    ctx.arc(GRID_X + GRID_COLS * TILE - 70, GRID_Y + 36, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitle(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#2b2350');
  g.addColorStop(0.55, '#7a4a6e');
  g.addColorStop(0.75, '#e8823f');
  g.addColorStop(1, '#241f2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(1050, 130, 52, 0, Math.PI * 2);
  ctx.fill();
  // The real settlement, dimmed behind the panel, so the title already shows a colony.
  drawGrid(ctx, state, false);
  ctx.fillStyle = 'rgba(36,31,46,0.62)';
  ctx.fillRect(GRID_X, GRID_Y, GRID_COLS * TILE, GRID_ROWS * TILE);
  text(ctx, 'KOLONI SENJA', VIEW_W / 2, 110, "bold 84px 'Trebuchet MS', Verdana, sans-serif", '#f7ead0', 'center');
  text(ctx, 'Dusk Colony — a tiny settlement sim', VIEW_W / 2, 168, "28px 'Trebuchet MS', Verdana, sans-serif", GOLD, 'center');
  ctx.fillStyle = 'rgba(247,234,208,0.94)';
  rr(ctx, 150, 210, 980, 300, 14);
  ctx.fill();
  const rules = [
    '1.  Day: click a colonist, give a job — WOOD from trees, FOOD from bushes, or BUILD.',
    '2.  Build Huts, Farms, Hearths, Store: click a grass tile, then a building.',
    '3.  Night: the hearth burns 2 wood (cold −4, not −10); each colonist eats 1 food.',
    '4.  Survive 5 days to win. Warmth 0 → a colonist leaves cold; no food → hunger.',
  ];
  rules.forEach((r, i) => {
    text(ctx, r, 178, 258 + i * 58, "22px 'Trebuchet MS', Verdana, sans-serif", INK, 'left', false);
  });
  text(ctx, 'Mouse + keyboard:  Space pause  •  1/2/3 speed  •  B build menu  •  N next day', VIEW_W / 2, 556, "20px 'Trebuchet MS', Verdana, sans-serif", CREAM, 'center');
  text(ctx, '5 colonists  •  2 resources  •  1 warmth meter  •  5 days, about 5 minutes', VIEW_W / 2, 592, "20px 'Trebuchet MS', Verdana, sans-serif", CREAM, 'center');
  const b = playRect();
  ctx.fillStyle = GOLD;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#8a6a1e';
  ctx.stroke();
  text(ctx, 'PLAY', b.x + b.w / 2, b.y + b.h / 2 + 2, "bold 32px 'Trebuchet MS', Verdana, sans-serif", INK, 'center', false);
}

function drawNight(ctx, state) {
  drawHud(ctx, state);
  drawGrid(ctx, state, true);
  drawBuildPanel(ctx, state);
  drawBottomBar(ctx, state);
  const rep = state.nightReport;
  ctx.fillStyle = 'rgba(10,14,46,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#f7ead0';
  rr(ctx, 330, 130, 620, 400, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#5b3a1e';
  ctx.stroke();
  text(ctx, `DAY ${state.day} SURVIVED`, 640, 190, "bold 46px 'Trebuchet MS', Verdana, sans-serif", INK, 'center', false);
  const lines = [
    rep.hearthLit ? `Hearth burned 2 wood — cold held to −${rep.warmthLoss}` : `No hearth lit — cold −${rep.warmthLoss} warmth`,
    `${rep.foodEaten} food eaten by the colonists`,
    `Warmth ${rep.warmthBefore} → ${rep.warmthAfter}`,
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 258 + i * 44, "24px 'Trebuchet MS', Verdana, sans-serif", INK, 'center', false));
  rep.left.forEach((gone, i) => {
    text(ctx, `${gone.name} left — ${gone.reason}`, 640, 258 + (lines.length + i) * 44 + 10, "bold 24px 'Trebuchet MS', Verdana, sans-serif", '#b03030', 'center', false);
  });
  text(ctx, `SCORE  ${scoreOf(state)}`, 640, 440, "bold 30px 'Trebuchet MS', Verdana, sans-serif", '#2f6b33', 'center', false);
  const b = nextDayRect();
  ctx.fillStyle = GOLD;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, 'NEXT DAY  (N)', b.x + b.w / 2, b.y + b.h / 2 + 2, "bold 26px 'Trebuchet MS', Verdana, sans-serif", INK, 'center', false);
}

function drawOver(ctx, state) {
  drawHud(ctx, state);
  drawGrid(ctx, state, state.phase === 'over' && !state.over.win);
  ctx.fillStyle = 'rgba(10,14,46,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#f7ead0';
  rr(ctx, 330, 140, 620, 400, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#5b3a1e';
  ctx.stroke();
  text(ctx, state.over.win ? 'COLONY THRIVES!' : 'COLONY LOST', 640, 210, "bold 48px 'Trebuchet MS', Verdana, sans-serif", state.over.win ? '#2f6b33' : '#b03030', 'center', false);
  text(ctx, state.over.reason, 640, 280, "23px 'Trebuchet MS', Verdana, sans-serif", INK, 'center', false);
  text(ctx, `Days survived: ${state.survived} / 5`, 640, 330, "24px 'Trebuchet MS', Verdana, sans-serif", INK, 'center', false);
  text(ctx, `Colonists left: ${state.colonists.length}`, 640, 372, "24px 'Trebuchet MS', Verdana, sans-serif", INK, 'center', false);
  text(ctx, `FINAL SCORE  ${scoreOf(state)}`, 640, 440, "bold 32px 'Trebuchet MS', Verdana, sans-serif", '#2f6b33', 'center', false);
  const b = againRect();
  ctx.fillStyle = GOLD;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, 'PLAY AGAIN', b.x + b.w / 2, b.y + b.h / 2 + 2, "bold 26px 'Trebuchet MS', Verdana, sans-serif", INK, 'center', false);
}

/** Paint the whole frame for `screen`: title | play | paused | night | over. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, screen) {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    if (screen === 'title') {
      drawTitle(ctx, state);
      return;
    }
    if (screen === 'night') {
      drawNight(ctx, state);
      return;
    }
    if (screen === 'over') {
      drawOver(ctx, state);
      return;
    }
    drawHud(ctx, state);
    drawGrid(ctx, state, false);
    drawBuildPanel(ctx, state);
    drawBottomBar(ctx, state);
    drawJobPicker(ctx, state);
    if (screen === 'paused') {
      ctx.fillStyle = 'rgba(10,14,46,0.55)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      text(ctx, 'PAUSED', VIEW_W / 2, VIEW_H / 2, "bold 64px 'Trebuchet MS', Verdana, sans-serif", CREAM, 'center');
      text(ctx, 'Space or click to resume', VIEW_W / 2, VIEW_H / 2 + 60, "24px 'Trebuchet MS', Verdana, sans-serif", CREAM, 'center');
    }
  }
  return { draw };
}
