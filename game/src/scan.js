// STARFALL DRIFT — scanning and the discovery log.
// One file, one job: what a scan finds, what collecting yields, and the log
// of everything the survey has found so far.

export const SCAN_MS = 1100; // the sweep animation's length

export function newSurvey() {
  return {
    data: 0,
    samples: 0,
    days: 1, // star-date, day 1 at launch
    log: [], // newest first, capped for the panel
    scanned: new Set(), // site ids already scanned
    collected: new Set(), // site ids already collected
    shortcuts: new Set(), // site ids with a halved jump cost
    scanning: null, // scan in progress, or null
  };
}

// Begin a scan sweep on the current site. Returns false if one is running.
export function startScan(survey, site) {
  if (survey.scanning) return false;
  survey.scanning = { site, startedAt: performance.now(), duration: SCAN_MS };
  return true;
}

// Advance the scan sweep. Returns the site when the sweep answers.
export function updateScan(survey, now) {
  if (!survey.scanning) return null;
  if (now - survey.scanning.startedAt < survey.scanning.duration) return null;
  const site = survey.scanning.site;
  survey.scanning = null;
  return site;
}

// Apply a scan's result: data, the log entry, and any shortcut it reveals.
export function applyScanResult(survey, site) {
  if (survey.scanned.has(site.id)) {
    addLog(survey, `Re-scan of ${site.name}: nothing new under the sweep.`);
    return { fresh: false, data: 0 };
  }
  survey.scanned.add(site.id);
  survey.data += site.yield.data;
  if (site.shortcut) survey.shortcuts.add(site.shortcut);
  addLog(survey, `SCAN ${site.name} — ${site.find}`);
  addLog(survey, `  → ${site.note}`);
  return { fresh: true, data: site.yield.data };
}

// Collect a scanned site's yield: samples and any fuel cache it holds.
export function collectSite(survey, site) {
  if (!survey.scanned.has(site.id)) return { ok: false, reason: 'Scan it first.' };
  if (survey.collected.has(site.id)) return { ok: false, reason: 'Already collected.' };
  survey.collected.add(site.id);
  survey.samples += site.yield.samples;
  addLog(survey, `COLLECT ${site.name} — +${site.yield.samples} SAMPLES` +
    (site.yield.fuel ? `, +${site.yield.fuel} FUEL` : ''));
  return { ok: true, fuel: site.yield.fuel, samples: site.yield.samples };
}

export function addLog(survey, text) {
  survey.log.unshift(text);
  if (survey.log.length > 9) survey.log.length = 9;
}

// The newest discovery, for the toast line under the map.
export function latestLog(survey) {
  return survey.log.length > 0 ? survey.log[0] : 'No discoveries yet — pick a world and scan it.';
}
