// Sunpetal Garden — screenshot staging: ?shot=day|plant|harvest|season&seed=N
// sets up a real garden state through the game's own data, so each screenshot
// is a true render of the game — beds at several growth stages, the watering
// can in hand, the seed and harvest inventory, and the season's calendar.
// The staging only writes state; the renderer draws it like any other game.

import { emptyBed } from './world.js';
import { GRID } from './config.js';

function setBed(state, col, row, spec) {
  const bed = emptyBed();
  Object.assign(bed, spec);
  state.beds[row * GRID.cols + col] = bed;
}

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  state.screen = 'play';
  state.messageT = 99999;
  if (shot === 'day') {
    // Spring, day 3: beds at every stage, the can in hand over a bed.
    state.day = 3;
    state.coins = 86;
    state.tool = 'water';
    state.toolCrop = 'strawberry';
    state.shotMouse = { x: 40 + 2 * 130 + 59, y: 96 + 1 * 130 + 40 };
    setBed(state, 0, 0, { crop: 'strawberry', growth: 1, wet: 2 });
    setBed(state, 1, 0, { crop: 'carrot', growth: 1, wet: 1 });
    setBed(state, 2, 0, { crop: 'tomato', growth: 1, wet: 2, fed: true });
    setBed(state, 3, 0, { crop: 'sunflower', growth: 2, wet: 1 });
    setBed(state, 4, 0, { crop: 'pumpkin', growth: 0, wet: 0 });
    setBed(state, 5, 0, { crop: 'strawberry', growth: 1, wet: 2 });
    setBed(state, 0, 1, { crop: 'carrot', growth: 2, wet: 2 });
    setBed(state, 1, 1, { crop: 'tomato', growth: 2, wet: 0 });
    setBed(state, 2, 1, { crop: 'sunflower', growth: 1, wet: 1 });
    setBed(state, 3, 1, { crop: 'pumpkin', growth: 1, wet: 2 });
    setBed(state, 4, 1, { crop: 'strawberry', growth: 1, wet: 1, pest: true, pestNights: 0 });
    setBed(state, 0, 2, { crop: 'tomato', growth: 3, wet: 1 });
    setBed(state, 1, 2, { crop: 'pumpkin', growth: 2, wet: 2, fed: true });
    setBed(state, 2, 2, { crop: 'carrot', growth: 2, wet: 2 });
    state.message = 'Spring, day 3: water the beds so tonight’s growth happens.';
  } else if (shot === 'plant') {
    // Summer, day 8: fresh sprouts going in, tomato seed in hand.
    state.day = 8;
    state.coins = 142;
    state.compost = 2;
    state.tool = 'seed';
    state.toolCrop = 'tomato';
    state.shotMouse = { x: 40 + 1 * 130 + 59, y: 96 + 0 * 130 + 59 };
    setBed(state, 0, 0, { crop: 'tomato', growth: 1, wet: 2 });
    setBed(state, 1, 0, { crop: 'tomato', growth: 1, wet: 2 });
    setBed(state, 2, 0, { crop: 'sunflower', growth: 1, wet: 1 });
    setBed(state, 3, 0, { crop: 'carrot', growth: 2, wet: 2 });
    setBed(state, 0, 1, { crop: 'strawberry', growth: 1, wet: 1 });
    setBed(state, 1, 1, { crop: 'tomato', growth: 0, wet: 0 });
    setBed(state, 2, 1, { crop: 'sunflower', growth: 2, wet: 2 });
    setBed(state, 3, 1, { crop: 'pumpkin', growth: 1, wet: 1, fed: true });
    setBed(state, 0, 2, { crop: 'carrot', growth: 1, wet: 2 });
    state.message = 'Summer, day 8: tomatoes are the season’s crop — fast growth, +50% sale.';
  } else if (shot === 'harvest') {
    // Autumn, day 13: pumpkins and tomatoes ripe, basket filling, one aphid.
    state.day = 13;
    state.coins = 210;
    state.harvested = 9;
    state.basket = { strawberry: 3, carrot: 2, sunflower: 1, tomato: 2, pumpkin: 1, frostberry: 0 };
    state.tool = 'harvest';
    state.shotMouse = { x: 40 + 0 * 130 + 59, y: 96 + 0 * 130 + 59 };
    setBed(state, 0, 0, { crop: 'pumpkin', growth: 4, wet: 1 });
    setBed(state, 1, 0, { crop: 'pumpkin', growth: 4, wet: 0 });
    setBed(state, 2, 0, { crop: 'tomato', growth: 3, wet: 1 });
    setBed(state, 3, 0, { crop: 'tomato', growth: 3, wet: 1, pest: true, pestNights: 0 });
    setBed(state, 4, 0, { crop: 'carrot', growth: 2, wet: 2 });
    setBed(state, 5, 0, { crop: 'pumpkin', growth: 3, wet: 1 });
    setBed(state, 0, 1, { crop: 'tomato', growth: 3, wet: 0 });
    setBed(state, 1, 1, { crop: 'pumpkin', growth: 4, wet: 1 });
    setBed(state, 2, 1, { crop: 'sunflower', growth: 2, wet: 1 });
    setBed(state, 3, 1, { crop: 'carrot', growth: 1, wet: 2 });
    setBed(state, 0, 2, { crop: 'pumpkin', growth: 2, wet: 2, fed: true });
    state.message = 'Autumn, day 13: the pumpkins are ripe — harvest them before the frost.';
  } else if (shot === 'season') {
    // Winter, day 18: snow, ripe frostberries, the scarecrow on guard.
    state.day = 18;
    state.coins = 320;
    state.harvested = 16;
    state.scarecrow = true;
    state.compost = 1;
    state.basket = { strawberry: 5, carrot: 4, sunflower: 2, tomato: 3, pumpkin: 2, frostberry: 0 };
    state.tool = 'water';
    state.shotMouse = { x: 40 + 1 * 130 + 59, y: 96 + 1 * 130 + 40 };
    setBed(state, 0, 0, { crop: 'frostberry', growth: 3, wet: 1 });
    setBed(state, 1, 0, { crop: 'frostberry', growth: 3, wet: 2 });
    setBed(state, 2, 0, { crop: 'frostberry', growth: 2, wet: 1 });
    setBed(state, 3, 0, { crop: 'pumpkin', growth: 4, wet: 0 });
    setBed(state, 4, 0, { crop: 'carrot', growth: 2, wet: 1 });
    setBed(state, 0, 1, { crop: 'frostberry', growth: 3, wet: 2, fed: true });
    setBed(state, 1, 1, { crop: 'tomato', growth: 3, wet: 1 });
    setBed(state, 2, 1, { crop: 'strawberry', growth: 1, wet: 2 });
    setBed(state, 0, 2, { crop: 'frostberry', growth: 1, wet: 1 });
    state.message = 'Winter, day 18: frostberries pay extra in the cold — two days left.';
  } else {
    return false;
  }
  return true;
}
