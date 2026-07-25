import { describe, expect, it } from 'vitest'
import {
  appendMissingGradeOneWords,
  defaultWords,
  getOrderedCategories,
  gradeOneEasyWords,
  spellingCategories,
  syncDefaultWords,
  tokenizeThaiWord,
} from '@/data/defaultWords'
import { englishCategories } from '@/data/englishEasyWords'
import type { WordEntry } from '@/types/game'

describe('คำศัพท์ง่าย ป.1', () => {
  it('เพิ่มคำใหม่โดยเก็บคำที่ครูสร้างเองไว้', () => {
    const teacherWord: WordEntry = {
      id: 'teacher-word',
      text: 'ยาย',
      answerTokens: ['ย', 'า', 'ย'],
      distractors: ['ก'],
      category: 'ของครู',
      difficulty: 'easy',
    }

    const merged = appendMissingGradeOneWords([teacherWord])

    expect(merged).toContainEqual(teacherWord)
    expect(merged).toHaveLength(gradeOneEasyWords.length + 1)
  })

  it('ไม่เพิ่มคำซ้ำเมื่อมีข้อมูลชุดใหม่อยู่แล้ว', () => {
    const merged = appendMissingGradeOneWords(gradeOneEasyWords)

    expect(merged).toHaveLength(gradeOneEasyWords.length)
    expect(new Set(merged.map((word) => word.id)).size).toBe(merged.length)
  })

  it('มีคำฝึกครบทุกมาตราตัวสะกดและเรียงตามลำดับ', () => {
    expect(getOrderedCategories(defaultWords)).toEqual([
      ...spellingCategories,
      ...englishCategories,
    ])
    expect(defaultWords).toHaveLength(280)
    spellingCategories.forEach((category) => {
      expect(defaultWords.filter((word) => word.category === category)).toHaveLength(20)
    })
    expect(new Set(defaultWords.map((word) => word.id)).size).toBe(defaultWords.length)
    expect(new Set(defaultWords.map((word) => word.text)).size).toBe(defaultWords.length)
  })

  it('แยกอักษรโดยเก็บสระและวรรณยุกต์บนพยัญชนะเดียวกัน', () => {
    expect(tokenizeThaiWord('เป็ด')).toEqual(['เ', 'ป็', 'ด'])
    expect(tokenizeThaiWord('ข้าว')).toEqual(['ข้', 'า', 'ว'])
  })

  it('อัปเดตหมวดคำเริ่มต้นโดยไม่ลบคำของครู', () => {
    const oldDefault = { ...gradeOneEasyWords[0], category: 'คำง่าย ป.1' }
    const teacherWord: WordEntry = {
      id: 'teacher-word',
      text: 'โรงเรียน',
      answerTokens: ['โรง', 'เรียน'],
      distractors: ['บ้าน'],
      category: 'คำของครู',
      difficulty: 'easy',
    }

    const synced = syncDefaultWords([oldDefault, teacherWord])

    expect(synced.find((word) => word.id === oldDefault.id)?.category).toBe('แม่ ก กา')
    expect(synced).toContainEqual(teacherWord)
    expect(synced).toHaveLength(defaultWords.length + 1)
  })
})
