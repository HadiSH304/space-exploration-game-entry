// STARFALL DRIFT — the sector model.
// One file, one job: distances, jump costs and which sites the ship can
// reach right now. No drawing here, no input here — just the map's rules.

import { SITES, FUEL_PER_PX, HOME_ID, CRADLE_ID } from './config.js';

export function siteById(id) {
  return SITES.find((s) => s.id === id);
}

export function homeSite() {
  return siteById(HOME_ID);
}

export function cradleSite() {
  return siteById(CRADLE_ID);
}

// Straight-line distance between two sites, in map pixels.
export function distanceBetween(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

// Fuel a jump costs. A discovered shortcut lane halves the cost to its site.
export function jumpCost(from, to, shortcuts) {
  let cost = Math.max(1, Math.ceil(distanceBetween(from, to) * FUEL_PER_PX));
  if (shortcuts && shortcuts.has(to.id)) cost = Math.max(1, Math.ceil(cost / 2));
  return cost;
}

// Every site the ship can afford to reach from where it is, with its cost.
export function reachableFrom(from, fuel, shortcuts) {
  return SITES.filter((s) => s.id !== from.id).map((s) => ({
    site: s,
    cost: jumpCost(from, s, shortcuts),
  })).filter((hop) => hop.cost <= fuel);
}

// Cheapest jump out of a site — used to decide whether the ship is stranded.
export function cheapestJumpOut(from, shortcuts) {
  let cheapest = Infinity;
  for (const s of SITES) {
    if (s.id === from.id) continue;
    cheapest = Math.min(cheapest, jumpCost(from, s, shortcuts));
  }
  return cheapest;
}

// A hop's midpoint, for drawing the route arc through space.
export function routeMidpoint(from, to) {
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 34 };
}
