import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ComponentType, ReactNode } from 'react'
import type { GameSession, GameSettings, WordEntry } from '@/types/game'
import { useGameStore } from '@/stores/useGameStore'

const routerMocks = vi.hoisted(() => ({
  navigate: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
  Link: ({ children, to }: { children: ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => routerMocks.navigate,
}))

import { Route } from '@/routes/index'

const SetupPage = (Route as unknown as { component: ComponentType }).component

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
  distractorCount: 2,
  hoverDurationMs: 900,
  inputMode: 'camera',
  performanceMode: 'smooth',
  interactionMode: 'point',
}

const session: GameSession = {
  status: 'idle',
  wordIds: [],
  currentIndex: 0,
  completedWords: 0,
  wrongSelections: 0,
  startedAt: null,
  finishedAt: null,
}

describe('Homepage quick-start flow', () => {
  beforeEach(() => {
    routerMocks.navigate.mockReset()
    useGameStore.setState({ words, settings, session })
  })

  it('puts the primary setup and start action before advanced settings', () => {
    render(<SetupPage />)

    expect(screen.getByRole('region', { name: 'เตรียมกิจกรรม' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'เลือกชุดคำศัพท์' })).toHaveValue('ทดสอบ')

    const startButton = screen.getByRole('button', { name: 'เริ่มกิจกรรม (2 คำ)' })
    const advancedSettings = screen.getByText('ปรับความยากและวิธีเล่น')

    expect(
      startButton.compareDocumentPosition(advancedSettings)
      & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })
})
