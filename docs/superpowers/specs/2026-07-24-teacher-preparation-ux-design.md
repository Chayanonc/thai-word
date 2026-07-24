# Teacher Preparation UX Design

## Summary

Redesign the activity setup and vocabulary management pages around the teacher's two primary jobs:

1. Configure and start an activity in about 30 seconds.
2. Find and edit an existing word without losing context in a long library.

The change keeps the existing routes, Zustand store, persisted data, `GameSettings`, and
`WordEntry` structures. It changes information hierarchy, presentation, and local page state
only.

## Goals

- Put the activity's essential settings and start action ahead of explanatory content.
- Keep the primary setup controls and start action within the first desktop viewport at a
  1280 × 720 viewport.
- Make advanced camera settings available without giving them equal visual weight.
- Let teachers search Thai or English words and combine search with category filtering.
- Avoid rendering all 181 current vocabulary cards as one uninterrupted page.
- Let teachers edit a word at its position in the results instead of jumping to the top.
- Preserve all existing words, settings, persistence behavior, and game behavior.
- Provide visible keyboard focus, clear selected states, and accessible status feedback.

## Non-goals

- Changing the game, scoring, hand tracking, speech, or session flow.
- Changing the persisted `GameSettings` or `WordEntry` schemas.
- Adding a backend, accounts, cloud synchronization, or collaborative editing.
- Adding bulk selection, bulk editing, or a new file format.
- Automatically changing a teacher's tokenization or distractor choices.
- Refactoring unrelated routes or the Zustand store.

## Selected Approach

Use a compact, list-first vocabulary page with inline editing and a quick-start setup page with
progressive disclosure.

This approach is preferred over a desktop master-detail layout because it adapts to mobile without
a second interaction model. It is preferred over a modal or drawer editor because inline editing
preserves list context without adding focus trapping, overlay behavior, or another component
dependency.

## Activity Setup Page

### Information hierarchy

Replace the large two-column marketing hero and tall settings card with:

1. A compact page introduction that retains the product title and a short teacher-facing
   explanation.
2. One primary setup panel containing:
   - **Lesson:** category and word count.
   - **Controls:** camera or mouse.
   - **Play style:** point or drag, distractor count, and hover duration.
3. A compact selection summary immediately above the start button.
4. A collapsed **Advanced camera settings** disclosure after the primary action, containing the
   smooth and quality choices.

The privacy and encouragement messages remain available as compact trust notes, but they do not
compete with the setup controls.

### Conditional behavior

- Advanced camera settings are shown only when camera input is selected.
- Selecting mouse input removes the disabled camera-performance block instead of leaving a large
  faded section in the page.
- The category's available word count remains visible next to the category selection.
- The word-count input remains bounded by the number of available words.
- A category with no words keeps the start button disabled and shows the existing corrective
  message next to the action.

### Start summary

Build the summary from current settings without adding persisted state. It should communicate the
selected category, effective word count, and input method in one short line, for example:

> แม่กก · 5 คำ · ใช้มือผ่านกล้อง

The summary updates immediately when any corresponding setting changes.

### Responsive behavior

- At desktop widths, lesson and interaction groups use a balanced two-column layout.
- Below the existing 900px breakpoint, groups stack in a single column.
- Radio choices remain two across above 640px and stack at or below 640px.
- The start summary and primary action stay after the essential settings and before the advanced
  disclosure, so mobile users do not need to pass advanced settings to start.

## Vocabulary Page

### Information hierarchy

The page becomes list-first:

1. Compact page title and primary **Add word** button.
2. Search, category filter, result count, and secondary data-management actions.
3. The add form directly below the controls, shown only after the teacher requests it.
4. Compact paginated results.

Import, export, and restore-default actions move into a visually secondary data-management group.
They remain discoverable but no longer compete with search or editing.

### Search and filtering

- Search matches `word.text`.
- Search trims surrounding whitespace and compares case-insensitively so English searches work
  regardless of letter case.
- Search and category filtering are combined with logical AND.
- Changing the search query or category resets pagination to page 1.
- The result count describes the filtered result, not the entire library.
- A no-result state explains whether the teacher should clear the search or category filter.

### Pagination

- Render at most 20 result items per page.
- Show previous and next controls plus the current page and total page count.
- Disable previous on the first page and next on the last page.
- If deleting or filtering reduces the number of pages, clamp the current page to the last valid
  page.
- Pagination is local UI state and is not persisted.

### Compact result item

Each result item shows:

- Word text as the primary label.
- Category and difficulty as secondary metadata.
- Answer tokens in a compact preview.
- Edit and delete actions with explicit accessible names that include the word.

Desktop results use dense rows or shallow cards. Mobile results stack metadata without returning to
the existing 258px minimum card height.

### Inline editing

- Only one word may be edited at a time.
- Activating Edit expands the existing form directly below that result item.
- The form is prefilled from the selected `WordEntry`.
- Cancel restores the compact item without changing data.
- Save uses the existing `updateWord` store action and retains the current search, filter, page,
  and scroll context.
- If the saved word no longer matches the current search or category, it may leave the result set;
  a visible status message still confirms the save.
- Opening Add closes any active editor. Opening Edit closes the Add form.

The add form retains the existing fields and parsing rules because automated tokenization is
outside this change's confirmed priority.

### Delete and status feedback

- Keep the existing confirmation before deleting a word.
- After deletion, show status feedback within the vocabulary-results region so it is visible near
  the action.
- If the deleted item was being edited, close its editor.
- Keep a single `role="status"` live region for add, edit, delete, import, and restore messages to
  avoid duplicate screen-reader announcements.

### Import, export, and restore

- Export behavior remains unchanged.
- Parse and validate an import before asking for replacement confirmation.
- The confirmation states both the incoming word count and the current word count.
- Canceling the confirmation leaves the current library untouched.
- Restore defaults keeps its destructive confirmation and explicitly states that teacher-created
  words will be removed.

## State and Data Flow

No persisted state is added.

The setup page continues to read `words` and `settings` and call `updateSettings` and
`startSession`.

The vocabulary page adds local state for:

- Search query.
- Category filter.
- Current page.
- Whether the add form is open.
- The ID of the word being edited.
- Form values and one status message.

Filtered and paginated results are derived from `words` and local controls. Add, update, delete,
replace, and restore operations continue to use the existing Zustand actions.

## Component Boundaries

Keep the implementation focused and avoid a new design system. Extract small components from
`words.tsx` only where they clarify responsibilities:

- `WordFilters`: search, category, and result count.
- `WordListItem`: compact display and item actions.
- `WordForm`: shared add/edit fields and actions.
- `Pagination`: page navigation.

Keep the setup route as one route component and reuse the existing `Button`, `GlassPanel`, and CSS
variables.

## Error Handling

- Preserve current required-field validation for word text, category, and answer tokens.
- Display validation errors inside the open add or edit form.
- Keep import parse and schema validation errors within the vocabulary status region.
- Never call `replaceWords` until the imported data is valid and the teacher confirms replacement.
- Do not silently correct or discard token or distractor values.

## Accessibility

- Give every search, filter, pagination, edit, delete, disclosure, and submit control an accessible
  name.
- Make card-style radio focus visible on the outer choice, not only on the visually hidden input.
- Give the Add button and every Edit button `aria-expanded`, with `aria-controls` pointing to the
  corresponding add or edit form region.
- Keep result count and status updates understandable to screen readers.
- Ensure disabled and selected states are distinguishable by more than reduced opacity alone.
- Respect the existing reduced-motion preference.

## Verification

### Automated

- Add tests for search normalization, category combination, pagination, and page clamping.
- Add component-level coverage for opening and canceling inline edit with the existing React
  Testing Library setup.
- Run `pnpm test`.
- Run `pnpm typecheck`.
- Run `pnpm build`.

### Visual and interaction checks

Check both pages at:

- Desktop: 1280 × 720.
- Mobile: 390 × 844.

Verify:

- Essential settings and Start are reachable before advanced settings.
- Advanced camera settings appear only for camera input.
- Search, category, and pagination work together with Thai and English data.
- Inline edit opens at the selected result and preserves context after save or cancel.
- Mobile results remain compact and controls do not overflow.
- Keyboard focus is visible throughout both pages.

## Acceptance Criteria

- A teacher can configure and start an activity without traversing advanced camera controls.
- The setup page's essential controls, summary, and start action fit in the first 1280 × 720
  viewport.
- Searching for a known Thai or English word produces the expected result.
- Category and search filters can be applied together.
- No more than 20 vocabulary results render on one page.
- Editing a result does not scroll the teacher to the top of the page.
- Existing persisted settings and vocabulary remain usable without migration.
- Import never replaces the library without valid data and explicit confirmation.
- Tests, type checking, and production build pass.
