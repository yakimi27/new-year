import { DOM_IDS, EVENTS, FRAME_CONFIG, UI_COPY_UK } from "./config.js";
import { AsciiGridRenderer } from "./grid-renderer.js";
import { IntroSequence } from "./intro-sequence.js";
import { AsciiSnowfall } from "./snow.js";
import { hasValidVisitorLetters, resolveVisitorProfile } from "./visitor.js";

const appState = {
  visitor: null,
  isEntryOpen: true,
  isScrollLocked: true,
  isSceneActive: false,
  rafId: 0,
  lastFrameTime: 0,
  gridRenderer: null,
  snowfall: null,
  introSequence: null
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

export function setPageScrollLocked(locked) {
  appState.isScrollLocked = Boolean(locked);
  const scrollTrack = document.getElementById(DOM_IDS.SCROLL_TRACK);
  document.documentElement.classList.toggle("is-scroll-locked", appState.isScrollLocked);
  document.body.classList.toggle("is-scroll-locked", appState.isScrollLocked);
  if (scrollTrack) {
    scrollTrack.classList.toggle("is-locked", appState.isScrollLocked);
  }
}

function readNormalizedScrollProgress() {
  if (appState.isScrollLocked) {
    return 0;
  }
  const scrollTrack = document.getElementById(DOM_IDS.SCROLL_TRACK);
  const viewportHeight = window.innerHeight || 1;
  const trackHeight = scrollTrack
    ? scrollTrack.offsetHeight || document.documentElement.scrollHeight
    : document.documentElement.scrollHeight;
  const maxScroll = Math.max(1, trackHeight - viewportHeight);
  const rawProgress = (window.scrollY || window.pageYOffset || 0) / maxScroll;
  if (rawProgress <= 0) {
    return 0;
  }
  if (rawProgress >= 1) {
    return 1;
  }
  return rawProgress;
}

function syncScrollProgressToScene() {
  if (!appState.introSequence) {
    return;
  }
  appState.introSequence.setScrollProgress(readNormalizedScrollProgress());
}

function renderSceneFrame() {
  const renderer = appState.gridRenderer;
  const snowfall = appState.snowfall;
  const intro = appState.introSequence;
  if (!renderer) {
    return;
  }
  renderer.clear();
  if (appState.isSceneActive) {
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

  syncScrollProgressToScene();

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
      if (appState.snowfall) {
        appState.snowfall.setReducedMotion(reduced);
      }
      if (appState.introSequence) {
        appState.introSequence.setReducedMotion(reduced);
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
  const stageViewportEl = document.getElementById(DOM_IDS.STAGE_VIEWPORT);
  const auraEl = document.getElementById(DOM_IDS.SIRI_EDGE_AURA);
  if (!canvasEl) {
    return;
  }

  const renderer = new AsciiGridRenderer(canvasEl, stageViewportEl);
  const snowfall = new AsciiSnowfall();
  snowfall.syncGridSize(renderer.cols, renderer.rows);

  const introSequence = new IntroSequence({
    auraElement: auraEl,
    onScrollUnlock: handleIntroScrollUnlock
  });

  appState.gridRenderer = renderer;
  appState.snowfall = snowfall;
  appState.introSequence = introSequence;

  bindMotionAndVisibilityWatchers();

  window.addEventListener("scroll", syncScrollProgressToScene, { passive: true });
  window.addEventListener("resize", handleViewportResize, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", handleViewportResize, { passive: true });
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
  }, 230);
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
    if (appState.introSequence) {
      appState.introSequence.start(visitorProfile);
    }
    startSceneLoop();
    notifyVisitorEntered(visitorProfile);
  });
}

initAsciiEngine();
initEntryModal();
