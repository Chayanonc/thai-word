import { describe, expect, it } from 'vitest'
import { getHandTrackingProfile } from '@/features/game/vision/handTrackingPerformance'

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
