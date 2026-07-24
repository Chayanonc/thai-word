import type { WordEntry } from '../../../types/game'

export const DEFAULT_PAGE_SIZE = 20

export const ALL_CATEGORIES = 'ทั้งหมด'

export interface WordFilter {
  query: string
  category: string
}

export interface PaginatedWords {
  items: WordEntry[]
  page: number
  totalPages: number
  start: number
  end: number
}

const normalize = (value: string): string => value.trim().toLowerCase()

/**
 * Case-insensitive, trimmed search across word text, category, and joined answer
 * tokens, optionally scoped to a single category.
 */
export function filterWords(words: WordEntry[], { query, category }: WordFilter): WordEntry[] {
  const needle = normalize(query)
  return words.filter((word) => {
    if (category !== ALL_CATEGORIES && word.category !== category) {
      return false
    }
    if (needle === '') {
      return true
    }
    const haystack = [word.text, word.category, word.answerTokens.join('')]
      .map((part) => part.toLowerCase())
    return haystack.some((part) => part.includes(needle))
  })
}

/** Clamp a page number into the valid range for a result count (never below 1). */
export function clampPage(page: number, totalItems: number, pageSize = DEFAULT_PAGE_SIZE): number {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  return Math.min(Math.max(1, page), totalPages)
}

/** Slice a single page of results and report the visible range. */
export function paginateWords(
  words: WordEntry[],
  page: number,
  pageSize = DEFAULT_PAGE_SIZE,
): PaginatedWords {
  const totalPages = Math.max(1, Math.ceil(words.length / pageSize))
  const safePage = clampPage(page, words.length, pageSize)
  const startIndex = (safePage - 1) * pageSize
  const items = words.slice(startIndex, startIndex + pageSize)
  return {
    items,
    page: safePage,
    totalPages,
    start: words.length === 0 ? 0 : startIndex + 1,
    end: startIndex + items.length,
  }
}
