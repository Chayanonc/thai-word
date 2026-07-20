import { describe, expect, it } from 'vitest'
import { appendMissingGradeOneWords, gradeOneEasyWords } from './defaultWords'
import type { WordEntry } from '../types/game'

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
})
