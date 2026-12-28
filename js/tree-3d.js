import { COLOR_INDEX, GRID_CONFIG, TREE_CONFIG } from "./config.js";

const TWO_PI = Math.PI * 2;

const CODE_SPACE = 32;
const CODE_HASH = 35;
const CODE_PERCENT = 37;
const CODE_AMP = 38;
const CODE_APOSTROPHE = 39;
const CODE_STAR = 42;
const CODE_PLUS = 43;
const CODE_DASH = 45;
const CODE_DOT = 46;
const CODE_SLASH = 47;
const CODE_ZERO = 48;
const CODE_COLON = 58;
const CODE_EQUAL = 61;
const CODE_AT = 64;
const CODE_H = 72;
const CODE_BACKSLASH = 92;
const CODE_CARET = 94;
const CODE_PIPE = 124;
const CODE_TILDE = 126;
const CODE_LOWER_O = 111;

const SNOW_CAP_GLYPHS = new Uint16Array([CODE_DOT, CODE_TILDE, CODE_STAR]);

const TIER_SPECS = Object.freeze([
  Object.freeze({
    yBottom: 0.14,
    yTop: 0.34,
    rBottom: 1.0,
    rTop: 0.33,
    lobes: 9,
    phase: 0.2,
    revealStart: 0.18,
    revealEnd: 0.265
  }),
  Object.freeze({
    yBottom: 0.285,
    yTop: 0.465,
    rBottom: 0.84,
    rTop: 0.27,
    lobes: 8,
    phase: 0.85,
    revealStart: 0.245,
    revealEnd: 0.33
  }),
  Object.freeze({
    yBottom: 0.415,
    yTop: 0.585,
    rBottom: 0.69,
    rTop: 0.21,
    lobes: 8,
    phase: 1.55,
    revealStart: 0.31,
    revealEnd: 0.395
  }),
  Object.freeze({
    yBottom: 0.535,
    yTop: 0.695,
    rBottom: 0.54,
    rTop: 0.15,
    lobes: 7,
    phase: 2.3,
    revealStart: 0.375,
    revealEnd: 0.46
  }),
  Object.freeze({
    yBottom: 0.645,
    yTop: 0.82,
    rBottom: 0.39,
    rTop: 0.085,
    lobes: 6,
    phase: 3.05,
    revealStart: 0.44,
    revealEnd: 0.52
  }),
  Object.freeze({
    yBottom: 0.76,
    yTop: 0.965,
    rBottom: 0.25,
    rTop: 0.015,
    lobes: 5,
    phase: 3.8,
    revealStart: 0.5,
    revealEnd: 0.58
  })
]);

const COMPACT_GIFT_ART = Object.freeze([
  Object.freeze({
    id: 1,
    boxColor: COLOR_INDEX.CRANBERRY,
    ribbonColor: COLOR_INDEX.GOLD_BRIGHT,
    revealStart: 0.8,
    revealEnd: 0.88,
    offsetRatioX: -0.78,
    rowOffset: 0,
    zBase: 22.5,
    closedLines: Object.freeze([
      "  _~*_   ",
      "+=======+",
      "|| [o] ||",
      "+=======+"
    ]),
    openedLines: Object.freeze([
      " * \\ / * ",
      "+==   ==+",
      "|| [o] ||",
      "+=======+"
    ])
  }),
  Object.freeze({
    id: 2,
    boxColor: COLOR_INDEX.GOLD_MUTED,
    ribbonColor: COLOR_INDEX.FROST_BRIGHT,
    revealStart: 0.85,
    revealEnd: 0.93,
    offsetRatioX: 0,
    rowOffset: 1,
    zBase: 24.5,
    closedLines: Object.freeze([
      "  .*~*.  ",
      "+-------+",
      "|   |   |",
      "|---@---|",
      "|_______|"
    ]),
    openedLines: Object.freeze([
      " * \\*/ * ",
      "+--   --+",
      "|   *   |",
      "|---@---|",
      "|_______|"
    ])
  }),
  Object.freeze({
    id: 3,
    boxColor: COLOR_INDEX.PINE_LIGHT,
    ribbonColor: COLOR_INDEX.CANDLE_AMBER,
    revealStart: 0.9,
    revealEnd: 0.98,
    offsetRatioX: 0.78,
    rowOffset: 0,
    zBase: 22.5,
    closedLines: Object.freeze([
      "  _~+~_  ",
      "+-------+",
      "|  [0]  |",
      "|_______|"
    ]),
    openedLines: Object.freeze([
      " * \\ / * ",
      "+--   --+",
      "|  [0]  |",
      "|_______|"
    ])
  })
]);

const WIDE_GIFT_ART = Object.freeze([
  Object.freeze({
    id: 1,
    boxColor: COLOR_INDEX.CRANBERRY,
    ribbonColor: COLOR_INDEX.GOLD_BRIGHT,
    revealStart: 0.8,
    revealEnd: 0.88,
    offsetRatioX: -0.82,
    rowOffset: 0,
    zBase: 22.5,
    closedLines: Object.freeze([
      "   _~*~_   ",
      "+=========+",
      "||   |   ||",
      "||--[o]--||",
      "+=========+"
    ]),
    openedLines: Object.freeze([
      "  * \\ / *  ",
      "+===   ===+",
      "||   *   ||",
      "||--[o]--||",
      "+=========+"
    ])
  }),
  Object.freeze({
    id: 2,
    boxColor: COLOR_INDEX.GOLD_MUTED,
    ribbonColor: COLOR_INDEX.FROST_BRIGHT,
    revealStart: 0.85,
    revealEnd: 0.93,
    offsetRatioX: 0,
    rowOffset: 1,
    zBase: 24.5,
    closedLines: Object.freeze([
      "   .*~*.   ",
      "+---------+",
      "|    |    |",
      "|----@----|",
      "|_________|"
    ]),
    openedLines: Object.freeze([
      "  * \\*/ *  ",
      "+---   ---+",
      "|    *    |",
      "|----@----|",
      "|_________|"
    ])
  }),
  Object.freeze({
    id: 3,
    boxColor: COLOR_INDEX.ICE_SILVER,
    ribbonColor: COLOR_INDEX.CANDLE_AMBER,
    revealStart: 0.9,
    revealEnd: 0.98,
    offsetRatioX: 0.82,
    rowOffset: 0,
    zBase: 22.5,
    closedLines: Object.freeze([
      "   _~+~_   ",
      "+---------+",
      "|   [0]   |",
      "|   ___   |",
      "+---------+"
    ]),
    openedLines: Object.freeze([
      "  * \\ / *  ",
      "+---   ---+",
      "|   [0]   |",
      "|   ___   |",
      "+---------+"
    ])
  })
]);

function clamp(value, min, max) {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}

function lerp(start, end, t) {
  return start + (end - start) * t;
}

function smoothstep(edge0, edge1, x) {
  if (edge1 <= edge0) {
    return x < edge0 ? 0 : 1;
  }
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t) {
  const clamped = clamp(t, 0, 1);
  const inv = 1 - clamped;
  return 1 - inv * inv * inv;
}

function deterministicUnit(index, salt) {
  let n = (index * 747796405 + salt * 2891336453 + 277803737) | 0;
  n = ((n >>> 16) ^ n) * 73244475;
  n = (n >>> 16) ^ n;
  return (n >>> 0) / 4294967295;
}

function isRibbonGlyphCode(code) {
  return (
    code === CODE_STAR ||
    code === CODE_TILDE ||
    code === CODE_AT ||
    code === CODE_LOWER_O ||
    code === CODE_ZERO ||
    code === 91 ||
    code === 93 ||
    code === CODE_DOT
  );
}

function createGiftBoundSlot(id) {
  return {
    id,
    visible: false,
    progress: 0,
    minCol: 0,
    maxCol: 0,
    minRow: 0,
    maxRow: 0,
    centerCol: 0,
    centerRow: 0
  };
}

export class AsciiTree3D {
  constructor() {
    this.angleY = 0.35;
    this.elapsed = 0;
    this.scrollProgress = 0;
    this.reducedMotion = false;

    this.hoveredGiftId = 0;
    this.openedGiftMask = 0;

    this.tierCount = TREE_CONFIG.TIER_COUNT;
    this.angleSectors = TREE_CONFIG.SNOW_ANGLE_SECTORS;

    this.snowCap = Array.from(
      { length: this.tierCount },
      () => new Uint8Array(this.angleSectors)
    );
    this.snowGlyph = Array.from(
      { length: this.tierCount },
      () => new Uint16Array(this.angleSectors)
    );
    this.tierWasActive = new Uint8Array(this.tierCount);

    this.collisionCapacity = 0;
    this.lastCols = 0;
    this.lastRows = 0;
    this.upperBranchSlotByCell = new Int16Array(0);
    this.upperBranchZByCell = new Float32Array(0);

    this.layout = {
      cols: 0,
      rows: 0,
      centerCol: 0,
      apexRow: 0,
      groundRow: 0,
      treeSpanRows: 0,
      maxRadiusCols: 0,
      cellAspect: 2
    };

    this.giftBounds = [
      createGiftBoundSlot(1),
      createGiftBoundSlot(2),
      createGiftBoundSlot(3)
    ];

    this.baubleCount = 30;
    this.baubleTier = new Uint8Array(this.baubleCount);
    this.baubleSlopeT = new Float32Array(this.baubleCount);
    this.baubleAngle = new Float32Array(this.baubleCount);
    this.baublePhase = new Float32Array(this.baubleCount);
    this.baubleOrder = new Float32Array(this.baubleCount);
    this.baubleGlyph = new Uint16Array(this.baubleCount);
    this.baubleColor = new Uint8Array(this.baubleCount);
    this.seedBaubles();

    this.handleSnowflakeCollision = this.handleSnowflakeCollision.bind(this);
  }

  seedBaubles() {
    const baubleColors = [
      COLOR_INDEX.CRANBERRY,
      COLOR_INDEX.GOLD_BRIGHT,
      COLOR_INDEX.ICE_SILVER,
      COLOR_INDEX.CANDLE_AMBER,
      COLOR_INDEX.FROST_BRIGHT
    ];
    const baubleGlyphs = [CODE_LOWER_O, CODE_AT, CODE_ZERO, CODE_STAR];

    let index = 0;
    const perTierCounts = [7, 6, 5, 5, 4, 3];

    for (let t = 0; t < this.tierCount; t += 1) {
      const countInTier = perTierCounts[t];
      const spec = TIER_SPECS[t];

      for (let k = 0; k < countInTier && index < this.baubleCount; k += 1) {
        const lobeIdx = Math.floor((k / countInTier) * spec.lobes);
        const jitter = (deterministicUnit(index, 11) - 0.5) * 0.28;
        const baseTheta = ((lobeIdx * TWO_PI) / spec.lobes) - spec.phase / spec.lobes + jitter;
        const wrappedTheta = ((baseTheta % TWO_PI) + TWO_PI) % TWO_PI;

        this.baubleTier[index] = t;
        this.baubleSlopeT[index] = lerp(0.54, 0.89, deterministicUnit(index, 23));
        this.baubleAngle[index] = wrappedTheta;
        this.baublePhase[index] = deterministicUnit(index, 37) * TWO_PI;
        this.baubleOrder[index] = clamp(
          (t + k / countInTier) / this.tierCount * 0.88,
          0,
          0.95
        );
        this.baubleGlyph[index] =
          baubleGlyphs[(index + t) % baubleGlyphs.length];
        this.baubleColor[index] =
          baubleColors[(index * 3 + t) % baubleColors.length];
        index += 1;
      }
    }
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setScrollProgress(progress) {
    this.scrollProgress = clamp(Number(progress) || 0, 0, 1);
  }

  setHoveredGiftId(giftId) {
    this.hoveredGiftId = Number(giftId) || 0;
  }

  markGiftOpened(giftId) {
    const id = Number(giftId) || 0;
    if (id >= 1 && id <= TREE_CONFIG.GIFT_COUNT) {
      this.openedGiftMask |= 1 << id;
    }
  }

  isGiftOpened(giftId) {
    const id = Number(giftId) || 0;
    if (id < 1 || id > TREE_CONFIG.GIFT_COUNT) {
      return false;
    }
    return (this.openedGiftMask & (1 << id)) !== 0;
  }

  getGiftBounds() {
    return this.giftBounds;
  }

  resetSnowAccumulation() {
    for (let t = 0; t < this.tierCount; t += 1) {
      this.snowCap[t].fill(0);
    }
  }

  getAccumulatedSnowCount() {
    let count = 0;
    for (let t = 0; t < this.tierCount; t += 1) {
      const row = this.snowCap[t];
      for (let s = 0; s < this.angleSectors; s += 1) {
        count += row[s];
      }
    }
    return count;
  }

  update(dt) {
    if (dt <= 0) {
      return;
    }
    this.elapsed += dt;
    const omega = this.reducedMotion
      ? TREE_CONFIG.REDUCED_MOTION_ROTATION_RAD
      : TREE_CONFIG.ROTATION_SPEED_RAD;
    this.angleY += omega * dt;
    if (this.angleY >= TWO_PI) {
      this.angleY -= TWO_PI;
    }
  }

  ensureCollisionBuffers(cols, rows) {
    const total = cols * rows;
    this.lastCols = cols;
    this.lastRows = rows;

    if (total !== this.collisionCapacity) {
      this.upperBranchSlotByCell = new Int16Array(total);
      this.upperBranchZByCell = new Float32Array(total);
      this.collisionCapacity = total;
    }

    this.upperBranchSlotByCell.fill(-1);
    this.upperBranchZByCell.fill(GRID_CONFIG.CLEAR_DEPTH);
  }

  computeLayout(renderer) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    const cellAspect =
      renderer.cellWidthCss > 0 && renderer.cellHeightCss > 0
        ? clamp(renderer.cellHeightCss / renderer.cellWidthCss, 1.4, 2.6)
        : 2;

    const topMargin = rows >= 40 ? 4 : rows >= 30 ? 3 : 2;
    const bottomMargin = rows >= 44 ? 6 : rows >= 32 ? 5 : 4;
    const apexRow = topMargin;
    const groundRow = Math.max(apexRow + 14, rows - bottomMargin);
    const treeSpanRows = groundRow - apexRow;

    const idealRadiusCols = Math.round(treeSpanRows * cellAspect * 0.35);
    const maxAllowedByWidth = Math.max(10, Math.floor(cols * 0.43));
    const maxRadiusCols = clamp(idealRadiusCols, 10, maxAllowedByWidth);

    const layout = this.layout;
    layout.cols = cols;
    layout.rows = rows;
    layout.centerCol = Math.floor(cols * 0.5);
    layout.apexRow = apexRow;
    layout.groundRow = groundRow;
    layout.treeSpanRows = treeSpanRows;
    layout.maxRadiusCols = maxRadiusCols;
    layout.cellAspect = cellAspect;
  }

  sampleTierPoint3D(tierIndex, slopeT, localTheta) {
    const spec = TIER_SPECS[tierIndex];
    const baseY = lerp(spec.yTop, spec.yBottom, slopeT);
    const baseConeR = lerp(spec.rTop, spec.rBottom, slopeT);
    const lobeWave = Math.cos(spec.lobes * localTheta + spec.phase);
    const fluteAmp = 0.035 + 0.125 * slopeT;
    const localR = baseConeR * (1 + fluteAmp * lobeWave);
    const droopY = baseY - lobeWave * 0.011 * slopeT;
    return {
      localR,
      y: droopY,
      lobeWave
    };
  }

  projectCol(rx, rz) {
    const persp =
      TREE_CONFIG.CAMERA_DISTANCE /
      (TREE_CONFIG.CAMERA_DISTANCE - rz * TREE_CONFIG.PERSPECTIVE_STRENGTH);
    return Math.round(
      this.layout.centerCol + rx * this.layout.maxRadiusCols * persp
    );
  }

  projectRow(y, rz) {
    const tiltShift = -rz * 0.38;
    return Math.round(
      this.layout.groundRow - y * this.layout.treeSpanRows + tiltShift
    );
  }

  handleSnowflakeCollision(col, row, flakeIndex, depth, flakeZ = 0) {
    if (
      this.scrollProgress < TREE_CONFIG.TIERS_START + 0.03 ||
      col < 0 ||
      col >= this.lastCols ||
      row < 0 ||
      row >= this.lastRows
    ) {
      return false;
    }

    if (depth < 0.2 || depth > 0.9) {
      return false;
    }

    const cellIndex = row * this.lastCols + col;
    const packedSlot = this.upperBranchSlotByCell[cellIndex];
    if (packedSlot < 0) {
      return false;
    }

    const branchZ = this.upperBranchZByCell[cellIndex];
    if (Number.isFinite(flakeZ) && Math.abs(flakeZ - branchZ) > 13.5) {
      return false;
    }

    const tierIndex = Math.floor(packedSlot / this.angleSectors);
    const sectorIndex = packedSlot - tierIndex * this.angleSectors;
    if (tierIndex < 0 || tierIndex >= this.tierCount) {
      return false;
    }

    const tierCap = this.snowCap[tierIndex];
    if (tierCap[sectorIndex] === 0) {
      tierCap[sectorIndex] = 1;
      this.snowGlyph[tierIndex][sectorIndex] =
        SNOW_CAP_GLYPHS[(flakeIndex + sectorIndex + tierIndex) % SNOW_CAP_GLYPHS.length];
      return true;
    }

    const neighborOffset = (flakeIndex & 1) === 0 ? 1 : -1;
    const neighborSector =
      (sectorIndex + neighborOffset + this.angleSectors) % this.angleSectors;
    if (tierCap[neighborSector] === 0) {
      tierCap[neighborSector] = 1;
      this.snowGlyph[tierIndex][neighborSector] =
        SNOW_CAP_GLYPHS[(flakeIndex + neighborSector) % SNOW_CAP_GLYPHS.length];
      return true;
    }

    return (flakeIndex & 3) === 0;
  }

  render(renderer) {
    if (!renderer) {
      return;
    }

    this.computeLayout(renderer);
    this.ensureCollisionBuffers(renderer.cols, renderer.rows);

    for (let g = 0; g < this.giftBounds.length; g += 1) {
      this.giftBounds[g].visible = false;
      this.giftBounds[g].progress = 0;
    }

    if (this.scrollProgress <= 0.004) {
      for (let t = 0; t < this.tierCount; t += 1) {
        if (this.tierWasActive[t] !== 0) {
          this.snowCap[t].fill(0);
          this.tierWasActive[t] = 0;
        }
      }
      return;
    }

    const cosA = Math.cos(this.angleY);
    const sinA = Math.sin(this.angleY);

    this.renderSnowGround(renderer, cosA, sinA);
    this.renderTrunk(renderer, cosA, sinA);
    this.renderNeedleTiers(renderer, cosA, sinA);
    this.renderAccumulatedSnowCaps(renderer, cosA, sinA);

    if (this.scrollProgress > TREE_CONFIG.GARLAND_START) {
      this.renderSpiralGarland(renderer, cosA, sinA);
    }
    if (this.scrollProgress > TREE_CONFIG.BAUBLES_START) {
      this.renderBaubles(renderer, cosA, sinA);
    }
    if (this.scrollProgress > TREE_CONFIG.STAR_START) {
      this.renderApexStar(renderer);
    }
    if (this.scrollProgress > TREE_CONFIG.GIFTS_START) {
      this.renderGifts(renderer);
    }
  }

  renderSnowGround(renderer, cosA, sinA) {
    const groundReveal = smoothstep(0.008, 0.1, this.scrollProgress);
    if (groundReveal <= 0.02) {
      return;
    }

    const maxRadius = this.layout.maxRadiusCols;
    const baseRow = this.layout.groundRow + 1;
    if (baseRow < 0 || baseRow >= this.layout.rows) {
      return;
    }

    const ringExtent = lerp(0.32, 1.16, groundReveal);
    const steps = Math.max(28, Math.round(maxRadius * 2.8));

    for (let i = 0; i < steps; i += 1) {
      const theta = (i / steps) * TWO_PI;
      const r = ringExtent * (0.65 + 0.35 * ((i * 7) % 5) * 0.25);
      const lx = Math.cos(theta) * r;
      const lz = Math.sin(theta) * r;
      const rx = lx * cosA + lz * sinA;
      const rz = -lx * sinA + lz * cosA;

      const col = this.projectCol(rx, rz * 0.4);
      const row = baseRow + (rz > 0.35 ? 1 : 0);
      if (row < 0 || row >= this.layout.rows) {
        continue;
      }

      const glyph =
        i % 5 === 0 ? CODE_TILDE : i % 3 === 0 ? CODE_DOT : CODE_APOSTROPHE;
      const color =
        rz > 0.2 ? COLOR_INDEX.SNOW_MID : COLOR_INDEX.SNOW_DIM;
      renderer.setCell(col, row, glyph, color, rz * 8 - 2);
    }
  }

  renderTrunk(renderer, cosA, sinA) {
    const trunkProgress = smoothstep(
      TREE_CONFIG.TRUNK_START,
      TREE_CONFIG.TRUNK_END,
      this.scrollProgress
    );
    if (trunkProgress <= 0.005) {
      return;
    }

    const maxY = 0.78 * easeOutCubic(trunkProgress);
    const baseRadius = clamp(2.15 / this.layout.maxRadiusCols, 0.085, 0.16);
    const vSteps = Math.max(12, Math.ceil(maxY * this.layout.treeSpanRows * 1.45));
    const angularSteps = 28;

    for (let v = 0; v <= vSteps; v += 1) {
      const y = (v / vSteps) * maxY;
      const rootFlare = y < 0.065 ? 1 + (1 - y / 0.065) * 0.48 : 1;
      const taper = 1 - y * 0.34;
      const localR = baseRadius * rootFlare * taper;

      for (let a = 0; a < angularSteps; a += 1) {
        const theta = (a / angularSteps) * TWO_PI;
        const lx = Math.cos(theta) * localR;
        const lz = Math.sin(theta) * localR;
        const rx = lx * cosA + lz * sinA;
        const rz = -lx * sinA + lz * cosA;

        const col = this.projectCol(rx, rz);
        const row = this.projectRow(y, rz * 0.35);
        if (col < 0 || col >= this.layout.cols || row < 0 || row >= this.layout.rows) {
          continue;
        }

        const edgeRatio = localR > 1e-4 ? rx / localR : 0;
        const barkRidge = Math.cos(theta * 4 + y * 5) > 0.28;

        let glyph = CODE_HASH;
        if (y < 0.055 && edgeRatio < -0.68) {
          glyph = CODE_SLASH;
        } else if (y < 0.055 && edgeRatio > 0.68) {
          glyph = CODE_BACKSLASH;
        } else if (Math.abs(edgeRatio) > 0.72) {
          glyph = CODE_PIPE;
        } else if (rz > 0.02 && barkRidge) {
          glyph = CODE_H;
        }

        const zOut = rz * TREE_CONFIG.DEPTH_SCALE_Z;
        renderer.setCell(col, row, glyph, COLOR_INDEX.TRUNK_BROWN, zOut);
      }
    }
  }

  renderNeedleTiers(renderer, cosA, sinA) {
    const cols = this.layout.cols;
    const rows = this.layout.rows;

    for (let t = 0; t < this.tierCount; t += 1) {
      const spec = TIER_SPECS[t];
      const tierProgress = smoothstep(
        spec.revealStart,
        spec.revealEnd,
        this.scrollProgress
      );

      if (tierProgress <= 0.01) {
        if (this.tierWasActive[t] !== 0) {
          this.snowCap[t].fill(0);
          this.tierWasActive[t] = 0;
        }
        continue;
      }

      this.tierWasActive[t] = 1;
      const easedReveal = easeOutCubic(tierProgress);
      const tierHeight = spec.yTop - spec.yBottom;
      const vSteps = Math.max(
        10,
        Math.ceil(tierHeight * this.layout.treeSpanRows * 1.65)
      );
      const aSteps = Math.max(
        42,
        Math.ceil(spec.rBottom * this.layout.maxRadiusCols * 6.8)
      );
      const canCollectSnow = tierProgress > 0.52;

      for (let v = 0; v <= vSteps; v += 1) {
        const slopeT = (v / vSteps) * easedReveal;
        const isLowerSkirt = v >= vSteps - 1;
        const isExposedShelf =
          canCollectSnow && slopeT >= 0.42 && slopeT <= 0.88;

        for (let a = 0; a < aSteps; a += 1) {
          const theta = (a / aSteps) * TWO_PI;
          const sample = this.sampleTierPoint3D(t, slopeT, theta);
          const lx = Math.cos(theta) * sample.localR;
          const lz = Math.sin(theta) * sample.localR;

          const rx = lx * cosA + lz * sinA;
          const rz = -lx * sinA + lz * cosA;

          const col = this.projectCol(rx, rz);
          const row = this.projectRow(sample.y, rz);
          if (col < 0 || col >= cols || row < 0 || row >= rows) {
            continue;
          }

          const invR = sample.localR > 1e-4 ? 1 / sample.localR : 1;
          const nx = rx * invR;
          const nz = rz * invR;
          const ribTangent = -Math.sin(spec.lobes * theta + spec.phase) * 0.28;
          const lightDot =
            nx * -0.4 + 0.34 + nz * 0.78 + ribTangent * 0.22;

          const zOut = rz * TREE_CONFIG.DEPTH_SCALE_Z;
          let colorIndex = COLOR_INDEX.PINE_MID;
          let glyph = CODE_STAR;

          if (rz < -0.14) {
            colorIndex = COLOR_INDEX.PINE_DEEP;
            glyph = sample.lobeWave > 0.2 ? CODE_PERCENT : CODE_PLUS;
          } else {
            if (nx < -0.74) {
              glyph = CODE_SLASH;
            } else if (nx > 0.74) {
              glyph = CODE_BACKSLASH;
            } else if (isLowerSkirt && sample.lobeWave > 0.35) {
              glyph = tierProgress < 0.96 ? CODE_STAR : CODE_CARET;
            } else if (sample.lobeWave > 0.55) {
              glyph = (v + a) % 3 === 0 ? CODE_STAR : CODE_CARET;
            } else if (lightDot > 0.58) {
              glyph = (a + t) % 2 === 0 ? CODE_STAR : CODE_PLUS;
            } else {
              glyph = (v + a) % 2 === 0 ? CODE_AMP : CODE_PERCENT;
            }

            if (tierProgress < 0.92 && isLowerSkirt) {
              colorIndex = COLOR_INDEX.PINE_LIGHT;
            } else if (lightDot > 0.72 || (sample.lobeWave > 0.62 && rz > 0.15)) {
              colorIndex = COLOR_INDEX.PINE_LIGHT;
            } else if (lightDot > 0.24) {
              colorIndex = COLOR_INDEX.PINE_MID;
            } else {
              colorIndex = COLOR_INDEX.PINE_DEEP;
            }
          }

          const wrote = renderer.setCell(col, row, glyph, colorIndex, zOut);

          if (wrote && isExposedShelf && rz >= -0.18) {
            const sectorIndex =
              Math.floor((theta / TWO_PI) * this.angleSectors) %
              this.angleSectors;
            const packedSlot = t * this.angleSectors + sectorIndex;
            const cellIdx = row * cols + col;

            if (zOut >= this.upperBranchZByCell[cellIdx]) {
              this.upperBranchSlotByCell[cellIdx] = packedSlot;
              this.upperBranchZByCell[cellIdx] = zOut;
            }

            if (row > 0) {
              const aboveIdx = (row - 1) * cols + col;
              if (zOut >= this.upperBranchZByCell[aboveIdx]) {
                this.upperBranchSlotByCell[aboveIdx] = packedSlot;
                this.upperBranchZByCell[aboveIdx] = zOut;
              }
            }
          }
        }
      }
    }
  }

  renderAccumulatedSnowCaps(renderer, cosA, sinA) {
    const cols = this.layout.cols;
    const rows = this.layout.rows;

    for (let t = 0; t < this.tierCount; t += 1) {
      if (this.tierWasActive[t] === 0) {
        continue;
      }

      const spec = TIER_SPECS[t];
      const tierProgress = smoothstep(
        spec.revealStart,
        spec.revealEnd,
        this.scrollProgress
      );
      if (tierProgress <= 0.52) {
        continue;
      }

      const tierCap = this.snowCap[t];
      const tierGlyphs = this.snowGlyph[t];

      for (let s = 0; s < this.angleSectors; s += 1) {
        if (tierCap[s] === 0) {
          continue;
        }

        const theta = ((s + 0.5) / this.angleSectors) * TWO_PI;
        const sample = this.sampleTierPoint3D(t, 0.66, theta);
        const lx = Math.cos(theta) * sample.localR;
        const lz = Math.sin(theta) * sample.localR;

        const rx = lx * cosA + lz * sinA;
        const rz = -lx * sinA + lz * cosA;

        const col = this.projectCol(rx, rz);
        const parentRow = this.projectRow(sample.y, rz);
        const snowRow = parentRow - 1;
        if (col < 0 || col >= cols || snowRow < 0 || snowRow >= rows) {
          continue;
        }

        const zOut = rz * TREE_CONFIG.DEPTH_SCALE_Z + 0.35;
        const snowColor =
          rz > 0.25
            ? COLOR_INDEX.FROST_BRIGHT
            : rz > -0.18
              ? COLOR_INDEX.FROST_PRIMARY
              : COLOR_INDEX.SNOW_MID;
        const glyphCode = tierGlyphs[s] || CODE_DOT;

        renderer.setCell(col, snowRow, glyphCode, snowColor, zOut);
      }
    }
  }

  evaluateEnvelopeRadius(y) {
    let bestR = 0.08;
    for (let t = 0; t < this.tierCount; t += 1) {
      const spec = TIER_SPECS[t];
      if (y >= spec.yBottom - 0.015 && y <= spec.yTop + 0.015) {
        const localT = clamp(
          (spec.yTop - y) / (spec.yTop - spec.yBottom),
          0,
          1
        );
        const r = lerp(spec.rTop, spec.rBottom, localT);
        if (r > bestR) {
          bestR = r;
        }
      }
    }
    return bestR;
  }

  renderSpiralGarland(renderer, cosA, sinA) {
    const garlandProgress = smoothstep(
      TREE_CONFIG.GARLAND_START,
      TREE_CONFIG.GARLAND_END,
      this.scrollProgress
    );
    if (garlandProgress <= 0.01) {
      return;
    }

    const startY = 0.16;
    const endY = lerp(startY, 0.87, garlandProgress);
    const totalSamples = 132;
    const activeSamples = Math.max(4, Math.round(totalSamples * garlandProgress));
    const turns = 3.35;

    for (let strand = 0; strand < 2; strand += 1) {
      const strandOffset = strand * Math.PI;
      for (let i = 0; i <= activeSamples; i += 1) {
        const u = i / totalSamples;
        const y = lerp(startY, 0.87, u);
        if (y > endY) {
          break;
        }

        const theta = u * turns * TWO_PI + strandOffset;
        const surfaceR = this.evaluateEnvelopeRadius(y) * 1.045;
        const sag = Math.sin(u * turns * TWO_PI * 3) * 0.008;
        const lx = Math.cos(theta) * surfaceR;
        const lz = Math.sin(theta) * surfaceR;

        const rx = lx * cosA + lz * sinA;
        const rz = -lx * sinA + lz * cosA;

        const col = this.projectCol(rx, rz);
        const row = this.projectRow(y + sag, rz);
        if (
          col < 0 ||
          col >= this.layout.cols ||
          row < 0 ||
          row >= this.layout.rows
        ) {
          continue;
        }

        const zOut = rz * TREE_CONFIG.DEPTH_SCALE_Z + 0.95;
        const isBulb = i % 9 === 0;
        const twinkle = Math.sin(this.elapsed * 4.2 + i * 0.7 + strand * 2.1);

        let glyph = CODE_TILDE;
        let color = COLOR_INDEX.GOLD_MUTED;

        if (isBulb) {
          glyph = twinkle > 0.25 ? CODE_STAR : CODE_EQUAL;
          color =
            twinkle > 0.45
              ? COLOR_INDEX.FROST_BRIGHT
              : strand === 0
                ? COLOR_INDEX.GOLD_BRIGHT
                : COLOR_INDEX.CANDLE_AMBER;
        } else if (i % 3 === 0) {
          glyph = CODE_EQUAL;
          color = rz > 0 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.GOLD_MUTED;
        } else if (i % 3 === 1) {
          glyph = CODE_TILDE;
          color = rz > 0.1 ? COLOR_INDEX.CANDLE_AMBER : COLOR_INDEX.GOLD_MUTED;
        } else {
          glyph = CODE_COLON;
          color = COLOR_INDEX.GOLD_MUTED;
        }

        renderer.setCell(col, row, glyph, color, zOut);
      }
    }
  }

  renderBaubles(renderer, cosA, sinA) {
    const baubleProgress = smoothstep(
      TREE_CONFIG.BAUBLES_START,
      TREE_CONFIG.BAUBLES_END,
      this.scrollProgress
    );
    if (baubleProgress <= 0.01) {
      return;
    }

    const cols = this.layout.cols;
    const rows = this.layout.rows;

    for (let i = 0; i < this.baubleCount; i += 1) {
      if (baubleProgress < this.baubleOrder[i]) {
        continue;
      }

      const tierIndex = this.baubleTier[i];
      const slopeT = this.baubleSlopeT[i];
      const theta = this.baubleAngle[i];
      const sample = this.sampleTierPoint3D(tierIndex, slopeT, theta);
      const ornamentR = sample.localR * 1.055;

      const lx = Math.cos(theta) * ornamentR;
      const lz = Math.sin(theta) * ornamentR;
      const rx = lx * cosA + lz * sinA;
      const rz = -lx * sinA + lz * cosA;

      const col = this.projectCol(rx, rz);
      const row = this.projectRow(sample.y - 0.006, rz);
      if (col < 0 || col >= cols || row < 0 || row >= rows) {
        continue;
      }

      const twinkle = Math.sin(this.elapsed * 3.2 + this.baublePhase[i]);
      let glyph = this.baubleGlyph[i];
      let color = this.baubleColor[i];

      if (glyph === CODE_STAR && twinkle < -0.25) {
        glyph = CODE_PLUS;
      } else if (twinkle > 0.86 && !this.reducedMotion) {
        color = COLOR_INDEX.FROST_BRIGHT;
      }

      const zOut = rz * TREE_CONFIG.DEPTH_SCALE_Z + 1.4;
      renderer.setCell(col, row, glyph, color, zOut);
    }
  }

  renderApexStar(renderer) {
    const starProgress = smoothstep(
      TREE_CONFIG.STAR_START,
      TREE_CONFIG.STAR_END,
      this.scrollProgress
    );
    if (starProgress <= 0.02) {
      return;
    }

    const cx = this.layout.centerCol;
    const cy = Math.max(2, this.layout.apexRow);
    const zStar = 15.5;
    const pulse = this.reducedMotion ? 0.5 : Math.sin(this.elapsed * 3.8);
    const spinPhase = Math.cos(this.angleY * 2);

    const coreGlyph = pulse > 0.35 ? CODE_AT : CODE_STAR;
    renderer.setCell(cx, cy, coreGlyph, COLOR_INDEX.FROST_BRIGHT, zStar + 0.5);

    if (starProgress > 0.25) {
      renderer.setCell(cx, cy - 1, CODE_PIPE, COLOR_INDEX.GOLD_BRIGHT, zStar);
      renderer.setCell(cx, cy + 1, CODE_PIPE, COLOR_INDEX.GOLD_BRIGHT, zStar);
      renderer.setCell(cx - 1, cy, CODE_DASH, COLOR_INDEX.GOLD_BRIGHT, zStar);
      renderer.setCell(cx + 1, cy, CODE_DASH, COLOR_INDEX.GOLD_BRIGHT, zStar);
    }

    if (starProgress > 0.55) {
      const wingSpan = Math.abs(spinPhase) > 0.35 ? 2 : 1;
      if (wingSpan === 2) {
        renderer.setCell(cx - 2, cy, CODE_DASH, COLOR_INDEX.GOLD_BRIGHT, zStar);
        renderer.setCell(cx + 2, cy, CODE_DASH, COLOR_INDEX.GOLD_BRIGHT, zStar);
      }

      const diagColor =
        pulse > 0 ? COLOR_INDEX.FROST_BRIGHT : COLOR_INDEX.CANDLE_AMBER;
      renderer.setCell(cx - 1, cy - 1, CODE_BACKSLASH, diagColor, zStar);
      renderer.setCell(cx + 1, cy - 1, CODE_SLASH, diagColor, zStar);
      renderer.setCell(cx - 1, cy + 1, CODE_SLASH, diagColor, zStar);
      renderer.setCell(cx + 1, cy + 1, CODE_BACKSLASH, diagColor, zStar);
    }

    if (starProgress > 0.82 && cy >= 2) {
      const shimmerGlyph = pulse > 0.15 ? CODE_STAR : CODE_DOT;
      renderer.setCell(
        cx - 3,
        cy,
        shimmerGlyph,
        COLOR_INDEX.GOLD_MUTED,
        zStar - 0.2
      );
      renderer.setCell(
        cx + 3,
        cy,
        shimmerGlyph,
        COLOR_INDEX.GOLD_MUTED,
        zStar - 0.2
      );
      renderer.setCell(
        cx,
        cy - 2,
        CODE_DOT,
        COLOR_INDEX.FROST_PRIMARY,
        zStar - 0.2
      );
    }
  }

  renderGifts(renderer) {
    const cols = this.layout.cols;
    const rows = this.layout.rows;
    const useWideArt = cols >= 66 && rows >= 34;
    const giftCatalog = useWideArt ? WIDE_GIFT_ART : COMPACT_GIFT_ART;

    const minSpacing = useWideArt ? 14 : 11;
    const spreadCols = Math.max(
      minSpacing,
      Math.min(
        Math.round(this.layout.maxRadiusCols * 0.82),
        Math.floor((cols - 14) * 0.42)
      )
    );

    for (let g = 0; g < giftCatalog.length; g += 1) {
      const gift = giftCatalog[g];
      const giftProgress = smoothstep(
        gift.revealStart,
        gift.revealEnd,
        this.scrollProgress
      );
      const boundSlot = this.giftBounds[g];
      boundSlot.progress = giftProgress;

      if (giftProgress <= 0.03) {
        boundSlot.visible = false;
        continue;
      }

      const isOpened = this.isGiftOpened(gift.id);
      const isHovered = this.hoveredGiftId === gift.id;
      const lines = isOpened ? gift.openedLines : gift.closedLines;
      const boxHeight = lines.length;
      const boxWidth = lines[0].length;

      const anchorCenterCol = Math.round(
        this.layout.centerCol + gift.offsetRatioX * spreadCols
      );
      const leftCol = clamp(
        Math.round(anchorCenterCol - boxWidth * 0.5),
        1,
        Math.max(1, cols - boxWidth - 1)
      );

      const targetBottomRow = Math.min(
        rows - 2,
        this.layout.groundRow + 2 + gift.rowOffset
      );
      const riseOffset = Math.round((1 - easeOutCubic(giftProgress)) * 3);
      const topRow = clamp(
        targetBottomRow - boxHeight + 1 + riseOffset,
        2,
        Math.max(2, rows - boxHeight - 1)
      );
      const visibleRowCount = Math.max(
        1,
        Math.ceil(boxHeight * easeOutCubic(giftProgress))
      );
      const firstRowOffset = boxHeight - visibleRowCount;

      boundSlot.visible = giftProgress > 0.45;
      boundSlot.minCol = leftCol;
      boundSlot.maxCol = leftCol + boxWidth - 1;
      boundSlot.minRow = topRow + firstRowOffset;
      boundSlot.maxRow = topRow + boxHeight - 1;
      boundSlot.centerCol = Math.round(leftCol + boxWidth * 0.5);
      boundSlot.centerRow = Math.round(topRow + boxHeight * 0.5);

      const pulse = this.reducedMotion
        ? 0
        : Math.sin(this.elapsed * 3.6 + gift.id * 1.7);

      for (let r = firstRowOffset; r < boxHeight; r += 1) {
        const line = lines[r];
        const row = topRow + r;
        if (row < 0 || row >= rows) {
          continue;
        }

        for (let c = 0; c < boxWidth; c += 1) {
          const col = leftCol + c;
          if (col < 0 || col >= cols) {
            continue;
          }

          const code = line.charCodeAt(c);
          if (code === CODE_SPACE) {
            if (r >= 1) {
              const index = row * cols + col;
              if (gift.zBase >= renderer.zBuffer[index]) {
                renderer.charBuffer[index] = CODE_SPACE;
                renderer.colorBuffer[index] = COLOR_INDEX.VOID;
                renderer.zBuffer[index] = gift.zBase;
                renderer.hitBuffer[index] = gift.id;
              }
            }
            continue;
          }

          let colorIndex = gift.boxColor;
          if (r === 0 || isRibbonGlyphCode(code)) {
            colorIndex =
              isHovered || pulse > 0.68
                ? COLOR_INDEX.FROST_BRIGHT
                : gift.ribbonColor;
          } else if (isHovered) {
            colorIndex = COLOR_INDEX.GOLD_BRIGHT;
          }

          renderer.setCell(
            col,
            row,
            code,
            colorIndex,
            gift.zBase + (r === 0 ? 0.2 : 0),
            gift.id
          );
        }
      }

      if (isHovered && topRow >= 1) {
        renderer.setCell(
          leftCol - 1,
          boundSlot.centerRow,
          62,
          COLOR_INDEX.GOLD_BRIGHT,
          gift.zBase + 0.5,
          gift.id
        );
        renderer.setCell(
          leftCol + boxWidth,
          boundSlot.centerRow,
          60,
          COLOR_INDEX.GOLD_BRIGHT,
          gift.zBase + 0.5,
          gift.id
        );
      }
    }
  }
}
