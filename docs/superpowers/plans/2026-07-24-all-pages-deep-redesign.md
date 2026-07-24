# All Pages Deep Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the vocabulary, summary, and game presentation layers into responsive,
task-first interfaces while preserving all existing data and game behavior.

**Architecture:** Pure domain helpers own vocabulary filtering/pagination and Phaser layout.
Route components retain state orchestration, while focused presentation components render result
lists, pagination, the game HUD, and completion overlay. Shared CSS uses page-scoped class names
and existing design tokens.

**Tech Stack:** React 19, TypeScript, TanStack Router, Zustand, Phaser 4, Tailwind CSS 4, Vitest,
Testing Library.

## Global Constraints

- Do not change `GameSettings`, `GameSession`, `WordEntry`, persisted storage, or route paths.
- Do not change spelling rules, scoring, session progression, hand tracking, camera processing, or
  speech synthesis.
- Render no more than 20 vocabulary results at once.
- Keep existing automatic tokenization, token palettes, import/export, and validation behavior.
- Preserve unrelated staged and working-tree changes.

---

### Task 1: Vocabulary domain helpers

**Files:**
- Create: `src/features/words/domain/wordLibrary.ts`
- Create: `src/features/words/domain/wordLibrary.test.ts`

**Interfaces:**
- Produces:
  - `filterWords(words, { query, category }): WordEntry[]`
  - `clampPage(page, totalItems, pageSize): number`
  - `paginateWords(words, page, pageSize): { items, page, totalPages, start, end }`

- [ ] Write failing tests for trimmed case-insensitive search across word/category/tokens, combined
  category filtering, a 20-item page slice, and page clamping after deletion.
- [ ] Run `pnpm test src/features/words/domain/wordLibrary.test.ts` and confirm failure because the
  module does not exist.
- [ ] Implement pure helpers with `DEFAULT_PAGE_SIZE = 20`.
- [ ] Run the targeted test and confirm all helper cases pass.

### Task 2: Paginated vocabulary workspace

**Files:**
- Modify: `src/routes/words.tsx`
- Create: `src/features/words/components/WordResults.tsx`
- Create: `src/features/words/components/WordPagination.tsx`
- Create: `src/routes/-words.test.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- `WordResults` receives only the current page of `WordEntry[]`, view mode, audio/edit/delete
  callbacks, and optional inline-editor render callback.
- `WordPagination` receives `page`, `totalPages`, `start`, `end`, `totalItems`, and `onPageChange`.
- The route owns `currentPage` and resets it to 1 on search, category, or view changes.

- [ ] Write a failing component test that renders the route with 25 words and asserts only 20 word
  result items and page 1 of 2.
- [ ] Replace route-local filter logic with `filterWords` and `paginateWords`.
- [ ] Move result card/group rendering to `WordResults.tsx`.
- [ ] Add pagination below results and clamp the page when word count changes.
- [ ] Move search/filter before the metric strip and collapse import/export/restore into a
  secondary data-management disclosure.
- [ ] Add page-scoped desktop/mobile CSS and verify no horizontal overflow.
- [ ] Run the targeted route and domain tests.

### Task 3: Context-preserving editor

**Files:**
- Modify: `src/routes/words.tsx`
- Create: `src/features/words/components/WordEditorShell.tsx`
- Modify: `src/features/words/components/WordResults.tsx`
- Modify: `src/routes/-words.test.tsx`

**Interfaces:**
- `WordEditorShell` provides the three-section visual structure and renders the existing form
  controls through named React-node slots.
- `WordResults` renders `editContent` directly after the matching word item.

- [ ] Add failing tests that Edit expands after the selected item and Add/Edit are mutually
  exclusive.
- [ ] Keep existing form state and handlers in the route, but render them inside
  `WordEditorShell`.
- [ ] Render Add below the toolbar and Edit after the selected result.
- [ ] Preserve current query, category, view, and page on Save/Cancel.
- [ ] Give Edit/Delete buttons accessible names that include the word.
- [ ] Run the targeted test and verify both editor flows pass.

### Task 4: Compact summary dashboard

**Files:**
- Modify: `src/routes/summary.tsx`
- Create: `src/routes/-summary.test.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- The route continues to consume `session` and `resetSession`.
- It renders a region named `สรุปกิจกรรม`, metrics, the primary replay link, then the secondary
  vocabulary link.

- [ ] Write a failing structure test for the named region and action order.
- [ ] Replace the tall celebration card with a compact hero, metric strip, note, and action row.
- [ ] Add scoped desktop/mobile styles that keep replay inside 1280 × 720.
- [ ] Run the summary test.

### Task 5: Pure responsive game layout

**Files:**
- Create: `src/features/game/domain/gameLayout.ts`
- Create: `src/features/game/domain/gameLayout.test.ts`
- Modify: `src/features/game/scenes/WordGameScene.ts`

**Interfaces:**
- `createGameLayout({ width, height, slotCount, tileCount })` returns:
  - safe horizontal bounds
  - instruction maximum width and font size
  - answer-slot size, gap, and positions
  - tile size and positions
- `WordGameScene` applies the result during create and on Phaser scale resize.

- [ ] Write failing tests for 1280 × 720, 390 × 844, and 844 × 390.
- [ ] Assert every slot/tile rectangle stays inside safe bounds and instruction width never exceeds
  the viewport.
- [ ] Implement the smallest clamped layout calculation that satisfies the tests.
- [ ] Replace fixed scene positions/sizes with layout output while preserving pointer behavior.
- [ ] Run all game-domain tests.

### Task 6: Responsive game shell

**Files:**
- Create: `src/features/game/components/GameHud.tsx`
- Create: `src/features/game/components/TurnCompleteOverlay.tsx`
- Modify: `src/routes/game.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- `GameHud` receives progress, completed count, elapsed label, speech state/callback, and end
  callback.
- `TurnCompleteOverlay` receives completed word, next-label, and next callback.
- Route keyboard shortcuts and session callbacks remain unchanged.

- [ ] Extract HUD and completion overlay without changing callbacks.
- [ ] Add safe-area-aware desktop/mobile HUD styling and compact narrow-screen labels.
- [ ] Ensure teacher end action is accessible but visually secondary.
- [ ] Ensure status, camera error, and overlay z-index order remains intact.
- [ ] Run existing game tests and typecheck.

### Task 7: Full visual and automated verification

**Files:**
- Verify all modified files.

- [ ] Run `pnpm test`.
- [ ] Run `pnpm typecheck`.
- [ ] Run `pnpm build`.
- [ ] Inspect `/words`, `/summary`, and `/game` at 1280 × 720 and 390 × 844.
- [ ] Confirm at most 20 word items, summary replay action in the first desktop viewport, no game
  clipping, no horizontal overflow, and no new browser-console errors.
- [ ] Run `git diff --check` and review the final diff for unrelated changes.
