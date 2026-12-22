// Screenshot scenes behind ?shot=cover|keypad|washer|win. Each one sets the
// real puzzle state to a moment a player genuinely reaches — cover: crank
// installed, dial lit with two symbols banked, ticket and crank in the
// inventory, all three locks and both clues in frame; keypad: code solved,
// crank glowing in the open drawer; washer: moon key spat out and hovering;
// win: last exit open to the stars. Time is frozen so frames are stable.

import { freshState } from './state.js';

export function shotState(name) {
  const state = freshState();
  state.startedAt = 1000;
  state.clicks = 14;
  if (name === 'keypad') {
    // big keypad close-up mid-entry: price board clue visible at the edge
    state.inventory.ticket = true;
    state.keypadOpen = true;
    state.keypadEntry = '31';
    state.stage = 'ticket';
    state.clicks = 5;
  } else if (name === 'washer') {
    state.inventory.ticket = true;
    state.inventory.crank = true;
    state.cabinetOpen = true;
    state.keypadEntry = '314';
    state.crankInstalled = true;
    state.dialPowered = true;
    state.dialProgress = 4;
    state.washerOpen = true;
    state.stage = 'washerOpen';
    state.clicks = 19;
  } else if (name === 'win') {
    state.inventory.ticket = true;
    state.inventory.crank = true;
    state.inventory.key = true;
    state.cabinetOpen = true;
    state.keypadEntry = '314';
    state.crankInstalled = true;
    state.dialPowered = true;
    state.dialProgress = 4;
    state.washerOpen = true;
    state.doorOpen = true;
    state.stage = 'won';
    state.finishedMs = 94000;
    state.bestMs = 94000;
    state.newBest = true;
    state.secrets = { bottles: true, clock: true, valve: true };
    state.clicks = 23;
  } else {
    // cover (default)
    state.inventory.ticket = true;
    state.inventory.crank = true;
    state.cabinetOpen = true;
    state.keypadEntry = '314';
    state.crankInstalled = true;
    state.dialPowered = true;
    state.dialProgress = 3;
    state.stage = 'dial';
    state.secrets.bottles = true;
    state.secrets.valve = true;
  }
  state.toast = '';
  state.toastUntil = 0;
  return state;
}
