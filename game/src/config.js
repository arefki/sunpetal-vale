// Sunpetal Vale — configuration: the garden's constants, crops, seasons and palette.
// One job only: what the numbers are. The rules live in world.js, the drawing in render.js.
export const VIEW = { width: 1280, height: 720 };

export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', short: 'SPR', color: '#8fc97e', sky: '#fdf3d8' },
  { name: 'Summer', short: 'SUM', color: '#f2c14e', sky: '#fdeec2' },
  { name: 'Autumn', short: 'AUT', color: '#e08a4c', sky: '#f9e3c8' },
  { name: 'Winter', short: 'WIN', color: '#a8c8e8', sky: '#eef3f8' },
];

// Five crops. growDays is the days of watered growth to ripen. A crop planted in its
// season grows faster and sells for more: the plant-now vs season-reward choice.
export const CROPS = [
  { id: 'sunpetal', name: 'Sunpetal', key: '1', growDays: 2, season: 0, seedCost: 2, sell: 6, color: '#f2b705', leaf: '#4d9b47' },
  { id: 'moonbean', name: 'Moonbean', key: '2', growDays: 3, season: 1, seedCost: 3, sell: 10, color: '#cfeef7', leaf: '#3e7d6b' },
  { id: 'ember', name: 'Ember Tomato', key: '3', growDays: 4, season: 1, seedCost: 5, sell: 16, color: '#e4572e', leaf: '#2e7d32' },
  { id: 'starmelon', name: 'Star Melon', key: '4', growDays: 5, season: 2, seedCost: 8, sell: 26, color: '#7bc96f', leaf: '#1f7a4d' },
  { id: 'turnip', name: 'Frost Turnip', key: '5', growDays: 2, season: 3, seedCost: 3, sell: 8, color: '#b388eb', leaf: '#6a4fa3' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const PLOTS_PER_BED = 3;
export const BED_COUNT = 4;
export const CAN_CAPACITY = 12;
export const START_COINS = 20;
export const START_SEEDS = 6;
export const MORNING_SEEDS = 3;
export const MORNING_WATER = 6;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASONS.length; // 28

export const PALETTE = {
  bg: '#f6ead3',
  grass: '#8fbf67',
  grassDark: '#79a854',
  bedWood: '#a9743f',
  bedWoodDark: '#8a5a2e',
  soilDry: '#9c6b43',
  soilWet: '#6f4527',
  soilRidge: '#b3814f',
  panel: '#fff8e7',
  panelEdge: '#d9c08a',
  ink: '#4a3220',
  inkSoft: '#7a5c3e',
  gold: '#f2b705',
  button: '#5b8c3e',
  buttonDark: '#466e2e',
  buttonText: '#fffbe8',
  danger: '#c0392b',
};

// Bed rectangles: two rows of two big beds, the garden's hero.
export const BEDS = [
  { x: 24, y: 104, w: 600, h: 190 },
  { x: 656, y: 104, w: 600, h: 190 },
  { x: 24, y: 306, w: 600, h: 190 },
  { x: 656, y: 306, w: 600, h: 190 },
];

// Plot rectangles inside each bed, three across.
export function plotRect(bedIndex, plotIndex) {
  const bed = BEDS[bedIndex];
  const w = 184;
  const h = 148;
  const x = bed.x + 12 + plotIndex * (w + 12);
  const y = bed.y + 30;
  return { x, y, w, h };
}

// Bottom-bar rectangles (seed pouches, basket, can, well, End Day button).
export const BAR = { y: 516, h: 196 };
export function seedPouchRect(i) {
  return { x: 24 + i * 118, y: 560, w: 106, h: 116 };
}
export const BASKET_RECT = { x: 624, y: 560, w: 150, h: 116 };
export const CAN_RECT = { x: 786, y: 560, w: 150, h: 116 };
export const WELL_RECT = { x: 948, y: 560, w: 120, h: 116 };
export const END_DAY_RECT = { x: 1080, y: 576, w: 176, h: 100 };
