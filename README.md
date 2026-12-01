# Sunpetal Vale — a quiet gardening game

A complete, original gardening game for the make.fun best-gardening-game bounty.
Plant seeds, water them, harvest in season — four seasons, five crops, one year
(28 days) to make the garden bloom.

## How it plays

- **Plant**: pick a seed pouch (keys 1–5, or click it), then click an empty plot.
- **Water**: pick the watering can (key W, or click its card), then click a plot.
  The well refills the can for free. Watered soil stays damp into tomorrow.
- **Harvest**: click a ripe crop. Crops planted in their season grow faster and
  sell for 50% more — plant now, or wait for the season that rewards it.
- **End Day** (Space / Enter): crops grow, the morning brings +2 seeds of each
  kind and a little dew for the can. Soil fertility carries between days:
  watering feeds it, harvesting spends it.
- Five crops on different schedules: Sunpetal (2 days, Spring), Moonbean
  (3 days, Summer), Ember Tomato (4 days, Summer), Star Melon (5 days,
  Autumn), Frost Turnip (2 days, Winter).
- The year ends on Day 28 with the Harvest Festival and a final score.
  Press R to plant a new year. P pauses, M mutes.

## Run it

```
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in a desktop browser. No network request, no build
step: `game/` is plain static files. Screenshots are real renders of the game,
staged by `game/src/shots.js` through `?shot=cover|planting|watering|harvest`.

## Hand it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library (`vendor/makefun-game.ts`, the kit's copy, unchanged).

All art and sound are drawn and synthesized in code — no borrowed assets.
Deterministic: the same seed always grows the same garden (zero `Math.random`).
