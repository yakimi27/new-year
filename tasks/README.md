# Task Roadmap — ASCII New Year 2027

Execute each `task.md` sequentially using the `/build-new-year` workflow skill. Every implementation step must strictly obey [AGENTS.md](../AGENTS.md) and [docs/architecture-and-optimization.md](../docs/architecture-and-optimization.md).

| Order | Task Path | Scope | Primary Deliverables |
| :--- | :--- | :--- | :--- |
| **01** | [01-scaffold-and-visitor-entry/task.md](01-scaffold-and-visitor-entry/task.md) | `entry`, `core` | HTML5/CSS3 ASCII shell (`lang="uk"`), visitor name prompt modal, alias matcher for Vlad, Ksyusha, Dima, Kirill, and fallback guest |
| **02** | [02-ascii-engine-and-snowfall/task.md](02-ascii-engine-and-snowfall/task.md) | `engine`, `snow` | 2D `<canvas>` glyph-atlas grid renderer, pre-allocated `TypedArray` buffers, responsive resizing, continuous ASCII snowfall |
| **03** | [03-year-morph-and-siri-blast/task.md](03-year-morph-and-siri-blast/task.md) | `intro`, `siri` | ASCII `2026` -> `2027` morph, iOS 27 Siri radial shockwave + perimeter liquid-glass edge aura, full-screen `"Вітаю з новим роком!"` |
| **04** | [04-rotating-tree-and-scroll-assembly/task.md](04-rotating-tree-and-scroll-assembly/task.md) | `tree`, `scroll` | `450dvh` sticky scroll controller, slowly rotating 3D ASCII tree assembled stage-by-stage (trunk -> needles -> decorations -> gifts), thin 3D snow accumulation on branches |
| **05** | [05-interactive-gifts-and-wishes/task.md](05-interactive-gifts-and-wishes/task.md) | `gifts`, `wishes` | Gift hit-testing, pure-ASCII greeting modal, personalized Ukrainian wish slots for Vlad, Ksyusha, Dima, Kirill + default wishes |
| **06** | [06-mobile-optimization-and-qa/task.md](06-mobile-optimization-and-qa/task.md) | `mobile`, `perf` | Smartphone portrait/landscape ergonomics, `>=48px` touch targets, frame-budget guards, `prefers-reduced-motion`, final clean audit |
