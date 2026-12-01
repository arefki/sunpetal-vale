// Sunpetal Vale — the interface bars: the top bar, the season calendar, the seed
// pouches, the harvest basket, the watering can, the well and the End Day button.
// One job only: draw the interface. The garden itself lives in render.js.
import {
  BAR, BASKET_RECT, CAN_RECT, CAN_CAPACITY, CROPS, CROP_BY_ID, DAYS_PER_SEASON,
  END_DAY_RECT, PALETTE, SEASONS, VIEW, WELL_RECT, seedPouchRect,
} from './config.js';
import { TOOL_CAN, TOOL_SEED, seasonOf, scoreOf } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Top bar: title, coins, day and season, score. */
export function drawTopBar(ctx, world) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, VIEW.width, 58);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 58, VIEW.width, 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Sunpetal Vale', 20, 30);
  const season = seasonOf(world.day);
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`Day ${Math.min(world.day, 28)} / 28  ·  ${season.name}`, 640, 28);
  ctx.textAlign = 'right';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#b8860b';
  ctx.fillText(`${world.coins} coins`, 1060, 28);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`score ${scoreOf(world)}`, 1256, 28);
}

/** The season calendar: 28 day cells in four season bands, today ringed. */
export function drawCalendar(ctx, world) {
  const y = 62;
  const h = 30;
  const w = (VIEW.width - 40) / 28;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let d = 1; d <= 28; d += 1) {
    const season = SEASONS[Math.floor((d - 1) / DAYS_PER_SEASON)];
    const x = 20 + (d - 1) * w;
    ctx.fillStyle = season.color;
    roundRect(ctx, x + 1, y, w - 2, h, 5);
    ctx.fill();
    if (d === world.day && !world.gameOver) {
      ctx.strokeStyle = '#4a3220';
      ctx.lineWidth = 3;
      roundRect(ctx, x + 1, y, w - 2, h, 5);
      ctx.stroke();
    }
    if (d % DAYS_PER_SEASON === 1) {
      ctx.fillStyle = '#4a3220';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(season.short, x + w / 2, y + 8);
    }
    ctx.fillStyle = 'rgba(74, 50, 32, 0.85)';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(String(d), x + w / 2, y + 20);
  }
}

/** One seed pouch: the crop's colour, its name, seeds held and its key. */
function drawSeedPouch(ctx, world, i) {
  const crop = CROPS[i];
  const r = seedPouchRect(i);
  const selected = world.selectedCrop === crop.id && world.tool === TOOL_SEED;
  ctx.fillStyle = selected ? '#fff3c4' : PALETTE.panel;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
  ctx.lineWidth = selected ? 4 : 2;
  ctx.stroke();
  ctx.fillStyle = crop.color;
  ellipse(ctx, r.x + r.w / 2, r.y + 28, 22, 18);
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const name = crop.name.length > 11 ? crop.name.split(' ')[1] || crop.name : crop.name;
  ctx.fillText(name, r.x + r.w / 2, r.y + 56);
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`${world.seeds[crop.id]} seeds`, r.x + r.w / 2, r.y + 76);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '13px Georgia, serif';
  if (crop.season === Math.floor((world.day - 1) / DAYS_PER_SEASON)) {
    ctx.fillStyle = '#2e7d32';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('IN SEASON', r.x + r.w / 2, r.y + 94);
  } else {
    ctx.fillText(`key ${crop.key} · ${crop.growDays}d · ${crop.seedCost}c`, r.x + r.w / 2, r.y + 94);
  }
}

/** The harvest basket: what has been picked, by crop. */
function drawBasket(ctx, world) {
  const r = BASKET_RECT;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Harvest', r.x + r.w / 2, r.y + 18);
  ctx.font = '15px Georgia, serif';
  let y = r.y + 44;
  for (const crop of CROPS) {
    const n = world.harvested[crop.id];
    if (n > 0) {
      ctx.fillStyle = crop.color;
      ellipse(ctx, r.x + 24, y, 8, 7);
      ctx.fillStyle = '#4a3220';
      ctx.textAlign = 'left';
      ctx.fillText(`${crop.name}: ${n}`, r.x + 38, y);
      y += 18;
    }
  }
  if (world.harvestedCount === 0) {
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('nothing picked yet', r.x + r.w / 2, r.y + 60);
  }
}

/** The watering can card: water level and the W key. */
function drawCanCard(ctx, world) {
  const r = CAN_RECT;
  const selected = world.tool === TOOL_CAN;
  ctx.fillStyle = selected ? '#e3f0d4' : PALETTE.panel;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = selected ? '#5b8c3e' : PALETTE.panelEdge;
  ctx.lineWidth = selected ? 4 : 2;
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Watering can', r.x + r.w / 2, r.y + 18);
  // Water gauge.
  ctx.fillStyle = '#d9e8f5';
  roundRect(ctx, r.x + 20, r.y + 44, r.w - 40, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#5b9bd5';
  const fillW = ((r.w - 40) * world.canWater) / CAN_CAPACITY;
  if (fillW > 0) {
    roundRect(ctx, r.x + 20, r.y + 44, fillW, 26, 8);
    ctx.fill();
  }
  ctx.fillStyle = '#4a3220';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`${world.canWater} / ${CAN_CAPACITY} pours`, r.x + r.w / 2, r.y + 76);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '13px Georgia, serif';
  ctx.fillText('key W · click a plot', r.x + r.w / 2, r.y + 100);
}

/** The well: click to refill the can. */
function drawWell(ctx) {
  const r = WELL_RECT;
  ctx.fillStyle = '#cfe3f5';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Well', r.x + r.w / 2, r.y + 22);
  ctx.font = '14px Georgia, serif';
  ctx.fillText('click to', r.x + r.w / 2, r.y + 58);
  ctx.fillText('refill can', r.x + r.w / 2, r.y + 76);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('free, always', r.x + r.w / 2, r.y + 94);
}

/** The End Day button. */
function drawEndDay(ctx, world) {
  const r = END_DAY_RECT;
  ctx.fillStyle = world.gameOver ? '#9c8a76' : PALETTE.button;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.buttonText;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('End Day', r.x + r.w / 2, r.y + 38);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Space / Enter', r.x + r.w / 2, r.y + 70);
}

/** The whole bottom bar: pouches, basket, can, well, End Day, and the hint line. */
export function drawBottomBar(ctx, world) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, BAR.y, VIEW.width, BAR.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, BAR.y, VIEW.width, 2);
  for (let i = 0; i < CROPS.length; i += 1) drawSeedPouch(ctx, world, i);
  drawBasket(ctx, world);
  drawCanCard(ctx, world);
  drawWell(ctx);
  drawEndDay(ctx, world);
  // Hint / message line.
  const showMessage = world.message && world.time < world.messageUntil;
  ctx.fillStyle = showMessage ? '#4a3220' : PALETTE.inkSoft;
  ctx.font = showMessage ? 'italic 17px Georgia, serif' : '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const hint = showMessage
    ? world.message
    : 'Click a seed pouch, then a plot to plant · click the can (W) to water · ripe crops: click to harvest · right-click a pouch to buy a seed';
  ctx.fillText(hint, 24, BAR.y + 184);
  // Selected-tool label, bottom right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 15px Georgia, serif';
  const tool = world.tool === TOOL_CAN
    ? 'Holding: watering can'
    : `Holding: ${CROP_BY_ID[world.selectedCrop].name} seeds`;
  ctx.fillText(tool, VIEW.width - 24, BAR.y + 184);
}
