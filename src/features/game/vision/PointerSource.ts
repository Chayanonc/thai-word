import type { NormalizedPoint } from './PointerMapper'

export class PointerSource {
  private point: NormalizedPoint | null = null

  set(point: NormalizedPoint) {
    this.point = point
  }

  clear() {
    this.point = null
  }

  get() {
    return this.point
  }
}
