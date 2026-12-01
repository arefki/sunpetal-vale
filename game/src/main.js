// Sunpetal Vale — boot and the game loop. One job only: wire the world, the input,
// the renderer and the screens together, and stage ?shot= scenes for screenshots.
import { VIEW } from './config.js';
import { createWorld, resetWorld } from './world.js';
import { drawWorld } from './render.js';
import { drawBottomBar, drawCalendar, drawTopBar } from './hud.js';
import { buyAt, clickAt, keyDown } from './input.js';
import { playEffect, setMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) && seedParam > 0 ? seedParam : 20261201;
const shotName = params.get('shot');

const world = createWorld(seed);
let screen = 'title';
let cursor = { x: 640, y: 330 };
let lastTime = 0;

function draw() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawWorld(ctx, world, screen, cursor);
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawBottomBar(ctx, world);
}

function loop(timestamp) {
  const dt = Math.min(0.1, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;
  if (screen === 'play' && !world.paused) world.time += dt;
  draw();
  requestAnimationFrame(loop);
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  cursor = toCanvas(event);
});

canvas.addEventListener('pointerdown', (event) => {
  const at = toCanvas(event);
  cursor = at;
  if (screen === 'title') {
    screen = 'play';
    return;
  }
  if (screen === 'summary') {
    screen = 'play';
    return;
  }
  if (world.gameOver) return;
  if (world.paused) return;
  const sound = clickAt(world, at.x, at.y, () => {
    if (!world.gameOver) screen = 'summary';
  });
  if (sound) playEffect(sound);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (screen !== 'play' || world.gameOver || world.paused) return;
  const at = toCanvas(event);
  const sound = buyAt(world, at.x, at.y);
  if (sound) playEffect(sound);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    world.muted = !world.muted;
    setMuted(world.muted);
    return;
  }
  if (event.key === 'p' || event.key === 'P') {
    if (screen === 'play') world.paused = !world.paused;
    return;
  }
  if ((event.key === 'r' || event.key === 'R') && world.gameOver) {
    resetWorld(world);
    screen = 'title';
    return;
  }
  if (event.key === 'Escape') {
    screen = 'title';
    return;
  }
  if (screen === 'title' && (event.key === ' ' || event.key === 'Enter')) {
    screen = 'play';
    return;
  }
  if (screen === 'summary' && (event.key === ' ' || event.key === 'Enter')) {
    screen = 'play';
    return;
  }
  if (screen !== 'play' || world.paused) return;
  const sound = keyDown(world, event.key, () => {
    if (!world.gameOver) screen = 'summary';
  });
  if (sound) playEffect(sound);
  if (event.key === ' ') event.preventDefault();
});

// Screenshot mode: stage the named scene from the real rules, draw one frame,
// and tell the capturer the frame is ready. No loop is needed for a still.
if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  cursor = staged.cursor || cursor;
  draw();
  window.__shotReady = true;
} else {
  requestAnimationFrame(loop);
}
