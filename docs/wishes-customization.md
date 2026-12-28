# Personal Wishes Customization Guide

Because source files (`.js`, `.css`, `.html`) must contain **zero comments**, all customization instructions for your friends' personal New Year wishes live in this Markdown guide rather than inline comments inside `js/wishes.js`.

## Where Personal Wishes Live

When Task 05 (`tasks/05-interactive-gifts-and-wishes/task.md`) is implemented, the agent creates `js/wishes.js` exporting a pure JavaScript dictionary keyed by canonical friend ID:

- `vlad` — matches Влад, Владислав, Владик, Владік, Владос, Vlad, Vladyslav, Vladislav, etc.
- `ksyusha` — matches Ксюша, Ксенія, Ксения, Ксюня, Ксюха, Ксю, Ksyusha, Ksenia, Kseniia, etc.
- `dima` — matches Діма, Дима, Дмитро, Дмитрий, Дімон, Димон, Дімка, Димка, Митя, Dima, Dmytro, Dmitry, etc.
- `kirill` — matches Кирило, Кирилл, Кіріл, Кирил, Киря, Кіря, Кирюша, Кирюха, Kirill, Kyrylo, Kiril, etc.
- `guest` — fallback profile shown to any visitor whose name is not on the list above (still addressing them by their entered name in Ukrainian).

## Data Shape in `js/wishes.js`

Each profile key maps to an object with a Ukrainian greeting title and an array of wishes corresponding to the interactive ASCII gifts placed beneath the Christmas tree:

```js
export const WISHES_BY_PERSON = {
  vlad: {
    greetingTitle: "З Новим 2027 роком, Владе!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Персональне привітання",
        body: "ТУТ_ПЕРСОНАЛЬНЕ_ПОБАЖАННЯ_ДЛЯ_ВЛАДА_1"
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Натхнення та перемог",
        body: "ТУТ_ПЕРСОНАЛЬНЕ_ПОБАЖАННЯ_ДЛЯ_ВЛАДА_2"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Тепла й крутих моментів",
        body: "ТУТ_ПЕРСОНАЛЬНЕ_ПОБАЖАННЯ_ДЛЯ_ВЛАДА_3"
      }
    ]
  }
};
```

## How to Add Your Own Wishes

1. Either edit the Ukrainian strings directly inside `js/wishes.js` (remember: do **not** add `//` or `/* */` comments when editing `js/wishes.js`), **or**
2. Paste your personal Ukrainian texts for **Влад**, **Ксюша**, **Діма**, and **Кирилл** below in this document (or directly in chat) and ask the agent to populate `js/wishes.js`.

### Draft Slots (Optional — Fill Here Before Running Task 05)

- **Влад (`vlad`)**:
  - Wish 1: *(to be filled by author)*
  - Wish 2: *(to be filled by author)*
  - Wish 3: *(to be filled by author)*
- **Ксюша (`ksyusha`)**:
  - Wish 1: *(to be filled by author)*
  - Wish 2: *(to be filled by author)*
  - Wish 3: *(to be filled by author)*
- **Діма (`dima`)**:
  - Wish 1: *(to be filled by author)*
  - Wish 2: *(to be filled by author)*
  - Wish 3: *(to be filled by author)*
- **Кирилл (`kirill`)**:
  - Wish 1: *(to be filled by author)*
  - Wish 2: *(to be filled by author)*
  - Wish 3: *(to be filled by author)*
