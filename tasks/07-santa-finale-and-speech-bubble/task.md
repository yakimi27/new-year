# Task 07 — 3D ASCII Santa (Дід Мороз) Finale & Parallax Speech Bubble

## Objective

After the visitor opens all interactive gifts beneath the Christmas tree and closes the last wish modal, unlock an extra scroll finale. Scrolling forward fades the 3D tree into `#000000` darkness, reveals a 3D ASCII **Дід Мороз** head tracking the cursor with both head rotation and eye gaze, and displays a matching 3D parallax ASCII speech bubble while his lips animate in sync with the Ukrainian message from Артем:

`"Щасливого нового року! Я, тобто Артем, щиро і від душі бажаю тобі тільки найкращого!"`

## Prerequisites

- Tasks 01–05 completed.
- Read [AGENTS.md](../../AGENTS.md) and [docs/architecture-and-optimization.md](../../docs/architecture-and-optimization.md).
- Zero comments allowed anywhere in `.html`, `.css`, or `.js`.
- Pure `#000000` background, printable 7-bit ASCII visuals, and strictly zero purple/violet/magenta colors.

## Files to Create / Modify

- `js/config.js`
- `js/santa-3d.js` *(new)*
- `js/santa-ui.js` *(new)*
- `js/tree-3d.js`
- `js/gifts-ui.js`
- `js/scroll-controller.js`
- `js/main.js`
- `index.html`
- `css/base.css`
- `css/modals.css`

## Implementation Checklist

- [x] Add finale constants, palette material ramps, and Ukrainian copy in `js/config.js`:
  - Add `EVENTS.FINALE_UNLOCKED` and `FINALE_CONFIG` (scroll track expansion heights, tree fade range, head emerge range, speech trigger threshold, head yaw/pitch limits, pupil offset limits, and typewriter timing).
  - Add `UI_COPY_UK.SANTA_SPEECH_TEXT` with the exact phrase `"Щасливого нового року! Я, тобто Артем, щиро і від душі бажаю тобі тільки найкращого!"`, `UI_COPY_UK.FINALE_SCROLL_CUE`, and `UI_COPY_UK.SANTA_REPLAY_LABEL`.
  - Add warm, non-purple material shade ramps for Santa's skin, muted cranberry hat, frost-white beard/fur trim, and rosy cheeks.
- [x] Extend scroll gating and phase remapping in `js/scroll-controller.js` and `css/base.css`:
  - Keep `#scroll-track` at `450dvh` (`treeProgress` in `[0.0, 1.0]`) until all gifts have been opened and the final wish modal closes.
  - On unlock, apply `.has-finale` (`680dvh`), call `refreshMetrics()`, and preserve current `scrollY` so the tree does not jump visually.
  - Compute derived `treeProgress` (`0..450dvh`) and `finaleProgress` (`450..680dvh`) cleanly so scrolling back up reverses the transition and restores the tree and gifts.
- [x] Add organic tree fade-away and gift hotspot gating in `js/tree-3d.js` and `js/gifts-ui.js`:
  - Add `setFadeFactor(alpha)` on `AsciiTree3D` to dim luminance and dissolve cells deterministically into `#000000` across `finaleProgress` `0.00–0.35`, skipping rendering once `alpha <= 0.02`.
  - Add `hasOpenedAllGifts()` on `GiftsUiController`, show the Ukrainian finale scroll cue after the last wish modal closes, and hide/disable gift hotspots whenever `finaleProgress > 0.05`.
- [x] Create `js/santa-3d.js` (strictly comment-free!) implementing `SantaHead3D`:
  - Build a parametric 3D ASCII head mesh rendered onto `AsciiGridRenderer` with Phong shading: face ovoid, drooped cranberry hat with fur brim and pom-pom, bushy eyebrows, nose, rosy cheeks, layered mustache and beard, eye sockets with movable pupils, and an articulated lower lip / mouth cavity.
  - Drive emergence from darkness (`finaleProgress` `0.30–0.75`) by scaling lighting intensity and slightly advancing depth toward the camera.
  - Smoothly damp head `yaw`/`pitch` toward normalized cursor coordinates `(targetX, targetY)` and shift pupils further so Santa visibly looks at the cursor (with gentle idle gaze on touch/mobile).
  - Animate `mouthOpen` (`0.0–1.0`) smoothly from the speech controller while text is being spoken.
- [x] Create `js/santa-ui.js`, update `index.html`, and style `#santa-bubble` in `css/modals.css`:
  - Reuse the 3D ASCII parallax frame (`.ascii-window-3d`, bevel roof/floor, double `|+===+|` / `||` rails, ambient layers, and `EntryParallax3D`) with a pure-ASCII pointer tail aimed toward Santa's mouth.
  - Keep `#santa-bubble` non-blocking outside the bubble box so cursor tracking continues across the whole viewport.
  - Implement safe `textContent` typewriter playback starting at `finaleProgress >= 0.70`, driving `mouthOpen` wider on Ukrainian vowels (`а, о, у, е, є, и, і, ї, я, ю`) and closing briefly on spaces/punctuation and on completion.
  - Add a subtle ASCII `[ ПОВТОРИТИ ]` button once speech completes to replay the message and lip animation.
  - Ensure responsive layout: desktop side/below placement without obscuring Santa's face, and compact mobile portrait (`< 600px`) layout above `env(safe-area-inset-bottom)`.
- [x] Wire finale orchestration and accessibility guards in `js/main.js`:
  - Listen for `EVENTS.WISH_MODAL_CLOSED` when `giftsUi.hasOpenedAllGifts()` to unlock the finale scroll track once.
  - Forward pointer coordinates to `santa3D`, call `setReducedMotion()` on `santa3D` and `santaUi`, and keep full-page `verify-clean.ps1` compliance.

## Acceptance Criteria

- Before all 3 gifts are opened, the page cannot scroll past the fully assembled tree.
- After opening all 3 gifts and closing the final wish modal, a subtle Ukrainian scroll cue appears and scrolling down smoothly fades the tree into `#000000`.
- The 3D ASCII Дід Мороз head emerges from darkness, tracks the mouse cursor smoothly with both head tilt and eye pupils, and reverses cleanly when scrolling back up.
- At the end of the scroll, the 3D parallax ASCII speech bubble appears and types `"Щасливого нового року! Я, тобто Артем, щиро і від душі бажаю тобі тільки найкращого!"` while Santa's lips move in sync.
- Under `prefers-reduced-motion: reduce`, transitions remain readable and lip/parallax motion is calmed.
- `verify-clean.ps1` passes with zero errors (zero comments, zero purple/violet colors, pure HTML/CSS/JS).

## Recommended Commits

- `feat(santa): add 3d ascii santa head with gaze tracking and lip animation`
- `feat(finale): add scroll unlock after opening all gifts and tree fade out`
- `feat(finale): add parallax speech bubble with synchronized ukrainian message`
- `docs(tasks): mark task 07 checklist complete`
