import {
  COLOR_INDEX,
  DOM_IDS,
  EVENTS,
  FINALE_CONFIG,
  GIFT_UI_CONFIG,
  TREE_CONFIG,
  UI_COPY_UK
} from "./config.js";
import { EntryParallax3D } from "./entry-3d.js";
import { getWishForVisitor } from "./wishes.js";

const SPARK_GLYPH_CODES = new Uint16Array([42, 43, 126, 46]);
const BURST_DIRECTIONS = Object.freeze([
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1]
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

function smoothstep(edge0, edge1, x) {
  if (edge1 <= edge0) {
    return x < edge0 ? 0 : 1;
  }
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function createHotspotCacheSlot(button, giftId) {
  return {
    button,
    giftId,
    hidden: true,
    x: -1,
    y: -1,
    w: -1,
    h: -1,
    opened: false,
    ariaReady: false
  };
}

export class GiftsUiController {
  constructor({
    canvasElement,
    hotspotsContainer,
    renderer,
    tree3D,
    getVisitor,
    isInteractive,
    requestRender
  }) {
    this.canvas = canvasElement;
    this.hotspotsContainer = hotspotsContainer;
    this.renderer = renderer;
    this.tree3D = tree3D;
    this.getVisitor = typeof getVisitor === "function" ? getVisitor : () => null;
    this.isInteractive =
      typeof isInteractive === "function" ? isInteractive : () => true;
    this.requestRender =
      typeof requestRender === "function" ? requestRender : () => {};

    this.modalEl = document.getElementById(DOM_IDS.WISH_MODAL);
    this.artEl = document.getElementById(DOM_IDS.WISH_MODAL_ART);
    this.ribbonEl = document.getElementById(DOM_IDS.WISH_MODAL_RIBBON);
    this.titleEl = document.getElementById(DOM_IDS.WISH_MODAL_TITLE);
    this.headlineEl = document.getElementById(DOM_IDS.WISH_MODAL_HEADLINE);
    this.bodyEl = document.getElementById(DOM_IDS.WISH_MODAL_BODY);
    this.metaEl = document.getElementById(DOM_IDS.WISH_MODAL_META);
    this.closeBtn = document.getElementById(DOM_IDS.WISH_MODAL_CLOSE);

    this.elapsed = 0;
    this.scrollProgress = 0;
    this.finaleProgress = 0;
    this.finaleUnlocked = false;
    this.reducedMotion = false;
    this.isModalOpen = false;
    this.activeModalGiftId = 0;
    this.hideTimerId = 0;

    this.pointerHoveredGiftId = 0;
    this.focusedGiftId = 0;
    this.activeHighlightGiftId = 0;
    this.hasPointerHoverClass = false;

    this.openedGiftIds = new Set();
    this.lastFocusedTrigger = null;

    this.activeTap = {
      pointerId: -1,
      startX: 0,
      startY: 0,
      pointerType: ""
    };
    this.lastPointerActivationMs = -10000;

    this.burst = {
      active: false,
      giftId: 0,
      age: 0,
      centerCol: 0,
      centerRow: 0
    };

    this.hotspotSlots = [];
    this.wishParallax = new EntryParallax3D({
      modalId: DOM_IDS.WISH_MODAL,
      cardId: "wish-card-3d",
      shadowId: "wish-shadow-frame",
      backLayerId: "wish-ambient-back",
      frontLayerId: "wish-ambient-front",
      emblemWrapId: "wish-art-wrap",
      canvasId: null,
      autoStart: false
    });
    this.initHotspotButtons();
    this.bindCanvasEvents();
    this.bindModalEvents();
  }

  isCoarsePointerEnvironment() {
    if (typeof window.matchMedia === "function") {
      return window.matchMedia("(pointer: coarse)").matches;
    }
    return false;
  }

  canInteractWithGifts() {
    if (this.isModalOpen) {
      return false;
    }
    if (!this.isInteractive()) {
      return false;
    }
    if (this.finaleProgress > FINALE_CONFIG.GIFT_HIDE_PROGRESS) {
      return false;
    }
    return this.scrollProgress >= TREE_CONFIG.GIFTS_START + 0.02;
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.wishParallax) {
      this.wishParallax.setReducedMotion(this.reducedMotion);
    }
  }

  setScrollProgress(progress) {
    this.scrollProgress = clamp(Number(progress) || 0, 0, 1);
    if (this.scrollProgress < TREE_CONFIG.GIFTS_START && this.pointerHoveredGiftId !== 0) {
      this.pointerHoveredGiftId = 0;
      this.syncActiveHighlightedGift();
    }
  }

  setFinaleProgress(progress) {
    this.finaleProgress = clamp(Number(progress) || 0, 0, 1);
    if (
      this.finaleProgress > FINALE_CONFIG.GIFT_HIDE_PROGRESS &&
      (this.pointerHoveredGiftId !== 0 || this.focusedGiftId !== 0)
    ) {
      this.pointerHoveredGiftId = 0;
      this.focusedGiftId = 0;
      this.syncActiveHighlightedGift();
    }
  }

  setFinaleUnlocked(unlocked) {
    this.finaleUnlocked = Boolean(unlocked);
  }

  hasOpenedAllGifts() {
    return this.openedGiftIds.size >= TREE_CONFIG.GIFT_COUNT;
  }

  resetOpenedState() {
    this.openedGiftIds.clear();
    this.finaleUnlocked = false;
    this.finaleProgress = 0;
    for (let i = 0; i < this.hotspotSlots.length; i += 1) {
      this.hotspotSlots[i].ariaReady = false;
      this.hotspotSlots[i].opened = false;
    }
  }

  initHotspotButtons() {
    if (!this.hotspotsContainer) {
      return;
    }
    const buttons = this.hotspotsContainer.querySelectorAll("[data-gift-id]");
    buttons.forEach((btn) => {
      const giftId = Number(btn.getAttribute("data-gift-id")) || 0;
      if (giftId < 1 || giftId > TREE_CONFIG.GIFT_COUNT) {
        return;
      }
      const slot = createHotspotCacheSlot(btn, giftId);
      this.hotspotSlots.push(slot);
      this.updateHotspotAria(slot, false);

      btn.addEventListener("focus", () => {
        this.focusedGiftId = giftId;
        this.syncActiveHighlightedGift();
        this.requestRender();
      });

      btn.addEventListener("blur", () => {
        if (this.focusedGiftId === giftId) {
          this.focusedGiftId = 0;
          this.syncActiveHighlightedGift();
          this.requestRender();
        }
      });

      btn.addEventListener(
        "pointerenter",
        (event) => {
          if (event.pointerType === "touch" || !this.canInteractWithGifts()) {
            return;
          }
          this.pointerHoveredGiftId = giftId;
          this.syncActiveHighlightedGift();
          this.requestRender();
        },
        { passive: true }
      );

      btn.addEventListener(
        "pointerleave",
        (event) => {
          if (event.pointerType === "touch") {
            return;
          }
          if (this.pointerHoveredGiftId === giftId) {
            this.pointerHoveredGiftId = 0;
            this.syncActiveHighlightedGift();
            this.requestRender();
          }
        },
        { passive: true }
      );

      btn.addEventListener(
        "pointerdown",
        (event) => {
          if (event.button !== undefined && event.button !== 0) {
            return;
          }
          this.activeTap.pointerId = event.pointerId;
          this.activeTap.startX = event.clientX;
          this.activeTap.startY = event.clientY;
          this.activeTap.pointerType = event.pointerType || "";
        },
        { passive: true }
      );

      btn.addEventListener("pointerup", (event) => {
        if (this.activeTap.pointerId !== event.pointerId) {
          return;
        }
        const drift = Math.hypot(
          event.clientX - this.activeTap.startX,
          event.clientY - this.activeTap.startY
        );
        this.activeTap.pointerId = -1;
        if (drift > GIFT_UI_CONFIG.MAX_TAP_DRIFT_PX || !this.canInteractWithGifts()) {
          return;
        }
        this.lastPointerActivationMs = performance.now();
        this.openGiftWish(giftId, btn);
      });

      btn.addEventListener("click", (event) => {
        if (!this.canInteractWithGifts()) {
          return;
        }
        const now = performance.now();
        if (
          event.detail > 0 &&
          now - this.lastPointerActivationMs < GIFT_UI_CONFIG.DEDUPE_CLICK_WINDOW_MS
        ) {
          return;
        }
        this.openGiftWish(giftId, btn);
      });

      btn.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
          return;
        }
        const visibleButtons = this.hotspotSlots
          .filter((item) => !item.hidden)
          .map((item) => item.button);
        if (visibleButtons.length <= 1) {
          return;
        }
        const currentIdx = visibleButtons.indexOf(btn);
        if (currentIdx < 0) {
          return;
        }
        event.preventDefault();
        const step = event.key === "ArrowRight" ? 1 : -1;
        const nextIdx =
          (currentIdx + step + visibleButtons.length) % visibleButtons.length;
        visibleButtons[nextIdx].focus({ preventScroll: true });
      });
    });
  }

  updateHotspotAria(slot, isOpened) {
    if (slot.ariaReady && slot.opened === isOpened) {
      return;
    }
    slot.opened = isOpened;
    slot.ariaReady = true;
    const baseLabel =
      UI_COPY_UK.GIFT_HOTSPOT_ARIA_PREFIX +
      String(slot.giftId) +
      UI_COPY_UK.GIFT_HOTSPOT_ARIA_SUFFIX;
    const label = isOpened
      ? baseLabel + UI_COPY_UK.GIFT_HOTSPOT_OPENED_SUFFIX
      : baseLabel;
    slot.button.setAttribute("aria-label", label);
  }

  bindCanvasEvents() {
    if (!this.canvas) {
      return;
    }

    this.canvas.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") {
          return;
        }
        if (!this.canInteractWithGifts()) {
          if (this.pointerHoveredGiftId !== 0) {
            this.pointerHoveredGiftId = 0;
            this.syncActiveHighlightedGift();
          }
          return;
        }
        const hitGiftId = this.resolveGiftAtClientPoint(
          event.clientX,
          event.clientY,
          false
        );
        if (hitGiftId !== this.pointerHoveredGiftId) {
          this.pointerHoveredGiftId = hitGiftId;
          this.syncActiveHighlightedGift();
          this.requestRender();
        }
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      "pointerleave",
      () => {
        if (this.pointerHoveredGiftId !== 0) {
          this.pointerHoveredGiftId = 0;
          this.syncActiveHighlightedGift();
          this.requestRender();
        }
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== undefined && event.button !== 0) {
          return;
        }
        this.activeTap.pointerId = event.pointerId;
        this.activeTap.startX = event.clientX;
        this.activeTap.startY = event.clientY;
        this.activeTap.pointerType = event.pointerType || "";
      },
      { passive: true }
    );

    this.canvas.addEventListener("pointerup", (event) => {
      if (this.activeTap.pointerId !== event.pointerId) {
        return;
      }
      const drift = Math.hypot(
        event.clientX - this.activeTap.startX,
        event.clientY - this.activeTap.startY
      );
      const isTouch =
        this.activeTap.pointerType === "touch" ||
        event.pointerType === "touch" ||
        this.isCoarsePointerEnvironment();
      this.activeTap.pointerId = -1;

      if (drift > GIFT_UI_CONFIG.MAX_TAP_DRIFT_PX || !this.canInteractWithGifts()) {
        return;
      }

      const giftId = this.resolveGiftAtClientPoint(
        event.clientX,
        event.clientY,
        isTouch
      );
      if (giftId > 0) {
        this.lastPointerActivationMs = performance.now();
        this.openGiftWish(giftId, this.getHotspotButtonById(giftId) || this.canvas);
      }
    });

    this.canvas.addEventListener("click", (event) => {
      if (!this.canInteractWithGifts()) {
        return;
      }
      const now = performance.now();
      if (
        now - this.lastPointerActivationMs <
        GIFT_UI_CONFIG.DEDUPE_CLICK_WINDOW_MS
      ) {
        return;
      }
      const giftId = this.resolveGiftAtClientPoint(
        event.clientX,
        event.clientY,
        this.isCoarsePointerEnvironment()
      );
      if (giftId > 0) {
        this.openGiftWish(giftId, this.getHotspotButtonById(giftId) || this.canvas);
      }
    });
  }

  bindModalEvents() {
    if (this.closeBtn) {
      this.closeBtn.addEventListener("click", () => {
        this.closeWishModal();
      });
    }

    if (this.modalEl) {
      this.modalEl.addEventListener("click", (event) => {
        if (event.target === this.modalEl) {
          this.closeWishModal();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (!this.isModalOpen || !this.modalEl) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        this.closeWishModal();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const focusable = this.modalEl.querySelectorAll(
        "button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex='-1'])"
      );
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  getHotspotButtonById(giftId) {
    for (let i = 0; i < this.hotspotSlots.length; i += 1) {
      if (this.hotspotSlots[i].giftId === giftId) {
        return this.hotspotSlots[i].button;
      }
    }
    return null;
  }

  isGiftBoundInteractive(giftId) {
    if (!this.tree3D || giftId < 1 || giftId > TREE_CONFIG.GIFT_COUNT) {
      return false;
    }
    const bounds = this.tree3D.getGiftBounds();
    const slot = bounds[giftId - 1];
    return Boolean(slot && slot.visible && slot.progress >= 0.35);
  }

  computeExpandedGiftRectCss(bound) {
    const renderer = this.renderer;
    const cw = Math.max(1, renderer.cellWidthCss);
    const ch = Math.max(1, renderer.cellHeightCss);
    const rawLeft = renderer.offsetXCss + bound.minCol * cw;
    const rawRight = renderer.offsetXCss + (bound.maxCol + 1) * cw;
    const rawTop = renderer.offsetYCss + bound.minRow * ch;
    const rawBottom = renderer.offsetYCss + (bound.maxRow + 1) * ch;

    const centerX = (rawLeft + rawRight) * 0.5;
    const centerY = (rawTop + rawBottom) * 0.5;
    const width = Math.max(
      GIFT_UI_CONFIG.MIN_TOUCH_TARGET_PX,
      rawRight - rawLeft
    );
    const height = Math.max(
      GIFT_UI_CONFIG.MIN_TOUCH_TARGET_PX,
      rawBottom - rawTop
    );

    return {
      left: centerX - width * 0.5,
      right: centerX + width * 0.5,
      top: centerY - height * 0.5,
      bottom: centerY + height * 0.5,
      width,
      height,
      centerX,
      centerY
    };
  }

  resolveGiftAtClientPoint(clientX, clientY, isCoarsePointer = false) {
    if (!this.renderer || !this.tree3D || !this.canvas) {
      return 0;
    }

    const direct = this.renderer.clientToGrid(clientX, clientY);
    if (
      direct.hitId >= 1 &&
      direct.hitId <= TREE_CONFIG.GIFT_COUNT &&
      this.isGiftBoundInteractive(direct.hitId)
    ) {
      return direct.hitId;
    }

    const rect = this.canvas.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    if (
      localX < 0 ||
      localY < 0 ||
      localX > rect.width ||
      localY > rect.height
    ) {
      return 0;
    }

    const padPx = isCoarsePointer
      ? GIFT_UI_CONFIG.COARSE_HIT_PAD_PX
      : GIFT_UI_CONFIG.FINE_HIT_PAD_PX;

    if (direct.inBounds) {
      const cw = Math.max(1, this.renderer.cellWidthCss);
      const ch = Math.max(1, this.renderer.cellHeightCss);
      const radiusPx = isCoarsePointer
        ? GIFT_UI_CONFIG.MIN_TOUCH_TARGET_PX * 0.5
        : 8;
      const colRadius = Math.max(1, Math.ceil(radiusPx / cw));
      const rowRadius = Math.max(1, Math.ceil(radiusPx / ch));

      let bestGridGift = 0;
      let bestDistSq = Infinity;

      for (let dr = -rowRadius; dr <= rowRadius; dr += 1) {
        const r = direct.row + dr;
        if (r < 0 || r >= this.renderer.rows) {
          continue;
        }
        for (let dc = -colRadius; dc <= colRadius; dc += 1) {
          const c = direct.col + dc;
          if (c < 0 || c >= this.renderer.cols) {
            continue;
          }
          const candidateId = this.renderer.getHitAt(c, r);
          if (
            candidateId >= 1 &&
            candidateId <= TREE_CONFIG.GIFT_COUNT &&
            this.isGiftBoundInteractive(candidateId)
          ) {
            const dxPx = dc * cw;
            const dyPx = dr * ch;
            const distSq = dxPx * dxPx + dyPx * dyPx;
            if (distSq <= radiusPx * radiusPx && distSq < bestDistSq) {
              bestDistSq = distSq;
              bestGridGift = candidateId;
            }
          }
        }
      }

      if (bestGridGift > 0) {
        return bestGridGift;
      }
    }

    const bounds = this.tree3D.getGiftBounds();
    let matchedGiftId = 0;
    let closestCenterDistSq = Infinity;

    for (let i = 0; i < bounds.length; i += 1) {
      const bound = bounds[i];
      if (!bound.visible || bound.progress < 0.35) {
        continue;
      }
      const box = this.computeExpandedGiftRectCss(bound);
      if (
        localX >= box.left - padPx &&
        localX <= box.right + padPx &&
        localY >= box.top - padPx &&
        localY <= box.bottom + padPx
      ) {
        const dx = localX - box.centerX;
        const dy = localY - box.centerY;
        const distSq = dx * dx + dy * dy;
        if (distSq < closestCenterDistSq) {
          closestCenterDistSq = distSq;
          matchedGiftId = bound.id;
        }
      }
    }

    return matchedGiftId;
  }

  syncActiveHighlightedGift() {
    const nextId = this.canInteractWithGifts()
      ? this.pointerHoveredGiftId || this.focusedGiftId || 0
      : 0;
    this.activeHighlightGiftId = nextId;

    if (this.tree3D) {
      this.tree3D.setHoveredGiftId(nextId);
    }

    const shouldShowPointer = this.canInteractWithGifts() && this.pointerHoveredGiftId > 0;
    if (this.canvas && shouldShowPointer !== this.hasPointerHoverClass) {
      this.canvas.classList.toggle("has-gift-hover", shouldShowPointer);
      this.hasPointerHoverClass = shouldShowPointer;
    }
  }

  syncHotspots() {
    if (!this.renderer || !this.tree3D || this.hotspotSlots.length === 0) {
      return;
    }

    const interactive = this.canInteractWithGifts();
    const bounds = this.tree3D.getGiftBounds();
    const maxW = Math.max(1, this.renderer.viewportWidth);
    const maxH = Math.max(1, this.renderer.viewportHeight);

    for (let i = 0; i < this.hotspotSlots.length; i += 1) {
      const slot = this.hotspotSlots[i];
      const bound = bounds[slot.giftId - 1];
      const shouldShow = Boolean(
        interactive && bound && bound.visible && bound.progress >= 0.45
      );

      if (!shouldShow) {
        if (!slot.hidden) {
          slot.button.hidden = true;
          slot.hidden = true;
        }
        continue;
      }

      const rect = this.computeExpandedGiftRectCss(bound);
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      const x = Math.round(clamp(rect.left, 0, Math.max(0, maxW - w)));
      const y = Math.round(clamp(rect.top, 0, Math.max(0, maxH - h)));

      if (slot.hidden) {
        slot.button.hidden = false;
        slot.hidden = false;
      }
      if (x !== slot.x || y !== slot.y) {
        slot.button.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        slot.x = x;
        slot.y = y;
      }
      if (w !== slot.w || h !== slot.h) {
        slot.button.style.width = `${w}px`;
        slot.button.style.height = `${h}px`;
        slot.w = w;
        slot.h = h;
      }

      this.updateHotspotAria(slot, this.tree3D.isGiftOpened(slot.giftId));
    }
  }

  triggerGiftBurst(giftId) {
    if (!this.tree3D) {
      return;
    }
    const bound = this.tree3D.getGiftBounds()[giftId - 1];
    if (!bound || !bound.visible) {
      return;
    }
    this.burst.active = true;
    this.burst.giftId = giftId;
    this.burst.age = 0;
    this.burst.centerCol = bound.centerCol;
    this.burst.centerRow = Math.max(1, bound.minRow);
  }

  openGiftWish(giftId, triggerElement = null) {
    const id = Number(giftId) || 0;
    if (id < 1 || id > TREE_CONFIG.GIFT_COUNT) {
      return;
    }

    if (this.hideTimerId !== 0) {
      window.clearTimeout(this.hideTimerId);
      this.hideTimerId = 0;
    }

    this.openedGiftIds.add(id);
    if (this.tree3D) {
      this.tree3D.markGiftOpened(id);
    }
    this.triggerGiftBurst(id);

    const visitor = this.getVisitor();
    const wish = getWishForVisitor(visitor, id - 1);

    if (this.artEl) {
      this.artEl.textContent = wish.asciiEmblem;
    }
    if (this.ribbonEl) {
      this.ribbonEl.textContent = wish.ribbonText;
    }
    if (this.titleEl) {
      this.titleEl.textContent = wish.greetingTitle;
    }
    if (this.headlineEl) {
      this.headlineEl.textContent = wish.headline;
    }
    if (this.bodyEl) {
      this.bodyEl.textContent = wish.body;
    }
    if (this.metaEl) {
      const openedCount = this.openedGiftIds.size;
      this.metaEl.textContent =
        openedCount >= TREE_CONFIG.GIFT_COUNT
          ? UI_COPY_UK.WISH_META_ALL_OPENED
          : UI_COPY_UK.WISH_META_PROGRESS_PREFIX +
            String(openedCount) +
            UI_COPY_UK.WISH_META_PROGRESS_SEP +
            String(TREE_CONFIG.GIFT_COUNT) +
            UI_COPY_UK.WISH_META_PROGRESS_SUFFIX;
    }

    this.lastFocusedTrigger =
      triggerElement ||
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);

    this.activeModalGiftId = id;
    this.isModalOpen = true;
    this.pointerHoveredGiftId = 0;
    this.syncActiveHighlightedGift();
    this.syncHotspots();

    if (this.modalEl) {
      this.modalEl.hidden = false;
      this.modalEl.removeAttribute("aria-hidden");
      if (this.wishParallax) {
        this.wishParallax.start();
      }
      window.requestAnimationFrame(() => {
        if (this.isModalOpen && this.modalEl) {
          this.modalEl.classList.remove("is-hidden");
        }
        if (this.isModalOpen && this.closeBtn) {
          this.closeBtn.focus({ preventScroll: true });
        }
      });
    }

    this.requestRender();

    if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(
        new CustomEvent(EVENTS.GIFT_OPENED, {
          detail: {
            giftId: id,
            openedCount: this.openedGiftIds.size,
            wish
          }
        })
      );
    }
  }

  closeWishModal() {
    if (!this.isModalOpen) {
      return;
    }

    const closedGiftId = this.activeModalGiftId;
    this.isModalOpen = false;
    this.activeModalGiftId = 0;
    if (this.wishParallax) {
      this.wishParallax.stop();
    }

    if (this.modalEl) {
      this.modalEl.classList.add("is-hidden");
      this.modalEl.setAttribute("aria-hidden", "true");

      const finishHide = () => {
        this.hideTimerId = 0;
        if (!this.isModalOpen && this.modalEl) {
          this.modalEl.hidden = true;
        }
      };

      if (this.reducedMotion) {
        finishHide();
      } else {
        this.hideTimerId = window.setTimeout(
          finishHide,
          GIFT_UI_CONFIG.MODAL_HIDE_MS
        );
      }
    }

    this.syncHotspots();
    this.syncActiveHighlightedGift();
    this.requestRender();

    const targetToFocus = this.lastFocusedTrigger;
    this.lastFocusedTrigger = null;
    if (
      targetToFocus &&
      typeof targetToFocus.focus === "function" &&
      targetToFocus !== this.canvas &&
      !targetToFocus.hidden &&
      document.contains(targetToFocus)
    ) {
      window.requestAnimationFrame(() => {
        targetToFocus.focus({ preventScroll: true });
      });
    }

    if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(
        new CustomEvent(EVENTS.WISH_MODAL_CLOSED, {
          detail: { giftId: closedGiftId }
        })
      );
    }
  }

  update(dt) {
    if (dt <= 0) {
      return;
    }
    this.elapsed += dt;

    if (this.burst.active) {
      this.burst.age += dt;
      if (this.burst.age >= GIFT_UI_CONFIG.BURST_DURATION_SEC) {
        this.burst.active = false;
      }
    }
  }

  render(renderer) {
    if (!renderer || !this.tree3D) {
      return;
    }
    if (
      this.scrollProgress < TREE_CONFIG.GIFTS_START + 0.01 ||
      this.finaleProgress > FINALE_CONFIG.GIFT_HIDE_PROGRESS
    ) {
      return;
    }

    const bounds = this.tree3D.getGiftBounds();
    let anyVisibleGift = false;

    for (let i = 0; i < bounds.length; i += 1) {
      const bound = bounds[i];
      if (!bound.visible || bound.progress < 0.45) {
        continue;
      }
      anyVisibleGift = true;

      if (this.tree3D.isGiftOpened(bound.id)) {
        this.renderOpenedGiftSparkles(renderer, bound);
      }

      if (bound.id === this.activeHighlightGiftId) {
        this.renderHoveredGiftPulse(renderer, bound);
      }
    }

    if (this.burst.active) {
      this.renderTapBurst(renderer);
    }

    if (anyVisibleGift && !this.isModalOpen) {
      this.renderUkrainianGiftPrompt(renderer);
    }
  }

  renderOpenedGiftSparkles(renderer, bound) {
    const z = GIFT_UI_CONFIG.Z_GIFT_OVERLAY;
    const centerCol = bound.centerCol;
    const topRow = bound.minRow - 1;
    const crownRow = bound.minRow - 2;
    const phase = this.reducedMotion
      ? 0
      : Math.floor(this.elapsed * 3.2 + bound.id * 1.7);

    if (topRow >= 1) {
      renderer.writeText(
        centerCol - 2,
        topRow,
        "~ * ~",
        COLOR_INDEX.GOLD_BRIGHT,
        z,
        bound.id
      );
    }

    if (crownRow >= 1) {
      const leftGlyph = SPARK_GLYPH_CODES[phase % SPARK_GLYPH_CODES.length];
      const midGlyph = SPARK_GLYPH_CODES[(phase + 1) % SPARK_GLYPH_CODES.length];
      const rightGlyph = SPARK_GLYPH_CODES[(phase + 2) % SPARK_GLYPH_CODES.length];

      renderer.setCell(
        centerCol - 3,
        crownRow,
        leftGlyph,
        COLOR_INDEX.GOLD_MUTED,
        z,
        bound.id
      );
      renderer.setCell(
        centerCol,
        crownRow,
        midGlyph,
        COLOR_INDEX.FROST_BRIGHT,
        z,
        bound.id
      );
      renderer.setCell(
        centerCol + 3,
        crownRow,
        rightGlyph,
        COLOR_INDEX.GOLD_MUTED,
        z,
        bound.id
      );
    }
  }

  renderHoveredGiftPulse(renderer, bound) {
    const z = GIFT_UI_CONFIG.Z_GIFT_OVERLAY + 2;
    const pulse = this.reducedMotion
      ? 1
      : 0.5 + 0.5 * Math.sin(this.elapsed * 5.6);
    const bright = pulse >= 0.45;
    const frameColor = bright
      ? COLOR_INDEX.GOLD_BRIGHT
      : COLOR_INDEX.FROST_PRIMARY;
    const accentColor = bright
      ? COLOR_INDEX.FROST_BRIGHT
      : COLOR_INDEX.GOLD_MUTED;

    const leftCol = Math.max(0, bound.minCol - 2);
    const rightCol = Math.min(renderer.cols - 3, bound.maxCol);
    const topRow = Math.max(1, bound.minRow - 1);
    const bottomRow = Math.min(renderer.rows - 2, bound.maxRow + 1);
    const midRow = clamp(bound.centerRow, topRow, bottomRow);

    renderer.writeText(
      leftCol,
      topRow,
      bright ? ".-*" : ".-+",
      frameColor,
      z,
      bound.id
    );
    renderer.writeText(
      rightCol,
      topRow,
      bright ? "*-." : "+-.",
      frameColor,
      z,
      bound.id
    );
    renderer.writeText(leftCol, bottomRow, "'-+", frameColor, z, bound.id);
    renderer.writeText(rightCol, bottomRow, "+-'", frameColor, z, bound.id);

    if (bound.minCol >= 2) {
      renderer.writeText(
        bound.minCol - 2,
        midRow,
        bright ? "*[" : "+[",
        accentColor,
        z,
        bound.id
      );
    }
    if (bound.maxCol + 2 < renderer.cols) {
      renderer.writeText(
        bound.maxCol + 1,
        midRow,
        bright ? "]*" : "]+",
        accentColor,
        z,
        bound.id
      );
    }

    const badgeRow = bound.minRow - 2;
    if (badgeRow >= 1) {
      const isOpened = this.tree3D.isGiftOpened(bound.id);
      const badge = isOpened
        ? `[ #${bound.id} * ]`
        : bright
          ? `*[ #${bound.id} ]*`
          : `+[ #${bound.id} ]+`;
      const startCol = Math.round(bound.centerCol - badge.length * 0.5);
      renderer.writeText(
        startCol,
        badgeRow,
        badge,
        COLOR_INDEX.FROST_BRIGHT,
        z + 1,
        bound.id
      );
    }
  }

  renderTapBurst(renderer) {
    const ratio = clamp(
      this.burst.age / GIFT_UI_CONFIG.BURST_DURATION_SEC,
      0,
      1
    );
    const radius = 1 + Math.round(ratio * (this.reducedMotion ? 3 : 6));
    const glyphCode =
      ratio < 0.35 ? 42 : ratio < 0.7 ? 43 : 46;
    const color =
      ratio < 0.45 ? COLOR_INDEX.FROST_BRIGHT : COLOR_INDEX.GOLD_BRIGHT;
    const z = GIFT_UI_CONFIG.Z_GIFT_OVERLAY + 4;

    for (let i = 0; i < BURST_DIRECTIONS.length; i += 1) {
      const dir = BURST_DIRECTIONS[i];
      const col = this.burst.centerCol + Math.round(dir[0] * radius * 1.4);
      const row = this.burst.centerRow + dir[1] * radius;
      renderer.setCell(col, row, glyphCode, color, z);
    }
  }

  renderUkrainianGiftPrompt(renderer) {
    if (renderer.rows < 14) {
      return;
    }

    const alpha = smoothstep(
      GIFT_UI_CONFIG.PROMPT_REVEAL_START,
      GIFT_UI_CONFIG.PROMPT_REVEAL_END,
      this.scrollProgress
    );
    if (alpha <= 0.03) {
      return;
    }

    const cols = renderer.cols;
    const activeId = this.activeHighlightGiftId;
    let promptText = "";
    let colorIndex = COLOR_INDEX.FROST_PRIMARY;

    if (activeId >= 1 && activeId <= TREE_CONFIG.GIFT_COUNT) {
      const isOpened = this.tree3D.isGiftOpened(activeId);
      if (cols >= 54) {
        const prefix = isOpened
          ? UI_COPY_UK.GIFT_PROMPT_REOPEN_PREFIX
          : UI_COPY_UK.GIFT_PROMPT_OPEN_PREFIX;
        promptText =
          prefix + String(activeId) + UI_COPY_UK.GIFT_PROMPT_ACTIVE_SUFFIX;
      } else {
        promptText =
          UI_COPY_UK.GIFT_PROMPT_COMPACT_ACTIVE_PREFIX +
          String(activeId) +
          UI_COPY_UK.GIFT_PROMPT_COMPACT_ACTIVE_SUFFIX;
      }
      colorIndex = COLOR_INDEX.GOLD_BRIGHT;
    } else if (this.finaleUnlocked) {
      promptText =
        cols >= 58
          ? UI_COPY_UK.FINALE_SCROLL_CUE_WIDE
          : UI_COPY_UK.FINALE_SCROLL_CUE_COMPACT;
      const beat = this.reducedMotion ? 1 : Math.sin(this.elapsed * 3.1);
      colorIndex =
        beat > 0.2 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.FROST_BRIGHT;
    } else {
      if (cols >= 66) {
        promptText = UI_COPY_UK.GIFT_PROMPT_WIDE;
      } else if (cols >= 46) {
        promptText = UI_COPY_UK.GIFT_PROMPT_MEDIUM;
      } else {
        promptText = UI_COPY_UK.GIFT_PROMPT_COMPACT;
      }
      const beat = this.reducedMotion ? 1 : Math.sin(this.elapsed * 2.7);
      colorIndex =
        beat > 0.3 ? COLOR_INDEX.GOLD_BRIGHT : COLOR_INDEX.FROST_PRIMARY;
    }

    const fontCss = Math.max(
      7.5,
      renderer.fontPxDevice / Math.max(1, renderer.dpr)
    );
    const scale = clamp(12.8 / fontCss, 1.0, 1.72);
    const safeBottomRows = Math.min(6, renderer.safeBottomRows || 0);
    const row = Math.max(4, renderer.rows - 2.2 - safeBottomRows);

    renderer.queueCenteredBannerLine(
      promptText,
      row,
      colorIndex,
      scale,
      alpha
    );
  }
}
