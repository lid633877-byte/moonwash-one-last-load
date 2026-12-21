// MOONWASH — One Last Load: layout constants and the puzzle's fixed facts.
// One room, fixed camera, 1280x720 logical stage scaled to fit the window.

export const STAGE = { width: 1280, height: 720 };

// The three locks, in chain order.
// 1. Detergent cabinet keypad: the price board is the clue (WASH $3, RINSE $1, SPIN $4).
export const KEYPAD_CODE = '314';
// 2. Washer symbol dial: the hanging towels read left to right.
export const DIAL_ORDER = ['star', 'wave', 'sun', 'crescent'];
// The dial buttons themselves sit in a scrambled order so the towels matter.
export const DIAL_BUTTONS = ['sun', 'crescent', 'star', 'wave'];
// 3. The pink LAST EXIT door takes the crescent MOON KEY the moon spits out.

export const PRICES = [
  { label: 'WASH', price: 3, color: '#37e0c8' },
  { label: 'RINSE', price: 1, color: '#ffd94d' },
  { label: 'SPIN', price: 4, color: '#ff7ab8' },
];

// Room geometry (logical pixels). Render and hit-testing share these boxes.
export const BOX = {
  cabinet: { x: 36, y: 208, w: 324, h: 342 },
  priceBoard: { x: 58, y: 228, w: 280, h: 128 },
  keypadFace: { x: 58, y: 368, w: 280, h: 96 },
  drawer: { x: 58, y: 474, w: 280, h: 62 },
  washer: { x: 452, y: 208, w: 376, h: 342 },
  washerWindow: { cx: 640, cy: 366, r: 128 },
  crankSocket: { cx: 862, cy: 386, r: 40 },
  door: { x: 932, y: 150, w: 312, h: 400 },
  doorKeyhole: { cx: 1088, cy: 402, r: 46 },
  ticket: { x: 384, y: 556, w: 92, h: 44 },
  inventory: { x: 0, y: 624, w: 1280, h: 96 },
};

// Dial button centres under the washer window.
export const DIAL_CENTRES = DIAL_BUTTONS.map((symbol, i) => ({
  symbol,
  cx: 524 + i * 78,
  cy: 512,
  r: 33,
}));

// Inventory slots (three finds) plus the hint / sound buttons on the right.
export const SLOTS = [
  { item: 'ticket', x: 24, y: 638, w: 218, h: 68, label: 'CLAIM TICKET' },
  { item: 'crank', x: 254, y: 638, w: 218, h: 68, label: 'HAND CRANK' },
  { item: 'key', x: 484, y: 638, w: 218, h: 68, label: 'MOON KEY' },
];
export const HINT_BUTTON = { x: 1012, y: 638, w: 118, h: 68 };
export const SOUND_BUTTON = { x: 1146, y: 638, w: 106, h: 68 };

export const OBJECTIVES = {
  start: 'FINISH THE LOAD. FIND THE KEY.',
  ticket: 'THE CABINET IS LOCKED. WHAT OPENS IT?',
  cabinetOpen: 'TAKE THE HAND CRANK!',
  crank: 'THE WASHER NEEDS ITS CRANK.',
  crankIn: 'TURN THE CRANK — WAKE THE MOON!',
  dial: "WHAT'S THE MOON HIDING?",
  washerOpen: 'THE MOON KEY! GRAB IT!',
  key: 'UNLOCK THE LAST EXIT!',
  won: 'CLEAN GETAWAY!',
};

export const HINTS = {
  start: 'Something papery glows on the floor by the cabinet…',
  ticket: 'The keypad icons match the price board: WASH, RINSE, SPIN.',
  cabinetOpen: 'Click the glowing crank in the open drawer.',
  crank: 'Click the empty socket on the right side of the washer.',
  crankIn: 'Click the crank handle to give the moon a spin.',
  dial: 'Read the towels on the line, left to right, then press those symbols.',
  washerOpen: 'Click the big crescent key hovering over the washer.',
  key: 'Click the crescent keyhole in the pink door.',
  won: 'You are out. Press R to play again.',
};
