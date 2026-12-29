import {
  COLOR_INDEX,
  GRID_CONFIG,
  INTRO_CONFIG,
  MATERIAL_CONFIG,
  TREE_CONFIG,
  UI_COPY_UK,
  getMaterialColorIndex
} from "./config.js";

const RAMP_CODES = Uint16Array.from(TREE_CONFIG.ASCII_RAMP, (ch) =>
  ch.charCodeAt(0)
);
const RAMP_MAX_IDX = RAMP_CODES.length - 1;

const DIGIT_BITMAPS = Object.freeze({
  "2": Object.freeze([
    "  #########  ",
    " ########### ",
    "###       ###",
    "          ###",
    "         ### ",
    "       ####  ",
    "     ####    ",
    "   ####      ",
    " ####        ",
    "###          ",
    "#############",
    "#############"
  ]),
  "0": Object.freeze([
    "  #########  ",
    " ########### ",
    "###       ###",
    "###      ####",
    "###     #####",
    "###   ### ###",
    "### ###   ###",
    "#####     ###",
    "####      ###",
    "###       ###",
    " ########### ",
    "  #########  "
  ]),
  "6": Object.freeze([
    "  #########  ",
    " ########### ",
    "###          ",
    "###          ",
    "###          ",
    "###########  ",
    "############ ",
    "###       ###",
    "###       ###",
    "###       ###",
    " ########### ",
    "  #########  "
  ]),
  "7": Object.freeze([
    "#############",
    "#############",
    "         ####",
    "        #### ",
    "       ####  ",
    "      ####   ",
    "     ####    ",
    "     ###     ",
    "     ###     ",
    "     ###     ",
    "     ###     ",
    "     ###     "
  ])
});

const WAVE_DENSITY_CODES = new Uint16Array([46, 58, 126, 43, 42, 35, 64]);
const REDUCED_WAVE_CODES = new Uint16Array([46, 58, 126, 43, 42]);
const CHARGE_SPARK_CODES = new Uint16Array([35, 64, 42, 37, 43]);
const REVEAL_SPARK_CODES = new Uint16Array([46, 58, 43, 42]);
const HORIZONTAL_BORDER_CODES = new Uint16Array([46, 58, 45, 126, 61, 43, 42]);
const VERTICAL_BORDER_CODES = new Uint16Array([46, 58, 124, 43, 42]);

const CODE_PLUS = 43;
const CODE_STAR = 42;

const DIVIDER_RULE_WIDE = ". ~ * ~ + ========================================= + ~ * ~ .";
const DIVIDER_RULE_MEDIUM = "* ~ + =========================== + ~ *";
const DIVIDER_RULE_COMPACT = "* ~ + =============== + ~ *";
const COMPACT_YEAR_CREST = "* ~ +=== [ 2027 ] ===+ ~ *";

const STATIC_DIGIT_YAW = -0.26;
const STATIC_DIGIT_PITCH = -0.17;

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

function hashGridNoise(a, b, seed) {
  let n = (a * 374761393 + b * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967295;
}

function buildCenteredRevealSlice(fullText, progress) {
  if (progress >= 0.995) {
    return fullText;
  }
  const len = fullText.length;
  if (len === 0 || progress <= 0.01) {
    return "*";
  }
  const visibleChars = Math.max(1, Math.round(len * progress));
  const half = Math.floor(len * 0.5);
  const start = clamp(half - Math.floor(visibleChars * 0.5), 0, len - 1);
  const end = clamp(start + visibleChars, start + 1, len);
  const core = fullText.slice(start, end);
  const tip = progress < 0.5 ? "+" : "*";
  if (start > 0 && end < len) {
    return `${tip}${core}${tip}`;
  }
  return core;
}

function buildExtrudedDigitMesh(rows) {
  const gridH = rows.length;
  const gridW = rows[0].length;
  const cellSizeX = 0.92 / gridW;
  const cellSizeY = 1.24 / gridH;
  const halfDepth = 0.21;
  const subFace = 3;
  const subDepth = 8;

  const isFilled = (c, r) => {
    if (r < 0 || r >= gridH || c < 0 || c >= gridW) {
      return false;
    }
    return rows[r].charCodeAt(c) !== 32;
  };

  const pts = [];
  const pushPt = (x, y, z, nx, ny, nz, faceType) => {
    const len = Math.hypot(nx, ny, nz) || 1;
    pts.push({
      x,
      y,
      z,
      nx: nx / len,
      ny: ny / len,
      nz: nz / len,
      faceType
    });
  };

  for (let r = 0; r < gridH; r += 1) {
    for (let c = 0; c < gridW; c += 1) {
      if (!isFilled(c, r)) {
        continue;
      }

      const x0 = (c - gridW * 0.5) * cellSizeX;
      const yTop = (gridH * 0.5 - r) * cellSizeY;

      const openLeft = !isFilled(c - 1, r);
      const openRight = !isFilled(c + 1, r);
      const openTop = !isFilled(c, r - 1);
      const openBottom = !isFilled(c, r + 1);

      for (let sy = 0; sy < subFace; sy += 1) {
        const fy = (sy + 0.5) / subFace;
        const py = yTop - fy * cellSizeY;

        for (let sx = 0; sx < subFace; sx += 1) {
          const fx = (sx + 0.5) / subFace;
          const px = x0 + fx * cellSizeX;

          let bnx = 0;
          let bny = 0;
          let bevelInset = 0;
          if (openLeft && sx === 0) {
            bnx -= 0.52;
            bevelInset += 0.016;
          }
          if (openRight && sx === subFace - 1) {
            bnx += 0.52;
            bevelInset += 0.016;
          }
          if (openTop && sy === 0) {
            bny += 0.52;
            bevelInset += 0.016;
          }
          if (openBottom && sy === subFace - 1) {
            bny -= 0.52;
            bevelInset += 0.016;
          }

          const isBevel = bevelInset > 0 ? 1 : 0;
          pushPt(px, py, halfDepth - bevelInset, bnx, bny, 0.86, isBevel);
          pushPt(px, py, -halfDepth + bevelInset, bnx, bny, -0.86, 2);
        }
      }

      if (openLeft) {
        for (let sy = 0; sy < subFace; sy += 1) {
          const py = yTop - ((sy + 0.5) / subFace) * cellSizeY;
          for (let sz = 0; sz <= subDepth; sz += 1) {
            const pz = lerp(-halfDepth, halfDepth, sz / subDepth);
            pushPt(x0, py, pz, -1, 0, 0.12, 2);
          }
        }
      }

      if (openRight) {
        const xRight = x0 + cellSizeX;
        for (let sy = 0; sy < subFace; sy += 1) {
          const py = yTop - ((sy + 0.5) / subFace) * cellSizeY;
          for (let sz = 0; sz <= subDepth; sz += 1) {
            const pz = lerp(-halfDepth, halfDepth, sz / subDepth);
            pushPt(xRight, py, pz, 1, 0, 0.12, 2);
          }
        }
      }

      if (openTop) {
        for (let sx = 0; sx < subFace; sx += 1) {
          const px = x0 + ((sx + 0.5) / subFace) * cellSizeX;
          for (let sz = 0; sz <= subDepth; sz += 1) {
            const pz = lerp(-halfDepth, halfDepth, sz / subDepth);
            pushPt(px, yTop, pz, 0, 1, 0.12, 2);
          }
        }
      }

      if (openBottom) {
        const yBot = yTop - cellSizeY;
        for (let sx = 0; sx < subFace; sx += 1) {
          const px = x0 + ((sx + 0.5) / subFace) * cellSizeX;
          for (let sz = 0; sz <= subDepth; sz += 1) {
            const pz = lerp(-halfDepth, halfDepth, sz / subDepth);
            pushPt(px, yBot, pz, 0, -1, 0.12, 2);
          }
        }
      }
    }
  }

  const n = pts.length;
  const mesh = {
    count: n,
    x: new Float32Array(n),
    y: new Float32Array(n),
    z: new Float32Array(n),
    nx: new Float32Array(n),
    ny: new Float32Array(n),
    nz: new Float32Array(n),
    face: new Uint8Array(n)
  };

  for (let i = 0; i < n; i += 1) {
    const p = pts[i];
    mesh.x[i] = p.x;
    mesh.y[i] = p.y;
    mesh.z[i] = p.z;
    mesh.nx[i] = p.nx;
    mesh.ny[i] = p.ny;
    mesh.nz[i] = p.nz;
    mesh.face[i] = p.faceType;
  }

  return mesh;
}

const DIGIT_MESHES_3D = Object.freeze({
  "2": buildExtrudedDigitMesh(DIGIT_BITMAPS["2"]),
  "0": buildExtrudedDigitMesh(DIGIT_BITMAPS["0"]),
  "6": buildExtrudedDigitMesh(DIGIT_BITMAPS["6"]),
  "7": buildExtrudedDigitMesh(DIGIT_BITMAPS["7"])
});

export class IntroSequence {
  constructor(options = {}) {
    this.auraEl = options.auraElement || null;
    this.onScrollUnlock =
      typeof options.onScrollUnlock === "function" ? options.onScrollUnlock : null;

    this.visitor = null;
    this.personalLine = "";
    this.isActive = false;
    this.isUnlocked = false;
    this.reducedMotion = false;
    this.elapsed = 0;
    this.ambientTime = 0;
    this.scrollProgress = 0;

    this.targetPointerX = 0;
    this.targetPointerY = 0;
    this.smoothPointerX = 0;
    this.smoothPointerY = 0;

    this.blastOriginCol = 0;
    this.blastOriginRow = 0;
    this.hasLockedBlastOrigin = false;

    this.lastAuraOpacity = -1;
    this.auraRunningClass = false;
    this.auraBlastTriggered = false;

    this.sevenClickCount = 0;
    this.sevenPunchZ = 0;
    this.sevenPunchVelZ = 0;
    this.sevenPunchPitch = 0;
    this.sevenPunchVelPitch = 0;
    this.sevenPunchYaw = 0;
    this.sevenPunchVelYaw = 0;
    this.sevenSpinAngle = 0;
    this.sevenSpinVelocity = 0;
    this.sevenImpactFlash = 0;
    this.sevenBounds = {
      visible: false,
      minCol: 0,
      maxCol: 0,
      minRow: 0,
      maxRow: 0
    };

    this.morphAudio = null;
    this.hasPlayedMorphAudio = false;
  }

  primeMorphAudio() {
    if (typeof window === "undefined" || typeof window.Audio !== "function") {
      return;
    }
    if (!this.morphAudio) {
      this.morphAudio = new window.Audio(INTRO_CONFIG.MORPH_AUDIO_SRC);
      this.morphAudio.preload = "auto";
      this.morphAudio.loop = false;
      this.morphAudio.volume = INTRO_CONFIG.MORPH_AUDIO_VOLUME;
    }
    if (this.hasPlayedMorphAudio) {
      return;
    }
    const audio = this.morphAudio;
    audio.muted = true;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (!this.hasPlayedMorphAudio) {
            audio.pause();
            audio.currentTime = 0;
            audio.muted = false;
          }
        })
        .catch(() => {
          audio.muted = false;
        });
    } else {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    }
  }

  playMorphAudio() {
    if (typeof window === "undefined" || typeof window.Audio !== "function") {
      return;
    }
    if (!this.morphAudio) {
      this.morphAudio = new window.Audio(INTRO_CONFIG.MORPH_AUDIO_SRC);
      this.morphAudio.preload = "auto";
      this.morphAudio.loop = false;
    }
    const audio = this.morphAudio;
    audio.muted = false;
    audio.volume = INTRO_CONFIG.MORPH_AUDIO_VOLUME;
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  start(visitorProfile) {
    this.visitor = visitorProfile || null;
    const vocative =
      visitorProfile && visitorProfile.vocativeName
        ? visitorProfile.vocativeName
        : visitorProfile && visitorProfile.displayName
          ? visitorProfile.displayName
          : "";
    this.personalLine = vocative
      ? `${UI_COPY_UK.PERSONAL_SUBLINE_PREFIX}${vocative}${UI_COPY_UK.PERSONAL_SUBLINE_SUFFIX}`
      : "";

    this.isActive = true;
    this.isUnlocked = false;
    this.elapsed = 0;
    this.ambientTime = 0;
    this.scrollProgress = 0;
    this.smoothPointerX = this.targetPointerX;
    this.smoothPointerY = this.targetPointerY;
    this.hasLockedBlastOrigin = false;
    this.auraBlastTriggered = false;
    this.sevenClickCount = 0;
    this.sevenPunchZ = 0;
    this.sevenPunchVelZ = 0;
    this.sevenPunchPitch = 0;
    this.sevenPunchVelPitch = 0;
    this.sevenPunchYaw = 0;
    this.sevenPunchVelYaw = 0;
    this.sevenSpinAngle = 0;
    this.sevenSpinVelocity = 0;
    this.sevenImpactFlash = 0;
    this.sevenBounds.visible = false;
    this.applyAuraState(0, false, false);
  }

  isSevenInteractive() {
    if (!this.isActive || this.elapsed < INTRO_CONFIG.MORPH_END) {
      return false;
    }
    return this.computeVisibilityFactor() > 0.25 && this.sevenBounds.visible;
  }

  getSevenBounds() {
    return this.sevenBounds;
  }

  punchSeven(hitOffsetX = 0) {
    if (!this.isSevenInteractive()) {
      return false;
    }

    this.sevenClickCount += 1;
    const isSpinHit = this.sevenClickCount >= INTRO_CONFIG.SEVEN_SPIN_CLICK;
    const sideDir = hitOffsetX < -0.18 ? -1 : 1;

    if (isSpinHit) {
      this.sevenClickCount = 0;
      this.sevenPunchVelZ -= 6.4;
      this.sevenPunchVelPitch -= 3.2;
      this.sevenPunchVelYaw += sideDir * 3.0;
      this.sevenSpinVelocity += sideDir * (this.reducedMotion ? 9.5 : 24.0);
      this.sevenImpactFlash = 1.0;
      return true;
    }

    const escalation = 1 + (this.sevenClickCount - 1) * 0.16;
    this.sevenPunchVelZ -= 4.2 * escalation;
    this.sevenPunchVelPitch -= 2.4 * escalation;
    this.sevenPunchVelYaw += sideDir * 2.1 * escalation;
    this.sevenImpactFlash = Math.min(1, 0.52 + this.sevenClickCount * 0.1);
    return true;
  }

  setPointerPosition(normalizedX, normalizedY) {
    this.targetPointerX = clamp(Number(normalizedX) || 0, -1, 1);
    this.targetPointerY = clamp(Number(normalizedY) || 0, -1, 1);
  }

  resetPointerPosition() {
    this.targetPointerX = 0;
    this.targetPointerY = 0;
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setScrollProgress(progress) {
    this.scrollProgress = clamp(Number(progress) || 0, 0, 1);
  }

  compute3DBannerMetrics(renderer, liftProgress) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    const cw = Math.max(1, renderer.cellWidthDevice);
    const ch = Math.max(1, renderer.cellHeightDevice);
    const gridPxW = cols * cw;
    const gridPxH = rows * ch;

    const camDist = 4.6;
    const digitSpanWorldX = 4.55;
    const fovByWidth = (gridPxW * 0.76 * camDist) / digitSpanWorldX;
    const fovByHeight = (gridPxH * 0.34 * camDist) / 1.38;
    const fovScale = Math.min(fovByWidth, fovByHeight);

    const centerScreenRatioY = lerp(0.46, 0.23, liftProgress);
    const centerPxX = gridPxW * 0.5;
    const centerPxY = gridPxH * centerScreenRatioY;

    const approxDigitPxH = (1.28 * fovScale) / camDist;
    const topRow = Math.max(1, Math.floor((centerPxY - approxDigitPxH * 0.55) / ch));
    const bottomRow = Math.min(
      rows - 2,
      Math.ceil((centerPxY + approxDigitPxH * 0.58) / ch)
    );

    const fourthWorldX = 1.62;
    const fourthScreenX = centerPxX + (fourthWorldX * fovScale) / camDist;
    const fourthCenterCol = clamp(Math.round(fourthScreenX / cw), 0, cols - 1);
    const fourthCenterRow = clamp(Math.round(centerPxY / ch), 0, rows - 1);

    return {
      cw,
      ch,
      invCw: 1 / cw,
      invCh: 1 / ch,
      camDist,
      fovScale,
      centerPxX,
      centerPxY,
      topRow,
      bottomRow,
      fourthCenterCol,
      fourthCenterRow
    };
  }

  update(dt) {
    if (!this.isActive || dt <= 0) {
      return;
    }

    const timeScale = this.reducedMotion ? INTRO_CONFIG.REDUCED_MOTION_TIME_SCALE : 1;
    this.elapsed += dt * timeScale;
    this.ambientTime += dt;

    const pointerLerp = this.reducedMotion ? 1 : 1 - Math.exp(-9.5 * dt);
    this.smoothPointerX += (this.targetPointerX - this.smoothPointerX) * pointerLerp;
    this.smoothPointerY += (this.targetPointerY - this.smoothPointerY) * pointerLerp;

    const morphSnapTime =
      INTRO_CONFIG.REVEAL_END +
      (INTRO_CONFIG.MORPH_END - INTRO_CONFIG.REVEAL_END) *
        INTRO_CONFIG.MORPH_SNAP_RATIO;
    if (!this.hasPlayedMorphAudio && this.elapsed >= morphSnapTime) {
      this.hasPlayedMorphAudio = true;
      this.playMorphAudio();
    }

    if (!this.isUnlocked && this.elapsed >= INTRO_CONFIG.BLAST_END) {
      this.isUnlocked = true;
      if (this.onScrollUnlock !== null) {
        this.onScrollUnlock();
      }
    }

    this.updateSevenPhysics(dt);
    this.syncPerimeterAura();
  }

  updateSevenPhysics(dt) {
    const stiffnessZ = 155;
    const dampingZ = 14;
    this.sevenPunchVelZ +=
      (-stiffnessZ * this.sevenPunchZ - dampingZ * this.sevenPunchVelZ) * dt;
    this.sevenPunchZ = clamp(this.sevenPunchZ + this.sevenPunchVelZ * dt, -1.25, 0.45);
    if (
      Math.abs(this.sevenPunchZ) < 0.0005 &&
      Math.abs(this.sevenPunchVelZ) < 0.005
    ) {
      this.sevenPunchZ = 0;
      this.sevenPunchVelZ = 0;
    }

    const stiffnessRot = 135;
    const dampingRot = 12;
    this.sevenPunchVelPitch +=
      (-stiffnessRot * this.sevenPunchPitch - dampingRot * this.sevenPunchVelPitch) *
      dt;
    this.sevenPunchPitch += this.sevenPunchVelPitch * dt;
    if (
      Math.abs(this.sevenPunchPitch) < 0.0005 &&
      Math.abs(this.sevenPunchVelPitch) < 0.005
    ) {
      this.sevenPunchPitch = 0;
      this.sevenPunchVelPitch = 0;
    }

    this.sevenPunchVelYaw +=
      (-stiffnessRot * this.sevenPunchYaw - dampingRot * this.sevenPunchVelYaw) *
      dt;
    this.sevenPunchYaw += this.sevenPunchVelYaw * dt;
    if (
      Math.abs(this.sevenPunchYaw) < 0.0005 &&
      Math.abs(this.sevenPunchVelYaw) < 0.005
    ) {
      this.sevenPunchYaw = 0;
      this.sevenPunchVelYaw = 0;
    }

    const spinDecay = Math.exp(-(this.reducedMotion ? 3.2 : 1.95) * dt);
    this.sevenSpinVelocity *= spinDecay;
    this.sevenSpinAngle += this.sevenSpinVelocity * dt;
    if (Math.abs(this.sevenSpinVelocity) < 0.04) {
      this.sevenSpinVelocity = 0;
      const twoPi = Math.PI * 2;
      const nearest = Math.round(this.sevenSpinAngle / twoPi) * twoPi;
      const remaining = nearest - this.sevenSpinAngle;
      if (Math.abs(remaining) < 0.004) {
        this.sevenSpinAngle = 0;
      } else {
        const settleLerp = 1 - Math.exp(-9.5 * dt);
        this.sevenSpinAngle += remaining * settleLerp;
      }
    }

    if (this.sevenImpactFlash > 0) {
      this.sevenImpactFlash = Math.max(0, this.sevenImpactFlash - dt * 3.8);
    }
  }

  computeVisibilityFactor() {
    if (this.scrollProgress <= 0) {
      return 1;
    }
    return 1 - smoothstep(0, INTRO_CONFIG.SCROLL_FADE_END, this.scrollProgress);
  }

  syncPerimeterAura() {
    if (!this.auraEl) {
      return;
    }

    const visibility = this.computeVisibilityFactor();
    const t = this.elapsed;
    let targetOpacity = 0;
    let triggerBlastPulse = false;

    if (t >= INTRO_CONFIG.REVEAL_END && t < INTRO_CONFIG.MORPH_END) {
      const morphRatio =
        (t - INTRO_CONFIG.REVEAL_END) /
        (INTRO_CONFIG.MORPH_END - INTRO_CONFIG.REVEAL_END);
      targetOpacity = smoothstep(0, 1, morphRatio) * 0.26;
    } else if (t >= INTRO_CONFIG.MORPH_END && t < INTRO_CONFIG.BLAST_END) {
      const blastRatio =
        (t - INTRO_CONFIG.MORPH_END) /
        (INTRO_CONFIG.BLAST_END - INTRO_CONFIG.MORPH_END);
      const attack = smoothstep(0, 0.18, blastRatio);
      const settle = 1 - smoothstep(0.32, 1, blastRatio) * 0.78;
      const shimmer = this.reducedMotion
        ? 1
        : 0.94 + Math.sin(this.ambientTime * 7.5) * 0.06;
      targetOpacity = attack * settle * shimmer * 0.92;
      triggerBlastPulse = true;
    } else if (t >= INTRO_CONFIG.BLAST_END) {
      const breath = this.reducedMotion
        ? 0.18
        : 0.16 + (Math.sin(this.ambientTime * 1.9) * 0.5 + 0.5) * 0.07;
      targetOpacity = breath;
    }

    if (this.reducedMotion) {
      targetOpacity *= 0.42;
    }
    targetOpacity *= visibility;

    this.applyAuraState(
      clamp(targetOpacity, 0, 1),
      targetOpacity > 0.006 && !this.reducedMotion,
      triggerBlastPulse && !this.reducedMotion
    );
  }

  applyAuraState(opacity, shouldRun, shouldBlast) {
    if (!this.auraEl) {
      return;
    }

    if (Math.abs(opacity - this.lastAuraOpacity) > 0.004) {
      this.auraEl.style.opacity = opacity.toFixed(3);
      this.lastAuraOpacity = opacity;
    }

    if (shouldRun !== this.auraRunningClass) {
      this.auraEl.classList.toggle("is-running", shouldRun);
      this.auraRunningClass = shouldRun;
    }

    if (shouldBlast && !this.auraBlastTriggered) {
      this.auraEl.classList.add("is-blasting");
      this.auraBlastTriggered = true;
    } else if (opacity <= 0.005 && this.auraBlastTriggered && this.scrollProgress > 0.1) {
      this.auraEl.classList.remove("is-blasting");
    }
  }

  render(renderer) {
    this.sevenBounds.visible = false;
    if (!this.isActive || !renderer) {
      return;
    }

    const visibility = this.computeVisibilityFactor();
    if (visibility <= 0.005) {
      return;
    }

    const rows = renderer.rows;
    const t = this.elapsed;

    if (t < INTRO_CONFIG.PRELUDE_END) {
      return;
    }

    let liftProgress = 0;
    if (t >= INTRO_CONFIG.MORPH_END) {
      const blastElapsed = t - INTRO_CONFIG.MORPH_END;
      const blastDuration = INTRO_CONFIG.BLAST_END - INTRO_CONFIG.MORPH_END;
      liftProgress = smoothstep(0.1, 0.56, blastElapsed / blastDuration);
    }

    const metrics = this.compute3DBannerMetrics(renderer, liftProgress);

    if (t >= INTRO_CONFIG.MORPH_END && !this.hasLockedBlastOrigin) {
      this.blastOriginCol = metrics.fourthCenterCol;
      this.blastOriginRow = metrics.fourthCenterRow;
      this.hasLockedBlastOrigin = true;
    }

    if (t >= INTRO_CONFIG.MORPH_END && t < INTRO_CONFIG.BLAST_END + 0.35) {
      const blastRatio = clamp(
        (t - INTRO_CONFIG.MORPH_END) /
          (INTRO_CONFIG.BLAST_END - INTRO_CONFIG.MORPH_END),
        0,
        1.15
      );
      this.renderRadialShockwave(renderer, blastRatio, visibility);
    }

    if (t >= INTRO_CONFIG.REVEAL_END) {
      this.renderPerimeterBorderRipple(renderer, t, visibility);
    }

    const useCompactEmblem =
      rows < 24 && t >= INTRO_CONFIG.MORPH_END + 0.55;

    if (useCompactEmblem) {
      this.renderCompactYearCrest(renderer, visibility);
    } else {
      this.renderYearDigits3D(renderer, metrics, t, visibility);
    }

    if (t >= INTRO_CONFIG.MORPH_END) {
      const blastRatio = clamp(
        (t - INTRO_CONFIG.MORPH_END) /
          (INTRO_CONFIG.BLAST_END - INTRO_CONFIG.MORPH_END),
        0,
        1
      );
      if (blastRatio >= INTRO_CONFIG.GREETING_START_RATIO) {
        this.renderGreetingStage(
          renderer,
          metrics.bottomRow,
          useCompactEmblem,
          blastRatio,
          visibility
        );
      }
    }

    if (this.isUnlocked) {
      this.renderScrollCue(renderer, visibility);
    }
  }

  renderYearDigits3D(renderer, metrics, t, visibility) {
    const revealRatio = clamp(
      (t - INTRO_CONFIG.PRELUDE_END) /
        (INTRO_CONFIG.REVEAL_END - INTRO_CONFIG.PRELUDE_END),
      0,
      1
    );
    const isMorphing = t >= INTRO_CONFIG.REVEAL_END && t < INTRO_CONFIG.MORPH_END;
    const isPostMorph = t >= INTRO_CONFIG.MORPH_END;
    const morphRatio = isMorphing
      ? clamp(
          (t - INTRO_CONFIG.REVEAL_END) /
            (INTRO_CONFIG.MORPH_END - INTRO_CONFIG.REVEAL_END),
          0,
          1
        )
      : isPostMorph
        ? 1
        : 0;

    if (revealRatio > 0.35 && t < INTRO_CONFIG.MORPH_END) {
      const ornamentRow = metrics.topRow - 2;
      if (ornamentRow >= 1) {
        renderer.writeCenteredText(
          ornamentRow,
          ". ~ * ~ . ~ * ~ .",
          COLOR_INDEX.GOLD_MUTED,
          INTRO_CONFIG.Z_ORNAMENT
        );
      }
    }

    const slotCentersX = [-1.62, -0.54, 0.54, 1.62];
    const hasSnappedToSeven = morphRatio >= INTRO_CONFIG.MORPH_SNAP_RATIO;
    const digitKeys = ["2", "0", "2", hasSnappedToSeven ? "7" : "6"];

    for (let d = 0; d < 4; d += 1) {
      const isFourth = d === 3;
      const mesh = DIGIT_MESHES_3D[digitKeys[d]];
      const baseWorldX = slotCentersX[d];

      let yaw = STATIC_DIGIT_YAW;
      let pitch = STATIC_DIGIT_PITCH;
      let roll = 0;
      let offsetX = 0;
      let offsetY = 0;
      let offsetZ = 0;
      let scaleX = 1;
      let isGoldSeven = false;

      if (isFourth && hasSnappedToSeven) {
        isGoldSeven = true;
        const parallaxWeight = isPostMorph
          ? 1
          : smoothstep(INTRO_CONFIG.MORPH_SNAP_RATIO, 1, morphRatio);
        const mx = this.reducedMotion ? 0 : this.smoothPointerX * parallaxWeight;
        const my = this.reducedMotion ? 0 : this.smoothPointerY * parallaxWeight;

        yaw =
          STATIC_DIGIT_YAW +
          mx * 0.58 +
          this.sevenPunchYaw +
          this.sevenSpinAngle;
        pitch = STATIC_DIGIT_PITCH + my * 0.42 + this.sevenPunchPitch;
        roll = -mx * 0.09;
        offsetX = mx * 0.16;
        offsetY = -my * 0.13;
        offsetZ = 0.18 * parallaxWeight + this.sevenPunchZ;

        if (isMorphing) {
          const settleT =
            (morphRatio - INTRO_CONFIG.MORPH_SNAP_RATIO) /
            (1 - INTRO_CONFIG.MORPH_SNAP_RATIO);
          scaleX = lerp(0.68, 1, easeOutCubic(settleT));
        }
      } else if (isFourth && isMorphing) {
        const chargeT = morphRatio / INTRO_CONFIG.MORPH_SNAP_RATIO;
        scaleX = 1 - smoothstep(0.16, 1, chargeT) * 0.46;
      }

      this.projectSingleDigit3D(
        renderer,
        metrics,
        mesh,
        d,
        baseWorldX + offsetX,
        offsetY,
        offsetZ,
        yaw,
        pitch,
        roll,
        scaleX,
        revealRatio,
        isMorphing && isFourth,
        morphRatio,
        isPostMorph,
        isGoldSeven,
        visibility
      );
    }

    if (isMorphing && !this.reducedMotion) {
      this.renderFourthDigitMorphHalo(renderer, metrics, morphRatio);
    }

    if (this.sevenImpactFlash > 0.05 && !this.reducedMotion && isPostMorph) {
      this.renderSevenImpactSparks(renderer, metrics);
    }
  }

  renderSevenImpactSparks(renderer, metrics) {
    const flash = this.sevenImpactFlash;
    const sparkCount = flash > 0.72 ? 14 : 9;
    const progress = 1 - flash;
    const baseRadiusCols = Math.max(4, Math.round(renderer.cols * 0.045));
    const radius = lerp(baseRadiusCols * 0.55, baseRadiusCols * 1.45, progress);
    const centerCol = this.sevenBounds.visible
      ? (this.sevenBounds.minCol + this.sevenBounds.maxCol) * 0.5
      : metrics.fourthCenterCol;
    const centerRow = this.sevenBounds.visible
      ? (this.sevenBounds.minRow + this.sevenBounds.maxRow) * 0.5
      : metrics.fourthCenterRow;
    const tickSeed = Math.floor(this.ambientTime * 36);

    for (let i = 0; i < sparkCount; i += 1) {
      const angle = (i / sparkCount) * Math.PI * 2 + progress * 1.9;
      const jitter = 0.75 + hashGridNoise(i, tickSeed, 53) * 0.5;
      const col = Math.round(centerCol + Math.cos(angle) * radius * jitter);
      const row = Math.round(centerRow + Math.sin(angle) * radius * 0.52 * jitter);
      const code = i % 3 === 0 ? CODE_STAR : i % 2 === 0 ? CODE_PLUS : 46;
      const color =
        i % 3 === 0
          ? COLOR_INDEX.FROST_BRIGHT
          : i % 2 === 0
            ? COLOR_INDEX.GOLD_BRIGHT
            : COLOR_INDEX.CANDLE_AMBER;
      renderer.setCell(col, row, code, color, INTRO_CONFIG.Z_SPARKS + 5);
    }
  }

  projectSingleDigit3D(
    renderer,
    metrics,
    mesh,
    slotIndex,
    worldCenterX,
    worldCenterY,
    worldCenterZ,
    yaw,
    pitch,
    roll,
    scaleX,
    revealRatio,
    isActivelyMorphing,
    morphRatio,
    isPostMorph,
    isGoldSeven,
    visibility
  ) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const cosZ = Math.cos(roll);
    const sinZ = Math.sin(roll);

    const keyLx = 0.52;
    const keyLy = 0.64;
    const keyLz = -0.56;

    const fillLx = -0.6;
    const fillLy = -0.22;
    const fillLz = -0.76;

    const hz = -keyLz + 1;
    const invH = 1 / Math.hypot(keyLx, keyLy, hz);
    const halfLx = keyLx * invH;
    const halfLy = keyLy * invH;
    const halfLz = hz * invH;

    const camDist = metrics.camDist;
    const fov = metrics.fovScale;
    const cxPx = metrics.centerPxX;
    const cyPx = metrics.centerPxY;
    const invCw = metrics.invCw;
    const invCh = metrics.invCh;

    const tickSeed = Math.floor(this.elapsed * (this.reducedMotion ? 5 : 30));
    const snapPoint = INTRO_CONFIG.MORPH_SNAP_RATIO;

    for (let i = 0; i < mesh.count; i += 1) {
      const lx = mesh.x[i] * scaleX;
      const ly = mesh.y[i];
      const lz = mesh.z[i];

      const normSweep =
        (slotIndex * 1.05 + (lx + 0.5) + (0.65 - ly) * 0.35) / 4.65;
      const cellReveal = (revealRatio * 1.26 - normSweep * 0.92) / 0.32;
      if (cellReveal <= 0) {
        continue;
      }

      const x1 = lx * cosY + lz * sinY;
      const z1 = -lx * sinY + lz * cosY;

      const x2 = x1 * cosZ - ly * sinZ;
      const y2 = x1 * sinZ + ly * cosZ;

      const y3 = y2 * cosX - z1 * sinX;
      const z3 = y2 * sinX + z1 * cosX;

      const wx = worldCenterX + x2;
      const wy = worldCenterY + y3;
      const wz = worldCenterZ + z3;

      const depth = camDist - wz;
      if (depth <= 0.4) {
        continue;
      }

      const proj = fov / depth;
      const col = ((cxPx + wx * proj) * invCw) | 0;
      const row = ((cyPx - wy * proj) * invCh) | 0;

      if (col < 0 || col >= cols || row < 0 || row >= rows) {
        continue;
      }

      if (visibility < 0.99 && hashGridNoise(col, row, 19) > visibility) {
        continue;
      }

      const zOut =
        INTRO_CONFIG.Z_DIGITS + wz * 12 + (isGoldSeven ? 3.5 : 0);
      const cellIdx = row * cols + col;
      if (zOut < renderer.zBuffer[cellIdx]) {
        continue;
      }

      if (cellReveal < 1 && !isPostMorph && !isActivelyMorphing) {
        const sparkIdx = Math.min(
          REVEAL_SPARK_CODES.length - 1,
          (cellReveal * REVEAL_SPARK_CODES.length) | 0
        );
        const sparkColor =
          cellReveal > 0.6 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.ICE_SILVER;
        renderer.charBuffer[cellIdx] = REVEAL_SPARK_CODES[sparkIdx];
        renderer.colorBuffer[cellIdx] = sparkColor;
        renderer.zBuffer[cellIdx] = zOut;
        continue;
      }

      const rnx = mesh.nx[i];
      const rny = mesh.ny[i];
      const rnz = mesh.nz[i];

      const nx1 = rnx * cosY + rnz * sinY;
      const nz1 = -rnx * sinY + rnz * cosY;

      const nx2 = nx1 * cosZ - rny * sinZ;
      const ny2 = nx1 * sinZ + rny * cosZ;

      const ny3 = ny2 * cosX - nz1 * sinX;
      const nz3 = ny2 * sinX + nz1 * cosX;

      let diffKey = nx2 * keyLx + ny3 * keyLy - nz3 * keyLz;
      if (diffKey < 0) {
        diffKey = -diffKey * 0.28;
      }

      let diffFill = nx2 * fillLx + ny3 * fillLy - nz3 * fillLz;
      if (diffFill < 0) {
        diffFill = 0;
      }

      const absNz = nz3 < 0 ? -nz3 : nz3;
      const rim = (1 - Math.min(1, absNz)) * (1 - Math.min(1, absNz)) * 0.44;

      const specDot = nx2 * halfLx + ny3 * halfLy + nz3 * halfLz;
      let spec = 0;
      if (specDot > 0) {
        const s2 = specDot * specDot;
        const s4 = s2 * s2;
        const s8 = s4 * s4;
        spec = s8 * s4 * (isGoldSeven ? 0.68 : 0.42);
      }

      const faceType = mesh.face[i];
      const faceAo = faceType === 2 ? 0.72 : faceType === 1 ? 1.0 : 0.94;
      let lum = (0.14 + diffKey * 0.62 + diffFill * 0.18 + rim + spec) * faceAo;

      if (isActivelyMorphing) {
        const noise = hashGridNoise(i & 255, row, tickSeed);
        const rawSparkChance =
          morphRatio < snapPoint
            ? (morphRatio / snapPoint) * 0.88
            : Math.max(0, 1 - ((morphRatio - snapPoint) / (1 - snapPoint)) * 2.1);
        const sparkChance = this.reducedMotion
          ? rawSparkChance * 0.32
          : rawSparkChance;

        if (noise < sparkChance) {
          const pick = ((noise * 97) | 0) % CHARGE_SPARK_CODES.length;
          const sparkColor =
            !this.reducedMotion && noise < 0.3
              ? COLOR_INDEX.FROST_BRIGHT
              : noise < 0.65
                ? COLOR_INDEX.GOLD_BRIGHT
                : COLOR_INDEX.CANDLE_AMBER;
          renderer.charBuffer[cellIdx] = CHARGE_SPARK_CODES[pick];
          renderer.colorBuffer[cellIdx] = sparkColor;
          renderer.zBuffer[cellIdx] = zOut + 1.5;
          continue;
        }
      }

      let colorIndex = COLOR_INDEX.FROST_PRIMARY;
      if (isGoldSeven) {
        const shineWave = this.reducedMotion
          ? 0.18
          : Math.sin(this.ambientTime * 4.2 + (lx * 5.2 - ly * 4.4));
        const flashBoost = this.reducedMotion
          ? this.sevenImpactFlash * 0.16
          : this.sevenImpactFlash * 0.36;
        lum = clamp(lum + shineWave * 0.14 + 0.08 + flashBoost, 0.08, 1);

        if (faceType === 2) {
          colorIndex = getMaterialColorIndex(
            MATERIAL_CONFIG.AMBER_ORNAMENT,
            clamp(lum * 0.92, 0.12, 0.95)
          );
        } else if (shineWave > 0.52 && lum > 0.72) {
          colorIndex = COLOR_INDEX.FROST_BRIGHT;
        } else if (faceType === 1 && shineWave < -0.3) {
          colorIndex = COLOR_INDEX.CANDLE_AMBER;
        } else {
          colorIndex = getMaterialColorIndex(MATERIAL_CONFIG.STAR_GOLD, lum);
        }
      } else {
        lum = clamp(lum, 0.06, 1);
        const matId =
          faceType === 2 && isPostMorph
            ? MATERIAL_CONFIG.GARLAND
            : MATERIAL_CONFIG.SILVER_ORNAMENT;
        const shadedLum = faceType === 2 ? lum * 0.78 : lum;
        colorIndex = getMaterialColorIndex(matId, shadedLum);
      }

      const rampIdx = clamp((lum * RAMP_MAX_IDX) | 0, 1, RAMP_MAX_IDX);
      renderer.charBuffer[cellIdx] = RAMP_CODES[rampIdx];
      renderer.colorBuffer[cellIdx] = colorIndex;
      renderer.zBuffer[cellIdx] = zOut;

      if (isGoldSeven && isPostMorph && this.computeVisibilityFactor() > 0.25) {
        renderer.hitBuffer[cellIdx] = INTRO_CONFIG.SEVEN_HIT_ID;
        if (!this.sevenBounds.visible) {
          this.sevenBounds.visible = true;
          this.sevenBounds.minCol = col;
          this.sevenBounds.maxCol = col;
          this.sevenBounds.minRow = row;
          this.sevenBounds.maxRow = row;
        } else {
          if (col < this.sevenBounds.minCol) {
            this.sevenBounds.minCol = col;
          }
          if (col > this.sevenBounds.maxCol) {
            this.sevenBounds.maxCol = col;
          }
          if (row < this.sevenBounds.minRow) {
            this.sevenBounds.minRow = row;
          }
          if (row > this.sevenBounds.maxRow) {
            this.sevenBounds.maxRow = row;
          }
        }
      }
    }
  }

  renderFourthDigitMorphHalo(renderer, metrics, morphRatio) {
    const snapPoint = INTRO_CONFIG.MORPH_SNAP_RATIO;
    const isCharging = morphRatio < snapPoint;
    const haloCount = isCharging ? 12 : 16;
    const baseRadiusCols = Math.max(4, Math.round(renderer.cols * 0.055));
    const haloRadius = isCharging
      ? lerp(2, baseRadiusCols, morphRatio / snapPoint)
      : lerp(
          baseRadiusCols * 1.15,
          baseRadiusCols * 0.4,
          (morphRatio - snapPoint) / (1 - snapPoint)
        );
    const tickSeed = Math.floor(this.elapsed * 28);

    for (let i = 0; i < haloCount; i += 1) {
      const angle = (i / haloCount) * Math.PI * 2 + this.elapsed * 5.2;
      const jitter = 0.65 + hashGridNoise(i, tickSeed, 71) * 0.55;
      const sparkCol = Math.round(
        metrics.fourthCenterCol + Math.cos(angle) * haloRadius * jitter
      );
      const sparkRow = Math.round(
        metrics.fourthCenterRow + Math.sin(angle) * haloRadius * 0.55 * jitter
      );
      const sparkCode = i % 3 === 0 ? CODE_STAR : i % 2 === 0 ? CODE_PLUS : 46;
      const sparkColor =
        i % 3 === 0
          ? COLOR_INDEX.FROST_BRIGHT
          : i % 2 === 0
            ? COLOR_INDEX.GOLD_BRIGHT
            : COLOR_INDEX.CANDLE_AMBER;
      renderer.setCell(
        sparkCol,
        sparkRow,
        sparkCode,
        sparkColor,
        INTRO_CONFIG.Z_SPARKS + 4
      );
    }
  }

  renderCompactYearCrest(renderer, visibility) {
    if (visibility < 0.35) {
      return;
    }
    renderer.writeCenteredText(
      2,
      COMPACT_YEAR_CREST,
      COLOR_INDEX.GOLD_BRIGHT,
      INTRO_CONFIG.Z_DIGITS
    );
  }

  renderRadialShockwave(renderer, blastRatio, visibility) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    const originX = this.blastOriginCol;
    const originY = this.blastOriginRow;
    const aspectY =
      renderer.cellWidthCss > 0 && renderer.cellHeightCss > 0
        ? renderer.cellHeightCss / renderer.cellWidthCss
        : 2;

    const maxDx = Math.max(originX, cols - 1 - originX);
    const maxDy = Math.max(originY, rows - 1 - originY) * aspectY;
    const maxCornerDist = Math.hypot(maxDx, maxDy);

    const eased = 1 - Math.pow(1 - clamp(blastRatio, 0, 1), 2.35);
    const primaryRadius = eased * (maxCornerDist + 16);
    const bandWidth =
      lerp(5.2, 11.4, clamp(blastRatio, 0, 1)) * (this.reducedMotion ? 0.62 : 1);
    const secondaryRadius = primaryRadius * 0.68;
    const secondaryWidth = bandWidth * 0.58;

    const envelope =
      (1 - smoothstep(0.76, 1.12, blastRatio)) *
      visibility *
      (this.reducedMotion ? 0.42 : 1);
    if (envelope <= 0.04) {
      return;
    }

    const glyphRamp = this.reducedMotion ? REDUCED_WAVE_CODES : WAVE_DENSITY_CODES;
    const rampMaxIdx = glyphRamp.length - 1;
    const outerLimit = primaryRadius + bandWidth;
    const phaseTime = this.elapsed * (this.reducedMotion ? 1.8 : 6.4);

    for (let row = 0; row < rows; row += 1) {
      const dy = (row - originY) * aspectY;
      const absDy = dy < 0 ? -dy : dy;
      if (absDy > outerLimit) {
        continue;
      }
      const dySq = dy * dy;

      for (let col = 0; col < cols; col += 1) {
        const dx = col - originX;
        const absDx = dx < 0 ? -dx : dx;
        if (absDx > outerLimit) {
          continue;
        }

        const dist = Math.sqrt(dx * dx + dySq);
        const deltaPrimary = Math.abs(dist - primaryRadius);
        let intensity = 0;

        if (deltaPrimary < bandWidth) {
          const local = 1 - deltaPrimary / bandWidth;
          intensity = local * local;
        }

        if (!this.reducedMotion && primaryRadius > 8) {
          const deltaSecondary = Math.abs(dist - secondaryRadius);
          if (deltaSecondary < secondaryWidth) {
            const localSec = 1 - deltaSecondary / secondaryWidth;
            const secEnergy = localSec * localSec * 0.54;
            if (secEnergy > intensity) {
              intensity = secEnergy;
            }
          }
        }

        intensity *= envelope;
        if (intensity < 0.09) {
          continue;
        }

        const shimmer =
          Math.sin(dx * 0.24 - dy * 0.19 + phaseTime) * 0.5 + 0.5;
        const rampIdx = clamp(
          Math.round(intensity * rampMaxIdx),
          0,
          rampMaxIdx
        );
        const glyphCode = glyphRamp[rampIdx];

        let colorIndex = COLOR_INDEX.SNOW_MID;
        if (intensity > 0.82) {
          colorIndex = this.reducedMotion
            ? COLOR_INDEX.GOLD_BRIGHT
            : COLOR_INDEX.FROST_BRIGHT;
        } else if (intensity > 0.64) {
          colorIndex = this.reducedMotion
            ? COLOR_INDEX.ICE_SILVER
            : shimmer > 0.42
              ? COLOR_INDEX.GOLD_BRIGHT
              : COLOR_INDEX.FROST_BRIGHT;
        } else if (intensity > 0.45) {
          colorIndex = shimmer > 0.5 ? COLOR_INDEX.ICE_SILVER : COLOR_INDEX.CANDLE_AMBER;
        } else if (intensity > 0.25) {
          colorIndex = shimmer > 0.48 ? COLOR_INDEX.PINE_LIGHT : COLOR_INDEX.GOLD_MUTED;
        }

        renderer.setCell(
          col,
          row,
          glyphCode,
          colorIndex,
          INTRO_CONFIG.Z_SHOCKWAVE
        );
      }
    }
  }

  renderPerimeterBorderRipple(renderer, t, visibility) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    if (cols < 8 || rows < 8) {
      return;
    }

    let strength = 0;
    if (t < INTRO_CONFIG.MORPH_END) {
      const morphRatio =
        (t - INTRO_CONFIG.REVEAL_END) /
        (INTRO_CONFIG.MORPH_END - INTRO_CONFIG.REVEAL_END);
      strength = smoothstep(0.25, 1, morphRatio) * 0.38;
    } else if (t < INTRO_CONFIG.BLAST_END) {
      const blastRatio =
        (t - INTRO_CONFIG.MORPH_END) /
        (INTRO_CONFIG.BLAST_END - INTRO_CONFIG.MORPH_END);
      const ignite = smoothstep(0.14, 0.44, blastRatio);
      const decay = 1 - smoothstep(0.55, 1, blastRatio) * 0.58;
      strength = ignite * decay;
    } else {
      strength = 0.36 + Math.sin(this.ambientTime * 1.8) * 0.08;
    }

    if (this.reducedMotion) {
      strength *= 0.55;
    }
    strength *= visibility;

    if (strength <= 0.08) {
      return;
    }

    const travel = this.reducedMotion ? 1.2 : this.ambientTime * 6.2;
    const threshold = lerp(0.72, 0.12, clamp(strength, 0, 1));

    for (let col = 1; col < cols - 1; col += 1) {
      this.paintBorderSample(
        renderer,
        col,
        0,
        col * 0.21 - travel,
        strength,
        threshold,
        true
      );
      this.paintBorderSample(
        renderer,
        col,
        rows - 1,
        (cols - col) * 0.21 - travel + 2.1,
        strength,
        threshold,
        true
      );
    }

    for (let row = 1; row < rows - 1; row += 1) {
      this.paintBorderSample(
        renderer,
        cols - 1,
        row,
        (cols + row * 1.8) * 0.21 - travel + 1.05,
        strength,
        threshold,
        false
      );
      this.paintBorderSample(
        renderer,
        0,
        row,
        (cols + (rows - row) * 1.8) * 0.21 - travel + 3.15,
        strength,
        threshold,
        false
      );
    }

    const cornerCode = strength > 0.62 ? CODE_STAR : CODE_PLUS;
    const cornerColor =
      strength > 0.62 ? COLOR_INDEX.FROST_BRIGHT : COLOR_INDEX.GOLD_BRIGHT;
    renderer.setCell(0, 0, cornerCode, cornerColor, INTRO_CONFIG.Z_BORDER_RIPPLE);
    renderer.setCell(cols - 1, 0, cornerCode, cornerColor, INTRO_CONFIG.Z_BORDER_RIPPLE);
    renderer.setCell(0, rows - 1, cornerCode, cornerColor, INTRO_CONFIG.Z_BORDER_RIPPLE);
    renderer.setCell(
      cols - 1,
      rows - 1,
      cornerCode,
      cornerColor,
      INTRO_CONFIG.Z_BORDER_RIPPLE
    );
  }

  paintBorderSample(renderer, col, row, phase, strength, threshold, isHorizontal) {
    const waveA = Math.sin(phase) * 0.5 + 0.5;
    const waveB = Math.sin(phase * 0.57 + 1.7) * 0.5 + 0.5;
    const energy = (waveA * 0.65 + waveB * 0.35) * strength;
    if (energy < threshold * 0.45) {
      return;
    }

    const ramp = isHorizontal ? HORIZONTAL_BORDER_CODES : VERTICAL_BORDER_CODES;
    const idx = clamp(Math.floor(energy * ramp.length), 0, ramp.length - 1);

    let colorIndex = COLOR_INDEX.PINE_MID;
    if (energy > 0.78) {
      colorIndex = COLOR_INDEX.FROST_BRIGHT;
    } else if (energy > 0.56) {
      colorIndex = waveB > 0.5 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.ICE_SILVER;
    } else if (energy > 0.34) {
      colorIndex = waveA > 0.5 ? COLOR_INDEX.CANDLE_AMBER : COLOR_INDEX.GOLD_MUTED;
    } else {
      colorIndex = COLOR_INDEX.PINE_LIGHT;
    }

    renderer.setCell(
      col,
      row,
      ramp[idx],
      colorIndex,
      INTRO_CONFIG.Z_BORDER_RIPPLE
    );
  }

  selectDividerRule(cols) {
    if (cols >= 74) {
      return DIVIDER_RULE_WIDE;
    }
    if (cols >= 46) {
      return DIVIDER_RULE_MEDIUM;
    }
    return DIVIDER_RULE_COMPACT;
  }

  renderGreetingStage(
    renderer,
    bannerBottomRow,
    useCompactEmblem,
    blastRatio,
    visibility
  ) {
    const cols = renderer.cols;
    const rows = renderer.rows;
    const revealSpan =
      INTRO_CONFIG.GREETING_LOCK_RATIO - INTRO_CONFIG.GREETING_START_RATIO;
    const revealProgress = clamp(
      (blastRatio - INTRO_CONFIG.GREETING_START_RATIO) / Math.max(0.05, revealSpan),
      0,
      1
    );
    const alpha = smoothstep(0, 0.32, revealProgress) * visibility;
    if (alpha <= 0.02) {
      return;
    }

    const singleLine = cols >= INTRO_CONFIG.SINGLE_LINE_GREETING_MIN_COLS;
    const effectiveBannerBottom = useCompactEmblem ? 4 : bannerBottomRow;
    const safeBottomRows = Math.min(6, renderer.safeBottomRows || 0);
    const bottomReserved = Math.max(effectiveBannerBottom + 6, rows - 4 - safeBottomRows);
    const availRows = Math.max(6, bottomReserved - effectiveBannerBottom);
    const availableCenter = (effectiveBannerBottom + bottomReserved) * 0.5;

    const divider = this.selectDividerRule(cols);
    const headlineColor =
      revealProgress < 0.45 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.FROST_BRIGHT;

    if (singleLine) {
      const textLen = UI_COPY_UK.BLAST_GREETING_FULL.length;
      const maxFitScale = (cols * 0.8) / textLen;
      const maxScaleByHeight = availRows / (this.personalLine ? 6.2 : 4.6);
      const baseScale = clamp(
        Math.min(maxFitScale, maxScaleByHeight, 4.6),
        1.15,
        4.6
      );
      const pulseScale =
        revealProgress < 1 && !this.reducedMotion
          ? baseScale * lerp(0.94, 1.03, easeOutCubic(revealProgress))
          : baseScale;

      const ruleOffset = clamp(baseScale * 0.98, 2.2, 4.6);
      const centerRow = clamp(
        availableCenter - (this.personalLine ? 0.6 : 0.2),
        effectiveBannerBottom + ruleOffset + 0.6,
        bottomReserved - (this.personalLine ? 3.6 : 2.2)
      );
      const topRuleRow = Math.round(centerRow - ruleOffset);
      const sublineRow = centerRow + Math.max(2.1, ruleOffset * 0.88);
      const bottomRuleRow = Math.round(
        this.personalLine ? sublineRow + 2.2 : centerRow + ruleOffset
      );

      if (
        revealProgress > 0.3 &&
        visibility > 0.35 &&
        topRuleRow > effectiveBannerBottom
      ) {
        renderer.writeCenteredText(
          topRuleRow,
          divider,
          COLOR_INDEX.GOLD_MUTED,
          INTRO_CONFIG.Z_ORNAMENT
        );
      }

      const displayHeadline = buildCenteredRevealSlice(
        UI_COPY_UK.BLAST_GREETING_FULL,
        revealProgress
      );
      renderer.queueCenteredBannerLine(
        displayHeadline,
        centerRow,
        headlineColor,
        pulseScale,
        alpha
      );

      if (
        this.personalLine &&
        revealProgress > 0.52 &&
        sublineRow < bottomReserved - 0.6
      ) {
        const subAlpha = smoothstep(0.52, 0.95, revealProgress) * visibility;
        const subScale = clamp(
          Math.min(
            (cols * 0.65) / Math.max(18, this.personalLine.length),
            baseScale * 0.52
          ),
          0.95,
          1.85
        );
        renderer.queueCenteredBannerLine(
          this.personalLine,
          sublineRow,
          COLOR_INDEX.GOLD_BRIGHT,
          subScale,
          subAlpha
        );
      }

      if (
        revealProgress > 0.45 &&
        visibility > 0.35 &&
        bottomRuleRow < bottomReserved + 0.5
      ) {
        renderer.writeCenteredText(
          bottomRuleRow,
          divider,
          COLOR_INDEX.PINE_LIGHT,
          INTRO_CONFIG.Z_ORNAMENT
        );
      }
      return;
    }

    const longestLineLen = Math.max(
      UI_COPY_UK.BLAST_GREETING_LINE_1.length,
      UI_COPY_UK.BLAST_GREETING_LINE_2.length
    );
    const maxMobileScale = (cols * 0.82) / longestLineLen;
    const maxMobileScaleByHeight = availRows / (this.personalLine ? 7.6 : 5.8);
    const mobileScale = clamp(
      Math.min(maxMobileScale, maxMobileScaleByHeight, 3.5),
      1.15,
      3.5
    );
    const lineGap = clamp(mobileScale * 1.15, 1.9, 4.1);
    const ruleGap = clamp(mobileScale * 0.92, 2.0, 3.7);

    const blockMidRow = clamp(
      availableCenter - (this.personalLine ? 0.8 : 0.2),
      effectiveBannerBottom + lineGap * 0.5 + ruleGap + 0.5,
      bottomReserved - (this.personalLine ? lineGap * 0.5 + 3.8 : lineGap * 0.5 + 2.0)
    );
    const line1Row = blockMidRow - lineGap * 0.5;
    const line2Row = blockMidRow + lineGap * 0.5;
    const topRuleRow = Math.round(line1Row - ruleGap);
    const sublineRow = line2Row + ruleGap;
    const bottomRuleRow = Math.round(
      this.personalLine ? sublineRow + 2.2 : line2Row + 2.8
    );

    if (
      revealProgress > 0.3 &&
      visibility > 0.35 &&
      topRuleRow > effectiveBannerBottom
    ) {
      renderer.writeCenteredText(
        topRuleRow,
        divider,
        COLOR_INDEX.GOLD_MUTED,
        INTRO_CONFIG.Z_ORNAMENT
      );
    }

    const displayLine1 = buildCenteredRevealSlice(
      UI_COPY_UK.BLAST_GREETING_LINE_1,
      clamp(revealProgress * 1.18, 0, 1)
    );
    const displayLine2 = buildCenteredRevealSlice(
      UI_COPY_UK.BLAST_GREETING_LINE_2,
      clamp((revealProgress - 0.12) * 1.14, 0, 1)
    );

    renderer.queueCenteredBannerLine(
      displayLine1,
      line1Row,
      headlineColor,
      mobileScale,
      alpha
    );
    renderer.queueCenteredBannerLine(
      displayLine2,
      line2Row,
      headlineColor,
      mobileScale,
      alpha
    );

    if (
      this.personalLine &&
      revealProgress > 0.55 &&
      sublineRow < bottomReserved - 0.5
    ) {
      const subAlpha = smoothstep(0.55, 0.96, revealProgress) * visibility;
      const subScale = clamp(
        (cols * 0.78) / Math.max(16, this.personalLine.length),
        0.95,
        1.55
      );
      renderer.queueCenteredBannerLine(
        this.personalLine,
        sublineRow,
        COLOR_INDEX.GOLD_BRIGHT,
        subScale,
        subAlpha
      );
    }

    if (
      revealProgress > 0.45 &&
      visibility > 0.35 &&
      bottomRuleRow < bottomReserved + 0.5
    ) {
      renderer.writeCenteredText(
        bottomRuleRow,
        divider,
        COLOR_INDEX.PINE_LIGHT,
        INTRO_CONFIG.Z_ORNAMENT
      );
    }
  }

  renderScrollCue(renderer, visibility) {
    if (visibility < 0.25 || renderer.rows < 12) {
      return;
    }

    const settleAge = Math.max(0, this.elapsed - INTRO_CONFIG.BLAST_END);
    if (settleAge < 0.08) {
      return;
    }

    const safeBottomRows = Math.min(6, renderer.safeBottomRows || 0);
    const row = Math.max(4, renderer.rows - 2.4 - safeBottomRows);
    const isWide = renderer.cols >= 52;
    const beat = this.reducedMotion ? 1 : Math.sin(this.ambientTime * 3.1);

    const cueText =
      beat >= -0.2
        ? isWide
          ? UI_COPY_UK.SCROLL_CUE_WIDE
          : UI_COPY_UK.SCROLL_CUE_COMPACT
        : isWide
          ? UI_COPY_UK.SCROLL_CUE_SOFT_WIDE
          : UI_COPY_UK.SCROLL_CUE_SOFT_COMPACT;

    const cueColor =
      beat > 0.35 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.FROST_PRIMARY;
    const fontCss = Math.max(
      7.5,
      renderer.fontPxDevice / Math.max(1, renderer.dpr)
    );
    const cueScale = clamp(13.2 / fontCss, 1.0, 1.75);

    renderer.queueCenteredBannerLine(
      cueText,
      row,
      cueColor,
      cueScale,
      clamp(visibility, 0, 1)
    );
  }
}
