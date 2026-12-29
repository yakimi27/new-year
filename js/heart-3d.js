import {
  COLOR_INDEX,
  HEART_CONFIG,
  MATERIAL_CONFIG,
  TREE_CONFIG,
  UI_COPY_UK,
  getMaterialColorIndex
} from "./config.js";

const TWO_PI = Math.PI * 2;
const RAMP_CODES = Uint16Array.from(
  TREE_CONFIG.ASCII_RAMP,
  (ch) => ch.charCodeAt(0)
);
const RAMP_MAX = RAMP_CODES.length - 1;

const STATE_SEQUENCE = Object.freeze([
  "red_heart",
  "digit_2",
  "xmas_heart",
  "digit_0",
  "xmas_heart",
  "digit_2",
  "xmas_heart",
  "digit_7"
]);

const DIGIT_BITMAPS = Object.freeze({
  "2": [
    "  #####  ",
    " ####### ",
    "##     ##",
    "      ## ",
    "    ###  ",
    "  ###    ",
    " ##      ",
    "#########",
    "#########"
  ],
  "0": [
    "  #####  ",
    " ####### ",
    "##    ###",
    "##   ####",
    "##  ## ##",
    "####   ##",
    "###    ##",
    " ####### ",
    "  #####  "
  ],
  "7": [
    "#########",
    "#########",
    "      ## ",
    "     ##  ",
    "    ##   ",
    "   ##    ",
    "  ##     ",
    "  ##     ",
    "  ##     "
  ]
});

const BURST_GLYPHS = new Uint16Array([42, 43, 126, 46, 111]);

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

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const u = t - 1;
  return 1 + c3 * u * u * u + c1 * u * u;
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

function createHeartMesh(isChristmas) {
  const x = [];
  const y = [];
  const z = [];
  const nx = [];
  const ny = [];
  const nz = [];
  const mat = [];
  const twinkle = [];

  const thetaSteps = 84;
  const ringSteps = 18;
  const scale = 0.068;

  for (let side = -1; side <= 1; side += 2) {
    for (let ir = 0; ir <= ringSteps; ir += 1) {
      const rFrac = ir / ringSteps;
      const radial = Math.max(0.03, rFrac);
      const pillowZ = Math.sqrt(Math.max(0, 1 - rFrac * rFrac)) * 0.48 * side;

      for (let it = 0; it < thetaSteps; it += 1) {
        const t = (it / thetaSteps) * TWO_PI;
        const st = Math.sin(t);
        const hx = 16 * st * st * st;
        const hy =
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t);

        const px = hx * scale * radial;
        const py = (hy + 2.2) * scale * radial;
        const pz = pillowZ * (0.72 + 0.28 * Math.sin(radial * Math.PI * 0.5));

        const n = normalizeVec(
          px * 0.65,
          py * 0.65,
          side * Math.max(0.22, 1.15 - rFrac * 0.85)
        );

        let pointMat = MATERIAL_CONFIG.RED_ORNAMENT;
        let tw = 0;

        if (isChristmas) {
          const garlandBand = Math.abs(Math.sin(py * 5.8 + px * 2.2 + pz * 3.1));
          const isTopCleft = py > 0.34 && Math.abs(px) < 0.16 && rFrac > 0.6;
          const ornamentHash = deterministicUnit(it * 31 + ir * 97 + (side > 0 ? 7 : 3), 211);

          if (isTopCleft) {
            pointMat = MATERIAL_CONFIG.STAR_GOLD;
            tw = 1.5;
          } else if (garlandBand > 0.92 && rFrac > 0.18) {
            pointMat = MATERIAL_CONFIG.GARLAND;
            tw = (it + ir) * 0.3;
          } else if (rFrac > 0.28 && ornamentHash > 0.955) {
            const pick = (it + ir) % 3;
            pointMat =
              pick === 0
                ? MATERIAL_CONFIG.RED_ORNAMENT
                : pick === 1
                  ? MATERIAL_CONFIG.AMBER_ORNAMENT
                  : MATERIAL_CONFIG.SILVER_ORNAMENT;
            tw = ornamentHash * 6.0;
          } else {
            pointMat = MATERIAL_CONFIG.PINE;
          }
        }

        x.push(px);
        y.push(py);
        z.push(pz);
        nx.push(n[0]);
        ny.push(n[1]);
        nz.push(n[2]);
        mat.push(pointMat);
        twinkle.push(tw);
      }
    }
  }

  return {
    count: x.length,
    x: new Float32Array(x),
    y: new Float32Array(y),
    z: new Float32Array(z),
    nx: new Float32Array(nx),
    ny: new Float32Array(ny),
    nz: new Float32Array(nz),
    mat: new Uint8Array(mat),
    twinkle: new Float32Array(twinkle)
  };
}

function createDigitMesh(digitChar) {
  const bitmap = DIGIT_BITMAPS[digitChar] || DIGIT_BITMAPS["0"];
  const rows = bitmap.length;
  const cols = bitmap[0].length;

  const x = [];
  const y = [];
  const z = [];
  const nx = [];
  const ny = [];
  const nz = [];
  const mat = [];
  const twinkle = [];

  const cellW = 0.165;
  const cellH = 0.195;
  const halfDepth = 0.18;
  const subX = 3;
  const subY = 3;

  const isSolid = (r, c) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) {
      return false;
    }
    return bitmap[r].charAt(c) !== " ";
  };

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!isSolid(r, c)) {
        continue;
      }

      const baseX = (c - (cols - 1) * 0.5) * cellW;
      const baseY = ((rows - 1) * 0.5 - r) * cellH;

      for (let sy = 0; sy < subY; sy += 1) {
        for (let sx = 0; sx < subX; sx += 1) {
          const px = baseX + ((sx + 0.5) / subX - 0.5) * cellW;
          const py = baseY + ((sy + 0.5) / subY - 0.5) * cellH;

          for (let side = -1; side <= 1; side += 2) {
            x.push(px);
            y.push(py);
            z.push(side * halfDepth);
            nx.push(0);
            ny.push(0);
            nz.push(side);
            mat.push(MATERIAL_CONFIG.STAR_GOLD);
            twinkle.push(0.4 + ((r * 7 + c * 3 + sx) % 5) * 0.3);
          }
        }
      }

      const dirs = [
        [0, -1, 0, 1],
        [0, 1, 0, -1],
        [-1, 0, -1, 0],
        [1, 0, 1, 0]
      ];
      for (let d = 0; d < dirs.length; d += 1) {
        const [dc, dr, dxN, dyN] = dirs[d];
        if (isSolid(r + dr, c + dc)) {
          continue;
        }
        for (let sz = 0; sz < 4; sz += 1) {
          const pz = -halfDepth + ((sz + 0.5) / 4) * halfDepth * 2;
          const edgeX = baseX + dxN * cellW * 0.5;
          const edgeY = baseY + dyN * cellH * 0.5;
          x.push(edgeX);
          y.push(edgeY);
          z.push(pz);
          nx.push(dxN);
          ny.push(dyN);
          nz.push(0);
          mat.push(MATERIAL_CONFIG.GARLAND);
          twinkle.push(0.2);
        }
      }
    }
  }

  return {
    count: x.length,
    x: new Float32Array(x),
    y: new Float32Array(y),
    z: new Float32Array(z),
    nx: new Float32Array(nx),
    ny: new Float32Array(ny),
    nz: new Float32Array(nz),
    mat: new Uint8Array(mat),
    twinkle: new Float32Array(twinkle)
  };
}

export class HeartFinale3D {
  constructor() {
    this.elapsed = 0;
    this.heartProgress = 0;
    this.reducedMotion = false;

    this.angleY = 0;
    this.spinVelocity = 0;

    this.stateIndex = 0;
    this.prevStateIndex = 0;
    this.morphAge = 1;
    this.isMorphing = false;

    this.burstAge = 1;
    this.burstActive = false;

    this.hovered = false;
    this.bounds = {
      visible: false,
      minCol: 0,
      maxCol: 0,
      minRow: 0,
      maxRow: 0,
      centerCol: 0,
      centerRow: 0
    };

    this.meshes = {
      red_heart: createHeartMesh(false),
      xmas_heart: createHeartMesh(true),
      digit_2: createDigitMesh("2"),
      digit_0: createDigitMesh("0"),
      digit_7: createDigitMesh("7")
    };
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setHeartProgress(progress) {
    this.heartProgress = clamp(Number(progress) || 0, 0, 1);
  }

  setHovered(isHovered) {
    this.hovered = Boolean(isHovered);
  }

  reset() {
    this.heartProgress = 0;
    this.stateIndex = 0;
    this.prevStateIndex = 0;
    this.isMorphing = false;
    this.morphAge = 1;
    this.burstActive = false;
    this.spinVelocity = 0;
    this.hovered = false;
  }

  getCurrentStateName() {
    return STATE_SEQUENCE[this.stateIndex];
  }

  isInteractive() {
    return this.heartProgress >= HEART_CONFIG.RISE_START + 0.15;
  }

  getBounds() {
    return this.bounds;
  }

  advanceShape() {
    if (!this.isInteractive()) {
      return this.getCurrentStateName();
    }
    this.prevStateIndex = this.stateIndex;
    this.stateIndex = (this.stateIndex + 1) % STATE_SEQUENCE.length;
    this.isMorphing = true;
    this.morphAge = 0;
    this.burstActive = true;
    this.burstAge = 0;
    this.spinVelocity = this.reducedMotion ? 1.8 : HEART_CONFIG.SPIN_KICK_RAD;
    return this.getCurrentStateName();
  }

  update(dt) {
    if (dt <= 0) {
      return;
    }
    this.elapsed += dt;

    const baseOmega = this.reducedMotion
      ? HEART_CONFIG.REDUCED_MOTION_ROTATION_RAD
      : HEART_CONFIG.ROTATION_SPEED_RAD;

    this.angleY += (baseOmega + this.spinVelocity) * dt;
    if (this.angleY >= TWO_PI) {
      this.angleY -= TWO_PI;
    }
    this.spinVelocity *= Math.exp(-3.4 * dt);
    if (Math.abs(this.spinVelocity) < 0.02) {
      this.spinVelocity = 0;
    }

    if (this.isMorphing) {
      this.morphAge += dt;
      if (this.morphAge >= HEART_CONFIG.MORPH_DURATION_SEC) {
        this.morphAge = HEART_CONFIG.MORPH_DURATION_SEC;
        this.isMorphing = false;
      }
    }

    if (this.burstActive) {
      this.burstAge += dt;
      if (this.burstAge >= HEART_CONFIG.BURST_DURATION_SEC) {
        this.burstActive = false;
      }
    }
  }

  renderMesh(
    renderer,
    mesh,
    scaleMul,
    scatterAmt,
    alphaMul,
    centerPxX,
    centerPxY,
    fovScale,
    cosY,
    sinY,
    cosX,
    sinX,
    invCw,
    invCh
  ) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    const camDist = 4.4;
    const zBase = HEART_CONFIG.Z_HEART_BASE;
    const depthScale = 14.0;

    const keyLx = 0.45;
    const keyLy = 0.62;
    const keyLz = -0.64;
    const fillLx = -0.6;
    const fillLy = -0.25;
    const fillLz = -0.76;
    const hz = -keyLz + 1;
    const invH = 1 / Math.hypot(keyLx, keyLy, hz);
    const halfLx = keyLx * invH;
    const halfLy = keyLy * invH;
    const halfLz = hz * invH;

    const count = mesh.count;
    const pxArr = mesh.x;
    const pyArr = mesh.y;
    const pzArr = mesh.z;
    const nxArr = mesh.nx;
    const nyArr = mesh.ny;
    const nzArr = mesh.nz;
    const matArr = mesh.mat;
    const twArr = mesh.twinkle;

    for (let i = 0; i < count; i += 1) {
      if (alphaMul < 0.99 && deterministicUnit(i, 617) > alphaMul) {
        continue;
      }

      let px = pxArr[i] * scaleMul;
      let py = pyArr[i] * scaleMul;
      let pz = pzArr[i] * scaleMul;

      if (scatterAmt > 0.001) {
        const sDirX = deterministicUnit(i, 101) - 0.5;
        const sDirY = deterministicUnit(i, 202) - 0.5;
        const sDirZ = deterministicUnit(i, 303) - 0.5;
        px += sDirX * scatterAmt * 1.45;
        py += sDirY * scatterAmt * 1.45;
        pz += sDirZ * scatterAmt * 1.45;
      }

      const x1 = px * cosY + pz * sinY;
      const z1 = -px * sinY + pz * cosY;
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;

      const depth = camDist - z2;
      if (depth <= 0.5) {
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

      const nx1 = nxArr[i] * cosY + nzArr[i] * sinY;
      const nz1 = -nxArr[i] * sinY + nzArr[i] * cosY;
      const ny2 = nyArr[i] * cosX - nz1 * sinX;
      const nz2 = nyArr[i] * sinX + nz1 * cosX;

      let diffKey = nx1 * keyLx + ny2 * keyLy - nz2 * keyLz;
      if (diffKey < 0) {
        diffKey = -diffKey * 0.25;
      }
      let diffFill = nx1 * fillLx + ny2 * fillLy - nz2 * fillLz;
      if (diffFill < 0) {
        diffFill = 0;
      }
      const absNz = nz2 < 0 ? -nz2 : nz2;
      const rim = Math.pow(1 - Math.min(1, absNz), 2) * 0.5;
      const specDot = nx1 * halfLx + ny2 * halfLy + nz2 * halfLz;
      const spec = specDot > 0 ? Math.pow(specDot, 16) * 0.72 : 0;

      let lum = 0.2 + diffKey * 0.62 + diffFill * 0.22 + rim + spec;
      const tw = twArr[i];
      if (tw > 0 && !this.reducedMotion) {
        const pulse = Math.sin(this.elapsed * 4.2 + tw + i * 0.05);
        if (pulse > 0.55) {
          lum += (pulse - 0.55) * 0.65;
        }
      }
      if (this.hovered) {
        lum = lum * 1.18 + 0.08;
      }
      lum = clamp(lum * alphaMul, 0.08, 1.0);

      const ri = clamp((lum * RAMP_MAX) | 0, 1, RAMP_MAX);
      renderer.charBuffer[cellIdx] = RAMP_CODES[ri];
      renderer.colorBuffer[cellIdx] = getMaterialColorIndex(matArr[i], lum);
      renderer.zBuffer[cellIdx] = zOut;
      renderer.hitBuffer[cellIdx] = HEART_CONFIG.HIT_ID;

      if (col < this.bounds.minCol) {
        this.bounds.minCol = col;
      }
      if (col > this.bounds.maxCol) {
        this.bounds.maxCol = col;
      }
      if (row < this.bounds.minRow) {
        this.bounds.minRow = row;
      }
      if (row > this.bounds.maxRow) {
        this.bounds.maxRow = row;
      }
      this.bounds.visible = true;
    }
  }

  renderBurst(renderer, centerPxX, centerPxY, invCw, invCh) {
    if (!this.burstActive) {
      return;
    }
    const ratio = clamp(this.burstAge / HEART_CONFIG.BURST_DURATION_SEC, 0, 1);
    const ringCount = this.reducedMotion ? 14 : 28;
    const minDim = Math.min(
      renderer.cols * renderer.cellWidthDevice,
      renderer.rows * renderer.cellHeightDevice
    );
    const maxRadius = minDim * (this.reducedMotion ? 0.16 : 0.28);
    const r = minDim * 0.04 + maxRadius * Math.pow(ratio, 0.65);
    const zOut = HEART_CONFIG.Z_HEART_BASE + 16;

    for (let i = 0; i < ringCount; i += 1) {
      const angle =
        (i / ringCount) * TWO_PI + ratio * (this.reducedMotion ? 0.6 : 1.8);
      const wobble = this.reducedMotion
        ? 1
        : 1 + Math.sin(i * 3.0 + this.elapsed * 8.0) * 0.14;
      const xPx = centerPxX + Math.cos(angle) * r * wobble;
      const yPx = centerPxY + Math.sin(angle) * r * wobble * 0.85;
      const col = (xPx * invCw) | 0;
      const row = (yPx * invCh) | 0;
      const glyph = BURST_GLYPHS[(i + Math.floor(ratio * 4)) % BURST_GLYPHS.length];
      const color =
        !this.reducedMotion && ratio < 0.4
          ? COLOR_INDEX.FROST_BRIGHT
          : i % 3 === 0
            ? COLOR_INDEX.CRANBERRY
            : i % 3 === 1
              ? COLOR_INDEX.GOLD_BRIGHT
              : COLOR_INDEX.PINE_LIGHT;
      renderer.setCell(col, row, glyph, color, zOut);
    }
  }

  render(renderer) {
    if (!renderer) {
      return;
    }
    const riseT = smoothstep(
      HEART_CONFIG.RISE_START,
      HEART_CONFIG.RISE_END,
      this.heartProgress
    );
    if (riseT <= 0.01) {
      this.bounds.visible = false;
      return;
    }

    const cols = renderer.cols;
    const rows = renderer.rows;
    const cw = Math.max(1, renderer.cellWidthDevice);
    const ch = Math.max(1, renderer.cellHeightDevice);
    const gridPxW = cols * cw;
    const gridPxH = rows * ch;
    const invCw = 1 / cw;
    const invCh = 1 / ch;

    const riseEased = easeOutBack(riseT);
    const startY = gridPxH * 1.32;
    const endY = gridPxH * 0.48;
    const centerPxX = gridPxW * 0.5;
    const centerPxY = startY + (endY - startY) * riseEased;

    const fovScale = Math.min(gridPxW, gridPxH) * 0.72;
    const beat = this.reducedMotion
      ? 1
      : 1 + Math.pow(Math.max(0, Math.sin(this.elapsed * 3.1)), 6) * 0.045;

    const cosY = Math.cos(this.angleY);
    const sinY = Math.sin(this.angleY);
    const pitch = -0.14;
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);

    this.bounds.visible = false;
    this.bounds.minCol = cols;
    this.bounds.maxCol = -1;
    this.bounds.minRow = rows;
    this.bounds.maxRow = -1;

    if (this.isMorphing) {
      const mT = clamp(this.morphAge / HEART_CONFIG.MORPH_DURATION_SEC, 0, 1);
      const outAlpha = mT < 0.5 ? 1 - mT * 2 : 0;
      const inAlpha = mT >= 0.5 ? (mT - 0.5) * 2 : 0;
      const pop = 1 + Math.sin(mT * Math.PI) * 0.22;

      if (outAlpha > 0.04) {
        const oldMesh = this.meshes[STATE_SEQUENCE[this.prevStateIndex]];
        this.renderMesh(
          renderer,
          oldMesh,
          beat * (1 + mT * 0.3),
          mT * 0.9,
          outAlpha * riseT,
          centerPxX,
          centerPxY,
          fovScale,
          cosY,
          sinY,
          cosX,
          sinX,
          invCw,
          invCh
        );
      }
      if (inAlpha > 0.04) {
        const newMesh = this.meshes[STATE_SEQUENCE[this.stateIndex]];
        this.renderMesh(
          renderer,
          newMesh,
          beat * pop,
          (1 - mT) * 0.7,
          inAlpha * riseT,
          centerPxX,
          centerPxY,
          fovScale,
          cosY,
          sinY,
          cosX,
          sinX,
          invCw,
          invCh
        );
      }
    } else {
      const curMesh = this.meshes[STATE_SEQUENCE[this.stateIndex]];
      this.renderMesh(
        renderer,
        curMesh,
        beat,
        0,
        riseT,
        centerPxX,
        centerPxY,
        fovScale,
        cosY,
        sinY,
        cosX,
        sinX,
        invCw,
        invCh
      );
    }

    if (this.bounds.visible && this.bounds.maxCol >= this.bounds.minCol) {
      this.bounds.centerCol = (this.bounds.minCol + this.bounds.maxCol) >> 1;
      this.bounds.centerRow = (this.bounds.minRow + this.bounds.maxRow) >> 1;
    }

    this.renderBurst(renderer, centerPxX, centerPxY, invCw, invCh);

    const hintAlpha = smoothstep(
      HEART_CONFIG.HINT_REVEAL_START,
      HEART_CONFIG.HINT_REVEAL_END,
      this.heartProgress
    );
    if (hintAlpha > 0.04 && rows >= 14) {
      const label =
        cols >= 52
          ? UI_COPY_UK.HEART_TAP_HINT
          : UI_COPY_UK.HEART_TAP_HINT_COMPACT;
      const fontCss = Math.max(
        7.5,
        renderer.fontPxDevice / Math.max(1, renderer.dpr)
      );
      const scale = clamp(12.8 / fontCss, 1.0, 1.72);
      const hintColor = this.hovered
        ? COLOR_INDEX.GOLD_BRIGHT
        : COLOR_INDEX.FROST_PRIMARY;
      const safeBottomRows = Math.min(6, renderer.safeBottomRows || 0);
      renderer.queueCenteredBannerLine(
        label,
        Math.max(4, rows - 2.3 - safeBottomRows),
        hintColor,
        scale,
        hintAlpha
      );
    }
  }
}