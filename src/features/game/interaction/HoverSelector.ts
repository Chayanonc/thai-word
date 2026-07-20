export interface HoverResult {
  progress: number
  selectedId: string | null
}

export class HoverSelector {
  private targetId: string | null = null
  private startedAt = 0
  private blockedTargetId: string | null = null

  constructor(private readonly durationMs: number) {}

  update(targetId: string | null, now: number): HoverResult {
    if (!targetId) {
      this.resetCandidate()
      this.blockedTargetId = null
      return { progress: 0, selectedId: null }
    }

    if (targetId === this.blockedTargetId) {
      return { progress: 0, selectedId: null }
    }

    if (targetId !== this.targetId) {
      this.targetId = targetId
      this.startedAt = now
      return { progress: 0, selectedId: null }
    }

    const progress = Math.min(1, (now - this.startedAt) / this.durationMs)
    if (progress < 1) {
      return { progress, selectedId: null }
    }

    this.blockedTargetId = targetId
    this.resetCandidate()
    return { progress: 1, selectedId: targetId }
  }

  reset() {
    this.resetCandidate()
    this.blockedTargetId = null
  }

  private resetCandidate() {
    this.targetId = null
    this.startedAt = 0
  }
}
