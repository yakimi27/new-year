import { DOM_IDS, EVENTS, FINALE_CONFIG, UI_COPY_UK } from "./config.js";
import { EntryParallax3D } from "./entry-3d.js";

const VOWELS_OPEN = new Set([
  "а",
  "о",
  "у",
  "я",
  "ю",
  "А",
  "О",
  "У",
  "Я",
  "Ю"
]);

const VOWELS_MID = new Set([
  "е",
  "є",
  "и",
  "і",
  "ї",
  "Е",
  "Є",
  "И",
  "І",
  "Ї"
]);

const PUNCT_PAUSE = new Set([",", "!", ".", "?", "—", ":"]);

export class SantaSpeechUiController {
  constructor({ santa3D, requestRender }) {
    this.santa3D = santa3D || null;
    this.requestRender =
      typeof requestRender === "function" ? requestRender : () => {};

    this.bubbleEl = document.getElementById(DOM_IDS.SANTA_BUBBLE);
    this.textEl = document.getElementById(DOM_IDS.SANTA_SPEECH_TEXT);
    this.scrollHintEl = document.getElementById("santa-scroll-hint");
    this.statusEl = document.getElementById(DOM_IDS.SANTA_SPEECH_STATUS);

    this.fullText = UI_COPY_UK.SANTA_SPEECH_TEXT;
    this.reducedMotion = false;
    this.finaleProgress = 0;
    this.heartProgress = 0;

    this.isVisible = false;
    this.hasCompletedOnce = false;
    this.hasDispatchedDone = false;
    this.isTyping = false;
    this.typedLength = 0;
    this.nextCharTimer = 0;
    this.mouthHoldTimer = 0;
    this.mouthPulseTarget = 0;

    this.parallax = new EntryParallax3D({
      modalId: DOM_IDS.SANTA_BUBBLE,
      cardId: DOM_IDS.SANTA_CARD_3D,
      shadowId: DOM_IDS.SANTA_SHADOW_FRAME,
      backLayerId: DOM_IDS.SANTA_AMBIENT_BACK,
      frontLayerId: DOM_IDS.SANTA_AMBIENT_FRONT,
      emblemWrapId: null,
      canvasId: null,
      autoStart: false
    });

    if (this.scrollHintEl) {
      this.scrollHintEl.textContent = UI_COPY_UK.HEART_SCROLL_CUE;
    }
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.parallax) {
      this.parallax.setReducedMotion(this.reducedMotion);
    }
  }

  reset() {
    this.finaleProgress = 0;
    this.heartProgress = 0;
    this.hasCompletedOnce = false;
    this.hasDispatchedDone = false;
    this.isTyping = false;
    this.typedLength = 0;
    this.nextCharTimer = 0;
    this.mouthHoldTimer = 0;
    this.mouthPulseTarget = 0;
    if (this.textEl) {
      this.textEl.textContent = "";
    }
    if (this.scrollHintEl) {
      this.scrollHintEl.hidden = true;
    }
    if (this.santa3D) {
      this.santa3D.setMouthOpen(0);
    }
    this.hideBubble();
  }

  showBubble() {
    if (this.isVisible) {
      return;
    }
    this.isVisible = true;
    if (this.bubbleEl) {
      this.bubbleEl.hidden = false;
      this.bubbleEl.removeAttribute("aria-hidden");
      window.requestAnimationFrame(() => {
        if (this.isVisible && this.bubbleEl) {
          this.bubbleEl.classList.remove("is-hidden");
        }
      });
    }
    if (this.parallax) {
      this.parallax.start();
    }
    if (!this.hasCompletedOnce && !this.isTyping) {
      this.startTyping();
    }
  }

  hideBubble() {
    if (!this.isVisible) {
      return;
    }
    this.isVisible = false;
    this.isTyping = false;
    this.mouthPulseTarget = 0;
    if (this.santa3D) {
      this.santa3D.setMouthOpen(0);
    }
    if (this.parallax) {
      this.parallax.stop();
    }
    if (this.bubbleEl) {
      this.bubbleEl.classList.add("is-hidden");
      this.bubbleEl.setAttribute("aria-hidden", "true");
      this.bubbleEl.hidden = true;
    }
  }

  setFinaleProgress(progress, heartProgress = 0) {
    this.finaleProgress = Math.max(0, Math.min(1, Number(progress) || 0));
    this.heartProgress = Math.max(0, Math.min(1, Number(heartProgress) || 0));
    if (this.heartProgress > 0.08) {
      this.hideBubble();
      return;
    }
    if (this.finaleProgress >= FINALE_CONFIG.SPEECH_TRIGGER_PROGRESS) {
      this.showBubble();
    } else if (this.finaleProgress < FINALE_CONFIG.SPEECH_HIDE_PROGRESS) {
      this.hideBubble();
    }
  }

  finishSpeech() {
    this.isTyping = false;
    this.hasCompletedOnce = true;
    this.mouthPulseTarget = 0;
    if (this.santa3D) {
      this.santa3D.setMouthOpen(0);
    }
    if (this.scrollHintEl) {
      this.scrollHintEl.hidden = false;
    }
    if (!this.hasDispatchedDone) {
      this.hasDispatchedDone = true;
      if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
        window.dispatchEvent(new CustomEvent(EVENTS.SANTA_SPEECH_DONE));
      }
    }
  }

  startTyping() {
    this.typedLength = 0;
    this.nextCharTimer = 0.08;
    this.mouthHoldTimer = 0;
    this.mouthPulseTarget = 0;
    this.isTyping = true;
    if (this.textEl) {
      this.textEl.textContent = "";
    }
    if (this.scrollHintEl) {
      this.scrollHintEl.hidden = true;
    }
    if (this.statusEl) {
      this.statusEl.textContent = UI_COPY_UK.SANTA_SPEAKER_TAG;
    }

    if (this.reducedMotion) {
      this.typedLength = this.fullText.length;
      if (this.textEl) {
        this.textEl.textContent = this.fullText;
      }
      this.finishSpeech();
    }
  }

  computeMouthForChar(ch) {
    if (ch === " " || PUNCT_PAUSE.has(ch)) {
      return 0.0;
    }
    if (VOWELS_OPEN.has(ch)) {
      return 0.95;
    }
    if (VOWELS_MID.has(ch)) {
      return 0.68;
    }
    return 0.34;
  }

  update(dt) {
    if (!this.isVisible || !this.isTyping || dt <= 0) {
      if (this.santa3D && !this.isTyping) {
        this.santa3D.setMouthOpen(0);
      }
      return;
    }

    this.nextCharTimer -= dt;
    while (this.nextCharTimer <= 0 && this.typedLength < this.fullText.length) {
      const ch = this.fullText.charAt(this.typedLength);
      this.typedLength += 1;

      if (this.textEl) {
        this.textEl.textContent = this.fullText.slice(0, this.typedLength);
      }

      this.mouthPulseTarget = this.computeMouthForChar(ch);
      this.mouthHoldTimer = 0.055;

      if (PUNCT_PAUSE.has(ch)) {
        this.nextCharTimer += FINALE_CONFIG.PUNCT_PAUSE_SEC;
      } else if (ch === " ") {
        this.nextCharTimer += FINALE_CONFIG.SPACE_INTERVAL_SEC;
      } else {
        this.nextCharTimer += FINALE_CONFIG.CHAR_INTERVAL_SEC;
      }
    }

    if (this.mouthHoldTimer > 0) {
      this.mouthHoldTimer -= dt;
      if (this.mouthHoldTimer <= 0) {
        this.mouthPulseTarget *= 0.25;
      }
    }

    if (this.santa3D) {
      this.santa3D.setMouthOpen(this.mouthPulseTarget);
    }

    if (this.typedLength >= this.fullText.length) {
      this.finishSpeech();
    }
  }
}