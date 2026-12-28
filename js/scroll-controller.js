import { DOM_IDS, EVENTS, SCROLL_CONFIG } from "./config.js";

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
    this.reducedMotion = false;
    this.maxScrollPx = 1;
    this.targetProgress = 0;
    this.smoothedProgress = 0;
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
    if (!this.locked) {
      this.readRawScrollPosition();
    }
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

    this.emitIfChanged();
    return this.smoothedProgress;
  }

  emitIfChanged() {
    if (Math.abs(this.smoothedProgress - this.lastEmittedProgress) < 0.0005) {
      return;
    }
    this.lastEmittedProgress = this.smoothedProgress;
    for (const listener of this.listeners) {
      listener(this.smoothedProgress);
    }
    if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(
        new CustomEvent(EVENTS.SCROLL_PROGRESS, {
          detail: { progress: this.smoothedProgress }
        })
      );
    }
  }

  getProgress() {
    return this.smoothedProgress;
  }

  getTargetProgress() {
    return this.targetProgress;
  }
}
