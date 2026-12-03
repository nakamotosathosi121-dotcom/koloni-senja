// Mouse + keyboard, translated into game actions. The canvas reports clicks
// in its own pixels; input scales them to the 1280x800 logical view.
import { VIEW_H, VIEW_W } from './config.js';

export function createInput(canvas, game) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }
  function onPointer(event) {
    const p = toLogical(event);
    game.handleClick(p.x, p.y);
  }
  function onKey(event) {
    game.handleKey(event.key);
    if (event.key === ' ') event.preventDefault();
  }
  canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKey);
  return {
    destroy() {
      canvas.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    },
  };
}
