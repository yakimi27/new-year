import {
  ACTIVE_TREE_DETAIL_MODE,
  COLOR_INDEX,
  GRID_CONFIG,
  MATERIAL_CONFIG,
  TREE_CONFIG,
  TREE_DETAIL_MODES,
  getMaterialColorIndex
} from "./config.js";

const TWO_PI = Math.PI * 2;
const HALF_PI = Math.PI * 0.5;

const RAMP_STRING = TREE_CONFIG.ASCII_RAMP;
const RAMP_CODES = Uint16Array.from(RAMP_STRING, (ch) => ch.charCodeAt(0));
const RAMP_MAX_INDEX = RAMP_CODES.length - 1;

const SNOW_DUST_CODES = new Uint16Array([46, 126, 42]);

const STANDARD_WHORL_SPECS = Object.freeze([
  Object.freeze({
    count: 11,
    yBase: -0.74,
    len: 1.34,
    width: 0.35,
    arch: 0.16,
    droop: 0.36,
    curl: 0.13,
    rot: 0.0,
    ao: 0.92
  }),
  Object.freeze({
    count: 10,
    yBase: -0.46,
    len: 1.19,
    width: 0.32,
    arch: 0.15,
    droop: 0.32,
    curl: 0.12,
    rot: 0.29,
    ao: 0.94
  }),
  Object.freeze({
    count: 10,
    yBase: -0.19,
    len: 1.04,
    width: 0.29,
    arch: 0.14,
    droop: 0.28,
    curl: 0.11,
    rot: 0.61,
    ao: 0.96
  }),
  Object.freeze({
    count: 9,
    yBase: 0.07,
    len: 0.89,
    width: 0.26,
    arch: 0.13,
    droop: 0.24,
    curl: 0.1,
    rot: 0.96,
    ao: 0.97
  }),
  Object.freeze({
    count: 8,
    yBase: 0.32,
    len: 0.74,
    width: 0.23,
    arch: 0.115,
    droop: 0.2,
    curl: 0.09,
    rot: 1.34,
    ao: 0.98
  }),
  Object.freeze({
    count: 8,
    yBase: 0.56,
    len: 0.58,
    width: 0.19,
    arch: 0.1,
    droop: 0.15,
    curl: 0.08,
    rot: 1.75,
    ao: 0.99
  }),
  Object.freeze({
    count: 7,
    yBase: 0.79,
    len: 0.43,
    width: 0.16,
    arch: 0.085,
    droop: 0.11,
    curl: 0.065,
    rot: 2.2,
    ao: 1.0
  }),
  Object.freeze({
    count: 6,
    yBase: 1.01,
    len: 0.28,
    width: 0.125,
    arch: 0.065,
    droop: 0.075,
    curl: 0.045,
    rot: 2.68,
    ao: 1.0
  })
]);

const ULTRA_WHORL_SPECS = Object.freeze([
  Object.freeze({
    count: 13,
    yBase: -0.78,
    len: 1.38,
    width: 0.31,
    arch: 0.155,
    droop: 0.35,
    curl: 0.14,
    rot: 0.0,
    ao: 0.92
  }),
  Object.freeze({
    count: 12,
    yBase: -0.58,
    len: 1.27,
    width: 0.29,
    arch: 0.15,
    droop: 0.32,
    curl: 0.13,
    rot: 0.24,
    ao: 0.93
  }),
  Object.freeze({
    count: 12,
    yBase: -0.38,
    len: 1.15,
    width: 0.27,
    arch: 0.14,
    droop: 0.29,
    curl: 0.12,
    rot: 0.51,
    ao: 0.95
  }),
  Object.freeze({
    count: 11,
    yBase: -0.18,
    len: 1.03,
    width: 0.25,
    arch: 0.135,
    droop: 0.26,
    curl: 0.11,
    rot: 0.81,
    ao: 0.96
  }),
  Object.freeze({
    count: 10,
    yBase: 0.01,
    len: 0.91,
    width: 0.23,
    arch: 0.125,
    droop: 0.23,
    curl: 0.1,
    rot: 1.13,
    ao: 0.97
  }),
  Object.freeze({
    count: 10,
    yBase: 0.2,
    len: 0.8,
    width: 0.21,
    arch: 0.115,
    droop: 0.2,
    curl: 0.09,
    rot: 1.47,
    ao: 0.98
  }),
  Object.freeze({
    count: 9,
    yBase: 0.38,
    len: 0.68,
    width: 0.19,
    arch: 0.105,
    droop: 0.17,
    curl: 0.085,
    rot: 1.83,
    ao: 0.98
  }),
  Object.freeze({
    count: 8,
    yBase: 0.56,
    len: 0.57,
    width: 0.17,
    arch: 0.095,
    droop: 0.14,
    curl: 0.075,
    rot: 2.21,
    ao: 0.99
  }),
  Object.freeze({
    count: 8,
    yBase: 0.73,
    len: 0.46,
    width: 0.15,
    arch: 0.08,
    droop: 0.11,
    curl: 0.065,
    rot: 2.61,
    ao: 1.0
  }),
  Object.freeze({
    count: 7,
    yBase: 0.89,
    len: 0.35,
    width: 0.13,
    arch: 0.07,
    droop: 0.085,
    curl: 0.055,
    rot: 3.04,
    ao: 1.0
  }),
  Object.freeze({
    count: 6,
    yBase: 1.04,
    len: 0.24,
    width: 0.105,
    arch: 0.055,
    droop: 0.06,
    curl: 0.04,
    rot: 3.49,
    ao: 1.0
  })
]);

const STANDARD_GIFT_SPECS = Object.freeze([
  Object.freeze({
    id: 1,
    cx: -0.9,
    cy: -1.36,
    cz: 0.52,
    hx: 0.23,
    hy: 0.17,
    hz: 0.21,
    yaw: 0.42,
    boxMaterial: MATERIAL_CONFIG.RED_ORNAMENT,
    ribbonMaterial: MATERIAL_CONFIG.STAR_GOLD,
    revealStart: 0.8,
    revealEnd: 0.87
  }),
  Object.freeze({
    id: 2,
    cx: 0.0,
    cy: -1.35,
    cz: 0.88,
    hx: 0.25,
    hy: 0.19,
    hz: 0.23,
    yaw: -0.22,
    boxMaterial: MATERIAL_CONFIG.GARLAND,
    ribbonMaterial: MATERIAL_CONFIG.SILVER_ORNAMENT,
    revealStart: 0.85,
    revealEnd: 0.92
  }),
  Object.freeze({
    id: 3,
    cx: 0.9,
    cy: -1.37,
    cz: 0.5,
    hx: 0.23,
    hy: 0.16,
    hz: 0.21,
    yaw: -0.48,
    boxMaterial: MATERIAL_CONFIG.SILVER_ORNAMENT,
    ribbonMaterial: MATERIAL_CONFIG.AMBER_ORNAMENT,
    revealStart: 0.9,
    revealEnd: 0.98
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

function deterministicUnit(index, salt) {
  let n = (index * 747796405 + salt * 2891336453 + 277803737) | 0;
  n = ((n >>> 16) ^ n) * 73244475;
  n = (n >>> 16) ^ n;
  return (n >>> 0) / 4294967295;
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

function evaluateBoughCenterline(spec, baseAngle, u) {
  const radial = 0.055 + u * spec.len;
  const tipLift = Math.pow(Math.max(0, u - 0.7) / 0.3, 1.85) * spec.curl;
  const y =
    spec.yBase +
    Math.sin(u * Math.PI * 0.56) * spec.arch -
    Math.pow(u, 1.62) * spec.droop +
    tipLift;
  return {
    x: Math.cos(baseAngle) * radial,
    y,
    z: Math.sin(baseAngle) * radial
  };
}

export class AsciiTree3D {
  constructor(initialMode = ACTIVE_TREE_DETAIL_MODE) {
    this.angleY = 0.38;
    this.elapsed = 0;
    this.scrollProgress = 0;
    this.fadeFactor = 1;
    this.reducedMotion = false;

    this.hoveredGiftId = 0;
    this.openedGiftMask = 0;

    this.detailMode =
      initialMode === TREE_DETAIL_MODES.STANDARD
        ? TREE_DETAIL_MODES.STANDARD
        : TREE_DETAIL_MODES.ULTRA;

    this.angleSectors = TREE_CONFIG.SNOW_ANGLE_SECTORS;
    this.tierCount = 0;
    this.totalSnowSlots = 0;
    this.snowCap = [];
    this.snowGlyph = [];
    this.tierWasActive = new Uint8Array(0);
    this.snowAnchorX = new Float32Array(0);
    this.snowAnchorY = new Float32Array(0);
    this.snowAnchorZ = new Float32Array(0);
    this.snowAnchorValid = new Uint8Array(0);

    this.collisionCapacity = 0;
    this.lastCols = 0;
    this.lastRows = 0;
    this.upperBranchSlotByCell = new Int16Array(0);
    this.upperBranchZByCell = new Float32Array(0);

    this.giftBounds = [
      createGiftBoundSlot(1),
      createGiftBoundSlot(2),
      createGiftBoundSlot(3)
    ];

    this.pointCount = 0;
    this.px = null;
    this.py = null;
    this.pz = null;
    this.pnx = null;
    this.pny = null;
    this.pnz = null;
    this.pao = null;
    this.pRevealStart = null;
    this.pRevealEnd = null;
    this.pMaterial = null;
    this.pGiftId = null;
    this.pIsLid = null;
    this.pRotates = null;
    this.pSnowSlot = null;
    this.pTwinkle = null;

    this.rebuildForActiveMode();
    this.handleSnowflakeCollision = this.handleSnowflakeCollision.bind(this);
  }

  setDetailMode(mode) {
    const normalized =
      mode === TREE_DETAIL_MODES.STANDARD
        ? TREE_DETAIL_MODES.STANDARD
        : TREE_DETAIL_MODES.ULTRA;
    if (normalized === this.detailMode && this.pointCount > 0) {
      return false;
    }
    this.detailMode = normalized;
    this.rebuildForActiveMode();
    return true;
  }

  getDetailMode() {
    return this.detailMode;
  }

  getActiveWhorlSpecs() {
    return this.detailMode === TREE_DETAIL_MODES.ULTRA
      ? ULTRA_WHORL_SPECS
      : STANDARD_WHORL_SPECS;
  }

  rebuildForActiveMode() {
    const whorls = this.getActiveWhorlSpecs();
    this.tierCount = whorls.length;
    this.totalSnowSlots = this.tierCount * this.angleSectors;

    this.snowCap = Array.from(
      { length: this.tierCount },
      () => new Uint8Array(this.angleSectors)
    );
    this.snowGlyph = Array.from(
      { length: this.tierCount },
      () => new Uint16Array(this.angleSectors)
    );
    this.tierWasActive = new Uint8Array(this.tierCount);

    this.snowAnchorX = new Float32Array(this.totalSnowSlots);
    this.snowAnchorY = new Float32Array(this.totalSnowSlots);
    this.snowAnchorZ = new Float32Array(this.totalSnowSlots);
    this.snowAnchorValid = new Uint8Array(this.totalSnowSlots);

    this.buildSculpturalMesh();
  }

  sampleSurface(collector, uSteps, vSteps, options, evalFn) {
    const eps = 0.0045;
    const material = options.material;
    const aoBase = options.aoBase !== undefined ? options.aoBase : 0.92;
    const giftId = options.giftId || 0;
    const isLid = options.isLid ? 1 : 0;
    const rotates = options.rotates !== false ? 1 : 0;
    const twinkleBase = options.twinkle || 0;
    const revealFn = options.revealFn;
    const aoFn = options.aoFn;
    const snowSlotFn = options.snowSlotFn || null;

    for (let iu = 0; iu <= uSteps; iu += 1) {
      const u = iu / uSteps;
      for (let iv = 0; iv <= vSteps; iv += 1) {
        const v = iv / vSteps;
        const p = evalFn(u, v);
        const pu = evalFn(Math.min(1, u + eps), v);
        const pv = evalFn(u, Math.min(1, v + eps));

        const tx = pu.x - p.x;
        const ty = pu.y - p.y;
        const tz = pu.z - p.z;

        const bx = pv.x - p.x;
        const by = pv.y - p.y;
        const bz = pv.z - p.z;

        let nx = ty * bz - tz * by;
        let ny = tz * bx - tx * bz;
        let nz = tx * by - ty * bx;

        const refX = p.cx !== undefined ? p.cx : 0;
        const refY = p.cy !== undefined ? p.cy : p.y;
        const refZ = p.cz !== undefined ? p.cz : 0;

        const outDot =
          nx * (p.x - refX) + ny * (p.y - refY) + nz * (p.z - refZ);
        if (outDot < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }

        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

        const partAo = p.ao !== undefined ? p.ao : aoBase;
        const aoVal = aoFn
          ? clamp(aoFn(u, v, partAo), 0.12, 1.0)
          : clamp(partAo * (0.45 + 0.55 * u), 0.14, 1.0);

        const revealWindow = revealFn(u, v);
        const snowSlot = snowSlotFn ? snowSlotFn(u, v, p, ny) : -1;

        collector.push({
          x: p.x,
          y: p.y,
          z: p.z,
          nx,
          ny,
          nz,
          ao: aoVal,
          rStart: revealWindow[0],
          rEnd: revealWindow[1],
          material: p.material !== undefined ? p.material : material,
          giftId,
          isLid,
          rotates,
          snowSlot,
          twinkle: p.twinkle !== undefined ? p.twinkle : twinkleBase
        });
      }
    }
  }

  buildSculpturalMesh() {
    const collector = [];
    const isUltra = this.detailMode === TREE_DETAIL_MODES.ULTRA;

    this.addGroundSnowDrift(collector, isUltra);
    this.addOrganicTrunkAndRoots(collector, isUltra);
    this.addBotanicalFirWhorls(collector, isUltra);
    this.addFestoonedGarlandTubes(collector, isUltra);
    this.addSphericalGlassBaubles(collector, isUltra);

    if (isUltra) {
      this.addUltraFinialDropsAndCandles(collector);
      this.addUltraHaloBethlehemStar(collector);
      this.addUltraLuxury3DGifts(collector);
    } else {
      this.addStandardBethlehemStar(collector);
      this.addStandard3DGifts(collector);
    }

    const count = collector.length;
    this.pointCount = count;

    this.px = new Float32Array(count);
    this.py = new Float32Array(count);
    this.pz = new Float32Array(count);
    this.pnx = new Float32Array(count);
    this.pny = new Float32Array(count);
    this.pnz = new Float32Array(count);
    this.pao = new Float32Array(count);
    this.pRevealStart = new Float32Array(count);
    this.pRevealEnd = new Float32Array(count);
    this.pMaterial = new Uint8Array(count);
    this.pGiftId = new Uint8Array(count);
    this.pIsLid = new Uint8Array(count);
    this.pRotates = new Uint8Array(count);
    this.pSnowSlot = new Int16Array(count);
    this.pTwinkle = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const pt = collector[i];
      this.px[i] = pt.x;
      this.py[i] = pt.y;
      this.pz[i] = pt.z;
      this.pnx[i] = pt.nx;
      this.pny[i] = pt.ny;
      this.pnz[i] = pt.nz;
      this.pao[i] = pt.ao;
      this.pRevealStart[i] = pt.rStart;
      this.pRevealEnd[i] = pt.rEnd;
      this.pMaterial[i] = pt.material;
      this.pGiftId[i] = pt.giftId;
      this.pIsLid[i] = pt.isLid;
      this.pRotates[i] = pt.rotates;
      this.pSnowSlot[i] = pt.snowSlot;
      this.pTwinkle[i] = pt.twinkle;
    }
  }

  addGroundSnowDrift(collector, isUltra) {
    this.sampleSurface(
      collector,
      isUltra ? 16 : 10,
      isUltra ? 60 : 44,
      {
        material: MATERIAL_CONFIG.SNOW_SURFACE,
        aoBase: isUltra ? 0.64 : 0.56,
        aoFn: (u, v, base) => {
          const ridge = isUltra
            ? 0.88 + 0.12 * Math.sin(u * 14 + v * TWO_PI * 3)
            : 1;
          return base * ridge * (1 - u * 0.46);
        },
        revealFn: (u) => [0.006 + u * 0.04, 0.055 + u * 0.05]
      },
      (u, v) => {
        const theta = v * TWO_PI;
        const r = 0.16 + u * (isUltra ? 1.54 : 1.42);
        const dune =
          Math.cos(u * HALF_PI) * 0.1 +
          Math.sin(theta * 5 + u * 3.5) * 0.025 * u +
          (isUltra ? Math.cos(u * 16 + theta * 2) * 0.012 * u : 0);
        const y = -1.53 + dune;
        return {
          x: r * Math.cos(theta),
          y,
          z: r * Math.sin(theta),
          cx: 0,
          cy: -1.78,
          cz: 0
        };
      }
    );
  }

  addOrganicTrunkAndRoots(collector, isUltra) {
    const rootCount = isUltra ? 9 : 7;
    this.sampleSurface(
      collector,
      isUltra ? 74 : 62,
      isUltra ? 26 : 22,
      {
        material: MATERIAL_CONFIG.BARK,
        aoBase: 0.9,
        aoFn: (u, v, base) => {
          const groove =
            0.78 + 0.22 * Math.cos(v * TWO_PI * (isUltra ? 12 : 9) + u * 8);
          return base * groove * (0.72 + 0.28 * (1 - u * 0.45));
        },
        revealFn: (u) => {
          const start = lerp(
            TREE_CONFIG.TRUNK_START,
            TREE_CONFIG.TRUNK_END - 0.03,
            u
          );
          return [start, start + 0.03];
        }
      },
      (u, v) => {
        const theta = v * TWO_PI;
        const y = -1.52 + u * 2.86;
        const curveX = Math.sin(u * Math.PI * 1.15) * 0.032;
        const curveZ = Math.cos(u * Math.PI * 0.9) * 0.024 - 0.015;

        const rootLobe = Math.max(0, Math.cos(rootCount * theta + u * 5.2));
        const rootButtress =
          Math.exp(-u * (isUltra ? 8.8 : 9.5)) *
          (0.16 + (isUltra ? 0.19 : 0.15) * rootLobe * rootLobe);
        const barkFlute =
          1 + (isUltra ? 0.095 : 0.08) * Math.cos(11 * theta + u * 9);
        const knot =
          isUltra && u > 0.22
            ? Math.max(0, Math.cos(u * 26) * Math.cos(theta * 4 + u * 9)) * 0.024
            : 0;
        const r = (0.205 * (1 - u * 0.78) + rootButtress + knot) * barkFlute;

        return {
          x: curveX + r * Math.cos(theta),
          y,
          z: curveZ + r * Math.sin(theta),
          cx: curveX,
          cy: y,
          cz: curveZ
        };
      }
    );
  }

  addBotanicalFirWhorls(collector, isUltra) {
    const whorls = this.getActiveWhorlSpecs();
    const whorlSpan =
      (TREE_CONFIG.TIERS_END - TREE_CONFIG.TIERS_START) / this.tierCount;

    for (let w = 0; w < this.tierCount; w += 1) {
      const spec = whorls[w];
      const wStart = TREE_CONFIG.TIERS_START + w * whorlSpan * 0.92;
      const wEnd = Math.min(TREE_CONFIG.TIERS_END, wStart + whorlSpan * 1.32);

      for (let k = 0; k < spec.count; k += 1) {
        const baseAngle =
          spec.rot +
          (k * TWO_PI) / spec.count +
          (deterministicUnit(w * 31 + k, 5) - 0.5) * 0.08;
        const lenScale = 0.94 + deterministicUnit(w * 19 + k, 13) * 0.12;
        const droopScale = 0.92 + deterministicUnit(w * 23 + k, 29) * 0.16;

        const dirX = Math.cos(baseAngle);
        const dirZ = Math.sin(baseAngle);
        const perpX = -dirZ;
        const perpZ = dirX;

        const uMain = isUltra ? (w < 5 ? 23 : 19) : w < 4 ? 21 : 17;
        const vMain = isUltra ? (w < 5 ? 13 : 11) : w < 4 ? 12 : 10;

        this.sampleSurface(
          collector,
          uMain,
          vMain,
          {
            material: MATERIAL_CONFIG.PINE,
            aoBase: spec.ao,
            aoFn: (u, v, base) => {
              const s = (v - 0.5) * 2;
              const radialLight = 0.28 + 0.72 * Math.pow(u, 0.7);
              const ridgeLight = 0.74 + 0.26 * (1 - s * s);
              return base * radialLight * ridgeLight;
            },
            revealFn: (u) => {
              const s = lerp(wStart, wEnd - 0.022, u * 0.88);
              return [s, s + 0.024];
            },
            snowSlotFn: (u, v, pt, ny) => {
              const s = Math.abs((v - 0.5) * 2);
              if (u < 0.36 || u > 0.94 || s > 0.62 || ny < 0.28) {
                return -1;
              }
              const theta =
                ((Math.atan2(pt.z, pt.x) % TWO_PI) + TWO_PI) % TWO_PI;
              const sector =
                Math.floor((theta / TWO_PI) * this.angleSectors) %
                this.angleSectors;
              const slot = w * this.angleSectors + sector;
              if (
                u >= 0.56 &&
                u <= 0.76 &&
                s <= 0.24 &&
                this.snowAnchorValid[slot] === 0
              ) {
                this.snowAnchorX[slot] = pt.x;
                this.snowAnchorY[slot] = pt.y + 0.042;
                this.snowAnchorZ[slot] = pt.z;
                this.snowAnchorValid[slot] = 1;
              }
              return slot;
            }
          },
          (u, v) => {
            const s = (v - 0.5) * 2;
            const twigFreq = isUltra ? 9.5 : 7.5;
            const twigScallop = 1 + 0.17 * Math.cos(u * Math.PI * twigFreq);
            const featherEnv =
              Math.sin(Math.pow(u, 0.64) * Math.PI * 0.95) * twigScallop;
            const side = s * spec.width * featherEnv;
            const forward = 0.055 + u * spec.len * lenScale;

            const crownCushion =
              (1 - s * s) * 0.088 * Math.sin(Math.pow(u, 0.55) * Math.PI);
            const needleSpray =
              Math.cos(s * Math.PI * (isUltra ? 4.5 : 3.5)) *
                0.017 *
                featherEnv -
              Math.abs(s) * 0.038 * featherEnv;
            const tipLift =
              Math.pow(Math.max(0, u - 0.7) / 0.3, 1.85) * spec.curl;

            const y =
              spec.yBase +
              Math.sin(u * Math.PI * 0.56) * spec.arch -
              Math.pow(u, 1.62) * spec.droop * droopScale +
              tipLift +
              crownCushion +
              needleSpray;

            return {
              x: dirX * forward + perpX * side,
              y,
              z: dirZ * forward + perpZ * side,
              cx: dirX * forward * 0.7,
              cy: y - 0.14,
              cz: dirZ * forward * 0.7
            };
          }
        );

        if (isUltra && w < this.tierCount - 2) {
          const forkPositions = [0.46, 0.7];
          for (let fp = 0; fp < forkPositions.length; fp += 1) {
            const uAnchor = forkPositions[fp];
            const anchorPt = evaluateBoughCenterline(
              spec,
              baseAngle,
              uAnchor * lenScale
            );
            const shootLen = spec.len * (fp === 0 ? 0.32 : 0.22);
            const shootWidth = spec.width * 0.48;

            for (let sideSign = -1; sideSign <= 1; sideSign += 2) {
              const shootAngle = baseAngle + sideSign * 0.58;
              const sdx = Math.cos(shootAngle);
              const sdz = Math.sin(shootAngle);
              const spx = -sdz;
              const spz = sdx;

              this.sampleSurface(
                collector,
                8,
                5,
                {
                  material: MATERIAL_CONFIG.PINE,
                  aoBase: spec.ao * 0.96,
                  aoFn: (u, _v, base) => base * (0.55 + 0.45 * u),
                  revealFn: (u) => {
                    const s = lerp(
                      wStart + (wEnd - wStart) * uAnchor * 0.8,
                      wEnd - 0.015,
                      u
                    );
                    return [s, s + 0.02];
                  }
                },
                (u, v) => {
                  const s = (v - 0.5) * 2;
                  const env = Math.sin(Math.pow(u, 0.65) * Math.PI * 0.96);
                  const lat = s * shootWidth * env;
                  const fwd = u * shootLen;
                  const lift =
                    (1 - s * s) * 0.038 * env -
                    Math.pow(u, 1.5) * 0.045 +
                    Math.pow(Math.max(0, u - 0.65) / 0.35, 1.8) * 0.035;
                  const y = anchorPt.y + lift;

                  return {
                    x: anchorPt.x + sdx * fwd + spx * lat,
                    y,
                    z: anchorPt.z + sdz * fwd + spz * lat,
                    cx: anchorPt.x + sdx * fwd * 0.5,
                    cy: y - 0.08,
                    cz: anchorPt.z + sdz * fwd * 0.5
                  };
                }
              );
            }
          }
        }

        if (w < this.tierCount - 1 && k % 2 === 0) {
          const innerAngle = baseAngle + Math.PI / spec.count;
          const inDirX = Math.cos(innerAngle);
          const inDirZ = Math.sin(innerAngle);
          const inPerpX = -inDirZ;
          const inPerpZ = inDirX;

          this.sampleSurface(
            collector,
            10,
            6,
            {
              material: MATERIAL_CONFIG.PINE,
              aoBase: spec.ao * 0.64,
              aoFn: (u, _v, base) => base * (0.28 + 0.72 * u),
              revealFn: (u) => {
                const s = lerp(wStart, wEnd - 0.025, u * 0.8);
                return [s, s + 0.025];
              }
            },
            (u, v) => {
              const s = (v - 0.5) * 2;
              const profile = Math.sin(Math.pow(u, 0.66) * Math.PI * 0.94);
              const side = s * spec.width * 0.82 * profile;
              const forward = 0.05 + u * spec.len * 0.74;
              const dome = (1 - s * s) * 0.065 * profile;
              const y =
                spec.yBase +
                0.09 +
                Math.sin(u * Math.PI * 0.55) * spec.arch * 0.8 -
                Math.pow(u, 1.55) * spec.droop * 0.72 +
                dome;

              return {
                x: inDirX * forward + inPerpX * side,
                y,
                z: inDirZ * forward + inPerpZ * side,
                cx: inDirX * forward * 0.6,
                cy: y - 0.12,
                cz: inDirZ * forward * 0.6
              };
            }
          );
        }
      }
    }

    const crownStart = TREE_CONFIG.TIERS_END - 0.055;
    this.sampleSurface(
      collector,
      isUltra ? 20 : 16,
      isUltra ? 16 : 14,
      {
        material: MATERIAL_CONFIG.PINE,
        aoBase: 1.0,
        aoFn: (u, _v, base) => base * (0.62 + 0.38 * u),
        revealFn: (u) => {
          const s = lerp(crownStart, TREE_CONFIG.TIERS_END - 0.012, u);
          return [s, s + 0.014];
        }
      },
      (u, v) => {
        const theta = v * TWO_PI;
        const y = 1.06 + u * 0.34;
        const ribs = 1 + 0.18 * Math.cos(5 * theta + u * 4);
        const r = 0.15 * Math.pow(1 - u * 0.92, 1.15) * ribs;
        return {
          x: r * Math.cos(theta),
          y,
          z: r * Math.sin(theta),
          cx: 0,
          cy: y - 0.04,
          cz: 0
        };
      }
    );
  }

  evaluateTreeOuterRadius(y) {
    const t = clamp((y - -0.98) / (1.16 - -0.98), 0, 1);
    return lerp(1.32, 0.2, Math.pow(t, 0.88));
  }

  addFestoonedGarlandTubes(collector, isUltra) {
    const turns = isUltra ? 4.25 : 3.65;
    const yMin = -0.98;
    const yMax = 1.06;
    const strandCount = isUltra ? 3 : 2;

    for (let strand = 0; strand < strandCount; strand += 1) {
      const isCounterPearl = strand === 2;
      const phaseOffset = strand * (TWO_PI / strandCount);
      const tubeRadius =
        strand === 0 ? 0.032 : strand === 1 ? 0.024 : 0.019;
      const festoonLobes = strand === 0 ? 9 : 8;

      const evalSpine = (u) => {
        const dir = isCounterPearl ? -1 : 1;
        const theta = dir * u * turns * TWO_PI + phaseOffset;
        const baseY = lerp(yMin, yMax, u);
        const catenary = isCounterPearl
          ? Math.sin(theta * 3) * 0.025
          : -Math.abs(Math.sin(theta * festoonLobes * 0.5)) *
            0.078 *
            (1 - u * 0.48);
        const y = baseY + catenary;
        const envR =
          this.evaluateTreeOuterRadius(baseY) *
          (strand === 0 ? 0.99 : strand === 1 ? 0.93 : 0.96);
        return {
          x: envR * Math.cos(theta),
          y,
          z: envR * Math.sin(theta)
        };
      };

      const mat =
        strand === 0
          ? MATERIAL_CONFIG.GARLAND
          : strand === 1
            ? MATERIAL_CONFIG.AMBER_ORNAMENT
            : MATERIAL_CONFIG.SILVER_ORNAMENT;

      this.sampleSurface(
        collector,
        isUltra ? 200 : 175,
        6,
        {
          material: mat,
          aoBase: 0.98,
          aoFn: (_u, _v, base) => base,
          revealFn: (u) => {
            const s = lerp(
              TREE_CONFIG.GARLAND_START,
              TREE_CONFIG.GARLAND_END - 0.02,
              u
            );
            return [s, s + 0.022];
          },
          twinkle: 1.2 + strand * 1.3
        },
        (u, v) => {
          const c = evalSpine(u);
          const cNext = evalSpine(Math.min(1, u + 0.004));
          let tx = cNext.x - c.x;
          let ty = cNext.y - c.y;
          let tz = cNext.z - c.z;
          const tLen = Math.hypot(tx, ty, tz) || 1;
          tx /= tLen;
          ty /= tLen;
          tz /= tLen;

          let ux = 0;
          let uy = 1;
          let uz = 0;
          if (Math.abs(ty) > 0.9) {
            ux = 1;
            uy = 0;
          }

          let px = ty * uz - tz * uy;
          let py = tz * ux - tx * uz;
          let pz = tx * uy - ty * ux;
          const pLen = Math.hypot(px, py, pz) || 1;
          px /= pLen;
          py /= pLen;
          pz /= pLen;

          const qx = ty * pz - tz * py;
          const qy = tz * px - tx * pz;
          const qz = tx * py - ty * px;

          const phi = v * TWO_PI;
          const beadPulse = isCounterPearl
            ? 0.65 + 0.65 * Math.abs(Math.sin(u * Math.PI * 86))
            : 1 + 0.24 * Math.sin(u * Math.PI * 64);
          const r = tubeRadius * beadPulse;
          const cosP = Math.cos(phi);
          const sinP = Math.sin(phi);

          return {
            x: c.x + (px * cosP + qx * sinP) * r,
            y: c.y + (py * cosP + qy * sinP) * r,
            z: c.z + (pz * cosP + qz * sinP) * r,
            cx: c.x,
            cy: c.y,
            cz: c.z
          };
        }
      );
    }
  }

  addSphericalGlassBaubles(collector, isUltra) {
    const whorls = this.getActiveWhorlSpecs();
    const ornamentMaterials = [
      MATERIAL_CONFIG.RED_ORNAMENT,
      MATERIAL_CONFIG.STAR_GOLD,
      MATERIAL_CONFIG.SILVER_ORNAMENT,
      MATERIAL_CONFIG.AMBER_ORNAMENT,
      MATERIAL_CONFIG.RED_ORNAMENT
    ];

    const baublesPerWhorl = isUltra
      ? [5, 5, 4, 4, 4, 3, 3, 3, 2, 1, 0]
      : [5, 5, 4, 4, 3, 3, 2, 0];

    let baubleIdx = 0;

    for (let w = 0; w < this.tierCount; w += 1) {
      const count = baublesPerWhorl[w] || 0;
      if (count <= 0) {
        continue;
      }

      const spec = whorls[w];
      const step = spec.count / count;

      for (let m = 0; m < count; m += 1) {
        const boughIdx = Math.floor(m * step + (w % 2) * 0.5) % spec.count;
        const baseAngle = spec.rot + (boughIdx * TWO_PI) / spec.count;
        const anchorU = 0.78 + deterministicUnit(baubleIdx, 41) * 0.14;
        const tip = evaluateBoughCenterline(spec, baseAngle, anchorU);

        const radius = lerp(isUltra ? 0.082 : 0.084, 0.054, w / this.tierCount);
        const cx = tip.x;
        const cy = tip.y - radius * 1.15;
        const cz = tip.z;

        const mat =
          ornamentMaterials[(baubleIdx + w) % ornamentMaterials.length];
        const order = clamp(
          (w * 0.8 + (m / count) * 0.35) / Math.max(1, this.tierCount - 1),
          0,
          1
        );
        const rStart = lerp(
          TREE_CONFIG.BAUBLES_START,
          TREE_CONFIG.BAUBLES_END - 0.025,
          order
        );
        const twinkleSeed = 0.5 + deterministicUnit(baubleIdx, 73) * TWO_PI;

        this.sampleSurface(
          collector,
          isUltra ? 10 : 9,
          isUltra ? 16 : 14,
          {
            material: mat,
            aoBase: 1.0,
            aoFn: (u) => 0.58 + 0.42 * (1 - u * 0.55),
            revealFn: () => [rStart, rStart + 0.025],
            twinkle: twinkleSeed
          },
          (u, v) => {
            const phi = u * Math.PI;
            const theta = v * TWO_PI;
            const sinP = Math.sin(phi);
            return {
              x: cx + radius * sinP * Math.cos(theta),
              y: cy + radius * Math.cos(phi),
              z: cz + radius * sinP * Math.sin(theta),
              cx,
              cy,
              cz
            };
          }
        );

        if (isUltra) {
          const capR = radius * 0.34;
          const capBaseY = cy + radius * 0.92;
          this.sampleSurface(
            collector,
            3,
            8,
            {
              material: MATERIAL_CONFIG.STAR_GOLD,
              aoBase: 1.0,
              aoFn: () => 0.96,
              revealFn: () => [rStart, rStart + 0.025]
            },
            (u, v) => {
              const theta = v * TWO_PI;
              const r = capR * (1 - u * 0.25);
              return {
                x: cx + r * Math.cos(theta),
                y: capBaseY + u * radius * 0.32,
                z: cz + r * Math.sin(theta),
                cx,
                cy: capBaseY,
                cz
              };
            }
          );
        }

        baubleIdx += 1;
      }
    }
  }

  addUltraFinialDropsAndCandles(collector) {
    const whorls = ULTRA_WHORL_SPECS;

    for (let w = 0; w < 7; w += 1) {
      const spec = whorls[w];
      const dropCount = 2;
      for (let d = 0; d < dropCount; d += 1) {
        const boughIdx =
          Math.floor((d + 0.5) * (spec.count / dropCount) + w) % spec.count;
        const angle = spec.rot + (boughIdx * TWO_PI) / spec.count;
        const tip = evaluateBoughCenterline(spec, angle, 0.9);

        const dropLen = lerp(0.19, 0.13, w / 7);
        const dropRad = lerp(0.044, 0.032, w / 7);
        const topY = tip.y - 0.02;
        const mat =
          (w + d) % 2 === 0
            ? MATERIAL_CONFIG.SILVER_ORNAMENT
            : MATERIAL_CONFIG.STAR_GOLD;
        const rStart = lerp(
          TREE_CONFIG.BAUBLES_START + 0.02,
          TREE_CONFIG.BAUBLES_END - 0.015,
          w / 7
        );

        this.sampleSurface(
          collector,
          10,
          10,
          {
            material: mat,
            aoBase: 1.0,
            aoFn: (u) => 0.72 + 0.28 * Math.sin(u * Math.PI),
            revealFn: () => [rStart, rStart + 0.022],
            twinkle: 1.8 + w * 0.7 + d
          },
          (u, v) => {
            const theta = v * TWO_PI;
            const env =
              Math.sin(Math.pow(u, 0.58) * Math.PI) * (1 - u * 0.35);
            const flutes = 1 + 0.16 * Math.cos(6 * theta);
            const r = dropRad * env * flutes;
            const y = topY - u * dropLen;
            return {
              x: tip.x + r * Math.cos(theta),
              y,
              z: tip.z + r * Math.sin(theta),
              cx: tip.x,
              cy: y,
              cz: tip.z
            };
          }
        );
      }
    }

    for (let w = 1; w < 9; w += 1) {
      const spec = whorls[w];
      const candleCount = 2;
      for (let c = 0; c < candleCount; c += 1) {
        const boughIdx =
          Math.floor(c * (spec.count / candleCount) + 2 + w) % spec.count;
        const angle = spec.rot + (boughIdx * TWO_PI) / spec.count;
        const perch = evaluateBoughCenterline(spec, angle, 0.86);

        const waxH = 0.095;
        const waxR = 0.019;
        const rStart = lerp(
          TREE_CONFIG.BAUBLES_START + 0.03,
          TREE_CONFIG.BAUBLES_END - 0.01,
          w / 9
        );

        this.sampleSurface(
          collector,
          5,
          7,
          {
            material: MATERIAL_CONFIG.SNOW_SURFACE,
            aoBase: 0.96,
            aoFn: () => 0.95,
            revealFn: () => [rStart, rStart + 0.02]
          },
          (u, v) => {
            const theta = v * TWO_PI;
            return {
              x: perch.x + waxR * Math.cos(theta),
              y: perch.y + 0.01 + u * waxH,
              z: perch.z + waxR * Math.sin(theta),
              cx: perch.x,
              cy: perch.y + 0.01 + u * waxH,
              cz: perch.z
            };
          }
        );

        const flameBaseY = perch.y + 0.015 + waxH;
        this.sampleSurface(
          collector,
          6,
          7,
          {
            material: MATERIAL_CONFIG.STAR_GOLD,
            aoBase: 1.0,
            aoFn: () => 1.0,
            revealFn: () => [rStart + 0.01, rStart + 0.025],
            twinkle: 0.8 + w * 1.1 + c * 2.3
          },
          (u, v) => {
            const theta = v * TWO_PI;
            const flameEnv = Math.sin(Math.pow(u, 0.6) * Math.PI) * (1 - u * 0.45);
            const r = 0.025 * flameEnv;
            const y = flameBaseY + u * 0.068;
            return {
              x: perch.x + r * Math.cos(theta),
              y,
              z: perch.z + r * Math.sin(theta),
              cx: perch.x,
              cy: flameBaseY + 0.025,
              cz: perch.z
            };
          }
        );
      }
    }
  }

  addStandardBethlehemStar(collector) {
    const starCy = 1.54;
    const rays = [
      { dx: 0, dy: 1, dz: 0, len: 0.36, thick: 0.082 },
      { dx: 0, dy: -1, dz: 0, len: 0.28, thick: 0.072 },
      { dx: 1, dy: 0, dz: 0, len: 0.33, thick: 0.076 },
      { dx: -1, dy: 0, dz: 0, len: 0.33, thick: 0.076 },
      { dx: 0, dy: 0, dz: 1, len: 0.26, thick: 0.068 },
      { dx: 0, dy: 0, dz: -1, len: 0.26, thick: 0.068 },
      { dx: 0.707, dy: 0.707, dz: 0, len: 0.23, thick: 0.054 },
      { dx: -0.707, dy: 0.707, dz: 0, len: 0.23, thick: 0.054 },
      { dx: 0.707, dy: -0.707, dz: 0, len: 0.22, thick: 0.054 },
      { dx: -0.707, dy: -0.707, dz: 0, len: 0.22, thick: 0.054 }
    ];
    this.buildStarRays(collector, starCy, rays, 9, 8);
  }

  addUltraHaloBethlehemStar(collector) {
    const starCy = 1.56;
    const rays = [
      { dx: 0, dy: 1, dz: 0, len: 0.41, thick: 0.088 },
      { dx: 0, dy: -1, dz: 0, len: 0.31, thick: 0.076 },
      { dx: 1, dy: 0, dz: 0, len: 0.37, thick: 0.082 },
      { dx: -1, dy: 0, dz: 0, len: 0.37, thick: 0.082 },
      { dx: 0, dy: 0, dz: 1, len: 0.3, thick: 0.072 },
      { dx: 0, dy: 0, dz: -1, len: 0.3, thick: 0.072 },
      { dx: 0.707, dy: 0.707, dz: 0, len: 0.26, thick: 0.058 },
      { dx: -0.707, dy: 0.707, dz: 0, len: 0.26, thick: 0.058 },
      { dx: 0.707, dy: -0.707, dz: 0, len: 0.25, thick: 0.058 },
      { dx: -0.707, dy: -0.707, dz: 0, len: 0.25, thick: 0.058 },
      { dx: 0.577, dy: 0.577, dz: 0.577, len: 0.2, thick: 0.044 },
      { dx: -0.577, dy: 0.577, dz: 0.577, len: 0.2, thick: 0.044 },
      { dx: 0.577, dy: 0.577, dz: -0.577, len: 0.2, thick: 0.044 },
      { dx: -0.577, dy: 0.577, dz: -0.577, len: 0.2, thick: 0.044 }
    ];

    this.buildStarRays(collector, starCy, rays, 11, 8);

    const ringR = 0.23;
    const tubeR = 0.017;
    this.sampleSurface(
      collector,
      7,
      40,
      {
        material: MATERIAL_CONFIG.GARLAND,
        aoBase: 1.0,
        aoFn: () => 0.96,
        revealFn: () => [
          TREE_CONFIG.STAR_START + 0.025,
          TREE_CONFIG.STAR_END
        ],
        twinkle: 2.4
      },
      (u, v) => {
        const phi = u * TWO_PI;
        const theta = v * TWO_PI;
        const cx = ringR * Math.cos(theta);
        const cy = starCy + ringR * Math.sin(theta);
        const r = ringR + tubeR * Math.cos(phi);
        return {
          x: r * Math.cos(theta),
          y: starCy + r * Math.sin(theta),
          z: tubeR * Math.sin(phi),
          cx,
          cy,
          cz: 0
        };
      }
    );
  }

  buildStarRays(collector, starCy, rays, uSteps, vSteps) {
    for (let r = 0; r < rays.length; r += 1) {
      const ray = rays[r];
      let ux = 0;
      let uy = 0;
      let uz = 1;
      if (Math.abs(ray.dz) > 0.8) {
        ux = 1;
        uz = 0;
      }

      let px = ray.dy * uz - ray.dz * uy;
      let py = ray.dz * ux - ray.dx * uz;
      let pz = ray.dx * uy - ray.dy * ux;
      const pLen = Math.hypot(px, py, pz) || 1;
      px /= pLen;
      py /= pLen;
      pz /= pLen;

      const qx = ray.dy * pz - ray.dz * py;
      const qy = ray.dz * px - ray.dx * pz;
      const qz = ray.dx * py - ray.dy * px;

      this.sampleSurface(
        collector,
        uSteps,
        vSteps,
        {
          material: MATERIAL_CONFIG.STAR_GOLD,
          aoBase: 1.0,
          aoFn: (u) => 0.82 + 0.18 * (1 - u * 0.4),
          revealFn: (u) => {
            const s = lerp(
              TREE_CONFIG.STAR_START,
              TREE_CONFIG.STAR_END - 0.018,
              u * 0.85
            );
            return [s, s + 0.02];
          },
          twinkle: 3.1 + r * 0.4
        },
        (u, v) => {
          const theta = v * TWO_PI;
          const diamond =
            1 / (Math.abs(Math.cos(theta)) + Math.abs(Math.sin(theta)));
          const rad = ray.thick * (1 - Math.pow(u, 0.88)) * diamond;
          const dist = u * ray.len;
          const lx = px * Math.cos(theta) * rad + qx * Math.sin(theta) * rad;
          const ly = py * Math.cos(theta) * rad + qy * Math.sin(theta) * rad;
          const lz = pz * Math.cos(theta) * rad + qz * Math.sin(theta) * rad;

          return {
            x: ray.dx * dist + lx,
            y: starCy + ray.dy * dist + ly,
            z: ray.dz * dist + lz,
            cx: 0,
            cy: starCy,
            cz: 0
          };
        }
      );
    }
  }

  addStandard3DGifts(collector) {
    for (let g = 0; g < STANDARD_GIFT_SPECS.length; g += 1) {
      const box = STANDARD_GIFT_SPECS[g];
      this.addRectangularGiftPackage(collector, box, false);
    }
  }

  addUltraLuxury3DGifts(collector) {
    this.addRectangularGiftPackage(
      collector,
      {
        id: 1,
        cx: -0.92,
        cy: -1.35,
        cz: 0.52,
        hx: 0.24,
        hy: 0.175,
        hz: 0.22,
        yaw: 0.44,
        boxMaterial: MATERIAL_CONFIG.RED_ORNAMENT,
        ribbonMaterial: MATERIAL_CONFIG.STAR_GOLD,
        revealStart: 0.8,
        revealEnd: 0.87
      },
      true
    );

    this.addRectangularGiftPackage(
      collector,
      {
        id: 2,
        cx: 0.0,
        cy: -1.38,
        cz: 0.88,
        hx: 0.26,
        hy: 0.145,
        hz: 0.24,
        yaw: -0.2,
        boxMaterial: MATERIAL_CONFIG.GARLAND,
        ribbonMaterial: MATERIAL_CONFIG.SILVER_ORNAMENT,
        revealStart: 0.85,
        revealEnd: 0.91,
        skipTopBow: true
      },
      true
    );

    this.addRectangularGiftPackage(
      collector,
      {
        id: 2,
        cx: 0.0,
        cy: -1.11,
        cz: 0.88,
        hx: 0.17,
        hy: 0.115,
        hz: 0.16,
        yaw: 0.34,
        boxMaterial: MATERIAL_CONFIG.RED_ORNAMENT,
        ribbonMaterial: MATERIAL_CONFIG.SILVER_ORNAMENT,
        revealStart: 0.875,
        revealEnd: 0.93
      },
      true
    );

    this.addCylindricalHatboxGift(collector, {
      id: 3,
      cx: 0.92,
      cy: -1.35,
      cz: 0.5,
      radius: 0.245,
      hy: 0.17,
      yaw: -0.45,
      boxMaterial: MATERIAL_CONFIG.SILVER_ORNAMENT,
      ribbonMaterial: MATERIAL_CONFIG.AMBER_ORNAMENT,
      revealStart: 0.9,
      revealEnd: 0.98
    });
  }

  addRectangularGiftPackage(collector, box, isUltra) {
    const cosB = Math.cos(box.yaw);
    const sinB = Math.sin(box.yaw);

    const toWorld = (lx, ly, lz, isTopLid = false) => ({
      x: box.cx + lx * cosB + lz * sinB,
      y: box.cy + ly,
      z: box.cz - lx * sinB + lz * cosB,
      cx: box.cx,
      cy: isTopLid ? box.cy - 0.05 : box.cy,
      cz: box.cz
    });

    const ribbonHalf = isUltra ? 0.044 : 0.046;
    const lidScale = isUltra ? 1.075 : 1.04;
    const lidRimDrop = isUltra ? 0.056 : 0;

    this.sampleSurface(
      collector,
      isUltra ? 16 : 12,
      isUltra ? 16 : 12,
      {
        material: box.boxMaterial,
        aoBase: 0.98,
        giftId: box.id,
        isLid: true,
        rotates: false,
        aoFn: (_u, _v, base) => base,
        revealFn: () => [box.revealStart, box.revealEnd]
      },
      (u, v) => {
        const lx = (u * 2 - 1) * box.hx * lidScale;
        const lz = (v * 2 - 1) * box.hz * lidScale;
        const absRx = Math.abs(lx);
        const absRz = Math.abs(lz);
        const isRibbon = absRx < ribbonHalf || absRz < ribbonHalf;
        const ribbonEdge =
          isUltra &&
          ((absRx > ribbonHalf * 0.72 && absRx < ribbonHalf) ||
            (absRz > ribbonHalf * 0.72 && absRz < ribbonHalf));
        const lift = isRibbon ? (ribbonEdge ? 0.022 : 0.016) : 0;
        const pt = toWorld(lx, box.hy + lift, lz, true);
        pt.material = isRibbon ? box.ribbonMaterial : box.boxMaterial;
        return pt;
      }
    );

    const faces = [
      { axX: 1, axZ: 0, normZ: 1, spanW: box.hx, depth: box.hz },
      { axX: 1, axZ: 0, normZ: -1, spanW: box.hx, depth: -box.hz },
      { axX: 0, axZ: 1, normX: 1, spanW: box.hz, depth: box.hx },
      { axX: 0, axZ: 1, normX: -1, spanW: box.hz, depth: -box.hx }
    ];

    for (let f = 0; f < faces.length; f += 1) {
      const face = faces[f];

      this.sampleSurface(
        collector,
        isUltra ? 16 : 12,
        isUltra ? 14 : 10,
        {
          material: box.boxMaterial,
          aoBase: 0.92,
          giftId: box.id,
          isLid: false,
          rotates: false,
          aoFn: (_u, v, base) => {
            const underLidShadow =
              isUltra && v > 0.74 && v < 0.86 ? 0.52 : 1;
            return base * underLidShadow * (0.58 + 0.42 * v);
          },
          revealFn: (_u, v) => {
            const s = lerp(box.revealStart, box.revealEnd - 0.02, v * 0.5);
            return [s, box.revealEnd];
          }
        },
        (u, v) => {
          const isLidSkirt = isUltra && v >= 0.84;
          const skirtOut = isLidSkirt ? box.hx * 0.075 : 0;
          const across =
            (u * 2 - 1) * (face.spanW + (isLidSkirt ? skirtOut : 0));
          const ly = (v * 2 - 1) * box.hy;
          const isRibbon =
            Math.abs(across) < ribbonHalf ||
            (!isUltra && v > 0.82 && Math.abs(ly - box.hy * 0.88) < 0.03);
          const bump = (isRibbon ? 0.015 : 0) + skirtOut;

          let lx = 0;
          let lz = 0;
          if (face.axX === 1) {
            lx = across;
            lz = face.depth + (face.normZ > 0 ? bump : -bump);
          } else {
            lz = across;
            lx = face.depth + (face.normX > 0 ? bump : -bump);
          }

          const pt = toWorld(lx, ly, lz, isLidSkirt);
          pt.material = isRibbon ? box.ribbonMaterial : box.boxMaterial;
          return pt;
        }
      );

      if (isUltra && lidRimDrop > 0) {
        this.sampleSurface(
          collector,
          14,
          4,
          {
            material: box.boxMaterial,
            aoBase: 0.96,
            giftId: box.id,
            isLid: true,
            rotates: false,
            aoFn: () => 0.94,
            revealFn: () => [box.revealStart + 0.01, box.revealEnd]
          },
          (u, v) => {
            const across = (u * 2 - 1) * face.spanW * lidScale;
            const ly = box.hy - v * lidRimDrop;
            const isRibbon = Math.abs(across) < ribbonHalf;
            const depthOut =
              (face.axX === 1 ? box.hz : box.hx) * lidScale +
              (isRibbon ? 0.015 : 0);

            let lx = 0;
            let lz = 0;
            if (face.axX === 1) {
              lx = across;
              lz = face.normZ > 0 ? depthOut : -depthOut;
            } else {
              lz = across;
              lx = face.normX > 0 ? depthOut : -depthOut;
            }

            const pt = toWorld(lx, ly, lz, true);
            pt.material = isRibbon ? box.ribbonMaterial : box.boxMaterial;
            return pt;
          }
        );
      }
    }

    if (!box.skipTopBow) {
      this.addFloristBowRosette(
        collector,
        toWorld,
        box.hy + 0.018,
        box.hx,
        box.hz,
        box.ribbonMaterial,
        box.id,
        box.revealStart + 0.02,
        box.revealEnd,
        isUltra
      );
    }
  }

  addCylindricalHatboxGift(collector, drum) {
    const cosB = Math.cos(drum.yaw);
    const sinB = Math.sin(drum.yaw);
    const toWorld = (lx, ly, lz, isTopLid = false) => ({
      x: drum.cx + lx * cosB + lz * sinB,
      y: drum.cy + ly,
      z: drum.cz - lx * sinB + lz * cosB,
      cx: drum.cx,
      cy: isTopLid ? drum.cy - 0.05 : drum.cy,
      cz: drum.cz
    });

    const lidR = drum.radius * 1.075;

    this.sampleSurface(
      collector,
      10,
      36,
      {
        material: drum.boxMaterial,
        aoBase: 0.98,
        giftId: drum.id,
        isLid: true,
        rotates: false,
        aoFn: () => 0.98,
        revealFn: () => [drum.revealStart, drum.revealEnd]
      },
      (u, v) => {
        const theta = v * TWO_PI;
        const r = u * lidR;
        const lx = r * Math.cos(theta);
        const lz = r * Math.sin(theta);
        const isRibbon =
          Math.abs(Math.sin(theta * 3)) < 0.24 || u < 0.18;
        const pt = toWorld(lx, drum.hy + (isRibbon ? 0.016 : 0), lz, true);
        pt.material = isRibbon ? drum.ribbonMaterial : drum.boxMaterial;
        return pt;
      }
    );

    this.sampleSurface(
      collector,
      38,
      14,
      {
        material: drum.boxMaterial,
        aoBase: 0.92,
        giftId: drum.id,
        isLid: false,
        rotates: false,
        aoFn: (_u, v, base) => {
          const underLid = v > 0.72 && v < 0.84 ? 0.54 : 1;
          return base * underLid * (0.58 + 0.42 * v);
        },
        revealFn: (_u, v) => [
          lerp(drum.revealStart, drum.revealEnd - 0.02, v * 0.5),
          drum.revealEnd
        ]
      },
      (u, v) => {
        const theta = u * TWO_PI;
        const isLidBand = v >= 0.84;
        const isRibbon = Math.abs(Math.sin(theta * 3)) < 0.21;
        const pleat = 1 + 0.025 * Math.cos(theta * 18);
        const r =
          (isLidBand ? lidR : drum.radius * pleat) +
          (isRibbon ? 0.014 : 0);
        const ly = (v * 2 - 1) * drum.hy;
        const pt = toWorld(r * Math.cos(theta), ly, r * Math.sin(theta), isLidBand);
        pt.material = isRibbon ? drum.ribbonMaterial : drum.boxMaterial;
        return pt;
      }
    );

    this.addFloristBowRosette(
      collector,
      toWorld,
      drum.hy + 0.018,
      drum.radius * 0.92,
      drum.radius * 0.92,
      drum.ribbonMaterial,
      drum.id,
      drum.revealStart + 0.02,
      drum.revealEnd,
      true
    );
  }

  addFloristBowRosette(
    collector,
    toWorld,
    topY,
    spanX,
    spanZ,
    ribbonMaterial,
    giftId,
    rStart,
    rEnd,
    isUltra
  ) {
    const outerLoops = isUltra ? 6 : 4;
    for (let l = 0; l < outerLoops; l += 1) {
      const loopAngle = (l * TWO_PI) / outerLoops + 0.35;
      const dirX = Math.cos(loopAngle);
      const dirZ = Math.sin(loopAngle);
      const perpX = -dirZ;
      const perpZ = dirX;

      this.sampleSurface(
        collector,
        isUltra ? 14 : 12,
        isUltra ? 6 : 5,
        {
          material: ribbonMaterial,
          aoBase: 1.0,
          giftId,
          isLid: true,
          rotates: false,
          aoFn: (u) => 0.76 + 0.24 * Math.sin(u * Math.PI),
          revealFn: () => [rStart, rEnd]
        },
        (u, v) => {
          const s = (v - 0.5) * 2;
          const archR = Math.sin(u * Math.PI) * (isUltra ? 0.155 : 0.14);
          const archY = Math.sin(u * Math.PI) * (isUltra ? 0.115 : 0.11) * (1 - u * 0.22);
          const cup = (1 - s * s) * 0.012 * Math.sin(u * Math.PI);
          const bandW = s * 0.036 * (0.55 + 0.45 * Math.sin(u * Math.PI));
          return toWorld(
            dirX * archR + perpX * bandW,
            topY + archY + cup,
            dirZ * archR + perpZ * bandW,
            true
          );
        }
      );
    }

    if (!isUltra) {
      return;
    }

    for (let l = 0; l < 4; l += 1) {
      const loopAngle = (l * TWO_PI) / 4 + 0.78;
      const dirX = Math.cos(loopAngle);
      const dirZ = Math.sin(loopAngle);
      const perpX = -dirZ;
      const perpZ = dirX;

      this.sampleSurface(
        collector,
        10,
        5,
        {
          material: ribbonMaterial,
          aoBase: 1.0,
          giftId,
          isLid: true,
          rotates: false,
          aoFn: (u) => 0.85 + 0.15 * Math.sin(u * Math.PI),
          revealFn: () => [rStart + 0.01, rEnd]
        },
        (u, v) => {
          const s = (v - 0.5) * 2;
          const archR = Math.sin(u * Math.PI) * 0.095;
          const archY = 0.045 + Math.sin(u * Math.PI) * 0.095;
          const bandW = s * 0.028 * (0.6 + 0.4 * Math.sin(u * Math.PI));
          return toWorld(
            dirX * archR + perpX * bandW,
            topY + archY,
            dirZ * archR + perpZ * bandW,
            true
          );
        }
      );
    }

    const tailAngles = [-0.42, 0.48];
    for (let t = 0; t < tailAngles.length; t += 1) {
      const ang = tailAngles[t];
      const dx = Math.sin(ang);
      const dz = Math.cos(ang);
      const px = dz;
      const pz = -dx;

      this.sampleSurface(
        collector,
        12,
        4,
        {
          material: ribbonMaterial,
          aoBase: 0.96,
          giftId,
          isLid: true,
          rotates: false,
          aoFn: (u) => 0.72 + 0.28 * (1 - u * 0.4),
          revealFn: () => [rStart + 0.015, rEnd]
        },
        (u, v) => {
          const s = (v - 0.5) * 2;
          const reach = 0.03 + u * (Math.min(spanX, spanZ) + 0.12);
          const drop =
            u < 0.45
              ? Math.sin(u * Math.PI) * 0.02
              : -Math.pow((u - 0.45) / 0.55, 1.45) * 0.18 +
                Math.sin(u * Math.PI * 3.5) * 0.018;
          const w = s * 0.028 * (1 - u * 0.22);
          return toWorld(
            dx * reach + px * w,
            topY + drop,
            dz * reach + pz * w,
            true
          );
        }
      );
    }
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setScrollProgress(progress) {
    this.scrollProgress = clamp(Number(progress) || 0, 0, 1);
  }

  setFadeFactor(alpha) {
    this.fadeFactor = clamp(Number(alpha), 0, 1);
  }

  getFadeFactor() {
    return this.fadeFactor;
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
        SNOW_DUST_CODES[
          (flakeIndex + sectorIndex + tierIndex) % SNOW_DUST_CODES.length
        ];
      return true;
    }

    const neighborOffset = (flakeIndex & 1) === 0 ? 1 : -1;
    const neighborSector =
      (sectorIndex + neighborOffset + this.angleSectors) % this.angleSectors;
    if (tierCap[neighborSector] === 0) {
      tierCap[neighborSector] = 1;
      this.snowGlyph[tierIndex][neighborSector] =
        SNOW_DUST_CODES[(flakeIndex + neighborSector) % SNOW_DUST_CODES.length];
      return true;
    }

    return (flakeIndex & 3) === 0;
  }

  syncActiveSnowTiers() {
    const whorlSpan =
      (TREE_CONFIG.TIERS_END - TREE_CONFIG.TIERS_START) / this.tierCount;
    for (let w = 0; w < this.tierCount; w += 1) {
      const wStart = TREE_CONFIG.TIERS_START + w * whorlSpan * 0.92;
      const active = this.scrollProgress > wStart + 0.025 ? 1 : 0;
      if (active === 0 && this.tierWasActive[w] !== 0) {
        this.snowCap[w].fill(0);
      }
      this.tierWasActive[w] = active;
    }
  }

  render(renderer) {
    if (!renderer) {
      return;
    }

    const cols = renderer.cols;
    const rows = renderer.rows;
    this.ensureCollisionBuffers(cols, rows);
    this.syncActiveSnowTiers();

    for (let g = 0; g < this.giftBounds.length; g += 1) {
      const slot = this.giftBounds[g];
      slot.visible = false;
      slot.progress = 0;
      slot.minCol = cols;
      slot.maxCol = -1;
      slot.minRow = rows;
      slot.maxRow = -1;
    }

    const progress = this.scrollProgress;
    const fadeAlpha = this.fadeFactor;
    if (progress <= 0.004 || fadeAlpha <= 0.02) {
      return;
    }

    const cw = Math.max(1, renderer.cellWidthDevice);
    const ch = Math.max(1, renderer.cellHeightDevice);
    const gridPxW = cols * cw;
    const gridPxH = rows * ch;
    const safeBottomPx = Math.min(
      gridPxH * 0.18,
      Math.max(0, renderer.safeBottomDevicePx || 0)
    );
    const usableGridPxH = Math.max(ch * 12, gridPxH - safeBottomPx);
    const isShortLandscape = gridPxW > usableGridPxH * 1.35 && rows < 56;
    const heightFovMul = isShortLandscape ? 1.04 : 1.18;
    const fovScale =
      Math.min(gridPxW * 1.46, usableGridPxH * heightFovMul) *
      TREE_CONFIG.FOV_FACTOR;
    const centerPxX = gridPxW * 0.5;
    const centerPxY = usableGridPxH * (isShortLandscape ? 0.49 : 0.515);
    const invCw = 1 / cw;
    const invCh = 1 / ch;

    const cosY = Math.cos(this.angleY);
    const sinY = Math.sin(this.angleY);
    const pitch = TREE_CONFIG.CAMERA_PITCH;
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const roll = this.reducedMotion
      ? 0
      : Math.sin(this.elapsed * (TREE_CONFIG.ROTATION_SPEED_RAD * 0.75)) *
        TREE_CONFIG.CAMERA_ROLL_AMP;
    const cosZ = Math.cos(roll);
    const sinZ = Math.sin(roll);

    const giftSwayYaw = this.reducedMotion
      ? 0
      : Math.sin(this.elapsed * 1.15) * 0.045;
    const cosGiftY = Math.cos(giftSwayYaw);
    const sinGiftY = Math.sin(giftSwayYaw);

    const keyLx = 0.54;
    const keyLy = 0.68;
    const keyLz = -0.49;

    const fillLx = -0.62;
    const fillLy = -0.25;
    const fillLz = -0.74;

    const hz = -keyLz + 1;
    const invHLen = 1 / Math.hypot(keyLx, keyLy, hz);
    const halfLx = keyLx * invHLen;
    const halfLy = keyLy * invHLen;
    const halfLz = hz * invHLen;

    const camDist = TREE_CONFIG.CAMERA_DISTANCE;
    const depthScale = TREE_CONFIG.DEPTH_SCALE_Z;
    const centerYOffset = -0.04;

    const pxArr = this.px;
    const pyArr = this.py;
    const pzArr = this.pz;
    const pnxArr = this.pnx;
    const pnyArr = this.pny;
    const pnzArr = this.pnz;
    const paoArr = this.pao;
    const rStartArr = this.pRevealStart;
    const rEndArr = this.pRevealEnd;
    const matArr = this.pMaterial;
    const giftArr = this.pGiftId;
    const lidArr = this.pIsLid;
    const rotArr = this.pRotates;
    const snowArr = this.pSnowSlot;
    const twinkleArr = this.pTwinkle;

    const count = this.pointCount;

    for (let i = 0; i < count; i += 1) {
      const rStart = rStartArr[i];
      if (progress <= rStart) {
        continue;
      }

      if (fadeAlpha < 0.995 && deterministicUnit(i, 913) > fadeAlpha) {
        continue;
      }

      const rEnd = rEndArr[i];
      const localReveal =
        progress >= rEnd
          ? 1
          : (progress - rStart) / Math.max(0.001, rEnd - rStart);

      let px = pxArr[i];
      let py = pyArr[i];
      let pz = pzArr[i];
      const giftId = giftArr[i];

      if (giftId > 0) {
        if (localReveal < 1) {
          py -= (1 - localReveal) * 0.22;
        }
        if ((this.openedGiftMask & (1 << giftId)) !== 0 && lidArr[i] === 1) {
          py += 0.085;
          pz -= 0.045;
        }
      } else if (localReveal < 1) {
        const scaleGrow = 0.35 + 0.65 * localReveal;
        px *= scaleGrow;
        pz *= scaleGrow;
      }

      const py0 = py - centerYOffset;
      const useTreeRot = rotArr[i] === 1;
      const cY = useTreeRot ? cosY : cosGiftY;
      const sY = useTreeRot ? sinY : sinGiftY;

      const x1 = px * cY + pz * sY;
      const z1 = -px * sY + pz * cY;
      const y1 = py0;

      const x2 = useTreeRot ? x1 * cosZ - y1 * sinZ : x1;
      const y2 = useTreeRot ? x1 * sinZ + y1 * cosZ : y1;
      const z2 = z1;

      const y3 = y2 * cosX - z2 * sinX;
      const z3 = y2 * sinX + z2 * cosX;
      const x3 = x2;

      const depth = camDist - z3;
      if (depth <= 0.45) {
        continue;
      }

      const proj = fovScale / depth;
      const screenX = centerPxX + x3 * proj;
      const screenY = centerPxY - y3 * proj;

      const col = (screenX * invCw) | 0;
      const row = (screenY * invCh) | 0;
      if (col < 0 || col >= cols || row < 0 || row >= rows) {
        continue;
      }

      const cellIdx = row * cols + col;
      const zOut = z3 * depthScale + (giftId > 0 ? 4.5 : 0);
      if (zOut < renderer.zBuffer[cellIdx]) {
        continue;
      }

      const rawNx = pnxArr[i];
      const rawNy = pnyArr[i];
      const rawNz = pnzArr[i];

      const nx1 = rawNx * cY + rawNz * sY;
      const nz1 = -rawNx * sY + rawNz * cY;
      const ny1 = rawNy;

      const nx2 = useTreeRot ? nx1 * cosZ - ny1 * sinZ : nx1;
      const ny2 = useTreeRot ? nx1 * sinZ + ny1 * cosZ : ny1;
      const nz2 = nz1;

      const ny3 = ny2 * cosX - nz2 * sinX;
      const nz3 = ny2 * sinX + nz2 * cosX;
      const nx3 = nx2;

      let diffKey = nx3 * keyLx + ny3 * keyLy - nz3 * keyLz;
      if (diffKey < 0) {
        diffKey = -diffKey * 0.34;
      }

      let diffFill = nx3 * fillLx + ny3 * fillLy - nz3 * fillLz;
      if (diffFill < 0) {
        diffFill = 0;
      }

      const absNz = nz3 < 0 ? -nz3 : nz3;
      const rimBase = 1 - (absNz > 1 ? 1 : absNz);
      const rim = rimBase * rimBase * 0.5;

      const specDot = nx3 * halfLx + ny3 * halfLy + nz3 * halfLz;
      let spec = 0;
      if (specDot > 0) {
        const s2 = specDot * specDot;
        const s4 = s2 * s2;
        const s8 = s4 * s4;
        const mat = matArr[i];
        const shininessBoost =
          mat >= MATERIAL_CONFIG.GARLAND && mat <= MATERIAL_CONFIG.STAR_GOLD
            ? 0.74
            : 0.44;
        spec = s8 * s8 * s2 * shininessBoost;
      }

      let lum =
        (0.1 + diffKey * 0.64 + diffFill * 0.2 + rim + spec) * paoArr[i];

      const twinkleSeed = twinkleArr[i];
      if (twinkleSeed > 0 && !this.reducedMotion) {
        const pulse = Math.sin(this.elapsed * 3.4 + twinkleSeed + i * 0.03);
        if (pulse > 0.65) {
          lum += (pulse - 0.65) * 0.72;
        }
      }

      if (giftId > 0 && giftId === this.hoveredGiftId) {
        lum = lum * 1.24 + 0.12;
      } else if (localReveal < 0.85) {
        lum += (1 - localReveal) * 0.18;
      }

      lum *= fadeAlpha;

      if (lum < 0.035) {
        lum = 0.035;
      } else if (lum > 1) {
        lum = 1;
      }

      const rampIdx = clamp((lum * RAMP_MAX_INDEX) | 0, 1, RAMP_MAX_INDEX);
      const charCode = RAMP_CODES[rampIdx];
      const colorIndex = getMaterialColorIndex(matArr[i], lum);

      renderer.charBuffer[cellIdx] = charCode;
      renderer.colorBuffer[cellIdx] = colorIndex;
      renderer.zBuffer[cellIdx] = zOut;
      renderer.hitBuffer[cellIdx] = giftId;

      if (giftId >= 1 && giftId <= 3) {
        const bound = this.giftBounds[giftId - 1];
        bound.visible = localReveal > 0.35;
        if (localReveal > bound.progress) {
          bound.progress = localReveal;
        }
        if (col < bound.minCol) {
          bound.minCol = col;
        }
        if (col > bound.maxCol) {
          bound.maxCol = col;
        }
        if (row < bound.minRow) {
          bound.minRow = row;
        }
        if (row > bound.maxRow) {
          bound.maxRow = row;
        }
      }

      const snowSlot = snowArr[i];
      if (snowSlot >= 0 && z3 >= -0.25 && localReveal > 0.7) {
        if (zOut >= this.upperBranchZByCell[cellIdx]) {
          this.upperBranchSlotByCell[cellIdx] = snowSlot;
          this.upperBranchZByCell[cellIdx] = zOut;
        }
        if (row > 0) {
          const aboveIdx = (row - 1) * cols + col;
          if (zOut >= this.upperBranchZByCell[aboveIdx]) {
            this.upperBranchSlotByCell[aboveIdx] = snowSlot;
            this.upperBranchZByCell[aboveIdx] = zOut;
          }
        }
      }
    }

    for (let g = 0; g < this.giftBounds.length; g += 1) {
      const bound = this.giftBounds[g];
      if (bound.visible && bound.maxCol >= bound.minCol) {
        bound.centerCol = (bound.minCol + bound.maxCol) >> 1;
        bound.centerRow = (bound.minRow + bound.maxRow) >> 1;
        this.fillInteriorGiftHitBox(renderer, bound);
      } else {
        bound.visible = false;
      }
    }

    this.renderAccumulatedSnowDusting(
      renderer,
      cosY,
      sinY,
      cosX,
      sinX,
      cosZ,
      sinZ,
      fovScale,
      centerPxX,
      centerPxY,
      invCw,
      invCh
    );
  }

  fillInteriorGiftHitBox(renderer, bound) {
    const cols = renderer.cols;
    const minR = Math.max(0, bound.minRow);
    const maxR = Math.min(renderer.rows - 1, bound.maxRow);
    const minC = Math.max(0, bound.minCol);
    const maxC = Math.min(cols - 1, bound.maxCol);

    for (let r = minR; r <= maxR; r += 1) {
      let rowFirstHit = -1;
      let rowLastHit = -1;
      const rowOffset = r * cols;

      for (let c = minC; c <= maxC; c += 1) {
        if (renderer.hitBuffer[rowOffset + c] === bound.id) {
          if (rowFirstHit < 0) {
            rowFirstHit = c;
          }
          rowLastHit = c;
        }
      }

      if (rowFirstHit >= 0 && rowLastHit > rowFirstHit) {
        for (let c = rowFirstHit + 1; c < rowLastHit; c += 1) {
          if (renderer.hitBuffer[rowOffset + c] === 0) {
            renderer.hitBuffer[rowOffset + c] = bound.id;
          }
        }
      }
    }
  }

  renderAccumulatedSnowDusting(
    renderer,
    cosY,
    sinY,
    cosX,
    sinX,
    cosZ,
    sinZ,
    fovScale,
    centerPxX,
    centerPxY,
    invCw,
    invCh
  ) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    const camDist = TREE_CONFIG.CAMERA_DISTANCE;
    const depthScale = TREE_CONFIG.DEPTH_SCALE_Z;
    const centerYOffset = -0.04;

    for (let w = 0; w < this.tierCount; w += 1) {
      if (this.tierWasActive[w] === 0) {
        continue;
      }

      const tierCap = this.snowCap[w];
      const tierGlyphs = this.snowGlyph[w];

      for (let s = 0; s < this.angleSectors; s += 1) {
        if (tierCap[s] === 0) {
          continue;
        }

        if (
          this.fadeFactor < 0.995 &&
          deterministicUnit(w * 97 + s, 431) > this.fadeFactor
        ) {
          continue;
        }

        const slot = w * this.angleSectors + s;
        if (this.snowAnchorValid[slot] === 0) {
          continue;
        }

        const px = this.snowAnchorX[slot];
        const py0 = this.snowAnchorY[slot] - centerYOffset;
        const pz = this.snowAnchorZ[slot];

        const x1 = px * cosY + pz * sinY;
        const z1 = -px * sinY + pz * cosY;

        const x2 = x1 * cosZ - py0 * sinZ;
        const y2 = x1 * sinZ + py0 * cosZ;

        const y3 = y2 * cosX - z1 * sinX;
        const z3 = y2 * sinX + z1 * cosX;

        const depth = camDist - z3;
        if (depth <= 0.45) {
          continue;
        }

        const proj = fovScale / depth;
        const col = ((centerPxX + x2 * proj) * invCw) | 0;
        const parentRow = ((centerPxY - y3 * proj) * invCh) | 0;
        const snowRow = parentRow - 1;

        if (col < 0 || col >= cols || snowRow < 0 || snowRow >= rows) {
          continue;
        }

        const zOut = z3 * depthScale + 0.25;
        const colorIndex =
          z3 > 0.22
            ? COLOR_INDEX.FROST_BRIGHT
            : z3 > -0.2
              ? COLOR_INDEX.FROST_PRIMARY
              : COLOR_INDEX.SNOW_MID;

        renderer.setCell(
          col,
          snowRow,
          tierGlyphs[s] || 46,
          colorIndex,
          zOut
        );
      }
    }
  }
}
