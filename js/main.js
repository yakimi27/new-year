import {
  ACTIVE_TREE_DETAIL_MODE,
  DOM_IDS,
  EVENTS,
  FRAME_CONFIG,
  TREE_DETAIL_MODES,
  UI_COPY_UK
} from "./config.js";
import { EntryParallax3D } from "./entry-3d.js";
import { GiftsUiController } from "./gifts-ui.js";
import { AsciiGridRenderer } from "./grid-renderer.js";
import { IntroSequence } from "./intro-sequence.js";
import { ScrollController } from "./scroll-controller.js";
import { AsciiSnowfall } from "./snow.js";
import { AsciiTree3D } from "./tree-3d.js";
import { hasValidVisitorLetters, resolveVisitorProfile } from "./visitor.js";

const appState = {
  visitor: null,
  isEntryOpen: true,
  isScrollLocked: true,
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
  giftsUi: null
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
    const elapsedSeconds = Math.max(0, (timestamp - appState.lastFrameTime) * 0.001);
    dt = Math.min(elapsedSeconds, FRAME_CONFIG.MAX_DELTA_SECONDS);
  }
  appState.lastFrameTime = timestamp;

  const scrollProgress = appState.scrollController
    ? appState.scrollController.update(dt)
    : 0;

  if (appState.introSequence) {
    appState.introSequence.setScrollProgress(scrollProgress);
  }
  if (appState.tree3D) {
    appState.tree3D.setScrollProgress(scrollProgress);
    appState.tree3D.update(dt);
  }
  if (appState.giftsUi) {
    appState.giftsUi.setScrollProgress(scrollProgress);
    appState.giftsUi.update(dt);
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
    if (!appState.introSequence) {
      return;
    }
    const vw = Math.max(1, window.innerWidth || 1);
    const vh = Math.max(1, window.innerHeight || 1);
    const normX = ((clientX / vw) - 0.5) * 2;
    const normY = ((clientY / vh) - 0.5) * 2;
    appState.introSequence.setPointerPosition(normX, normY);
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
    };
    syncMotionPreference();
    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", syncMotionPreference);
    }
  }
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

  appState.entryParallax = entryParallax;
  appState.scrollController = scrollController;
  appState.gridRenderer = renderer;
  appState.tree3D = tree3D;
  appState.snowfall = snowfall;
  appState.introSequence = introSequence;
  appState.giftsUi = giftsUi;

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
    }
    if (appState.giftsUi) {
      appState.giftsUi.resetOpenedState();
    }
    if (appState.introSequence) {
      appState.introSequence.start(visitorProfile);
    }
    startSceneLoop();
    notifyVisitorEntered(visitorProfile);
  });
}

initAsciiEngine();
initEntryModal();
