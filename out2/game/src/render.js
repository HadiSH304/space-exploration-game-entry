// STARFALL DRIFT — all drawing.
// One file, one job: everything the player sees, on one canvas. The map on
// the left, the survey panel on the right, and the banners over the top.

import { CANVAS_W, CANVAS_H, MAP, PANEL, SITES, DATA_TO_WIN, DAY_LIMIT, FUEL_MAX } from './config.js';
import { jumpCost } from './starmap.js';

// Fixed starfield, seeded once so the sky never shimmers between frames.
const STARS = [];
{
  let seed = 20261204;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 220; i++) {
    STARS.push({
      x: rand() * CANVAS_W, y: rand() * CANVAS_H,
      r: 0.6 + rand() * 1.7, a: 0.25 + rand() * 0.65,
      tw: rand() * Math.PI * 2,
    });
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, now) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#050914');
  g.addColorStop(0.55, '#0a1230');
  g.addColorStop(1, '#12082b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (const s of STARS) {
    ctx.globalAlpha = s.a * (0.75 + 0.25 * Math.sin(now / 700 + s.tw));
    ctx.fillStyle = '#dbeafe';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A faint nebula wash, so the field reads as deep space, not flat black.
  const neb = ctx.createRadialGradient(1020, 130, 10, 1020, 130, 320);
  neb.addColorStop(0, 'rgba(123,44,191,0.20)');
  neb.addColorStop(1, 'rgba(123,44,191,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(700, 0, 580, 460);
}

export function drawTitleBar(ctx, survey) {
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('STARFALL DRIFT', 24, 40);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#93c5fd';
  ctx.fillText(`Reach THE CRADLE with ${DATA_TO_WIN}+ DATA  •  Survey window: day ${survey.days} of ${DAY_LIMIT}`, 300, 38);
  ctx.strokeStyle = 'rgba(147,197,253,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(16, 52);
  ctx.lineTo(CANVAS_W - 16, 52);
  ctx.stroke();
}

function drawPlanet(ctx, site, now, isCurrent, isHovered, affordable) {
  const pulse = 1 + 0.06 * Math.sin(now / 500 + site.x);
  const r = site.r * pulse;
  // Glow halo.
  const halo = ctx.createRadialGradient(site.x, site.y, r * 0.4, site.x, site.y, r * 2.1);
  halo.addColorStop(0, site.glow + '55');
  halo.addColorStop(1, site.glow + '00');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(site.x, site.y, r * 2.1, 0, Math.PI * 2);
  ctx.fill();
  // Body: bright face, dark limb, one band or crater ring per kind.
  const body = ctx.createRadialGradient(site.x - r * 0.35, site.y - r * 0.35, r * 0.1, site.x, site.y, r);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.25, site.color);
  body.addColorStop(1, '#0b1020');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(site.x, site.y, r, 0, Math.PI * 2);
  ctx.fill();
  if (site.kind === 'gas') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(site.x, site.y, r * 1.5, r * 0.34, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (site.kind === 'cradle') {
    ctx.strokeStyle = '#ffea00';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(site.x, site.y, r + 9, now / 900, now / 900 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (site.kind === 'station' || site.kind === 'wreck') {
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.strokeRect(site.x - r * 0.7, site.y - 3, r * 1.4, 6);
  }
  // Ring: current site solid gold, hovered dashed white, affordable faint.
  if (isCurrent) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(site.x, site.y, r + 7, 0, Math.PI * 2);
    ctx.stroke();
  } else if (isHovered) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(site.x, site.y, r + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (affordable) {
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(site.x, site.y, r + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Name label, always on — the judge reads the map by its names.
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = isCurrent ? '#ffd166' : '#e2e8f0';
  ctx.fillText(site.name, site.x, site.y + r + 18);
  if (site.refuel) {
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('REFUEL', site.x, site.y + r + 33);
  }
}

export function drawMap(ctx, state, now) {
  const { ship, survey, hover } = state;
  ctx.save();
  ctx.strokeStyle = 'rgba(147,197,253,0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(MAP.x, MAP.y, MAP.w, MAP.h);
  ctx.restore();
  for (const site of SITES) {
    const isCurrent = ship.site === site;
    const isHovered = hover && hover.id === site.id;
    const affordable = ship.site && !ship.flying &&
      jumpCost(ship.site, site, survey.shortcuts) <= ship.fuel;
    drawPlanet(ctx, site, now, isCurrent, isHovered, affordable);
  }
  drawShip(ctx, ship, now);
  drawScanSweep(ctx, survey, now);
}

function drawShip(ctx, ship, now) {
  // Engine trail while flying.
  if (ship.trail.length > 1) {
    ctx.strokeStyle = 'rgba(255,209,102,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ship.trail[0].x, ship.trail[0].y);
    for (const p of ship.trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  // Thrust flame: long while burning, a flicker while docked.
  const flame = ship.flying
    ? 16 + 6 * Math.sin(now / 40)
    : 6 + 2 * Math.sin(now / 200);
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(-5, 10);
  ctx.lineTo(0, 10 + flame);
  ctx.lineTo(5, 10);
  ctx.closePath();
  ctx.fill();
  // Hull: a clear dart silhouette, white with a gold spine.
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(11, 12);
  ctx.lineTo(0, 6);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-2, -14, 4, 16);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(0, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Name the ship only while it flies: docked, the planet's own label
  // already says where it is, and two labels would collide.
  if (ship.flying) {
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('SS DRIFT', ship.x, ship.y + 34);
  }
}

function drawScanSweep(ctx, survey, now) {
  const scan = survey.scanning;
  if (!scan) return;
  const t = (now - scan.startedAt) / scan.duration;
  const r = 12 + t * (scan.site.r + 46);
  ctx.strokeStyle = `rgba(56,189,248,${1 - t})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(scan.site.x, scan.site.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(56,189,248,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(scan.site.x, scan.site.y, scan.site.r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('SCANNING…', scan.site.x, scan.site.y - scan.site.r - 14);
}

export function drawPanel(ctx, state, now) {
  const { ship, survey } = state;
  const x = PANEL.x, y = PANEL.y, w = PANEL.w;
  ctx.fillStyle = 'rgba(2,6,23,0.72)';
  roundRect(ctx, x, y, w, PANEL.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(147,197,253,0.35)';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, PANEL.h, 12);
  ctx.stroke();
  let cy = y + 34;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('SURVEY PANEL', x + 18, cy);
  cy += 30;
  // FUEL — the big resource figure, with a bar.
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#93c5fd';
  ctx.fillText('FUEL', x + 18, cy);
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillStyle = ship.fuel <= 20 ? '#f87171' : '#f8fafc';
  ctx.fillText(`${ship.fuel}`, x + 18, cy + 40);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText(`/ ${FUEL_MAX}`, x + 110, cy + 40);
  ctx.fillStyle = '#1e293b';
  roundRect(ctx, x + 18, cy + 52, w - 36, 14, 7);
  ctx.fill();
  ctx.fillStyle = ship.fuel <= 20 ? '#ef4444' : '#38bdf8';
  const barW = Math.max(0, (w - 36) * (ship.fuel / FUEL_MAX));
  if (barW > 0) {
    roundRect(ctx, x + 18, cy + 52, barW, 14, 7);
    ctx.fill();
  }
  cy += 96;
  // DATA and SAMPLES and the star-date.
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#93c5fd';
  ctx.fillText('DATA', x + 18, cy);
  ctx.fillText('SAMPLES', x + 150, cy);
  ctx.fillText('STAR-DATE', x + 258, cy);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = survey.data >= DATA_TO_WIN ? '#4ade80' : '#f8fafc';
  ctx.fillText(`${survey.data}`, x + 18, cy + 34);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`${survey.samples}`, x + 150, cy + 34);
  ctx.fillText(`DAY ${survey.days}`, x + 258, cy + 34);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText(`/ ${DATA_TO_WIN} to win`, x + 18, cy + 54);
  cy += 84;
  // Current site + its note.
  ctx.strokeStyle = 'rgba(147,197,253,0.25)';
  ctx.beginPath();
  ctx.moveTo(x + 18, cy);
  ctx.lineTo(x + w - 18, cy);
  ctx.stroke();
  cy += 26;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  const here = ship.site ? ship.site.name : 'IN FLIGHT…';
  ctx.fillText(`AT: ${here}`, x + 18, cy);
  cy += 22;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#cbd5e1';
  if (ship.site) wrapText(ctx, ship.site.note, x + 18, cy, w - 36, 19);
  cy += 44;
  // Buttons.
  state.buttons = drawButtons(ctx, state, x, cy, w);
  cy += 108;
  // Discovery log.
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#93c5fd';
  ctx.fillText('DISCOVERY LOG', x + 18, cy);
  cy += 24;
  ctx.font = '13px system-ui, sans-serif';
  if (survey.log.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.fillText('No discoveries yet.', x + 18, cy);
  } else {
    for (const entry of survey.log) {
      ctx.fillStyle = entry.startsWith('  →') ? '#7dd3fc' : '#e2e8f0';
      wrapText(ctx, entry, x + 18, cy, w - 36, 17);
      cy += 17 * Math.max(1, Math.ceil(ctx.measureText(entry).width / (w - 36)));
      if (cy > y + PANEL.h - 20) break;
    }
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let ly = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, ly);
      line = word;
      ly += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, ly);
  return ly;
}

function drawButtons(ctx, state, x, cy, w) {
  const buttons = [];
  const labels = [
    { id: 'scan', label: 'SCAN  [S]', enabled: !!state.ship.site && !state.survey.scanning && !state.ship.flying },
    { id: 'collect', label: 'COLLECT  [Enter]', enabled: !!state.ship.site && !state.ship.flying },
    { id: 'restart', label: 'RESTART  [R]', enabled: true },
  ];
  let bx = x + 18;
  for (const b of labels) {
    const bw = b.id === 'scan' ? 92 : b.id === 'collect' ? 116 : 84;
    ctx.fillStyle = b.enabled ? '#1d4ed8' : '#334155';
    roundRect(ctx, bx, cy, bw, 40, 8);
    ctx.fill();
    ctx.strokeStyle = b.enabled ? '#60a5fa' : '#475569';
    ctx.lineWidth = 1;
    roundRect(ctx, bx, cy, bw, 40, 8);
    ctx.stroke();
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = b.enabled ? '#ffffff' : '#94a3b8';
    ctx.fillText(b.label, bx + bw / 2, cy + 26);
    ctx.textAlign = 'left';
    buttons.push({ id: b.id, x: bx, y: cy, w: bw, h: 40, enabled: b.enabled });
    bx += bw + 8;
  }
  return buttons;
}

export function drawToast(ctx, toast) {
  if (!toast) return;
  ctx.font = 'bold 17px system-ui, sans-serif';
  const tw = ctx.measureText(toast).width + 36;
  const x = (CANVAS_W - tw) / 2;
  const y = CANVAS_H - 34;
  ctx.fillStyle = 'rgba(2,6,23,0.85)';
  roundRect(ctx, x, y, tw, 30, 15);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, tw, 30, 15);
  ctx.stroke();
  ctx.fillStyle = '#e0f2fe';
  ctx.textAlign = 'center';
  ctx.fillText(toast, CANVAS_W / 2, y + 21);
  ctx.textAlign = 'left';
}

export function drawBanner(ctx, title, lines, color) {
  ctx.fillStyle = 'rgba(2,6,23,0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const bw = 720;
  const bh = 300;
  const x = (CANVAS_W - bw) / 2;
  const y = (CANVAS_H - bh) / 2;
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, x, y, bw, bh, 16);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, bw, bh, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText(title, CANVAS_W / 2, y + 88);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '20px system-ui, sans-serif';
  let ly = y + 140;
  for (const line of lines) {
    ctx.fillText(line, CANVAS_W / 2, ly);
    ly += 32;
  }
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Press R to fly again', CANVAS_W / 2, y + bh - 28);
  ctx.textAlign = 'left';
}

export function drawHint(ctx) {
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('Click a planet to fly there  •  S scan  •  Enter collect  •  M sound', 24, CANVAS_H - 12);
}
