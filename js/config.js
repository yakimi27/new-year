export const TREE_DETAIL_MODES = Object.freeze({
  STANDARD: "standard",
  ULTRA: "ultra"
});

export const ACTIVE_TREE_DETAIL_MODE = TREE_DETAIL_MODES.ULTRA;

export const EVENTS = Object.freeze({
  VISITOR_ENTERED: "visitor:entered",
  INTRO_UNLOCKED: "intro:unlocked",
  SCROLL_PROGRESS: "stage:scroll-progress",
  DETAIL_MODE_CHANGED: "tree:detail-mode",
  GIFT_OPENED: "gift:opened",
  WISH_MODAL_CLOSED: "gift:modal-closed",
  FINALE_UNLOCKED: "finale:unlocked",
  SANTA_SPEECH_DONE: "santa:speech-done",
  HEART_UNLOCKED: "heart:unlocked"
});

export const DOM_IDS = Object.freeze({
  SCROLL_TRACK: "scroll-track",
  STAGE_VIEWPORT: "stage-viewport",
  ASCII_STAGE: "ascii-stage",
  GIFT_HOTSPOTS: "gift-hotspots",
  SIRI_EDGE_AURA: "siri-edge-aura",
  STAGE_HUD: "stage-hud",
  STAGE_STATUS_BADGE: "stage-status-badge",
  ENTRY_MODAL: "entry-modal",
  ENTRY_FORM: "entry-form",
  ENTRY_INPUT_SHELL: "entry-input-shell",
  VISITOR_NAME_INPUT: "visitor-name-input",
  ENTRY_ERROR: "entry-error",
  WISH_MODAL: "wish-modal",
  WISH_MODAL_ART: "wish-modal-art",
  WISH_MODAL_RIBBON: "wish-modal-ribbon",
  WISH_MODAL_TITLE: "wish-modal-title",
  WISH_MODAL_HEADLINE: "wish-modal-headline",
  WISH_MODAL_BODY: "wish-modal-body",
  WISH_MODAL_META: "wish-modal-meta",
  WISH_MODAL_CLOSE: "wish-modal-close",
  SANTA_BUBBLE: "santa-bubble",
  SANTA_CARD_3D: "santa-card-3d",
  SANTA_SHADOW_FRAME: "santa-shadow-frame",
  SANTA_AMBIENT_BACK: "santa-ambient-back",
  SANTA_AMBIENT_FRONT: "santa-ambient-front",
  SANTA_SPEECH_TEXT: "santa-speech-text",
  SANTA_SPEECH_STATUS: "santa-speech-status"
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
  SCROLL_CUE_SOFT_COMPACT: "[ . ГОРТАЙ ВНИЗ . ]",
  GIFT_PROMPT_WIDE: "* ~ [ Натисни на подарунок під ялинкою ] ~ *",
  GIFT_PROMPT_MEDIUM: "[ Натисни на подарунок під ялинкою ]",
  GIFT_PROMPT_COMPACT: "[ Натисни на подарунок ]",
  GIFT_PROMPT_OPEN_PREFIX: "* ~ [ Відкрити подарунок #",
  GIFT_PROMPT_REOPEN_PREFIX: "* ~ [ Перечитати подарунок #",
  GIFT_PROMPT_ACTIVE_SUFFIX: " ] ~ *",
  GIFT_PROMPT_COMPACT_ACTIVE_PREFIX: "[ Подарунок #",
  GIFT_PROMPT_COMPACT_ACTIVE_SUFFIX: " ]",
  GIFT_HOTSPOT_ARIA_PREFIX: "Відкрити подарунок №",
  GIFT_HOTSPOT_ARIA_SUFFIX: " під ялинкою",
  GIFT_HOTSPOT_OPENED_SUFFIX: " (вже відкрито)",
  WISH_META_PROGRESS_PREFIX: "~ Відкрито подарунків під ялинкою: ",
  WISH_META_PROGRESS_SEP: " з ",
  WISH_META_PROGRESS_SUFFIX: " ~",
  WISH_META_ALL_OPENED: "* ~ Усі подарунки під ялинкою відкрито! ~ *",
  SANTA_SPEECH_TEXT:
    "Щасливого нового року! Я щиро і від душі бажаю тобі тільки найкращого!",
  FINALE_SCROLL_CUE_WIDE: "* ~ [ v ГОРТАЙ ВНИЗ ДО СЮРПРИЗУ v ] ~ *",
  FINALE_SCROLL_CUE_COMPACT: "[ v ГОРТАЙ ДО СЮРПРИЗУ v ]",
  HEART_SCROLL_CUE: "* ~ [ v хммм v ] ~ *",
  HEART_TAP_HINT: "* ~ [ Натисни на серце ] ~ *",
  HEART_TAP_HINT_COMPACT: "[ Натисни на серце ]",
  SANTA_SPEAKER_TAG: "~ * [ артем швепс йоу ] * ~"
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

export const MATERIAL_CONFIG = Object.freeze({
  BASE_OFFSET: 14,
  SHADE_STEPS: 12,
  PINE: 0,
  BARK: 1,
  GARLAND: 2,
  RED_ORNAMENT: 3,
  AMBER_ORNAMENT: 4,
  SILVER_ORNAMENT: 5,
  STAR_GOLD: 6,
  SNOW_SURFACE: 7,
  SANTA_SKIN: 8,
  SANTA_HAT: 9,
  SANTA_BEARD: 10,
  SANTA_CHEEK: 11,
  SANTA_MOUTH: 12,
  SANTA_EYE: 13
});

function toHexByte(channel) {
  const clamped = Math.max(0, Math.min(255, Math.round(channel)));
  return clamped.toString(16).padStart(2, "0");
}

function buildShadeRamp(stops) {
  const steps = MATERIAL_CONFIG.SHADE_STEPS;
  const out = [];
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    let segIdx = 0;
    while (segIdx < stops.length - 2 && t > stops[segIdx + 1][0]) {
      segIdx += 1;
    }
    const left = stops[segIdx];
    const right = stops[segIdx + 1];
    const span = Math.max(1e-5, right[0] - left[0]);
    const localT = Math.max(0, Math.min(1, (t - left[0]) / span));
    const r = left[1] + (right[1] - left[1]) * localT;
    const g = left[2] + (right[2] - left[2]) * localT;
    const b = left[3] + (right[3] - left[3]) * localT;
    out.push(`#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`);
  }
  return out;
}

const BASE_PALETTE = [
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
];

const MATERIAL_RAMPS = [
  buildShadeRamp([
    [0.0, 9, 25, 14],
    [0.36, 24, 68, 38],
    [0.72, 58, 130, 80],
    [0.9, 114, 182, 132],
    [1.0, 184, 228, 194]
  ]),
  buildShadeRamp([
    [0.0, 24, 15, 9],
    [0.42, 74, 47, 27],
    [0.78, 132, 89, 54],
    [1.0, 196, 148, 99]
  ]),
  buildShadeRamp([
    [0.0, 52, 36, 13],
    [0.4, 138, 104, 44],
    [0.76, 218, 182, 102],
    [1.0, 250, 242, 214]
  ]),
  buildShadeRamp([
    [0.0, 44, 10, 12],
    [0.42, 128, 28, 30],
    [0.78, 202, 58, 54],
    [0.92, 236, 132, 124],
    [1.0, 250, 220, 214]
  ]),
  buildShadeRamp([
    [0.0, 48, 26, 10],
    [0.42, 136, 78, 32],
    [0.78, 216, 146, 74],
    [1.0, 250, 232, 198]
  ]),
  buildShadeRamp([
    [0.0, 26, 38, 46],
    [0.42, 88, 116, 132],
    [0.78, 174, 204, 219],
    [1.0, 244, 250, 252]
  ]),
  buildShadeRamp([
    [0.0, 68, 50, 18],
    [0.38, 168, 134, 62],
    [0.74, 232, 202, 124],
    [1.0, 252, 249, 236]
  ]),
  buildShadeRamp([
    [0.0, 40, 48, 46],
    [0.42, 112, 126, 122],
    [0.78, 196, 208, 204],
    [1.0, 244, 248, 246]
  ]),
  buildShadeRamp([
    [0.0, 96, 58, 42],
    [0.32, 182, 126, 96],
    [0.64, 232, 180, 146],
    [0.88, 248, 212, 184],
    [1.0, 255, 238, 222]
  ]),
  buildShadeRamp([
    [0.0, 74, 14, 16],
    [0.34, 158, 30, 30],
    [0.68, 214, 52, 46],
    [0.9, 238, 96, 82],
    [1.0, 252, 176, 158]
  ]),
  buildShadeRamp([
    [0.0, 92, 102, 106],
    [0.32, 166, 178, 182],
    [0.64, 222, 230, 232],
    [0.88, 245, 249, 250],
    [1.0, 255, 255, 255]
  ]),
  buildShadeRamp([
    [0.0, 112, 46, 42],
    [0.36, 192, 92, 82],
    [0.72, 236, 138, 124],
    [1.0, 252, 198, 184]
  ]),
  buildShadeRamp([
    [0.0, 18, 6, 8],
    [0.42, 78, 20, 22],
    [0.78, 154, 48, 48],
    [1.0, 206, 96, 90]
  ]),
  buildShadeRamp([
    [0.0, 12, 20, 26],
    [0.34, 48, 98, 124],
    [0.66, 118, 184, 214],
    [0.88, 226, 242, 248],
    [1.0, 255, 255, 255]
  ])
];

export const PALETTE = Object.freeze([
  ...BASE_PALETTE,
  ...MATERIAL_RAMPS.flat()
]);

export function getMaterialColorIndex(materialId, luminance) {
  const lum = luminance <= 0 ? 0 : luminance >= 1 ? 1 : luminance;
  const step = Math.min(
    MATERIAL_CONFIG.SHADE_STEPS - 1,
    Math.floor(lum * MATERIAL_CONFIG.SHADE_STEPS)
  );
  return (
    MATERIAL_CONFIG.BASE_OFFSET +
    materialId * MATERIAL_CONFIG.SHADE_STEPS +
    step
  );
}

export const GRID_PRESETS = Object.freeze({
  [TREE_DETAIL_MODES.STANDARD]: Object.freeze({
    MOBILE_MIN_COLS: 72,
    MOBILE_MAX_COLS: 98,
    MOBILE_COL_DIVISOR: 4.7,
    MOBILE_MIN_FONT_PX: 7.5,
    MOBILE_MAX_FONT_PX: 10.5,
    DESKTOP_MIN_COLS: 132,
    DESKTOP_MAX_COLS: 228,
    DESKTOP_COL_DIVISOR: 6.4,
    DESKTOP_MIN_FONT_PX: 8.5,
    DESKTOP_MAX_FONT_PX: 13.5,
    MIN_TARGET_ROWS: 62,
    LINE_HEIGHT_RATIO: 1.18
  }),
  [TREE_DETAIL_MODES.ULTRA]: Object.freeze({
    MOBILE_MIN_COLS: 84,
    MOBILE_MAX_COLS: 114,
    MOBILE_COL_DIVISOR: 4.1,
    MOBILE_MIN_FONT_PX: 6.8,
    MOBILE_MAX_FONT_PX: 9.4,
    DESKTOP_MIN_COLS: 162,
    DESKTOP_MAX_COLS: 274,
    DESKTOP_COL_DIVISOR: 5.3,
    DESKTOP_MIN_FONT_PX: 7.4,
    DESKTOP_MAX_FONT_PX: 11.6,
    MIN_TARGET_ROWS: 76,
    LINE_HEIGHT_RATIO: 1.15
  })
});

export const GRID_CONFIG = Object.freeze({
  ASCII_MIN_CODE: 32,
  ASCII_MAX_CODE: 126,
  SPACE_CODE: 32,
  MOBILE_BREAKPOINT: 600,
  COMPACT_LANDSCAPE_MAX_HEIGHT: 500,
  COMPACT_LANDSCAPE_MAX_WIDTH: 960,
  COMPACT_LANDSCAPE_MIN_COLS: 108,
  COMPACT_LANDSCAPE_MAX_COLS: 156,
  COMPACT_LANDSCAPE_COL_DIVISOR: 5.8,
  COMPACT_LANDSCAPE_TARGET_ROWS: 38,
  MOBILE_MIN_COLS: 84,
  MOBILE_MAX_COLS: 114,
  MOBILE_COL_DIVISOR: 4.1,
  MOBILE_MIN_FONT_PX: 6.8,
  MOBILE_MAX_FONT_PX: 9.4,
  DESKTOP_MIN_COLS: 162,
  DESKTOP_MAX_COLS: 274,
  DESKTOP_COL_DIVISOR: 5.3,
  DESKTOP_MIN_FONT_PX: 7.4,
  DESKTOP_MAX_FONT_PX: 11.6,
  MIN_TARGET_ROWS: 76,
  LINE_HEIGHT_RATIO: 1.15,
  MAX_DPR: 2,
  CLEAR_DEPTH: -10000,
  MAX_BANNER_LINES: 16,
  FONT_STACK: '"JetBrains Mono", "Fira Code", "Cascadia Mono", "Courier New", monospace'
});

export const SNOW_CONFIG = Object.freeze({
  MAX_POOL_SIZE: 520,
  MIN_ACTIVE_FLAKES: 72,
  DENSITY_PER_CELL: 0.015,
  BASE_WIND_COLS_PER_SEC: 0.65,
  REDUCED_MOTION_SPEED_SCALE: 0.45,
  FAR_DEPTH_LIMIT: 0.38,
  MID_DEPTH_LIMIT: 0.74,
  MIN_FALL_SPEED: 3.8,
  MAX_FALL_SPEED: 17.5,
  MIN_SWAY_AMP: 0.45,
  MAX_SWAY_AMP: 2.3,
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
  DOUBLE_SCALE_DIGIT_MIN_COLS: 144,
  DOUBLE_SCALE_DIGIT_MIN_ROWS: 56,
  SINGLE_LINE_GREETING_MIN_COLS: 88,
  SCROLL_FADE_END: 0.14,
  Z_SHOCKWAVE: 42,
  Z_BORDER_RIPPLE: 48,
  Z_ORNAMENT: 56,
  Z_DIGITS: 62,
  Z_SPARKS: 68,
  Z_SCROLL_CUE: 74,
  SEVEN_HIT_ID: 10,
  SEVEN_SPIN_CLICK: 5,
  MORPH_AUDIO_SRC: "./audio/six-seven.mp3",
  MORPH_AUDIO_VOLUME: 0.9
});

export const FRAME_CONFIG = Object.freeze({
  MAX_DELTA_SECONDS: 0.05,
  INITIAL_DELTA_SECONDS: 0.016,
  ROLLING_WINDOW_FRAMES: 36,
  WARMUP_FRAMES: 8,
  SUSTAINED_FRAME_BUDGET_MS: 24,
  OVER_BUDGET_TRIGGER_FRAMES: 24,
  MAX_MONITORED_DELTA_MS: 200,
  CLAMPED_SAMPLE_DELTA_MS: 75,
  ADAPTIVE_SNOW_SCALE: 0.65
});

export const SCROLL_CONFIG = Object.freeze({
  SMOOTHING_RATE: 13.5,
  REDUCED_MOTION_SMOOTHING_RATE: 24,
  SNAP_EPSILON: 0.00035
});

export const TREE_CONFIG = Object.freeze({
  ASCII_RAMP:
    " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  ROTATION_SPEED_RAD: 0.42,
  REDUCED_MOTION_ROTATION_RAD: 0.16,
  CAMERA_PITCH: -0.22,
  CAMERA_ROLL_AMP: 0.022,
  CAMERA_DISTANCE: 4.85,
  FOV_FACTOR: 0.94,
  DEPTH_SCALE_Z: 14.5,
  TIER_COUNT: 8,
  ULTRA_TIER_COUNT: 11,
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

export const GIFT_UI_CONFIG = Object.freeze({
  MIN_TOUCH_TARGET_PX: 48,
  COARSE_HIT_PAD_PX: 12,
  FINE_HIT_PAD_PX: 4,
  MAX_TAP_DRIFT_PX: 14,
  DEDUPE_CLICK_WINDOW_MS: 450,
  PROMPT_REVEAL_START: 0.83,
  PROMPT_REVEAL_END: 0.93,
  BURST_DURATION_SEC: 0.62,
  Z_GIFT_OVERLAY: 38,
  MODAL_HIDE_MS: 240
});

export const FINALE_CONFIG = Object.freeze({
  BASE_TRACK_DVH: 450,
  FINALE_TRACK_DVH: 680,
  HEART_TRACK_DVH: 910,
  TREE_FADE_START: 0.0,
  TREE_FADE_END: 0.35,
  GIFT_HIDE_PROGRESS: 0.05,
  HEAD_EMERGE_START: 0.18,
  HEAD_EMERGE_END: 0.56,
  SPEECH_TRIGGER_PROGRESS: 0.68,
  SPEECH_HIDE_PROGRESS: 0.6,
  MAX_YAW_RAD: 0.38,
  MAX_PITCH_RAD: 0.24,
  HEAD_DAMP_RATE: 6.8,
  PUPIL_DAMP_RATE: 11.5,
  PUPIL_MAX_OFFSET_X: 0.055,
  PUPIL_MAX_OFFSET_Y: 0.042,
  IDLE_GAZE_SPEED: 0.55,
  CHAR_INTERVAL_SEC: 0.046,
  SPACE_INTERVAL_SEC: 0.075,
  PUNCT_PAUSE_SEC: 0.16,
  MOUTH_SMOOTH_RATE: 18.0,
  Z_SANTA_BASE: 10
});

export const HEART_CONFIG = Object.freeze({
  SANTA_FADE_START: 0.0,
  SANTA_FADE_END: 0.36,
  RISE_START: 0.2,
  RISE_END: 0.88,
  HINT_REVEAL_START: 0.78,
  HINT_REVEAL_END: 0.94,
  ROTATION_SPEED_RAD: 0.85,
  REDUCED_MOTION_ROTATION_RAD: 0.28,
  SPIN_KICK_RAD: 8.5,
  MORPH_DURATION_SEC: 0.52,
  BURST_DURATION_SEC: 0.65,
  Z_HEART_BASE: 24,
  HIT_ID: 9
});
