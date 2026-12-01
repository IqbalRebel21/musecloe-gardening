// Sunpetal Garden — input: mouse clicks and keyboard, mapped to game actions.
// One file, one job: turn a pointer position or a key into a rules call.

import { CROPS, CROP_ORDER, UPGRADES, GRID, UI } from './config.js';
import { bedRect } from './render.js';
import {
  plantAt, waterAt, harvestAt, squashPest, feedAt, buySeed, buyUpgrade,
  refillCan, endDay, setMessage, newGame,
} from './world.js';
import { mulberry32 } from './random.js';

export function bedAtPoint(x, y) {
  for (let i = 0; i < GRID.cols * GRID.rows; i++) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function clickAt(state, x, y, sfx) {
  if (state.screen === 'title') { state.screen = 'play'; sfx('start'); return; }
  if (state.screen === 'results') return;

  // well refill
  if (inRect(x, y, UI.well)) { if (refillCan(state)) sfx('water'); return; }
  // end day
  if (inRect(x, y, UI.endDay)) { state.nightT = 90; endDay(state, mulberry32(state.seed + state.day)); sfx('night'); return; }

  // seed rows: click selects the seed tool AND buys one packet when clicking the buy area
  const px = UI.panelX, pw = UI.panelW;
  for (let k = 0; k < CROP_ORDER.length; k++) {
    const ry = UI.seedsY + 30 + k * UI.seedRowH;
    if (inRect(x, y, { x: px + 10, y: ry, w: pw - 20, h: 30 })) {
      const id = CROP_ORDER[k];
      if (x > px + pw - 90) { if (buySeed(state, id)) sfx('coin'); }
      else { state.tool = 'seed'; state.toolCrop = id; setMessage(state, `${CROPS[id].name} seed in hand — click a bed to plant.`); sfx('click'); }
      return;
    }
  }
  // shop rows
  const shopIds = Object.keys(UPGRADES);
  for (let k = 0; k < shopIds.length; k++) {
    const ry = UI.shopY + 30 + k * UI.shopRowH;
    if (inRect(x, y, { x: px + 10, y: ry, w: pw - 20, h: 30 })) {
      if (buyUpgrade(state, shopIds[k])) sfx('coin');
      return;
    }
  }
  // tool buttons
  const toolIds = ['water', 'seed', 'harvest', 'feed'];
  for (let k = 0; k < toolIds.length; k++) {
    if (inRect(x, y, { x: px + 12 + k * 104, y: UI.toolsY + 36, w: 96, h: 56 })) {
      state.tool = toolIds[k];
      setMessage(state, `Tool: ${toolIds[k]}.`);
      sfx('click');
      return;
    }
  }

  // a bed: pest first, then the active tool
  const i = bedAtPoint(x, y);
  if (i >= 0) {
    const bed = state.beds[i];
    if (bed.pest) { if (squashPest(state, i)) { sfx('pop'); burst(state, x, y, '#e23b3b'); } return; }
    let ok = false;
    if (state.tool === 'water') ok = waterAt(state, i);
    else if (state.tool === 'seed') ok = plantAt(state, i, state.toolCrop);
    else if (state.tool === 'harvest') ok = harvestAt(state, i);
    else if (state.tool === 'feed') ok = feedAt(state, i);
    if (ok) {
      const r = bedRect(i);
      const color = state.tool === 'water' ? '#4db2ff' : state.tool === 'harvest' ? '#ffd23f' : '#7cc46a';
      burst(state, r.x + r.w / 2, r.y + r.h / 2, color);
      sfx(state.tool === 'harvest' ? 'coin' : state.tool === 'water' ? 'water' : 'plant');
    }
  }
}

function burst(state, x, y, color) {
  for (let k = 0; k < 10; k++) {
    state.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3 - 1,
      life: 30 + Math.random() * 20, r: 2 + Math.random() * 3, color,
    });
  }
}

export function keyDown(state, key, sfx) {
  const k = key.toLowerCase();
  if (state.screen === 'title' && (k === 'enter' || k === ' ')) { state.screen = 'play'; sfx('start'); return; }
  if (state.screen === 'results' && k === 'r') {
    const fresh = newGame(state.seed);
    Object.assign(state, fresh);
    state.screen = 'play';
    return;
  }
  if (state.screen !== 'play') return;
  if (k === '1') state.tool = 'water';
  else if (k === '2') state.tool = 'seed';
  else if (k === '3') state.tool = 'harvest';
  else if (k === '4') state.tool = 'feed';
  else if (k === ' ') { state.nightT = 90; endDay(state, mulberry32(state.seed + state.day)); sfx('night'); }
  else if (k === 'm') { state.muted = !state.muted; setMessage(state, state.muted ? 'Sound off.' : 'Sound on.'); }
  else if (k === 'p') { state.paused = !state.paused; setMessage(state, state.paused ? 'Paused.' : 'Back to the garden.'); }
  else if (['q', 'w', 'e', 'r', 't', 'y'].includes(k)) {
    const id = CROP_ORDER['qwerty'.indexOf(k)];
    state.tool = 'seed';
    state.toolCrop = id;
    setMessage(state, `${CROPS[id].name} seed in hand — click a bed to plant.`);
  }
}
