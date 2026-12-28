import { COLOR_INDEX, GRID_CONFIG, INTRO_CONFIG, UI_COPY_UK } from "./config.js";

const COMPACT_DIGIT_SET = Object.freeze({
  width: 9,
  height: 7,
  gap: 2,
  glyphs: Object.freeze({
    "2": Object.freeze([
      " /=====\\ ",
      "|##   ##|",
      "     /##/",
      "   /##/  ",
      " /##/    ",
      "|##/____|",
      "\\#######/"
    ]),
    "0": Object.freeze([
      " /=====\\ ",
      "|##   ##|",
      "|##  /##|",
      "|## / ##|",
      "|##/  ##|",
      "|##   ##|",
      " \\=====/ "
    ]),
    "6": Object.freeze([
      " /=====\\ ",
      "|##      ",
      "|##____  ",
      "|######\\ ",
      "|##   ##|",
      "|##   ##|",
      " \\=====/ "
    ]),
    "7": Object.freeze([
      "+=======+",
      "|######/ ",
      "    /##/ ",
      "   /##/  ",
      "  /##/   ",
      "  |##|   ",
      "  +==+   "
    ])
  })
});

const LARGE_DIGIT_SET = Object.freeze({
  width: 13,
  height: 11,
  gap: 3,
  glyphs: Object.freeze({
    "2": Object.freeze([
      "  /=======\\  ",
      " /#########\\ ",
      "|###     ###|",
      "         ###|",
      "       /###/ ",
      "     /###/   ",
      "   /###/     ",
      " /###/       ",
      "|###/_______ ",
      "|###########|",
      "+===========+"
    ]),
    "0": Object.freeze([
      "  /=======\\  ",
      " /#########\\ ",
      "|###     ###|",
      "|###    /###|",
      "|###   / ###|",
      "|###  /  ###|",
      "|### /   ###|",
      "|###/    ###|",
      "|###     ###|",
      " \\#########/ ",
      "  \\=======/  "
    ]),
    "6": Object.freeze([
      "  /=======\\  ",
      " /#########\\ ",
      "|###         ",
      "|###         ",
      "|###______   ",
      "|#########\\  ",
      "|###     ###\\",
      "|###     ###|",
      "|###     ###|",
      " \\#########/ ",
      "  \\=======/  "
    ]),
    "7": Object.freeze([
      "+===========+",
      "|###########|",
      "        /###/",
      "       /###/ ",
      "      /###/  ",
      "     /###/   ",
      "    /###/    ",
      "    |###|    ",
      "    |###|    ",
      "    |###|    ",
      "    +===+    "
    ])
  })
});

function expandDigitSet2x(baseSet) {
  const expandedGlyphs = {};
  for (const [digit, rows] of Object.entries(baseSet.glyphs)) {
    const outRows = [];
    for (let r = 0; r < rows.length; r += 1) {
      const src = rows[r];
      let wideRow = "";
      for (let c = 0; c < src.length; c += 1) {
        const ch = src[c];
        wideRow += ch + ch;
      }
      outRows.push(wideRow);
      outRows.push(wideRow);
    }
    expandedGlyphs[digit] = Object.freeze(outRows);
  }
  return Object.freeze({
    width: baseSet.width * 2,
    height: baseSet.height * 2,
    gap: baseSet.gap * 2,
    glyphs: Object.freeze(expandedGlyphs)
  });
}

const XL_DIGIT_SET = expandDigitSet2x(LARGE_DIGIT_SET);

const WAVE_DENSITY_CODES = new Uint16Array([46, 58, 126, 43, 42, 35, 64]);
const REDUCED_WAVE_CODES = new Uint16Array([46, 58, 126, 43, 42]);
const CHARGE_SPARK_CODES = new Uint16Array([35, 64, 42, 37, 43]);
const REVEAL_SPARK_CODES = new Uint16Array([46, 58, 43, 42]);
const HORIZONTAL_BORDER_CODES = new Uint16Array([46, 58, 45, 126, 61, 43, 42]);
const VERTICAL_BORDER_CODES = new Uint16Array([46, 58, 124, 43, 42]);

const CODE_HASH = 35;
const CODE_PLUS = 43;
const CODE_STAR = 42;

const DIVIDER_RULE_WIDE = ". ~ * ~ + ========================================= + ~ * ~ .";
const DIVIDER_RULE_MEDIUM = "* ~ + =========================== + ~ *";
const DIVIDER_RULE_COMPACT = "* ~ + =============== + ~ *";
const COMPACT_YEAR_CREST = "* ~ +=== [ 2027 ] ===+ ~ *";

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

    this.blastOriginCol = 0;
    this.blastOriginRow = 0;
    this.hasLockedBlastOrigin = false;

    this.lastAuraOpacity = -1;
    this.auraRunningClass = false;
    this.auraBlastTriggered = false;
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
    this.hasLockedBlastOrigin = false;
    this.auraBlastTriggered = false;
    this.applyAuraState(0, false, false);
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setScrollProgress(progress) {
    this.scrollProgress = clamp(Number(progress) || 0, 0, 1);
  }

  selectDigitSet(cols, rows) {
    if (
      cols >= INTRO_CONFIG.DOUBLE_SCALE_DIGIT_MIN_COLS &&
      rows >= INTRO_CONFIG.DOUBLE_SCALE_DIGIT_MIN_ROWS
    ) {
      return XL_DIGIT_SET;
    }
    if (
      cols >= INTRO_CONFIG.LARGE_DIGIT_MIN_COLS &&
      rows >= INTRO_CONFIG.LARGE_DIGIT_MIN_ROWS
    ) {
      return LARGE_DIGIT_SET;
    }
    return COMPACT_DIGIT_SET;
  }

  computeBannerLayout(cols, rows, digitSet, liftProgress) {
    const totalWidth = digitSet.width * 4 + digitSet.gap * 3;
    const startCol = Math.floor((cols - totalWidth) * 0.5);
    const centeredTopRow = Math.max(2, Math.floor((rows - digitSet.height) * 0.42));

    const minElevatedTop = rows >= 40 ? 4 : 2;
    const preferredElevatedTop = Math.max(minElevatedTop, Math.floor(rows * 0.11));
    const topRow = Math.round(lerp(centeredTopRow, preferredElevatedTop, liftProgress));
    const fourthDigitCol = startCol + (digitSet.width + digitSet.gap) * 3;
    const fourthCenterCol = fourthDigitCol + digitSet.width * 0.5;
    const fourthCenterRow = topRow + digitSet.height * 0.5;

    return {
      totalWidth,
      startCol,
      topRow,
      fourthDigitCol,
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

    if (!this.isUnlocked && this.elapsed >= INTRO_CONFIG.BLAST_END) {
      this.isUnlocked = true;
      if (this.onScrollUnlock !== null) {
        this.onScrollUnlock();
      }
    }

    this.syncPerimeterAura();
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
      const shimmer = 0.94 + Math.sin(this.ambientTime * 7.5) * 0.06;
      targetOpacity = attack * settle * shimmer * 0.92;
      triggerBlastPulse = true;
    } else if (t >= INTRO_CONFIG.BLAST_END) {
      const breath = 0.16 + (Math.sin(this.ambientTime * 1.9) * 0.5 + 0.5) * 0.07;
      targetOpacity = breath;
    }

    if (this.reducedMotion) {
      targetOpacity *= 0.52;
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
    if (!this.isActive || !renderer) {
      return;
    }

    const visibility = this.computeVisibilityFactor();
    if (visibility <= 0.005) {
      return;
    }

    const cols = renderer.cols;
    const rows = renderer.rows;
    const t = this.elapsed;

    if (t < INTRO_CONFIG.PRELUDE_END) {
      return;
    }

    const digitSet = this.selectDigitSet(cols, rows);
    let liftProgress = 0;
    if (t >= INTRO_CONFIG.MORPH_END) {
      const blastElapsed = t - INTRO_CONFIG.MORPH_END;
      const blastDuration = INTRO_CONFIG.BLAST_END - INTRO_CONFIG.MORPH_END;
      liftProgress = smoothstep(0.1, 0.56, blastElapsed / blastDuration);
    }

    const layout = this.computeBannerLayout(cols, rows, digitSet, liftProgress);

    if (t >= INTRO_CONFIG.MORPH_END && !this.hasLockedBlastOrigin) {
      this.blastOriginCol = layout.fourthCenterCol;
      this.blastOriginRow = layout.fourthCenterRow;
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
      rows < 26 && t >= INTRO_CONFIG.MORPH_END + 0.55;

    if (useCompactEmblem) {
      this.renderCompactYearCrest(renderer, visibility);
    } else {
      this.renderYearDigits(renderer, digitSet, layout, t, visibility);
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
          digitSet,
          layout,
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

  renderYearDigits(renderer, digitSet, layout, t, visibility) {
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

    const digits = ["2", "0", "2", morphRatio >= INTRO_CONFIG.MORPH_SNAP_RATIO ? "7" : "6"];
    const stepStride = digitSet.width + digitSet.gap;
    const ditherTick = Math.floor(this.ambientTime * 20);

    if (revealRatio > 0.35 && t < INTRO_CONFIG.MORPH_END) {
      const ornamentRow = layout.topRow - 2;
      if (ornamentRow >= 1) {
        renderer.writeCenteredText(
          ornamentRow,
          ". ~ * ~ . ~ * ~ .",
          COLOR_INDEX.GOLD_MUTED,
          INTRO_CONFIG.Z_ORNAMENT
        );
      }
    }

    for (let d = 0; d < 4; d += 1) {
      const digitStartCol = layout.startCol + d * stepStride;
      const isFourth = d === 3;

      if (isFourth && isMorphing) {
        this.renderMorphingFourthDigit(
          renderer,
          digitSet,
          digitStartCol,
          layout.topRow,
          morphRatio,
          visibility
        );
        continue;
      }

      const lines = digitSet.glyphs[digits[d]];

      for (let r = 0; r < digitSet.height; r += 1) {
        const line = lines[r];
        const targetRow = layout.topRow + r;
        if (targetRow < 0 || targetRow >= renderer.rows) {
          continue;
        }

        for (let c = 0; c < digitSet.width; c += 1) {
          const code = line.charCodeAt(c);
          if (code === GRID_CONFIG.SPACE_CODE) {
            continue;
          }

          const targetCol = digitStartCol + c;
          if (targetCol < 0 || targetCol >= renderer.cols) {
            continue;
          }

          if (visibility < 0.99) {
            if (hashGridNoise(targetCol, targetRow, 17) > visibility) {
              continue;
            }
          }

          const normalizedX =
            (d * stepStride + c + r * 0.45) /
            (layout.totalWidth + digitSet.height * 0.45);
          const cellProgress = (revealRatio * 1.24 - normalizedX * 0.92) / 0.32;

          if (cellProgress <= 0) {
            continue;
          }

          if (cellProgress < 1 && !isPostMorph) {
            const sparkIdx = Math.min(
              REVEAL_SPARK_CODES.length - 1,
              Math.floor(cellProgress * REVEAL_SPARK_CODES.length)
            );
            const sparkColor =
              cellProgress > 0.6 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.ICE_SILVER;
            renderer.setCell(
              targetCol,
              targetRow,
              REVEAL_SPARK_CODES[sparkIdx],
              sparkColor,
              INTRO_CONFIG.Z_DIGITS
            );
            continue;
          }

          let colorIndex = COLOR_INDEX.FROST_PRIMARY;
          const isFillBlock = code === CODE_HASH;

          if (isFourth && isPostMorph) {
            const pulse = Math.sin(this.ambientTime * 4.2 + (r + c) * 0.35);
            if (isFillBlock) {
              colorIndex =
                pulse > 0.55 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.FROST_BRIGHT;
            } else {
              colorIndex =
                pulse < -0.35 ? COLOR_INDEX.CANDLE_AMBER : COLOR_INDEX.GOLD_BRIGHT;
            }
          } else if (isPostMorph) {
            colorIndex = isFillBlock
              ? COLOR_INDEX.FROST_PRIMARY
              : COLOR_INDEX.GOLD_MUTED;
          } else {
            colorIndex = isFillBlock
              ? COLOR_INDEX.FROST_PRIMARY
              : (ditherTick + c + r) % 7 === 0
                ? COLOR_INDEX.GOLD_MUTED
                : COLOR_INDEX.ICE_SILVER;
          }

          renderer.setCell(
            targetCol,
            targetRow,
            code,
            colorIndex,
            INTRO_CONFIG.Z_DIGITS
          );
        }
      }
    }
  }

  renderMorphingFourthDigit(renderer, digitSet, startCol, topRow, morphRatio, visibility) {
    const snapPoint = INTRO_CONFIG.MORPH_SNAP_RATIO;
    const isCharging = morphRatio < snapPoint;
    const tickSeed = Math.floor(this.elapsed * (this.reducedMotion ? 14 : 32));
    const centerCol = startCol + (digitSet.width - 1) * 0.5;

    if (isCharging) {
      const chargeT = morphRatio / snapPoint;
      const squeeze = 1 - smoothstep(0.18, 1, chargeT) * 0.46;
      const linesSix = digitSet.glyphs["6"];

      for (let r = 0; r < digitSet.height; r += 1) {
        const targetRow = topRow + r;
        if (targetRow < 0 || targetRow >= renderer.rows) {
          continue;
        }
        const line = linesSix[r];

        for (let c = 0; c < digitSet.width; c += 1) {
          const baseCode = line.charCodeAt(c);
          if (baseCode === GRID_CONFIG.SPACE_CODE) {
            continue;
          }

          const compressedCol = Math.round(
            centerCol + (startCol + c - centerCol) * squeeze
          );
          if (compressedCol < 0 || compressedCol >= renderer.cols) {
            continue;
          }
          if (visibility < 0.99 && hashGridNoise(compressedCol, targetRow, 31) > visibility) {
            continue;
          }

          const noise = hashGridNoise(c, r, tickSeed);
          let outCode = baseCode;
          let outColor = COLOR_INDEX.FROST_BRIGHT;

          if (noise < chargeT * 0.88) {
            const pick = Math.floor(noise * 97) % CHARGE_SPARK_CODES.length;
            outCode = CHARGE_SPARK_CODES[pick];
            if (noise < 0.28) {
              outColor = COLOR_INDEX.FROST_BRIGHT;
            } else if (noise < 0.62) {
              outColor = COLOR_INDEX.GOLD_BRIGHT;
            } else {
              outColor = COLOR_INDEX.CANDLE_AMBER;
            }
          } else {
            outColor = COLOR_INDEX.GOLD_BRIGHT;
          }

          renderer.setCell(
            compressedCol,
            targetRow,
            outCode,
            outColor,
            INTRO_CONFIG.Z_SPARKS
          );
        }
      }
    } else {
      const settleT = (morphRatio - snapPoint) / (1 - snapPoint);
      const expand = lerp(0.68, 1, easeOutCubic(settleT));
      const linesSeven = digitSet.glyphs["7"];

      for (let r = 0; r < digitSet.height; r += 1) {
        const targetRow = topRow + r;
        if (targetRow < 0 || targetRow >= renderer.rows) {
          continue;
        }
        const line = linesSeven[r];

        for (let c = 0; c < digitSet.width; c += 1) {
          const baseCode = line.charCodeAt(c);
          if (baseCode === GRID_CONFIG.SPACE_CODE) {
            continue;
          }

          const expandedCol = Math.round(
            centerCol + (startCol + c - centerCol) * expand
          );
          if (expandedCol < 0 || expandedCol >= renderer.cols) {
            continue;
          }
          if (visibility < 0.99 && hashGridNoise(expandedCol, targetRow, 37) > visibility) {
            continue;
          }

          const noise = hashGridNoise(c, r, tickSeed);
          const stillSparking = settleT < 0.45 && noise > settleT * 1.9;
          const outCode = stillSparking
            ? CHARGE_SPARK_CODES[Math.floor(noise * 53) % CHARGE_SPARK_CODES.length]
            : baseCode;
          const outColor =
            baseCode === CODE_HASH
              ? COLOR_INDEX.FROST_BRIGHT
              : settleT < 0.5
                ? COLOR_INDEX.CANDLE_AMBER
                : COLOR_INDEX.GOLD_BRIGHT;

          renderer.setCell(
            expandedCol,
            targetRow,
            outCode,
            outColor,
            INTRO_CONFIG.Z_SPARKS
          );
        }
      }
    }

    if (!this.reducedMotion) {
      const haloCount = isCharging ? 10 : 14;
      const haloRadius = isCharging
        ? lerp(1.5, digitSet.width * 0.62, morphRatio / snapPoint)
        : lerp(digitSet.width * 0.72, digitSet.width * 0.35, (morphRatio - snapPoint) / (1 - snapPoint));
      const midRow = topRow + (digitSet.height - 1) * 0.5;

      for (let i = 0; i < haloCount; i += 1) {
        const angle = (i / haloCount) * Math.PI * 2 + this.elapsed * 5.2;
        const jitter = 0.65 + hashGridNoise(i, tickSeed, 71) * 0.55;
        const sparkCol = Math.round(centerCol + Math.cos(angle) * haloRadius * jitter);
        const sparkRow = Math.round(midRow + Math.sin(angle) * haloRadius * 0.5 * jitter);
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
          INTRO_CONFIG.Z_SPARKS
        );
      }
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
      (this.reducedMotion ? 0.68 : 1);
    if (envelope <= 0.04) {
      return;
    }

    const glyphRamp = this.reducedMotion ? REDUCED_WAVE_CODES : WAVE_DENSITY_CODES;
    const rampMaxIdx = glyphRamp.length - 1;
    const outerLimit = primaryRadius + bandWidth;
    const phaseTime = this.elapsed * 6.4;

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
          colorIndex = COLOR_INDEX.FROST_BRIGHT;
        } else if (intensity > 0.64) {
          colorIndex = shimmer > 0.42 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.FROST_BRIGHT;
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
    digitSet,
    layout,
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
    const bannerBottomRow = useCompactEmblem ? 4 : layout.topRow + digitSet.height;
    const bottomReserved = rows - 4;
    const availableCenter = (bannerBottomRow + bottomReserved) * 0.5;

    const divider = this.selectDividerRule(cols);
    const headlineColor =
      revealProgress < 0.45 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.FROST_BRIGHT;

    if (singleLine) {
      const textLen = UI_COPY_UK.BLAST_GREETING_FULL.length;
      const maxFitScale = (cols * 0.8) / textLen;
      const baseScale = clamp(Math.min(maxFitScale, 4.6), 1.35, 4.6);
      const pulseScale =
        revealProgress < 1
          ? baseScale * lerp(0.94, 1.03, easeOutCubic(revealProgress))
          : baseScale;

      const centerRow = clamp(
        availableCenter - 0.5,
        bannerBottomRow + 3.6,
        rows - 7.5
      );
      const ruleOffset = clamp(baseScale * 1.05, 3.0, 4.6);
      const topRuleRow = Math.round(centerRow - ruleOffset);
      const sublineRow = centerRow + ruleOffset * 0.92;
      const bottomRuleRow = Math.round(
        this.personalLine ? sublineRow + 2.6 : centerRow + ruleOffset
      );

      if (revealProgress > 0.3 && visibility > 0.35 && topRuleRow > bannerBottomRow) {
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

      if (this.personalLine && revealProgress > 0.52 && sublineRow < rows - 4) {
        const subAlpha = smoothstep(0.52, 0.95, revealProgress) * visibility;
        const subScale = clamp((cols * 0.65) / Math.max(18, this.personalLine.length), 1.05, 1.85);
        renderer.queueCenteredBannerLine(
          this.personalLine,
          sublineRow,
          COLOR_INDEX.GOLD_BRIGHT,
          subScale,
          subAlpha
        );
      }

      if (revealProgress > 0.45 && visibility > 0.35 && bottomRuleRow < rows - 3) {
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
    const mobileScale = clamp(Math.min(maxMobileScale, 3.5), 1.35, 3.5);
    const lineGap = clamp(mobileScale * 1.18, 2.2, 4.2);

    const blockMidRow = clamp(
      availableCenter - 0.6,
      bannerBottomRow + 4.8,
      rows - 8.5
    );
    const line1Row = blockMidRow - lineGap * 0.5;
    const line2Row = blockMidRow + lineGap * 0.5;
    const topRuleRow = Math.round(line1Row - clamp(mobileScale * 0.95, 2.6, 3.8));
    const sublineRow = line2Row + clamp(mobileScale * 0.95, 2.6, 3.8);
    const bottomRuleRow = Math.round(
      this.personalLine ? sublineRow + 2.4 : line2Row + 3.0
    );

    if (revealProgress > 0.3 && visibility > 0.35 && topRuleRow > bannerBottomRow) {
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

    if (this.personalLine && revealProgress > 0.55 && sublineRow < rows - 3.5) {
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

    if (revealProgress > 0.45 && visibility > 0.35 && bottomRuleRow < rows - 3) {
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

    const row = renderer.rows - 2.4;
    const isWide = renderer.cols >= 52;
    const beat = this.reducedMotion
      ? 1
      : Math.sin(this.ambientTime * 3.1);

    const cueText = beat >= -0.2
      ? isWide
        ? UI_COPY_UK.SCROLL_CUE_WIDE
        : UI_COPY_UK.SCROLL_CUE_COMPACT
      : isWide
        ? UI_COPY_UK.SCROLL_CUE_SOFT_WIDE
        : UI_COPY_UK.SCROLL_CUE_SOFT_COMPACT;

    const cueColor =
      beat > 0.35 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.FROST_PRIMARY;
    const fontCss = Math.max(7.5, renderer.fontPxDevice / Math.max(1, renderer.dpr));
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
