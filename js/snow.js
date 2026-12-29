import { COLOR_INDEX, SNOW_CONFIG } from "./config.js";

const TWO_PI = Math.PI * 2;

const GLYPH_DOT = 46;
const GLYPH_STAR = 42;
const GLYPH_PLUS = 43;
const GLYPH_APOSTROPHE = 39;
const GLYPH_BACKTICK = 96;

const FAR_GLYPHS = new Uint16Array([GLYPH_DOT, GLYPH_BACKTICK, GLYPH_APOSTROPHE, GLYPH_DOT]);
const MID_GLYPHS = new Uint16Array([GLYPH_DOT, GLYPH_APOSTROPHE, GLYPH_PLUS, GLYPH_STAR]);
const NEAR_GLYPHS = new Uint16Array([GLYPH_STAR, GLYPH_PLUS, GLYPH_STAR]);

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

function wrapCoordinate(value, limit) {
  if (limit <= 0) {
    return 0;
  }
  const wrapped = value % limit;
  return wrapped < 0 ? wrapped + limit : wrapped;
}

export class AsciiSnowfall {
  constructor(collisionHandler = null) {
    const capacity = SNOW_CONFIG.MAX_POOL_SIZE;
    this.capacity = capacity;
    this.baseActiveCount = 0;
    this.activeCount = 0;
    this.budgetScale = 1;
    this.cols = 0;
    this.rows = 0;
    this.reducedMotion = false;
    this.elapsedSinceStart = 0;
    this.hasStarted = false;
    this.onSnowflakeCheckCollision =
      typeof collisionHandler === "function" ? collisionHandler : null;

    this.x = new Float32Array(capacity);
    this.y = new Float32Array(capacity);
    this.vy = new Float32Array(capacity);
    this.swayPhase = new Float32Array(capacity);
    this.swayFreq = new Float32Array(capacity);
    this.swayAmp = new Float32Array(capacity);
    this.windFactor = new Float32Array(capacity);
    this.depth = new Float32Array(capacity);
    this.zValue = new Float32Array(capacity);
    this.glyphCode = new Uint16Array(capacity);
    this.colorIndex = new Uint8Array(capacity);
  }

  setCollisionHandler(handler) {
    this.onSnowflakeCheckCollision = typeof handler === "function" ? handler : null;
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  getBudgetScale() {
    return this.budgetScale;
  }

  computeScaledActiveCount(baseCount) {
    if (baseCount <= 0) {
      return 0;
    }
    const minScaled = Math.max(
      24,
      Math.round(SNOW_CONFIG.MIN_ACTIVE_FLAKES * this.budgetScale)
    );
    return clamp(
      Math.round(baseCount * this.budgetScale),
      minScaled,
      this.capacity
    );
  }

  setBudgetScale(scale) {
    const nextScale = clamp(Number(scale) || 1, 0.35, 1);
    if (Math.abs(nextScale - this.budgetScale) < 0.001) {
      return false;
    }
    const prevActive = this.activeCount;
    this.budgetScale = nextScale;
    if (this.baseActiveCount > 0) {
      const nextActive = this.computeScaledActiveCount(this.baseActiveCount);
      this.activeCount = nextActive;
      for (let i = prevActive; i < nextActive; i += 1) {
        this.seedFlakeAttributes(i);
        this.y[i] = -1.5 - Math.random() * Math.max(12, this.rows * 0.9);
      }
    }
    return true;
  }

  beginGradualStart() {
    this.elapsedSinceStart = 0;
    this.hasStarted = true;
    const total = Math.max(1, this.activeCount);
    const skySpan = Math.max(28, this.rows * 1.95);

    for (let i = 0; i < this.activeCount; i += 1) {
      const rank = i / total;
      this.seedFlakeAttributes(i);
      if (rank < 0.1) {
        this.y[i] = -0.8 - rank * 32 - Math.random() * 2.8;
      } else {
        const delayedRank = (rank - 0.1) / 0.9;
        this.y[i] =
          -4.5 - Math.pow(delayedRank, 1.32) * skySpan - Math.random() * 7.5;
      }
    }
  }

  syncGridSize(cols, rows) {
    if (cols <= 0 || rows <= 0) {
      return;
    }

    const prevCols = this.cols;
    const prevRows = this.rows;
    const prevActive = this.activeCount;
    const baseDesired = clamp(
      Math.round(cols * rows * SNOW_CONFIG.DENSITY_PER_CELL),
      SNOW_CONFIG.MIN_ACTIVE_FLAKES,
      this.capacity
    );
    const desiredActive = this.computeScaledActiveCount(baseDesired);

    this.cols = cols;
    this.rows = rows;
    this.baseActiveCount = baseDesired;
    this.activeCount = desiredActive;

    if (prevCols > 0 && prevRows > 0 && prevActive > 0) {
      const scaleX = cols / prevCols;
      const scaleY = rows / prevRows;
      const preserveCount = Math.min(prevActive, desiredActive);

      for (let i = 0; i < preserveCount; i += 1) {
        this.x[i] = wrapCoordinate(this.x[i] * scaleX, cols);
        this.y[i] = clamp(this.y[i] * scaleY, -rows * 2.5, rows - 0.01);
      }

      for (let i = preserveCount; i < desiredActive; i += 1) {
        this.seedFlakeAttributes(i);
        this.y[i] = -1.5 - Math.random() * Math.max(12, rows * 0.9);
      }
      return;
    }

    const skySpan = Math.max(28, rows * 1.95);
    for (let i = 0; i < desiredActive; i += 1) {
      const rank = i / Math.max(1, desiredActive);
      this.seedFlakeAttributes(i);
      this.y[i] = -1.2 - Math.pow(rank, 1.3) * skySpan - Math.random() * 5;
    }
  }

  seedFlakeAttributes(index) {
    const depth = Math.random();
    const depthCurved = depth * depth * 0.35 + depth * 0.65;

    this.depth[index] = depth;
    this.x[index] = Math.random() * Math.max(1, this.cols);

    this.vy[index] = lerp(
      SNOW_CONFIG.MIN_FALL_SPEED,
      SNOW_CONFIG.MAX_FALL_SPEED,
      depthCurved
    );
    this.swayPhase[index] = Math.random() * TWO_PI;
    this.swayFreq[index] = lerp(
      SNOW_CONFIG.MIN_SWAY_FREQ,
      SNOW_CONFIG.MAX_SWAY_FREQ,
      Math.random()
    );
    this.swayAmp[index] = lerp(
      SNOW_CONFIG.MIN_SWAY_AMP,
      SNOW_CONFIG.MAX_SWAY_AMP,
      depth
    );
    this.windFactor[index] = lerp(0.45, 1.35, depth) * (0.75 + Math.random() * 0.5);
    this.zValue[index] = lerp(SNOW_CONFIG.FAR_Z_MIN, SNOW_CONFIG.NEAR_Z_MAX, depth);

    if (depth < SNOW_CONFIG.FAR_DEPTH_LIMIT) {
      const pick = Math.floor(Math.random() * FAR_GLYPHS.length);
      this.glyphCode[index] = FAR_GLYPHS[pick];
      this.colorIndex[index] = COLOR_INDEX.SNOW_DIM;
    } else if (depth < SNOW_CONFIG.MID_DEPTH_LIMIT) {
      const pick = Math.floor(Math.random() * MID_GLYPHS.length);
      this.glyphCode[index] = MID_GLYPHS[pick];
      this.colorIndex[index] =
        Math.random() < 0.32 ? COLOR_INDEX.ICE_SILVER : COLOR_INDEX.SNOW_MID;
    } else {
      const pick = Math.floor(Math.random() * NEAR_GLYPHS.length);
      this.glyphCode[index] = NEAR_GLYPHS[pick];
      this.colorIndex[index] =
        depth > 0.9 ? COLOR_INDEX.FROST_BRIGHT : COLOR_INDEX.FROST_PRIMARY;
    }
  }

  respawnFlakeAtTop(index) {
    this.seedFlakeAttributes(index);
    this.y[index] = -0.6 - Math.random() * 5.5;
  }

  computeRenderedColumn(index) {
    const ampScale = this.reducedMotion ? 0.5 : 1;
    const swayOffset = Math.sin(this.swayPhase[index]) * this.swayAmp[index] * ampScale;
    const col = Math.floor(wrapCoordinate(this.x[index] + swayOffset, this.cols));
    return clamp(col, 0, this.cols - 1);
  }

  update(dt) {
    if (this.cols <= 0 || this.rows <= 0 || dt <= 0) {
      return;
    }

    this.elapsedSinceStart += dt;
    const openingRamp = 0.56 + 0.44 * smoothstep(0, 4.2, this.elapsedSinceStart);

    const cols = this.cols;
    const rows = this.rows;
    const count = this.activeCount;
    const speedScale =
      (this.reducedMotion ? SNOW_CONFIG.REDUCED_MOTION_SPEED_SCALE : 1) *
      openingRamp;
    const stepDt = dt * speedScale;
    const baseWind = SNOW_CONFIG.BASE_WIND_COLS_PER_SEC;
    const checkCollision = this.onSnowflakeCheckCollision;

    for (let i = 0; i < count; i += 1) {
      const prevY = this.y[i];
      const nextY = prevY + this.vy[i] * stepDt;

      let nextPhase = this.swayPhase[i] + this.swayFreq[i] * stepDt;
      if (nextPhase >= TWO_PI) {
        nextPhase -= TWO_PI;
      }
      this.swayPhase[i] = nextPhase;

      this.x[i] = wrapCoordinate(
        this.x[i] + baseWind * this.windFactor[i] * stepDt,
        cols
      );

      if (checkCollision !== null && nextY >= 0) {
        const col = this.computeRenderedColumn(i);
        const prevRow = Math.floor(prevY);
        const currRow = Math.floor(nextY);
        let collided = false;

        if (currRow >= 0 && currRow < rows) {
          const flakeDepth = this.depth[i];
          const flakeZ = this.zValue[i];
          if (prevRow >= 0 && currRow - prevRow > 1 && prevRow + 1 < rows) {
            if (checkCollision(col, prevRow + 1, i, flakeDepth, flakeZ)) {
              collided = true;
            }
          }
          if (!collided && checkCollision(col, currRow, i, flakeDepth, flakeZ)) {
            collided = true;
          }
        }

        if (collided) {
          this.respawnFlakeAtTop(i);
          continue;
        }
      }

      if (nextY >= rows) {
        this.respawnFlakeAtTop(i);
      } else {
        this.y[i] = nextY;
      }
    }
  }

  render(gridRenderer) {
    if (!gridRenderer || this.cols <= 0 || this.rows <= 0) {
      return;
    }

    const rows = this.rows;
    const count = this.activeCount;

    for (let i = 0; i < count; i += 1) {
      const row = Math.floor(this.y[i]);
      if (row < 0 || row >= rows) {
        continue;
      }
      const col = this.computeRenderedColumn(i);
      gridRenderer.setCell(
        col,
        row,
        this.glyphCode[i],
        this.colorIndex[i],
        this.zValue[i],
        0
      );
    }
  }
}
