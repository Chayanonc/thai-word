import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ComponentType, ReactNode } from 'react'
import type { GameSession } from '@/types/game'
import { useGameStore } from '@/stores/useGameStore'

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}))

import { Route } from '@/routes/summary'

const SummaryPage = (Route as unknown as { component: ComponentType }).component

const session: GameSession = {
  status: 'completed',
  wordIds: [],
  currentIndex: 0,
  completedWords: 5,
  wrongSelections: 2,
  startedAt: 0,
  finishedAt: 60_000,
}

describe('Summary dashboard', () => {
  beforeEach(() => {
    useGameStore.setState({ session })
  })

  it('names the summary region and orders replay before vocabulary', () => {
    render(<SummaryPage />)

    expect(screen.getByRole('region', { name: 'สรุปกิจกรรม' })).toBeInTheDocument()

    const replay = screen.getByRole('link', { name: /เล่นกิจกรรมใหม่/ })
    const vocab = screen.getByRole('link', { name: /จัดการคำศัพท์/ })

    expect(
      replay.compareDocumentPosition(vocab) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })
})
