// STARFALL DRIFT — sector data and tuning.
// One file, one job: every number and name the game plays with lives here,
// so balancing the route never means hunting through the render code.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Map region (left) and panel region (right) inside the canvas.
export const MAP = { x: 16, y: 64, w: 888, h: 720 };
export const PANEL = { x: 920, y: 64, w: 344, h: 720 };

export const FUEL_START = 100;
export const FUEL_MAX = 100;
export const DATA_TO_WIN = 12; // scans needed before the Cradle will open
export const DAY_LIMIT = 30; // survey window, in star-days
export const FUEL_PER_PX = 1 / 26; // jump cost = distance * this, rounded up
export const TRAVEL_MS = 900; // thrust + drift flight time per jump

// A site: where it sits, what it looks like, what scanning it finds,
// and what collecting there yields. Coordinates are inside MAP.
export const SITES = [
  { id: 'haven', name: 'HAVEN STATION', kind: 'station', x: 150, y: 400, r: 22,
    color: '#ffd166', glow: '#ff9f1c',
    find: 'Home berth. Dock crews wave you off — the drift is yours now.',
    yield: { fuel: 100, data: 0, samples: 0 }, refuel: true,
    note: 'REFUEL — tanks filled to full here.' },
  { id: 'ember', name: 'EMBER', kind: 'planet', x: 310, y: 210, r: 20,
    color: '#ff5d3b', glow: '#c1121f',
    find: 'Volcanic plains. Glass dunes hold magnetite seams worth mapping.',
    yield: { fuel: 0, data: 2, samples: 2 }, refuel: false,
    note: 'MINERALS +2 DATA, +2 SAMPLES' },
  { id: 'verdant', name: 'VERDANT', kind: 'planet', x: 330, y: 560, r: 24,
    color: '#38b000', glow: '#007200',
    find: 'Life signs! Spore forests breathe in slow green waves.',
    yield: { fuel: 0, data: 2, samples: 3 }, refuel: false,
    note: 'LIFE SIGNS +2 DATA, +3 SAMPLES' },
  { id: 'kestrel', name: 'KESTREL', kind: 'planet', x: 470, y: 140, r: 18,
    color: '#b08968', glow: '#7f4f24',
    find: 'Ruins of a ring-city. Its star-charts name a far site: THE CRADLE.',
    yield: { fuel: 0, data: 3, samples: 1 }, refuel: false,
    note: 'RUINS +3 DATA — charts point to the CRADLE' },
  { id: 'brine', name: 'BRINE', kind: 'planet', x: 500, y: 430, r: 19,
    color: '#90e0ef', glow: '#0077b6',
    find: 'Frozen ocean. Ice cores crack open around warm vents.',
    yield: { fuel: 15, data: 2, samples: 2 }, refuel: false,
    note: 'ICE CORES +2 DATA, +15 FUEL' },
  { id: 'tempest', name: 'TEMPEST', kind: 'gas', x: 610, y: 300, r: 34,
    color: '#e0aaff', glow: '#7b2cbf',
    find: 'Gas giant. Scoop rigs skim hydrogen from the storm bands.',
    yield: { fuel: 100, data: 1, samples: 0 }, refuel: true,
    note: 'REFUEL — scoop tanks to full. +1 DATA' },
  { id: 'hollow', name: 'HOLLOW', kind: 'anomaly', x: 650, y: 620, r: 16,
    color: '#f72585', glow: '#b5179e',
    find: 'A signal with no source. It maps a shortcut lane to PALE.',
    yield: { fuel: 0, data: 2, samples: 0 }, refuel: false, shortcut: 'pale',
    note: 'ANOMALY +2 DATA — shortcut lane to PALE found' },
  { id: 'mire', name: 'MIRE', kind: 'planet', x: 770, y: 170, r: 21,
    color: '#a3b18a', glow: '#588157',
    find: 'Swamp world. Bioluminescent reeds spell out old survey marks.',
    yield: { fuel: 0, data: 2, samples: 2 }, refuel: false,
    note: 'LIFE SIGNS +2 DATA, +2 SAMPLES' },
  { id: 'forge', name: 'FORGE', kind: 'planet', x: 800, y: 500, r: 20,
    color: '#ff8500', glow: '#9d0208',
    find: 'Foundry world. Slag fields glitter with refined alloys.',
    yield: { fuel: 0, data: 2, samples: 3 }, refuel: false,
    note: 'MINERALS +2 DATA, +3 SAMPLES' },
  { id: 'beacon', name: 'BEACON RELAY', kind: 'station', x: 838, y: 350, r: 18,
    color: '#ffd166', glow: '#ff9f1c',
    find: 'Relay station. Its crew refuels you and shares deep charts.',
    yield: { fuel: 100, data: 1, samples: 0 }, refuel: true,
    note: 'REFUEL — tanks filled to full. +1 DATA' },
  { id: 'shallows', name: 'SHALLOWS', kind: 'planet', x: 700, y: 720, r: 17,
    color: '#48cae4', glow: '#023e8a',
    find: 'Shallow seas. Tide pools hold fossil spirals older than Haven.',
    yield: { fuel: 10, data: 2, samples: 1 }, refuel: false,
    note: 'FOSSILS +2 DATA, +10 FUEL' },
  { id: 'pale', name: 'PALE', kind: 'planet', x: 880, y: 620, r: 23,
    color: '#e9ecef', glow: '#6c757d',
    find: 'A pale archive world. Its vaults hold the full survey — rich data.',
    yield: { fuel: 0, data: 4, samples: 2 }, refuel: false,
    note: 'ARCHIVE +4 DATA, +2 SAMPLES' },
  { id: 'meridian', name: 'MERIDIAN WRECK', kind: 'wreck', x: 590, y: 110, r: 15,
    color: '#adb5bd', glow: '#495057',
    find: 'The survey ship Meridian, dead a century. Her logs name the CRADLE.',
    yield: { fuel: 20, data: 3, samples: 1 }, refuel: false,
    note: 'WRECK LOGS +3 DATA, +20 FUEL' },
  { id: 'cradle', name: 'THE CRADLE', kind: 'cradle', x: 848, y: 120, r: 26,
    color: '#ffea00', glow: '#ffaa00',
    find: 'The Cradle. A world being born — the survey’s true prize.',
    yield: { fuel: 0, data: 0, samples: 0 }, refuel: false,
    note: 'WIN HERE — dock with 12+ DATA to complete the survey.' },
];

export const HOME_ID = 'haven';
export const CRADLE_ID = 'cradle';
