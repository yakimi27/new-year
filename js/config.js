export const EVENTS = Object.freeze({
  VISITOR_ENTERED: "visitor:entered",
  INTRO_UNLOCKED: "intro:unlocked",
  SCROLL_PROGRESS: "stage:scroll-progress"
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
  STAGE_READY_SUFFIX: " | НОВОРІЧНА СЦЕНА АКТИВНА ]",
  BLAST_GREETING_FULL: "Вітаю з новим роком!",
  BLAST_GREETING_LINE_1: "Вітаю з",
  BLAST_GREETING_LINE_2: "новим роком!",
  PERSONAL_SUBLINE_PREFIX: "~ Зі святом, ",
  PERSONAL_SUBLINE_SUFFIX: "! ~",
  SCROLL_CUE_WIDE: "* ~ [ v ГОРТАЙ ВНИЗ v ] ~ *",
  SCROLL_CUE_COMPACT: "[ v ГОРТАЙ ВНИЗ v ]",
  SCROLL_CUE_SOFT_WIDE: ". ~ [ v ГОРТАЙ ВНИЗ v ] ~ .",
  SCROLL_CUE_SOFT_COMPACT: "[ . ГОРТАЙ ВНИЗ . ]"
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

export const INTRO_CONFIG = Object.freeze({
  PRELUDE_END: 1.0,
  REVEAL_END: 2.4,
  MORPH_END: 3.2,
  BLAST_END: 5.4,
  MORPH_SNAP_RATIO: 0.56,
  GREETING_START_RATIO: 0.2,
  GREETING_LOCK_RATIO: 0.68,
  REDUCED_MOTION_TIME_SCALE: 1.35,
  LARGE_DIGIT_MIN_COLS: 72,
  LARGE_DIGIT_MIN_ROWS: 34,
  SINGLE_LINE_GREETING_MIN_COLS: 68,
  SCROLL_FADE_END: 0.14,
  Z_SHOCKWAVE: 42,
  Z_BORDER_RIPPLE: 48,
  Z_ORNAMENT: 56,
  Z_DIGITS: 62,
  Z_SPARKS: 68,
  Z_SCROLL_CUE: 74
});

export const FRAME_CONFIG = Object.freeze({
  MAX_DELTA_SECONDS: 0.05,
  INITIAL_DELTA_SECONDS: 0.016
});

export const SCROLL_CONFIG = Object.freeze({
  SMOOTHING_RATE: 13.5,
  REDUCED_MOTION_SMOOTHING_RATE: 24,
  SNAP_EPSILON: 0.00035
});

export const TREE_CONFIG = Object.freeze({
  ROTATION_SPEED_RAD: 0.44,
  REDUCED_MOTION_ROTATION_RAD: 0.18,
  CAMERA_DISTANCE: 4.2,
  PERSPECTIVE_STRENGTH: 0.52,
  DEPTH_SCALE_Z: 16,
  TIER_COUNT: 6,
  SNOW_ANGLE_SECTORS: 36,
  GIFT_COUNT: 3,
  TRUNK_START: 0.01,
  TRUNK_END: 0.18,
  TIERS_START: 0.18,
  TIERS_END: 0.58,
  GARLAND_START: 0.58,
  GARLAND_END: 0.72,
  BAUBLES_START: 0.63,
  BAUBLES_END: 0.77,
  STAR_START: 0.73,
  STAR_END: 0.8,
  GIFTS_START: 0.8,
  GIFTS_END: 0.98
});
