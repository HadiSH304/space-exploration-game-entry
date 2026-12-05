// STARFALL DRIFT — the ship.
// One file, one job: where the ship is, how much fuel it holds, and the
// thrust-and-drift flight that carries it between sites.

import { FUEL_START, FUEL_MAX, TRAVEL_MS } from './config.js';
import { routeMidpoint } from './starmap.js';

export function newShip(home) {
  return {
    site: home, // site the ship is docked at (null while flying)
    x: home.x, y: home.y, // drawn position on the map
    angle: -Math.PI / 2, // nose direction, radians
    fuel: FUEL_START,
    flying: null, // flight in progress, or null
    trail: [], // recent positions, drawn as an engine trail
  };
}

// Ease-out cubic: fast burn off the pad, long drift into the dock.
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Begin a jump. Fuel is paid up front; the flight animates over TRAVEL_MS.
export function startJump(ship, from, to, cost) {
  ship.fuel = Math.max(0, ship.fuel - cost);
  ship.site = null;
  ship.flying = { from, to, startedAt: performance.now(), duration: TRAVEL_MS };
  ship.trail = [];
}

// Advance the flight. Returns 'arrived' on the frame the ship docks.
export function updateShip(ship, now) {
  if (!ship.flying) return null;
  const f = ship.flying;
  const t = Math.min(1, (now - f.startedAt) / f.duration);
  const e = easeOutCubic(t);
  // Quadratic bezier through the route midpoint: the ship arcs, it never
  // slides in a straight line.
  const mid = routeMidpoint(f.from, f.to);
  const u = 1 - e;
  ship.x = u * u * f.from.x + 2 * u * e * mid.x + e * e * f.to.x;
  ship.y = u * u * f.from.y + 2 * u * e * mid.y + e * e * f.to.y;
  ship.angle = Math.atan2(
    2 * u * (mid.y - f.from.y) + 2 * e * (f.to.y - mid.y),
    2 * u * (mid.x - f.from.x) + 2 * e * (f.to.x - mid.x),
  );
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 26) ship.trail.shift();
  if (t >= 1) {
    ship.site = f.to;
    ship.x = f.to.x;
    ship.y = f.to.y;
    ship.flying = null;
    ship.trail = [];
    return 'arrived';
  }
  return null;
}

// Refuel at a station or gas giant. Returns how much fuel was taken on.
export function refuelShip(ship) {
  const gained = FUEL_MAX - ship.fuel;
  ship.fuel = FUEL_MAX;
  return gained;
}

// Add fuel from a find (ice cores, wreck tanks). Never over the tank cap.
export function addFuel(ship, amount) {
  const before = ship.fuel;
  ship.fuel = Math.min(FUEL_MAX, ship.fuel + amount);
  return ship.fuel - before;
}
