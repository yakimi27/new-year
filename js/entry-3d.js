import { GRID_CONFIG, TREE_CONFIG } from "./config.js";

const TWO_PI = Math.PI * 2;
const RAMP_STRING = TREE_CONFIG.ASCII_RAMP;
const RAMP_LEN = RAMP_STRING.length;

function clamp(value, min, max) {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}

function buildLowBrightnessLut() {
  const lut = new Array(3 * 16);
  for (let step = 0; step < 16; step += 1) {
    const l = step / 15;

    const pr = Math.round(11 + 78 * Math.pow(l, 1.05));
    const pg = Math.round(24 + 112 * Math.pow(l, 0.96));
    const pb = Math.round(15 + 84 * Math.pow(l, 1.02));
    lut[step] = `rgb(${pr},${pg},${pb})`;

    const gr = Math.round(42 + 156 * Math.pow(l, 0.88));
    const gg = Math.round(33 + 132 * Math.pow(l, 0.95));
    const gb = Math.round(16 + 88 * Math.pow(l, 1.15));
    lut[16 + step] = `rgb(${gr},${gg},${gb})`;

    const br = Math.round(36 + 138 * Math.pow(l, 0.9));
    const bg = Math.round(14 + 56 * Math.pow(l, 1.25));
    const bb = Math.round(15 + 54 * Math.pow(l, 1.2));
    lut[32 + step] = `rgb(${br},${bg},${bb})`;
  }
  return lut;
}

const EMBLEM_COLOR_LUT = buildLowBrightnessLut();

export class EntryParallax3D {
  constructor(options = {}) {
    const modalId = options.modalId || "entry-modal";
    const cardId = options.cardId || "entry-card-3d";
    const shadowId = options.shadowId || "entry-shadow-frame";
    const backLayerId = options.backLayerId || "entry-ambient-back";
    const frontLayerId = options.frontLayerId || "entry-ambient-front";
    const emblemWrapId = options.emblemWrapId || "entry-emblem-wrap";
    const canvasId =
      options.canvasId === undefined ? "entry-emblem-canvas" : options.canvasId;
    const autoStart = options.autoStart !== false;

    this.modalEl = document.getElementById(modalId);
    this.cardEl = document.getElementById(cardId);
    this.shadowEl = document.getElementById(shadowId);
    this.backLayerEl = document.getElementById(backLayerId);
    this.frontLayerEl = document.getElementById(frontLayerId);
    this.emblemWrapEl = document.getElementById(emblemWrapId);
    this.canvas = canvasId ? document.getElementById(canvasId) : null;
    this.ctx = this.canvas
      ? this.canvas.getContext("2d", { alpha: false })
      : null;

    this.isOpen = autoStart;
    this.reducedMotion = false;
    this.rafId = 0;
    this.lastTime = 0;
    this.idlePhase = 0;

    this.targetX = 0;
    this.targetY = 0;
    this.currentX = 0;
    this.currentY = 0;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.cellW = 4.6;
    this.cellH = 7.8;
    this.cols = 0;
    this.rows = 0;
    this.zBuffer = new Float32Array(0);
    this.lumBuffer = new Float32Array(0);
    this.partBuffer = new Uint8Array(0);
    this.charBuffer = new Uint8Array(0);

    this.pointCount = 0;
    this.px = null;
    this.py = null;
    this.pz = null;
    this.pnx = null;
    this.pny = null;
    this.pnz = null;
    this.pao = null;
    this.pPart = null;

    if (this.ctx) {
      this.buildEmblemMesh();
      this.resizeCanvas();
    }

    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerLeave = this.handlePointerLeave.bind(this);
    this.handleResize = this.handleResize.bind(this);
    this.tick = this.tick.bind(this);

    this.bindEvents();
    if (autoStart) {
      this.start();
    }
  }

  sampleEmblemSurface(collector, uSteps, vSteps, part, aoBase, evalFn) {
    const eps = 0.005;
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

        const cx = p.cx !== undefined ? p.cx : 0;
        const cy = p.cy !== undefined ? p.cy : 0;
        const cz = p.cz !== undefined ? p.cz : 0;

        if (nx * (p.x - cx) + ny * (p.y - cy) + nz * (p.z - cz) < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }

        const nLen = Math.hypot(nx, ny, nz) || 1;
        collector.push({
          x: p.x,
          y: p.y,
          z: p.z,
          nx: nx / nLen,
          ny: ny / nLen,
          nz: nz / nLen,
          ao: clamp(aoBase * (0.48 + 0.52 * u), 0.22, 1),
          part
        });
      }
    }
  }

  buildEmblemMesh() {
    const pts = [];

    for (let side = -1; side <= 1; side += 2) {
      const sprigCount = 5;
      for (let k = 0; k < sprigCount; k += 1) {
        const t = k / (sprigCount - 1);
        const baseArcAngle = -Math.PI * 0.5 + side * (0.24 + t * 0.92);
        const rootR = 0.72;
        const rootX = Math.cos(baseArcAngle) * rootR * 1.38;
        const rootY = Math.sin(baseArcAngle) * rootR * 0.76 - 0.08;
        const rootZ = Math.cos(t * Math.PI) * 0.08;

        const tangentAngle = baseArcAngle + side * 0.88;
        const dirX = Math.cos(tangentAngle);
        const dirY = Math.sin(tangentAngle) * 0.72;
        const perpX = -dirY;
        const perpY = dirX;

        this.sampleEmblemSurface(pts, 15, 9, 0, 0.92, (u, v) => {
          const s = (v - 0.5) * 2;
          const profile =
            Math.sin(Math.pow(u, 0.65) * Math.PI * 0.95) *
            (1 + 0.16 * Math.cos(u * Math.PI * 6));
          const len = 0.54 - t * 0.12;
          const width = 0.19 * profile;
          const archZ =
            Math.sin(u * Math.PI * 0.75) * 0.14 +
            (1 - s * s) * 0.06 * profile;

          return {
            x: rootX + dirX * u * len + perpX * s * width,
            y: rootY + dirY * u * len + perpY * s * width,
            z: rootZ + archZ,
            cx: rootX + dirX * u * len * 0.5,
            cy: rootY + dirY * u * len * 0.5,
            cz: rootZ - 0.12
          };
        });
      }
    }

    const berryCoords = [
      [-0.56, -0.34, 0.16],
      [0.56, -0.34, 0.16],
      [-0.98, -0.06, 0.12],
      [0.98, -0.06, 0.12],
      [0, -0.48, 0.2]
    ];

    for (let b = 0; b < berryCoords.length; b += 1) {
      const [bx, by, bz] = berryCoords[b];
      const rad = b === 4 ? 0.088 : 0.074;
      this.sampleEmblemSurface(pts, 7, 11, 2, 0.98, (u, v) => {
        const phi = u * Math.PI;
        const theta = v * TWO_PI;
        const sinP = Math.sin(phi);
        return {
          x: bx + rad * sinP * Math.cos(theta),
          y: by + rad * Math.cos(phi),
          z: bz + rad * sinP * Math.sin(theta),
          cx: bx,
          cy: by,
          cz: bz
        };
      });
    }

    const starCenterY = 0.14;
    const starCenterZ = 0.16;
    const rays = [
      { dx: 0, dy: 1, dz: 0, len: 0.52, thick: 0.115 },
      { dx: 0, dy: -1, dz: 0, len: 0.46, thick: 0.105 },
      { dx: 1, dy: 0, dz: 0, len: 0.54, thick: 0.115 },
      { dx: -1, dy: 0, dz: 0, len: 0.54, thick: 0.115 },
      { dx: 0, dy: 0, dz: 1, len: 0.34, thick: 0.095 },
      { dx: 0, dy: 0, dz: -1, len: 0.34, thick: 0.095 },
      { dx: 0.707, dy: 0.707, dz: 0, len: 0.34, thick: 0.078 },
      { dx: -0.707, dy: 0.707, dz: 0, len: 0.34, thick: 0.078 },
      { dx: 0.707, dy: -0.707, dz: 0, len: 0.34, thick: 0.078 },
      { dx: -0.707, dy: -0.707, dz: 0, len: 0.34, thick: 0.078 }
    ];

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

      this.sampleEmblemSurface(pts, 10, 8, 1, 1.0, (u, v) => {
        const theta = v * TWO_PI;
        const diamond =
          1 / (Math.abs(Math.cos(theta)) + Math.abs(Math.sin(theta)));
        const rad = ray.thick * (1 - Math.pow(u, 0.86)) * diamond;
        const dist = u * ray.len;
        return {
          x: ray.dx * dist + (px * Math.cos(theta) + qx * Math.sin(theta)) * rad,
          y:
            starCenterY +
            ray.dy * dist +
            (py * Math.cos(theta) + qy * Math.sin(theta)) * rad,
          z:
            starCenterZ +
            ray.dz * dist +
            (pz * Math.cos(theta) + qz * Math.sin(theta)) * rad,
          cx: 0,
          cy: starCenterY,
          cz: starCenterZ
        };
      });
    }

    const n = pts.length;
    this.pointCount = n;
    this.px = new Float32Array(n);
    this.py = new Float32Array(n);
    this.pz = new Float32Array(n);
    this.pnx = new Float32Array(n);
    this.pny = new Float32Array(n);
    this.pnz = new Float32Array(n);
    this.pao = new Float32Array(n);
    this.pPart = new Uint8Array(n);

    for (let i = 0; i < n; i += 1) {
      const p = pts[i];
      this.px[i] = p.x;
      this.py[i] = p.y;
      this.pz[i] = p.z;
      this.pnx[i] = p.nx;
      this.pny[i] = p.ny;
      this.pnz[i] = p.nz;
      this.pao[i] = p.ao;
      this.pPart[i] = p.part;
    }
  }

  bindEvents() {
    if (this.modalEl) {
      this.modalEl.addEventListener("pointermove", this.handlePointerMove, {
        passive: true
      });
      this.modalEl.addEventListener("pointerleave", this.handlePointerLeave, {
        passive: true
      });
    }
    window.addEventListener("resize", this.handleResize, { passive: true });
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.reducedMotion) {
      this.targetX = 0;
      this.targetY = 0;
      this.currentX = 0;
      this.currentY = 0;
      this.applyCardParallax(0, 0);
      this.renderEmblem(0, 0);
    }
  }

  handlePointerMove(event) {
    if (!this.isOpen || this.reducedMotion) {
      return;
    }
    const vw = Math.max(1, window.innerWidth || 1);
    const vh = Math.max(1, window.innerHeight || 1);
    this.targetX = clamp(((event.clientX / vw) - 0.5) * 2, -1, 1);
    this.targetY = clamp(((event.clientY / vh) - 0.5) * 2, -1, 1);
  }

  handlePointerLeave() {
    this.targetX = 0;
    this.targetY = 0;
  }

  handleResize() {
    if (!this.isOpen) {
      return;
    }
    this.resizeCanvas();
    this.renderEmblem(this.currentX, this.currentY);
  }

  resizeCanvas() {
    if (!this.canvas || !this.ctx) {
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width || 276));
    const h = Math.max(96, Math.round(rect.height || 120));
    const dpr = clamp(window.devicePixelRatio || 1, 1, 2);

    this.width = w;
    this.height = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.cellW = w < 240 ? 4.3 : 4.7;
    this.cellH = w < 240 ? 7.3 : 7.9;
    this.cols = Math.max(36, Math.floor(w / this.cellW));
    this.rows = Math.max(12, Math.floor(h / this.cellH));

    const total = this.cols * this.rows;
    this.zBuffer = new Float32Array(total);
    this.lumBuffer = new Float32Array(total);
    this.partBuffer = new Uint8Array(total);
    this.charBuffer = new Uint8Array(total);

    const fontPx = Math.round(this.cellH * 0.98);
    this.ctx.font = `600 ${fontPx}px ${GRID_CONFIG.FONT_STACK}`;
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
  }

  start() {
    this.isOpen = true;
    if (this.rafId === 0) {
      this.lastTime = 0;
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  stop() {
    this.isOpen = false;
    this.targetX = 0;
    this.targetY = 0;
    if (this.rafId !== 0) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  tick(timestamp) {
    this.rafId = 0;
    if (!this.isOpen) {
      return;
    }
    if (document.hidden) {
      this.rafId = window.requestAnimationFrame(this.tick);
      return;
    }

    let dt = 0.016;
    if (this.lastTime > 0) {
      dt = Math.min(0.05, Math.max(0, (timestamp - this.lastTime) * 0.001));
    }
    this.lastTime = timestamp;

    if (!this.reducedMotion) {
      this.idlePhase += dt * 1.15;
    }

    const alpha = this.reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);
    this.currentX += (this.targetX - this.currentX) * alpha;
    this.currentY += (this.targetY - this.currentY) * alpha;

    const subtleIdleX = this.reducedMotion ? 0 : Math.sin(this.idlePhase) * 0.06;
    const subtleIdleY = this.reducedMotion
      ? 0
      : Math.cos(this.idlePhase * 0.78) * 0.045;

    const px = this.currentX + subtleIdleX;
    const py = this.currentY + subtleIdleY;

    this.applyCardParallax(this.currentX, this.currentY);
    this.renderEmblem(px, py);

    this.rafId = window.requestAnimationFrame(this.tick);
  }

  applyCardParallax(nx, ny) {
    if (this.cardEl) {
      const rotY = (nx * 9.5).toFixed(2);
      const rotX = (-ny * 7.5).toFixed(2);
      const shiftX = (nx * 10).toFixed(1);
      const shiftY = (ny * 7.5).toFixed(1);
      this.cardEl.style.transform =
        `translate3d(${shiftX}px, ${shiftY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }

    if (this.shadowEl) {
      const sx = (-nx * 13).toFixed(1);
      const sy = (-ny * 10).toFixed(1);
      this.shadowEl.style.transform = `translate3d(${sx}px, ${sy}px, -28px)`;
    }

    if (this.emblemWrapEl) {
      const ex = (nx * 7).toFixed(1);
      const ey = (ny * 5).toFixed(1);
      this.emblemWrapEl.style.transform = `translate3d(${ex}px, ${ey}px, 20px)`;
    }

    if (this.backLayerEl) {
      const bx = (-nx * 18).toFixed(1);
      const by = (-ny * 13).toFixed(1);
      this.backLayerEl.style.transform = `translate3d(${bx}px, ${by}px, -48px)`;
    }

    if (this.frontLayerEl) {
      const fx = (nx * 19).toFixed(1);
      const fy = (ny * 14).toFixed(1);
      this.frontLayerEl.style.transform = `translate3d(${fx}px, ${fy}px, 36px)`;
    }
  }

  renderEmblem(px, py) {
    if (!this.ctx || this.cols <= 0 || this.rows <= 0) {
      return;
    }

    const cols = this.cols;
    const rows = this.rows;
    this.zBuffer.fill(-1e9);

    const yaw = px * 0.56;
    const pitch = -0.16 + py * 0.36;
    const roll = -px * 0.08;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const cosZ = Math.cos(roll);
    const sinZ = Math.sin(roll);

    const keyLx = 0.48 - px * 0.24;
    const keyLy = 0.66 - py * 0.2;
    const keyLz = -0.56;

    const hz = -keyLz + 1;
    const invH = 1 / Math.hypot(keyLx, keyLy, hz);
    const halfLx = keyLx * invH;
    const halfLy = keyLy * invH;
    const halfLz = hz * invH;

    const camDist = 3.6;
    const fov = Math.min(this.width * 0.58, this.height * 1.48);
    const invCW = 1 / this.cellW;
    const invCH = 1 / this.cellH;
    const rampMax = RAMP_LEN - 1;

    for (let i = 0; i < this.pointCount; i += 1) {
      const x0 = this.px[i];
      const y0 = this.py[i];
      const z0 = this.pz[i];

      const x1 = x0 * cosY + z0 * sinY;
      const z1 = -x0 * sinY + z0 * cosY;

      const x2 = x1 * cosZ - y0 * sinZ;
      const y2 = x1 * sinZ + y0 * cosZ;

      const y3 = y2 * cosX - z1 * sinX;
      const z3 = y2 * sinX + z1 * cosX;

      const depth = camDist - z3;
      if (depth <= 0.4) {
        continue;
      }

      const proj = fov / depth;
      const sx = this.width * 0.5 + x2 * proj;
      const sy = this.height * 0.54 - y3 * proj;

      const col = (sx * invCW) | 0;
      const row = (sy * invCH) | 0;
      if (col < 0 || col >= cols || row < 0 || row >= rows) {
        continue;
      }

      const idx = row * cols + col;
      if (z3 <= this.zBuffer[idx]) {
        continue;
      }

      const nx1 = this.pnx[i] * cosY + this.pnz[i] * sinY;
      const nz1 = -this.pnx[i] * sinY + this.pnz[i] * cosY;
      const ny1 = this.pny[i];

      const nx2 = nx1 * cosZ - ny1 * sinZ;
      const ny2 = nx1 * sinZ + ny1 * cosZ;

      const ny3 = ny2 * cosX - nz1 * sinX;
      const nz3 = ny2 * sinX + nz1 * cosX;

      let diff = nx2 * keyLx + ny3 * keyLy - nz3 * keyLz;
      if (diff < 0) {
        diff = -diff * 0.3;
      }

      const absNz = nz3 < 0 ? -nz3 : nz3;
      const rim = (1 - Math.min(1, absNz)) * (1 - Math.min(1, absNz)) * 0.42;

      const specDot = nx2 * halfLx + ny3 * halfLy + nz3 * halfLz;
      let spec = 0;
      if (specDot > 0) {
        const s2 = specDot * specDot;
        const s4 = s2 * s2;
        const s8 = s4 * s4;
        spec = s8 * s4 * 0.48;
      }

      let lum = (0.12 + diff * 0.66 + rim + spec) * this.pao[i];
      lum = lum < 0.04 ? 0.04 : lum > 1 ? 1 : lum;

      this.zBuffer[idx] = z3;
      this.lumBuffer[idx] = lum;
      this.partBuffer[idx] = this.pPart[i];
      this.charBuffer[idx] = Math.min(rampMax, Math.max(1, (lum * rampMax) | 0));
    }

    const ctx = this.ctx;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, this.width, this.height);

    const cw = this.cellW;
    const ch = this.cellH;
    const hw = cw * 0.5;
    const hh = ch * 0.5;
    let lastStyle = "";

    for (let r = 0; r < rows; r += 1) {
      const rowOffset = r * cols;
      const cy = r * ch + hh;
      for (let c = 0; c < cols; c += 1) {
        const idx = rowOffset + c;
        if (this.zBuffer[idx] <= -1e8) {
          continue;
        }
        const q = Math.min(15, (this.lumBuffer[idx] * 15) | 0);
        const style = EMBLEM_COLOR_LUT[this.partBuffer[idx] * 16 + q];
        if (style !== lastStyle) {
          ctx.fillStyle = style;
          lastStyle = style;
        }
        ctx.fillText(RAMP_STRING[this.charBuffer[idx]], c * cw + hw, cy);
      }
    }
  }
}
