import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ComponentType, ReactNode } from 'react'
import type { WordEntry } from '@/types/game'
import { useGameStore } from '@/stores/useGameStore'
import { TooltipProvider } from '@/components/ui/tooltip'

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}))

import { Route } from '@/routes/words'

const WordsPage = (Route as unknown as { component: ComponentType }).component

const makeWord = (n: number): WordEntry => ({
  id: String(n),
  text: `คำ${n}`,
  answerTokens: [`คำ${n}`],
  distractors: [],
  category: 'ทั่วไป',
  difficulty: 'easy',
})

describe('Vocabulary workspace pagination', () => {
  beforeEach(() => {
    useGameStore.setState({
      words: Array.from({ length: 25 }, (_, index) => makeWord(index + 1)),
    })
  })

  it('renders only the first 20 results and reports page 1 of 2', () => {
    render(
      <TooltipProvider>
        <WordsPage />
      </TooltipProvider>,
    )

    expect(screen.getAllByRole('article')).toHaveLength(20)
    expect(screen.getByText('หน้า 1 จาก 2')).toBeInTheDocument()
  })
})

const renderPage = () =>
  render(
    <TooltipProvider>
      <WordsPage />
    </TooltipProvider>,
  )

describe('Context-preserving editor', () => {
  beforeEach(() => {
    useGameStore.setState({
      words: Array.from({ length: 3 }, (_, index) => makeWord(index + 1)),
    })
  })

  it('expands the edit form directly after the selected word', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'แก้ไขคำว่า คำ2' }))

    const heading = screen.getByRole('heading', { name: 'แก้ไขคำศัพท์' })
    const selected = screen.getByRole('article', { name: 'คำศัพท์ คำ2' })
    const next = screen.getByRole('article', { name: 'คำศัพท์ คำ3' })

    expect(
      selected.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      heading.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('keeps Add and Edit mutually exclusive', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'เพิ่มคำศัพท์ใหม่' }))
    expect(screen.getByRole('heading', { name: 'เพิ่มคำศัพท์ใหม่' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'แก้ไขคำว่า คำ1' }))

    expect(screen.getByRole('heading', { name: 'แก้ไขคำศัพท์' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'เพิ่มคำศัพท์ใหม่' })).not.toBeInTheDocument()
  })
})
