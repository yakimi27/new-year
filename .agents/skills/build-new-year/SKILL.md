---
name: build-new-year
description: >-
  End-to-end execution workflow for building the pure-ASCII Ukrainian New Year 2027 greeting website.
  Use this skill when asked to implement the project, run the next task, or execute any task.md file under tasks/.
---

# Build New Year 2027 — Agent Execution Workflow

Follow this workflow step by step whenever implementing or updating the ASCII New Year 2027 greeting website.

## Phase 1: Context & State Discovery

1. Read [AGENTS.md](../../../AGENTS.md) and [docs/architecture-and-optimization.md](../../../docs/architecture-and-optimization.md).
2. Inspect the ordered task files to find the first incomplete `task.md` (or the specific `task.md` requested by the user):
   - [tasks/01-scaffold-and-visitor-entry/task.md](../../../tasks/01-scaffold-and-visitor-entry/task.md)
   - [tasks/02-ascii-engine-and-snowfall/task.md](../../../tasks/02-ascii-engine-and-snowfall/task.md)
   - [tasks/03-year-morph-and-siri-blast/task.md](../../../tasks/03-year-morph-and-siri-blast/task.md)
   - [tasks/04-rotating-tree-and-scroll-assembly/task.md](../../../tasks/04-rotating-tree-and-scroll-assembly/task.md)
   - [tasks/05-interactive-gifts-and-wishes/task.md](../../../tasks/05-interactive-gifts-and-wishes/task.md)
   - [tasks/06-mobile-optimization-and-qa/task.md](../../../tasks/06-mobile-optimization-and-qa/task.md)
   - [tasks/07-santa-finale-and-speech-bubble/task.md](../../../tasks/07-santa-finale-and-speech-bubble/task.md)

## Phase 2: Strict Implementation Rules

For every file you create or edit during a task:

1. **Zero Comments**: Write **no comments whatsoever** in `.html`, `.css`, or `.js` files (no `//`, no `/* */`, no `<!-- -->`).
2. **Vanilla Only**: Use only pure HTML5, pure CSS3, and pure ES2022+ JavaScript modules (`<script type="module">`). Never add external libraries, frameworks, fonts via external CDNs, SVGs, images, or emojis.
3. **100% ASCII Visuals + Ukrainian Copy**:
   - All graphics, frames, animations, digits, snow, 3D tree layers, decorations, and gift boxes must be pure printable ASCII characters.
   - All user-visible UI prompts, buttons, headings, hints, and wishes must be written in **Ukrainian**.
   - Code identifiers, file names, documentation, and commit messages must be written in **English**.

## Phase 3: Verification Gate (Mandatory Before Every Commit)

Run the repository compliance script from the workspace root using PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .agents/skills/build-new-year/scripts/verify-clean.ps1
```

If the script reports any comment tokens, forbidden assets, external CDN links, or uppercase/malformed commit messages, fix every violation before proceeding.

## Phase 4: Task Checklist & Atomic Lowercase Commits

1. Mark completed items `[x]` in the active `task.md` file.
2. Stage and commit changes in **logically separated atomic commits** (e.g., separate code feature commit from `task.md` tracking update, or split distinct modules cleanly).
3. Format every commit message strictly as **lowercase Conventional Commits with scope**:
   ```text
   <type>(<scope>): <all lowercase description without trailing period>
   ```
   Verify with:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .agents/skills/build-new-year/scripts/verify-clean.ps1 -CommitMessage "<proposed message>"
   ```
