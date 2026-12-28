# Task 04 — Rotating 3D ASCII Christmas Tree, Scroll Assembly & Snow Accumulation

## Objective

Implement the sticky scroll-driven 3D ASCII Christmas tree that slowly rotates continuously around its vertical axis, builds progressively stage-by-stage as the user scrolls down (replacing traditional page scroll movement), places ASCII gifts beneath the tree, and accumulates a thin layer of snow on its branches.

## Prerequisites

- Tasks 01–03 completed.
- Review Sections 3 and 4 of [docs/architecture-and-optimization.md](../../docs/architecture-and-optimization.md).
- Zero comments allowed anywhere in `.html`, `.css`, or `.js`.

## Files to Create / Modify

- `js/scroll-controller.js`
- `js/tree-3d.js`
- `js/snow.js`
- `js/main.js`

## Implementation Checklist

- [ ] Implement `js/scroll-controller.js`:
  - Manage `#scroll-track` (`height: 450dvh`) and `#stage-viewport` (`position: sticky; top: 0; height: 100dvh`).
  - Compute smoothed normalized `scrollProgress` (`0.00` -> `1.00`) from `window.scrollY` via passive scroll listener so both desktop mouse wheel/trackpad and mobile native touch-momentum scrolling drive the scene effortlessly while the viewport stays pinned.
  - Fade/dissolve the `"Вітаю з новим роком!"` blast headline gracefully as `scrollProgress` leaves `0.00` so the center stage clears for the tree.
- [ ] Implement 3D cylindrical/conical ASCII tree geometry & Z-buffered projection in `js/tree-3d.js`:
  - Continuous slow axial rotation (`angleY += rotationSpeed * dt`, ~`0.35 - 0.55 rad/s`).
  - Perspective or orthographic-with-depth projection writing into `charBuffer`, `colorBuffer`, and `zBuffer` with front/back shading luminance glyphs.
  - **Progressive Scroll Assembly Timeline**:
    1. `0.00 - 0.18` (**Trunk**): Cylindrical trunk (`|`, `#`, `H`, `/`, `\`) grows upward from the snowy base.
    2. `0.18 - 0.58` (**Needle Layers**): `5-7` stacked conical branch tiers appear sequentially layer by layer (`*`, `^`, `/`, `\`, `&`, `%`, `+` shaded in pine greens).
    3. `0.58 - 0.80` (**Garland, Baubles & Star**): Spiral 3D garland (`~`, `=`, `:`), colorful ornaments/baubles (`o`, `@`, `0`, `*`), twinkling lights, and the crowning apex ASCII star materialize on the rotating tree.
    4. `0.80 - 1.00` (**Gifts Under the Tree**): `3-4` distinct wrapped ASCII gift boxes (`+---+`, `|[o]|`, `|___|`) with ribbons assemble beneath the lower branches, writing their gift IDs (`1..N`) into `hitBuffer` for Task 05 interactivity.
- [ ] Implement **Thin 3D Snow Accumulation** on the tree:
  - Maintain a bounded tree-local array `snowCap[tierIndex][angleSector]` (max thickness = `1` cell).
  - Connect `js/snow.js` collision detection to exposed upper-surface needle cells of currently assembled tiers: when a falling snowflake lands on an upper branch cell, reset the snowflake to the top of the sky and set the corresponding 3D `snowCap` slot to `1`.
  - Project active `snowCap` slots `1` cell above their parent branch coordinate using bright white snow characters (`.`, `~`, `*`) so the thin layer of accumulated snow rotates naturally in 3D with the tree.

## Acceptance Criteria

- Scrolling down keeps the viewport locked on the ASCII stage while smoothly assembling: trunk -> needle layers one by one -> garland, baubles, and top star -> gifts under the tree.
- The tree rotates smoothly and continuously around its vertical axis at every stage of assembly, both while scrolling and while idle.
- Falling snow gradually forms a delicate, thin rotating white dusting along the upper surfaces of visible tree branches without growing thick or covering up ornaments.
- Works smoothly with native touch swiping on mobile and wheel/scrollbar on desktop.
- `verify-clean.ps1` passes with zero errors.

## Recommended Commits

- `feat(scroll): add sticky viewport scroll progress controller`
- `feat(tree): implement rotating 3d ascii tree with staged scroll assembly`
- `feat(snow): add thin 3d branch snow accumulation on rotating tree`
- `docs(tasks): mark task 04 checklist complete`
