import {
  FINALE_CONFIG,
  MATERIAL_CONFIG,
  getMaterialColorIndex
} from "./config.js";

const SKIN_DENSE_RAMP = Uint16Array.from(
  ":;+xnoahkbdpqwmZO0QLCJUYX#%WMB8@",
  (ch) => ch.charCodeAt(0)
);
const FUR_DENSE_RAMP = Uint16Array.from(
  "~+x*oahkbdpqwmZO0Q#MW&8%B@$",
  (ch) => ch.charCodeAt(0)
);
const HAT_DENSE_RAMP = Uint16Array.from(
  ":~=+*xo0O#%WM&8B@$",
  (ch) => ch.charCodeAt(0)
);
const CAVITY_RAMP = Uint16Array.from(
  " .,:;-=+*#",
  (ch) => ch.charCodeAt(0)
);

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

function mix(a, b, t) {
  return a + (b - a) * t;
}

function gaussian(dx, dy, rx, ry) {
  const nx = dx / rx;
  const ny = dy / ry;
  const d2 = nx * nx + ny * ny;
  if (d2 > 9.0) {
    return 0;
  }
  return Math.exp(-d2);
}

function hashCell(col, row, salt) {
  let n = (col * 374761393 + row * 668265263 + salt * 1442695041) | 0;
  n = ((n ^ (n >>> 13)) * 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function pickFromRamp(table, lum) {
  const max = table.length - 1;
  const idx = clamp(Math.round(lum * max), 0, max);
  return table[idx];
}

function pickDirectionalHairChar(slopeX, lum) {
  if (lum > 0.9) {
    return 64;
  }
  if (lum > 0.78) {
    return 87;
  }
  if (lum > 0.66) {
    return 35;
  }
  if (slopeX > 0.32) {
    return 92;
  }
  if (slopeX < -0.32) {
    return 47;
  }
  if (lum > 0.5) {
    return 124;
  }
  return 126;
}

function evalFaceRelief(u, v) {
  const au = Math.abs(u);
  const skullW = 0.74 - Math.max(0, v - 0.02) * 0.19 + Math.exp(-((v - 0.01) * (v - 0.01)) / 0.028) * 0.045;
  const nx = u / Math.max(0.25, skullW);
  const ny = (v + 0.05) / 0.58;
  const r2 = nx * nx + ny * ny;
  let h = r2 < 1.35 ? Math.sqrt(Math.max(0, 1.35 - r2)) * 0.62 : 0;

  h += gaussian(u, v + 0.34, 0.44, 0.14) * 0.12;
  h += gaussian(au - 0.24, v + 0.34, 0.18, 0.065) * 0.08;
  h -= gaussian(u, v + 0.28, 0.09, 0.06) * 0.035;

  h -= gaussian(au - 0.285, v + 0.205, 0.155, 0.088) * 0.21;

  h += gaussian(au - 0.37, v - 0.015, 0.19, 0.13) * 0.16;
  h += gaussian(au - 0.22, v + 0.03, 0.14, 0.11) * 0.08;

  const bridgeT = clamp((v + 0.26) / 0.31, 0, 1);
  const bridgeW = mix(0.055, 0.095, bridgeT);
  if (v >= -0.28 && v <= 0.06) {
    h += gaussian(u, v + 0.11, bridgeW, 0.19) * 0.24;
  }
  h += gaussian(u, v - 0.038, 0.105, 0.088) * 0.34;
  h += gaussian(au - 0.108, v - 0.062, 0.056, 0.048) * 0.16;

  const foldCurveU = 0.13 + Math.max(0, v - 0.04) * 0.62;
  if (v > 0.02 && v < 0.3) {
    h -= Math.exp(-Math.pow((au - foldCurveU) / 0.032, 2)) * 0.075 * smoothstep(0.02, 0.09, v);
  }

  return h;
}

export class SantaHead3D {
  constructor() {
    this.elapsed = 0;
    this.finaleProgress = 0;
    this.fadeFactor = 1;
    this.reducedMotion = false;

    this.targetPointerX = 0;
    this.targetPointerY = 0;
    this.hasPointer = false;

    this.pupilX = 0;
    this.pupilY = 0;

    this.targetMouthOpen = 0;
    this.mouthOpen = 0;

    this.blinkTimer = 1.9;
    this.blinkPhase = -1;
    this.blinkAmount = 0;
    this.doubleBlinkQueued = false;

    this.mouthScreenPos = {
      col: 0,
      row: 0,
      xPx: 0,
      yPx: 0,
      visible: false
    };
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setFinaleProgress(progress) {
    this.finaleProgress = clamp(Number(progress) || 0, 0, 1);
  }

  setFadeFactor(alpha) {
    this.fadeFactor = clamp(Number(alpha), 0, 1);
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

  updateBlink(dt) {
    const closeDur = 0.08;
    const holdDur = 0.05;
    const openDur = 0.11;
    const totalDur = closeDur + holdDur + openDur;

    if (this.blinkPhase >= 0) {
      this.blinkPhase += dt;
      if (this.blinkPhase < closeDur) {
        this.blinkAmount = smoothstep(0, closeDur, this.blinkPhase);
      } else if (this.blinkPhase < closeDur + holdDur) {
        this.blinkAmount = 1;
      } else if (this.blinkPhase < totalDur) {
        this.blinkAmount =
          1 - smoothstep(closeDur + holdDur, totalDur, this.blinkPhase);
      } else {
        this.blinkPhase = -1;
        this.blinkAmount = 0;
        if (this.doubleBlinkQueued) {
          this.doubleBlinkQueued = false;
          this.blinkTimer = 0.13;
        } else {
          const base = this.reducedMotion ? 4.5 : 2.3;
          const jitter = Math.abs(Math.sin(this.elapsed * 3.71)) * 2.2;
          this.blinkTimer = base + jitter;
          if (!this.reducedMotion && Math.sin(this.elapsed * 11.3) > 0.7) {
            this.doubleBlinkQueued = true;
          }
        }
      }
      return;
    }

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkPhase = 0;
      this.blinkAmount = 0;
    }
  }

  update(dt) {
    if (dt <= 0) {
      return;
    }
    this.elapsed += dt;

    let goalX = this.targetPointerX;
    let goalY = this.targetPointerY;

    if (!this.hasPointer) {
      const idleScale = this.reducedMotion ? 0.16 : 0.48;
      goalX = Math.sin(this.elapsed * FINALE_CONFIG.IDLE_GAZE_SPEED) * idleScale;
      goalY =
        Math.cos(this.elapsed * FINALE_CONFIG.IDLE_GAZE_SPEED * 0.73) *
        idleScale *
        0.55;
    }

    const pupilRate = this.reducedMotion ? 6.5 : 13.5;
    const pupilAlpha = 1 - Math.exp(-pupilRate * dt);
    this.pupilX += (goalX - this.pupilX) * pupilAlpha;
    this.pupilY += (goalY - this.pupilY) * pupilAlpha;

    const mouthAlpha = 1 - Math.exp(-FINALE_CONFIG.MOUTH_SMOOTH_RATE * dt);
    this.mouthOpen += (this.targetMouthOpen - this.mouthOpen) * mouthAlpha;
    if (this.mouthOpen < 0.005) {
      this.mouthOpen = 0;
    }

    this.updateBlink(dt);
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
    const fadeAlpha = this.fadeFactor;
    if (emerge <= 0.02 || fadeAlpha <= 0.02) {
      this.mouthScreenPos.visible = false;
      return;
    }

    const cols = renderer.cols;
    const rows = renderer.rows;
    const cw = Math.max(1, renderer.cellWidthDevice);
    const ch = Math.max(1, renderer.cellHeightDevice);
    const gridPxW = cols * cw;
    const gridPxH = rows * ch;

    const zoomBase = Math.min(gridPxW * 0.54, gridPxH * 0.68);
    const scalePx = zoomBase * (0.92 + emerge * 0.1);
    const centerPxX = gridPxW * 0.5;
    const centerPxY = gridPxH * 0.44;

    const zSanta = FINALE_CONFIG.Z_SANTA_BASE + 8;
    const open = this.mouthOpen;
    const blink = this.blinkAmount;
    const gazeX = this.pupilX;
    const gazeY = this.pupilY;
    const breath = this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.4) * 0.005;

    const eyeCenterY = -0.205;
    const eyeSpacingX = 0.285;
    const browLift = open * 0.028 - blink * 0.012;
    const mouthCenterY = 0.275 + open * 0.028;

    const dpr = Math.max(1, renderer.dpr);
    this.mouthScreenPos.col = cols >> 1;
    this.mouthScreenPos.row = clamp(
      Math.round((centerPxY + mouthCenterY * scalePx) / ch),
      0,
      rows - 1
    );
    this.mouthScreenPos.xPx = centerPxX / dpr;
    this.mouthScreenPos.yPx = (centerPxY + mouthCenterY * scalePx) / dpr;
    this.mouthScreenPos.visible = true;

    const invScalePx = 1 / Math.max(1, scalePx);
    const eps = 0.009;
    const keyLx = -0.34;
    const keyLy = -0.42;
    const keyLz = 0.84;

    const emergeCurve = Math.pow(emerge, 0.72) * fadeAlpha;

    for (let row = 0; row < rows; row += 1) {
      const yPx = (row + 0.5) * ch;
      const v = (yPx - centerPxY) * invScalePx - breath;
      const rowOffset = row * cols;

      for (let col = 0; col < cols; col += 1) {
        const xPx = (col + 0.5) * cw;
        const u = (xPx - centerPxX) * invScalePx;
        const au = Math.abs(u);

        if (emerge < 0.99 && hashCell(col, row, 503) > emerge * 1.08) {
          continue;
        }
        if (fadeAlpha < 0.99 && hashCell(col, row, 919) > fadeAlpha) {
          continue;
        }

        let mat = -1;
        let lum = 0;
        let chCode = 32;

        const cleftNotch = Math.exp(-(u * u) / 0.018) * 0.065;
        const brimArch = -0.5 + au * au * 0.085 - cleftNotch;
        const furTopV =
          brimArch -
          0.22 -
          Math.sin(u * 19.0) * 0.016 -
          Math.cos(u * 37.0) * 0.009;
        const furBotV =
          brimArch +
          0.055 +
          cleftNotch * 0.45 +
          Math.sin(u * 23.0 + 0.6) * 0.014 +
          Math.cos(u * 41.0) * 0.008;

        if (v > 0.36 && au > 0.55 && au < 1.55) {
          const coatShoulder = 0.42 + (au - 0.55) * 0.32;
          if (v >= coatShoulder) {
            const lapel = au < 0.86 + (v - 0.42) * 0.22;
            if (lapel) {
              const furTex =
                0.5 + 0.5 * Math.sin(u * 32.0 + Math.sin(v * 20.0) * 1.4);
              mat = MATERIAL_CONFIG.SANTA_BEARD;
              lum = 0.62 + furTex * 0.26;
              chCode = pickFromRamp(FUR_DENSE_RAMP, lum);
            } else {
              const fold = 0.5 + 0.5 * Math.sin((au - v * 0.4) * 14.0);
              mat = MATERIAL_CONFIG.SANTA_HAT;
              lum = 0.44 + fold * 0.34;
              chCode = pickFromRamp(HAT_DENSE_RAMP, lum);
            }
          }
        }

        const hatTopArch = -1.08 + au * au * 0.34;
        const hatHalfW = 1.04 - Math.max(0, -v - 0.55) * 0.26;
        if (v >= hatTopArch && v < furTopV + 0.02 && au < hatHalfW) {
          const dome = Math.sqrt(Math.max(0.1, 1 - Math.pow(u / hatHalfW, 2)));
          const crownRound = smoothstep(hatTopArch, hatTopArch + 0.16, v);
          const velvetFold =
            0.5 + 0.5 * Math.sin(u * 10.5 + v * 5.5 + Math.sin(u * 4.5) * 1.2);
          const seamDist = Math.abs(u);
          const brocade =
            Math.abs(Math.sin(u * 18.0) * Math.cos(v * 18.0)) > 0.78 &&
            au < hatHalfW * 0.76 &&
            v > hatTopArch + 0.08;

          if (seamDist < 0.02 || brocade) {
            mat = MATERIAL_CONFIG.STAR_GOLD;
            lum = (0.68 + dome * 0.28) * (0.55 + 0.45 * crownRound);
            chCode = brocade ? 42 : 124;
          } else {
            mat = MATERIAL_CONFIG.SANTA_HAT;
            lum =
              (0.42 + dome * 0.42 + velvetFold * 0.18) *
              (0.5 + 0.5 * crownRound);
            chCode = pickFromRamp(HAT_DENSE_RAMP, lum);
          }
        }

        const furHalfW = 1.06;
        if (v >= furTopV && v <= furBotV && au < furHalfW) {
          const midV = (furTopV + furBotV) * 0.5;
          const halfH = Math.max(0.02, (furBotV - furTopV) * 0.5);
          const ny = (v - midV) / halfH;
          const cylinderZ = Math.sqrt(Math.max(0.08, 1 - ny * ny));
          const sideRound = Math.sqrt(Math.max(0.15, 1 - Math.pow(au / furHalfW, 2)));
          const tuftWave =
            0.5 +
            0.5 * Math.sin(u * 44.0 + ny * 6.0 + Math.sin(v * 34.0) * 1.3);
          const cleftShadow = 1 - Math.exp(-(u * u) / 0.004) * 0.28;
          const grain = (hashCell(col, row, 19) - 0.5) * 0.08;

          mat = MATERIAL_CONFIG.SANTA_BEARD;
          lum =
            (0.48 + cylinderZ * 0.36 + tuftWave * 0.16 + grain) *
            (0.65 + 0.35 * sideRound) *
            cleftShadow;
          chCode = pickFromRamp(FUR_DENSE_RAMP, lum);
        }

        const skullW =
          0.76 -
          Math.max(0, v - 0.02) * 0.18 +
          Math.exp(-((v - 0.01) * (v - 0.01)) / 0.03) * 0.045;
        const faceDist = Math.hypot(u / Math.max(0.25, skullW), (v + 0.04) / 0.58);
        const insideFace = v > furBotV - 0.015 && v < 0.48 && faceDist < 1.02;

        if (insideFace) {
          const hC = evalFaceRelief(u, v);
          const hR = evalFaceRelief(u + eps, v);
          const hD = evalFaceRelief(u, v + eps);
          const gx = (hC - hR) / eps;
          const gy = (hC - hD) / eps;
          const invN = 1 / Math.hypot(gx, gy, 1.0);
          const nx = gx * invN;
          const ny = gy * invN;
          const nz = invN;

          const diff = Math.max(0, nx * keyLx + ny * keyLy + nz * keyLz);
          const fill = Math.max(0, -nx * 0.35 + ny * 0.15 + nz * 0.92);
          const spec = Math.pow(Math.max(0, nx * -0.18 + ny * -0.24 + nz * 0.95), 18) * 0.26;
          const brimShadow = 0.68 + 0.32 * smoothstep(furBotV, furBotV + 0.09, v);

          let wrinkle = 0;
          if (v < -0.35 && au < 0.38) {
            const wWave = Math.sin((v + au * au * 0.22) * 95.0);
            if (wWave > 0.78) {
              wrinkle = -0.11 * (1 - au / 0.38);
            }
          }
          if (au > 0.41 && au < 0.56 && Math.abs(v - eyeCenterY - 0.02) < 0.065) {
            const angle = Math.atan2(v - eyeCenterY, au - 0.4);
            if (Math.sin(angle * 9.0) > 0.72) {
              wrinkle -= 0.09;
            }
          }

          const cheekRosiness =
            gaussian(au - 0.37, v - 0.025, 0.18, 0.125) * 0.85 +
            gaussian(u, v - 0.038, 0.11, 0.085) * 0.95;

          lum =
            (0.28 + diff * 0.52 + fill * 0.24 + spec + wrinkle) * brimShadow;

          if (cheekRosiness > 0.34) {
            mat = MATERIAL_CONFIG.SANTA_CHEEK;
            lum = clamp(lum * 0.96 + spec * 0.5, 0.24, 1.0);
          } else {
            mat = MATERIAL_CONFIG.SANTA_SKIN;
            lum = clamp(lum, 0.22, 1.0);
          }

          const nostrilHole = gaussian(au - 0.078, v - 0.086, 0.032, 0.02);
          const alarCrease =
            au > 0.09 &&
            au < 0.158 &&
            v > -0.01 &&
            v < 0.09 &&
            Math.abs(au - 0.135) < 0.016;

          if (nostrilHole > 0.42) {
            mat = MATERIAL_CONFIG.SANTA_MOUTH;
            lum = 0.16;
            chCode = 46;
          } else if (alarCrease) {
            mat = MATERIAL_CONFIG.SANTA_CHEEK;
            lum *= 0.62;
            chCode = u < 0 ? 40 : 41;
          } else if (
            gaussian(u + 0.026, v - 0.018, 0.034, 0.028) > 0.52
          ) {
            mat = MATERIAL_CONFIG.SANTA_SKIN;
            lum = 0.98;
            chCode = 64;
          } else {
            chCode = pickFromRamp(SKIN_DENSE_RAMP, lum);
          }
        }

        if (
          mat < 0 &&
          v >= furBotV - 0.02 &&
          v <= 0.18 &&
          au >= skullW * 0.92 &&
          au <= 0.98
        ) {
          const lockWave =
            0.5 + 0.5 * Math.sin((au * 36.0 + Math.sin(v * 14.0) * 1.3));
          const outerFade = smoothstep(0.99, 0.76, au);
          mat = MATERIAL_CONFIG.SANTA_BEARD;
          lum = clamp((0.46 + lockWave * 0.42) * (0.55 + 0.45 * outerFade), 0.3, 0.96);
          chCode = pickDirectionalHairChar(u > 0 ? 0.45 : -0.45, lum);
        }

        const sideburnStart = -0.32 + smoothstep(0.84, 0.56, au) * 0.44;
        const cheekCutout =
          au < 0.56 ? 0.08 + (1 - Math.pow(au / 0.56, 2)) * 0.15 : -0.34;
        const beardTop = Math.max(sideburnStart, cheekCutout);
        const beardHalfW =
          0.98 +
          Math.sin(Math.max(0, v) * 3.1) * 0.06 -
          Math.max(0, v - 0.62) * 0.32;
        const mouthHalfW = 0.185 + open * 0.022;
        const smileLiftAtU = -Math.pow(u / mouthHalfW, 2) * 0.026;
        const mouthTopCut = 0.228 + smileLiftAtU - open * 0.012;
        const mouthBotCut = 0.25 + smileLiftAtU + open * 0.108 + 0.036;
        const inMouthZone =
          au <= mouthHalfW * 0.98 &&
          v >= mouthTopCut &&
          v <= mouthBotCut;

        if (v >= beardTop && au <= beardHalfW && !inMouthZone) {
          const flowAngle = u * (0.42 + Math.max(0, v - 0.1) * 0.28);
          const warp =
            u +
            Math.sin(v * 8.5 + au * 4.0) * 0.034 +
            Math.cos(v * 17.0 - u * 6.0) * 0.014;
          const majorLock = 0.5 + 0.5 * Math.cos(warp * 26.0);
          const mediumLock = 0.5 + 0.5 * Math.sin(warp * 58.0 + v * 9.0);
          const fineHair = 0.5 + 0.5 * Math.cos(warp * 112.0 - v * 14.0);

          const lockDepth =
            majorLock * 0.46 + mediumLock * 0.34 + fineHair * 0.2;
          const overallCylinder = Math.sqrt(
            Math.max(0.18, 1 - Math.pow(au / Math.max(0.25, beardHalfW), 2))
          );
          const chintuftBoost =
            gaussian(u, v - (0.43 + open * 0.09), 0.24, 0.14) * 0.14;
          const underLipAO =
            1 -
            gaussian(u, v - (0.31 + open * 0.1), 0.2, 0.055) * 0.36;

          mat = MATERIAL_CONFIG.SANTA_BEARD;
          lum = clamp(
            (0.42 + lockDepth * 0.48 + chinTuftSafe(chintuftBoost)) *
              (0.66 + 0.34 * overallCylinder) *
              underLipAO,
            0.22,
            1.0
          );

          const slopeX =
            flowAngle + Math.cos(v * 8.5 + au * 4.0) * 0.28;
          if (lockDepth > 0.72 || lockDepth < 0.28) {
            chCode = pickFromRamp(FUR_DENSE_RAMP, lum);
          } else {
            chCode = pickDirectionalHairChar(slopeX, lum);
          }
        }

        if (v >= 0.17 && v <= 0.47 && au <= 0.25) {
          const mouthHalfW = 0.185 + open * 0.022;
          const mx = u / mouthHalfW;
          const amx = Math.abs(mx);
          if (amx <= 1.12) {
            const smileLift = -(mx * mx) * 0.026;
            const upperLipY = 0.228 + smileLift - open * 0.012;
            const lowerLipInnerY = 0.25 + smileLift + open * 0.108;
            const lowerLipOuterY = lowerLipInnerY + 0.044 * (1 - amx * 0.48);

            if (amx <= 1.0 && v >= upperLipY && v <= lowerLipInnerY) {
              if (open < 0.08) {
                mat = MATERIAL_CONFIG.SANTA_MOUTH;
                lum = 0.34;
                chCode = 95;
              } else {
                const cy =
                  (v - upperLipY) / Math.max(0.014, lowerLipInnerY - upperLipY);
                const teethBand = 0.24;
                if (cy < teethBand && amx < 0.78 && open > 0.18) {
                  const toothSep = Math.abs(Math.sin(u * 95.0)) < 0.18;
                  mat = MATERIAL_CONFIG.SANTA_BEARD;
                  lum = toothSep ? 0.68 : 0.96;
                  chCode = toothSep ? 124 : 35;
                } else {
                  const tongueDist = Math.hypot(mx / 0.58, (cy - 0.88) / 0.34);
                  if (tongueDist < 1.0 && open > 0.26) {
                    mat = MATERIAL_CONFIG.SANTA_CHEEK;
                    lum = 0.48 + (1 - tongueDist) * 0.26;
                    chCode = pickFromRamp(SKIN_DENSE_RAMP, lum);
                  } else {
                    mat = MATERIAL_CONFIG.SANTA_MOUTH;
                    lum = 0.08 + (1 - cy) * 0.1;
                    chCode = pickFromRamp(CAVITY_RAMP, lum * 0.35);
                  }
                }
              }
            } else if (
              amx <= 0.96 &&
              v > lowerLipInnerY &&
              v <= lowerLipOuterY
            ) {
              const lipT =
                (v - lowerLipInnerY) /
                Math.max(0.01, lowerLipOuterY - lowerLipInnerY);
              const lipRound = Math.sin(lipT * Math.PI);
              mat = MATERIAL_CONFIG.SANTA_CHEEK;
              lum = 0.52 + lipRound * 0.4 * (1 - amx * 0.35);
              chCode = lipRound > 0.78 && amx < 0.35 ? 61 : pickFromRamp(SKIN_DENSE_RAMP, lum);
            }
          }
        }

        const stacheSpan = 0.66;
        if (au <= stacheSpan && v >= 0.065 && v <= 0.35) {
          const sx = au / stacheSpan;
          const sweepY =
            0.145 -
            Math.sin(sx * Math.PI * 0.9) * 0.024 +
            Math.pow(sx, 1.75) * 0.125 -
            Math.pow(Math.max(0, sx - 0.72) / 0.28, 2) * 0.055;
          const halfThick =
            (0.096 - sx * 0.042) *
            (0.45 + 0.55 * smoothstep(0.0, 0.09, au));
          const dy = v - sweepY;

          if (Math.abs(dy) <= halfThick && au > 0.006) {
            const nt = dy / Math.max(0.01, halfThick);
            const cyl = Math.sqrt(Math.max(0.1, 1 - nt * nt));
            const strandPhase =
              (au * 34.0 - dy * 26.0) + Math.sin(sx * 9.0) * 1.2;
            const hairs =
              0.5 +
              0.34 * Math.cos(strandPhase) +
              0.16 * Math.sin(strandPhase * 2.3);
            const centerPart = smoothstep(0.006, 0.065, au);

            mat = MATERIAL_CONFIG.SANTA_BEARD;
            lum = clamp(
              (0.46 + cyl * 0.38 + hairs * 0.2) * (0.62 + 0.38 * centerPart),
              0.28,
              1.0
            );
            const dir = u > 0 ? 0.55 : -0.55;
            chCode =
              cyl > 0.75
                ? pickFromRamp(FUR_DENSE_RAMP, lum)
                : pickDirectionalHairChar(dir, lum);
          }
        }

        for (let side = -1; side <= 1; side += 2) {
          const ex = u - side * eyeSpacingX;
          const ey = v - eyeCenterY;
          const innerX = ex * -side;

          const browCurveY =
            -0.345 -
            browLift +
            Math.pow((ex + side * 0.03) / 0.2, 2) * 0.065 +
            innerX * 0.045;
          const browHalfH =
            0.052 *
            (1.08 - smoothstep(-0.14, 0.19, ex * side) * 0.45);
          if (Math.abs(ex) <= 0.215 && Math.abs(v - browCurveY) <= browHalfH) {
            const bnt = (v - browCurveY) / Math.max(0.01, browHalfH);
            const bcyl = Math.sqrt(Math.max(0.12, 1 - bnt * bnt));
            const bhair =
              0.5 +
              0.5 *
                Math.sin(ex * 68.0 - side * (v - browCurveY) * 48.0);
            mat = MATERIAL_CONFIG.SANTA_BEARD;
            lum = clamp(0.52 + bcyl * 0.34 + bhair * 0.18, 0.35, 1.0);
            chCode =
              bcyl > 0.68
                ? pickFromRamp(FUR_DENSE_RAMP, lum)
                : pickDirectionalHairChar(side * 0.5, lum);
          }

          const eyeHalfW = 0.134;
          if (Math.abs(ex) <= eyeHalfW * 1.14 && Math.abs(ey) <= 0.115) {
            const nx = ex / eyeHalfW;
            const upperArchOpen = -0.068 * Math.cos(nx * Math.PI * 0.5) - innerX * 0.025;
            const lowerArchOpen = 0.054 * Math.cos(nx * Math.PI * 0.5) + innerX * 0.02;
            const closedLineY = 0.016 - (1 - nx * nx) * 0.012;

            const upperLidY = mix(upperArchOpen, closedLineY, blink);
            const lowerLidY = mix(lowerArchOpen, closedLineY + 0.004, blink * 0.45);

            const creaseY = upperArchOpen - 0.026 * (1 - blink * 0.45);
            if (Math.abs(nx) < 1.02 && Math.abs(ey - creaseY) < 0.009) {
              mat = MATERIAL_CONFIG.SANTA_MOUTH;
              lum = 0.38;
              chCode = 126;
            }

            if (Math.abs(nx) <= 1.0) {
              if (blink > 0.88) {
                if (ey >= upperArchOpen && ey <= closedLineY + 0.008) {
                  const lidShade =
                    0.56 + 0.32 * Math.sqrt(Math.max(0, 1 - nx * nx));
                  mat = MATERIAL_CONFIG.SANTA_SKIN;
                  lum = lidShade;
                  chCode = pickFromRamp(SKIN_DENSE_RAMP, lum);
                }
                if (Math.abs(ey - closedLineY) < 0.013) {
                  mat = MATERIAL_CONFIG.SANTA_MOUTH;
                  lum = 0.16;
                  chCode = 95;
                }
              } else if (ey >= upperLidY && ey <= lowerLidY) {
                const lashBorder =
                  ey - upperLidY < 0.013 || lowerLidY - ey < 0.008;
                if (lashBorder && ey - upperLidY < 0.013) {
                  mat = MATERIAL_CONFIG.SANTA_MOUTH;
                  lum = 0.14;
                  chCode = 61;
                } else {
                  const pupilCx = gazeX * 0.052;
                  const pupilCy = gazeY * 0.022 * (1 - blink * 0.6);
                  const irisRx = 0.062;
                  const irisRy = 0.058;
                  const idx = (ex - pupilCx) / irisRx;
                  const idy = (ey - pupilCy) / irisRy;
                  const irisR = Math.hypot(idx, idy);

                  const glintR = Math.hypot(
                    (ex - (pupilCx - 0.019)) / 0.013,
                    (ey - (pupilCy - 0.016)) / 0.012
                  );

                  if (glintR <= 1.0) {
                    mat = MATERIAL_CONFIG.SANTA_EYE;
                    lum = 1.0;
                    chCode = 64;
                  } else if (irisR <= 0.5) {
                    mat = MATERIAL_CONFIG.SANTA_EYE;
                    lum = 0.03;
                    chCode = 46;
                  } else if (irisR <= 1.0) {
                    const limbal = irisR > 0.84;
                    const angle = Math.atan2(idy, idx);
                    const fibers = 0.5 + 0.5 * Math.sin(angle * 16.0);
                    const lowerCaustic = clamp((idy + 0.4) * 0.5, 0, 0.35);
                    mat = MATERIAL_CONFIG.SANTA_EYE;
                    if (limbal) {
                      lum = 0.24;
                      chCode = 79;
                    } else {
                      lum = clamp(0.46 + fibers * 0.16 + lowerCaustic, 0.36, 0.82);
                      chCode = fibers > 0.55 ? 35 : 42;
                    }
                  } else {
                    const eyeballSphere = Math.sqrt(
                      Math.max(0.2, 1 - nx * nx * 0.72)
                    );
                    const upperLidAO = smoothstep(
                      upperLidY,
                      upperLidY + 0.026,
                      ey
                    );
                    const tearCorner = Math.abs(nx) > 0.86;
                    if (tearCorner && innerX > 0) {
                      mat = MATERIAL_CONFIG.SANTA_CHEEK;
                      lum = 0.65;
                      chCode = 111;
                    } else {
                      mat = MATERIAL_CONFIG.SANTA_EYE;
                      lum = clamp(
                        (0.76 + eyeballSphere * 0.24) *
                          (0.72 + 0.28 * upperLidAO),
                        0.72,
                        1.0
                      );
                      chCode = lum > 0.9 ? 64 : 35;
                    }
                  }
                }
              }
            }
          }
        }

        if (mat < 0) {
          continue;
        }

        const finalLum = clamp(lum * emergeCurve, 0.04, 1.0);
        const cellIdx = rowOffset + col;
        if (zSanta >= renderer.zBuffer[cellIdx]) {
          renderer.charBuffer[cellIdx] = chCode;
          renderer.colorBuffer[cellIdx] = getMaterialColorIndex(mat, finalLum);
          renderer.zBuffer[cellIdx] = zSanta;
          renderer.hitBuffer[cellIdx] = 0;
        }
      }
    }
  }
}

function chinTuftSafe(val) {
  return val > 0 ? val : 0;
}