import {
  FINALE_CONFIG,
  MATERIAL_CONFIG,
  TREE_CONFIG,
  getMaterialColorIndex
} from "./config.js";

const RAMP_STRING =
  " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const RAMP_CODES = Uint16Array.from(RAMP_STRING, (ch) => ch.charCodeAt(0));
const RAMP_MAX = RAMP_CODES.length - 1;

const FUR_CHARS = Uint16Array.from(
  " .,:;~*^/\\|()sxwm#%@$",
  (ch) => ch.charCodeAt(0)
);
const BEARD_CHARS = Uint16Array.from(
  " .,:;'|\\()/{}[]~sxznuvMW&%B@#",
  (ch) => ch.charCodeAt(0)
);
const SKIN_CHARS = Uint16Array.from(
  " .',:;!i><~+_-?oO0Q#%@",
  (ch) => ch.charCodeAt(0)
);
const HAT_CHARS = Uint16Array.from(
  " .,:;~=+*#%WM&8B@$",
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

function hashCell(col, row, salt) {
  let n = (col * 374761393 + row * 668265263 + salt * 1442695041) | 0;
  n = ((n ^ (n >>> 13)) * 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function pickChar(table, lum) {
  const max = table.length - 1;
  const idx = clamp(Math.round(lum * max), 0, max);
  return table[idx];
}

export class SantaHead3D {
  constructor() {
    this.elapsed = 0;
    this.finaleProgress = 0;
    this.reducedMotion = false;

    this.targetPointerX = 0;
    this.targetPointerY = 0;
    this.hasPointer = false;

    this.pupilX = 0;
    this.pupilY = 0;

    this.targetMouthOpen = 0;
    this.mouthOpen = 0;

    this.blinkTimer = 2.1;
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
    const closeDur = 0.085;
    const holdDur = 0.055;
    const openDur = 0.115;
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
          this.blinkTimer = 0.14;
        } else {
          const base = this.reducedMotion ? 4.8 : 2.5;
          const jitter = Math.abs(Math.sin(this.elapsed * 3.71)) * 2.4;
          this.blinkTimer = base + jitter;
          if (!this.reducedMotion && Math.sin(this.elapsed * 11.3) > 0.72) {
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
      const idleScale = this.reducedMotion ? 0.16 : 0.45;
      goalX = Math.sin(this.elapsed * FINALE_CONFIG.IDLE_GAZE_SPEED) * idleScale;
      goalY =
        Math.cos(this.elapsed * FINALE_CONFIG.IDLE_GAZE_SPEED * 0.73) *
        idleScale *
        0.55;
    }

    const pupilRate = this.reducedMotion ? 6.0 : 12.0;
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
    const aspect = cw / ch;

    const zoomBase = Math.min(gridPxW * 0.48, gridPxH * 0.62);
    const scalePx = zoomBase * (0.9 + emerge * 0.12);
    const centerPxX = gridPxW * 0.5;
    const centerPxY = gridPxH * 0.46;

    const zSanta = FINALE_CONFIG.Z_SANTA_BASE + 8;
    const open = this.mouthOpen;
    const blink = this.blinkAmount;
    const gazeX = this.pupilX;
    const gazeY = this.pupilY;
    const breath = this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.45) * 0.006;

    const eyeCenterY = -0.22;
    const eyeSpacingX = 0.29;
    const browLift = open * 0.032 - blink * 0.014;
    const noseTipY = 0.035;
    const mouthCenterY = 0.28 + open * 0.03;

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

    for (let row = 0; row < rows; row += 1) {
      const yPx = (row + 0.5) * ch;
      const v = (yPx - centerPxY) * invScalePx - breath;
      const rowOffset = row * cols;

      const edgeFadeV = smoothstep(1.28, 0.72, Math.abs(v));

      for (let col = 0; col < cols; col += 1) {
        const xPx = (col + 0.5) * cw;
        const u = (xPx - centerPxX) * invScalePx;
        const au = Math.abs(u);

        const edgeFadeU = smoothstep(1.42, 0.92, au);
        const vignette = clamp(edgeFadeU * edgeFadeV, 0, 1);

        let mat = -1;
        let lum = 0;
        let chCode = 32;
        let overrideChar = 0;

        const hatCurveV = -0.49 - au * au * 0.065;
        const furTopV = hatCurveV - 0.175 - Math.sin(u * 13.0) * 0.022 - Math.cos(u * 23.0) * 0.011;
        const furBotV = hatCurveV + 0.048 + Math.sin(u * 15.0 + 0.7) * 0.019 + Math.cos(u * 27.0) * 0.01;

        if (v < furTopV && au < 1.18 + Math.max(0, -v - 0.5) * 0.25) {
          const drape =
            0.5 +
            0.5 * Math.sin(u * 9.5 + v * 6.0 + Math.sin(u * 4.0) * 1.1);
          const archHighlight = 1 - clamp(Math.hypot(u - 0.12, v + 0.85) * 0.65, 0, 0.78);
          const rimShadow = smoothstep(1.18, 0.62, au);
          mat = MATERIAL_CONFIG.SANTA_HAT;
          lum = (0.26 + archHighlight * 0.44 + drape * 0.22) * rimShadow;
          chCode = pickChar(HAT_CHARS, lum);
        }

        if (v >= furTopV && v <= furBotV && au < 1.06) {
          const midV = (furTopV + furBotV) * 0.5;
          const halfH = Math.max(0.01, (furBotV - furTopV) * 0.5);
          const puff = 1 - Math.abs((v - midV) / halfH);
          const curl =
            0.5 +
            0.5 *
              Math.sin(
                u * 34.0 + Math.sin(v * 26.0) * 1.6
              );
          const tuft = hashCell(col, row, 17);
          const sideFade = smoothstep(1.06, 0.72, au);
          mat = MATERIAL_CONFIG.SANTA_BEARD;
          lum =
            (0.46 + puff * 0.34 + curl * 0.16 + tuft * 0.09) *
            (0.72 + sideFade * 0.28);
          chCode = pickChar(FUR_CHARS, lum);
        }

        const faceW = 0.76 - Math.max(0, v - 0.05) * 0.24;
        const faceDist = Math.hypot(u / Math.max(0.25, faceW), (v + 0.04) / 0.56);
        const insideFace = v > furBotV - 0.02 && v < 0.48 && faceDist < 1.0;

        if (insideFace) {
          const sphereZ = Math.sqrt(Math.max(0, 1 - faceDist * faceDist));
          const brimAO = smoothstep(furBotV - 0.01, furBotV + 0.13, v);
          const templeLight = 0.65 + 0.35 * (1 - au);
          const grain = (hashCell(col, row, 41) - 0.5) * 0.06;

          const cheekDistL = Math.hypot((u + 0.39) / 0.23, (v - 0.04) / 0.16);
          const cheekDistR = Math.hypot((u - 0.39) / 0.23, (v - 0.04) / 0.16);
          const cheekGlow =
            Math.max(
              0,
              1 - Math.min(cheekDistL, cheekDistR)
            );

          if (cheekGlow > 0.22) {
            mat = MATERIAL_CONFIG.SANTA_CHEEK;
            lum =
              (0.42 + sphereZ * 0.36 + cheekGlow * 0.18 + grain) *
              (0.45 + 0.55 * brimAO);
          } else {
            mat = MATERIAL_CONFIG.SANTA_SKIN;
            lum =
              (0.32 + sphereZ * 0.48 + grain) *
              templeLight *
              (0.42 + 0.58 * brimAO);
          }

          if (au > 0.58 && v < 0.16 && v > -0.18) {
            lum *= 0.84;
          }

          chCode = pickChar(SKIN_CHARS, lum);
        }

        const beardTop =
          0.02 +
          smoothstep(0.55, 0.26, au) * 0.16 +
          smoothstep(0.95, 0.52, au) * -0.18;
        const beardWidth =
          0.95 +
          Math.sin(Math.max(0, v - 0.1) * 2.8) * 0.08 -
          Math.max(0, v - 0.58) * 0.42;
        const beardEnd = 1.24 - au * au * 0.34;
        const inBeard =
          v >= beardTop &&
          v <= beardEnd &&
          au <= beardWidth &&
          !(v < 0.32 && au < 0.22);

        if (inBeard) {
          const wave1 = Math.sin(u * 24.0 + Math.sin(v * 7.5) * 1.45);
          const wave2 = Math.sin(u * 58.0 + v * 6.0);
          const strand = 0.5 + 0.32 * wave1 + 0.18 * wave2;
          const underMouthAO = smoothstep(
            0.22 + open * 0.08,
            0.44 + open * 0.08,
            v
          );
          const jawShade = smoothstep(beardWidth, beardWidth * 0.42, au);
          const centerVolume = 0.68 + 0.32 * (1 - au / Math.max(0.2, beardWidth));
          const microNoise = (hashCell(col, row, 97) - 0.5) * 0.09;

          const lipCheck = au < 0.27 && v < 0.46;
          mat = MATERIAL_CONFIG.SANTA_BEARD;
          lum =
            (0.28 + strand * 0.56 + microNoise) *
            centerVolume *
            (0.45 + 0.55 * jawShade) *
            (lipCheck ? 0.52 + 0.48 * underMouthAO : 1.0);
          if (v > 0.72) {
            lum *= smoothstep(1.22, 0.7, v);
          }
          chCode = pickChar(BEARD_CHARS, lum);
        }

        if (v >= 0.16 && v <= 0.46 && au <= 0.24) {
          const mouthHalfW = 0.175 + open * 0.025;
          const mx = u / mouthHalfW;
          if (Math.abs(mx) <= 1.15) {
            const smileArc = -(mx * mx) * 0.032;
            const upperLipY = 0.235 + smileArc - open * 0.015;
            const lowerLipY = 0.265 + smileArc + open * 0.105;

            if (v >= upperLipY && v <= lowerLipY && Math.abs(mx) <= 1.0) {
              const insideNormY =
                (v - upperLipY) / Math.max(0.015, lowerLipY - upperLipY);
              if (open < 0.12) {
                mat = MATERIAL_CONFIG.SANTA_CHEEK;
                lum = 0.42 + (1 - Math.abs(mx)) * 0.2;
                overrideChar = 95;
              } else if (insideNormY < 0.22 && open > 0.28 && Math.abs(mx) < 0.76) {
                mat = MATERIAL_CONFIG.SANTA_BEARD;
                lum = 0.92;
                overrideChar = 61;
              } else if (insideNormY > 0.76 && open > 0.22 && Math.abs(mx) < 0.65) {
                mat = MATERIAL_CONFIG.SANTA_CHEEK;
                lum = 0.66 - Math.abs(mx) * 0.15;
                overrideChar = 111;
              } else {
                mat = MATERIAL_CONFIG.SANTA_MOUTH;
                lum = 0.16 + (1 - Math.abs(mx)) * 0.28;
                overrideChar = insideNormY > 0.52 ? 35 : 64;
              }
            } else if (
              v > lowerLipY &&
              v <= lowerLipY + 0.055 &&
              Math.abs(mx) <= 0.92
            ) {
              mat = MATERIAL_CONFIG.SANTA_CHEEK;
              lum = 0.62 * (1 - Math.abs(mx) * 0.4);
              chCode = pickChar(SKIN_CHARS, lum);
            }
          }
        }

        const stacheSpan = 0.62;
        if (au <= stacheSpan && v >= 0.05 && v <= 0.34) {
          const sx = au / stacheSpan;
          const stacheArch =
            0.135 - Math.sin(sx * Math.PI) * 0.025 + Math.pow(sx, 1.85) * 0.115;
          const stacheHalfH =
            (0.095 - sx * 0.036) * (0.88 + 0.12 * Math.sin(sx * Math.PI));
          const distY = Math.abs(v - stacheArch);
          if (distY <= stacheHalfH && au > 0.015) {
            const ridge = 1 - distY / Math.max(0.01, stacheHalfH);
            const hairSweep =
              0.5 +
              0.5 * Math.sin((au * 26.0 - Math.abs(v - stacheArch) * 28.0) * 1.4);
            const philtrumDip = smoothstep(0.015, 0.085, au);
            mat = MATERIAL_CONFIG.SANTA_BEARD;
            lum =
              (0.46 + ridge * 0.36 + hairSweep * 0.18) *
              (0.68 + 0.32 * philtrumDip);
            chCode = pickChar(BEARD_CHARS, lum);
          }
        }

        const noseW = 0.15 + Math.max(0, v + 0.05) * 0.08;
        const noseDist = Math.hypot(u / noseW, (v - noseTipY) / 0.115);
        const onNoseTip = noseDist < 1.0 && v > -0.11 && v < 0.155;
        const onNoseBridge =
          v >= -0.27 && v <= -0.02 && au < 0.08 + (v + 0.27) * 0.18;

        if (onNoseBridge && !onNoseTip) {
          const bridgeT = 1 - au / Math.max(0.04, 0.08 + (v + 0.27) * 0.18);
          mat = MATERIAL_CONFIG.SANTA_SKIN;
          lum = 0.56 + bridgeT * 0.3;
          chCode = pickChar(SKIN_CHARS, lum);
        }

        if (onNoseTip) {
          const nz = Math.sqrt(Math.max(0, 1 - noseDist * noseDist));
          const specDist = Math.hypot((u + 0.032) / 0.048, (v - (noseTipY - 0.032)) / 0.038);
          const spec = specDist < 1 ? (1 - specDist) * 0.42 : 0;
          const nostrilL = Math.hypot((u + 0.082) / 0.038, (v - (noseTipY + 0.055)) / 0.026);
          const nostrilR = Math.hypot((u - 0.082) / 0.038, (v - (noseTipY + 0.055)) / 0.026);

          if (nostrilL < 1.0 || nostrilR < 1.0) {
            mat = MATERIAL_CONFIG.SANTA_MOUTH;
            lum = 0.2;
            overrideChar = 111;
          } else {
            mat = MATERIAL_CONFIG.SANTA_CHEEK;
            lum = clamp(0.36 + nz * 0.54 + spec, 0.1, 1.0);
            chCode = spec > 0.2 ? 42 : pickChar(SKIN_CHARS, lum);
          }
        }

        for (let side = -1; side <= 1; side += 2) {
          const ex = u - side * eyeSpacingX;
          const ey = v - eyeCenterY;

          const browArcY =
            -0.375 -
            browLift +
            Math.pow(ex / 0.19, 2) * 0.068 -
            side * ex * 0.07;
          const browHalfH = 0.048 * (1 - clamp(Math.abs(ex) / 0.22, 0, 0.55));
          if (Math.abs(ex) <= 0.195 && Math.abs(v - browArcY) <= browHalfH) {
            const bRidge = 1 - Math.abs(v - browArcY) / Math.max(0.01, browHalfH);
            const bHair =
              0.5 + 0.5 * Math.sin(ex * 56.0 + side * (v - browArcY) * 44.0);
            mat = MATERIAL_CONFIG.SANTA_BEARD;
            lum = 0.55 + bRidge * 0.3 + bHair * 0.18;
            chCode = pickChar(FUR_CHARS, lum);
          }

          const eyeHalfW = 0.132;
          const openHalfH = Math.max(0.008, 0.072 * (1 - blink));
          const almond = Math.hypot(ex / eyeHalfW, ey / openHalfH);
          const socketDist = Math.hypot(ex / 0.158, ey / 0.095);

          if (blink > 0.86) {
            const lidCurveY = 0.022 + (ex / eyeHalfW) * (ex / eyeHalfW) * -0.024;
            if (Math.abs(ex) <= eyeHalfW * 0.96 && Math.abs(ey - lidCurveY) < 0.019) {
              mat = MATERIAL_CONFIG.SANTA_MOUTH;
              lum = 0.25;
              overrideChar = 95;
            }
          } else if (almond <= 1.0) {
            const pupilCenterX = gazeX * 0.052;
            const pupilCenterY = gazeY * 0.024 * (1 - blink * 0.7);
            const pDist = Math.hypot(
              (ex - pupilCenterX) / 0.056,
              (ey - pupilCenterY) / (0.052 / Math.max(0.75, aspect * 1.1))
            );
            const pCore = Math.hypot(
              (ex - pupilCenterX) / 0.029,
              (ey - pupilCenterY) / 0.029
            );
            const glintDist = Math.hypot(
              (ex - (pupilCenterX - 0.018)) / 0.014,
              (ey - (pupilCenterY - 0.016)) / 0.014
            );

            if (glintDist < 1.0) {
              mat = MATERIAL_CONFIG.SANTA_EYE;
              lum = 1.0;
              overrideChar = 42;
            } else if (pCore < 1.0) {
              mat = MATERIAL_CONFIG.SANTA_EYE;
              lum = 0.12;
              overrideChar = 64;
            } else if (pDist < 1.0) {
              mat = MATERIAL_CONFIG.SANTA_EYE;
              lum = 0.42 + (1 - pDist) * 0.26;
              overrideChar = 79;
            } else {
              mat = MATERIAL_CONFIG.SANTA_EYE;
              lum = 0.88 - almond * 0.16;
              overrideChar = ey < -openHalfH * 0.55 ? 61 : 46;
            }
          } else if (socketDist <= 1.0 && ey < -0.01) {
            mat = MATERIAL_CONFIG.SANTA_MOUTH;
            lum = 0.28;
            overrideChar = 45;
          }
        }

        if (mat < 0) {
          continue;
        }

        const finalLum = clamp(lum * emerge * (0.28 + 0.72 * vignette), 0, 1);
        if (finalLum < 0.04) {
          continue;
        }

        if (overrideChar > 0) {
          chCode = overrideChar;
        } else if (chCode === 32) {
          const ri = clamp((finalLum * RAMP_MAX) | 0, 1, RAMP_MAX);
          chCode = RAMP_CODES[ri];
        }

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