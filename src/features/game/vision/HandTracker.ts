import type { NormalizedPoint } from './PointerMapper'

interface HandTrackerCallbacks {
  onReady: () => void
  onPoint: (point: NormalizedPoint | null) => void
  onError: (message: string) => void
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
      this.ready &&
      !this.busy &&
      this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
      timestamp - this.lastFrameAt >= 34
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
