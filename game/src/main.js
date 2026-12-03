// Boot and the one loop: the world advances in fixed 1/60 s steps, input is
// read every frame, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and game over.
//
// ?seed=N fixes the settlement. ?shot=start|day|night (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot. ?selftest=1 runs the in-page checks;
// ?autoplay=1 plays a whole game through real pointer events.
import { STEP } from './config.js';
import { createGame, handleClick, handleKey, stepGame } from './game.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { runSelftest } from './selftest.js';
import { runAutoplay } from './autoplay.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';
const autoplay = params.get('autoplay') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGame(seed);
const renderer = createRenderer(canvas);

function screenName() {
  if (state.phase === 'title') return 'title';
  if (state.phase === 'night') return 'night';
  if (state.phase === 'over') return 'over';
  return state.paused ? 'paused' : 'play';
}

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runSelftestMode() {
  const result = runSelftest();
  const pre = document.getElementById('selftest');
  pre.hidden = false;
  pre.textContent = result.tests
    .map((t) => `${t.pass ? 'PASS' : 'FAIL'}  ${t.name}  —  ${t.detail}`)
    .join('\n');
  document.title = `SELFTEST ${result.passed}/${result.total}`;
  renderer.draw(state, 'title');
  window.__selftestDone = true;
  window.__selftestPassed = result.passed;
  window.__selftestTotal = result.total;
}

function runAutoplayMode() {
  // Wire the real input first: autoplay clicks the canvas for real.
  createInput(canvas, {
    handleClick(x, y) {
      handleClick(state, x, y);
    },
    handleKey(key) {
      handleKey(state, key);
    },
  });
  const lines = runAutoplay(canvas, state);
  const pre = document.getElementById('autoplay');
  pre.hidden = false;
  pre.textContent = lines.join('\n');
  renderer.draw(state, screenName());
  window.__autoplayDone = true;
}

function runGame() {
  createInput(canvas, {
    handleClick(x, y) {
      handleClick(state, x, y);
    },
    handleKey(key) {
      handleKey(state, key);
    },
  });
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (state.phase === 'play' && !state.paused) {
      while (accumulator >= STEP) {
        stepGame(state, STEP);
        accumulator -= STEP;
        if (state.phase !== 'play') break;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(state, screenName());
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.phase === 'play') state.paused = true;
  });
  announce('Koloni Senja. Press Space or click PLAY to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else if (selftest) runSelftestMode();
else if (autoplay) runAutoplayMode();
else runGame();
