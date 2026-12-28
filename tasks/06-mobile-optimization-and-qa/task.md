# Task 06 — Smartphone Optimization, Accessibility & Final QA Audit

## Objective

Polish mobile phone usability across portrait and landscape orientations, verify steady frame-time performance under load, add `prefers-reduced-motion` accommodations, and pass a comprehensive repository compliance audit.

## Prerequisites

- Tasks 01–05 completed.
- Review Section 5 of [docs/architecture-and-optimization.md](../../docs/architecture-and-optimization.md).
- Zero comments allowed anywhere in `.html`, `.css`, or `.js`.

## Files to Create / Modify

- `css/base.css`
- `css/modals.css`
- `css/siri-aura.css`
- `js/grid-renderer.js`
- `js/tree-3d.js`
- `js/gifts-ui.js`
- `js/main.js`

## Implementation Checklist

- [ ] **Smartphone Layout & Viewport Hardening**:
  - Test and tune grid sizing across `320x568`, `375x667`, `390x844`, `412x915` (portrait) and `844x390` (landscape).
  - Ensure iOS Safari / Android Chrome dynamic address bars (`100dvh`), safe-area insets (`env(safe-area-inset-bottom)`), and virtual keyboard appearance on `#entry-modal` never clip buttons, gifts, or `"Вітаю з новим роком!"`.
  - Prevent accidental pull-to-refresh or horizontal rubber-banding (`overscroll-behavior-y: none; touch-action: pan-y` on the scroll stage).
- [ ] **Adaptive Performance & Reduced Motion**:
  - Add lightweight rolling frame-time monitor in `js/main.js`: if sustained frame delta exceeds `24ms` on older budget phones, automatically scale background snowflake count down by `35%` while keeping tree rotation and interactivity crisp.
  - Honor `(prefers-reduced-motion: reduce)` by toning down rapid shockwave flashes and slowing axial tree rotation while preserving full scroll assembly and clickable gifts.
- [ ] **End-to-End Verification Audit**:
  - Run `.agents/skills/build-new-year/scripts/verify-clean.ps1` and confirm:
    - Zero comments in every `.html`, `.css`, and `.js` file.
    - Zero external URLs, frameworks, images, SVGs, or emojis.
    - All UI strings on the website are in accurate, natural Ukrainian.
    - All git commits in `git log` follow lowercase Conventional Commits with scope (`<type>(<scope>): <lowercase summary>`).

## Acceptance Criteria

- Smooth, responsive touch experience on mobile viewports from entry prompt -> snowfall -> `2026 -> 2027` Siri blast -> `"Вітаю з новим роком!"` -> scroll-scrubbed 3D rotating tree assembly with snow accumulation -> tapping gifts to read wishes.
- `verify-clean.ps1` exits with code `0` (`VERIFICATION PASSED`).

## Recommended Commits

- `perf(mobile): add adaptive snow budget and responsive viewport tuning`
- `fix(a11y): support reduced motion and safe-area mobile modal layout`
- `docs(tasks): mark task 06 checklist complete`
