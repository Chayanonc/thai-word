import { describe, expect, it } from 'vitest'
import { buildTiles } from '@/features/game/domain/buildTiles'
import type { WordEntry } from '@/types/game'

const word: WordEntry = {
  id: 'test',
  text: 'ปลา',
  answerTokens: ['ป', 'ล', 'า'],
  distractors: ['ก', 'ข', 'า'],
  category: 'สัตว์',
  difficulty: 'easy',
}

describe('buildTiles', () => {
  it('สร้างตัวคำตอบครบและเพิ่มตัวหลอกตามจำนวน', () => {
    const tiles = buildTiles(word, 2)
    const labels = tiles.map((tile) => tile.label)

    expect(tiles).toHaveLength(5)
    expect(labels).toEqual(expect.arrayContaining(['ป', 'ล', 'า']))
    expect(labels.filter((label) => !word.answerTokens.includes(label))).toHaveLength(2)
  })

  it('ไม่ใช้ตัวที่ซ้ำกับคำตอบเป็นตัวหลอก', () => {
    const tiles = buildTiles(word, 3)
    const answerLetterCount = tiles.filter((tile) => tile.label === 'า').length

    expect(answerLetterCount).toBe(1)
  })
})
