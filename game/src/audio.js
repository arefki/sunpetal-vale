// Sunpetal Vale — sound: tiny WebAudio synth effects, no audio files.
// One job only: make the noises. Muted state lives on the world.
let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

/** A short sine blip that slides from `from` Hz to `to` Hz over `seconds`. */
function blip(from, to, seconds, gainValue, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + seconds);
  gain.gain.setValueAtTime(gainValue, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

/** Play a named effect: plant (soft thud), water (falling drops), harvest (chime), coin, day (low chime). */
export function playEffect(name) {
  if (muted) return;
  if (name === 'plant') blip(220, 130, 0.12, 0.12);
  else if (name === 'water') {
    blip(900, 300, 0.18, 0.08);
    blip(1200, 400, 0.15, 0.05, 0.07);
  } else if (name === 'harvest') {
    blip(660, 660, 0.1, 0.1);
    blip(880, 880, 0.14, 0.1, 0.09);
  } else if (name === 'coin') blip(1320, 1760, 0.09, 0.07);
  else if (name === 'day') {
    blip(392, 392, 0.16, 0.09);
    blip(523, 523, 0.2, 0.09, 0.14);
  }
}
