// Sunpetal Garden — the rules: planting, watering, growth, pests, seasons
// and the little economy. One file, one job: what happens, never how it looks.

import {
  CROPS, CROP_ORDER, UPGRADES, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS,
  START_COINS, CAN_SMALL, CAN_BIG, PEST_CHANCE, SEASON_BONUS, GRID, SPRINKLER_BEDS,
} from './config.js';

export function emptyBed() {
  return { crop: null, growth: 0, wet: 0, pest: false, pestNights: 0, dead: false, fed: false };
}

export function newGame(seed = 7) {
  const seeds = {};
  const basket = {};
  for (const id of CROP_ORDER) { seeds[id] = 0; basket[id] = 0; }
  seeds.strawberry = 3;
  seeds.carrot = 2;
  seeds.sunflower = 1;
  seeds.tomato = 1;
  return {
    seed, day: 1, coins: START_COINS, earned: 0, harvested: 0, planted: 0,
    seeds, basket, water: CAN_SMALL, waterMax: CAN_SMALL,
    compost: 0, scarecrow: false, bigCan: false, sprinkler: false,
    beds: Array.from({ length: GRID.cols * GRID.rows }, () => emptyBed()),
    tool: 'water', toolCrop: 'strawberry',
    message: 'Welcome to Sunpetal Garden! Pick a seed, plant it, water it, harvest it.',
    messageT: 420,
    screen: 'title', nightT: 0, paused: false, muted: false,
    particles: [], results: null, shotMouse: null, rain: false,
  };
}

// Which season today is, and which day inside it (1..5).
export function seasonOf(state) {
  const seasonIdx = Math.min(SEASONS.length - 1, Math.floor((state.day - 1) / DAYS_PER_SEASON));
  return { seasonIdx, season: SEASONS[seasonIdx], dayInSeason: ((state.day - 1) % DAYS_PER_SEASON) + 1 };
}

// What a crop sells for today: its in-season crop pays 50% more.
export function sellValue(state, cropId) {
  const crop = CROPS[cropId];
  const { seasonIdx } = seasonOf(state);
  return crop.season === seasonIdx ? Math.round(crop.sell * SEASON_BONUS) : crop.sell;
}

// Growth stage 0..3: seed, sprout, growing, ripe.
export function stageOf(bed, crop) {
  if (!crop || bed.growth <= 0) return 0;
  if (bed.growth >= crop.days) return 3;
  if (bed.growth >= (crop.days * 2) / 3) return 2;
  return 1;
}

export function isRipe(bed, crop) {
  return !!crop && bed.growth >= crop.days;
}

export function setMessage(state, text) {
  state.message = text;
  state.messageT = 360;
}

export function plantAt(state, i, cropId) {
  const bed = state.beds[i];
  const crop = CROPS[cropId];
  if (!bed || bed.crop || bed.dead) return false;
  if (state.seeds[cropId] <= 0) { setMessage(state, `No ${crop.name} seeds left — buy more in the Shop.`); return false; }
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  bed.fed = false;
  state.planted += 1;
  setMessage(state, `${crop.name} planted. Water it so it grows tonight.`);
  return true;
}

export function waterAt(state, i) {
  const bed = state.beds[i];
  if (!bed || bed.dead) return false;
  if (state.water <= 0) { setMessage(state, 'The can is empty — click the well to refill it.'); return false; }
  if (bed.wet >= 2) { setMessage(state, 'That soil is soaked already.'); return false; }
  state.water -= 1;
  bed.wet = Math.min(2, bed.wet + 2);
  return true;
}

export function harvestAt(state, i) {
  const bed = state.beds[i];
  if (!bed) return false;
  if (bed.dead) { state.beds[i] = emptyBed(); setMessage(state, 'Cleared a dead plant.'); return true; }
  if (!bed.crop) return false;
  const crop = CROPS[bed.crop];
  if (!isRipe(bed, crop)) {
    const left = crop.days - bed.growth;
    setMessage(state, `${crop.name} needs ${left} more watered night${left === 1 ? '' : 's'}.`);
    return false;
  }
  const value = sellValue(state, bed.crop);
  state.coins += value;
  state.earned += value;
  state.harvested += 1;
  state.basket[bed.crop] += 1;
  state.beds[i] = emptyBed();
  state.beds[i].wet = bed.wet > 0 ? 1 : 0;
  setMessage(state, `Harvested ${crop.name} for ${value} coins${value > crop.sell ? ' — in-season bonus!' : '.'}`);
  return true;
}

export function squashPest(state, i) {
  const bed = state.beds[i];
  if (!bed || !bed.pest) return false;
  bed.pest = false;
  bed.pestNights = 0;
  setMessage(state, 'Squashed the aphid before it could do harm.');
  return true;
}

export function feedAt(state, i) {
  const bed = state.beds[i];
  if (!bed || !bed.crop || bed.dead) return false;
  if (bed.fed) { setMessage(state, 'That plant is fed already.'); return false; }
  if (state.compost <= 0) { setMessage(state, 'No compost — buy a bag in the Shop.'); return false; }
  state.compost -= 1;
  bed.fed = true;
  setMessage(state, 'Compost added: this plant grows an extra step every night.');
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.cost) { setMessage(state, `Not enough coins for a ${crop.name} seed (${crop.cost}).`); return false; }
  state.coins -= crop.cost;
  state.seeds[cropId] += 1;
  setMessage(state, `Bought a ${crop.name} seed for ${crop.cost} coins.`);
  return true;
}

export function buyUpgrade(state, id) {
  const up = UPGRADES[id];
  if (id === 'can' && state.bigCan) { setMessage(state, 'You already carry the copper can.'); return false; }
  if (id === 'scarecrow' && state.scarecrow) { setMessage(state, 'The scarecrow already stands guard.'); return false; }
  if (id === 'sprinkler' && state.sprinkler) { setMessage(state, 'The sprinkler is already installed.'); return false; }
  if (state.coins < up.cost) { setMessage(state, `Not enough coins for ${up.name} (${up.cost}).`); return false; }
  state.coins -= up.cost;
  if (id === 'can') { state.bigCan = true; state.waterMax = CAN_BIG; state.water = CAN_BIG; }
  if (id === 'feed') state.compost += 3;
  if (id === 'scarecrow') state.scarecrow = true;
  if (id === 'sprinkler') state.sprinkler = true;
  setMessage(state, `Bought ${up.name}.`);
  return true;
}

export function refillCan(state) {
  if (state.water >= state.waterMax) { setMessage(state, 'The can is full already.'); return false; }
  state.water = state.waterMax;
  setMessage(state, 'Can refilled at the well.');
  return true;
}

// One night passes: the sprinkler waters its beds, watered crops grow
// (compost and the season's crop grow an extra step), soil dries by one,
// pests arrive, the day advances. Water and soil carry between days: a bed
// watered twice stays moist for two nights, so a careful gardener waters ahead.
export function endDay(state, rng) {
  const { seasonIdx } = seasonOf(state);
  if (state.sprinkler) {
    for (const i of SPRINKLER_BEDS) {
      const bed = state.beds[i];
      if (bed && !bed.dead && bed.wet < 2) bed.wet = Math.min(2, bed.wet + 1);
    }
  }
  let grew = 0;
  let pests = 0;
  let died = 0;
  for (const bed of state.beds) {
    if (!bed.crop) {
      if (bed.wet > 0) bed.wet -= 1;
      continue;
    }
    const crop = CROPS[bed.crop];
    if (bed.dead) continue;
    if (bed.pest) {
      bed.pestNights += 1;
      if (bed.pestNights >= 2) { bed.dead = true; bed.pest = false; died += 1; }
      continue;
    }
    if (bed.wet > 0) {
      let gain = 1;
      if (bed.fed) gain += 1;
      if (crop.season === seasonIdx) gain += 1;
      bed.growth = Math.min(crop.days, bed.growth + gain);
      bed.wet -= 1;
      grew += 1;
    }
  }
  const chance = state.scarecrow ? PEST_CHANCE / 2 : PEST_CHANCE;
  for (const bed of state.beds) {
    if (bed.crop && !bed.dead && !bed.pest && rng() < chance) {
      bed.pest = true;
      bed.pestNights = 0;
      pests += 1;
    }
  }
  state.day += 1;
  const next = seasonOf(state);
  let summary = `Night ${state.day - 1} done: ${grew} crop${grew === 1 ? '' : 's'} grew.`;
  if (pests) summary += ` ${pests} pest${pests === 1 ? '' : 's'} appeared — click them to squash!`;
  if (died) summary += ` ${died} crop${died === 1 ? '' : 's'} died.`;
  if (next.seasonIdx !== seasonIdx) {
    summary += ` ${next.season.name} has arrived — ${CROPS[next.season.bonus].name} pays extra now!`;
  }
  setMessage(state, summary);
  if (state.day > TOTAL_DAYS) {
    state.screen = 'results';
    state.results = {
      earned: state.earned, harvested: state.harvested,
      planted: state.planted, grade: gradeFor(state.earned), coins: state.coins,
    };
  }
  return summary;
}

export function gradeFor(earned) {
  if (earned >= 600) return 'S';
  if (earned >= 400) return 'A';
  if (earned >= 250) return 'B';
  return 'C';
}
