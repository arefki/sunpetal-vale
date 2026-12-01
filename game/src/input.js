// Sunpetal Vale — input: mouse and keyboard. One job only: turn presses and clicks
// into calls on the world. Hit-testing lives here; the rules live in world.js.
import {
  BASKET_RECT, BEDS, CAN_RECT, CROPS, END_DAY_RECT, PLOTS_PER_BED, WELL_RECT,
  plotRect, seedPouchRect,
} from './config.js';
import {
  TOOL_CAN, TOOL_SEED, buySeed, endDay, refillCan, usePlot,
} from './world.js';

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

/** Which plot, if any, the point (x, y) in canvas pixels falls on. */
export function plotAt(x, y) {
  for (let b = 0; b < BEDS.length; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      if (inside(plotRect(b, p), x, y)) return { bed: b, plot: p };
    }
  }
  return null;
}

/**
 * Handle a click at canvas pixels (x, y). Returns a sound name ('plant', 'water',
 * 'harvest', 'coin', 'day') or false. `onEndDay` runs the day-end overlay flow.
 */
export function clickAt(world, x, y, onEndDay) {
  if (world.gameOver) return false;
  // Seed pouches: left click selects, right click (button 2) buys one.
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inside(seedPouchRect(i), x, y)) {
      world.selectedCrop = CROPS[i].id;
      world.tool = TOOL_SEED;
      return false;
    }
  }
  if (inside(CAN_RECT, x, y)) {
    world.tool = world.tool === TOOL_CAN ? TOOL_SEED : TOOL_CAN;
    return false;
  }
  if (inside(WELL_RECT, x, y)) return refillCan(world);
  if (inside(END_DAY_RECT, x, y)) {
    const sound = endDay(world);
    if (onEndDay) onEndDay();
    return sound;
  }
  if (inside(BASKET_RECT, x, y)) return false;
  const hit = plotAt(x, y);
  if (hit) return usePlot(world, hit.bed, hit.plot);
  return false;
}

/** Right-click on a seed pouch buys one seed of that crop. */
export function buyAt(world, x, y) {
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inside(seedPouchRect(i), x, y)) return buySeed(world, CROPS[i].id);
  }
  return false;
}

/** Keyboard: 1-5 pick a seed, W toggles the can, Space/Enter ends the day. */
export function keyDown(world, key, onEndDay) {
  const lower = key.toLowerCase();
  if (lower >= '1' && lower <= '5') {
    const crop = CROPS[Number(lower) - 1];
    if (crop) {
      world.selectedCrop = crop.id;
      world.tool = TOOL_SEED;
    }
    return false;
  }
  if (lower === 'w') {
    world.tool = world.tool === TOOL_CAN ? TOOL_SEED : TOOL_CAN;
    return false;
  }
  if (key === ' ' || key === 'Enter') {
    if (world.gameOver) return false;
    const sound = endDay(world);
    if (onEndDay) onEndDay();
    return sound;
  }
  return false;
}
