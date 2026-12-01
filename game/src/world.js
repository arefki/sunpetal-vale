// Sunpetal Vale — the garden's rules: planting, watering, growth, harvest, days.
// One job only: what happens. Drawing lives in render.js, input in input.js.
import {
  BED_COUNT, CAN_CAPACITY, CROPS, CROP_BY_ID, DAYS_PER_SEASON, MORNING_SEEDS,
  MORNING_WATER, PLOTS_PER_BED, SEASONS, START_COINS, START_SEEDS, YEAR_DAYS,
} from './config.js';
import { makeRng } from './random.js';

export const TOOL_SEED = 'seed';
export const TOOL_CAN = 'can';

function emptyPlot() {
  return { crop: null, growth: 0, water: 0, ripe: false };
}

function emptyBed(rng) {
  // Soil fertility carries between days: it starts varied, watering feeds it,
  // harvesting spends it, and it shapes how fast crops grow.
  return { fertility: rng.int(45, 75), plots: [emptyPlot(), emptyPlot(), emptyPlot()] };
}

/** A fresh garden. `seed` drives every random choice, so the same seed replays the same garden. */
export function createWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    earned: 0,
    harvestedCount: 0,
    canWater: CAN_CAPACITY,
    selectedCrop: CROPS[0].id,
    tool: TOOL_SEED,
    beds: [],
    message: 'Pick a seed pouch, then click a plot to plant it.',
    messageUntil: 0,
    daySummary: null,
    gameOver: false,
    paused: false,
    muted: false,
    best: 0,
    spray: null, // {x, y} while the watering can is spraying, for the renderer
    time: 0,
  };
  for (let i = 0; i < BED_COUNT; i += 1) world.beds.push(emptyBed(rng));
  world.seeds = {};
  for (const crop of CROPS) world.seeds[crop.id] = START_SEEDS;
  world.harvested = {};
  for (const crop of CROPS) world.harvested[crop.id] = 0;
  return world;
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function seasonIndexOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
}

/** Growth stage 0..3 of a planted plot: seed, sprout, growing, ripe. */
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROP_BY_ID[plot.crop];
  if (plot.ripe) return 3;
  return Math.min(2, Math.floor((plot.growth / crop.growDays) * 3));
}

function say(world, text) {
  world.message = text;
  world.messageUntil = world.time + 4;
}

export function plantAt(world, bedIndex, plotIndex) {
  if (world.gameOver) return false;
  const bed = world.beds[bedIndex];
  const plot = bed.plots[plotIndex];
  if (plot.crop) return false;
  const crop = CROP_BY_ID[world.selectedCrop];
  if (world.seeds[crop.id] <= 0) {
    say(world, `No ${crop.name} seeds left — the morning delivery brings more.`);
    return false;
  }
  world.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.water = 0;
  plot.ripe = false;
  say(world, `Planted ${crop.name}. Water it so it can grow.`);
  return 'plant';
}

export function waterAt(world, bedIndex, plotIndex) {
  if (world.gameOver) return false;
  const bed = world.beds[bedIndex];
  const plot = bed.plots[plotIndex];
  if (!plot.crop) {
    say(world, 'Nothing planted here yet — plant a seed first.');
    return false;
  }
  if (plot.ripe) {
    say(world, 'Already ripe — click it to harvest instead.');
    return false;
  }
  if (world.canWater <= 0) {
    say(world, 'The can is empty — click the well to refill it.');
    return false;
  }
  if (plot.water >= 2) {
    say(world, 'This plot is soaked already — it will drink overnight.');
    return false;
  }
  world.canWater -= 1;
  plot.water += 1;
  bed.fertility = Math.min(100, bed.fertility + 2);
  say(world, 'Watered. Moisture and soil carry into tomorrow.');
  return 'water';
}

export function harvestAt(world, bedIndex, plotIndex) {
  if (world.gameOver) return false;
  const bed = world.beds[bedIndex];
  const plot = bed.plots[plotIndex];
  if (!plot.crop || !plot.ripe) return false;
  const crop = CROP_BY_ID[plot.crop];
  const inSeason = crop.season === seasonIndexOf(world.day);
  const price = inSeason ? Math.round(crop.sell * 1.5) : crop.sell;
  world.coins += price;
  world.earned += price;
  world.harvestedCount += 1;
  world.harvested[crop.id] += 1;
  bed.fertility = Math.max(0, bed.fertility - 6);
  const name = crop.name;
  world.beds[bedIndex].plots[plotIndex] = emptyPlot();
  say(world, inSeason
    ? `Harvested ${name} in season! +${price} coins.`
    : `Harvested ${name}. +${price} coins.`);
  return 'harvest';
}

/** Click a plot: plant, water or harvest, depending on the selected tool and the plot. */
export function usePlot(world, bedIndex, plotIndex) {
  const plot = world.beds[bedIndex].plots[plotIndex];
  if (plot.crop && plot.ripe) return harvestAt(world, bedIndex, plotIndex);
  if (world.tool === TOOL_CAN) return waterAt(world, bedIndex, plotIndex);
  if (plot.crop) return waterAt(world, bedIndex, plotIndex);
  return plantAt(world, bedIndex, plotIndex);
}

export function refillCan(world) {
  if (world.gameOver) return false;
  if (world.canWater >= CAN_CAPACITY) {
    say(world, 'The can is already full.');
    return false;
  }
  world.canWater = CAN_CAPACITY;
  say(world, 'Can refilled at the well. Ten good pours.');
  return 'water';
}

export function buySeed(world, cropId) {
  if (world.gameOver) return false;
  const crop = CROP_BY_ID[cropId];
  if (world.coins < crop.seedCost) {
    say(world, `Not enough coins for ${crop.name} seeds (needs ${crop.seedCost}).`);
    return false;
  }
  world.coins -= crop.seedCost;
  world.seeds[cropId] += 1;
  say(world, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
  return 'coin';
}

/** End the day: watered crops grow, dry ones stall, moisture carries, morning brings seeds and dew. */
export function endDay(world) {
  if (world.gameOver) return false;
  let grew = 0;
  let ripened = 0;
  let stalled = 0;
  for (const bed of world.beds) {
    for (const plot of bed.plots) {
      if (!plot.crop) continue;
      const crop = CROP_BY_ID[plot.crop];
      if (plot.water > 0) {
        const inSeason = crop.season === seasonIndexOf(world.day);
        const fertile = bed.fertility >= 50 ? 1.25 : 1;
        const rate = (inSeason ? 1.5 : 1) * fertile;
        plot.growth += rate;
        plot.water -= 1;
        grew += 1;
        if (!plot.ripe && plot.growth >= crop.growDays) {
          plot.ripe = true;
          ripened += 1;
        }
      } else {
        stalled += 1;
      }
    }
  }
  const summary = { grew, ripened, stalled, day: world.day };
  world.day += 1;
  for (const crop of CROPS) world.seeds[crop.id] += MORNING_SEEDS;
  world.canWater = Math.min(CAN_CAPACITY, world.canWater + MORNING_WATER);
  world.daySummary = summary;
  if (world.day > YEAR_DAYS) {
    world.gameOver = true;
    world.best = Math.max(world.best, scoreOf(world));
  } else {
    const season = seasonOf(world.day);
    say(world, `Day ${world.day} — ${season.name}. Morning delivery: +${MORNING_SEEDS} seeds each.`);
  }
  return 'day';
}

export function scoreOf(world) {
  return world.earned + world.harvestedCount * 10 + Math.min(world.day, YEAR_DAYS) * 2;
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  fresh.best = world.best;
  fresh.muted = world.muted;
  Object.assign(world, fresh);
}
