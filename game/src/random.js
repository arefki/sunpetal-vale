// Sunpetal Vale — deterministic randomness. Every bit of chance in the game comes
// from here, seeded per run, so the same seed always grows the same garden.
// Zero Math.random anywhere in the game code.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A small RNG bundle: float in [0,1), int in [min,max], pick from a list. */
export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    range(min, max) {
      return min + next() * (max - min);
    },
  };
}
