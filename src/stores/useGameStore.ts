import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { defaultWords, syncDefaultWords } from '../data/defaultWords'
import type { GameSession, GameSettings, WordEntry } from '../types/game'

const initialSession: GameSession = {
  status: 'idle',
  wordIds: [],
  currentIndex: 0,
  completedWords: 0,
  wrongSelections: 0,
  startedAt: null,
  finishedAt: null,
}

const initialSettings: GameSettings = {
  category: 'ทั้งหมด',
  wordCount: 5,
  distractorCount: 2,
  hoverDurationMs: 900,
  inputMode: 'camera',
  performanceMode: 'smooth',
  interactionMode: 'point',
}

interface GameStore {
  words: WordEntry[]
  settings: GameSettings
  session: GameSession
  addWord: (word: Omit<WordEntry, 'id'>) => void
  updateWord: (id: string, word: Omit<WordEntry, 'id'>) => void
  deleteWord: (id: string) => void
  restoreDefaultWords: () => void
  replaceWords: (words: WordEntry[]) => void
  updateSettings: (settings: Partial<GameSettings>) => void
  startSession: () => void
  recordWrongSelection: () => void
  completeCurrentWord: () => void
  nextTurn: () => boolean
  endSession: () => void
  resetSession: () => void
}

type PersistedGameState = Pick<GameStore, 'words' | 'settings'>

export const migratePersistedGameState = (persistedState: unknown) => {
  const persisted = persistedState as Partial<PersistedGameState>
  const words = syncDefaultWords(persisted.words ?? [])
  const persistedSettings = persisted.settings as Partial<GameSettings> | undefined
  const settings: GameSettings = {
    ...initialSettings,
    ...persistedSettings,
    performanceMode:
      persistedSettings?.performanceMode === 'quality' ? 'quality' : 'smooth',
    interactionMode:
      persistedSettings?.interactionMode === 'drag' ? 'drag' : 'point',
  }
  const categoryExists =
    settings.category === 'ทั้งหมด' ||
    words.some((word) => word.category === settings.category)

  return {
    words,
    settings: {
      ...settings,
      category: categoryExists ? settings.category : 'ทั้งหมด',
    },
  }
}

const shuffle = <T,>(items: T[]) => {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      words: defaultWords,
      settings: initialSettings,
      session: initialSession,

      addWord: (word) =>
        set((state) => ({
          words: [...state.words, { ...word, id: crypto.randomUUID() }],
        })),

      updateWord: (id, word) =>
        set((state) => ({
          words: state.words.map((item) => (item.id === id ? { ...word, id } : item)),
        })),

      deleteWord: (id) =>
        set((state) => ({
          words: state.words.filter((word) => word.id !== id),
        })),

      restoreDefaultWords: () => set({ words: defaultWords }),
      replaceWords: (words) => set({ words }),

      updateSettings: (settings) =>
        set((state) => ({
          settings: { ...state.settings, ...settings },
        })),

      startSession: () => {
        const { settings, words } = get()
        const availableWords = words.filter(
          (word) => settings.category === 'ทั้งหมด' || word.category === settings.category,
        )
        const wordIds = shuffle(availableWords)
          .slice(0, Math.min(settings.wordCount, availableWords.length))
          .map((word) => word.id)

        set({
          session: {
            ...initialSession,
            status: 'playing',
            wordIds,
            startedAt: Date.now(),
          },
        })
      },

      recordWrongSelection: () =>
        set((state) => ({
          session: {
            ...state.session,
            wrongSelections: state.session.wrongSelections + 1,
          },
        })),

      completeCurrentWord: () =>
        set((state) => ({
          session: {
            ...state.session,
            status: 'between-turns',
            completedWords: state.session.completedWords + 1,
          },
        })),

      nextTurn: () => {
        const { session } = get()
        const hasNext = session.currentIndex + 1 < session.wordIds.length
        if (!hasNext) {
          set({
            session: { ...session, status: 'completed', finishedAt: Date.now() },
          })
          return false
        }
        set({
          session: {
            ...session,
            status: 'playing',
            currentIndex: session.currentIndex + 1,
          },
        })
        return true
      },

      endSession: () =>
        set((state) => ({
          session: { ...state.session, status: 'completed', finishedAt: Date.now() },
        })),

      resetSession: () => set({ session: initialSession }),
    }),
    {
      name: 'thai-hand-spelling-game',
      storage: createJSONStorage(() => localStorage),
      version: 6,
      migrate: migratePersistedGameState,
      partialize: (state) => ({
        words: state.words,
        settings: state.settings,
      }),
    },
  ),
)

export const getCurrentWord = (state: Pick<GameStore, 'words' | 'session'>) => {
  const wordId = state.session.wordIds[state.session.currentIndex]
  return state.words.find((word) => word.id === wordId)
}
