import { DOM_IDS, EVENTS, UI_COPY_UK } from "./config.js";
import { hasValidVisitorLetters, resolveVisitorProfile } from "./visitor.js";

const appState = {
  visitor: null,
  isEntryOpen: true,
  isScrollLocked: true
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

export function setPageScrollLocked(locked) {
  appState.isScrollLocked = Boolean(locked);
  const scrollTrack = document.getElementById(DOM_IDS.SCROLL_TRACK);
  document.documentElement.classList.toggle("is-scroll-locked", appState.isScrollLocked);
  document.body.classList.toggle("is-scroll-locked", appState.isScrollLocked);
  if (scrollTrack) {
    scrollTrack.classList.toggle("is-locked", appState.isScrollLocked);
  }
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

function updateStageStatusBadge(visitorProfile) {
  const badgeEl = document.getElementById(DOM_IDS.STAGE_STATUS_BADGE);
  if (!badgeEl || !visitorProfile) {
    return;
  }
  badgeEl.textContent = `${UI_COPY_UK.STAGE_READY_PREFIX}${visitorProfile.displayName}${UI_COPY_UK.STAGE_READY_SUFFIX}`;
  badgeEl.hidden = false;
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
    updateStageStatusBadge(visitorProfile);
    notifyVisitorEntered(visitorProfile);
  });
}

initEntryModal();
