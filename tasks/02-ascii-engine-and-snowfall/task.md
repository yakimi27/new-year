# Task 02 — Canvas ASCII Grid Engine & Snowfall Simulation

## Objective

Implement the high-performance 2D `<canvas>` monospace character-grid renderer with pre-allocated `TypedArray` buffers, pre-rendered colored glyph atlas, responsive `devicePixelRatio` scaling, and continuous ASCII snowfall.

## Prerequisites

- Task 01 completed.
- Zero comments allowed anywhere in `.html`, `.css`, or `.js`.

## Files to Create / Modify

- `js/grid-renderer.js`
- `js/snow.js`
- `js/config.js`
- `js/main.js`

## Implementation Checklist

- [x] Implement `js/grid-renderer.js`:
  - Compute adaptive character cell dimensions and `(cols, rows)` grid resolution from viewport size (`~48-64` cols on mobile portrait `< 600px`, `~90-150` cols on tablet/desktop) scaled sharply by `Math.min(window.devicePixelRatio || 1, 2)`.
  - Pre-render printable ASCII characters (`0x20`–`0x7E`) across the project's indexed color palette onto an offscreen glyph atlas canvas so per-frame drawing blits glyphs with zero text-shaping overhead (plus clean batched `fillText` support for centered Ukrainian Cyrillic banner lines).
  - Pre-allocate reusable `Uint16Array` (`charBuffer`), `Uint8Array` (`colorBuffer`), `Float32Array` (`zBuffer`), and `Uint8Array` (`hitBuffer`) only on initial load and viewport resize — zero per-frame array allocations.
- [x] Implement `js/snow.js`:
  - Fixed-size typed particle pool (`Float32Array` for `x`, `y`, `vy`, `swayPhase`, `depth`, and `Uint16Array` for ASCII glyph codes `.`, `*`, `+`, `'`, `` ` ``).
  - Smooth vertical fall + gentle sinusoidal horizontal wind drift (`dt`-independent).
  - Expose a collision hook (`onSnowflakeCheckCollision(col, row, flakeIndex)`) so Task 04 can intercept snowflakes landing on exposed 3D tree branches.
- [x] Wire `requestAnimationFrame` loop in `js/main.js` with `dt` clamping (`Math.min(dt, 0.05)`) and `visibilitychange` pause/resume so background tabs consume zero CPU/battery.

## Acceptance Criteria

- After submitting a visitor name in `#entry-modal`, smooth multi-depth ASCII snow begins falling across the full viewport at 60 FPS on both desktop and mobile viewports.
- Resizing or rotating the viewport recalculates grid `(cols, rows)` cleanly without distortion or memory leaks.
- `verify-clean.ps1` passes with zero errors.

## Recommended Commits

- `feat(engine): implement canvas glyph atlas and typed array ascii grid`
- `feat(snow): add pooled multi-depth ascii snowfall simulation`
- `docs(tasks): mark task 02 checklist complete`
