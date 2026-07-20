import type { NormalizedPoint } from './PointerMapper'

export class PointerSmoother {
  private current: NormalizedPoint | null = null

  constructor(private readonly alpha = 0.42) {}

  update(point: NormalizedPoint) {
    if (!this.current) {
      this.current = point
      return point
    }

    this.current = {
      x: this.current.x + (point.x - this.current.x) * this.alpha,
      y: this.current.y + (point.y - this.current.y) * this.alpha,
    }
    return this.current
  }

  reset() {
    this.current = null
  }
}
