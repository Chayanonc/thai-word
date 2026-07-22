# Hand Tracking Performance Mode Design

## Context

The game currently requests a 1280×720 camera stream and attempts hand detection about every 34 ms. This can make the pointer feel delayed on lower-powered classroom computers. Teachers need a simple choice before starting rather than technical camera controls.

## Goal

Add two named performance presets to the activity setup:

- `smooth`: prioritize responsive hand tracking on typical or lower-powered computers.
- `quality`: retain the current higher-resolution behavior for faster computers.

The selected preset must persist with the existing game settings and must not change mouse-mode behavior.

## Non-goals

- Automatic hardware benchmarking or preset switching.
- Sending camera frames to a server.
- Replacing MediaPipe or changing the hand landmark model.
- Adding individual controls for resolution, frame rate, or smoothing.

## User experience

The setup page displays a performance choice when camera input is selected:

- **ลื่นไหล** — 640×360 camera target, hand detection capped at 20 FPS, and more responsive pointer smoothing.
- **คมชัด** — 1280×720 camera target, hand detection capped at approximately 30 FPS, and the current pointer smoothing.

`ลื่นไหล` is the default for new and migrated users. The existing selection is restored from local storage. The choice may remain visible but disabled in mouse mode so its relationship to the camera is clear.

## Data model and configuration

Extend `GameSettings` with:

```ts
performanceMode: 'smooth' | 'quality'
```

Define the preset-to-runtime mapping in one focused configuration object:

| Preset | Camera target | Detection interval | Smoothing alpha |
| --- | --- | --- | --- |
| `smooth` | 640×360 | 50 ms | 0.55 |
| `quality` | 1280×720 | 34 ms | 0.42 |

The setup UI stores only the preset name. Camera constraints and tracking parameters are derived at runtime, preventing duplicated tuning values across components.

## Runtime flow

1. The teacher chooses a preset on the setup page.
2. Zustand persists the preset with the existing settings.
3. `GamePage` passes the settings to `GameHost` as it does today.
4. `GameHost` resolves the preset, applies its camera constraints, constructs `PointerSmoother` with the configured alpha, and passes the detection interval to `HandTracker`.
5. `HandTracker` retains the existing single-frame backpressure behavior and uses the configured interval when deciding whether to capture the next frame.

All camera frames and landmarks continue to remain on the client.

## Migration and fallback behavior

- Increment the persisted Zustand store version.
- During migration, add `performanceMode: 'smooth'` when the field is absent.
- Preserve existing words and every other setting.
- Treat an unknown preset as `smooth` at runtime so malformed local storage cannot prevent the camera from starting.
- Existing camera errors and the mouse-mode fallback remain unchanged.

## Verification

Automated tests must verify:

- The settings migration supplies `smooth` without losing existing settings.
- Each preset resolves to the expected camera size, detection interval, and smoothing alpha.
- `HandTracker` uses its configured interval without queuing frames while detection is busy.
- Existing pointer mapping and smoothing tests continue to pass.

Manual verification on both presets must confirm:

- Camera startup still succeeds.
- `ลื่นไหล` requests 640×360 and remains usable while dragging tiles.
- `คมชัด` retains the existing 1280×720 behavior.
- Switching to mouse mode does not initialize hand tracking.
- Refreshing the page preserves the chosen preset.

## Success criteria

On a lower-powered client, `ลื่นไหล` should visibly reduce pointer delay during ordinary classroom lighting while preserving reliable index-finger tracking. The change is successful only if automated tests, type checking, and the production build pass, followed by a manual comparison of both presets on the same device.
