import { describe, expect, it } from 'vitest'
import { shouldCaptureFrame } from '@/features/game/vision/HandTracker'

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
