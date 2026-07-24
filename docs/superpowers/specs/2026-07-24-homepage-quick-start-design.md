# Homepage Quick-start UX Design

## Goal

Make the homepage a teacher-first workspace where the next action is immediately clear and a
teacher can select a word set, choose the number of words, choose a control method, and start the
activity without moving through promotional content.

## Selected Approach

Use a compact two-column desktop layout:

- A short product introduction and three trust cues on the left.
- One quick-start setup panel on the right.

On mobile, place the quick-start panel before the supporting introduction so the teacher reaches
the controls first. Replace the tall category-card grid and two-tab flow with a compact category
select, word-count stepper, and two control choices. Put the current selection summary and primary
Start button immediately after these essential controls.

Less frequently changed settings—interaction style, distractor count, hover duration, and camera
performance—live in one native disclosure after the primary action. Existing persisted settings,
game behavior, and navigation remain unchanged.

## UX and Accessibility Requirements

- The primary action must be visually dominant and appear before advanced settings in the DOM.
- Essential controls and the Start action must fit within the first 1280 × 720 desktop viewport.
- Mobile users must reach the setup panel before feature marketing content.
- Every icon-only stepper button has an accessible name.
- Radio-card focus is visible on the card boundary.
- Selection buttons expose pressed state.
- The live summary updates from existing Zustand settings without new persisted state.
- Camera performance choices appear only when camera input is selected.
- Reduced-motion preferences continue to be respected.

## Responsive Layout

- Desktop above 900px: balanced intro and setup columns.
- Tablet/mobile at or below 900px: single column with compact spacing.
- At or below 640px: simplified header, stacked lesson controls, and touch targets of at least
  44px.

## Verification

- Component test confirms the quick-start semantic structure, compact category selector, and DOM
  order of Start before advanced settings.
- Visual inspection at 1280 × 720 and 390 × 844.
- Run `pnpm test`, `pnpm typecheck`, and `pnpm build`.
