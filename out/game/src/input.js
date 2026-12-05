// STARFALL DRIFT — mouse and keyboard.
// One file, one job: turn clicks and keys into game actions. It never
// changes the game itself; it calls the handlers main.js hands it.

import { SITES } from './config.js';

export function attachInput(canvas, handlers) {
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    handlers.onClick(x, y);
  });

  canvas.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    handlers.onHover(x, y);
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key === 's') handlers.onScan();
    else if (key === 'enter') handlers.onCollect();
    else if (key === 'r') handlers.onRestart();
    else if (key === 'm') handlers.onMute();
  });
}

// Which site, if any, sits under a click point (generous radius for fingers).
export function siteAtPoint(x, y) {
  let best = null;
  let bestD = Infinity;
  for (const site of SITES) {
    const d = Math.hypot(site.x - x, site.y - y);
    if (d < site.r + 14 && d < bestD) {
      best = site;
      bestD = d;
    }
  }
  return best;
}

// Which panel button, if any, sits under a click point.
export function buttonAtPoint(buttons, x, y) {
  if (!buttons) return null;
  for (const b of buttons) {
    if (b.enabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}
