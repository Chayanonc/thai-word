import { describe, expect, it } from 'vitest'
import type { WordEntry } from '@/types/game'
import {
  DEFAULT_PAGE_SIZE,
  clampPage,
  filterWords,
  paginateWords,
} from '@/features/words/domain/wordLibrary'

const makeWord = (
  id: number,
  text: string,
  category = 'ทั่วไป',
  answerTokens = [text],
): WordEntry => ({
  id: String(id),
  text,
  category,
  answerTokens,
  distractors: [],
  difficulty: 'easy',
})

describe('word library filtering', () => {
  const words = [
    makeWord(1, 'มะนาว', 'ผลไม้', ['มะ', 'นาว']),
    makeWord(2, 'APPLE', 'English Easy', ['A', 'P', 'P', 'L', 'E']),
    makeWord(3, 'กา', 'แม่ ก กา', ['ก', 'า']),
  ]

  it('normalizes search and matches text, category, or joined tokens', () => {
    expect(filterWords(words, { query: ' apple ', category: 'ทั้งหมด' })).toEqual([words[1]])
    expect(filterWords(words, { query: 'ผลไม้', category: 'ทั้งหมด' })).toEqual([words[0]])
    expect(filterWords(words, { query: 'มะนาว', category: 'ทั้งหมด' })).toEqual([words[0]])
  })

  it('combines category and search filters', () => {
    expect(filterWords(words, { query: 'กา', category: 'แม่ ก กา' })).toEqual([words[2]])
    expect(filterWords(words, { query: 'กา', category: 'ผลไม้' })).toEqual([])
  })
})

describe('word library pagination', () => {
  const words = Array.from({ length: 45 }, (_, index) => makeWord(index + 1, `คำ ${index + 1}`))

  it('returns at most 20 words and reports the visible result range', () => {
    const result = paginateWords(words, 2, DEFAULT_PAGE_SIZE)

    expect(result.items).toHaveLength(20)
    expect(result.items[0].id).toBe('21')
    expect(result).toMatchObject({
      page: 2,
      totalPages: 3,
      start: 21,
      end: 40,
    })
  })

  it('clamps the page when the result count shrinks', () => {
    expect(clampPage(3, 21, DEFAULT_PAGE_SIZE)).toBe(2)
    expect(clampPage(2, 0, DEFAULT_PAGE_SIZE)).toBe(1)
    expect(paginateWords(words.slice(0, 5), 4, DEFAULT_PAGE_SIZE).page).toBe(1)
  })
})
