import { DOM_IDS, EVENTS, FINALE_CONFIG, SCROLL_CONFIG } from "./config.js";

function clampUnit(value) {
  if (value <= 0) {
    return 0;
  }
  if (value >= 1) {
    return 1;
  }
  return value;
}

export class ScrollController {
  constructor(options = {}) {
    this.scrollTrackEl =
      options.scrollTrackElement || document.getElementById(DOM_IDS.SCROLL_TRACK);
    this.locked = true;
    this.finaleUnlocked = false;
    this.heartUnlocked = false;
    this.reducedMotion = false;
    this.maxScrollPx = 1;
    this.treeMaxScrollPx = 1;
    this.finaleMaxScrollPx = 1;
    this.targetProgress = 0;
    this.smoothedProgress = 0;
    this.treeProgress = 0;
    this.finaleProgress = 0;
    this.heartProgress = 0;
    this.lastEmittedProgress = -1;
    this.listeners = new Set();

    this.handleScroll = this.handleScroll.bind(this);
    this.handleResize = this.handleResize.bind(this);

    window.addEventListener("scroll", this.handleScroll, { passive: true });
    window.addEventListener("resize", this.handleResize, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", this.handleResize, {
        passive: true
      });
    }

    this.setLocked(true);
    this.refreshMetrics();
  }

  onProgress(listener) {
    if (typeof listener === "function") {
      this.listeners.add(listener);
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setLocked(locked) {
    const nextLocked = Boolean(locked);
    this.locked = nextLocked;

    document.documentElement.classList.toggle("is-scroll-locked", nextLocked);
    document.body.classList.toggle("is-scroll-locked", nextLocked);
    if (this.scrollTrackEl) {
      this.scrollTrackEl.classList.toggle("is-locked", nextLocked);
    }

    if (nextLocked) {
      this.targetProgress = 0;
      this.smoothedProgress = 0;
      this.treeProgress = 0;
      this.finaleProgress = 0;
      this.heartProgress = 0;
      if ((window.scrollY || window.pageYOffset || 0) > 0 && typeof window.scrollTo === "function") {
        window.scrollTo(0, 0);
      }
    } else {
      this.refreshMetrics();
      this.readRawScrollPosition();
    }
  }

  isLocked() {
    return this.locked;
  }

  unlockFinale() {
    if (this.finaleUnlocked) {
      return false;
    }
    const currentScrollY = Math.max(
      0,
      window.scrollY ||
        window.pageYOffset ||
        (document.scrollingElement ? document.scrollingElement.scrollTop : 0)
    );
    this.finaleUnlocked = true;
    if (this.scrollTrackEl) {
      this.scrollTrackEl.classList.add("has-finale");
    }
    this.refreshMetrics();
    if (typeof window.scrollTo === "function" && currentScrollY > 0) {
      const actualY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      if (Math.abs(actualY - currentScrollY) > 1) {
        window.scrollTo(0, currentScrollY);
      }
    }
    this.readRawScrollPosition();
    this.smoothedProgress = this.targetProgress;
    this.updateDerivedPhases();
    this.lastEmittedProgress = -1;
    this.emitIfChanged();
    return true;
  }

  unlockHeartFinale() {
    if (this.heartUnlocked) {
      return false;
    }
    const currentScrollY = Math.max(
      0,
      window.scrollY ||
        window.pageYOffset ||
        (document.scrollingElement ? document.scrollingElement.scrollTop : 0)
    );
    this.finaleUnlocked = true;
    this.heartUnlocked = true;
    if (this.scrollTrackEl) {
      this.scrollTrackEl.classList.add("has-finale");
      this.scrollTrackEl.classList.add("has-heart-finale");
    }
    this.refreshMetrics();
    if (typeof window.scrollTo === "function" && currentScrollY > 0) {
      const actualY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      if (Math.abs(actualY - currentScrollY) > 1) {
        window.scrollTo(0, currentScrollY);
      }
    }
    this.readRawScrollPosition();
    this.smoothedProgress = this.targetProgress;
    this.updateDerivedPhases();
    this.lastEmittedProgress = -1;
    this.emitIfChanged();
    return true;
  }

  resetFinale() {
    this.finaleUnlocked = false;
    this.heartUnlocked = false;
    this.finaleProgress = 0;
    this.heartProgress = 0;
    if (this.scrollTrackEl) {
      this.scrollTrackEl.classList.remove("has-finale");
      this.scrollTrackEl.classList.remove("has-heart-finale");
    }
    this.refreshMetrics();
    this.updateDerivedPhases();
  }

  isFinaleUnlocked() {
    return this.finaleUnlocked;
  }

  isHeartUnlocked() {
    return this.heartUnlocked;
  }

  refreshMetrics() {
    const viewportHeight = Math.max(
      1,
      (window.visualViewport && window.visualViewport.height) || window.innerHeight || 1
    );
    const trackHeight = this.scrollTrackEl
      ? Math.max(
          this.scrollTrackEl.offsetHeight || 0,
          this.scrollTrackEl.scrollHeight || 0,
          document.documentElement.scrollHeight || 0
        )
      : Math.max(viewportHeight, document.documentElement.scrollHeight || 0);

    this.maxScrollPx = Math.max(1, trackHeight - viewportHeight);
    if (this.heartUnlocked) {
      const baseSpan = Math.max(1, FINALE_CONFIG.BASE_TRACK_DVH - 100);
      const finaleEndSpan = Math.max(1, FINALE_CONFIG.FINALE_TRACK_DVH - 100);
      const heartEndSpan = Math.max(1, FINALE_CONFIG.HEART_TRACK_DVH - 100);
      this.treeMaxScrollPx = Math.max(
        1,
        Math.round(this.maxScrollPx * Math.min(0.85, baseSpan / heartEndSpan))
      );
      this.finaleMaxScrollPx = Math.max(
        this.treeMaxScrollPx + 1,
        Math.round(this.maxScrollPx * Math.min(0.95, finaleEndSpan / heartEndSpan))
      );
    } else if (this.finaleUnlocked) {
      const baseSpan = Math.max(1, FINALE_CONFIG.BASE_TRACK_DVH - 100);
      const finaleSpan = Math.max(1, FINALE_CONFIG.FINALE_TRACK_DVH - 100);
      const ratio = Math.min(0.95, baseSpan / finaleSpan);
      this.treeMaxScrollPx = Math.max(1, Math.round(this.maxScrollPx * ratio));
      this.finaleMaxScrollPx = this.maxScrollPx;
    } else {
      this.treeMaxScrollPx = this.maxScrollPx;
      this.finaleMaxScrollPx = this.maxScrollPx;
    }

    if (!this.locked) {
      this.readRawScrollPosition();
    }
  }

  updateDerivedPhases() {
    const scrollPx = this.smoothedProgress * this.maxScrollPx;
    if (!this.finaleUnlocked) {
      this.treeProgress = clampUnit(this.smoothedProgress);
      this.finaleProgress = 0;
      this.heartProgress = 0;
      return;
    }
    this.treeProgress = clampUnit(scrollPx / this.treeMaxScrollPx);
    const finaleSpanPx = Math.max(1, this.finaleMaxScrollPx - this.treeMaxScrollPx);
    this.finaleProgress = clampUnit((scrollPx - this.treeMaxScrollPx) / finaleSpanPx);
    if (!this.heartUnlocked) {
      this.heartProgress = 0;
      return;
    }
    const heartSpanPx = Math.max(1, this.maxScrollPx - this.finaleMaxScrollPx);
    this.heartProgress = clampUnit((scrollPx - this.finaleMaxScrollPx) / heartSpanPx);
  }

  readRawScrollPosition() {
    if (this.locked) {
      this.targetProgress = 0;
      return 0;
    }
    const scrollingEl = document.scrollingElement || document.documentElement;
    const scrollOffset = Math.max(
      0,
      window.scrollY ||
        window.pageYOffset ||
        (scrollingEl ? scrollingEl.scrollTop : 0)
    );
    this.targetProgress = clampUnit(scrollOffset / this.maxScrollPx);
    return this.targetProgress;
  }

  handleScroll() {
    this.readRawScrollPosition();
  }

  handleResize() {
    this.refreshMetrics();
  }

  update(dt) {
    if (this.locked) {
      this.targetProgress = 0;
      this.smoothedProgress = 0;
      this.treeProgress = 0;
      this.finaleProgress = 0;
      this.heartProgress = 0;
      this.emitIfChanged();
      return 0;
    }

    this.readRawScrollPosition();
    const delta = this.targetProgress - this.smoothedProgress;

    if (Math.abs(delta) <= SCROLL_CONFIG.SNAP_EPSILON || dt <= 0) {
      this.smoothedProgress = this.targetProgress;
    } else {
      const rate = this.reducedMotion
        ? SCROLL_CONFIG.REDUCED_MOTION_SMOOTHING_RATE
        : SCROLL_CONFIG.SMOOTHING_RATE;
      const alpha = 1 - Math.exp(-rate * dt);
      this.smoothedProgress = clampUnit(this.smoothedProgress + delta * alpha);
    }

    this.updateDerivedPhases();
    this.emitIfChanged();
    return this.smoothedProgress;
  }

  emitIfChanged() {
    if (Math.abs(this.smoothedProgress - this.lastEmittedProgress) < 0.0005) {
      return;
    }
    this.lastEmittedProgress = this.smoothedProgress;
    for (const listener of this.listeners) {
      listener(
        this.smoothedProgress,
        this.treeProgress,
        this.finaleProgress,
        this.heartProgress
      );
    }
    if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(
        new CustomEvent(EVENTS.SCROLL_PROGRESS, {
          detail: {
            progress: this.smoothedProgress,
            treeProgress: this.treeProgress,
            finaleProgress: this.finaleProgress,
            heartProgress: this.heartProgress
          }
        })
      );
    }
  }

  getProgress() {
    return this.smoothedProgress;
  }

  getTreeProgress() {
    return this.treeProgress;
  }

  getFinaleProgress() {
    return this.finaleProgress;
  }

  getHeartProgress() {
    return this.heartProgress;
  }

  getTargetProgress() {
    return this.targetProgress;
  }
}
