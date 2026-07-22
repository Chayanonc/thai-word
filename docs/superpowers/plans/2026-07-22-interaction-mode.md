# Interaction Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let teachers choose automatic left-to-right pointing or free-order drag-and-drop before a game.

**Architecture:** Persist a two-value `interactionMode` in the existing Zustand settings and pass it into the single Phaser scene. Keep rendering and animation in `WordGameScene`, while small pure placement functions decide which slots may accept a tile and when the word is complete.

**Tech Stack:** React 19, TypeScript, Zustand persist, Phaser 4, Vitest, Vite.

## Global Constraints

- Provide exactly `point` and `drag` interaction modes; do not add automatic switching.
- Default new, migrated, absent, and unknown values to `point`.
- Point mode fills only the leftmost unfilled slot and never starts a drag.
- Drag mode accepts any matching unfilled slot regardless of order.
- Incorrect tile selection or incorrect-slot placement increments `wrongSelections` once.
- Moving over empty stage space does not cancel or increment; losing the pointer for 500 ms cancels without incrementing.
- Duplicate-token tiles and slots remain independent.
- Keep one Phaser scene and preserve the existing performance-mode implementation.
- Incorporate the existing uncommitted drag/drop work in `GameHost.tsx` and `WordGameScene.ts`; do not discard it.
- Add no dependencies and perform no unrelated refactoring.

## File Structure

- Create `src/features/game/domain/placement.ts`: pure slot targeting, validation, and completion rules.
- Create `src/features/game/domain/placement.test.ts`: verify point order, arbitrary drag targets, filled slots, mismatches, duplicates, and completion.
- Modify `src/types/game.ts`: add `InteractionMode` and `GameSettings.interactionMode`.
- Modify `src/stores/useGameStore.ts`: add the default, sanitize migration, and increment storage version.
- Modify `src/stores/useGameStore.test.ts`: verify missing and unknown mode migration.
- Modify `src/routes/index.tsx`: add the two setup choices.
- Modify `src/features/game/components/GameHost.tsx`: pass the mode to Phaser and make ready copy mode-specific.
- Modify `src/features/game/scenes/WordGameScene.ts`: share slot state across both interaction flows and allow free-order drag placement.

---

### Task 1: Define and test placement rules

**Files:**
- Create: `src/features/game/domain/placement.test.ts`
- Create: `src/features/game/domain/placement.ts`

**Interfaces:**
- Produces: `PlacementSlotState { expectedToken: string; filled: boolean }`.
- Produces: `findPointTargetSlot(slots: PlacementSlotState[]): number | null`.
- Produces: `canPlaceTile(tileLabel: string, targetSlotIndex: number, slots: PlacementSlotState[]): boolean`.
- Produces: `isPlacementComplete(slots: PlacementSlotState[]): boolean`.

- [ ] **Step 1: Write the failing placement tests**

Create `src/features/game/domain/placement.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import {
  canPlaceTile,
  findPointTargetSlot,
  isPlacementComplete,
  type PlacementSlotState,
} from './placement'

const slots = (...values: Array<[string, boolean]>): PlacementSlotState[] =>
  values.map(([expectedToken, filled]) => ({ expectedToken, filled }))

describe('placement rules', () => {
  it('ให้ point mode เลือกเฉพาะช่องว่างซ้ายสุด', () => {
    expect(findPointTargetSlot(slots(['ก', true], ['า', false], ['ง', false]))).toBe(1)
    expect(findPointTargetSlot(slots(['ก', true], ['า', true]))).toBeNull()
  })

  it('ยอมรับ tile ที่ตรงกับช่องว่างเป้าหมาย', () => {
    const state = slots(['ก', false], ['า', false])
    expect(canPlaceTile('า', 1, state)).toBe(true)
  })

  it('ปฏิเสธช่องที่เติมแล้ว ช่องที่ไม่ตรง และ index ที่ไม่มี', () => {
    const state = slots(['ก', true], ['า', false])
    expect(canPlaceTile('ก', 0, state)).toBe(false)
    expect(canPlaceTile('ก', 1, state)).toBe(false)
    expect(canPlaceTile('ก', 2, state)).toBe(false)
  })

  it('รองรับ token ซ้ำในคนละช่อง', () => {
    const state = slots(['า', false], ['ก', true], ['า', false])
    expect(canPlaceTile('า', 0, state)).toBe(true)
    expect(canPlaceTile('า', 2, state)).toBe(true)
  })

  it('จบเมื่อทุกช่องถูกเติมเท่านั้น', () => {
    expect(isPlacementComplete(slots(['ก', true], ['า', false]))).toBe(false)
    expect(isPlacementComplete(slots(['ก', true], ['า', true]))).toBe(true)
    expect(isPlacementComplete([])).toBe(false)
  })
})
```

- [ ] **Step 2: Run the test and confirm the missing-module failure**

Run:

```bash
pnpm test -- src/features/game/domain/placement.test.ts
```

Expected: FAIL because `./placement` does not exist.

- [ ] **Step 3: Implement the minimal pure rules**

Create `src/features/game/domain/placement.ts`:

```ts
export interface PlacementSlotState {
  expectedToken: string
  filled: boolean
}

export function findPointTargetSlot(slots: PlacementSlotState[]) {
  const index = slots.findIndex((slot) => !slot.filled)
  return index >= 0 ? index : null
}

export function canPlaceTile(
  tileLabel: string,
  targetSlotIndex: number,
  slots: PlacementSlotState[],
) {
  const slot = slots[targetSlotIndex]
  return Boolean(slot && !slot.filled && slot.expectedToken === tileLabel)
}

export function isPlacementComplete(slots: PlacementSlotState[]) {
  return slots.length > 0 && slots.every((slot) => slot.filled)
}
```

- [ ] **Step 4: Run the focused test**

Run:

```bash
pnpm test -- src/features/game/domain/placement.test.ts
```

Expected: 5 tests PASS.

- [ ] **Step 5: Commit the placement rules**

```bash
git add src/features/game/domain/placement.ts \
  src/features/game/domain/placement.test.ts
git diff --cached --check
git commit -m "feat(game): add placement rules"
```

### Task 2: Persist and display the interaction setting

**Files:**
- Modify: `src/types/game.ts:1-25`
- Modify: `src/stores/useGameStore.ts:16-65,169-181`
- Modify: `src/stores/useGameStore.test.ts:1-106`
- Modify: `src/routes/index.tsx:1-177`

**Interfaces:**
- Produces: `InteractionMode = 'point' | 'drag'`.
- Extends: `GameSettings.interactionMode: InteractionMode`.
- Produces: persisted setup selection with `point` fallback.

- [ ] **Step 1: Write failing migration assertions**

In `src/stores/useGameStore.test.ts`, add `interactionMode: 'point'` to the typed `settings` fixture. Extend the existing missing-setting migration expectation with:

```ts
interactionMode: 'point',
```

Then add this test inside `useGameStore settings migration`:

```ts
it('แทนค่า interaction mode ที่ไม่รู้จักด้วยโหมดชี้อัตโนมัติ', () => {
  const migrated = migratePersistedGameState({
    words,
    settings: { ...settings, interactionMode: 'unknown' },
  })

  expect(migrated.settings.interactionMode).toBe('point')
  expect(migrated.settings.performanceMode).toBe('smooth')
})
```

- [ ] **Step 2: Run the store test and confirm the type/runtime failure**

Run:

```bash
pnpm test -- src/stores/useGameStore.test.ts
```

Expected: FAIL because migrated settings do not yet contain `interactionMode`.

- [ ] **Step 3: Add the type, default, and safe migration**

In `src/types/game.ts`, add:

```ts
export type InteractionMode = 'point' | 'drag'
```

Extend `GameSettings`:

```ts
export interface GameSettings {
  category: string
  wordCount: number
  distractorCount: number
  hoverDurationMs: number
  inputMode: InputMode
  performanceMode: PerformanceMode
  interactionMode: InteractionMode
}
```

In `src/stores/useGameStore.ts`, extend `initialSettings`:

```ts
const initialSettings: GameSettings = {
  category: 'ทั้งหมด',
  wordCount: 5,
  distractorCount: 2,
  hoverDurationMs: 900,
  inputMode: 'camera',
  performanceMode: 'smooth',
  interactionMode: 'point',
}
```

Extend the existing `settings` normalization inside `migratePersistedGameState`:

```ts
const settings: GameSettings = {
  ...initialSettings,
  ...persistedSettings,
  performanceMode:
    persistedSettings?.performanceMode === 'quality' ? 'quality' : 'smooth',
  interactionMode:
    persistedSettings?.interactionMode === 'drag' ? 'drag' : 'point',
}
```

Increment the persisted version:

```ts
version: 6,
```

- [ ] **Step 4: Run the store tests**

Run:

```bash
pnpm test -- src/stores/useGameStore.test.ts
```

Expected: all store tests PASS.

- [ ] **Step 5: Add the setup choices**

Change the type import in `src/routes/index.tsx`:

```ts
import type { InputMode, InteractionMode, PerformanceMode } from '../types/game'
```

Add this fieldset after the input-mode fieldset and before the performance fieldset:

```tsx
<fieldset className="mode-picker">
  <legend>วิธีเลือกตัวอักษร</legend>
  {([
    ['point', '☝️', 'ชี้แล้วใส่อัตโนมัติ', 'เรียงจากซ้ายไปขวา เหมาะกับผู้เริ่มต้น'],
    ['drag', '↗️', 'ลากไปวาง', 'เลือกเติมช่องที่ตรงกันช่องไหนก่อนก็ได้'],
  ] as const).map(([mode, icon, title, description]) => (
    <label
      key={mode}
      className={settings.interactionMode === mode ? 'mode-option selected' : 'mode-option'}
    >
      <input
        type="radio"
        name="interactionMode"
        value={mode}
        checked={settings.interactionMode === mode}
        onChange={() => updateSettings({ interactionMode: mode as InteractionMode })}
      />
      <span className="mode-icon">{icon}</span>
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
    </label>
  ))}
</fieldset>
```

Reuse the existing `.mode-picker` and `.mode-option` styles; add no new CSS.

- [ ] **Step 6: Type-check the setting and UI**

Run:

```bash
pnpm typecheck
```

Expected: PASS with no TypeScript errors.

- [ ] **Step 7: Commit the settings unit**

```bash
git add src/types/game.ts src/stores/useGameStore.ts \
  src/stores/useGameStore.test.ts src/routes/index.tsx
git diff --cached --check
git commit -m "feat(setup): add interaction mode choice"
```

### Task 3: Integrate both modes into the shared Phaser scene

**Files:**
- Modify: `src/features/game/components/GameHost.tsx:1-190`
- Modify: `src/features/game/scenes/WordGameScene.ts:1-360`

**Interfaces:**
- Consumes: `settings.interactionMode` from Task 2.
- Consumes: `findPointTargetSlot`, `canPlaceTile`, and `isPlacementComplete` from Task 1.
- Produces: point selection into the leftmost open slot and drag placement into any matching open slot.

- [ ] **Step 1: Pass the interaction mode into the scene**

In `src/features/game/components/GameHost.tsx`, add the scene option:

```ts
const scene = new WordGameScene({
  word,
  distractorCount: settings.distractorCount,
  hoverDurationMs: settings.hoverDurationMs,
  interactionMode: settings.interactionMode,
  pointer: pointerRef.current,
  onWrong,
  onComplete,
})
```

Add `settings.interactionMode` to the Phaser-creation effect dependency list:

```ts
}, [
  onComplete,
  onWrong,
  settings.distractorCount,
  settings.hoverDurationMs,
  settings.interactionMode,
  word,
])
```

Make the camera-ready copy accurate for both modes by replacing the `ready` entry with a generic value:

```ts
ready: 'พบมือแล้ว',
```

In the rendered status, use:

```tsx
{cameraStatus === 'ready'
  ? `${statusLabel.ready} · ${
      settings.interactionMode === 'drag'
        ? 'ชี้ค้างเพื่อจับ แล้วลากไปวาง'
        : 'ชี้ค้างเพื่อเลือกตัวอักษร'
    }`
  : statusLabel[cameraStatus]}
```

- [ ] **Step 2: Add shared slot state and mode-aware selection**

In `src/features/game/scenes/WordGameScene.ts`, import the type and placement rules:

```ts
import type { InteractionMode, WordEntry } from '../../../types/game'
import {
  canPlaceTile,
  findPointTargetSlot,
  isPlacementComplete,
} from '../domain/placement'
```

Extend `SceneOptions`:

```ts
interactionMode: InteractionMode
```

Extend `SlotView`:

```ts
interface SlotView {
  expectedToken: string
  filled: boolean
  x: number
  y: number
  width: number
  height: number
  background: Phaser.GameObjects.Graphics
  text: Phaser.GameObjects.Text
}
```

Remove `nextTokenIndex`. In the constructor, choose the hover duration by mode:

```ts
const selectionDurationMs =
  options.interactionMode === 'drag'
    ? Math.max(550, options.hoverDurationMs - 300)
    : options.hoverDurationMs
this.hoverSelector = new HoverSelector(selectionDurationMs)
```

When creating helper text, replace the hard-coded value with:

```ts
this.instructionText()
```

Replace the selected-tile branch in `update`:

```ts
if (hover.selectedId) {
  if (this.options.interactionMode === 'drag') {
    this.beginDrag(hover.selectedId)
  } else {
    this.selectPointedTile(hover.selectedId)
  }
}
```

- [ ] **Step 3: Initialize each slot with its answer and filled state**

In `createAnswerSlots`, map the expected token and return it with `filled: false`:

```ts
this.slots = this.options.word.answerTokens.map((expectedToken, index) => {
  const x = startX + index * (slotWidth + gap)
  const height = 96
  const background = this.add.graphics().setDepth(20)
  const text = this.add
    .text(x, y, '', {
      fontFamily: 'Noto Sans Thai Looped Variable, Noto Sans Thai, sans-serif',
      fontSize: `${Math.min(52, slotWidth * 0.52)}px`,
      fontStyle: 'bold',
      color: '#263238',
    })
    .setOrigin(0.5)
    .setDepth(22)
  const slot = {
    expectedToken,
    filled: false,
    x,
    y,
    width: slotWidth,
    height,
    background,
    text,
  }
  this.drawEmptySlot(slot, false)
  return slot
})
```

- [ ] **Step 4: Implement point selection and common placement**

Add these methods:

```ts
private selectPointedTile(tileId: string) {
  const tile = this.tiles.find((item) => item.id === tileId)
  const slotIndex = findPointTargetSlot(this.slots)
  this.hoverSelector.reset()
  if (!tile || slotIndex === null) return

  this.attemptPlacement(tile, slotIndex, false)
}

private attemptPlacement(tile: TileView, slotIndex: number, fromDrag: boolean) {
  if (!canPlaceTile(tile.label, slotIndex, this.slots)) {
    this.feedback.incorrect()
    this.options.onWrong()
    this.helperText.setText('เกือบแล้ว ลองอีกครั้งนะ')
    this.cameras.main.shake(110, 0.004)
    if (fromDrag) {
      this.returnTile(tile, true)
    } else {
      this.tweens.add({
        targets: tile.container,
        angle: { from: -5, to: 5 },
        duration: 55,
        yoyo: true,
        repeat: 2,
        onComplete: () => tile.container.setAngle(0),
      })
    }
    return
  }

  this.placeTile(tile, slotIndex)
}

private placeTile(tile: TileView, slotIndex: number) {
  const slot = this.slots[slotIndex]
  slot.filled = true
  this.feedback.correct()
  this.tweens.killTweensOf(tile.container)
  tile.container.setDepth(30)
  this.tweens.add({
    targets: tile.container,
    x: slot.x,
    y: slot.y,
    scale: 0.78,
    duration: 380,
    ease: 'Back.out',
    onComplete: () => {
      tile.container.setVisible(false)
      slot.background.clear()
      slot.background.fillStyle(0xdaf7e5, 0.98)
      slot.background.fillRoundedRect(
        slot.x - slot.width / 2,
        slot.y - slot.height / 2,
        slot.width,
        slot.height,
        18,
      )
      slot.text.setText(tile.label)
    },
  })

  if (isPlacementComplete(this.slots)) {
    this.completed = true
    this.helperText.setText(`สำเร็จ! “${this.options.word.text}”`)
    this.time.delayedCall(550, () => {
      this.feedback.complete()
      this.options.onComplete()
    })
  } else {
    this.helperText.setText(
      this.options.interactionMode === 'drag'
        ? 'ถูกต้อง! เลือกช่องที่ตรงกันช่องไหนก่อนก็ได้'
        : 'ถูกต้อง! เลือกตัวถัดไปได้เลย',
    )
  }
}
```

- [ ] **Step 5: Allow drag targeting of every empty slot**

Replace `updateDrag` and the current `dropTile` with:

```ts
private updateDrag(x: number, y: number, time: number) {
  const tile = this.draggedTile
  if (!tile) return

  tile.container.setPosition(x, y - 26)
  const targetSlotIndex = this.slots.findIndex(
    (slot) =>
      !slot.filled &&
      Math.abs(x - slot.x) <= slot.width / 2 + 18 &&
      Math.abs(y - slot.y) <= slot.height / 2 + 18,
  )

  this.slots.forEach((slot, index) => {
    if (!slot.filled) this.drawEmptySlot(slot, index === targetSlotIndex)
  })

  const targetId = targetSlotIndex >= 0 ? `slot-${targetSlotIndex}` : null
  const drop = this.dropSelector.update(targetId, time)
  this.drawHoverRing(x, y, drop.progress)
  if (drop.selectedId && targetSlotIndex >= 0) {
    this.dropTile(targetSlotIndex)
  }
}

private dropTile(slotIndex: number) {
  const tile = this.draggedTile
  if (!tile) return

  this.draggedTile = null
  this.dropSelector.reset()
  this.hoverRing.clear()
  this.resetEmptySlots()
  this.attemptPlacement(tile, slotIndex, true)
}
```

Add this helper and update `cancelDrag` to use it:

```ts
private resetEmptySlots() {
  this.slots.forEach((slot) => {
    if (!slot.filled) this.drawEmptySlot(slot, false)
  })
}
```

Replace the old `drawEmptySlot(this.slots[this.nextTokenIndex], false)` call in `cancelDrag` with:

```ts
this.resetEmptySlots()
```

Replace the cancellation helper copy with:

```ts
this.helperText.setText(this.instructionText())
```

- [ ] **Step 6: Add mode-specific instructions**

Add:

```ts
private instructionText() {
  return this.options.interactionMode === 'drag'
    ? 'ชี้ค้างเพื่อจับ แล้วลากไปวางในช่องที่ตรงกัน'
    : 'ชี้ค้างที่ตัวอักษร ระบบจะใส่ช่องถัดไปให้อัตโนมัติ'
}
```

Keep the existing 500 ms pointer-loss cancellation, tile-home coordinates, slot drawing, pointer drawing, and hover ring implementation unchanged.

- [ ] **Step 7: Run focused and full automated verification**

Run:

```bash
pnpm test -- src/features/game/domain/placement.test.ts \
  src/features/game/domain/buildTiles.test.ts \
  src/features/game/interaction/HoverSelector.test.ts
pnpm test
pnpm typecheck
pnpm build
```

Expected: focused tests PASS, all tests PASS, type checking exits 0, and production build exits 0.

- [ ] **Step 8: Review and commit the integrated interaction work**

Review the complete formerly-uncommitted interaction diff because it is now intentionally part of this feature:

```bash
git diff --check
git diff -- src/features/game/components/GameHost.tsx \
  src/features/game/scenes/WordGameScene.ts
```

Expected: the diff contains the approved drag/drop implementation plus mode selection and arbitrary-slot placement; performance profile camera constraints remain intact.

Then commit both files:

```bash
git add src/features/game/components/GameHost.tsx \
  src/features/game/scenes/WordGameScene.ts
git diff --cached --check
git commit -m "feat(game): add configurable interactions"
```

### Task 4: Verify both modes in the browser

**Files:**
- No source changes expected.

**Interfaces:**
- Consumes: completed setup, store, GameHost, scene, and placement rules.
- Produces: browser evidence for persistence and both mouse interaction paths.

- [ ] **Step 1: Start the development server**

Run:

```bash
pnpm dev --host 127.0.0.1
```

Expected: Vite serves `http://127.0.0.1:5173/`.

- [ ] **Step 2: Verify point mode**

Choose mouse input and **ชี้แล้วใส่อัตโนมัติ**, start a game, and hover over the correct first tile without dragging.

Expected: the tile animates into the leftmost slot automatically. Hovering a later token first increments “เลือกผิด” once and does not fill a slot.

- [ ] **Step 3: Verify free-order drag mode**

Return to setup, choose **ลากไปวาง**, start a game, grab a token for a later answer slot, and drag it to that matching slot before filling earlier slots.

Expected: the later slot fills successfully. Dragging a token to a mismatched empty slot returns it home and increments “เลือกผิด” once.

- [ ] **Step 4: Verify cancellation and persistence**

While dragging, move through empty stage space and confirm the tile remains grabbed. Move the pointer outside the stage for at least 500 ms and confirm the tile returns without incrementing “เลือกผิด”. Reload setup and confirm **ลากไปวาง** remains selected.

- [ ] **Step 5: Run final verification and inspect repository state**

Run:

```bash
pnpm test
pnpm typecheck
pnpm build
git diff --check
git status --short
```

Expected: tests, type checking, and build exit 0; no interaction source files remain uncommitted.
