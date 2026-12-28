# Task 03 — ASCII 2026 -> 2027 Morph, iOS 27 Siri Blast & Greeting

## Objective

Create the cinematic post-entry ASCII intro sequence: `2026` materializes amidst falling snow, `6` transforms into `7` (`2027`), an iOS 27 Siri-inspired radial shockwave + iridescent liquid-glass perimeter edge glow sweeps across the entire screen, and the full-screen Ukrainian greeting `"Вітаю з новим роком!"` appears during the blast.

## Prerequisites

- Task 01 and Task 02 completed.
- Review Section 2 of [docs/architecture-and-optimization.md](../../docs/architecture-and-optimization.md).
- Zero comments allowed anywhere in `.html`, `.css`, or `.js`.

## Files to Create / Modify

- `css/siri-aura.css`
- `js/intro-sequence.js`
- `js/config.js`
- `js/main.js`

## Implementation Checklist

- [ ] Design crisp multi-line block ASCII glyphs (`7-11` rows tall, responsive to mobile column count) for digits `2`, `0`, `6`, and `7`.
- [ ] Implement the staged intro timeline in `js/intro-sequence.js` triggered right after the visitor submits their name:
  1. **Snow Prelude (`~1.0s`)**: ASCII snow falls smoothly into the dark terminal sky.
  2. **`2026` Reveal (`~1.4s`)**: Large centered ASCII `2026` fades/types onto the character grid.
  3. **`6 -> 7` Charge & Morph (`~0.8s`)**: The digit `6` glitches/compresses through high-density ASCII sparks (`#`, `@`, `*`, `%`) and snaps into a glowing `7` (`2027`).
  4. **iOS 27 Siri Shockwave & Perimeter Aura (`~2.2s`, Pure Black + Zero Purple Gradients)**:
     - Emit an expanding radial shockwave from the `7` glyph across the entire `(cols x rows)` grid against pure `#000000` black using **non-purple festive winter light hues** (frost white `#f2f5f3`, warm champagne gold `#d8b973`, soft ice silver `#b8ced9`, warm candle amber `#d49553`, pine green `#548262` — **never purple, violet, or neon magenta**) and ASCII wave density glyphs (`@`, `#`, `*`, `+`, `:`, `.`) plus an animated ASCII border ripple along the outermost viewport cells.
     - Synchronize `#siri-edge-aura` in `css/siri-aura.css` using GPU-only `transform` and `opacity` animations on a masked warm-gold / frost-white / amber perimeter border shimmer wrapping all four edges of the `#000000` viewport (strictly zero purple gradients).
  5. **Full-Screen Greeting Reveal**: At peak blast expansion, materialize `"Вітаю з новим роком!"` boldly across the full screen (auto-fitting single or multi-line layout on narrow mobile screens, optionally accompanied by a personalized sub-line or smoothly holding center stage).
  6. **Scroll Unlock**: Once the blast settles into a soft ambient shimmer, unlock `#scroll-track` (`height: 450dvh`) and display an unobtrusive ASCII Ukrainian scroll cue at the bottom (e.g., `[ v ГОРТАЙ ВНИЗ v ]`).

## Acceptance Criteria

- Transition from `2026` to `2027` clearly highlights `6` changing to `7` and triggers an unmistakable Siri-like radial explosion + glowing iridescent screen-edge effect.
- `"Вітаю з новим роком!"` appears prominently across the screen during the blast and remains legible on `360px`-wide phones as well as desktop monitors.
- No animated CSS `filter: blur()` repaints occur during the shockwave (compositor `transform`/`opacity` only).
- `verify-clean.ps1` passes with zero errors.

## Recommended Commits

- `feat(siri): add gpu-composited siri liquid perimeter aura styles`
- `feat(intro): implement 2026 to 2027 ascii morph and shockwave greeting`
- `docs(tasks): mark task 03 checklist complete`
