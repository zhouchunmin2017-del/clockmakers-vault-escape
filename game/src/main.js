// The Clockmaker's Vault — wiring: hotspots, inventory, panels, keyboard.
// Plain scripts, loaded in order by index.html, so the game also plays
// straight from disk with no server and no build step.
// The room is one frame; every lock you open slides a bolt on the door.


const stage = document.getElementById('stage');
const audio = new VaultAudio();
let state = createState();
let toastTimer = null;

const HOTSPOTS = [
  { id: 'window', label: 'Moonlit window', x: 44, y: 94, w: 222, h: 318 },
  { id: 'painting', label: 'Painting — “Seven Stars”', x: 294, y: 90, w: 282, h: 202 },
  { id: 'shelf', label: 'Bookshelf', x: 762, y: 90, w: 206, h: 300 },
  { id: 'door', label: 'The way out — three bolts', x: 994, y: 80, w: 236, h: 520 },
  { id: 'clock', label: 'Grandfather clock', x: 596, y: 78, w: 148, h: 532 },
  { id: 'seal', label: 'Brass seal', x: 818, y: 368, w: 88, h: 92 },
  { id: 'safe', label: 'Safe — keypad lock', x: 768, y: 448, w: 188, h: 194 },
  { id: 'chair', label: 'Armchair', x: 66, y: 438, w: 172, h: 182 },
  { id: 'desk', label: 'Clockmaker\u2019s desk', x: 274, y: 348, w: 342, h: 112 },
  { id: 'rug', label: 'Worn rug', x: 340, y: 612, w: 590, h: 70 },
  { id: 'cat', label: 'The cat', x: 596, y: 594, w: 196, h: 72 },
  { id: 'drawer', label: 'Locked drawer', x: 424, y: 462, w: 164, h: 76 },
];

function buildStage() {
  stage.innerHTML = roomSvg() + roomSvgPartTwo() + `
  <header id="hud">
    <div class="title">
      <h1>THE CLOCKMAKER\u2019S VAULT</h1>
      <p>one room &middot; three locks &middot; every clue in plain sight</p>
    </div>
    <nav id="locks" aria-label="Lock progress"></nav>
    <div id="timer" aria-label="Escape timer">00:00</div>
    <button class="hud-btn" id="muteBtn" type="button">Sound: on (M)</button>
    <button class="hud-btn" id="restartBtn" type="button">Restart (R)</button>
  </header>
  ${HOTSPOTS.map((h, i) => `
    <button type="button" class="hotspot" data-hotspot="${h.id}" aria-label="${h.label}"
      style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px;z-index:${10 + i}">
      <span class="tag">${h.label}</span>
    </button>`).join('')}
  <div id="panelHost"></div>
  <footer id="bottom">
    <section id="inventoryWrap">
      <div class="cap">INVENTORY — CLICK TO HOLD</div>
      <div id="inventory"></div>
    </section>
    <section id="logWrap">
      <div class="cap">THE ROOM SAYS</div>
      <div id="log" aria-live="polite"></div>
    </section>
    <section id="sideCol">
      <div id="objective"></div>
      <button id="hintBtn" type="button">Hint (H) — costs pride</button>
    </section>
  </footer>`;

  stage.querySelectorAll('[data-hotspot]').forEach((el) => {
    el.addEventListener('click', () => onHotspot(el.dataset.hotspot));
  });
  document.getElementById('hintBtn').addEventListener('click', useHint);
  document.getElementById('muteBtn').addEventListener('click', toggleMute);
  document.getElementById('restartBtn').addEventListener('click', restart);
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

function elapsedSeconds() {
  if (state.finishedIn !== null) return state.finishedIn;
  if (!state.startedAt) return 0;
  return Math.max(0, (Date.now() - state.startedAt) / 1000);
}

function beginTimer() {
  if (!state.startedAt && !state.escaped) state.startedAt = Date.now();
}

function say(html) {
  state.log.push(html);
  if (state.log.length > 6) state.log.shift();
}

function toast(text) {
  stage.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  stage.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 2800);
}

function pickup(item) {
  state.inventory.push(item);
  state.selected = item;
  audio.pickup();
  toast('Picked up: ' + ITEMS[item].name);
}

function useHint() {
  beginTimer();
  state.hintsUsed += 1;
  audio.examine();
  say('<b>Hint:</b> ' + hintFor(state));
  render();
}

function toggleMute() {
  const muted = audio.toggleMute();
  document.getElementById('muteBtn').textContent = muted ? 'Sound: off (M)' : 'Sound: on (M)';
  if (!muted) audio.click();
}

function restart() {
  const keepMuted = audio.muted;
  state = createState();
  audio.muted = keepMuted;
  introLog();
  audio.click();
  render();
}

function introLog() {
  say('The door clicks shut behind you. Three steel bolts. No handle on this side that matters.');
  say('Moonlight, lamplight, and a clockmaker who hid his way out <b>in plain sight</b>. Click the room.');
}

// ---- clicking the room -------------------------------------------------

function examine(id) {
  audio.examine();
  const lines = {
    window: 'A full moon over the rooftops. The latch is painted shut — the clockmaker trusted his bolts, not his windows.',
    painting: '“Seven Stars” — a harbour at night. You count the gold stars twice: <b>seven</b>, and not one more.',
    shelf: 'Horology, tides, tea. One spine is lettered <i>Mechanisms of Tea-Time</i>, worn soft from use.',
    seal: 'The clockmaker\u2019s brass seal, stamped IX and ringed with <b>nine</b> fat rivets.',
    chair: 'A reading chair, still holding the shape of its owner. Cushions: no keys, only cat hair.',
    desk: 'Gears, a quill, cold tea. Everything is labelled in a careful hand — everything except the way out.',
    cat: state.rugLifted
      ? 'The cat sleeps on, unimpressed. It has seen this escape before.'
      : 'The cat opens one eye, glances at the <b>curled corner of the rug</b>, and goes back to sleep.',
  };
  if (lines[id]) say(lines[id]);
}

function onHotspot(id) {
  beginTimer();
  if (state.escaped && id !== 'cat') { say('You are already out. The cat stays. It owns the place now.'); render(); return; }
  if (id === 'rug') return clickRug();
  if (id === 'drawer') return clickDrawer();
  if (id === 'safe') return clickSafe();
  if (id === 'clock') return clickClock();
  if (id === 'door') return clickDoor();
  examine(id);
  render();
}

function clickRug() {
  if (!state.rugLifted) {
    state.rugLifted = true;
    audio.noise(0.25, 0.06, 0, 600);
    say('You fold back the rug. Underneath, exactly where a cat would look: a <b>brass key</b>.');
  } else if (!state.brassKeyTaken) {
    state.brassKeyTaken = true;
    pickup('brassKey');
    say('The brass key is small and warm. Somewhere in this room is a small, warm lock.');
  } else {
    examine('chair');
    state.log[state.log.length - 1] = 'Only dust and a pattern of diamonds under the rug now.';
  }
  render();
}

function clickDrawer() {
  if (state.drawerOpen) {
    if (!state.noteTaken) {
      state.noteTaken = true;
      pickup('note');
      state.panel = 'note';
      say('Inside the drawer: a sealed note in the clockmaker\u2019s careful hand.');
    } else {
      say('The drawer holds only pencil shavings and a smell of cedar.');
      audio.click();
    }
  } else if (state.selected === 'brassKey') {
    state.drawerOpen = true;
    audio.unlock();
    toast('Lock I open — the drawer bolt slides back');
    say('The brass key turns like it was oiled yesterday. <b>Click.</b> On the door, bolt <b>I</b> slides home.');
  } else if (state.inventory.includes('brassKey')) {
    audio.locked();
    say('Locked. You have the brass key — <b>click it in your inventory to hold it</b>, then try the drawer.');
  } else {
    audio.locked();
    say('The desk drawer is locked, its keyhole bright from use. The key is in this room. It has to be.');
  }
  render();
}

function clickSafe() {
  if (state.safeOpen) {
    if (!state.crankTaken) {
      state.crankTaken = true;
      pickup('crank');
      say('Inside: a <b>winding crank</b>, and a torn page — <i>“tea-time — 3:25, when the vault sighs.”</i>');
    } else {
      say('The torn page still reads <i>“tea-time — 3:25.”</i> The safe has given up everything else.');
      audio.click();
    }
  } else {
    state.panel = 'keypad';
    audio.click();
    say('A four-digit keypad, worn smooth. The clockmaker would not hide the code — he would <b>display</b> it.');
  }
  render();
}

function clickClock() {
  if (state.compartmentOpen && !state.ironKeyTaken) {
    state.ironKeyTaken = true;
    pickup('ironKey');
    say('The <b>iron door key</b>, heavy as a promise. The door is waiting.');
  } else if (!state.crankFitted) {
    if (state.selected === 'crank') {
      state.crankFitted = true;
      state.panel = 'clock';
      audio.unlock();
      toast('Crank fitted — the dial is yours');
      say('The crank seats into the socket with a soft <b>thunk</b>. The hands can move again.');
    } else if (state.inventory.includes('crank')) {
      audio.locked();
      say('An empty square socket under the pendulum glass. <b>Hold the crank</b>, then click the clock.');
    } else {
      audio.examine();
      say('The grandfather clock stopped at <b>eleven</b> exactly — hour hand on XI, minute hand on XII. Its winding socket is empty.');
    }
  } else if (state.compartmentOpen) {
    say('The secret compartment gapes, empty. The pendulum keeps time like nothing happened.');
    audio.click();
  } else {
    state.panel = 'clock';
    audio.click();
    say('The dial waits. Somewhere in this room, a page mentioned <b>tea-time</b>.');
  }
  render();
}

function clickDoor() {
  const open = locksSolved(state).filter(Boolean).length;
  if (state.selected === 'ironKey' && state.ironKeyTaken) {
    state.escaped = true;
    state.finishedIn = elapsedSeconds();
    state.panel = 'escaped';
    audio.doorOpen();
    say('The iron key turns. Three bolts, one sigh of lamplight — and the night lets you out.');
  } else if (state.inventory.includes('ironKey')) {
    audio.locked();
    say('So close. <b>Hold the iron key</b> and click the door.');
  } else {
    audio.locked();
    say(`Three bolts, ${open} of them drawn. The keyhole is iron-dark and patient. Earn the key first.`);
  }
  render();
}

// ---- panels ------------------------------------------------------------

function keypadPress(key) {
  beginTimer();
  if (key === 'clear') { state.keypadEntry = ''; audio.click(); }
  else if (key === 'enter') return keypadEnter();
  else if (state.keypadEntry.length < 4) { state.keypadEntry += key; audio.beep(); }
  render();
}

function keypadEnter() {
  if (state.keypadEntry.length < 4) {
    audio.error();
    say('The keypad blinks, unimpressed. Four digits.');
  } else if (checkSafeCode(state.keypadEntry)) {
    state.safeOpen = true;
    state.keypadEntry = '';
    state.panel = null;
    audio.unlock();
    toast('Lock II open — the safe swings wide');
    say('Seven stars, eleven o\u2019clock, nine rivets. <b>Clunk.</b> Bolt <b>II</b> slides home on the door.');
  } else {
    state.keypadAttempts += 1;
    state.keypadEntry = '';
    audio.error();
    say(state.keypadAttempts >= 2
      ? 'Rejected again. Read the note: <b>stars, then the stopped hour, then rivets</b> — in that order.'
      : 'The tumblers reject it with a buzz. The room is still displaying the answer.');
    render();
    stage.querySelector('.panel')?.classList.add('shake');
    return;
  }
  render();
}

function dialTurn(deltaMinutes) {
  beginTimer();
  state.clock = turnClock(state.clock, deltaMinutes);
  audio.click();
  render();
}

function turnCrank() {
  beginTimer();
  audio.crankTurn();
  if (checkClock(state.clock)) {
    state.compartmentOpen = true;
    state.panel = null;
    setTimeout(() => audio.chime(), 420);
    toast('Lock III open — a secret compartment sighs');
    say('3:25. Gears wake, the clock <b>sighs</b>, and a secret compartment springs open at its base. Bolt <b>III</b> is drawn.');
  } else {
    say(`You wind at ${formatClock(state.clock)}. Gears groan, nothing sighs. The page said <b>tea-time</b>.`);
    render();
    stage.querySelector('.panel')?.classList.add('shake');
    return;
  }
  render();
}

function panelHtml() {
  if (!state.panel) return '';
  if (state.panel === 'keypad') {
    const pips = [0, 1, 2, 3].map((i) =>
      `<span class="pip ${i < state.keypadEntry.length ? 'on' : ''}"></span>`).join('');
    const keys = ['1','2','3','4','5','6','7','8','9','clear','0','enter'].map((k) =>
      `<button type="button" class="key ${k.length > 1 ? 'wide' : ''} ${k === 'enter' ? 'enter' : ''}"
        data-key="${k}">${k === 'clear' ? 'CLEAR' : k === 'enter' ? 'OPEN' : k}</button>`).join('');
    return `<section class="panel" role="dialog" aria-label="Safe keypad">
      <button class="close" data-close type="button" aria-label="Close">×</button>
      <h2>SAFE KEYPAD</h2>
      <p class="sub">Four digits, hidden in plain sight:<br>stars &middot; the stopped hour &middot; rivets</p>
      <div id="keypadDisplay">${pips}</div>
      <div id="keypadGrid">${keys}</div>
      <p class="foot">type digits, Enter to open, Esc to step back</p>
    </section>`;
  }
  if (state.panel === 'clock') {
    const hourAngle = ((state.clock.hour % 12) + state.clock.minute / 60) * 30;
    const minuteAngle = state.clock.minute * 6;
    return `<section class="panel" role="dialog" aria-label="Clock dial">
      <button class="close" data-close type="button" aria-label="Close">×</button>
      <h2>CLOCKWORK DIAL</h2>
      <p class="sub">The torn page said tea-time.<br>Set the hands, then turn the crank.</p>
      <svg id="clockFace" width="168" height="168" viewBox="0 0 168 168">
        <circle cx="84" cy="84" r="80" fill="#d4a94e"/><circle cx="84" cy="84" r="71" fill="#f2e7cb"/>
        <g font-family="Georgia, serif" font-size="19" font-weight="bold" fill="#3a2a12" text-anchor="middle">
          <text x="84" y="36">XII</text><text x="138" y="91">III</text>
          <text x="84" y="146">VI</text><text x="30" y="91">IX</text>
        </g>
        <line x1="84" y1="84" x2="84" y2="46" stroke="#2a1c08" stroke-width="7" stroke-linecap="round"
          transform="rotate(${hourAngle} 84 84)"/>
        <line x1="84" y1="84" x2="84" y2="30" stroke="#2a1c08" stroke-width="4.5" stroke-linecap="round"
          transform="rotate(${minuteAngle} 84 84)"/>
        <circle cx="84" cy="84" r="7" fill="#d4a94e" stroke="#7a5518" stroke-width="2"/>
      </svg>
      <div id="clockReadout">${formatClock(state.clock)}</div>
      <div class="dial-row">
        <button type="button" class="key" data-dial="-60">−1 hour</button>
        <button type="button" class="key" data-dial="-5">−5 min</button>
        <button type="button" class="key" data-dial="5">+5 min</button>
        <button type="button" class="key" data-dial="60">+1 hour</button>
      </div>
      <button type="button" class="big-action" id="crankBtn">TURN THE CRANK</button>
      <p class="foot">arrow keys turn the hands</p>
    </section>`;
  }
  if (state.panel === 'note') {
    return `<section class="panel" id="notePanel" role="dialog" aria-label="The clockmaker note">
      <button class="close" data-close type="button" aria-label="Close">×</button>
      <h2>THE CLOCKMAKER\u2019S NOTE</h2>
      <p class="sub">found in the desk drawer</p>
      <p class="letter">Whoever is locked in my vault — do not search. <b>Look.</b>
        First count the <b>stars over the harbour</b>. Then the <b>hour my old clock died</b>.
        Then the <b>rivets of my seal</b>. The safe keeps the rest, and the rest keeps the time.</p>
      <p class="sig">— E. Vane, clockmaker</p>
    </section>`;
  }
  if (state.panel === 'escaped') {
    const rating = ratingFor(state.finishedIn ?? 0, state.hintsUsed);
    const stars = '★'.repeat(rating.stars) + '☆'.repeat(5 - rating.stars);
    return `<section class="panel" id="escapedPanel" role="dialog" aria-label="You escaped">
      <h2>YOU ESCAPED</h2>
      <p class="sub">Lamplight spills into the street. Behind you, the pendulum<br>
        keeps time, and the cat keeps the vault.</p>
      <div class="stars">${stars}</div>
      <div class="rank">${rating.title}</div>
      <div class="stats">
        <div><b>${formatTime(state.finishedIn ?? 0)}</b><span>ESCAPE TIME</span></div>
        <div><b>${state.hintsUsed}</b><span>HINTS TAKEN</span></div>
        <div><b>3 / 3</b><span>LOCKS OPEN</span></div>
      </div>
      <button type="button" class="big-action" id="againBtn">LOCK ME IN AGAIN</button>
    </section>`;
  }
  return '';
}

// ---- rendering ----------------------------------------------------------

function render() {
  const room = document.getElementById('room');
  const solved = locksSolved(state);
  room.setAttribute('class', [
    state.rugLifted ? 'rug-lifted' : '',
    state.rugLifted && !state.brassKeyTaken ? 'show-brass-key' : '',
    state.drawerOpen ? 'drawer-open' : '',
    state.drawerOpen && !state.noteTaken ? 'show-note' : '',
    state.safeOpen ? 'safe-open' : '',
    state.safeOpen && !state.crankTaken ? 'show-crank' : '',
    state.safeOpen ? 'show-page' : '',
    state.crankFitted ? 'crank-fitted' : '',
    state.compartmentOpen ? 'compartment-open' : '',
    state.compartmentOpen && !state.ironKeyTaken ? 'show-iron-key' : '',
    solved[0] ? 'bolt1-open' : '',
    solved[1] ? 'bolt2-open' : '',
    solved[2] ? 'bolt3-open' : '',
    state.escaped ? 'escaped' : '',
  ].join(' '));

  const hourAngle = ((state.clock.hour % 12) + state.clock.minute / 60) * 30;
  const minuteAngle = state.clock.minute * 6;
  document.getElementById('hourHand').setAttribute('transform', `rotate(${hourAngle} 670 178)`);
  document.getElementById('minuteHand').setAttribute('transform', `rotate(${minuteAngle} 670 178)`);

  const names = ['I · Drawer', 'II · Safe', 'III · Clock'];
  document.getElementById('locks').innerHTML = names.map((n, i) =>
    `<span class="lock-chip ${solved[i] ? 'solved' : ''}">${padlockIcon(solved[i])}${n}</span>`).join('');

  const slots = [];
  for (let i = 0; i < 5; i++) {
    const item = state.inventory[i];
    if (item) {
      slots.push(`<button type="button" class="slot filled ${state.selected === item ? 'selected' : ''}"
        data-item="${item}" aria-label="${ITEMS[item].name}" title="${ITEMS[item].name} — ${ITEMS[item].blurb}">
        ${itemIcon(item)}<span class="slot-name">${ITEMS[item].short}</span></button>`);
    } else {
      slots.push('<div class="slot empty" aria-hidden="true"></div>');
    }
  }
  const inv = document.getElementById('inventory');
  inv.innerHTML = slots.join('');
  inv.querySelectorAll('[data-item]').forEach((el) => {
    el.addEventListener('click', () => clickItem(el.dataset.item));
  });

  const lastTwo = state.log.slice(-2);
  document.getElementById('log').innerHTML = lastTwo.map((line, i) =>
    `<p class="${i === lastTwo.length - 1 ? 'fresh' : 'old'}">${line}</p>`).join('');
  document.getElementById('objective').textContent = objectiveFor(state);
  document.getElementById('timer').textContent = formatTime(elapsedSeconds());

  const host = document.getElementById('panelHost');
  host.innerHTML = panelHtml();
  host.querySelector('[data-close]')?.addEventListener('click', () => {
    state.panel = null; audio.click(); render();
  });
  host.querySelectorAll('[data-key]').forEach((el) => {
    el.addEventListener('click', () => keypadPress(el.dataset.key));
  });
  host.querySelectorAll('[data-dial]').forEach((el) => {
    el.addEventListener('click', () => dialTurn(Number(el.dataset.dial)));
  });
  host.querySelector('#crankBtn')?.addEventListener('click', turnCrank);
  host.querySelector('#againBtn')?.addEventListener('click', restart);
}

function clickItem(item) {
  beginTimer();
  if (item === 'note') {
    state.selected = 'note';
    state.panel = 'note';
    audio.examine();
  } else if (state.selected === item) {
    state.selected = null;
    audio.click();
    say(`You put the ${ITEMS[item].name.toLowerCase()} back in your pocket.`);
  } else {
    state.selected = item;
    audio.click();
    say(`Holding the <b>${ITEMS[item].name}</b>. ${ITEMS[item].blurb} Now click where it belongs.`);
  }
  render();
}

document.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Escape' && state.panel && state.panel !== 'escaped') {
    state.panel = null; audio.click(); render(); return;
  }
  if (state.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) keypadPress(key);
    else if (key === 'Enter') keypadPress('enter');
    else if (key === 'Backspace') { state.keypadEntry = state.keypadEntry.slice(0, -1); render(); }
    return;
  }
  if (state.panel === 'clock') {
    if (key === 'ArrowRight') dialTurn(5);
    else if (key === 'ArrowLeft') dialTurn(-5);
    else if (key === 'ArrowUp') dialTurn(60);
    else if (key === 'ArrowDown') dialTurn(-60);
    else if (key === 'Enter') turnCrank();
    if (key.startsWith('Arrow')) event.preventDefault();
    return;
  }
  if (key === 'h' || key === 'H') useHint();
  else if (key === 'm' || key === 'M') toggleMute();
  else if (key === 'r' || key === 'R') restart();
});

setInterval(() => {
  const el = document.getElementById('timer');
  if (el) el.textContent = formatTime(elapsedSeconds());
}, 250);

// ---- staged scenes for screenshots (real renders of real states) -------

function applyScene(name) {
  const ago = (seconds) => { state.startedAt = Date.now() - seconds * 1000; };
  if (name === 'keypad') {
    Object.assign(state, { rugLifted: true, brassKeyTaken: true, drawerOpen: true, noteTaken: true });
    state.inventory = ['brassKey', 'note'];
    state.selected = 'note';
    state.panel = 'keypad';
    state.keypadEntry = '71';
    ago(96);
    say('The note says: <b>stars, the stopped hour, rivets</b>. The room has been displaying all three.');
    say('Seven stars… eleven o\u2019clock… your finger hovers over the brass keys.');
  } else if (name === 'safe') {
    Object.assign(state, {
      rugLifted: true, brassKeyTaken: true, drawerOpen: true, noteTaken: true, safeOpen: true,
    });
    state.inventory = ['brassKey', 'note'];
    state.selected = 'brassKey';
    ago(158);
    say('Seven, eleven, nine. The safe swings open on a <b>winding crank</b> and a torn page.');
    say('The page reads: <i>“tea-time — 3:25, when the vault sighs.”</i>');
  } else if (name === 'clock') {
    Object.assign(state, {
      rugLifted: true, brassKeyTaken: true, drawerOpen: true, noteTaken: true,
      safeOpen: true, crankTaken: true, crankFitted: true,
    });
    state.inventory = ['brassKey', 'note', 'crank'];
    state.selected = 'crank';
    state.clock = { hour: 3, minute: 20 };
    state.panel = 'clock';
    ago(214);
    say('The crank is fitted. The torn page said <b>tea-time</b> — the hands are nearly there.');
    say('One more nudge of the minute hand, then turn the crank and listen for the sigh.');
  } else if (name === 'escaped') {
    Object.assign(state, {
      rugLifted: true, brassKeyTaken: true, drawerOpen: true, noteTaken: true,
      safeOpen: true, crankTaken: true, crankFitted: true,
      compartmentOpen: true, ironKeyTaken: true, escaped: true,
    });
    state.inventory = ['brassKey', 'note', 'crank', 'ironKey'];
    state.selected = 'ironKey';
    state.clock = { hour: 3, minute: 25 };
    state.hintsUsed = 1;
    state.finishedIn = 187;
    state.panel = 'escaped';
    say('3:25. The clock sighed, the compartment opened, and the iron key did the rest.');
    say('The iron key turns. Three bolts, one sigh of lamplight — and the night lets you out.');
  } else {
    introLog();
  }
}

buildStage();
fitStage();
applyScene(new URLSearchParams(window.location.search).get('scene') || 'cover');
render();
