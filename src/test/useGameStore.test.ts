import { beforeEach, describe, expect, it } from 'vitest'
import type { GameSession, GameSettings, WordEntry } from '@/types/game'
import { migratePersistedGameState, useGameStore } from '@/stores/useGameStore'

const words: WordEntry[] = [
  {
    id: 'one',
    text: 'กา',
    answerTokens: ['ก', 'า'],
    distractors: ['ข'],
    category: 'ทดสอบ',
    difficulty: 'easy',
  },
  {
    id: 'two',
    text: 'ตา',
    answerTokens: ['ต', 'า'],
    distractors: ['น'],
    category: 'ทดสอบ',
    difficulty: 'easy',
  },
]

const settings: GameSettings = {
  category: 'ทดสอบ',
  wordCount: 2,
  distractorCount: 1,
  hoverDurationMs: 900,
  inputMode: 'mouse',
  performanceMode: 'smooth',
  interactionMode: 'point',
}

const idleSession: GameSession = {
  status: 'idle',
  wordIds: [],
  currentIndex: 0,
  completedWords: 0,
  wrongSelections: 0,
  startedAt: null,
  finishedAt: null,
}

describe('useGameStore session flow', () => {
  beforeEach(() => {
    useGameStore.setState({ words, settings, session: idleSession })
  })

  it('เริ่ม เล่นจบ และส่งต่อรอบถัดไป', () => {
    useGameStore.getState().startSession()
    expect(useGameStore.getState().session.wordIds).toHaveLength(2)
    expect(useGameStore.getState().session.status).toBe('playing')

    useGameStore.getState().completeCurrentWord()
    expect(useGameStore.getState().session.completedWords).toBe(1)
    expect(useGameStore.getState().session.status).toBe('between-turns')

    expect(useGameStore.getState().nextTurn()).toBe(true)
    expect(useGameStore.getState().session.currentIndex).toBe(1)
    expect(useGameStore.getState().session.status).toBe('playing')
  })

  it('จบกิจกรรมเมื่อไม่มีคำถัดไป', () => {
    useGameStore.setState({ settings: { ...settings, wordCount: 1 } })
    useGameStore.getState().startSession()
    useGameStore.getState().completeCurrentWord()

    expect(useGameStore.getState().nextTurn()).toBe(false)
    expect(useGameStore.getState().session.status).toBe('completed')
    expect(useGameStore.getState().session.finishedAt).not.toBeNull()
  })
})

describe('useGameStore settings migration', () => {
  it('เพิ่มโหมดลื่นไหลโดยไม่ทำค่าตั้งเดิมหาย', () => {
    const migrated = migratePersistedGameState({
      words,
      settings: {
        category: 'ทดสอบ',
        wordCount: 2,
        distractorCount: 1,
        hoverDurationMs: 800,
        inputMode: 'camera',
      },
    })

    expect(migrated.settings).toEqual({
      category: 'ทดสอบ',
      wordCount: 2,
      distractorCount: 1,
      hoverDurationMs: 800,
      inputMode: 'camera',
      performanceMode: 'smooth',
      interactionMode: 'point',
    })
    expect(migrated.words).toEqual(expect.arrayContaining(words))
  })

  it('แทนค่า performance mode ที่ไม่รู้จักด้วยโหมดลื่นไหล', () => {
    const migrated = migratePersistedGameState({
      words,
      settings: { ...settings, performanceMode: 'fastest' },
    })

    expect(migrated.settings.performanceMode).toBe('smooth')
  })

  it('แทนค่า interaction mode ที่ไม่รู้จักด้วยโหมดชี้อัตโนมัติ', () => {
    const migrated = migratePersistedGameState({
      words,
      settings: { ...settings, interactionMode: 'unknown' },
    })

    expect(migrated.settings.interactionMode).toBe('point')
    expect(migrated.settings.performanceMode).toBe('smooth')
  })
})
