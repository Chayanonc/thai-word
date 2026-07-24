# Homepage Quick-start Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the homepage into a compact teacher-first setup flow with the Start action before
advanced settings.

**Architecture:** Keep `SetupPage` connected to the existing Zustand store and router. Replace the
current local category-filter/tab UI with a single semantic quick-start form and a native
`details` disclosure. Add page-scoped CSS so unrelated routes remain unchanged.

**Tech Stack:** React 19, TypeScript, TanStack Router, Zustand, Tailwind CSS 4, Vitest, Testing
Library.

## Global Constraints

- Do not change `GameSettings`, persisted storage, game flow, or routes.
- Preserve every existing setting and its current store action.
- Limit production changes to `src/routes/index.tsx` and homepage-scoped rules in
  `src/styles.css`.
- Preserve the user's unrelated working-tree changes.

---

### Task 1: Define the quick-start component contract

**Files:**
- Create: `src/routes/-index.test.tsx`
- Modify: `src/routes/index.tsx`

**Interfaces:**
- Consumes: `useGameStore` settings and words.
- Produces: exported `SetupPage`, a category combobox named `เลือกชุดคำศัพท์`, a region named
  `เตรียมกิจกรรม`, a Start button, and an advanced-settings disclosure after Start.

- [ ] Write a component test that renders `SetupPage` with two test words.
- [ ] Assert the quick-start region and category combobox exist.
- [ ] Assert the Start action precedes the advanced disclosure in DOM order.
- [ ] Run `pnpm test src/routes/-index.test.tsx` and confirm it fails because the current page does
  not expose that structure.

### Task 2: Implement the semantic quick-start flow

**Files:**
- Modify: `src/routes/index.tsx`
- Test: `src/routes/-index.test.tsx`

**Interfaces:**
- Consumes: `settings`, `words`, `updateSettings`, `startSession`, and `navigate`.
- Produces: unchanged setting updates and `/game` navigation.

- [ ] Remove the category-filter state, category-card grid, marketing cards, and tab dependency.
- [ ] Add the compact introduction, category select, bounded stepper, input-mode cards, live
  summary, and Start action.
- [ ] Add a native advanced disclosure containing interaction mode, distractor count, hover
  duration, and conditional camera performance.
- [ ] Add accessible names, `aria-pressed`, focusable radio cards, and live summary semantics.
- [ ] Run `pnpm test src/routes/-index.test.tsx` and confirm it passes.

### Task 3: Apply responsive visual hierarchy

**Files:**
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: homepage-specific class names from `SetupPage`.
- Produces: desktop two-column and compact single-column mobile layouts without horizontal
  overflow.

- [ ] Add scoped quick-start layout, typography, control, summary, disclosure, and responsive
  rules.
- [ ] Keep touch targets at least 44px and add visible `focus-within` states.
- [ ] Inspect at 1280 × 720 and verify the Start action is inside the first viewport.
- [ ] Inspect at 390 × 844 and verify the setup panel follows the compact intro without overflow.

### Task 4: Full verification

**Files:**
- Verify: all modified files.

- [ ] Run `pnpm test`.
- [ ] Run `pnpm typecheck`.
- [ ] Run `pnpm build`.
- [ ] Review the final diff and confirm unrelated routes and persisted behavior were not changed.
