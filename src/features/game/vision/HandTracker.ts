import type { NormalizedPoint } from './PointerMapper'

interface HandTrackerCallbacks {
  onReady: () => void
  onPoint: (point: NormalizedPoint | null) => void
  onError: (message: string) => void
}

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

export class HandTracker {
  private worker: Worker
  private ready = false
  private busy = false
  private running = false
  private animationFrame = 0
  private lastFrameAt = 0

  constructor(
    private readonly video: HTMLVideoElement,
    private readonly callbacks: HandTrackerCallbacks,
    private readonly detectionIntervalMs = 34,
  ) {
    this.worker = new Worker(new URL('./hand-worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = this.handleMessage
  }

  start() {
    this.running = true
    this.worker.postMessage({ type: 'init' })
    this.animationFrame = requestAnimationFrame(this.captureFrame)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.animationFrame)
    this.worker.terminate()
  }

  private handleMessage = (event: MessageEvent) => {
    switch (event.data.type) {
      case 'ready':
        this.ready = true
        this.callbacks.onReady()
        break
      case 'result':
        this.busy = false
        this.callbacks.onPoint(event.data.point as NormalizedPoint | null)
        break
      case 'frame-error':
        this.busy = false
        break
      case 'error':
        this.busy = false
        this.callbacks.onError(event.data.message as string)
        break
    }
  }

  private captureFrame = async (timestamp: number) => {
    if (!this.running) return

    if (
      shouldCaptureFrame({
        trackerReady: this.ready,
        workerBusy: this.busy,
        videoReady: this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA,
        elapsedMs: timestamp - this.lastFrameAt,
        detectionIntervalMs: this.detectionIntervalMs,
      })
    ) {
      this.busy = true
      this.lastFrameAt = timestamp
      try {
        const frame = await createImageBitmap(this.video)
        if (this.running) {
          this.worker.postMessage({ type: 'detect', frame, timestamp }, [frame])
        } else {
          frame.close()
          this.busy = false
        }
      } catch {
        this.busy = false
      }
    }

    this.animationFrame = requestAnimationFrame(this.captureFrame)
  }
}
