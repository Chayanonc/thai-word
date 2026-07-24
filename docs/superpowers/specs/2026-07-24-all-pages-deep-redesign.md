# All Pages Deep Redesign

## Summary

Redesign the remaining application pages as one coherent teacher-and-classroom experience:

- `/words` becomes a compact, searchable, paginated vocabulary workspace.
- `/summary` becomes a completion dashboard whose results and next action fit in the first
  viewport.
- `/game` gains a responsive HUD and play-zone layout without changing game rules, hand tracking,
  camera behavior, scoring, or persisted state.

The redesign may split large route files into focused presentation components, but all existing
Zustand actions, `GameSettings`, `GameSession`, `WordEntry`, routes, and data formats remain
compatible.

## Goals

- Make the primary job on every page visible before supporting information.
- Stop rendering the entire vocabulary library as one long page.
- Preserve context while adding or editing words.
- Keep summary results and the primary replay action inside a 1280 × 720 viewport.
- Prevent game instructions, answer slots, tiles, and HUD controls from clipping at 390 × 844.
- Establish a consistent visual hierarchy, spacing system, focus treatment, and responsive
  behavior across teacher-facing pages.
- Maintain existing game and persistence behavior.

## Non-goals

- Changing spelling rules, scoring, session progression, hand-tracking algorithms, camera
  processing, or speech synthesis.
- Changing persisted schemas or introducing migrations.
- Adding accounts, cloud storage, analytics, or a backend.
- Replacing Phaser or rewriting the game scene.
- Adding new word import/export formats.

## Architecture

### Shared presentation

Create shared presentation components only when at least two pages use the same pattern:

- `PageHeader`: eyebrow, title, description, primary and secondary actions.
- `MetricStrip`: compact metrics that remain shallow on mobile.
- `Pagination`: previous, next, current page, total pages, and result range.

Page-specific behavior stays in its feature folder. Shared components do not read from Zustand.

### Vocabulary feature

Keep `src/routes/words.tsx` as the route-level state owner and split focused components into
`src/features/words/components`:

- `WordLibraryHeader`
- `WordFilters`
- `WordEditor`
- `WordResults`
- `WordListItem`
- `WordPagination`

Extract pure search and pagination helpers to `src/features/words/domain/wordLibrary.ts`.
Components receive data and callbacks through props; they do not access the store directly.

### Summary feature

Keep the summary calculation in the route and use a compact presentational structure. Extraction
is optional because the route is already small; do not create components that would only wrap a
few lines without clarifying responsibility.

### Game feature

Extract React UI from `game.tsx` into:

- `GameHud`
- `TurnCompleteOverlay`

Add a pure responsive layout function for Phaser scene positions and sizes. `WordGameScene`
recomputes layout on create and resize. `GameHost` and the camera pipeline remain unchanged except
for class names or props required by the responsive shell.

## Vocabulary Workspace UX

### Information hierarchy

The first viewport contains:

1. Compact page header and **Add word** action.
2. Search, category filter, result count, and view control.
3. A shallow metric strip.
4. The start of the result list.

Import, export, and restore-default actions live in a secondary data-management menu or disclosure.

### Search, filters, and pagination

- Search trims whitespace and compares word text, category, and joined answer tokens
  case-insensitively.
- Search and category use logical AND.
- Changing search, category, or view resets the current page to 1.
- Render at most 20 words per page.
- Clamp the page when filtering, deleting, importing, or restoring reduces the total page count.
- Show the current result range, total filtered results, current page, and total pages.
- Grouped view groups only the current filtered page so it cannot render all 181 words at once.

### Add and inline edit

- Add opens one editor below the toolbar.
- Edit opens the editor directly below the selected result.
- Only one editor is open at a time.
- Opening Add closes Edit; opening Edit closes Add.
- Saving and canceling preserve search, category, view, page, and scroll context.
- If a saved word no longer matches the filter, announce success before it leaves the result set.

The editor uses three clear sections:

1. Word and category metadata.
2. Ordered answer tokens.
3. Distractor tokens and difficulty.

Existing automatic tokenization, visual/text token editing, tone/vowel palettes, and validation
remain available.

### Data management and feedback

- Validate imported JSON before showing replacement confirmation.
- Confirmation states incoming and current word counts.
- Never call `replaceWords` before valid data and explicit confirmation.
- Delete and restore defaults retain explicit confirmation.
- Use one `role="status"` region for add, edit, delete, import, export, and restore feedback.

## Summary UX

- Use a compact completion card with a restrained celebration mark.
- Keep the completion message, three metrics, encouragement note, and primary replay action within
  the first 1280 × 720 viewport.
- Display mobile metrics as one compact horizontal strip when possible, falling back to a 2 + 1
  grid without three tall stacked cards.
- **Play another activity** is the primary action.
- **Manage vocabulary** is secondary.
- Zero-result and direct-navigation states remain understandable rather than appearing broken.

## Game UX

### HUD

- Use safe-area-aware padding and a consistent control height.
- Left cluster: word progress and replay pronunciation.
- Right cluster: completed count, elapsed time, and teacher end action.
- Reduce secondary labels on narrow screens while preserving accessible names.
- Keep the end action visually quieter than student-facing controls.

### Play zone

- Define a central play zone below the HUD and above status/teacher hints.
- Size answer slots and tiles with viewport-aware clamps.
- Keep tiles inside horizontal and vertical safe bounds.
- Allow instructions to wrap within a maximum width instead of clipping.
- Preserve interaction behavior for point and drag modes.

### Completion and errors

- Completion overlay keeps the completed word, encouragement, and next action visually dominant.
- Camera status and camera error fallback remain above the scene and below blocking overlays.
- Mouse fallback continues to update the existing input mode.
- Keyboard shortcuts and session transitions remain unchanged.

## State and Data Flow

No persisted state is added.

Vocabulary local state:

- search query
- category
- view
- current page
- add editor open state
- editing word ID
- editor values
- status message

Filtered words, grouped words, total pages, and current page slice are derived values.

Summary continues to derive duration and metrics from the existing session.

Game UI continues to read the existing session and settings. The Phaser layout helper consumes
viewport width, viewport height, answer-token count, tile count, and interaction mode and returns
positions and sizes only.

## Error Handling

- Word validation remains inline in the active editor.
- An invalid import cannot mutate the library.
- Empty filtered results explain how to clear search or category.
- Empty word sets keep Start disabled on the homepage and retain the existing corrective link.
- Camera failures keep the existing explanation and mouse fallback.
- Responsive game layout clamps sizes and spacing rather than throwing on narrow viewports.

## Accessibility

- All actions have accessible names that include the affected word where applicable.
- Radio-card and button selected states are exposed programmatically.
- Focus remains visible on every interactive surface.
- Inline editor controls use labels and preserve logical tab order.
- Pagination announces the current page and disables unavailable directions.
- Status updates use one live region per page.
- Reduced-motion preferences disable nonessential transitions and celebration animation.

## Testing

### Automated

- Pure vocabulary helper tests: normalized search, combined filter, pagination, and page clamping.
- Component tests: Add/Edit exclusivity, inline edit location, pagination, and empty results.
- Summary structure test: primary replay action follows metrics and remains before secondary
  content.
- Pure game layout tests at 1280 × 720, 390 × 844, and a narrow landscape viewport.
- Existing store, game-domain, vision, and audio tests remain unchanged.

### Visual and interaction verification

Check `/words`, `/summary`, and `/game` at:

- 1280 × 720
- 390 × 844

Verify:

- `/words` renders no more than 20 word items and has no horizontal overflow.
- Search, category, pagination, Add, Edit, Save, Cancel, and empty states preserve context.
- `/summary` shows the replay action inside the first desktop viewport.
- `/game` keeps HUD controls, instructions, slots, and tiles inside the viewport.
- Camera error and mouse fallback remain usable.
- Browser console has no new warnings or errors.

Run:

- `pnpm test`
- `pnpm typecheck`
- `pnpm build`

## Acceptance Criteria

- The vocabulary page never renders more than 20 result items at once.
- Mobile vocabulary page height is bounded by the current result page rather than the entire
  library.
- Editing a word does not jump the teacher to the top of the route.
- Summary metrics and replay action are visible without scrolling at 1280 × 720.
- Game instructions do not clip at 390 × 844.
- Game tiles and slots remain inside the safe play zone at tested viewports.
- Existing persisted vocabulary and settings require no migration.
- All automated verification commands pass.
