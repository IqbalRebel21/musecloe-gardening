// Sunpetal Garden — entrypoint: boot the game, run the loop, wire input.
// One file, one job: start everything and keep the frame going.

import { VIEW } from './config.js';
import { newGame } from './world.js';
import { drawGame } from './render.js';
import { clickAt, keyDown } from './input.js';
import { makeSfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const state = newGame(seed);
const sfx = makeSfx(state);

// Screenshot staging (?shot=...) or a plain fresh game.
applyShot(state, params);

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * VIEW.w,
    y: ((e.clientY - r.top) / r.height) * VIEW.h,
  };
}

canvas.addEventListener('pointermove', (e) => {
  // While a screenshot is staged, keep the staged cursor in hand.
  if (params.get('shot')) return;
  state.shotMouse = toGameCoords(e);
});
canvas.addEventListener('pointerdown', (e) => {
  const p = toGameCoords(e);
  state.shotMouse = p;
  clickAt(state, p.x, p.y, sfx);
});
window.addEventListener('keydown', (e) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
  keyDown(state, e.key, sfx);
});

// The loop: night fades, messages fade, particles drift, the garden sways.
let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  if (state.nightT > 0) state.nightT -= dt / 16;
  if (state.messageT > 0) state.messageT -= dt / 16;
  state.particles = state.particles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;
    p.life -= dt / 16;
    return p.life > 0;
  });
  drawGame(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Expose the live state for automated play-testing in a headless browser.
window.__sunpetal = { state };
