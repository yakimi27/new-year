import {
  FINALE_CONFIG,
  MATERIAL_CONFIG,
  TREE_CONFIG,
  getMaterialColorIndex
} from "./config.js";

const TWO_PI = Math.PI * 2;
const RAMP_STRING = TREE_CONFIG.ASCII_RAMP;
const RAMP_CODES = Uint16Array.from(RAMP_STRING, (ch) => ch.charCodeAt(0));
const RAMP_MAX_INDEX = RAMP_CODES.length - 1;

const PART_STATIC = 0;
const PART_LOWER_JAW = 1;
const PART_MOUTH_CAVITY = 2;

function clamp(value, min, max) {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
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

function normalizeVec(x, y, z) {
  const len = Math.hypot(x, y, z);
  if (len <= 1e-6) {
    return [0, 0, 1];
  }
  return [x / len, y / len, z / len];
}

function createCollector() {
  return {
    x: [],
    y: [],
    z: [],
    nx: [],
    ny: [],
    nz: [],
    ao: [],
    mat: [],
    part: [],
    isFur: []
  };
}

function pushPoint(collector, x, y, z, nx, ny, nz, ao, mat, part = PART_STATIC, isFur = 0) {
  const norm = normalizeVec(nx, ny, nz);
  collector.x.push(x);
  collector.y.push(y);
  collector.z.push(z);
  collector.nx.push(norm[0]);
  collector.ny.push(norm[1]);
  collector.nz.push(norm[2]);
  collector.ao.push(clamp(ao, 0.25, 1.0));
  collector.mat.push(mat);
  collector.part.push(part);
  collector.isFur.push(isFur);
}

function sampleSurface(collector, uSteps, vSteps, evalFn, matFn, aoFn, partFn = null, furFn = null) {
  const eps = 0.004;
  for (let iu = 0; iu <= uSteps; iu += 1) {
    const u = iu / uSteps;
    for (let iv = 0; iv <= vSteps; iv += 1) {
      const v = iv / vSteps;
      const p = evalFn(u, v);
      if (!p) {
        continue;
      }
      const pu = evalFn(Math.min(1, u + eps), v) || evalFn(Math.max(0, u - eps), v) || p;
      const pv = evalFn(u, Math.min(1, v + eps)) || evalFn(u, Math.max(0, v - eps)) || p;
      const dux = pu[0] - p[0];
      const duy = pu[1] - p[1];
      const duz = pu[2] - p[2];
      const dvx = pv[0] - p[0];
      const dvy = pv[1] - p[1];
      const dvz = pv[2] - p[2];
      let nx = duy * dvz - duz * dvy;
      let ny = duz * dvx - dux * dvz;
      let nz = dux * dvy - duy * dvx;
      if (Math.hypot(nx, ny, nz) < 1e-6) {
        nx = p[0];
        ny = p[1] - 0.1;
        nz = p[2] + 0.2;
      } else if (nx * p[0] + ny * (p[1] - 0.1) + nz * p[2] < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
      const mat = typeof matFn === "function" ? matFn(u, v, p) : matFn;
      const ao = typeof aoFn === "function" ? aoFn(u, v, p) : aoFn;
      const part = partFn ? partFn(u, v, p) : PART_STATIC;
      const isFur = furFn ? furFn(u, v, p) : 0;
      pushPoint(collector, p[0], p[1], p[2], nx, ny, nz, ao, mat, part, isFur);
    }
  }
}

export class SantaHead3D {
  constructor() {
    this.elapsed = 0;
    this.finaleProgress = 0;
    this.reducedMotion = false;

    this.targetPointerX = 0;
    this.targetPointerY = 0;
    this.hasPointer = false;

    this.yaw = 0;
    this.pitch = 0;
    this.pupilX = 0;
    this.pupilY = 0;

    this.targetMouthOpen = 0;
    this.mouthOpen = 0;

    this.pointCount = 0;
    this.px = null;
    this.py = null;
    this.pz = null;
    this.pnx = null;
    this.pny = null;
    this.pnz = null;
    this.pao = null;
    this.pMat = null;
    this.pPart = null;
    this.pFur = null;

    this.mouthScreenPos = {
      col: 0,
      row: 0,
      xPx: 0,
      yPx: 0,
      visible: false
    };

    this.buildHeadMesh();
  }

  buildHeadMesh() {
    const collector = createCollector();

    sampleSurface(
      collector,
      54,
      36,
      (u, v) => {
        const theta = (u - 0.5) * Math.PI * 1.48;
        const phi = (v - 0.5) * Math.PI * 0.94;
        const cp = Math.cos(phi);
        const rx = 0.78;
        const ry = 0.92;
        const rz = 0.76;
        const x = Math.sin(theta) * cp * rx;
        const y = Math.sin(phi) * ry;
        const z = Math.cos(theta) * cp * rz;
        return [x, y, z];
      },
      (u, v, p) => {
        const ax = Math.abs(p[0]);
        const cheekDistLeft = Math.hypot((p[0] + 0.34) / 0.22, (p[1] + 0.04) / 0.16);
        const cheekDistRight = Math.hypot((p[0] - 0.34) / 0.22, (p[1] + 0.04) / 0.16);
        if (
          p[2] > 0.3 &&
          (cheekDistLeft < 1.0 || cheekDistRight < 1.0)
        ) {
          return MATERIAL_CONFIG.SANTA_CHEEK;
        }
        if (p[2] > 0.5 && ax < 0.16 && p[1] > -0.31 && p[1] < -0.17) {
          return MATERIAL_CONFIG.SANTA_CHEEK;
        }
        return MATERIAL_CONFIG.SANTA_SKIN;
      },
      (u, v, p) => {
        const frontBoost = p[2] > 0 ? 0.16 * p[2] : 0;
        const eyeLeftDist = Math.hypot((p[0] + 0.26) / 0.14, (p[1] - 0.19) / 0.09);
        const eyeRightDist = Math.hypot((p[0] - 0.26) / 0.14, (p[1] - 0.19) / 0.09);
        const socketAO = Math.min(eyeLeftDist, eyeRightDist) < 1.0 ? 0.52 : 1.0;
        const brimAO = p[1] > 0.34 ? 0.72 : 1.0;
        return (0.76 + frontBoost) * socketAO * brimAO;
      },
      (u, v, p) => {
        if (p[2] > 0.38 && Math.abs(p[0]) < 0.2 && p[1] <= -0.25 && p[1] >= -0.45) {
          return PART_LOWER_JAW;
        }
        return PART_STATIC;
      }
    );

    sampleSurface(
      collector,
      20,
      14,
      (u, v) => {
        const theta = (u - 0.5) * Math.PI * 1.1;
        const phi = (v - 0.5) * Math.PI * 0.9;
        const x = Math.sin(theta) * Math.cos(phi) * 0.15;
        const y = 0.02 + Math.sin(phi) * 0.125;
        const z = 0.72 + Math.cos(theta) * Math.cos(phi) * 0.17;
        return [x, y, z];
      },
      MATERIAL_CONFIG.SANTA_CHEEK,
      (u, v, p) => 0.86 + 0.14 * clamp(p[2] - 0.7, 0, 1)
    );

    for (let side = -1; side <= 1; side += 2) {
      sampleSurface(
        collector,
        18,
        10,
        (u, v) => {
          const t = (u - 0.5) * 2;
          const s = (v - 0.5) * 2;
          const x = side * (0.27 + t * 0.17);
          const arch = (1 - t * t) * 0.07 - side * t * 0.02;
          const y = 0.32 + arch + s * 0.048;
          const z = 0.66 + (1 - Math.abs(t) * 0.5) * 0.12 + (1 - s * s) * 0.04;
          return [x, y, z];
        },
        MATERIAL_CONFIG.SANTA_BEARD,
        0.96,
        () => PART_STATIC,
        () => 1
      );
    }

    sampleSurface(
      collector,
      58,
      14,
      (u, v) => {
        const angle = u * TWO_PI;
        const tube = v * TWO_PI;
        const ringRx = 0.83;
        const ringRz = 0.8;
        const tubeR = 0.165 + Math.sin(angle * 7.0) * 0.015;
        const rx = ringRx + Math.cos(tube) * tubeR;
        const rz = ringRz + Math.cos(tube) * tubeR;
        const x = Math.sin(angle) * rx;
        const y = 0.48 + Math.sin(tube) * (tubeR * 0.88) - Math.cos(angle) * 0.05;
        const z = Math.cos(angle) * rz;
        return [x, y, z];
      },
      MATERIAL_CONFIG.SANTA_BEARD,
      (u, v, p) => 0.84 + 0.16 * clamp(p[1] - 0.36, 0, 1),
      () => PART_STATIC,
      () => 1
    );

    sampleSurface(
      collector,
      54,
      34,
      (u, v) => {
        const h = v;
        const angle = u * TWO_PI;
        const taper = Math.pow(1 - h, 0.82);
        const rx = 0.78 * taper + 0.03;
        const rz = 0.74 * taper + 0.03;
        const swayX = Math.pow(h, 1.55) * 0.76;
        const dropY = h > 0.45 ? -Math.pow((h - 0.45) / 0.55, 1.65) * 0.64 : 0;
        const centerX = swayX;
        const centerY = 0.54 + h * 1.18 + dropY;
        const centerZ = -Math.pow(h, 1.35) * 0.24;
        const fold = 1 + Math.sin(h * 11.0 + angle * 2.0) * 0.035;
        const x = centerX + Math.sin(angle) * rx * fold;
        const y = centerY;
        const z = centerZ + Math.cos(angle) * rz * fold;
        return [x, y, z];
      },
      MATERIAL_CONFIG.SANTA_HAT,
      (u, v, p) => 0.72 + 0.28 * clamp(0.6 + p[1] * 0.28 + p[2] * 0.15, 0, 1)
    );

    sampleSurface(
      collector,
      20,
      16,
      (u, v) => {
        const theta = u * TWO_PI;
        const phi = (v - 0.5) * Math.PI;
        const r = 0.165 + Math.sin(theta * 5.0 + phi * 4.0) * 0.012;
        const x = 0.76 + Math.cos(theta) * Math.cos(phi) * r;
        const y = 1.07 + Math.sin(phi) * r;
        const z = -0.24 + Math.sin(theta) * Math.cos(phi) * r;
        return [x, y, z];
      },
      MATERIAL_CONFIG.SANTA_BEARD,
      0.98,
      () => PART_STATIC,
      () => 1
    );

    for (let side = -1; side <= 1; side += 2) {
      sampleSurface(
        collector,
        24,
        14,
        (u, v) => {
          const t = u;
          const s = (v - 0.5) * 2;
          const x = side * (0.04 + t * 0.52);
          const arch = Math.sin(t * Math.PI) * 0.08 - t * 0.11;
          const thickness = (0.115 * (1 - t * 0.42)) * s;
          const y = -0.14 + arch + thickness;
          const z = 0.73 + Math.sin(t * Math.PI * 0.85) * 0.11 + (1 - s * s) * 0.06 - t * 0.14;
          return [x, y, z];
        },
        MATERIAL_CONFIG.SANTA_BEARD,
        (u, v, p) => 0.84 + 0.16 * clamp(p[1] + 0.35, 0, 1),
        () => PART_STATIC,
        () => 1
      );
    }

    sampleSurface(
      collector,
      20,
      10,
      (u, v) => {
        const t = (u - 0.5) * 2;
        const s = (v - 0.5) * 2;
        const x = t * 0.18;
        const y = -0.26 + s * 0.065;
        const z = 0.64 - t * t * 0.05;
        return [x, y, z];
      },
      MATERIAL_CONFIG.SANTA_MOUTH,
      0.55,
      () => PART_MOUTH_CAVITY
    );

    sampleSurface(
      collector,
      58,
      36,
      (u, v) => {
        const sideT = (u - 0.5) * 2;
        const dropT = v;
        const theta = sideT * Math.PI * 0.56;
        const widthScale = Math.pow(1 - dropT, 0.46) * (0.94 + Math.sin(dropT * Math.PI) * 0.08);
        const rx = 0.86 * widthScale;
        const rz = 0.72 * widthScale;
        const yTop = -0.16 + Math.abs(sideT) * 0.38;
        const yBottom = -1.52 + Math.pow(Math.abs(sideT), 1.45) * 0.62;
        const y = yTop + (yBottom - yTop) * dropT;
        const wave = Math.sin(sideT * 11.0 + dropT * 5.0) * 0.032 + Math.cos(dropT * 9.0) * 0.018;
        const x = Math.sin(theta) * (rx + wave);
        const z = Math.cos(theta) * (rz + wave) + Math.sin(dropT * Math.PI) * 0.12 - 0.05;
        if (
          Math.abs(x) < 0.24 &&
          y > -0.34 &&
          y < -0.13 &&
          z > 0.5
        ) {
          return null;
        }
        return [x, y, z];
      },
      MATERIAL_CONFIG.SANTA_BEARD,
      (u, v, p) => {
        const centerBright = 0.78 + 0.22 * (1 - Math.abs(u - 0.5) * 1.4);
        const topShadow = p[1] > -0.35 && Math.abs(p[0]) < 0.28 ? 0.76 : 1.0;
        return centerBright * topShadow;
      },
      (u, v, p) => {
        if (Math.abs(p[0]) < 0.34 && p[1] <= -0.3 && p[1] >= -0.95) {
          return PART_LOWER_JAW;
        }
        return PART_STATIC;
      },
      () => 1
    );

    const count = collector.x.length;
    this.pointCount = count;
    this.px = new Float32Array(collector.x);
    this.py = new Float32Array(collector.y);
    this.pz = new Float32Array(collector.z);
    this.pnx = new Float32Array(collector.nx);
    this.pny = new Float32Array(collector.ny);
    this.pnz = new Float32Array(collector.nz);
    this.pao = new Float32Array(collector.ao);
    this.pMat = new Uint8Array(collector.mat);
    this.pPart = new Uint8Array(collector.part);
    this.pFur = new Uint8Array(collector.isFur);
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setFinaleProgress(progress) {
    this.finaleProgress = clamp(Number(progress) || 0, 0, 1);
  }

  setPointerPosition(normX, normY) {
    this.targetPointerX = clamp(Number(normX) || 0, -1, 1);
    this.targetPointerY = clamp(Number(normY) || 0, -1, 1);
    this.hasPointer = true;
  }

  resetPointerPosition() {
    this.hasPointer = false;
  }

  setMouthOpen(amount) {
    this.targetMouthOpen = clamp(Number(amount) || 0, 0, 1);
  }

  getMouthScreenPos() {
    return this.mouthScreenPos;
  }

  update(dt) {
    if (dt <= 0) {
      return;
    }
    this.elapsed += dt;

    let goalX = this.targetPointerX;
    let goalY = this.targetPointerY;

    if (!this.hasPointer) {
      const idleScale = this.reducedMotion ? 0.12 : 0.34;
      goalX = Math.sin(this.elapsed * FINALE_CONFIG.IDLE_GAZE_SPEED) * idleScale;
      goalY = Math.cos(this.elapsed * FINALE_CONFIG.IDLE_GAZE_SPEED * 0.72) * idleScale * 0.6;
    }

    const dampScale = this.reducedMotion ? 0.55 : 1.0;
    const headAlpha = 1 - Math.exp(-FINALE_CONFIG.HEAD_DAMP_RATE * dampScale * dt);
    const pupilAlpha = 1 - Math.exp(-FINALE_CONFIG.PUPIL_DAMP_RATE * dampScale * dt);
    const mouthAlpha = 1 - Math.exp(-FINALE_CONFIG.MOUTH_SMOOTH_RATE * dt);

    const maxYaw = this.reducedMotion
      ? FINALE_CONFIG.MAX_YAW_RAD * 0.45
      : FINALE_CONFIG.MAX_YAW_RAD;
    const maxPitch = this.reducedMotion
      ? FINALE_CONFIG.MAX_PITCH_RAD * 0.45
      : FINALE_CONFIG.MAX_PITCH_RAD;

    const targetYaw = goalX * maxYaw;
    const targetPitch = -goalY * maxPitch;

    this.yaw += (targetYaw - this.yaw) * headAlpha;
    this.pitch += (targetPitch - this.pitch) * headAlpha;

    const targetPupilX = goalX * FINALE_CONFIG.PUPIL_MAX_OFFSET_X;
    const targetPupilY = -goalY * FINALE_CONFIG.PUPIL_MAX_OFFSET_Y;
    this.pupilX += (targetPupilX - this.pupilX) * pupilAlpha;
    this.pupilY += (targetPupilY - this.pupilY) * pupilAlpha;

    this.mouthOpen += (this.targetMouthOpen - this.mouthOpen) * mouthAlpha;
    if (this.mouthOpen < 0.005) {
      this.mouthOpen = 0;
    }
  }

  projectPoint(
    px,
    py,
    pz,
    cosY,
    sinY,
    cosX,
    sinX,
    camDist,
    fovScale,
    centerPxX,
    centerPxY,
    invCw,
    invCh
  ) {
    const x1 = px * cosY + pz * sinY;
    const z1 = -px * sinY + pz * cosY;
    const y2 = py * cosX - z1 * sinX;
    const z2 = py * sinX + z1 * cosX;
    const depth = camDist - z2;
    if (depth <= 0.6) {
      return null;
    }
    const proj = fovScale / depth;
    const screenX = centerPxX + x1 * proj;
    const screenY = centerPxY - y2 * proj;
    return {
      col: (screenX * invCw) | 0,
      row: (screenY * invCh) | 0,
      xPx: screenX,
      yPx: screenY,
      z: z2
    };
  }

  render(renderer) {
    if (!renderer) {
      return;
    }
    const emerge = smoothstep(
      FINALE_CONFIG.HEAD_EMERGE_START,
      FINALE_CONFIG.HEAD_EMERGE_END,
      this.finaleProgress
    );
    if (emerge <= 0.02) {
      this.mouthScreenPos.visible = false;
      return;
    }

    const cols = renderer.cols;
    const rows = renderer.rows;
    const cw = Math.max(1, renderer.cellWidthDevice);
    const ch = Math.max(1, renderer.cellHeightDevice);
    const gridPxW = cols * cw;
    const gridPxH = rows * ch;
    const isNarrow = renderer.viewportWidth < 720;

    const fovScale =
      Math.min(gridPxW * (isNarrow ? 1.45 : 1.15), gridPxH * (isNarrow ? 1.12 : 1.18)) *
      0.92;
    const centerShiftX = isNarrow ? 0 : -gridPxW * 0.14;
    const centerShiftY = isNarrow ? -gridPxH * 0.11 : 0.02 * gridPxH;
    const centerPxX = gridPxW * 0.5 + centerShiftX;
    const centerPxY = gridPxH * 0.5 + centerShiftY;
    const invCw = 1 / cw;
    const invCh = 1 / ch;

    const camDist = 4.65 - emerge * 0.72;
    const cosY = Math.cos(this.yaw);
    const sinY = Math.sin(this.yaw);
    const cosX = Math.cos(this.pitch);
    const sinX = Math.sin(this.pitch);

    const keyLx = 0.42;
    const keyLy = 0.56;
    const keyLz = -0.71;
    const fillLx = -0.58;
    const fillLy = -0.18;
    const fillLz = -0.79;
    const hz = -keyLz + 1;
    const invHLen = 1 / Math.hypot(keyLx, keyLy, hz);
    const halfLx = keyLx * invHLen;
    const halfLy = keyLy * invHLen;
    const halfLz = hz * invHLen;

    const zBase = FINALE_CONFIG.Z_SANTA_BASE;
    const depthScale = 14.0;
    const mouthShift = this.mouthOpen * 0.125;

    const pxArr = this.px;
    const pyArr = this.py;
    const pzArr = this.pz;
    const pnxArr = this.pnx;
    const pnyArr = this.pny;
    const pnzArr = this.pnz;
    const paoArr = this.pao;
    const matArr = this.pMat;
    const partArr = this.pPart;
    const furArr = this.pFur;
    const count = this.pointCount;

    for (let i = 0; i < count; i += 1) {
      if (emerge < 0.995 && deterministicUnit(i, 709) > emerge) {
        continue;
      }

      const part = partArr[i];
      let py = pyArr[i];
      if (part === PART_LOWER_JAW) {
        const jawWeight = clamp((-0.18 - py) / 0.25, 0.2, 1.0);
        py -= mouthShift * jawWeight;
      } else if (part === PART_MOUTH_CAVITY) {
        if (this.mouthOpen < 0.08) {
          continue;
        }
        const expand = 0.4 + this.mouthOpen * 0.85;
        py = -0.255 + (py + 0.26) * expand;
      }

      const px = pxArr[i];
      const pz = pzArr[i];

      const x1 = px * cosY + pz * sinY;
      const z1 = -px * sinY + pz * cosY;
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;

      const depth = camDist - z2;
      if (depth <= 0.6) {
        continue;
      }

      const proj = fovScale / depth;
      const col = ((centerPxX + x1 * proj) * invCw) | 0;
      const row = ((centerPxY - y2 * proj) * invCh) | 0;
      if (col < 0 || col >= cols || row < 0 || row >= rows) {
        continue;
      }

      const cellIdx = row * cols + col;
      const zOut = zBase + z2 * depthScale;
      if (zOut < renderer.zBuffer[cellIdx]) {
        continue;
      }

      const nx1 = pnxArr[i] * cosY + pnzArr[i] * sinY;
      const nz1 = -pnxArr[i] * sinY + pnzArr[i] * cosY;
      const ny2 = pnyArr[i] * cosX - nz1 * sinX;
      const nz2 = pnyArr[i] * sinX + nz1 * cosX;

      let diffKey = nx1 * keyLx + ny2 * keyLy - nz2 * keyLz;
      if (diffKey < 0) {
        diffKey = -diffKey * 0.18;
      }
      let diffFill = nx1 * fillLx + ny2 * fillLy - nz2 * fillLz;
      if (diffFill < 0) {
        diffFill = 0;
      }
      const absNz = nz2 < 0 ? -nz2 : nz2;
      const rim = Math.pow(1 - Math.min(1, absNz), 2) * 0.42;
      const specDot = nx1 * halfLx + ny2 * halfLy + nz2 * halfLz;
      const spec = specDot > 0 ? Math.pow(specDot, 14) * 0.45 : 0;

      let lum = (0.14 + diffKey * 0.64 + diffFill * 0.18 + rim + spec) * paoArr[i];
      if (furArr[i] === 1) {
        lum *= 0.94 + deterministicUnit(i, 311) * 0.14;
      }
      lum *= emerge;

      if (lum < 0.03) {
        continue;
      }
      if (lum > 1) {
        lum = 1;
      }

      const rampIdx = clamp((lum * RAMP_MAX_INDEX) | 0, 1, RAMP_MAX_INDEX);
      const charCode = part === PART_MOUTH_CAVITY ? 35 : RAMP_CODES[rampIdx];
      const colorIndex = getMaterialColorIndex(matArr[i], lum);

      renderer.charBuffer[cellIdx] = charCode;
      renderer.colorBuffer[cellIdx] = colorIndex;
      renderer.zBuffer[cellIdx] = zOut;
      renderer.hitBuffer[cellIdx] = 0;
    }

    this.renderEyes(
      renderer,
      emerge,
      cosY,
      sinY,
      cosX,
      sinX,
      camDist,
      fovScale,
      centerPxX,
      centerPxY,
      invCw,
      invCh,
      zBase,
      depthScale
    );

    const mouthPt = this.projectPoint(
      0.0,
      -0.27,
      0.78,
      cosY,
      sinY,
      cosX,
      sinX,
      camDist,
      fovScale,
      centerPxX,
      centerPxY,
      invCw,
      invCh
    );
    if (mouthPt) {
      this.mouthScreenPos.col = mouthPt.col;
      this.mouthScreenPos.row = mouthPt.row;
      this.mouthScreenPos.xPx = mouthPt.xPx / Math.max(1, renderer.dpr);
      this.mouthScreenPos.yPx = mouthPt.yPx / Math.max(1, renderer.dpr);
      this.mouthScreenPos.visible = true;
    } else {
      this.mouthScreenPos.visible = false;
    }
  }

  renderEyes(
    renderer,
    emerge,
    cosY,
    sinY,
    cosX,
    sinX,
    camDist,
    fovScale,
    centerPxX,
    centerPxY,
    invCw,
    invCh,
    zBase,
    depthScale
  ) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    const blinkWave = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.72);
    const isBlinking = blinkWave > 0.985;

    for (let side = -1; side <= 1; side += 2) {
      const eyeCx = side * 0.27;
      const eyeCy = 0.185;
      const eyeCz = 0.735;

      for (let iy = -2; iy <= 2; iy += 1) {
        const ny = iy / 2.2;
        for (let ix = -3; ix <= 3; ix += 1) {
          const nx = ix / 3.2;
          if (nx * nx + ny * ny > 1.0) {
            continue;
          }
          if (isBlinking && Math.abs(iy) >= 1) {
            continue;
          }
          const pt = this.projectPoint(
            eyeCx + nx * 0.11,
            eyeCy + ny * 0.068,
            eyeCz,
            cosY,
            sinY,
            cosX,
            sinX,
            camDist,
            fovScale,
            centerPxX,
            centerPxY,
            invCw,
            invCh
          );
          if (!pt || pt.col < 0 || pt.col >= cols || pt.row < 0 || pt.row >= rows) {
            continue;
          }
          const cellIdx = pt.row * cols + pt.col;
          const zOut = zBase + pt.z * depthScale + 2.5;
          if (zOut < renderer.zBuffer[cellIdx]) {
            continue;
          }
          if (isBlinking) {
            renderer.charBuffer[cellIdx] = 45;
            renderer.colorBuffer[cellIdx] = getMaterialColorIndex(
              MATERIAL_CONFIG.SANTA_BEARD,
              0.85 * emerge
            );
          } else {
            renderer.charBuffer[cellIdx] = 79;
            renderer.colorBuffer[cellIdx] = getMaterialColorIndex(
              MATERIAL_CONFIG.SANTA_EYE,
              0.92 * emerge
            );
          }
          renderer.zBuffer[cellIdx] = zOut;
        }
      }

      if (isBlinking) {
        continue;
      }

      const pupilPt = this.projectPoint(
        eyeCx + this.pupilX,
        eyeCy + this.pupilY,
        eyeCz + 0.035,
        cosY,
        sinY,
        cosX,
        sinX,
        camDist,
        fovScale,
        centerPxX,
        centerPxY,
        invCw,
        invCh
      );
      if (pupilPt && pupilPt.col >= 0 && pupilPt.col < cols && pupilPt.row >= 0 && pupilPt.row < rows) {
        const cellIdx = pupilPt.row * cols + pupilPt.col;
        const zOut = zBase + pupilPt.z * depthScale + 3.2;
        renderer.charBuffer[cellIdx] = 64;
        renderer.colorBuffer[cellIdx] = getMaterialColorIndex(
          MATERIAL_CONFIG.SANTA_EYE,
          0.16 * emerge
        );
        renderer.zBuffer[cellIdx] = zOut;

        if (pupilPt.row - 1 >= 0) {
          const glintIdx = (pupilPt.row - 1) * cols + pupilPt.col;
          renderer.charBuffer[glintIdx] = 46;
          renderer.colorBuffer[glintIdx] = getMaterialColorIndex(
            MATERIAL_CONFIG.SANTA_EYE,
            0.98 * emerge
          );
          renderer.zBuffer[glintIdx] = zOut + 0.4;
        }
      }
    }
  }
}