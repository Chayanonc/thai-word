import { describe, expect, it } from 'vitest'
import { autoTokenizeArray } from '@/features/game/domain/autoTokenize'

describe('autoTokenizeArray', () => {
  it('สปลิตคำว่า แอปเปิ้ล เป็น แ, อ, ป, เ, ปิ้, ล', () => {
    const result = autoTokenizeArray('แอปเปิ้ล')
    expect(result).toEqual(['แ', 'อ', 'ป', 'เ', 'ปิ้', 'ล'])
  })

  it('สปลิตคำว่า บ้าน เป็น บ้, า, น', () => {
    const result = autoTokenizeArray('บ้าน')
    expect(result).toEqual(['บ้', 'า', 'น'])
  })

  it('สปลิตคำว่า กล้วย เป็น ก, ล้, ว, ย', () => {
    const result = autoTokenizeArray('กล้วย')
    expect(result).toEqual(['ก', 'ล้', 'ว', 'ย'])
  })

  it('สปลิตคำว่า มะนาว เป็น ม, ะ, น, า, ว', () => {
    const result = autoTokenizeArray('มะนาว')
    expect(result).toEqual(['ม', 'ะ', 'น', 'า', 'ว'])
  })
})
