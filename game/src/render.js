// Sunpetal Garden — the look: every pixel the player sees.
// One file, one job: draw the state, never change it.

import { CROPS, CROP_ORDER, UPGRADES, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GRID, UI, VIEW, SPRINKLER_BEDS } from './config.js';
import { seasonOf, stageOf, sellValue, isRipe } from './world.js';

const FONT = (px, bold) => `${bold ? '700 ' : ''}${px}px "Trebuchet MS", Verdana, sans-serif`;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,251,235,0.94)') {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, s, x, y, px, color, bold = false, align = 'left') {
  ctx.font = FONT(px, bold);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// --- plants, drawn per crop shape and growth stage (0 seed .. 3 ripe) ---
function drawPlant(ctx, cx, baseY, s, crop, stage, t) {
  const sway = Math.sin(t / 500 + cx) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    // two tiny seed dots in the soil
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath(); ctx.arc(-6, -3, 3, 0, 7); ctx.arc(6, -3, 3, 0, 7); ctx.fill();
    ctx.restore();
    return;
  }
  const h = stage === 1 ? 16 : stage === 2 ? 30 : 42;
  // stem
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -h / 2, 0, -h); ctx.stroke();
  // leaves
  ctx.fillStyle = crop.leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(dir * 10, -h * 0.45, 11, 6, dir * 0.5, 0, 7);
    ctx.fill();
  }
  if (stage === 2) {
    // bud: a small pale flower
    ctx.fillStyle = '#fff8d6';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 6, -h - 2 + Math.sin(a) * 6, 4, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(0, -h - 2, 4, 0, 7); ctx.fill();
  }
  if (stage === 3) {
    if (crop.shape === 'flower') {
      // big sunflower face
      ctx.fillStyle = '#ffd23f';
      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 15, -h - 4 + Math.sin(a) * 15, 6, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#7a4a12';
      ctx.beginPath(); ctx.arc(0, -h - 4, 11, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2408';
      for (let d = 0; d < 6; d++) { ctx.beginPath(); ctx.arc(-5 + d * 2, -h - 8 + (d % 2) * 6, 1.2, 0, 7); ctx.fill(); }
    } else if (crop.shape === 'root') {
      // carrot tops + orange shoulders poking out of the soil
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(-7, -4, 7, 5, -0.3, 0, 7); ctx.ellipse(7, -4, 7, 5, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#3fae5a';
      ctx.beginPath(); ctx.ellipse(0, -h - 6, 12, 7, 0, 0, 7); ctx.fill();
    } else if (crop.shape === 'gourd') {
      // fat pumpkin with ribs
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(0, -12, 20, 15, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c85f0e';
      ctx.lineWidth = 2;
      for (const dx of [-9, 0, 9]) { ctx.beginPath(); ctx.ellipse(dx, -12, 4, 13, 0, 0, 7); ctx.stroke(); }
      ctx.strokeStyle = '#2e8b3a';
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(2, -32, 8, -32); ctx.stroke();
    } else {
      // berry / vine: a cluster of round fruit
      const spots = [[-11, -h + 2], [0, -h - 6], [11, -h + 2], [-5, -h + 10], [6, -h + 9]];
      for (const [fx, fy] of spots) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.arc(fx, fy, 7, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(fx - 2, fy - 2, 2, 0, 7); ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawPest(ctx, x, y, t) {
  const wob = Math.sin(t / 120 + x) * 3;
  ctx.save();
  ctx.translate(x + wob, y);
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e23b3b';
  ctx.beginPath(); ctx.arc(-3, -2, 2, 0, 7); ctx.arc(3, -2, 2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 6, -4); ctx.lineTo(s * 12, -9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 7, 2); ctx.lineTo(s * 13, 5); ctx.stroke();
  }
  ctx.restore();
}

function drawScarecrow(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -58); ctx.moveTo(-20, -38); ctx.lineTo(20, -38); ctx.stroke();
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath(); ctx.moveTo(-16, -52); ctx.lineTo(16, -52); ctx.lineTo(10, -66); ctx.lineTo(-10, -66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2d8a0';
  ctx.beginPath(); ctx.arc(0, -46, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a7ec2';
  ctx.beginPath(); ctx.moveTo(-18, -38); ctx.lineTo(18, -38); ctx.lineTo(12, -12); ctx.lineTo(-12, -12); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f7fb8';
  rr(ctx, -16, -14, 32, 22, 6); ctx.fill();
  ctx.fillStyle = '#2f6390';
  ctx.fillRect(-16, -18, 32, 6);
  ctx.strokeStyle = '#2f6390';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(16, -8); ctx.lineTo(30, -20); ctx.stroke();
  ctx.fillStyle = '#7fb8e0';
  ctx.beginPath(); ctx.arc(31, -22, 4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2f6390';
  ctx.beginPath(); ctx.arc(-20, -2, 9, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
}

export function bedRect(i) {
  const col = i % GRID.cols;
  const row = Math.floor(i / GRID.cols);
  return {
    x: GRID.x + col * (GRID.size + GRID.gap),
    y: GRID.y + row * (GRID.size + GRID.gap),
    w: GRID.size, h: GRID.size,
  };
}

export function drawGame(ctx, state, t) {
  const { seasonIdx, season, dayInSeason } = seasonOf(state);
  const W = VIEW.w, H = VIEW.h;

  // sky + grass, tinted by season
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 88, W, H - 88);
  if (seasonIdx === 3) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173) % W, sy = 100 + ((i * 97) % 640);
      ctx.beginPath(); ctx.arc(sx, sy, 3 + (i % 3), 0, 7); ctx.fill();
    }
  }
  if (seasonIdx === 2) {
    ctx.fillStyle = '#d97b2f';
    for (let i = 0; i < 14; i++) {
      const lx = (i * 211 + 40) % W, ly = 120 + ((i * 131) % 560);
      ctx.beginPath(); ctx.ellipse(lx, ly, 7, 4, 0.6, 0, 7); ctx.fill();
    }
  }

  // ---- header: title, season calendar, coins, water ----
  ctx.fillStyle = 'rgba(30,50,25,0.85)';
  rr(ctx, 24, 12, W - 48, 68, 14);
  ctx.fill();
  text(ctx, '🌻 Sunpetal Garden', 44, 48, 28, '#fff6d8', true);
  // season calendar: 20 day dots, 4 season blocks
  const calX = 400;
  for (let s = 0; s < 4; s++) {
    const bx = calX + s * 132;
    ctx.fillStyle = SEASONS[s].color;
    rr(ctx, bx, 22, 126, 46, 8);
    ctx.fill();
    text(ctx, SEASONS[s].name, bx + 63, 40, 12, SEASONS[s].dark, true, 'center');
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNo = s * DAYS_PER_SEASON + d + 1;
      const dx = bx + 14 + d * 22;
      ctx.fillStyle = dayNo < state.day ? '#ffffff' : dayNo === state.day ? '#ff5a3c' : 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(dx, 56, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#333';
      ctx.font = FONT(8, true);
      ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), dx, 59);
    }
  }
  text(ctx, `Day ${state.day} / ${TOTAL_DAYS} · ${season.name} day ${dayInSeason}`, calX + 528, 34, 14, '#fff6d8', true);
  text(ctx, `🪙 ${state.coins} coins`, calX + 528, 58, 14, '#ffd23f', true);
  // water meter
  const wmX = 1120, wmY = 30;
  text(ctx, '💧', wmX - 26, 56, 20, '#fff', true);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, wmX, wmY, 110, 18, 9); ctx.fill();
  ctx.fillStyle = '#4db2ff';
  rr(ctx, wmX, wmY, Math.max(18, 110 * (state.water / state.waterMax)), 18, 9); ctx.fill();
  text(ctx, `${state.water}/${state.waterMax}`, wmX + 55, 62, 11, '#fff', true, 'center');

  // ---- garden beds ----
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    const r = bedRect(i);
    const moist = bed.wet > 0;
    ctx.fillStyle = bed.dead ? '#5a4632' : moist ? '#6b4423' : '#8a5a30';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,10,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (const fy of [r.y + 30, r.y + 58, r.y + 86]) {
      ctx.beginPath(); ctx.moveTo(r.x + 8, fy); ctx.lineTo(r.x + r.w - 8, fy); ctx.stroke();
    }
    if (bed.fed) {
      text(ctx, '✿', r.x + r.w - 18, r.y + 20, 16, '#ffd23f', true);
    }
    if (bed.crop) {
      const crop = CROPS[bed.crop];
      const stage = stageOf(bed, crop);
      drawPlant(ctx, r.x + r.w / 2, r.y + r.h - 14, 1, crop, stage, t);
      if (isRipe(bed, crop)) {
        ctx.fillStyle = 'rgba(255,210,63,0.9)';
        ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + r.h - 16, 13, 0, 7); ctx.fill();
        text(ctx, '✓', r.x + r.w - 16, r.y + r.h - 11, 15, '#5a3a00', true, 'center');
      }
    }
    if (bed.pest) drawPest(ctx, r.x + r.w / 2, r.y + 26, t);
    if (bed.dead) text(ctx, '✝ dead — click to clear', r.x + r.w / 2, r.y + r.h / 2, 11, '#e8c9a0', true, 'center');
    if (state.sprinkler && SPRINKLER_BEDS.includes(i)) {
      ctx.fillStyle = 'rgba(77,178,255,0.75)';
      ctx.beginPath(); ctx.arc(r.x + 14, r.y + 14, 5, 0, 7); ctx.fill();
    }
  }

  // scarecrow stands on the grass strip below the beds (not over the header)
  if (state.scarecrow) drawScarecrow(ctx, 760, 700);
  if (state.sprinkler) {
    ctx.fillStyle = '#888';
    ctx.fillRect(GRID.x + 3 * (GRID.size + GRID.gap) - 6, GRID.y + 2 * (GRID.size + GRID.gap) - 6, 12, 30);
    ctx.fillStyle = '#4db2ff';
    ctx.beginPath(); ctx.arc(GRID.x + 3 * (GRID.size + GRID.gap), GRID.y + 2 * (GRID.size + GRID.gap) - 8, 8, 0, 7); ctx.fill();
  }

  // ---- right panel ----
  const px = UI.panelX, pw = UI.panelW;
  // tools
  panel(ctx, px, UI.toolsY, pw, UI.toolsH);
  text(ctx, 'Tools  (keys 1–4)', px + 14, UI.toolsY + 24, 14, '#5a3a1a', true);
  const tools = [
    { id: 'water', label: '💧 Water', key: '1' },
    { id: 'seed', label: '🌱 Plant', key: '2' },
    { id: 'harvest', label: '🧺 Harvest', key: '3' },
    { id: 'feed', label: '✿ Compost', key: '4' },
  ];
  tools.forEach((tool, k) => {
    const bx = px + 12 + k * 104, by = UI.toolsY + 36, bw = 96, bh = 56;
    const active = state.tool === tool.id;
    rr(ctx, bx, by, bw, bh, 10);
    ctx.fillStyle = active ? '#3f7fb8' : '#efe6c8';
    ctx.fill();
    ctx.strokeStyle = active ? '#1f4d73' : 'rgba(90,60,20,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, tool.label, bx + bw / 2, by + 24, 14, active ? '#fff' : '#5a3a1a', true, 'center');
    text(ctx, `[${tool.key}]`, bx + bw / 2, by + 44, 11, active ? '#cfe6ff' : '#8a7a5a', false, 'center');
  });

  // seed inventory
  panel(ctx, px, UI.seedsY, pw, 234);
  text(ctx, 'Seed pouch  (click a seed, then a bed)', px + 14, UI.seedsY + 22, 14, '#5a3a1a', true);
  CROP_ORDER.forEach((id, k) => {
    const crop = CROPS[id];
    const ry = UI.seedsY + 30 + k * UI.seedRowH;
    const sel = state.tool === 'seed' && state.toolCrop === id;
    const inSeason = crop.season === seasonIdx;
    rr(ctx, px + 10, ry, pw - 20, 30, 8);
    ctx.fillStyle = sel ? '#ffe9a3' : '#f7f0d8';
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(px + 28, ry + 15, 7, 0, 7); ctx.fill();
    text(ctx, crop.name, px + 44, ry + 20, 13, '#333', sel);
    text(ctx, `${crop.days}d · ${crop.cost}c`, px + 168, ry + 20, 12, '#777');
    if (inSeason) text(ctx, '★ in season', px + 248, ry + 20, 12, '#c85f0e', true);
    text(ctx, `× ${state.seeds[id]}`, px + 336, ry + 20, 13, '#333', true);
    text(ctx, `buy ${crop.cost}c`, px + pw - 14, ry + 20, 11, '#2e7d32', true, 'right');
  });

  // harvest basket: one coloured chip per crop (the seed list above maps colour to name)
  panel(ctx, px, UI.basketY, pw, UI.basketH);
  text(ctx, '🧺 Harvest basket:', px + 14, UI.basketY + 24, 13, '#5a3a1a', true);
  const stocked = CROP_ORDER.filter((id) => state.basket[id] > 0);
  if (stocked.length === 0) {
    text(ctx, 'nothing yet — harvest a ripe crop!', px + 150, UI.basketY + 24, 13, '#333');
  } else {
    let chipX = px + 156;
    for (const id of stocked) {
      ctx.fillStyle = CROPS[id].fruit;
      ctx.beginPath(); ctx.arc(chipX, UI.basketY + 20, 7, 0, 7); ctx.fill();
      text(ctx, `×${state.basket[id]}`, chipX + 11, UI.basketY + 24, 13, '#333', true);
      chipX += 48;
    }
  }
  text(ctx, `Harvested: ${state.harvested} · Planted: ${state.planted} · Earned: ${state.earned}c`, px + 14, UI.basketY + 46, 12, '#777');

  // shop
  panel(ctx, px, UI.shopY, pw, 166);
  text(ctx, 'Shop', px + 14, UI.shopY + 22, 14, '#5a3a1a', true);
  Object.entries(UPGRADES).forEach(([id, up], k) => {
    const ry = UI.shopY + 30 + k * UI.shopRowH;
    const owned = (id === 'can' && state.bigCan) || (id === 'scarecrow' && state.scarecrow) || (id === 'sprinkler' && state.sprinkler);
    rr(ctx, px + 10, ry, pw - 20, 30, 8);
    ctx.fillStyle = owned ? '#d8e8c8' : '#f7f0d8';
    ctx.fill();
    text(ctx, up.name, px + 22, ry + 20, 13, '#333', true);
    text(ctx, up.desc, px + 160, ry + 20, 11, '#777');
    text(ctx, owned ? 'owned ✓' : `${up.cost}c`, px + pw - 16, ry + 20, 12, owned ? '#2e7d32' : '#b8860b', true, 'right');
  });

  // well + end day buttons
  rr(ctx, UI.well.x, UI.well.y, UI.well.w, UI.well.h, 12);
  ctx.fillStyle = '#4db2ff';
  ctx.fill();
  ctx.strokeStyle = '#1f4d73';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawCan(ctx, UI.well.x + 28, UI.well.y + 26, 0.8);
  text(ctx, 'Well: refill', UI.well.x + 50, UI.well.y + 31, 14, '#fff', true);
  rr(ctx, UI.endDay.x, UI.endDay.y, UI.endDay.w, UI.endDay.h, 12);
  ctx.fillStyle = '#2e6b34';
  ctx.fill();
  ctx.strokeStyle = '#123f18';
  ctx.stroke();
  text(ctx, '🌙 End day  [Space]', UI.endDay.x + UI.endDay.w / 2, UI.endDay.y + 31, 17, '#fff', true, 'center');

  // message bar
  ctx.fillStyle = 'rgba(30,50,25,0.9)';
  rr(ctx, 24, 744, W - 48, 44, 10);
  ctx.fill();
  text(ctx, state.message, 44, 772, 15, '#fff6d8');

  // particles
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / 40);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // cursor tool in hand
  const m = state.shotMouse;
  if (m) {
    if (state.tool === 'water') drawCan(ctx, m.x, m.y - 6, 1.1);
    else if (state.tool === 'seed') {
      const crop = CROPS[state.toolCrop];
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(m.x, m.y, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = FONT(11, true); ctx.textAlign = 'center';
      ctx.fillText(crop.name, m.x, m.y - 16);
    } else if (state.tool === 'harvest') {
      ctx.fillStyle = '#b8860b';
      ctx.beginPath(); ctx.arc(m.x, m.y, 12, 0, Math.PI); ctx.fill();
      ctx.fillRect(m.x - 12, m.y, 24, 3);
    } else {
      ctx.fillStyle = '#8a5a30';
      ctx.beginPath(); ctx.arc(m.x, m.y, 10, 0, 7); ctx.fill();
      text(ctx, '✿', m.x, m.y + 5, 14, '#ffd23f', true, 'center');
    }
  }

  if (state.screen === 'title') drawTitle(ctx, state, t);
  if (state.screen === 'results') drawResults(ctx, state);
  if (state.nightT > 0) {
    ctx.fillStyle = `rgba(10,10,40,${Math.min(0.55, state.nightT / 120)})`;
    ctx.fillRect(0, 0, W, H);
    text(ctx, '🌙 Night falls…', W / 2, H / 2, 34, '#fff', true, 'center');
  }
}

function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(20,40,20,0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, '🌻 Sunpetal Garden', VIEW.w / 2, 220, 56, '#fff6d8', true, 'center');
  text(ctx, 'Grow a garden through four seasons — 20 days, 6 crops, one harvest basket.', VIEW.w / 2, 272, 20, '#cfe6b8', false, 'center');
  const lines = [
    '🌱 Click a seed, then a bed to plant · 💧 Water beds so crops grow overnight',
    '🧺 Harvest ripe crops for coins · 🐞 Squash aphids before they kill a plant',
    '☀️ Each season rewards one crop: faster growth and +50% sale price',
    '🛒 Spend coins on a bigger can, compost, a scarecrow and a sprinkler',
    '',
    'Click or press Enter to start · 1–4 tools · Space ends the day · M mutes',
  ];
  lines.forEach((line, i) => text(ctx, line, VIEW.w / 2, 330 + i * 34, 18, '#fff', i === 5, 'center'));
  const pulse = 0.7 + Math.sin(t / 300) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  Click to start', VIEW.w / 2, 580, 26, '#ffd23f', true, 'center');
  ctx.globalAlpha = 1;
}

function drawResults(ctx, state) {
  const r = state.results;
  ctx.fillStyle = 'rgba(20,40,20,0.85)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text(ctx, '🍂 The season is over!', VIEW.w / 2, 200, 44, '#fff6d8', true, 'center');
  text(ctx, `Grade ${r.grade}`, VIEW.w / 2, 290, 64, '#ffd23f', true, 'center');
  const rows = [
    `Coins earned: ${r.earned}`,
    `Crops harvested: ${r.harvested}`,
    `Seeds planted: ${r.planted}`,
    `Coins in pocket: ${r.coins}`,
  ];
  rows.forEach((row, i) => text(ctx, row, VIEW.w / 2, 360 + i * 40, 22, '#fff', false, 'center'));
  text(ctx, 'Press R to play again', VIEW.w / 2, 560, 20, '#cfe6b8', false, 'center');
}
