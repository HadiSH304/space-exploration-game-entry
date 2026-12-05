// STARFALL DRIFT — boot, loop and rules.
// One file, one job: own the game state, run the frame loop, and decide
// when the survey is won, stranded, or out of time.

import { CANVAS_W, CANVAS_H, DATA_TO_WIN, DAY_LIMIT, CRADLE_ID } from './config.js';
import { siteById, homeSite, jumpCost, cheapestJumpOut } from './starmap.js';
import { newShip, startJump, updateShip, refuelShip, addFuel } from './ship.js';
import {
  newSurvey, startScan, updateScan, applyScanResult, collectSite, addLog, latestLog,
} from './scan.js';
import {
  drawBackground, drawTitleBar, drawMap, drawPanel, drawToast, drawBanner, drawHint,
} from './render.js';
import { attachInput, siteAtPoint, buttonAtPoint } from './input.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function freshState() {
  const home = homeSite();
  return {
    ship: newShip(home),
    survey: newSurvey(),
    phase: 'playing', // playing | won | stranded
    endLines: [],
    hover: null,
    toast: '',
    toastUntil: 0,
    buttons: [],
    selected: null,
  };
}

let state = freshState();

function showToast(text, ms = 2600) {
  state.toast = text;
  state.toastUntil = performance.now() + ms;
}

function endGame(phase, lines, sound) {
  state.phase = phase;
  state.endLines = lines;
  sound();
}

// --- actions ---------------------------------------------------------------

function tryTravel(site) {
  if (state.phase !== 'playing' || state.ship.flying || !state.ship.site) return;
  if (site.id === state.ship.site.id) return;
  const cost = jumpCost(state.ship.site, site, state.survey.shortcuts);
  if (cost > state.ship.fuel) {
    showToast(`Not enough fuel — ${site.name} costs ${cost}, you hold ${state.ship.fuel}.`);
    return;
  }
  audio.playThrust();
  startJump(state.ship, state.ship.site, site, cost);
  state.survey.days += 1;
  showToast(`Burning to ${site.name} — ${cost} fuel.`);
}

function tryScan() {
  if (state.phase !== 'playing' || !state.ship.site || state.ship.flying) return;
  if (startScan(state.survey, state.ship.site)) audio.playScan();
}

function tryCollect() {
  if (state.phase !== 'playing' || !state.ship.site || state.ship.flying) return;
  const site = state.ship.site;
  const result = collectSite(state.survey, site);
  if (!result.ok) {
    showToast(result.reason);
    return;
  }
  if (result.fuel) addFuel(state.ship, result.fuel);
  if (site.refuel) {
    const gained = refuelShip(state.ship);
    addLog(state.survey, `REFUEL ${site.name} — +${gained} FUEL, tanks full.`);
  }
  audio.playDiscovery();
  showToast(`Collected at ${site.name} — +${result.samples} samples.`);
}

function restart() {
  state = freshState();
  showToast('New survey — the drift is yours.');
}

// --- endings ---------------------------------------------------------------

function checkEndings() {
  if (state.phase !== 'playing' || state.ship.flying || !state.ship.site) return;
  const site = state.ship.site;
  // Win: docked at the Cradle holding enough survey data.
  if (site.id === CRADLE_ID && state.survey.data >= DATA_TO_WIN) {
    endGame('won', [
      `Survey complete — ${state.survey.data} DATA, ${state.survey.samples} SAMPLES, day ${state.survey.days}.`,
      'The Cradle is charted. Humanity has a new home.',
    ], audio.playWin);
    return;
  }
  if (site.id === CRADLE_ID) {
    showToast(`The Cradle wants ${DATA_TO_WIN} DATA — you hold ${state.survey.data}. Survey more worlds first.`);
  }
  // Out of time: the survey window closed.
  if (state.survey.days > DAY_LIMIT) {
    endGame('stranded', [
      `Day ${state.survey.days} — the survey window closed on day ${DAY_LIMIT}.`,
      'The drift goes on without you.',
    ], audio.playStranded);
    return;
  }
  // Stranded: no fuel for even the cheapest jump out, and no refuel here.
  if (!site.refuel && state.ship.fuel < cheapestJumpOut(site, state.survey.shortcuts)) {
    endGame('stranded', [
      `Fuel ${state.ship.fuel} — no jump out of ${site.name} is affordable.`,
      'Stranded in the dark between the stars.',
    ], audio.playStranded);
  }
}

// --- input wiring ----------------------------------------------------------

attachInput(canvas, {
  onClick(x, y) {
    if (state.phase !== 'playing') {
      if (state.phase === 'won' || state.phase === 'stranded') restart();
      return;
    }
    const button = buttonAtPoint(state.buttons, x, y);
    if (button) {
      if (button.id === 'scan') tryScan();
      else if (button.id === 'collect') tryCollect();
      else if (button.id === 'restart') restart();
      return;
    }
    const site = siteAtPoint(x, y);
    if (site) tryTravel(site);
  },
  onHover(x, y) {
    state.hover = siteAtPoint(x, y);
  },
  onScan: tryScan,
  onCollect: tryCollect,
  onRestart: restart,
  onMute() {
    showToast(audio.toggleMute() ? 'Sound off.' : 'Sound on.');
  },
});

// --- frame loop ------------------------------------------------------------

function frame(now) {
  const arrived = updateShip(state.ship, now);
  if (arrived === 'arrived') {
    audio.playDock();
    const site = state.ship.site;
    if (site.refuel) {
      const gained = refuelShip(state.ship);
      addLog(state.survey, `DOCKED ${site.name} — refuelled +${gained}.`);
    }
    showToast(`Arrived at ${site.name}.`);
    checkEndings();
  }
  const answered = updateScan(state.survey, now);
  if (answered) {
    const result = applyScanResult(state.survey, answered);
    if (result.fresh) {
      audio.playDiscovery();
      showToast(`Discovery at ${answered.name} — +${result.data} DATA.`);
    }
    checkEndings();
  }
  drawBackground(ctx, now);
  drawTitleBar(ctx, state.survey);
  drawMap(ctx, state, now);
  drawPanel(ctx, state, now);
  drawHint(ctx);
  if (now < state.toastUntil) drawToast(ctx, state.toast);
  if (state.phase === 'won') {
    drawBanner(ctx, 'SURVEY COMPLETE', state.endLines, '#4ade80');
  } else if (state.phase === 'stranded') {
    drawBanner(ctx, 'STRANDED', state.endLines, '#f87171');
  }
  requestAnimationFrame(frame);
}

// A small hook for automated play-testing: the test driver reads state and
// drives the same actions a player would. It changes nothing in the game.
window.__starfall = {
  get state() { return state; },
  travelTo(id) { tryTravel(siteById(id)); },
  scan() { tryScan(); },
  collect() { tryCollect(); },
  restart() { restart(); },
  setFuel(n) { state.ship.fuel = n; },
  setData(n) { state.survey.data = n; },
  setDays(n) { state.survey.days = n; },
};

canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
requestAnimationFrame(frame);
showToast('Welcome, surveyor. Click a planet to fly there.');
