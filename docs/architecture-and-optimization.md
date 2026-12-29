# Optimization Evaluation & Architectural Blueprint

This document evaluates rendering, scroll-interaction, animation, and mobile optimization strategies within the strict **pure HTML5 + CSS3 + Vanilla JS + 100% ASCII** constraint and defines the chosen architecture for the project.

---

## 1. Rendering Engine Evaluation

The scene requires simultaneous animation of falling ASCII snow, a `2026` -> `2027` morphing banner with an iOS 27 Siri-inspired full-screen shockwave and border aura, `"Вітаю з новим роком!"` full-screen typography, a continuously rotating 3D ASCII Christmas tree assembled via scrolling, thin snow accumulation on branches, and clickable gifts on both desktop and mobile browsers.

| Criteria | Option A: Per-Cell DOM `<span>` Grid | Option B: Single `<pre>` + `innerHTML` Color Tags | Option C (Selected): 2D `<canvas>` Monospace Glyph Atlas + TypedArray Grid |
| :--- | :--- | :--- | :--- |
| **Frame Cost (6,000–10,000 cells)** | ~22–45 ms/frame on mobile (layout + style thrashing) | ~8–18 ms/frame (HTML parser + string GC churn) | **~1.2–3.0 ms/frame** (zero DOM writes, pre-allocated buffers) |
| **Per-Cell Multi-Color Support** | High, but triggers massive DOM recalc | Requires thousands of `<span>` tags per frame | **Native O(1)** via pre-tinted glyph sprite atlas |
| **Garbage Collection Pressure** | Severe | High (new large strings every tick) | **Near Zero** (`Uint16Array`, `Uint8Array`, `Float32Array` reused every frame) |
| **Mobile Battery & Thermal Profile** | Poor (<20 FPS on mid-range phones) | Moderate (frame drops during shockwave) | **Locked 60 FPS** (adaptive 30/60 FPS cap on low-power mobile) |
| **Gift Click / Touch Hit-Testing** | Native DOM events | Manual coordinate mapping | **O(1) Grid Lookup** (`hitBuffer[row * cols + col]`) |

### Selected Choice: Option C — Hybrid 2D `<canvas>` Glyph-Atlas Grid + Semantic ASCII DOM Modals

1. **Primary Scene Stage (`<canvas id="ascii-stage">`)**:
   - Discrete character grid of `cols x rows` derived from `window.innerWidth`, `window.innerHeight` (`100dvh`), and measured monospace character cell metrics (`cellWidth`, `cellHeight`).
   - **Pre-Rendered Glyph Atlas**: On startup (and font-size change), render every allowed printable ASCII character (`0x20`–`0x7E`) across the fixed project color palette (pure `#000000` background, soft frost white, muted snow gray, trunk brown, muted/deep pine greens, warm champagne gold, muted cranberry red, soft ice silver, warm amber — **strictly zero purple/violet/magenta hues**) onto an offscreen canvas cache. Each frame blits changed or active cells with `ctx.drawImage(...)` (or batched color-grouped `fillText` fallback for Ukrainian Cyrillic banner overlays), eliminating per-frame font rasterization overhead.
   - **Zero-Allocation Frame Buffers**:
     - `charBuffer` (`Uint16Array`): character code per cell
     - `colorBuffer` (`Uint8Array`): palette index per cell
     - `zBuffer` (`Float32Array`): depth value per cell for accurate 3D rotation occlusion
     - `hitBuffer` (`Uint8Array`): interactive entity ID (`0` = none, `1..N` = gift index)
2. **UI Overlays (Entry Name Prompt & Gift Wish Popup)**:
   - Built with semantic accessible HTML elements (`<dialog>` or fixed overlay containers, `<input>`, `<button>`) styled strictly as terminal ASCII frames (`+===+`, `|   |`) using CSS monospace layout.
   - Ensures flawless mobile iOS/Android virtual keyboard behavior, text composition, focus trapping, and accessibility without canvas input hacks.

---

## 2. iOS 27 Siri Shockwave & Perimeter Aura Strategy (No Purple Gradients)

In modern Apple Intelligence / iOS 27 Siri motion design, activation combines a **radial shockwave burst** with a **fluid perimeter light wave** sweeping along the screen edges. To match the project's strict visual style (**pure `#000000` black background, strictly zero purple/violet/magenta gradients**), the motion dynamics of Siri are rendered exclusively in a **warm winter New Year palette** (frost white `#f2f5f3`, warm champagne gold `#d8b973`, soft ice silver `#b8ced9`, warm candle amber `#d49553`, and evergreen `#548262`):

1. **Canvas ASCII Radial Shockwave**:
   - Triggered at the exact coordinate where `6` in `2026` morphs into `7` against the `#000000` void.
   - Expanding ring wave `r(t)` with spring/ease-out velocity modulates grid cells along the wavefront using high-energy ASCII density ramps (`@` -> `#` -> `*` -> `+` -> `:` -> `.`) tinted in frost white, champagne gold, warm amber, and ice silver.
   - As the shockwave crosses the screen center, the full-screen Ukrainian greeting `"Вітаю з новим роком!"` resolves cleanly in bold ASCII/monospace display typography.
2. **GPU-Composited Perimeter Aura (`#siri-edge-aura`)**:
   - A fixed `inset: 0; pointer-events: none` CSS overlay masked to the outer viewport border (plus an ASCII border shimmer ring on the outermost 1–2 grid cells), utilizing only non-purple festive winter light tones (gold/frost-white/amber/pine shimmer — never purple or neon pink).
   - Uses **only** compositor-friendly properties (`opacity` and `transform`) — avoiding per-frame `filter: blur()` recalculation that stalls mobile Safari GPUs.

---

## 3. Scroll-Driven Tree Assembly Architecture

Requirement: *"When scrolling the site at first, instead of scrolling away, a slowly rotating ASCII Christmas tree must appear: first the trunk, then needle layer by layer, then baubles, garland, and remaining decorations, with gifts underneath."*

### Why Native Sticky Scroll Beats `wheel`/`touchmove` Hijacking

Intercepting `touchmove` with `event.preventDefault()` breaks native iOS momentum scrolling, causes address-bar resize jumps, and feels sluggish on mobile browsers. Instead:

- **Scroll Track**: `<main id="scroll-track">` has `height: 450dvh` (unlocked once the intro blast finishes; locked to `100dvh; overflow: hidden` during the entry modal and `2026 -> 2027` intro).
- **Sticky Viewport Stage**: `<section id="stage-viewport">` has `position: sticky; top: 0; width: 100%; height: 100dvh; overflow: hidden`.
- **Normalized Progress (`scrollProgress` in `[0.0, 1.0]`)**:
  - Computed cheaply via passive `scroll` listener reading `window.scrollY / maxScroll` inside `requestAnimationFrame`.
  - Visually, the page does not scroll away; instead, scrolling scrubs the assembly timeline while the tree rotates continuously around its vertical `Y` axis (`theta += omega * dt`):
    - `0.00 - 0.18`: Tree trunk rises from the ground plane (`|`, `#`, `H`, `/`, `\`).
    - `0.18 - 0.58`: Conical 3D needle tiers (`5-7` stacked frustums/cones) materialize sequentially layer by layer with depth-shaded ASCII glyphs (`*`, `^`, `/`, `\`, `&`, `%`, `+`).
    - `0.58 - 0.80`: Helical 3D garland (`~`, `=`, `:`), ornaments/baubles (`o`, `@`, `0`, `*`), and apex star appear with gentle phase-shifted twinkle.
    - `0.80 - 1.00`: Interactive ASCII gift boxes (`3-4` distinct wrapped boxes) assemble beneath the lower branches with a subtle highlight pulse and Ukrainian tap/click hint.

---

## 4. 3D Surface-Bound Snow Accumulation

Requirement: *"Snow must accumulate on the tree in a thin layer."*

- Store snow accumulation in **tree-local 3D surface coordinates** (`tierIndex`, `angleBucket`) rather than static 2D screen pixels.
- When a falling 2D snowflake hits a projected cell belonging to the upper surface edge of an already-assembled needle tier, increment `snowCap[tierIndex][angleBucket]` up to a strict maximum thickness of `1` cell (`maxLoad = 1`).
- During 3D tree projection each frame, occupied `snowCap` slots render `1` cell above their parent needle point using bright snow glyphs (`.`, `~`, `*`), so the thin snow dusting rotates smoothly in 3D alongside the branches without ever burying ornaments or growing unbounded.

---

## 5. Mobile Performance & Ergonomics Checklist

- **Dynamic Viewport Units**: Use `100dvh` with `100vh` fallback so mobile browser toolbars never clip the gifts under the tree.
- **Adaptive Grid Density**:
  - Mobile portrait (`< 600px`): target `~48-64` columns (`font-size: ~10-12px`), keeping tree proportions tall, gifts large enough to tap, and `"Вітаю з новим роком!"` wrapped cleanly across 2–3 centered lines.
  - Tablet / Desktop (`>= 600px`): target `~90-150` columns (`font-size: ~13-16px`).
- **Touch Target Expansion**: Even if an ASCII gift box spans `9x5` characters visually, expand its hit-test bounding box on touch devices to at least `48x48` CSS pixels (`cursor: pointer`, tap ripple in ASCII).
- **Visibility & Motion Guards**:
  - Pause `requestAnimationFrame` loop on `document.hidden` (`visibilitychange`) and clamp `dt <= 50ms` on resume.
  - Respect `prefers-reduced-motion: reduce` by shortening the shockwave flash and lowering rotation/snow velocity while keeping full scroll assembly and gift interactivity intact.

---

## 6. Target File Structure

Keep the codebase clean, modular, and comment-free:

```text
index.html
css/
  base.css
  modals.css
  siri-aura.css
js/
  main.js
  config.js
  entry-3d.js
  visitor.js
  wishes.js
  grid-renderer.js
  snow.js
  intro-sequence.js
  tree-3d.js
  gifts-ui.js
  scroll-controller.js
```

---

## 7. Tree & Gift Detalization Switch (`standard` vs `ultra`)

To compare the standard 3D sculptural tree/gifts against the high-detail botanical spruce and luxury 3D gift packages without exposing any toggle in the visitor UI:

- **Static Code Switch (`js/config.js`, top of file)**:
  Set `ACTIVE_TREE_DETAIL_MODE` to `TREE_DETAIL_MODES.ULTRA` (`"ultra"`, default) or `TREE_DETAIL_MODES.STANDARD` (`"standard"`).
- **Live DevTools Console Switch**:
  Call `window.setTreeDetailMode("standard")` or `window.setTreeDetailMode("ultra")` at runtime to hot-swap both the grid resolution and the 3D tree/gift meshes instantaneously.
