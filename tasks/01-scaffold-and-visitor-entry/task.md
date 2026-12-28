# Task 01 — Project Scaffold & Visitor Name Entry

## Objective

Create the foundational static HTML5, CSS3, and modular Vanilla JS structure (`lang="uk"`) with a 100% pure-ASCII terminal aesthetic and an entry modal that asks for the visitor's name and resolves personalized friend profiles (`vlad`, `ksyusha`, `dima`, `kirill`) versus general guests (`guest`).

## Prerequisites

- Read [AGENTS.md](../../AGENTS.md) and [docs/architecture-and-optimization.md](../../docs/architecture-and-optimization.md).
- Zero comments allowed anywhere in `.html`, `.css`, or `.js`.

## Files to Create / Modify

- `index.html`
- `css/base.css`
- `css/modals.css`
- `js/config.js`
- `js/visitor.js`
- `js/main.js`

## Implementation Checklist

- [x] Build `index.html` with `<html lang="uk">`, mobile viewport (`width=device-width, initial-scale=1.0, viewport-fit=cover`), pure pitch-black background (`#000000`, `theme-color="#000000"`), sticky stage container (`#scroll-track` -> `#stage-viewport` -> `<canvas id="ascii-stage">`), Siri perimeter aura container (`#siri-edge-aura`), festive New Year ASCII entry modal (`#entry-modal`), and gift wish modal (`#wish-modal`).
- [x] Style `css/base.css` and `css/modals.css` using system monospace stacks (`"JetBrains Mono", "Fira Code", "Cascadia Mono", "Courier New", monospace`), `100dvh` height with `100vh` fallback, pure `#000000` background (zero background gradients, zero purple hues), and an **understated, low-brightness New Year theme** for the entry modal and first input field (muted evergreen pine `#476b51`, soft antique candlelight gold `#bba06a`, calm warm-frost text `#d5dbd7`, subtle ASCII fir/garland accents, zero harsh neon glow).
- [x] Write all entry modal copy in natural Ukrainian (for example: prompt asking the visitor's name, input placeholder, validation message if submitted empty, and submit button).
- [x] Implement `js/visitor.js` with case-insensitive, whitespace-trimmed, punctuation-stripped normalization and alias lookup returning `{ id, displayName, isPersonalized }`:
  - `vlad`: `влад`, `владислав`, `владик`, `владік`, `владос`, `владиславчик`, `vlad`, `vladyslav`, `vladislav`
  - `ksyusha`: `ксюша`, `ксенія`, `ксения`, `ксюня`, `ксюха`, `ксю`, `ксюшка`, `ксюшенька`, `ксенька`, `ksyusha`, `ksenia`, `kseniia`, `ksusha`
  - `dima`: `діма`, `дима`, `дмитро`, `дмитрий`, `дімон`, `димон`, `дімка`, `димка`, `димуля`, `дімас`, `димас`, `митя`, `dima`, `dmytro`, `dmitry`, `dmitriy`
  - `kirill`: `кирило`, `кирилл`, `кіріл`, `кирил`, `киря`, `кіря`, `кирюша`, `кирюха`, `кірюха`, `kirill`, `kyrylo`, `kiril`
  - `guest`: any other valid non-empty name (preserve sanitized user input via `textContent` for polite Ukrainian greeting).
- [x] Lock page scrolling (`overflow: hidden`) while `#entry-modal` is active, support `Enter` key submission and mobile virtual keyboard focus, and emit a clean callback/event when the visitor enters so the intro sequence starts immediately.

## Acceptance Criteria

- Opening `index.html` immediately presents a centered, mobile-friendly pure-ASCII prompt in Ukrainian asking for the visitor's name.
- Entering any form of Влад, Ксюша, Дима, or Кирилл resolves to the matching canonical ID; any other name resolves to `guest`.
- `verify-clean.ps1` passes with zero errors.

## Recommended Commits

- `feat(core): create pure html and css ascii terminal scaffold`
- `feat(entry): add ukrainian visitor name modal and friend alias resolver`
- `docs(tasks): mark task 01 checklist complete`
