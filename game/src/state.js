// Pure puzzle state for MOONWASH: the three-lock chain and nothing visual.
// main.js feeds it clicks; render.js reads it. Every action returns an event
// name so the caller can play the matching sound and burst of particles.

import { DIAL_ORDER, KEYPAD_CODE } from './config.js';

export function freshState() {
  return {
    stage: 'start', // start|ticket|cabinetOpen|crank|crankIn|dial|washerOpen|key|won
    inventory: { ticket: false, crank: false, key: false },
    selected: null, // inventory item the player has picked up in hand
    keypadOpen: false,
    keypadEntry: '',
    cabinetOpen: false,
    crankInstalled: false,
    dialPowered: false,
    dialProgress: 0, // correct symbols pressed in a row
    washerOpen: false,
    doorOpen: false,
    clicks: 0,
    mistakes: 0,
    hintsUsed: 0,
    startedAt: null, // ms timestamp of the first click
    finishedMs: null,
    bestMs: null, // fastest escape on this device (localStorage, set by main.js)
    newBest: false,
    toast: '',
    toastUntil: 0,
    secrets: { bottles: false, clock: false, valve: false }, // 3 hidden laundromat secrets
  };
}

function toast(state, text, now) {
  state.toast = text;
  state.toastUntil = now + 2600;
}

export function takeTicket(state, now) {
  if (state.inventory.ticket) return null;
  state.inventory.ticket = true;
  if (state.stage === 'start') state.stage = 'ticket';
  toast(state, 'CLAIM TICKET: “ONE MOON — PICKUP AT CLOSING.”', now);
  return 'pickup';
}

export function pressKeypadDigit(state, digit, now) {
  if (state.cabinetOpen || state.keypadEntry.length >= 3) return null;
  state.keypadEntry += digit;
  if (state.keypadEntry.length < 3) return 'beep';
  if (state.keypadEntry === KEYPAD_CODE) {
    state.cabinetOpen = true;
    state.keypadOpen = false;
    state.stage = 'cabinetOpen';
    toast(state, 'CLUNK! THE DETERGENT DRAWER POPS OPEN.', now);
    return 'unlock';
  }
  state.mistakes += 1;
  state.keypadEntry = '';
  toast(state, 'BZZT. WRONG CODE — CHECK THE PRICE BOARD.', now);
  return 'buzz';
}

export function takeCrank(state, now) {
  if (!state.cabinetOpen || state.inventory.crank) return null;
  state.inventory.crank = true;
  state.stage = 'crank';
  toast(state, 'GOT THE HAND CRANK. IT FITS THE WASHER…', now);
  return 'pickup';
}

export function installCrank(state, now) {
  if (state.crankInstalled) return null;
  if (!state.inventory.crank) {
    toast(state, 'AN EMPTY CRANK SOCKET. SOMETHING IS MISSING.', now);
    return 'denied';
  }
  state.crankInstalled = true;
  state.selected = null;
  state.stage = 'crankIn';
  toast(state, 'THE CRANK CLICKS INTO THE SOCKET.', now);
  return 'clunk';
}

export function turnCrank(state, now) {
  if (!state.crankInstalled || state.dialPowered) return null;
  state.dialPowered = true;
  state.stage = 'dial';
  toast(state, 'WHIRR! THE MOON TUMBLES — THE SYMBOL DIAL LIGHTS UP.', now);
  return 'spin';
}

export function pressDial(state, symbol, now) {
  if (state.washerOpen) return null;
  if (!state.dialPowered) {
    toast(state, 'THE DIAL IS DARK. THE WASHER HAS NO POWER.', now);
    return 'denied';
  }
  if (symbol === DIAL_ORDER[state.dialProgress]) {
    state.dialProgress += 1;
    if (state.dialProgress === DIAL_ORDER.length) {
      state.washerOpen = true;
      state.stage = 'washerOpen';
      toast(state, 'POP! THE MOON SPITS OUT A CRESCENT KEY!', now);
      return 'unlock';
    }
    return 'chime';
  }
  state.mistakes += 1;
  state.dialProgress = 0;
  toast(state, 'CLANK. THE DIAL RESETS — READ THE TOWELS AGAIN.', now);
  return 'buzz';
}

export function takeKey(state, now) {
  if (!state.washerOpen || state.inventory.key) return null;
  state.inventory.key = true;
  state.selected = 'key';
  state.stage = 'key';
  toast(state, 'GOT THE MOON KEY! NOW THE PINK DOOR…', now);
  return 'pickup';
}

export function tryDoor(state, now) {
  if (state.doorOpen) return null;
  if (!state.inventory.key) {
    toast(state, 'LOCKED. A CRESCENT-SHAPED KEYHOLE STARES BACK.', now);
    return 'denied';
  }
  state.doorOpen = true;
  state.stage = 'won';
  state.finishedMs = state.startedAt ? now - state.startedAt : 0;
  toast(state, 'THE LAST EXIT SWINGS OPEN TO THE STARS!', now);
  return 'win';
}

const SECRET_LINES = {
  bottles: 'SECRET 1/3: MOONSHINE DETERGENT — “NOW WITH 20% MORE MOON.”',
  clock: 'SECRET 2/3: THE CLOCK IS STUCK AT CLOSING. IT ALWAYS IS.',
  valve: 'SECRET 3/3: THE VALVE SQUEAKS IN B-FLAT. THE MOON HUMS ALONG.',
};
export function findSecret(state, id, now) {
  if (!state.secrets || state.secrets[id]) {
    toast(state, 'ALREADY FOUND. THE LAUNDROMAT KEEPS NO MORE SECRETS HERE.', now);
    return 'beep';
  }
  state.secrets[id] = true;
  const found = Object.values(state.secrets).filter(Boolean).length;
  toast(state, found === 3 ? 'ALL 3 SECRETS FOUND — MASTER OF THE MOONWASH!' : SECRET_LINES[id], now);
  return 'chime';
}

// Escape grade shown on the win seal: flawless runs earn the S.
export function gradeFor(state) {
  const secrets = state.secrets ? Object.values(state.secrets).filter(Boolean).length : 0;
  if (state.mistakes === 0 && state.hintsUsed === 0) return secrets === 3 ? 'S+' : 'S';
  if (state.mistakes <= 1 && state.hintsUsed <= 1) return 'A';
  if (state.mistakes <= 3 && state.hintsUsed <= 2) return 'B';
  return 'C';
}

export function useHint(state, now, hints) {
  state.hintsUsed += 1;
  toast(state, 'HINT: ' + (hints[state.stage] || hints.start), now);
  return 'beep';
}
