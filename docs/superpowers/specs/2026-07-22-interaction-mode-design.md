# Interaction Mode Design

## Context

The game originally placed a correctly pointed-at tile into the next answer slot automatically. An uncommitted change adds grab-and-drag behavior, but it currently accepts only the next left-to-right slot. Teachers need to choose the interaction style before an activity, and drag mode must allow students to complete answer slots in any order.

## Goal

Add two persisted interaction modes:

- `point`: point at a tile and hold; the game places a correct tile into the next empty slot from left to right.
- `drag`: point at a tile and hold to grab it, then drag it into any matching empty answer slot.

New and migrated users default to `point`.

## Non-goals

- Automatically changing interaction mode during a game.
- Allowing students to rearrange a tile after it has been placed correctly.
- Changing camera tracking, pointer smoothing, performance presets, word data, or scoring policy.
- Creating separate Phaser scenes for each interaction mode.

## Setup experience

The activity setup page adds a two-choice fieldset titled **วิธีเลือกตัวอักษร**:

- **ชี้แล้วใส่อัตโนมัติ** — easier for beginning students; correct tiles fill from left to right.
- **ลากไปวาง** — students may fill matching answer slots in any order.

The choice applies to both camera and mouse input and remains enabled in either input mode. It is persisted with the existing game settings.

## Data model and migration

Extend `GameSettings` with:

```ts
interactionMode: 'point' | 'drag'
```

Increment the Zustand storage version. Migration must merge existing settings with the current defaults, preserve words and every other setting, and set an absent or unknown interaction mode to `point`.

## Architecture

Keep one `WordGameScene` because both modes share tile creation, slots, pointer input, animation, feedback, completion, and cleanup. Pass `interactionMode` through `GamePage` and `GameHost` in the existing `settings` object, then include it in `SceneOptions`.

Move placement decisions into small pure domain functions so ordering and duplicate-token behavior can be tested without Phaser. The scene remains responsible for pointer hit testing, animation, sound, and callbacks.

## Slot state

Each answer slot has:

- Its original answer index.
- Its expected token from `word.answerTokens[index]`.
- A `filled` state.
- Its existing position, dimensions, background, and text view.

Completion is based on the number of filled slots equaling `answerTokens.length`, not on a left-to-right cursor.

Each answer tile remains a distinct tile even when multiple tiles have the same label. A matching tile may fill any unfilled slot that expects that label. Once placed, the tile becomes hidden and the slot becomes filled.

## Point mode behavior

1. The pointer hovers over a visible tile for the configured duration.
2. The game chooses the leftmost unfilled slot.
3. If the tile label matches that slot's expected token, the tile animates into the slot and fills it.
4. If it does not match, the game plays incorrect feedback, increments `wrongSelections`, and leaves the tile available.
5. Point mode never starts a drag and does not require hovering over an answer slot.

Although the common slot state supports arbitrary order, point mode always progresses left to right because it targets only the leftmost unfilled slot.

## Drag mode behavior

1. The pointer hovers over a visible tile long enough to grab it.
2. The tile follows the pointer while grabbed.
3. Every unfilled answer slot is a valid drop target candidate; filled slots are ignored.
4. Hovering over an unfilled slot for the drop duration attempts placement in that exact slot.
5. If the tile label matches the slot's expected token, that slot is filled even when earlier slots remain empty.
6. If the label does not match, the game plays incorrect feedback, increments `wrongSelections`, and returns the tile home.
7. Moving between slots or over empty stage space keeps the tile grabbed and does not affect the score.
8. If the pointer leaves the game stage or the hand disappears for at least 500 ms, the drag is cancelled and the tile returns home without incrementing `wrongSelections`.

## Duplicate tokens

Duplicate labels are resolved by slot expectation rather than tile identity. For example, if two empty slots expect `า`, either visible `า` tile may fill either slot. Filling one does not fill or block the other; the remaining visible `า` tile can fill the remaining slot.

## Feedback and completion

- Correct placement uses the existing correct sound and green filled-slot presentation.
- Incorrect point selection or incorrect-slot placement uses the existing incorrect sound, helper message, shake, and `onWrong` callback.
- Cancelled drag returns the tile without incorrect feedback.
- After every correct placement, the game checks all slots. When all are filled, it plays completion feedback and calls `onComplete` once.
- Helper text is mode-specific: point mode explains pointing and holding; drag mode explains grabbing and dragging to any matching slot.

## Testing

Automated tests must cover:

- Settings migration defaults missing and unknown interaction modes to `point` while preserving other settings.
- Point mode chooses only the leftmost unfilled slot.
- Drag mode accepts any matching unfilled slot regardless of order.
- Filled slots cannot be selected again.
- A mismatched tile/slot pair is rejected.
- Duplicate tokens can fill distinct matching slots.
- Completion becomes true only after every slot is filled.
- Existing hand-tracking, pointer, hover, store, and tile-building tests continue to pass.

Manual browser verification must cover both interaction modes with mouse input, including out-of-order drag placement, incorrect-slot return, drag cancellation after leaving the stage, and persisted setup selection.

## Success criteria

- Teachers can choose either interaction mode before starting and the selection survives reload.
- Point mode retains the original automatic left-to-right experience.
- Drag mode allows correct out-of-order placement into any empty matching slot.
- Incorrect slots count as one retry; cancelled drags and movement outside slots do not.
- Duplicate-token words complete correctly.
- Tests, type checking, and the production build pass without overwriting the existing uncommitted drag-and-drop work.
