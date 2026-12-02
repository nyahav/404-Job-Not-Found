export const ASSET_BASE = 'https://assets.uberdesigner.ai/alpha-project';
export const FRAME_COUNT = 120;

const pad = (index: number) => String(index).padStart(3, '0');
export const colorUrl = (index: number) => `${ASSET_BASE}/cave-${pad(index)}.jpg`;
export const depthUrl = (index: number) => `${ASSET_BASE}/depth-${pad(index)}.webp`;
export const MENU_ICON_URL = `${ASSET_BASE}/menu.svg`;
export const IMAGE_ASPECT = 1920 / 1080;

export const SCROLL_SMOOTHING = 0.09; // per 60 fps frame
export const DEPTH_STRENGTH = { x: 0.0144, y: 0.0108 };
export const POINTER_SMOOTHING = 0.055; // per 60 fps frame
export const CURSOR_SMOOTHING = 0.2; // per 60 fps frame

export const ENTER_RISE = 24; // design px
export const EXIT_LIFT = -16; // design px

export const MIN_LOADER_MS = 1500;
export const LOADER_TIMEOUT_MS = 8000;
export const BURN_MS = 1150;
export const INTRO_AT_MS = 760;

export const PILL_BLUR = 16; // CSS px
export const CARD_BLUR = 24; // CSS px

/** Scroll length per unit of chapter weight, in vh (plus one screen for the pinned stage). */
export const VH_PER_WEIGHT = 95;
/** Phones: a shorter scroll, so each swipe carries the cave further. */
export const VH_PER_WEIGHT_PHONE = 65;
/** Phones: share of a chapter's cave frames spent while it is on screen (the rest is the flight). */
export const PHONE_STATION_DRIFT = 0.2;

export const FONT_LOADS: Array<[font: string, text?: string]> = [
  ['400 1em "Instrument Sans"'],
  ['italic 400 1em "Instrument Serif"'],
  ['400 1em "Heebo"', 'אבג'],
  ['400 1em "Frank Ruhl Libre"', 'אבג'],
];

/**
 * The ice symbol in the final frame sways on its vertical axis while the contact
 * section is on screen; the cave around it stays still.
 * Geometry is in source-image pixels (1920x1080, y down), traced from the last frame.
 */
export const SWAY = {
  /** max turn either way, radians */
  amplitude: (30 * Math.PI) / 180,
  /** one full left-right-left swing, ms */
  periodMs: 6000,
  /** x of the vertical axis, and the y the perspective is centred on */
  pivot: { x: 962, y: 540 },
  /** perspective distance, px (smaller = stronger 3D) */
  focal: 1500,
  /** flat-top hexagon lobes: centres and apothem (centre to flat edge) */
  lobes: [
    { x: 962, y: 395 },
    { x: 856, y: 610 },
    { x: 1068, y: 610 },
  ],
  apothem: 106,
  /** extra px around the hexagons so the glowing rim moves with the symbol */
  margin: 8,
  /** offset of the ice's back face, px (its thickness shows on the right) */
  extrude: { x: 20, y: 4 },
};

/** Ring carousel: hold on each card, then turn to the next. */
export const RING = { holdMs: 2400, turnMs: 900, radius: 430, phoneRadius: 150 };
