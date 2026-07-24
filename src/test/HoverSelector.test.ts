import { describe, expect, it } from 'vitest'
import { HoverSelector } from '@/features/game/interaction/HoverSelector'

describe('HoverSelector', () => {
  it('เลือกเมื่ออยู่เป้าหมายเดิมครบเวลาที่กำหนด', () => {
    const selector = new HoverSelector(900)

    expect(selector.update('tile-a', 100).selectedId).toBeNull()
    expect(selector.update('tile-a', 550).progress).toBe(0.5)
    expect(selector.update('tile-a', 1000)).toEqual({ progress: 1, selectedId: 'tile-a' })
  })

  it('ไม่เลือกเมื่อลากผ่านหรือเปลี่ยนเป้าหมาย', () => {
    const selector = new HoverSelector(900)

    selector.update('tile-a', 0)
    selector.update('tile-a', 600)
    expect(selector.update('tile-b', 700)).toEqual({ progress: 0, selectedId: null })
    expect(selector.update('tile-b', 1000).selectedId).toBeNull()
  })

  it('ต้องออกจาก tile ก่อนจึงจะเลือก tile เดิมซ้ำได้', () => {
    const selector = new HoverSelector(800)

    selector.update('tile-a', 0)
    expect(selector.update('tile-a', 800).selectedId).toBe('tile-a')
    expect(selector.update('tile-a', 1800).selectedId).toBeNull()
    selector.update(null, 1900)
    selector.update('tile-a', 2000)
    expect(selector.update('tile-a', 2800).selectedId).toBe('tile-a')
  })
})
