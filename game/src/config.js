// Sunpetal Garden — tuning: crops, seasons, shop and layout.
// One file, one job: every number the game runs on lives here.

export const VIEW = { w: 1280, h: 800 };

// Four seasons, five days each: a full season run is 20 days.
export const DAYS_PER_SEASON = 5;
export const TOTAL_DAYS = 20;

export const SEASONS = [
  { name: 'Spring', sky: '#bfe8a8', grass: '#7cc46a', dark: '#2e6b34', bonus: 'strawberry' },
  { name: 'Summer', sky: '#ffe9a3', grass: '#86c95a', dark: '#7a5c00', bonus: 'tomato' },
  { name: 'Autumn', sky: '#f6c98f', grass: '#a8a04e', dark: '#7a3c14', bonus: 'pumpkin' },
  { name: 'Winter', sky: '#d7e6f5', grass: '#cfe0d8', dark: '#2c4d6e', bonus: 'frostberry' },
];

// days: watered nights needed to ripen. cost: coins per seed packet.
// sell: coins per harvest. season: index of the season that rewards it
// (grows one extra step a night and sells for 50% more while it lasts).
export const CROPS = {
  strawberry: { name: 'Strawberry', days: 1, cost: 3,  sell: 9,  season: 0, fruit: '#e23b5a', leaf: '#3fae5a', shape: 'berry' },
  carrot:     { name: 'Carrot',     days: 2, cost: 6,  sell: 18, season: 0, fruit: '#f28c1d', leaf: '#3fae5a', shape: 'root' },
  sunflower:  { name: 'Sunflower',  days: 2, cost: 8,  sell: 22, season: 1, fruit: '#ffd23f', leaf: '#3fae5a', shape: 'flower' },
  tomato:     { name: 'Tomato',     days: 3, cost: 10, sell: 32, season: 1, fruit: '#d92626', leaf: '#2e8b3a', shape: 'vine' },
  pumpkin:    { name: 'Pumpkin',    days: 4, cost: 15, sell: 55, season: 2, fruit: '#ef7d1a', leaf: '#2e8b3a', shape: 'gourd' },
  frostberry: { name: 'Frostberry', days: 3, cost: 12, sell: 40, season: 3, fruit: '#5a7df2', leaf: '#2e8b3a', shape: 'berry' },
};
export const CROP_ORDER = ['strawberry', 'carrot', 'sunflower', 'tomato', 'pumpkin', 'frostberry'];

export const UPGRADES = {
  can:       { name: 'Copper Can',    desc: 'Water +10 (bigger can)',   cost: 25 },
  feed:      { name: 'Compost ×3',    desc: '3 bags · +1 growth/night', cost: 12 },
  scarecrow: { name: 'Scarecrow',     desc: 'Pests half as often',      cost: 30 },
  sprinkler: { name: 'Sprinkler',     desc: 'Waters 4 beds nightly',    cost: 45 },
};

export const START_COINS = 30;
export const CAN_SMALL = 10;
export const CAN_BIG = 20;
export const PEST_CHANCE = 0.09;
export const SEASON_BONUS = 1.5;
export const SPRINKLER_BEDS = [7, 8, 13, 14]; // the four middle beds it waters

// The garden grid: 6 beds across, 4 down.
export const GRID = { cols: 6, rows: 4, x: 40, y: 96, size: 118, gap: 12 };

// Fixed panel geometry, shared by the renderer and the click handling.
export const UI = {
  panelX: 828, panelW: 428,
  toolsY: 96, toolsH: 104,
  seedsY: 208, seedRowH: 34,
  basketY: 450, basketH: 56,
  shopY: 514, shopRowH: 34,
  endDay: { x: 1016, y: 690, w: 240, h: 48 },
  well: { x: 40, y: 690, w: 150, h: 48 },
};
