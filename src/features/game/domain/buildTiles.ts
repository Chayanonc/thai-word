import type { WordEntry } from '../../../types/game'
import { formatDisplayToken } from '../../../lib/utils'

export interface TileData {
  id: string
  label: string
  displayLabel: string
}

const fallbackDistractors = ['ก', 'ข', 'ค', 'ง', 'จ', 'น', 'บ', 'ร', 'อ', 'า', 'เ', 'ไ']

export function buildTiles(word: WordEntry, distractorCount: number): TileData[] {
  const distractorPool = [...word.distractors, ...fallbackDistractors]
  const distractors: string[] = []

  for (const label of distractorPool) {
    if (distractors.length >= distractorCount) break
    if (!word.answerTokens.includes(label) && !distractors.includes(label)) {
      distractors.push(label)
    }
  }

  return shuffle(
    [...word.answerTokens, ...distractors].map((label, index) => ({
      id: `tile-${index}-${label}`,
      label,
      displayLabel: formatDisplayToken(label),
    })),
  )
}

function shuffle<T>(items: T[]) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}
