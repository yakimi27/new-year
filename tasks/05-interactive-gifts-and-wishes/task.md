# Task 05 — Interactive ASCII Gifts & Personalized Ukrainian Wishes

## Objective

Make the ASCII gift boxes beneath the Christmas tree interactive via mouse click, touch tap, and keyboard navigation, opening a pure-ASCII greeting card popup containing personalized Ukrainian wishes for **Влад**, **Ксюша**, **Дима**, and **Кирилл** (or warm general Ukrainian wishes for other visitors).

## Prerequisites

- Tasks 01–04 completed.
- Read [docs/wishes-customization.md](../../docs/wishes-customization.md) (check if the project author has filled in custom wishes there; otherwise use clean, warm Ukrainian placeholder texts structured identically so the author can swap strings effortlessly).
- Zero comments allowed anywhere in `.html`, `.css`, or `.js`.

## Files to Create / Modify

- `js/wishes.js`
- `js/gifts-ui.js`
- `css/modals.css`
- `index.html`
- `js/main.js`

## Implementation Checklist

- [x] Create `js/wishes.js` (strictly comment-free!) exporting `WISHES_BY_PERSON` keyed by `vlad`, `ksyusha`, `dima`, `kirill`, and `guest`, plus a helper `getWishForVisitor(visitorProfile, giftIndex)`:
  - Address the visitor warmly in Ukrainian (using vocative/personalized form for the four friends and interpolating `visitorProfile.displayName` safely via `textContent` for `guest`).
  - Provide distinct wish entries for each gift box under the tree (`3-4` gifts) so clicking different gifts reveals rewarding greetings/wishes.
- [x] Implement pointer, touch, and keyboard interaction in `js/gifts-ui.js`:
  - Map `pointerup` / `click` `(clientX, clientY)` on `<canvas id="ascii-stage">` to grid coordinates `(col, row)` and inspect `hitBuffer` (including a minimum `48x48` CSS px expanded hit radius on touch screens).
  - Change cursor to `pointer` and render an ASCII hover/focus highlight pulse around hovered gifts on desktop, plus a subtle Ukrainian prompt under the tree once gifts appear (e.g., `[ Натисни на подарунок під ялинкою ]`).
  - Include visually synced accessible `<button>` hotspots or keyboard shortcut navigation (`Tab` / `Enter` / `Escape`) so keyboard and assistive-tech users can open every gift easily.
- [x] Build the pure-ASCII wish popup (`#wish-modal`) in Ukrainian:
  - Framed strictly with ASCII box characters (`+===+`, `|   |`), ASCII ribbon header, greeting headline, wish body text (`textContent` only — never inject unsanitized `innerHTML`), and `[ ЗАКРИТИ ]` button (`Escape` and backdrop tap also close).
  - Mark opened gifts with a subtle visual state change in ASCII (for example, untied ribbon / sparkling `*` above opened gift box).

## Acceptance Criteria

- Clicking or tapping any gift under the assembled tree opens the ASCII greeting & wish modal in Ukrainian.
- Testing with names `Влад` / `Владик`, `Ксюша` / `Ксенія`, `Дима` / `Дмитро`, `Кирилл` / `Кирило` displays each friend's dedicated personal wishes; testing with any other name (e.g. `Олена`) displays general Ukrainian wishes personalized with their entered name.
- `js/wishes.js` contains zero comments and clean, self-documenting keys matching `docs/wishes-customization.md`.
- `verify-clean.ps1` passes with zero errors.

## Recommended Commits

- `feat(wishes): add personalized ukrainian wish data store for friends and guests`
- `feat(gifts): implement interactive ascii gift hit-testing and wish modal`
- `docs(tasks): mark task 05 checklist complete`
