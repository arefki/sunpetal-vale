// Sunpetal Vale — the screenshot scenes behind ?shot=cover|planting|watering|harvest.
// Each scene plays the real rules forward from a fresh world for a fixed number of
// days, steered by a simple autopilot (plant the season's crop first, water everything,
// harvest what ripens), so the frame is what a real game looks like and the same seed
// always gives the same frame. No Math.random: the world's own seeded RNG drives it.
import { CAN_CAPACITY, CROPS, PLOTS_PER_BED, plotRect } from './config.js';
import {
  createWorld, endDay, harvestAt, plantAt, seasonIndexOf, waterAt,
} from './world.js';

const BED_COUNT = 4;

/** One autopilot day: plant empty plots, water all thirsty plots, harvest ripe ones.
 * Planting is capped (default 3 plots a day) and rotates through the season's crops,
 * the way a real player paces it — so the beds hold mixed crops at mixed ages instead
 * of everything planted, ripening and emptying in lockstep. With { harvest: false }
 * ripe crops are left standing — the last day of a staged scene, so the frame shows
 * them instead of an emptied bed. */
function autopilotDay(world, opts = {}) {
  const doHarvest = opts.harvest !== false;
  const plantCap = opts.plantCap ?? 3;
  const season = seasonIndexOf(world.day);
  const order = [...CROPS].sort((a, b) => {
    const sa = a.season === season ? 0 : 1;
    const sb = b.season === season ? 0 : 1;
    return sa - sb || a.growDays - b.growDays;
  });
  let plantedToday = 0;
  for (let b = 0; b < BED_COUNT; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      const plot = world.beds[b].plots[p];
      if (plot.crop && plot.ripe) {
        if (doHarvest) harvestAt(world, b, p);
        continue;
      }
      if (!plot.crop && plantedToday < plantCap) {
        const inSeason = order.filter((c) => c.season === season && world.seeds[c.id] > 0);
        const offSeason = order.filter((c) => c.season !== season && world.seeds[c.id] > 0);
        const pool = inSeason.length > 0 ? inSeason : offSeason;
        if (pool.length > 0) {
          const crop = pool[plantedToday % pool.length];
          world.selectedCrop = crop.id;
          if (plantAt(world, b, p)) plantedToday += 1;
        }
      }
    }
  }
  for (let b = 0; b < BED_COUNT; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      const plot = world.beds[b].plots[p];
      if (plot.crop && !plot.ripe && plot.water < 2 && world.canWater > 0) waterAt(world, b, p);
    }
  }
}

function runDays(world, days, opts) {
  for (let d = 0; d < days; d += 1) {
    autopilotDay(world, opts);
    endDay(world);
    if (world.gameOver) break;
  }
}

/** Fill every bare plot before the frame: plant what seeds allow (buying more with
 * the coins the autopilot earned when a pouch is empty), then water everything the
 * can still pour. No harvesting — ripe crops stay standing for the camera. */
function fillBeds(world) {
  const season = seasonIndexOf(world.day);
  const order = [...CROPS].sort((a, b) => {
    const sa = a.season === season ? 0 : 1;
    const sb = b.season === season ? 0 : 1;
    return sa - sb || a.growDays - b.growDays;
  });
  for (let b = 0; b < BED_COUNT; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      const plot = world.beds[b].plots[p];
      if (plot.crop) continue;
      for (const crop of order) {
        if (world.seeds[crop.id] <= 0 && world.coins >= crop.seedCost) {
          world.coins -= crop.seedCost;
          world.seeds[crop.id] += 1;
        }
        if (world.seeds[crop.id] > 0) {
          world.selectedCrop = crop.id;
          plantAt(world, b, p);
          break;
        }
      }
    }
  }
  for (let b = 0; b < BED_COUNT; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      const plot = world.beds[b].plots[p];
      if (plot.crop && !plot.ripe && plot.water < 2 && world.canWater > 0) waterAt(world, b, p);
    }
  }
}

/** The last day of a staged scene: play it without harvesting, so ripe crops stand,
 * then grow the day and fill any bare plots. The can is refilled at the well, free,
 * so the frame shows a ready can rather than an empty one. */
function finalDay(world) {
  autopilotDay(world, { harvest: false });
  endDay(world);
  fillBeds(world);
  world.canWater = CAN_CAPACITY;
}

/**
 * Set `world` to the named scene and return the screen to draw and the cursor spot
 * (where the watering can rests in the frame). Any unknown name is the cover.
 */
export function stageShot(name, world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
  if (name === 'planting') {
    // Day 2, Spring: the first plantings going in, most plots still open, first pouch selected.
    runDays(world, 1, { plantCap: 6 });
    world.selectedCrop = CROPS[0].id;
    return { screen: 'play', cursor: { x: 420, y: 200 }, spray: null };
  }
  if (name === 'watering') {
    // Day 6, late Spring: beds half-grown, the can mid-pour over a thirsty plot.
    runDays(world, 4);
    finalDay(world);
    world.tool = 'can';
    const r = plotRect(1, 1);
    const at = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    world.spray = at;
    return { screen: 'play', cursor: at, spray: at };
  }
  if (name === 'harvest') {
    // Day 14, Summer: ripe crops standing, basket filling, coins up. The can rests
    // over the first ripe plot, ready for the next harvest.
    runDays(world, 12);
    finalDay(world);
    let at = { x: 900, y: 200 };
    outer: for (let b = 0; b < BED_COUNT; b += 1) {
      for (let p = 0; p < PLOTS_PER_BED; p += 1) {
        if (world.beds[b].plots[p].ripe) {
          const r = plotRect(b, p);
          at = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
          break outer;
        }
      }
    }
    return { screen: 'play', cursor: at, spray: null };
  }
  // Cover: Day 10, Summer — the garden at its fullest, beds at several stages at once.
  runDays(world, 8);
  finalDay(world);
  world.tool = 'can';
  return { screen: 'play', cursor: { x: 640, y: 330 }, spray: null };
}
