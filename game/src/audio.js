// STARFALL DRIFT — sound.
// One file, one job: every beep and sweep the game makes, synthesized live
// with WebAudio oscillators. No sound files, no network, nothing to load.

let ctx = null;
let muted = false;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

// One short tone: frequency, length in seconds, and a wave shape.
function tone(freq, seconds, type, gainValue, when = 0) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + seconds);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + seconds);
}

export function playThrust() {
  tone(180, 0.5, 'sawtooth', 0.05);
  tone(90, 0.6, 'triangle', 0.07);
}

export function playDock() {
  tone(520, 0.12, 'sine', 0.08);
  tone(780, 0.18, 'sine', 0.08, 0.1);
}

export function playScan() {
  tone(880, 0.35, 'sine', 0.06);
  tone(1320, 0.3, 'sine', 0.05, 0.15);
}

export function playDiscovery() {
  tone(523, 0.15, 'triangle', 0.09);
  tone(659, 0.15, 'triangle', 0.09, 0.12);
  tone(784, 0.3, 'triangle', 0.09, 0.24);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, i * 0.16));
}

export function playStranded() {
  tone(220, 0.5, 'sawtooth', 0.07);
  tone(165, 0.8, 'sawtooth', 0.07, 0.2);
}
