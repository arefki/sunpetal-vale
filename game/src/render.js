// Sunpetal Vale — the garden renderer: beds, soil, crops at every stage, the watering
// can in hand, and the screens (title, day summary, harvest festival, pause).
// One job only: draw the garden. The bars and calendar live in hud.js.
import {
  BEDS, CROP_BY_ID, PALETTE, PLOTS_PER_BED, VIEW, plotRect,
} from './config.js';
import { seasonOf, stageOf } from './world.js';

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

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at plot centre (cx, cy), size `s`, growth stage 0..3. */
function drawCrop(ctx, crop, stage, cx, cy, s, time) {
  const sway = Math.sin(time * 1.4 + cx * 0.05) * 2;
  if (stage === 0) {
    // Seed: a little mound with the seed showing.
    ctx.fillStyle = '#5d3a1e';
    ellipse(ctx, cx, cy + s * 0.32, s * 0.34, s * 0.12);
    ctx.fillStyle = crop.color;
    ellipse(ctx, cx, cy + s * 0.26, s * 0.09, s * 0.07);
    return;
  }
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = Math.max(3, s * 0.06);
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.34);
  ctx.quadraticCurveTo(cx + sway, cy, cx + sway, cy - s * (stage === 1 ? 0.2 : 0.5));
  ctx.stroke();
  if (stage === 1) {
    leaf(ctx, cx, cy + s * 0.1, s * 0.42, -0.7, crop.leaf);
    leaf(ctx, cx, cy + s * 0.1, s * 0.42, -2.4, crop.leaf);
    return;
  }
  leaf(ctx, cx, cy + s * 0.05, s * 0.55, -0.6, crop.leaf);
  leaf(ctx, cx, cy + s * 0.05, s * 0.55, -2.5, crop.leaf);
  leaf(ctx, cx, cy - s * 0.15, s * 0.45, -1.2, crop.leaf);
  if (stage === 2) {
    // Bud: a closed flower head.
    ctx.fillStyle = crop.color;
    ellipse(ctx, cx + sway, cy - s * 0.5, s * 0.16, s * 0.16);
    return;
  }
  // Ripe: the crop's own fruit, drawn big and unmistakable.
  const fx = cx + sway;
  const fy = cy - s * 0.5;
  ctx.fillStyle = crop.color;
  if (crop.id === 'sunpetal') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      leaf(ctx, fx, fy, s * 0.34, a, '#f7c948');
    }
    ellipse(ctx, fx, fy, s * 0.2, s * 0.2);
    ctx.fillStyle = '#8a5a2e';
    ellipse(ctx, fx, fy, s * 0.1, s * 0.1);
  } else if (crop.id === 'moonbean') {
    ctx.fillStyle = '#e8f7ff';
    for (let i = -1; i <= 1; i += 1) {
      roundRect(ctx, fx + i * s * 0.16 - s * 0.07, fy - s * 0.3, s * 0.14, s * 0.5, s * 0.07);
      ctx.fill();
    }
  } else if (crop.id === 'ember') {
    for (const [dx, dy] of [[-0.16, -0.1], [0.16, -0.14], [0, 0.06]]) {
      ellipse(ctx, fx + dx * s, fy + dy * s, s * 0.17, s * 0.15);
    }
    ctx.fillStyle = '#7bc96f';
    ellipse(ctx, fx, fy - s * 0.28, s * 0.1, s * 0.06);
  } else if (crop.id === 'starmelon') {
    ellipse(ctx, fx, fy - s * 0.05, s * 0.3, s * 0.24);
    ctx.strokeStyle = '#4d9b47';
    ctx.lineWidth = Math.max(2, s * 0.03);
    ctx.beginPath();
    ctx.moveTo(fx - s * 0.28, fy - s * 0.12);
    ctx.quadraticCurveTo(fx, fy - s * 0.05, fx + s * 0.28, fy - s * 0.12);
    ctx.stroke();
    ctx.fillStyle = '#ff8fab';
    ellipse(ctx, fx - s * 0.1, fy - s * 0.18, s * 0.06, s * 0.06);
  } else {
    // Frost turnip: leafy top, purple bulb peeking from the soil.
    ellipse(ctx, fx, fy + s * 0.2, s * 0.26, s * 0.2);
    ctx.fillStyle = '#7a5c3e';
    ellipse(ctx, fx, fy + s * 0.32, s * 0.1, s * 0.05);
  }
}

/** Draw one bed: wooden frame, soil rows, fertility tint, its three plots. */
function drawBed(ctx, world, bedIndex) {
  const bed = BEDS[bedIndex];
  const b = world.beds[bedIndex];
  ctx.fillStyle = PALETTE.bedWood;
  roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.bedWoodDark;
  roundRect(ctx, bed.x + 6, bed.y + 6, bed.w - 12, bed.h - 12, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Bed ${bedIndex + 1}  ·  soil ${Math.round(b.fertility)}%`, bed.x + 14, bed.y + 17);
  for (let p = 0; p < PLOTS_PER_BED; p += 1) {
    const r = plotRect(bedIndex, p);
    const plot = b.plots[p];
    // Soil: wet plots are dark and damp, dry ones pale.
    ctx.fillStyle = plot.water > 0 ? PALETTE.soilWet : PALETTE.soilDry;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.soilRidge;
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      const y = r.y + (r.h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(r.x + 10, y);
      ctx.lineTo(r.x + r.w - 10, y);
      ctx.stroke();
    }
    if (plot.water > 0) {
      ctx.fillStyle = 'rgba(120, 180, 255, 0.35)';
      ellipse(ctx, r.x + r.w - 24, r.y + 18, 16, 7);
    }
    if (plot.crop) {
      const crop = CROP_BY_ID[plot.crop];
      const stage = stageOf(plot);
      drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + r.h / 2 + 8, 62, world.time);
      if (plot.ripe) {
        ctx.fillStyle = '#fff8e7';
        ctx.font = 'bold 15px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('RIPE!', r.x + r.w / 2, r.y + 22);
      }
    }
  }
}

/** The watering can, drawn in hand at (x, y), tilted when spraying. */
export function drawCan(ctx, x, y, spraying) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spraying ? -0.5 : -0.15);
  ctx.fillStyle = '#5b8c3e';
  roundRect(ctx, -26, -16, 52, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#466e2e';
  ctx.fillRect(-30, -8, 8, 16);
  ctx.strokeStyle = '#466e2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.lineTo(44, 8);
  ctx.stroke();
  ctx.fillStyle = '#7fb069';
  ellipse(ctx, 0, -16, 14, 6);
  ctx.restore();
  if (spraying) {
    ctx.fillStyle = 'rgba(120, 180, 255, 0.8)';
    for (let i = 0; i < 7; i += 1) {
      const dx = 34 + i * 7;
      const dy = 26 + (i % 3) * 12;
      ellipse(ctx, x + dx, y + dy, 3.5, 5);
    }
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.94)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTitle(ctx, world) {
  panel(ctx, 300, 130, 680, 360);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Sunpetal Vale', 640, 210);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('a quiet gardening game', 640, 250);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('Plant seeds. Water them. Harvest in season.', 640, 300);
  ctx.fillText('Four seasons, five crops, one year to make it bloom.', 640, 330);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = PALETTE.button;
  ctx.fillText('Click anywhere to start  ·  1-5 seeds · W can · Space ends the day', 640, 400);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Best score: ' + world.best, 640, 448);
}

function drawDaySummary(ctx, world) {
  const s = world.daySummary;
  if (!s) return;
  panel(ctx, 390, 220, 500, 200);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`Day ${s.day} done`, 640, 262);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`${s.grew} crops grew  ·  ${s.ripened} ripened  ·  ${s.stalled} thirsty`, 640, 302);
  ctx.fillText('Morning delivery: +2 seeds of each kind.', 640, 334);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Click anywhere to keep gardening', 640, 372);
}

function drawFestival(ctx, world) {
  panel(ctx, 280, 120, 720, 400);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('Harvest Festival!', 640, 190);
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`A full year in Sunpetal Vale — 28 days, four seasons.`, 640, 236);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = PALETTE.button;
  ctx.fillText(`Final score: ${world.best}`, 640, 296);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`${world.harvestedCount} harvests  ·  ${world.earned} coins earned`, 640, 336);
  ctx.fillText('Press R to plant a new year.', 640, 380);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Thanks for playing Sunpetal Vale.', 640, 430);
}

/** Draw the whole garden frame for the current screen. */
export function drawWorld(ctx, world, screen, cursor) {
  const season = seasonOf(world.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Rolling grass behind the beds.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 96, VIEW.width, 412);
  ctx.fillStyle = PALETTE.grassDark;
  for (let x = 0; x < VIEW.width; x += 64) {
    ellipse(ctx, x + 32, 508, 40, 10);
  }
  for (let b = 0; b < BEDS.length; b += 1) drawBed(ctx, world, b);
  // The watering can follows the hand (mouse, or the staged spot for a screenshot).
  if (screen === 'play' && !world.gameOver) {
    const spraying = world.spray !== null;
    const at = world.spray || cursor;
    if (at) drawCan(ctx, at.x, at.y - 30, spraying);
  }
  if (screen === 'title') drawTitle(ctx, world);
  else if (screen === 'summary') drawDaySummary(ctx, world);
  else if (world.gameOver) drawFestival(ctx, world);
  if (world.paused && screen === 'play') {
    ctx.fillStyle = 'rgba(74, 50, 32, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused — press P to resume', 640, 360);
  }
}
