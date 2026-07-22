# Hand Tracking Performance Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let teachers choose a responsive 640×360/20 FPS hand-tracking preset or the existing 1280×720/~30 FPS preset before starting the game.

**Architecture:** Store only a two-value `performanceMode` in the existing Zustand settings. Resolve that value through a small vision configuration module, then use the resulting camera size, detection interval, and smoothing alpha inside `GameHost` and `HandTracker`. Keep camera frames, landmarks, Phaser rendering, and all interaction state on the client.

**Tech Stack:** React 19, TypeScript, Zustand persist, MediaPipe Tasks Vision, Web Workers, Vitest, Testing Library, Vite.

## Global Constraints

- Provide exactly two presets: `smooth` and `quality`; do not add automatic detection or individual technical controls.
- `smooth` maps to 640×360, a 50 ms detection interval, and smoothing alpha `0.55`.
- `quality` maps to 1280×720, a 34 ms detection interval, and smoothing alpha `0.42`.
- Default new and migrated users to `smooth`; preserve all existing words and other settings.
- Mouse mode must not initialize hand tracking, and the preset must not affect mouse behavior.
- Keep all camera frames and landmarks on the client.
- Preserve the pre-existing uncommitted changes in `src/features/game/components/GameHost.tsx` and `src/features/game/scenes/WordGameScene.ts`.
- Add no dependencies and perform no unrelated refactoring.

## File Structure

- Create `src/features/game/vision/handTrackingPerformance.ts`: own the preset-to-runtime mapping and safe fallback.
- Create `src/features/game/vision/handTrackingPerformance.test.ts`: verify both mappings and unknown-value fallback.
- Modify `src/types/game.ts`: define `PerformanceMode` and add it to `GameSettings`.
- Modify `src/stores/useGameStore.ts`: add the default, migrate persisted state safely, and increment the storage version.
- Modify `src/stores/useGameStore.test.ts`: verify migration and update the typed settings fixture.
- Modify `src/routes/index.tsx`: render the two teacher-facing choices.
- Modify `src/styles.css`: show a disabled camera-performance picker clearly in mouse mode.
- Modify `src/features/game/vision/HandTracker.ts`: accept a detection interval and isolate its frame-capture decision for testing.
- Create `src/features/game/vision/HandTracker.test.ts`: verify interval throttling and busy-frame backpressure.
- Modify `src/features/game/components/GameHost.tsx`: apply the selected profile to camera constraints, smoothing, and the tracker interval while preserving the existing drag/drop copy change.

---

### Task 1: Define and verify the performance profiles

**Files:**
- Create: `src/features/game/vision/handTrackingPerformance.test.ts`
- Create: `src/features/game/vision/handTrackingPerformance.ts`
- Modify: `src/types/game.ts:1-3`

**Interfaces:**
- Produces: `PerformanceMode = 'smooth' | 'quality'`.
- Produces: `HandTrackingProfile` with `width`, `height`, `detectionIntervalMs`, and `smoothingAlpha` numeric fields.
- Produces: `getHandTrackingProfile(mode: unknown): HandTrackingProfile` with `smooth` fallback.

- [ ] **Step 1: Write the failing profile tests**

Create `src/features/game/vision/handTrackingPerformance.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { getHandTrackingProfile } from './handTrackingPerformance'

describe('getHandTrackingProfile', () => {
  it('คืนค่าพรีเซ็ตลื่นไหลสำหรับเครื่องทั่วไป', () => {
    expect(getHandTrackingProfile('smooth')).toEqual({
      width: 640,
      height: 360,
      detectionIntervalMs: 50,
      smoothingAlpha: 0.55,
    })
  })

  it('คืนค่าพรีเซ็ตคมชัดสำหรับเครื่องที่แรงกว่า', () => {
    expect(getHandTrackingProfile('quality')).toEqual({
      width: 1280,
      height: 720,
      detectionIntervalMs: 34,
      smoothingAlpha: 0.42,
    })
  })

  it('กลับไปใช้โหมดลื่นไหลเมื่อค่าที่บันทึกไว้ไม่ถูกต้อง', () => {
    expect(getHandTrackingProfile('unsupported')).toEqual(
      getHandTrackingProfile('smooth'),
    )
  })
})
```

- [ ] **Step 2: Run the new test and confirm the missing-module failure**

Run:

```bash
pnpm test -- src/features/game/vision/handTrackingPerformance.test.ts
```

Expected: FAIL because `./handTrackingPerformance` does not exist.

- [ ] **Step 3: Add the performance-mode type and minimal profile resolver**

Add to `src/types/game.ts`:

```ts
export type PerformanceMode = 'smooth' | 'quality'
```

Create `src/features/game/vision/handTrackingPerformance.ts`:

```ts
import type { PerformanceMode } from '../../../types/game'

export interface HandTrackingProfile {
  width: number
  height: number
  detectionIntervalMs: number
  smoothingAlpha: number
}

const profiles: Record<PerformanceMode, HandTrackingProfile> = {
  smooth: {
    width: 640,
    height: 360,
    detectionIntervalMs: 50,
    smoothingAlpha: 0.55,
  },
  quality: {
    width: 1280,
    height: 720,
    detectionIntervalMs: 34,
    smoothingAlpha: 0.42,
  },
}

export function getHandTrackingProfile(mode: unknown): HandTrackingProfile {
  return mode === 'quality' ? profiles.quality : profiles.smooth
}
```

- [ ] **Step 4: Run the focused tests**

Run:

```bash
pnpm test -- src/features/game/vision/handTrackingPerformance.test.ts
```

Expected: 3 tests PASS.

- [ ] **Step 5: Commit the profile unit**

```bash
git add src/types/game.ts \
  src/features/game/vision/handTrackingPerformance.ts \
  src/features/game/vision/handTrackingPerformance.test.ts
git diff --cached --check
git commit -m "feat(vision): add performance profiles"
```

### Task 2: Persist the preset and expose it in activity setup

**Files:**
- Modify: `src/stores/useGameStore.ts:16-22,42,145-167`
- Modify: `src/stores/useGameStore.test.ts:1-70`
- Modify: `src/routes/index.tsx:1-149`
- Modify: `src/styles.css:297-383`
- Modify: `src/types/game.ts:14-20`

**Interfaces:**
- Consumes: `PerformanceMode` from Task 1.
- Produces: `migratePersistedGameState(persistedState: unknown)` returning valid `words` and complete `GameSettings`.
- Produces: persisted `settings.performanceMode` selected through the setup page.

- [ ] **Step 1: Update the typed fixture and write failing migration tests**

In `src/stores/useGameStore.test.ts`, import `migratePersistedGameState` with the store, add `performanceMode: 'smooth'` to the existing `settings` fixture, then add:

```ts
describe('useGameStore settings migration', () => {
  it('เพิ่มโหมดลื่นไหลโดยไม่ทำค่าตั้งเดิมหาย', () => {
    const migrated = migratePersistedGameState({
      words,
      settings: {
        category: 'ทดสอบ',
        wordCount: 2,
        distractorCount: 1,
        hoverDurationMs: 800,
        inputMode: 'camera',
      },
    })

    expect(migrated.settings).toEqual({
      category: 'ทดสอบ',
      wordCount: 2,
      distractorCount: 1,
      hoverDurationMs: 800,
      inputMode: 'camera',
      performanceMode: 'smooth',
    })
    expect(migrated.words).toEqual(expect.arrayContaining(words))
  })

  it('แทนค่า performance mode ที่ไม่รู้จักด้วยโหมดลื่นไหล', () => {
    const migrated = migratePersistedGameState({
      words,
      settings: { ...settings, performanceMode: 'fastest' },
    })

    expect(migrated.settings.performanceMode).toBe('smooth')
  })
})
```

- [ ] **Step 2: Run the store test and confirm it fails**

Run:

```bash
pnpm test -- src/stores/useGameStore.test.ts
```

Expected: FAIL because `migratePersistedGameState` is not exported and the initial settings do not yet contain `performanceMode`.

- [ ] **Step 3: Extend the settings, add the default, and extract migration**

Extend `GameSettings` in `src/types/game.ts`:

```ts
export interface GameSettings {
  category: string
  wordCount: number
  distractorCount: number
  hoverDurationMs: number
  inputMode: InputMode
  performanceMode: PerformanceMode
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
}
```

Keep `PersistedGameState`, then add this function before the store creation:

```ts
export const migratePersistedGameState = (persistedState: unknown) => {
  const persisted = persistedState as Partial<PersistedGameState>
  const words = syncDefaultWords(persisted.words ?? [])
  const persistedSettings = persisted.settings as Partial<GameSettings> | undefined
  const settings: GameSettings = {
    ...initialSettings,
    ...persistedSettings,
    performanceMode:
      persistedSettings?.performanceMode === 'quality' ? 'quality' : 'smooth',
  }
  const categoryExists =
    settings.category === 'ทั้งหมด' ||
    words.some((word) => word.category === settings.category)

  return {
    words,
    settings: {
      ...settings,
      category: categoryExists ? settings.category : 'ทั้งหมด',
    },
  }
}
```

Replace the inline migration and increment the version:

```ts
version: 5,
migrate: migratePersistedGameState,
```

- [ ] **Step 4: Run the store tests**

Run:

```bash
pnpm test -- src/stores/useGameStore.test.ts
```

Expected: all store tests PASS.

- [ ] **Step 5: Add the two setup choices**

Change the type import in `src/routes/index.tsx`:

```ts
import type { InputMode, PerformanceMode } from '../types/game'
```

After the existing input-mode fieldset, add:

```tsx
<fieldset className="mode-picker" disabled={settings.inputMode === 'mouse'}>
  <legend>ประสิทธิภาพกล้อง</legend>
  {([
    ['smooth', '⚡', 'ลื่นไหล', 'เหมาะกับเครื่องทั่วไปและเครื่องสเปกต่ำ'],
    ['quality', '✨', 'คมชัด', 'เหมาะกับเครื่องที่ประมวลผลได้เร็ว'],
  ] as const).map(([mode, icon, title, description]) => (
    <label
      key={mode}
      className={
        settings.performanceMode === mode ? 'mode-option selected' : 'mode-option'
      }
    >
      <input
        type="radio"
        name="performanceMode"
        value={mode}
        checked={settings.performanceMode === mode}
        onChange={() =>
          updateSettings({ performanceMode: mode as PerformanceMode })
        }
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

In `src/styles.css`, add after the `.mode-picker` rules:

```css
.mode-picker:disabled {
  opacity: 0.55;
}

.mode-picker:disabled .mode-option {
  cursor: not-allowed;
}
```

- [ ] **Step 6: Type-check the persisted setting and setup UI**

Run:

```bash
pnpm typecheck
```

Expected: PASS with no TypeScript errors.

- [ ] **Step 7: Commit the settings unit**

```bash
git add src/types/game.ts src/stores/useGameStore.ts \
  src/stores/useGameStore.test.ts src/routes/index.tsx src/styles.css
git diff --cached --check
git commit -m "feat(setup): add tracking preset choice"
```

### Task 3: Make frame throttling configurable and testable

**Files:**
- Create: `src/features/game/vision/HandTracker.test.ts`
- Modify: `src/features/game/vision/HandTracker.ts:3-82`

**Interfaces:**
- Produces: `FrameCaptureState` describing tracker readiness, worker busy state, video readiness, elapsed time, and detection interval.
- Produces: `shouldCaptureFrame(state: FrameCaptureState): boolean`.
- Extends: `new HandTracker(video, callbacks, detectionIntervalMs?)`, preserving `34` ms as the constructor default.

- [ ] **Step 1: Write failing scheduling tests**

Create `src/features/game/vision/HandTracker.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { shouldCaptureFrame } from './HandTracker'

const readyState = {
  trackerReady: true,
  workerBusy: false,
  videoReady: true,
  elapsedMs: 50,
  detectionIntervalMs: 50,
}

describe('shouldCaptureFrame', () => {
  it('จับ frame เมื่อครบช่วงเวลาของ preset', () => {
    expect(shouldCaptureFrame(readyState)).toBe(true)
  })

  it('รอจนกว่าจะครบช่วงเวลาของ preset', () => {
    expect(shouldCaptureFrame({ ...readyState, elapsedMs: 49 })).toBe(false)
  })

  it('ไม่ต่อคิว frame ใหม่ระหว่าง worker กำลังตรวจ frame เดิม', () => {
    expect(shouldCaptureFrame({ ...readyState, workerBusy: true })).toBe(false)
  })

  it('ไม่จับ frame ก่อน tracker และวิดีโอพร้อม', () => {
    expect(shouldCaptureFrame({ ...readyState, trackerReady: false })).toBe(false)
    expect(shouldCaptureFrame({ ...readyState, videoReady: false })).toBe(false)
  })
})
```

- [ ] **Step 2: Run the test and confirm the missing-export failure**

Run:

```bash
pnpm test -- src/features/game/vision/HandTracker.test.ts
```

Expected: FAIL because `shouldCaptureFrame` is not exported.

- [ ] **Step 3: Implement the capture decision and constructor interval**

Add near the callbacks interface in `src/features/game/vision/HandTracker.ts`:

```ts
export interface FrameCaptureState {
  trackerReady: boolean
  workerBusy: boolean
  videoReady: boolean
  elapsedMs: number
  detectionIntervalMs: number
}

export function shouldCaptureFrame(state: FrameCaptureState) {
  return (
    state.trackerReady &&
    !state.workerBusy &&
    state.videoReady &&
    state.elapsedMs >= state.detectionIntervalMs
  )
}
```

Extend the constructor without changing existing callers:

```ts
constructor(
  private readonly video: HTMLVideoElement,
  private readonly callbacks: HandTrackerCallbacks,
  private readonly detectionIntervalMs = 34,
) {
```

Replace the existing capture condition with:

```ts
if (
  shouldCaptureFrame({
    trackerReady: this.ready,
    workerBusy: this.busy,
    videoReady: this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA,
    elapsedMs: timestamp - this.lastFrameAt,
    detectionIntervalMs: this.detectionIntervalMs,
  })
) {
```

Keep the existing `busy = true`, `lastFrameAt`, transferable `ImageBitmap`, error recovery, and animation-frame rescheduling unchanged.

- [ ] **Step 4: Run focused and existing vision tests**

Run:

```bash
pnpm test -- src/features/game/vision/HandTracker.test.ts \
  src/features/game/vision/PointerMapper.test.ts \
  src/features/game/vision/PointerSmoother.test.ts
```

Expected: all listed tests PASS.

- [ ] **Step 5: Commit configurable throttling**

```bash
git add src/features/game/vision/HandTracker.ts \
  src/features/game/vision/HandTracker.test.ts
git diff --cached --check
git commit -m "perf(vision): configure frame throttling"
```

### Task 4: Apply the selected profile to camera tracking

**Files:**
- Modify: `src/features/game/components/GameHost.tsx:1-144`

**Interfaces:**
- Consumes: `getHandTrackingProfile(settings.performanceMode)` from Task 1.
- Consumes: `new HandTracker(video, callbacks, detectionIntervalMs)` from Task 3.
- Preserves: existing Phaser scene creation, camera error handling, mouse fallback, drag/drop instructions, and camera cleanup.

- [ ] **Step 1: Resolve the selected profile inside the camera effect**

Add this import to `src/features/game/components/GameHost.tsx`:

```ts
import { getHandTrackingProfile } from '../vision/handTrackingPerformance'
```

Inside the camera `useEffect`, after the mouse-mode early return and before reading the video/container refs, add:

```ts
const profile = getHandTrackingProfile(settings.performanceMode)
```

Change smoother construction to:

```ts
const smoother = new PointerSmoother(profile.smoothingAlpha)
```

- [ ] **Step 2: Apply profile camera constraints**

Replace only the `width` and `height` constraints:

```ts
video: {
  width: { ideal: profile.width, max: profile.width },
  height: { ideal: profile.height, max: profile.height },
  facingMode: 'user',
},
```

The `max` values ensure the smooth preset does not silently retain a larger capture stream when the browser can provide the requested size.

- [ ] **Step 3: Pass the interval and update effect dependencies**

Construct the tracker with the profile interval:

```ts
tracker = new HandTracker(
  video,
  {
    onReady: () => setCameraStatus('no-hand'),
    onPoint: (point) => {
      if (!point) {
        pointerRef.current.clear()
        smoother.reset()
        setCameraStatus('no-hand')
        return
      }
      pointerRef.current.set(
        smoother.update(
          mapper.toViewportPoint(
            point,
            { width: video.videoWidth, height: video.videoHeight },
            { width: container.clientWidth, height: container.clientHeight },
          ),
        ),
      )
      setCameraStatus('ready')
    },
    onError: (message) => {
      setCameraError(message)
      setCameraStatus('error')
    },
  },
  profile.detectionIntervalMs,
)
```

Update the camera effect dependency list:

```ts
}, [settings.inputMode, settings.performanceMode])
```

- [ ] **Step 4: Verify no existing interaction changes were overwritten**

Run:

```bash
git diff -- src/features/game/components/GameHost.tsx \
  src/features/game/scenes/WordGameScene.ts
```

Expected: the pre-existing `GameHost` drag/drop instruction remains, the pre-existing `WordGameScene` drag/drop implementation remains untouched, and the new `GameHost` diff is limited to performance-profile wiring.

- [ ] **Step 5: Run all automated verification**

Run:

```bash
pnpm test
pnpm typecheck
pnpm build
```

Expected: all tests PASS, type checking exits 0, and the production build exits 0.

- [ ] **Step 6: Commit only the new GameHost hunks**

Because `GameHost.tsx` already contains a user-owned uncommitted copy change, use selective staging:

```bash
git add -p src/features/game/components/GameHost.tsx
git diff --cached -- src/features/game/components/GameHost.tsx
git diff --cached --check
git commit -m "perf(vision): apply selected profile"
```

Accept only hunks that import or apply `getHandTrackingProfile`, camera dimensions, smoothing alpha, detection interval, and effect dependencies. Reject any hunk whose only change is the existing Thai drag/drop instruction. Do not stage `src/features/game/scenes/WordGameScene.ts`.

### Task 5: Compare both presets manually

**Files:**
- No source changes expected.

**Interfaces:**
- Consumes: the completed setup UI and runtime profile wiring.
- Produces: confirmation that both modes start and differ as designed on the target client.

- [ ] **Step 1: Start the development server**

Run:

```bash
pnpm dev
```

Expected: Vite prints a local URL and remains running.

- [ ] **Step 2: Verify the smooth preset**

Open the setup page, choose camera input and `ลื่นไหล`, start a game, and inspect the active video track in the browser console:

```js
document.querySelector('video')?.srcObject?.getVideoTracks()[0]?.getSettings()
```

Expected: reported width and height are no greater than 640×360 when the camera supports that mode; the pointer follows the index finger and tiles remain draggable.

- [ ] **Step 3: Verify persistence and the quality preset**

Return to setup, reload once to confirm `ลื่นไหล` remains selected, then choose `คมชัด`, start again, and run the same console expression.

Expected: the camera targets 1280×720, tracking starts normally, and the pointer remains usable.

- [ ] **Step 4: Verify mouse isolation**

Choose mouse mode and start a game.

Expected: the camera permission prompt does not appear, no hand-tracking worker starts, and mouse drag/drop continues to work.

- [ ] **Step 5: Record the result without tuning beyond the spec**

If `ลื่นไหล` visibly reduces delay on the target low-powered computer and remains accurate, mark manual verification complete. If it does not, record the observed camera settings and approximate pointer delay; do not change profile values until a separate measured tuning decision is approved.
