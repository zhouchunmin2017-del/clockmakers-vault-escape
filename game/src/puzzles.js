// The Clockmaker's Vault — puzzle chain, state and scoring.
// Three locks, each feeding the next:
//   I   the desk drawer, opened by the brass key hidden under the rug;
//       inside is the note that explains how to read the room.
//   II  the safe keypad; its code is hidden in plain sight — the stars in
//       the painting, the hour the grandfather clock stopped, the rivets
//       of the brass seal. Inside: the winding crank.
//   III the grandfather clock dial; fit the crank, set the hands to the
//       tea-time written on the page in the safe, and the secret
//       compartment gives up the iron door key.

const SAFE_CODE = '7119';
const CLOCK_TARGET = { hour: 3, minute: 25 };
const CLOCK_START = { hour: 11, minute: 0 };

const ITEMS = {
  brassKey: { name: 'Brass key', short: 'Brass key', blurb: 'Small, warm, recently hidden.' },
  note: { name: 'Clockmaker\u2019s note', short: 'Note', blurb: 'How to read the room.' },
  crank: { name: 'Winding crank', short: 'Crank', blurb: 'Fits the grandfather clock.' },
  ironKey: { name: 'Iron door key', short: 'Iron key', blurb: 'Heavy enough to end this.' },
};

function createState() {
  return {
    rugLifted: false,
    brassKeyTaken: false,
    drawerOpen: false,
    noteTaken: false,
    safeOpen: false,
    crankTaken: false,
    crankFitted: false,
    compartmentOpen: false,
    ironKeyTaken: false,
    escaped: false,
    inventory: [],
    selected: null,
    keypadEntry: '',
    keypadAttempts: 0,
    clock: { ...CLOCK_START },
    hintsUsed: 0,
    startedAt: null,
    finishedIn: null,
    panel: null, // 'keypad' | 'clock' | 'note' | 'escaped' | null
    log: [],
  };
}

function locksSolved(state) {
  return [
    state.drawerOpen,
    state.safeOpen,
    state.compartmentOpen,
  ];
}

function objectiveFor(state) {
  if (state.escaped) return 'You are out. The vault keeps its secrets.';
  if (!state.brassKeyTaken) return 'Objective: find a way out of the vault.';
  if (!state.drawerOpen) return 'Objective: the brass key fits something small.';
  if (!state.noteTaken) return 'Objective: read what the drawer was guarding.';
  if (!state.safeOpen) return 'Objective: read the room, then open the safe.';
  if (!state.crankTaken) return 'Objective: take what the safe was keeping.';
  if (!state.crankFitted) return 'Objective: the crank belongs to the tall clock.';
  if (!state.compartmentOpen) return 'Objective: set the hands to tea-time.';
  if (!state.ironKeyTaken) return 'Objective: take the iron key.';
  return 'Objective: unlock the door and walk out.';
}

function hintFor(state) {
  if (state.escaped) return 'The night air smells of rain and freedom.';
  if (!state.rugLifted) return 'Something glints where the rug curls at the corner.';
  if (!state.brassKeyTaken) return 'Take the brass key from under the rug.';
  if (!state.drawerOpen) return 'Hold the brass key, then click the desk drawer.';
  if (!state.noteTaken) return 'The drawer holds a note. Take it and read it.';
  if (!state.safeOpen) {
    return 'Count: stars in the painting, the hour the clock stopped, ' +
      'rivets on the brass seal. Seven, eleven, nine.';
  }
  if (!state.crankTaken) return 'Take the winding crank from the safe.';
  if (!state.crankFitted) return 'Hold the crank, then click the grandfather clock.';
  if (!state.compartmentOpen) {
    return 'The page in the safe said tea-time: set the hands to 3:25, ' +
      'then turn the crank.';
  }
  if (!state.ironKeyTaken) return 'The compartment is open. Take the iron key.';
  return 'Hold the iron key and click the door.';
}

function checkSafeCode(entry) {
  return entry === SAFE_CODE;
}

function checkClock(clock) {
  return clock.hour === CLOCK_TARGET.hour && clock.minute === CLOCK_TARGET.minute;
}

function turnClock(clock, deltaMinutes) {
  const total = ((clock.hour % 12) * 60 + clock.minute + deltaMinutes % 720 + 720) % 720;
  const hour = Math.floor(total / 60) === 0 ? 12 : Math.floor(total / 60);
  return { hour, minute: total % 60 };
}

function formatClock(clock) {
  return clock.hour + ':' + String(clock.minute).padStart(2, '0');
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function ratingFor(seconds, hintsUsed) {
  const score = seconds + hintsUsed * 45;
  if (score <= 150) return { title: 'Master of the Vault', stars: 5 };
  if (score <= 270) return { title: 'Clockmaker\u2019s Equal', stars: 4 };
  if (score <= 420) return { title: 'Keeper of Keys', stars: 3 };
  if (score <= 660) return { title: 'Patient Apprentice', stars: 2 };
  return { title: 'Out at Last', stars: 1 };
}
