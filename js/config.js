export const EVENTS = Object.freeze({
  VISITOR_ENTERED: "visitor:entered"
});

export const DOM_IDS = Object.freeze({
  SCROLL_TRACK: "scroll-track",
  STAGE_VIEWPORT: "stage-viewport",
  ASCII_STAGE: "ascii-stage",
  SIRI_EDGE_AURA: "siri-edge-aura",
  STAGE_STATUS_BADGE: "stage-status-badge",
  ENTRY_MODAL: "entry-modal",
  ENTRY_FORM: "entry-form",
  ENTRY_INPUT_SHELL: "entry-input-shell",
  VISITOR_NAME_INPUT: "visitor-name-input",
  ENTRY_ERROR: "entry-error",
  WISH_MODAL: "wish-modal",
  WISH_MODAL_TITLE: "wish-modal-title",
  WISH_MODAL_HEADLINE: "wish-modal-headline",
  WISH_MODAL_BODY: "wish-modal-body",
  WISH_MODAL_CLOSE: "wish-modal-close"
});

export const UI_COPY_UK = Object.freeze({
  EMPTY_NAME_ERROR: "[!] Будь ласка, введи своє ім'я літерами, щоб продовжити.",
  STAGE_READY_PREFIX: "[ ГІСТЬ: ",
  STAGE_READY_SUFFIX: " | НОВОРІЧНА СЦЕНА АКТИВНА ]"
});

export const VISITOR_MAX_LENGTH = 40;

export const COLOR_INDEX = Object.freeze({
  VOID: 0,
  FROST_PRIMARY: 1,
  SNOW_MID: 2,
  SNOW_DIM: 3,
  TRUNK_BROWN: 4,
  PINE_DEEP: 5,
  PINE_MID: 6,
  PINE_LIGHT: 7,
  GOLD_MUTED: 8,
  GOLD_BRIGHT: 9,
  CRANBERRY: 10,
  ICE_SILVER: 11,
  CANDLE_AMBER: 12,
  FROST_BRIGHT: 13
});

export const PALETTE = Object.freeze([
  "#000000",
  "#d5dbd7",
  "#8c9990",
  "#58635c",
  "#735032",
  "#1e4629",
  "#3e754c",
  "#5c946b",
  "#b39a69",
  "#d8b973",
  "#a84642",
  "#b8ced9",
  "#d49553",
  "#f2f5f3"
]);

export const GRID_CONFIG = Object.freeze({
  ASCII_MIN_CODE: 32,
  ASCII_MAX_CODE: 126,
  SPACE_CODE: 32,
  MOBILE_BREAKPOINT: 600,
  MOBILE_MIN_COLS: 48,
  MOBILE_MAX_COLS: 64,
  MOBILE_COL_DIVISOR: 6.8,
  MOBILE_MIN_FONT_PX: 9.5,
  MOBILE_MAX_FONT_PX: 14.5,
  DESKTOP_MIN_COLS: 90,
  DESKTOP_MAX_COLS: 150,
  DESKTOP_COL_DIVISOR: 9.4,
  DESKTOP_MIN_FONT_PX: 11,
  DESKTOP_MAX_FONT_PX: 22,
  MIN_TARGET_ROWS: 32,
  LINE_HEIGHT_RATIO: 1.24,
  MAX_DPR: 2,
  CLEAR_DEPTH: -10000,
  MAX_BANNER_LINES: 16,
  FONT_STACK: '"JetBrains Mono", "Fira Code", "Cascadia Mono", "Courier New", monospace'
});

export const SNOW_CONFIG = Object.freeze({
  MAX_POOL_SIZE: 420,
  MIN_ACTIVE_FLAKES: 56,
  DENSITY_PER_CELL: 0.042,
  BASE_WIND_COLS_PER_SEC: 0.42,
  REDUCED_MOTION_SPEED_SCALE: 0.45,
  FAR_DEPTH_LIMIT: 0.38,
  MID_DEPTH_LIMIT: 0.74,
  MIN_FALL_SPEED: 2.3,
  MAX_FALL_SPEED: 11.4,
  MIN_SWAY_AMP: 0.35,
  MAX_SWAY_AMP: 1.65,
  MIN_SWAY_FREQ: 0.75,
  MAX_SWAY_FREQ: 2.15,
  FAR_Z_MIN: -28,
  NEAR_Z_MAX: 32
});

export const FRAME_CONFIG = Object.freeze({
  MAX_DELTA_SECONDS: 0.05,
  INITIAL_DELTA_SECONDS: 0.016
});
