import {
  ACTIVE_TREE_DETAIL_MODE,
  DOM_IDS,
  EVENTS,
  FINALE_CONFIG,
  FRAME_CONFIG,
  GIFT_UI_CONFIG,
  HEART_CONFIG,
  INTRO_CONFIG,
  TREE_DETAIL_MODES,
  UI_COPY_UK
} from "./config.js";
import { EntryParallax3D } from "./entry-3d.js";
import { GiftsUiController } from "./gifts-ui.js";
import { AsciiGridRenderer } from "./grid-renderer.js";
import { HeartFinale3D } from "./heart-3d.js";
import { IntroSequence } from "./intro-sequence.js";
import { SantaHead3D } from "./santa-3d.js";
import { SantaSpeechUiController } from "./santa-ui.js";
import { ScrollController } from "./scroll-controller.js";
import { AsciiSnowfall } from "./snow.js";
import { AsciiTree3D } from "./tree-3d.js";
import { hasValidVisitorLetters, resolveVisitorProfile } from "./visitor.js";

function computeSmoothFade(edge0, edge1, x) {
  if (edge1 <= edge0) {
    return x < edge0 ? 0 : 1;
  }
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const frameMonitor = {
  samples: new Float32Array(FRAME_CONFIG.ROLLING_WINDOW_FRAMES),
  sumMs: 0,
  writeIndex: 0,
  sampleCount: 0,
  warmupRemaining: FRAME_CONFIG.WARMUP_FRAMES,
  overBudgetStreak: 0,
  rollingAvgMs: 16.67,
  snowScaledDown: false
};

function resetFrameMonitorWarmup() {
  frameMonitor.warmupRemaining = FRAME_CONFIG.WARMUP_FRAMES;
  frameMonitor.overBudgetStreak = 0;
}

function recordFrameDeltaMs(rawDeltaMs) {
  if (
    frameMonitor.snowScaledDown ||
    rawDeltaMs <= 0 ||
    rawDeltaMs > FRAME_CONFIG.MAX_MONITORED_DELTA_MS
  ) {
    return;
  }
  if (frameMonitor.warmupRemaining > 0) {
    frameMonitor.warmupRemaining -= 1;
    return;
  }

  const clampedMs = Math.min(rawDeltaMs, FRAME_CONFIG.CLAMPED_SAMPLE_DELTA_MS);
  const cap = FRAME_CONFIG.ROLLING_WINDOW_FRAMES;
  const idx = frameMonitor.writeIndex;

  if (frameMonitor.sampleCount === cap) {
    frameMonitor.sumMs -= frameMonitor.samples[idx];
  } else {
    frameMonitor.sampleCount += 1;
  }

  frameMonitor.samples[idx] = clampedMs;
  frameMonitor.sumMs += clampedMs;
  frameMonitor.writeIndex = (idx + 1) % cap;
  frameMonitor.rollingAvgMs = frameMonitor.sumMs / frameMonitor.sampleCount;

  if (frameMonitor.sampleCount < cap) {
    return;
  }

  if (frameMonitor.rollingAvgMs > FRAME_CONFIG.SUSTAINED_FRAME_BUDGET_MS) {
    frameMonitor.overBudgetStreak += 1;
    if (
      frameMonitor.overBudgetStreak >= FRAME_CONFIG.OVER_BUDGET_TRIGGER_FRAMES
    ) {
      frameMonitor.snowScaledDown = true;
      if (appState.snowfall) {
        appState.snowfall.setBudgetScale(FRAME_CONFIG.ADAPTIVE_SNOW_SCALE);
      }
    }
  } else if (frameMonitor.overBudgetStreak > 0) {
    frameMonitor.overBudgetStreak = Math.max(
      0,
      frameMonitor.overBudgetStreak - 2
    );
  }
}

export function isAdaptiveSnowReduced() {
  return frameMonitor.snowScaledDown;
}

export function getRollingFrameTimeMs() {
  return frameMonitor.rollingAvgMs;
}

const appState = {
  visitor: null,
  isEntryOpen: true,
  isScrollLocked: true,
  isFinaleUnlocked: false,
  isHeartUnlocked: false,
  isSceneActive: false,
  detailMode: ACTIVE_TREE_DETAIL_MODE,
  rafId: 0,
  lastFrameTime: 0,
  entryParallax: null,
  gridRenderer: null,
  snowfall: null,
  introSequence: null,
  scrollController: null,
  tree3D: null,
  giftsUi: null,
  santa3D: null,
  santaUi: null,
  heart3D: null
};

const visitorListeners = new Set();

export function onVisitorEntered(listener) {
  if (typeof listener === "function") {
    visitorListeners.add(listener);
  }
  return () => {
    visitorListeners.delete(listener);
  };
}

export function getActiveVisitor() {
  return appState.visitor;
}

export function getGridRenderer() {
  return appState.gridRenderer;
}

export function getSnowfall() {
  return appState.snowfall;
}

export function getIntroSequence() {
  return appState.introSequence;
}

export function getScrollController() {
  return appState.scrollController;
}

export function getTree3D() {
  return appState.tree3D;
}

export function getGiftsUi() {
  return appState.giftsUi;
}

export function getSanta3D() {
  return appState.santa3D;
}

export function getSantaUi() {
  return appState.santaUi;
}

export function getHeart3D() {
  return appState.heart3D;
}

export function getTreeDetailMode() {
  return appState.detailMode;
}

export function setTreeDetailMode(mode) {
  const normalized =
    mode === TREE_DETAIL_MODES.STANDARD
      ? TREE_DETAIL_MODES.STANDARD
      : TREE_DETAIL_MODES.ULTRA;
  appState.detailMode = normalized;

  if (appState.gridRenderer) {
    appState.gridRenderer.setDetailMode(normalized);
  }
  if (appState.tree3D) {
    appState.tree3D.setDetailMode(normalized);
  }
  if (appState.snowfall && appState.gridRenderer) {
    appState.snowfall.syncGridSize(
      appState.gridRenderer.cols,
      appState.gridRenderer.rows
    );
  }

  renderSceneFrame();

  if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
    window.dispatchEvent(
      new CustomEvent(EVENTS.DETAIL_MODE_CHANGED, {
        detail: { mode: normalized }
      })
    );
  }
  return normalized;
}

export function setPageScrollLocked(locked) {
  appState.isScrollLocked = Boolean(locked);
  if (appState.scrollController) {
    appState.scrollController.setLocked(appState.isScrollLocked);
    return;
  }
  const scrollTrack = document.getElementById(DOM_IDS.SCROLL_TRACK);
  document.documentElement.classList.toggle("is-scroll-locked", appState.isScrollLocked);
  document.body.classList.toggle("is-scroll-locked", appState.isScrollLocked);
  if (scrollTrack) {
    scrollTrack.classList.toggle("is-locked", appState.isScrollLocked);
  }
}

function renderSceneFrame() {
  const renderer = appState.gridRenderer;
  const snowfall = appState.snowfall;
  const intro = appState.introSequence;
  const tree = appState.tree3D;
  if (!renderer) {
    return;
  }

  renderer.clear();
  if (appState.isSceneActive) {
    if (tree) {
      tree.render(renderer);
    }
    if (appState.santa3D) {
      appState.santa3D.render(renderer);
    }
    if (appState.heart3D) {
      appState.heart3D.render(renderer);
    }
    if (appState.giftsUi) {
      appState.giftsUi.render(renderer);
      appState.giftsUi.syncHotspots();
    }
    if (snowfall) {
      snowfall.render(renderer);
    }
    if (intro) {
      intro.render(renderer);
    }
  }
  renderer.render();
}

function stepAnimationFrame(timestamp) {
  appState.rafId = 0;
  if (!appState.isSceneActive || document.hidden) {
    return;
  }

  let dt = FRAME_CONFIG.INITIAL_DELTA_SECONDS;
  if (appState.lastFrameTime > 0) {
    const rawDeltaMs = Math.max(0, timestamp - appState.lastFrameTime);
    recordFrameDeltaMs(rawDeltaMs);
    const elapsedSeconds = rawDeltaMs * 0.001;
    dt = Math.min(elapsedSeconds, FRAME_CONFIG.MAX_DELTA_SECONDS);
  }
  appState.lastFrameTime = timestamp;

  if (appState.scrollController) {
    appState.scrollController.update(dt);
  }
  const treeProgress = appState.scrollController
    ? appState.scrollController.getTreeProgress()
    : 0;
  const finaleProgress = appState.scrollController
    ? appState.scrollController.getFinaleProgress()
    : 0;
  const heartProgress = appState.scrollController
    ? appState.scrollController.getHeartProgress()
    : 0;
  const treeFadeAlpha =
    1 -
    computeSmoothFade(
      FINALE_CONFIG.TREE_FADE_START,
      FINALE_CONFIG.TREE_FADE_END,
      finaleProgress
    );
  const santaFadeAlpha =
    1 -
    computeSmoothFade(
      HEART_CONFIG.SANTA_FADE_START,
      HEART_CONFIG.SANTA_FADE_END,
      heartProgress
    );

  if (appState.introSequence) {
    appState.introSequence.setScrollProgress(treeProgress);
  }
  if (appState.tree3D) {
    appState.tree3D.setScrollProgress(treeProgress);
    appState.tree3D.setFadeFactor(treeFadeAlpha);
    appState.tree3D.update(dt);
  }
  if (appState.giftsUi) {
    appState.giftsUi.setScrollProgress(treeProgress);
    appState.giftsUi.setFinaleProgress(finaleProgress);
    appState.giftsUi.update(dt);
  }
  if (appState.santaUi) {
    appState.santaUi.setFinaleProgress(finaleProgress, heartProgress);
    appState.santaUi.update(dt);
  }
  if (appState.santa3D) {
    appState.santa3D.setFinaleProgress(finaleProgress);
    appState.santa3D.setFadeFactor(santaFadeAlpha);
    appState.santa3D.update(dt);
  }
  if (appState.heart3D) {
    appState.heart3D.setHeartProgress(heartProgress);
    appState.heart3D.update(dt);
  }
  if (appState.snowfall) {
    appState.snowfall.update(dt);
  }
  if (appState.introSequence) {
    appState.introSequence.update(dt);
  }

  renderSceneFrame();

  appState.rafId = window.requestAnimationFrame(stepAnimationFrame);
}

function startSceneLoop() {
  appState.isSceneActive = true;
  if (document.hidden || appState.rafId !== 0) {
    return;
  }
  appState.lastFrameTime = 0;
  resetFrameMonitorWarmup();
  appState.rafId = window.requestAnimationFrame(stepAnimationFrame);
}

function pauseSceneLoop() {
  if (appState.rafId !== 0) {
    window.cancelAnimationFrame(appState.rafId);
    appState.rafId = 0;
  }
  appState.lastFrameTime = 0;
}

function handleViewportResize() {
  const renderer = appState.gridRenderer;
  if (!renderer) {
    return;
  }
  if (appState.scrollController) {
    appState.scrollController.refreshMetrics();
  }
  const didResize = renderer.resize();
  if (!didResize) {
    return;
  }
  resetFrameMonitorWarmup();
  if (appState.snowfall) {
    appState.snowfall.syncGridSize(renderer.cols, renderer.rows);
  }
  renderSceneFrame();
}

function handleIntroScrollUnlock() {
  setPageScrollLocked(false);
  window.dispatchEvent(new CustomEvent(EVENTS.INTRO_UNLOCKED));
}

function bindStagePointerParallax() {
  const updatePointer = (clientX, clientY) => {
    const vw = Math.max(1, window.innerWidth || 1);
    const vh = Math.max(1, window.innerHeight || 1);
    const normX = ((clientX / vw) - 0.5) * 2;
    const normY = ((clientY / vh) - 0.5) * 2;
    if (appState.introSequence) {
      appState.introSequence.setPointerPosition(normX, normY);
    }
    if (appState.santa3D) {
      appState.santa3D.setPointerPosition(normX, normY);
    }
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      updatePointer(event.clientX, event.clientY);
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerleave",
    () => {
      if (appState.introSequence) {
        appState.introSequence.resetPointerPosition();
      }
      if (appState.santa3D) {
        appState.santa3D.resetPointerPosition();
      }
    },
    { passive: true }
  );
}

function bindMotionAndVisibilityWatchers() {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseSceneLoop();
    } else if (appState.isSceneActive) {
      startSceneLoop();
    }
  });

  if (typeof window.matchMedia === "function") {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotionPreference = () => {
      const reduced = motionQuery.matches;
      if (appState.entryParallax) {
        appState.entryParallax.setReducedMotion(reduced);
      }
      if (appState.snowfall) {
        appState.snowfall.setReducedMotion(reduced);
      }
      if (appState.introSequence) {
        appState.introSequence.setReducedMotion(reduced);
      }
      if (appState.scrollController) {
        appState.scrollController.setReducedMotion(reduced);
      }
      if (appState.tree3D) {
        appState.tree3D.setReducedMotion(reduced);
      }
      if (appState.giftsUi) {
        appState.giftsUi.setReducedMotion(reduced);
      }
      if (appState.santa3D) {
        appState.santa3D.setReducedMotion(reduced);
      }
      if (appState.santaUi) {
        appState.santaUi.setReducedMotion(reduced);
      }
      if (appState.heart3D) {
        appState.heart3D.setReducedMotion(reduced);
      }
      renderSceneFrame();
    };
    syncMotionPreference();
    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", syncMotionPreference);
    } else if (typeof motionQuery.addListener === "function") {
      motionQuery.addListener(syncMotionPreference);
    }
  }
}

function bindHeartInteraction(canvasEl) {
  if (!canvasEl) {
    return;
  }

  const isPointOnHeart = (clientX, clientY) => {
    const renderer = appState.gridRenderer;
    const heart = appState.heart3D;
    if (!renderer || !heart || !heart.isInteractive()) {
      return false;
    }
    const direct = renderer.clientToGrid(clientX, clientY);
    if (direct.hitId === HEART_CONFIG.HIT_ID) {
      return true;
    }
    const b = heart.getBounds();
    if (!b.visible) {
      return false;
    }
    const padCols = 4;
    const padRows = 3;
    return (
      direct.col >= b.minCol - padCols &&
      direct.col <= b.maxCol + padCols &&
      direct.row >= b.minRow - padRows &&
      direct.row <= b.maxRow + padRows
    );
  };

  canvasEl.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch" || !appState.heart3D) {
        return;
      }
      const hit = isPointOnHeart(event.clientX, event.clientY);
      appState.heart3D.setHovered(hit);
      canvasEl.classList.toggle("has-heart-hover", hit);
    },
    { passive: true }
  );

  canvasEl.addEventListener("pointerleave", () => {
    if (appState.heart3D) {
      appState.heart3D.setHovered(false);
    }
    canvasEl.classList.remove("has-heart-hover");
  });

  canvasEl.addEventListener("click", (event) => {
    if (!appState.heart3D || !appState.heart3D.isInteractive()) {
      return;
    }
    if (isPointOnHeart(event.clientX, event.clientY)) {
      appState.heart3D.advanceShape();
      renderSceneFrame();
    }
  });
}

function bindSevenInteraction(canvasEl) {
  if (!canvasEl) {
    return;
  }

  const probeSevenHit = (clientX, clientY) => {
    const renderer = appState.gridRenderer;
    const intro = appState.introSequence;
    if (!renderer || !intro || !intro.isSevenInteractive()) {
      return { hit: false, offsetX: 0 };
    }
    const direct = renderer.clientToGrid(clientX, clientY);
    const b = intro.getSevenBounds();
    const centerCol = (b.minCol + b.maxCol) * 0.5;
    const halfSpan = Math.max(1, (b.maxCol - b.minCol) * 0.5);
    const offsetX = Math.max(-1, Math.min(1, (direct.col - centerCol) / halfSpan));

    if (direct.hitId === INTRO_CONFIG.SEVEN_HIT_ID) {
      return { hit: true, offsetX };
    }
    const minTargetPx = GIFT_UI_CONFIG.MIN_TOUCH_TARGET_PX;
    const spanPxW = (b.maxCol - b.minCol + 1) * Math.max(1, renderer.cellWidthCss);
    const spanPxH = (b.maxRow - b.minRow + 1) * Math.max(1, renderer.cellHeightCss);
    const extraCols = Math.ceil(
      Math.max(0, minTargetPx - spanPxW) * 0.5 / Math.max(1, renderer.cellWidthCss)
    );
    const extraRows = Math.ceil(
      Math.max(0, minTargetPx - spanPxH) * 0.5 / Math.max(1, renderer.cellHeightCss)
    );
    const padCols = Math.max(2, extraCols);
    const padRows = Math.max(2, extraRows);
    const inBox =
      direct.col >= b.minCol - padCols &&
      direct.col <= b.maxCol + padCols &&
      direct.row >= b.minRow - padRows &&
      direct.row <= b.maxRow + padRows;
    return { hit: inBox, offsetX };
  };

  canvasEl.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch" || !appState.introSequence) {
        return;
      }
      const { hit } = probeSevenHit(event.clientX, event.clientY);
      canvasEl.classList.toggle("has-seven-hover", hit);
    },
    { passive: true }
  );

  canvasEl.addEventListener("pointerleave", () => {
    canvasEl.classList.remove("has-seven-hover");
  });

  canvasEl.addEventListener("click", (event) => {
    if (!appState.introSequence || !appState.introSequence.isSevenInteractive()) {
      return;
    }
    const { hit, offsetX } = probeSevenHit(event.clientX, event.clientY);
    if (hit) {
      appState.introSequence.punchSeven(offsetX);
      renderSceneFrame();
    }
  });
}

function initAsciiEngine() {
  const canvasEl = document.getElementById(DOM_IDS.ASCII_STAGE);
  const hotspotsEl = document.getElementById(DOM_IDS.GIFT_HOTSPOTS);
  const stageViewportEl = document.getElementById(DOM_IDS.STAGE_VIEWPORT);
  const scrollTrackEl = document.getElementById(DOM_IDS.SCROLL_TRACK);
  const auraEl = document.getElementById(DOM_IDS.SIRI_EDGE_AURA);
  if (!canvasEl) {
    return;
  }

  const entryParallax = new EntryParallax3D();
  const scrollController = new ScrollController({
    scrollTrackElement: scrollTrackEl
  });
  const renderer = new AsciiGridRenderer(canvasEl, stageViewportEl);
  const tree3D = new AsciiTree3D(appState.detailMode);
  const snowfall = new AsciiSnowfall(tree3D.handleSnowflakeCollision);
  snowfall.syncGridSize(renderer.cols, renderer.rows);

  const introSequence = new IntroSequence({
    auraElement: auraEl,
    onScrollUnlock: handleIntroScrollUnlock
  });

  const giftsUi = new GiftsUiController({
    canvasElement: canvasEl,
    hotspotsContainer: hotspotsEl,
    renderer,
    tree3D,
    getVisitor: getActiveVisitor,
    isInteractive: () => !appState.isEntryOpen && appState.isSceneActive,
    requestRender: renderSceneFrame
  });

  const santa3D = new SantaHead3D();
  const santaUi = new SantaSpeechUiController({
    santa3D,
    requestRender: renderSceneFrame
  });
  const heart3D = new HeartFinale3D();

  appState.entryParallax = entryParallax;
  appState.scrollController = scrollController;
  appState.gridRenderer = renderer;
  appState.tree3D = tree3D;
  appState.snowfall = snowfall;
  appState.introSequence = introSequence;
  appState.giftsUi = giftsUi;
  appState.santa3D = santa3D;
  appState.santaUi = santaUi;
  appState.heart3D = heart3D;

  bindSevenInteraction(canvasEl);
  bindHeartInteraction(canvasEl);

  window.addEventListener(EVENTS.WISH_MODAL_CLOSED, () => {
    if (
      !appState.isFinaleUnlocked &&
      appState.giftsUi &&
      appState.giftsUi.hasOpenedAllGifts()
    ) {
      appState.isFinaleUnlocked = true;
      appState.giftsUi.setFinaleUnlocked(true);
      if (appState.scrollController) {
        appState.scrollController.unlockFinale();
      }
      window.dispatchEvent(new CustomEvent(EVENTS.FINALE_UNLOCKED));
      renderSceneFrame();
    }
  });

  window.addEventListener(EVENTS.SANTA_SPEECH_DONE, () => {
    if (!appState.isHeartUnlocked) {
      appState.isHeartUnlocked = true;
      if (appState.scrollController) {
        appState.scrollController.unlockHeartFinale();
      }
      window.dispatchEvent(new CustomEvent(EVENTS.HEART_UNLOCKED));
      renderSceneFrame();
    }
  });

  window.setTreeDetailMode = setTreeDetailMode;
  window.getTreeDetailMode = getTreeDetailMode;

  bindStagePointerParallax();
  bindMotionAndVisibilityWatchers();

  window.addEventListener("resize", handleViewportResize, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", handleViewportResize, {
      passive: true
    });
  }
  if (typeof window.ResizeObserver === "function" && stageViewportEl) {
    const observer = new window.ResizeObserver(handleViewportResize);
    observer.observe(stageViewportEl);
  }

  renderSceneFrame();
}

function showEntryValidationError(errorEl, inputShell, inputEl, message) {
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }
  if (inputShell) {
    inputShell.classList.add("has-error");
  }
  if (inputEl) {
    inputEl.setAttribute("aria-invalid", "true");
    inputEl.focus();
  }
}

function clearEntryValidationError(errorEl, inputShell, inputEl) {
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
  if (inputShell) {
    inputShell.classList.remove("has-error");
  }
  if (inputEl) {
    inputEl.removeAttribute("aria-invalid");
  }
}

function closeEntryModal(modalEl, inputEl) {
  appState.isEntryOpen = false;
  if (appState.entryParallax) {
    appState.entryParallax.stop();
  }
  if (inputEl) {
    inputEl.blur();
  }
  if (!modalEl) {
    return;
  }
  modalEl.classList.add("is-hidden");
  modalEl.setAttribute("aria-hidden", "true");
  window.setTimeout(() => {
    if (!appState.isEntryOpen) {
      modalEl.hidden = true;
    }
  }, 260);
}

function hideStageStatusBadge() {
  const badgeEl = document.getElementById(DOM_IDS.STAGE_STATUS_BADGE);
  if (badgeEl) {
    badgeEl.hidden = true;
    badgeEl.textContent = "";
  }
}

function notifyVisitorEntered(visitorProfile) {
  for (const listener of visitorListeners) {
    listener(visitorProfile);
  }
  window.dispatchEvent(
    new CustomEvent(EVENTS.VISITOR_ENTERED, {
      detail: visitorProfile
    })
  );
}

function focusInputSafely(inputEl) {
  if (!inputEl) {
    return;
  }
  window.requestAnimationFrame(() => {
    inputEl.focus({ preventScroll: true });
  });
}

function keepEntryFocusContained(modalEl) {
  document.addEventListener("keydown", (event) => {
    if (!appState.isEntryOpen || !modalEl) {
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      return;
    }
    if (event.key !== "Tab") {
      return;
    }
    const focusable = modalEl.querySelectorAll("input:not([disabled]), button:not([disabled])");
    if (focusable.length === 0) {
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

function initEntryModal() {
  const modalEl = document.getElementById(DOM_IDS.ENTRY_MODAL);
  const formEl = document.getElementById(DOM_IDS.ENTRY_FORM);
  const inputShell = document.getElementById(DOM_IDS.ENTRY_INPUT_SHELL);
  const inputEl = document.getElementById(DOM_IDS.VISITOR_NAME_INPUT);
  const errorEl = document.getElementById(DOM_IDS.ENTRY_ERROR);

  setPageScrollLocked(true);

  if (!modalEl || !formEl || !inputEl) {
    return;
  }

  keepEntryFocusContained(modalEl);
  focusInputSafely(inputEl);

  const syncEntryKeyboardScroll = () => {
    if (!appState.isEntryOpen || document.activeElement !== inputEl) {
      return;
    }
    const submitBtn = document.getElementById("entry-submit-btn");
    if (submitBtn && typeof submitBtn.scrollIntoView === "function") {
      submitBtn.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncEntryKeyboardScroll, {
      passive: true
    });
  }

  inputEl.addEventListener("input", () => {
    if (errorEl && !errorEl.hidden && hasValidVisitorLetters(inputEl.value)) {
      clearEntryValidationError(errorEl, inputShell, inputEl);
    }
  });

  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const rawName = inputEl.value;
    const visitorProfile = resolveVisitorProfile(rawName);

    if (!visitorProfile) {
      showEntryValidationError(errorEl, inputShell, inputEl, UI_COPY_UK.EMPTY_NAME_ERROR);
      return;
    }

    clearEntryValidationError(errorEl, inputShell, inputEl);
    appState.visitor = visitorProfile;
    closeEntryModal(modalEl, inputEl);
    hideStageStatusBadge();
    if (appState.snowfall) {
      appState.snowfall.beginGradualStart();
    }
    if (appState.tree3D) {
      appState.tree3D.resetSnowAccumulation();
      appState.tree3D.setFadeFactor(1);
    }
    if (appState.giftsUi) {
      appState.giftsUi.resetOpenedState();
    }
    appState.isFinaleUnlocked = false;
    appState.isHeartUnlocked = false;
    if (appState.scrollController) {
      appState.scrollController.resetFinale();
    }
    if (appState.santaUi) {
      appState.santaUi.reset();
    }
    if (appState.heart3D) {
      appState.heart3D.reset();
    }
    if (appState.introSequence) {
      appState.introSequence.primeMorphAudio();
      appState.introSequence.start(visitorProfile);
    }
    startSceneLoop();
    notifyVisitorEntered(visitorProfile);
  });
}

initAsciiEngine();
initEntryModal();
