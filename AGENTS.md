# Project Agent Rules — ASCII New Year 2027

These rules are always active for every agent working in this repository. Follow all constraints strictly without exception.

## 1. Zero Code Comments (Strict Enforcement)

- Never write comments of any kind in any source code file (`.html`, `.css`, `.js`).
- Forbidden tokens and patterns in code:
  - Single-line JS comments (`// ...`)
  - Multi-line JS or CSS comments (`/* ... */`, `/** ... */`)
  - HTML comments (`<!-- ... -->`)
  - License headers, TODO markers, region markers, or inline explanations
- Express intent exclusively through clear English identifiers, modular file boundaries, and small pure functions.
- Before staging or committing any code change, run `.agents/skills/build-new-year/scripts/verify-clean.ps1` to verify zero comments exist.

## 2. Technology Stack Constraints

- Use **only** standard HTML5, pure CSS3, and pure Vanilla JavaScript (ES2022+ modules).
- Do **not** use frameworks, UI libraries, animation libraries, preprocessors, bundlers, npm packages, or external CDN scripts/stylesheets.
- Do **not** add `package.json`, build steps, TypeScript, Tailwind, Three.js, GSAP, or WebGL shaders.
- Every asset must work directly when served as static files.

## 3. Pure ASCII Visual Identity & Color Direction

- All visual elements on the website must be rendered strictly in ASCII style:
  - Printable 7-bit ASCII glyphs (`0x20`–`0x7E`) for art, borders, snow, digits (`2026` -> `2027`), rotating 3D Christmas tree, trunk, needle tiers, garlands, ornaments, star, gifts, buttons, and modal frames (`+`, `-`, `=`, `|`, `/`, `\`, `*`, `#`, `@`, `o`, `~`, `.`, `:`, `^`, `[`, `]`).
  - Do **not** use raster images (`.png`, `.jpg`, `.webp`, `.gif`), `.svg` icons, icon fonts, or Unicode emojis (`🎄`, `🎁`, `❄️`).
- **Strict Color & Styling Rules**:
  - **Pure Black Background**: All page, viewport, stage, and canvas backgrounds must be pure pitch black (`#000000`). Do **not** use tinted dark-blue/slate backgrounds or radial/linear background gradients on the canvas or page.
  - **Zero Purple / Violet Gradients**: Never use purple, violet, magenta, indigo, or neon synthwave/cyberpunk gradients anywhere in CSS or canvas palettes (including the Siri shockwave/perimeter effect, which must use festive New Year light tones such as frost white, warm champagne gold, muted ice silver, pine green, and warm garland amber on `#000000`).
  - **Understated Festive Entry Prompt**: The initial visitor name modal and input field must have a cozy New Year ASCII theme (pine sprigs, subtle garland/snow ASCII motifs, muted evergreen, soft warm candlelight gold, calm off-white text) with **restraint and low brightness** — no harsh neon glow, no glaring borders, and no oversaturated colors.
  - CSS effects must enhance the ASCII grid without introducing non-ASCII shapes or UI chrome.

## 4. Language Policy

- **Documentation, Instructions, Identifiers, and Git Commits**: Write strictly in **English**.
- **Website User Interface & Content**: Write strictly in **Ukrainian** (`lang="uk"`).
  - Required full-screen blast greeting: `Вітаю з новим роком!`
  - Entry modal prompts, input placeholders, submit buttons, scroll hints, gift labels, and fallback/personal wishes must all be written in natural Ukrainian.
  - Visitor name matching must accept Ukrainian, Russian, and Latin variations/diminutives for Vlad, Ksyusha, Dima, and Kirill (as specified in `tasks/01-scaffold-and-visitor-entry/task.md`).

## 5. Git Commit Convention

- Every commit message must follow **Conventional Commits with a mandatory scope**, **logically separated**, with **all words and characters strictly in lowercase**:
  ```text
  <type>(<scope>): <concise lowercase summary>
  ```
- Allowed types: `feat`, `fix`, `perf`, `refactor`, `style`, `docs`, `chore`, `test`.
- Examples of valid commit messages:
  - `chore(workflow): add agent rules and optimization architecture`
  - `feat(entry): implement ascii visitor name modal and alias matcher`
  - `feat(snow): add canvas glyph atlas renderer and ascii snowfall`
  - `feat(intro): add 2026 to 2027 morph and siri edge shockwave`
  - `feat(tree): implement 3d rotating ascii tree with scroll assembly`
  - `feat(gifts): add interactive ascii gifts and personalized wishes`
  - `perf(mobile): optimize grid density and touch hit targets`
- Rules for commits:
  - Zero uppercase letters anywhere in the commit header or body (`[a-z0-9 ():,/-]` only).
  - No trailing period at the end of the commit subject.
  - Separate logical concerns into independent atomic commits (do not bundle unrelated tasks into a single commit).

## 6. Architecture & Workflow Execution

- Read [docs/architecture-and-optimization.md](docs/architecture-and-optimization.md) before writing application code.
- Execute work sequentially according to the modular `task.md` files located under `tasks/`:
  1. [tasks/01-scaffold-and-visitor-entry/task.md](tasks/01-scaffold-and-visitor-entry/task.md)
  2. [tasks/02-ascii-engine-and-snowfall/task.md](tasks/02-ascii-engine-and-snowfall/task.md)
  3. [tasks/03-year-morph-and-siri-blast/task.md](tasks/03-year-morph-and-siri-blast/task.md)
  4. [tasks/04-rotating-tree-and-scroll-assembly/task.md](tasks/04-rotating-tree-and-scroll-assembly/task.md)
  5. [tasks/05-interactive-gifts-and-wishes/task.md](tasks/05-interactive-gifts-and-wishes/task.md)
  6. [tasks/06-mobile-optimization-and-qa/task.md](tasks/06-mobile-optimization-and-qa/task.md)
- Use the `/build-new-year` skill (`.agents/skills/build-new-year/SKILL.md`) to execute tasks cleanly and validate each step.
