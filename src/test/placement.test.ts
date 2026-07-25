import { describe, expect, it } from 'vitest'
import {
  canPlaceTile,
  findPointTargetSlot,
  isPlacementComplete,
  type PlacementSlotState,
} from '@/features/game/domain/placement'

const slots = (...values: Array<[string, boolean]>): PlacementSlotState[] =>
  values.map(([expectedToken, filled]) => ({ expectedToken, filled }))

describe('placement rules', () => {
  it('ให้ point mode เลือกเฉพาะช่องว่างซ้ายสุด', () => {
    expect(findPointTargetSlot(slots(['ก', true], ['า', false], ['ง', false]))).toBe(1)
    expect(findPointTargetSlot(slots(['ก', true], ['า', true]))).toBeNull()
  })

  it('ยอมรับ tile ที่ตรงกับช่องว่างเป้าหมาย', () => {
    const state = slots(['ก', false], ['า', false])
    expect(canPlaceTile('า', 1, state)).toBe(true)
  })

  it('ปฏิเสธช่องที่เติมแล้ว ช่องที่ไม่ตรง และ index ที่ไม่มี', () => {
    const state = slots(['ก', true], ['า', false])
    expect(canPlaceTile('ก', 0, state)).toBe(false)
    expect(canPlaceTile('ก', 1, state)).toBe(false)
    expect(canPlaceTile('ก', 2, state)).toBe(false)
  })

  it('รองรับ token ซ้ำในคนละช่อง', () => {
    const state = slots(['า', false], ['ก', true], ['า', false])
    expect(canPlaceTile('า', 0, state)).toBe(true)
    expect(canPlaceTile('า', 2, state)).toBe(true)
  })

  it('จบเมื่อทุกช่องถูกเติมเท่านั้น', () => {
    expect(isPlacementComplete(slots(['ก', true], ['า', false]))).toBe(false)
    expect(isPlacementComplete(slots(['ก', true], ['า', true]))).toBe(true)
    expect(isPlacementComplete([])).toBe(false)
  })
})
