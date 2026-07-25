import { describe, expect, it } from 'vitest'
import { PointerMapper } from '@/features/game/vision/PointerMapper'

describe('PointerMapper', () => {
  const mapper = new PointerMapper()

  it('กลับแกน x เมื่อภาพกล้องแสดงแบบกระจก', () => {
    const point = mapper.toViewportPoint(
      { x: 0.25, y: 0.5 },
      { width: 1280, height: 720 },
      { width: 1280, height: 720 },
      true,
    )

    expect(point.x).toBe(960)
    expect(point.y).toBe(360)
  })

  it('ชดเชยพื้นที่ crop ของ object-fit cover', () => {
    const center = mapper.toViewportPoint(
      { x: 0.5, y: 0.5 },
      { width: 1280, height: 720 },
      { width: 1000, height: 1000 },
      true,
    )

    expect(center.x).toBeCloseTo(500)
    expect(center.y).toBeCloseTo(500)
  })
})
