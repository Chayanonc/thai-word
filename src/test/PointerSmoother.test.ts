import { describe, expect, it } from 'vitest'
import { PointerSmoother } from '@/features/game/vision/PointerSmoother'

describe('PointerSmoother', () => {
  it('ลดการกระโดดของตำแหน่งนิ้วระหว่าง frame', () => {
    const smoother = new PointerSmoother(0.5)

    expect(smoother.update({ x: 100, y: 100 })).toEqual({ x: 100, y: 100 })
    expect(smoother.update({ x: 200, y: 40 })).toEqual({ x: 150, y: 70 })
  })

  it('เริ่มจากตำแหน่งใหม่หลัง reset', () => {
    const smoother = new PointerSmoother(0.5)
    smoother.update({ x: 100, y: 100 })
    smoother.reset()

    expect(smoother.update({ x: 240, y: 80 })).toEqual({ x: 240, y: 80 })
  })
})
