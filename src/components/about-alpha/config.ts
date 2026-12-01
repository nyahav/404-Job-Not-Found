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

export const FONT_LOADS: Array<[font: string, text?: string]> = [
  ['400 1em "Instrument Sans"'],
  ['italic 400 1em "Instrument Serif"'],
  ['400 1em "Heebo"', 'אבג'],
  ['400 1em "Frank Ruhl Libre"', 'אבג'],
];

/**
 * The ice symbol in the final frame spins while the contact section is on screen.
 * center: in texture UV (y up), radius: in image-height units.
 */
export const SPIN = {
  center: { x: 0.5, y: 0.526 },
  radius: 0.25,
  /** radians per second at full speed */
  speed: (Math.PI * 2) / 10,
};

/** Ring carousel: hold on each card, then turn to the next. */
export const RING = { holdMs: 2400, turnMs: 900, radius: 430, phoneRadius: 150 };
