import {
  ACTIVE_TREE_DETAIL_MODE,
  COLOR_INDEX,
  DOM_IDS,
  GRID_CONFIG,
  GRID_PRESETS,
  PALETTE,
  TREE_DETAIL_MODES
} from "./config.js";

function clamp(value, min, max) {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}

function createBannerSlot() {
  return {
    text: "",
    row: 0,
    colorIndex: COLOR_INDEX.FROST_BRIGHT,
    scale: 1,
    alpha: 1
  };
}

export class AsciiGridRenderer {
  constructor(canvas, container = null) {
    this.canvas = canvas;
    this.container = container || canvas.parentElement || document.documentElement;
    this.ctx = canvas.getContext("2d", { alpha: false });

    this.atlasCanvas = document.createElement("canvas");
    this.atlasCtx = this.atlasCanvas.getContext("2d");

    this.measureCanvas = document.createElement("canvas");
    this.measureCtx = this.measureCanvas.getContext("2d");

    this.glyphCount = GRID_CONFIG.ASCII_MAX_CODE - GRID_CONFIG.ASCII_MIN_CODE + 1;
    this.unitAdvanceRatio = this.measureUnitAdvanceRatio();
    this.detailMode =
      ACTIVE_TREE_DETAIL_MODE === TREE_DETAIL_MODES.STANDARD
        ? TREE_DETAIL_MODES.STANDARD
        : TREE_DETAIL_MODES.ULTRA;

    this.viewportWidth = 0;
    this.viewportHeight = 0;
    this.dpr = 1;
    this.canvasWidth = 0;
    this.canvasHeight = 0;

    this.fontPxDevice = 0;
    this.cellWidthDevice = 0;
    this.cellHeightDevice = 0;
    this.offsetXDevice = 0;
    this.offsetYDevice = 0;

    this.cellWidthCss = 0;
    this.cellHeightCss = 0;
    this.offsetXCss = 0;
    this.offsetYCss = 0;

    this.safeTopCss = 0;
    this.safeBottomCss = 0;
    this.safeHorizontalCss = 0;
    this.safeTopRows = 0;
    this.safeBottomRows = 0;
    this.safeBottomDevicePx = 0;
    this.safeHorizontalDevicePx = 0;

    this.cols = 0;
    this.rows = 0;
    this.totalCells = 0;
    this.allocatedCapacity = 0;

    this.charBuffer = new Uint16Array(0);
    this.colorBuffer = new Uint8Array(0);
    this.zBuffer = new Float32Array(0);
    this.hitBuffer = new Uint8Array(0);
    this.nonAsciiIndices = new Uint32Array(0);

    this.bannerPool = Array.from(
      { length: GRID_CONFIG.MAX_BANNER_LINES },
      createBannerSlot
    );
    this.bannerCount = 0;

    this.resize();
  }

  measureUnitAdvanceRatio() {
    this.measureCtx.font = `100px ${GRID_CONFIG.FONT_STACK}`;
    const measured = this.measureCtx.measureText("M").width / 100;
    if (!Number.isFinite(measured) || measured <= 0) {
      return 0.6;
    }
    return clamp(measured, 0.5, 0.72);
  }

  readSafeAreaInsets() {
    const hudEl =
      typeof document !== "undefined"
        ? document.getElementById(DOM_IDS.STAGE_HUD)
        : null;
    if (!hudEl || typeof window.getComputedStyle !== "function") {
      return { top: 0, bottom: 0, horizontal: 0 };
    }
    const style = window.getComputedStyle(hudEl);
    const top = Math.max(0, parseFloat(style.paddingTop) || 0);
    const right = Math.max(0, parseFloat(style.paddingRight) || 0);
    const bottom = Math.max(0, parseFloat(style.paddingBottom) || 0);
    const left = Math.max(0, parseFloat(style.paddingLeft) || 0);
    return {
      top: Math.round(top),
      bottom: Math.round(bottom),
      horizontal: Math.round(Math.max(left, right))
    };
  }

  readViewportDimensions() {
    const rectWidth = this.container ? this.container.clientWidth : 0;
    const rectHeight = this.container ? this.container.clientHeight : 0;
    const width = Math.max(1, Math.round(rectWidth || window.innerWidth || 360));
    const height = Math.max(1, Math.round(rectHeight || window.innerHeight || 640));
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = clamp(rawDpr, 1, GRID_CONFIG.MAX_DPR);
    const safe = this.readSafeAreaInsets();
    return { width, height, dpr, safe };
  }

  setDetailMode(mode) {
    const normalized =
      mode === TREE_DETAIL_MODES.STANDARD
        ? TREE_DETAIL_MODES.STANDARD
        : TREE_DETAIL_MODES.ULTRA;
    if (normalized === this.detailMode) {
      return false;
    }
    this.detailMode = normalized;
    this.viewportWidth = 0;
    this.viewportHeight = 0;
    return this.resize();
  }

  getDetailMode() {
    return this.detailMode;
  }

  computeCellMetrics(viewportWidth, viewportHeight, dpr) {
    const preset =
      GRID_PRESETS[this.detailMode] || GRID_PRESETS[TREE_DETAIL_MODES.ULTRA];
    const isMobilePortrait = viewportWidth < GRID_CONFIG.MOBILE_BREAKPOINT;
    const isCompactLandscape =
      !isMobilePortrait &&
      viewportHeight <= GRID_CONFIG.COMPACT_LANDSCAPE_MAX_HEIGHT &&
      viewportWidth <= GRID_CONFIG.COMPACT_LANDSCAPE_MAX_WIDTH;

    let targetCols = 0;
    if (isMobilePortrait) {
      targetCols = clamp(
        Math.round(viewportWidth / preset.MOBILE_COL_DIVISOR),
        preset.MOBILE_MIN_COLS,
        preset.MOBILE_MAX_COLS
      );
    } else if (isCompactLandscape) {
      targetCols = clamp(
        Math.round(viewportWidth / GRID_CONFIG.COMPACT_LANDSCAPE_COL_DIVISOR),
        GRID_CONFIG.COMPACT_LANDSCAPE_MIN_COLS,
        GRID_CONFIG.COMPACT_LANDSCAPE_MAX_COLS
      );
    } else {
      targetCols = clamp(
        Math.round(viewportWidth / preset.DESKTOP_COL_DIVISOR),
        preset.DESKTOP_MIN_COLS,
        preset.DESKTOP_MAX_COLS
      );
    }

    const useMobileFontBounds = isMobilePortrait || isCompactLandscape;
    const minFontCss = useMobileFontBounds
      ? preset.MOBILE_MIN_FONT_PX
      : preset.DESKTOP_MIN_FONT_PX;
    const maxFontCss = useMobileFontBounds
      ? preset.MOBILE_MAX_FONT_PX
      : preset.DESKTOP_MAX_FONT_PX;
    const targetRows = isCompactLandscape
      ? Math.min(preset.MIN_TARGET_ROWS, GRID_CONFIG.COMPACT_LANDSCAPE_TARGET_ROWS)
      : preset.MIN_TARGET_ROWS;

    const fontByWidth = viewportWidth / (targetCols * this.unitAdvanceRatio);
    const fontByHeight =
      viewportHeight / (targetRows * preset.LINE_HEIGHT_RATIO);
    const fontSizeCss = clamp(Math.min(fontByWidth, fontByHeight), minFontCss, maxFontCss);

    const fontPxDevice = Math.max(8, Math.round(fontSizeCss * dpr));
    this.measureCtx.font = `${fontPxDevice}px ${GRID_CONFIG.FONT_STACK}`;
    const rawAdvance = this.measureCtx.measureText("M").width;
    const cellWidthDevice = Math.max(4, Math.round(rawAdvance));
    const cellHeightDevice = Math.max(
      7,
      Math.round(fontPxDevice * preset.LINE_HEIGHT_RATIO)
    );

    return {
      fontPxDevice,
      cellWidthDevice,
      cellHeightDevice
    };
  }

  resize() {
    const { width, height, dpr, safe } = this.readViewportDimensions();
    if (
      width === this.viewportWidth &&
      height === this.viewportHeight &&
      dpr === this.dpr &&
      safe.top === this.safeTopCss &&
      safe.bottom === this.safeBottomCss &&
      safe.horizontal === this.safeHorizontalCss &&
      this.totalCells > 0
    ) {
      return false;
    }

    const canvasWidth = Math.max(1, Math.round(width * dpr));
    const canvasHeight = Math.max(1, Math.round(height * dpr));
    const metrics = this.computeCellMetrics(width, height, dpr);

    const cols = Math.max(20, Math.floor(canvasWidth / metrics.cellWidthDevice));
    const rows = Math.max(16, Math.floor(canvasHeight / metrics.cellHeightDevice));
    const totalCells = cols * rows;

    const needsAtlasRebuild =
      metrics.fontPxDevice !== this.fontPxDevice ||
      metrics.cellWidthDevice !== this.cellWidthDevice ||
      metrics.cellHeightDevice !== this.cellHeightDevice;

    this.viewportWidth = width;
    this.viewportHeight = height;
    this.dpr = dpr;
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;

    this.canvas.width = canvasWidth;
    this.canvas.height = canvasHeight;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.imageSmoothingEnabled = false;

    this.fontPxDevice = metrics.fontPxDevice;
    this.cellWidthDevice = metrics.cellWidthDevice;
    this.cellHeightDevice = metrics.cellHeightDevice;
    this.cols = cols;
    this.rows = rows;
    this.totalCells = totalCells;

    this.offsetXDevice = Math.floor((canvasWidth - cols * metrics.cellWidthDevice) * 0.5);
    this.offsetYDevice = Math.floor((canvasHeight - rows * metrics.cellHeightDevice) * 0.5);

    this.cellWidthCss = metrics.cellWidthDevice / dpr;
    this.cellHeightCss = metrics.cellHeightDevice / dpr;
    this.offsetXCss = this.offsetXDevice / dpr;
    this.offsetYCss = this.offsetYDevice / dpr;

    this.safeTopCss = safe.top;
    this.safeBottomCss = safe.bottom;
    this.safeHorizontalCss = safe.horizontal;
    this.safeTopRows =
      safe.top > 0 ? Math.ceil(safe.top / Math.max(1, this.cellHeightCss)) : 0;
    this.safeBottomRows =
      safe.bottom > 0
        ? Math.ceil(safe.bottom / Math.max(1, this.cellHeightCss))
        : 0;
    this.safeBottomDevicePx = Math.round(safe.bottom * dpr);
    this.safeHorizontalDevicePx = Math.round(safe.horizontal * dpr);

    if (totalCells !== this.allocatedCapacity) {
      this.charBuffer = new Uint16Array(totalCells);
      this.colorBuffer = new Uint8Array(totalCells);
      this.zBuffer = new Float32Array(totalCells);
      this.hitBuffer = new Uint8Array(totalCells);
      this.nonAsciiIndices = new Uint32Array(totalCells);
      this.allocatedCapacity = totalCells;
    }

    if (needsAtlasRebuild) {
      this.rebuildGlyphAtlas();
    }

    this.clear();
    return true;
  }

  rebuildGlyphAtlas() {
    const cw = this.cellWidthDevice;
    const ch = this.cellHeightDevice;
    const atlasWidth = this.glyphCount * cw;
    const atlasHeight = PALETTE.length * ch;

    this.atlasCanvas.width = atlasWidth;
    this.atlasCanvas.height = atlasHeight;

    const atlasCtx = this.atlasCtx;
    atlasCtx.clearRect(0, 0, atlasWidth, atlasHeight);
    atlasCtx.font = `${this.fontPxDevice}px ${GRID_CONFIG.FONT_STACK}`;
    atlasCtx.textAlign = "center";
    atlasCtx.textBaseline = "middle";

    for (let colorIndex = 1; colorIndex < PALETTE.length; colorIndex += 1) {
      atlasCtx.fillStyle = PALETTE[colorIndex];
      const centerY = colorIndex * ch + Math.round(ch * 0.52);

      for (
        let code = GRID_CONFIG.ASCII_MIN_CODE + 1;
        code <= GRID_CONFIG.ASCII_MAX_CODE;
        code += 1
      ) {
        const glyphIndex = code - GRID_CONFIG.ASCII_MIN_CODE;
        const centerX = glyphIndex * cw + cw * 0.5;
        atlasCtx.fillText(String.fromCharCode(code), centerX, centerY);
      }
    }
  }

  clear() {
    this.charBuffer.fill(GRID_CONFIG.SPACE_CODE);
    this.colorBuffer.fill(COLOR_INDEX.VOID);
    this.zBuffer.fill(GRID_CONFIG.CLEAR_DEPTH);
    this.hitBuffer.fill(0);
    this.bannerCount = 0;
  }

  setCell(col, row, charCode, colorIndex, z = 0, hitId = 0) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) {
      return false;
    }
    if (colorIndex <= COLOR_INDEX.VOID || colorIndex >= PALETTE.length) {
      return false;
    }
    const index = row * this.cols + col;
    if (z < this.zBuffer[index]) {
      return false;
    }
    this.charBuffer[index] = charCode;
    this.colorBuffer[index] = colorIndex;
    this.zBuffer[index] = z;
    this.hitBuffer[index] = hitId;
    return true;
  }

  writeText(col, row, text, colorIndex, z = 0, hitId = 0) {
    if (row < 0 || row >= this.rows || typeof text !== "string") {
      return;
    }
    for (let i = 0; i < text.length; i += 1) {
      const targetCol = col + i;
      if (targetCol >= this.cols) {
        break;
      }
      if (targetCol < 0) {
        continue;
      }
      const code = text.charCodeAt(i);
      if (code === GRID_CONFIG.SPACE_CODE) {
        continue;
      }
      this.setCell(targetCol, row, code, colorIndex, z, hitId);
    }
  }

  writeCenteredText(row, text, colorIndex, z = 0, hitId = 0) {
    if (typeof text !== "string" || text.length === 0) {
      return;
    }
    const startCol = Math.floor((this.cols - text.length) * 0.5);
    this.writeText(startCol, row, text, colorIndex, z, hitId);
  }

  queueCenteredBannerLine(text, row, colorIndex = COLOR_INDEX.FROST_BRIGHT, scale = 1, alpha = 1) {
    if (
      typeof text !== "string" ||
      text.length === 0 ||
      this.bannerCount >= GRID_CONFIG.MAX_BANNER_LINES ||
      alpha <= 0
    ) {
      return;
    }
    const slot = this.bannerPool[this.bannerCount];
    slot.text = text;
    slot.row = row;
    slot.colorIndex = clamp(colorIndex, 1, PALETTE.length - 1);
    slot.scale = clamp(scale, 0.5, 9);
    slot.alpha = clamp(alpha, 0, 1);
    this.bannerCount += 1;
  }

  getHitAt(col, row) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) {
      return 0;
    }
    return this.hitBuffer[row * this.cols + col];
  }

  clientToGrid(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const localX = clientX - rect.left - this.offsetXCss;
    const localY = clientY - rect.top - this.offsetYCss;
    const col = Math.floor(localX / this.cellWidthCss);
    const row = Math.floor(localY / this.cellHeightCss);
    const inBounds = col >= 0 && col < this.cols && row >= 0 && row < this.rows;
    const index = inBounds ? row * this.cols + col : -1;
    const hitId = inBounds ? this.hitBuffer[index] : 0;
    return { col, row, index, hitId, inBounds };
  }

  render() {
    const ctx = this.ctx;
    const cols = this.cols;
    const rows = this.rows;
    const cw = this.cellWidthDevice;
    const ch = this.cellHeightDevice;
    const ox = this.offsetXDevice;
    const oy = this.offsetYDevice;
    const atlas = this.atlasCanvas;
    const charBuffer = this.charBuffer;
    const colorBuffer = this.colorBuffer;
    const nonAsciiIndices = this.nonAsciiIndices;

    ctx.fillStyle = PALETTE[COLOR_INDEX.VOID];
    ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    let nonAsciiCount = 0;
    let cellIndex = 0;

    for (let row = 0; row < rows; row += 1) {
      const destY = oy + row * ch;
      for (let col = 0; col < cols; col += 1) {
        const code = charBuffer[cellIndex];
        const colorIndex = colorBuffer[cellIndex];

        if (code > GRID_CONFIG.SPACE_CODE && colorIndex > COLOR_INDEX.VOID) {
          if (code <= GRID_CONFIG.ASCII_MAX_CODE) {
            const srcX = (code - GRID_CONFIG.ASCII_MIN_CODE) * cw;
            const srcY = colorIndex * ch;
            ctx.drawImage(atlas, srcX, srcY, cw, ch, ox + col * cw, destY, cw, ch);
          } else {
            nonAsciiIndices[nonAsciiCount] = cellIndex;
            nonAsciiCount += 1;
          }
        }
        cellIndex += 1;
      }
    }

    if (nonAsciiCount > 0) {
      this.renderNonAsciiCells(nonAsciiCount);
    }

    if (this.bannerCount > 0) {
      this.renderQueuedBannerLines();
    }
  }

  renderNonAsciiCells(count) {
    const ctx = this.ctx;
    const cols = this.cols;
    const cw = this.cellWidthDevice;
    const ch = this.cellHeightDevice;
    const ox = this.offsetXDevice;
    const oy = this.offsetYDevice;

    ctx.font = `${this.fontPxDevice}px ${GRID_CONFIG.FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let colorIndex = 1; colorIndex < PALETTE.length; colorIndex += 1) {
      let styleApplied = false;
      for (let i = 0; i < count; i += 1) {
        const cellIndex = this.nonAsciiIndices[i];
        if (this.colorBuffer[cellIndex] !== colorIndex) {
          continue;
        }
        if (!styleApplied) {
          ctx.fillStyle = PALETTE[colorIndex];
          styleApplied = true;
        }
        const row = Math.floor(cellIndex / cols);
        const col = cellIndex - row * cols;
        const centerX = ox + col * cw + cw * 0.5;
        const centerY = oy + row * ch + Math.round(ch * 0.52);
        ctx.fillText(String.fromCharCode(this.charBuffer[cellIndex]), centerX, centerY);
      }
    }
  }

  renderQueuedBannerLines() {
    const ctx = this.ctx;
    const centerX = Math.round(this.canvasWidth * 0.5);
    const cw = this.cellWidthDevice;
    const ch = this.cellHeightDevice;
    const oy = this.offsetYDevice;
    const maxLineWidth = Math.max(
      64,
      this.canvasWidth - this.safeHorizontalDevicePx * 2 - cw * 2.5
    );

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let activeFontPx = -1;
    let activeColor = -1;
    let activeAlpha = -1;

    for (let i = 0; i < this.bannerCount; i += 1) {
      const line = this.bannerPool[i];
      let targetPx = Math.max(8, Math.round(this.fontPxDevice * line.scale));
      if (targetPx !== activeFontPx) {
        activeFontPx = targetPx;
        ctx.font = `700 ${activeFontPx}px ${GRID_CONFIG.FONT_STACK}`;
      }
      const measuredWidth = ctx.measureText(line.text).width;
      if (measuredWidth > maxLineWidth && measuredWidth > 0) {
        targetPx = Math.max(
          8,
          Math.floor(targetPx * (maxLineWidth / measuredWidth))
        );
        if (targetPx !== activeFontPx) {
          activeFontPx = targetPx;
          ctx.font = `700 ${activeFontPx}px ${GRID_CONFIG.FONT_STACK}`;
        }
      }
      if (line.colorIndex !== activeColor) {
        activeColor = line.colorIndex;
        ctx.fillStyle = PALETTE[activeColor];
      }
      if (line.alpha !== activeAlpha) {
        activeAlpha = line.alpha;
        ctx.globalAlpha = activeAlpha;
      }
      const centerY = oy + line.row * ch + Math.round(ch * 0.52);
      ctx.fillText(line.text, centerX, centerY, maxLineWidth);
    }

    ctx.restore();
  }
}
