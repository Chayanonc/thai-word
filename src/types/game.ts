export type Difficulty = 'easy' | 'medium' | 'hard'
export type InputMode = 'camera' | 'mouse'
export type InteractionMode = 'point' | 'drag'
export type PerformanceMode = 'smooth' | 'quality'
export type GameStatus = 'idle' | 'playing' | 'between-turns' | 'completed'

export interface WordEntry {
  id: string
  text: string
  answerTokens: string[]
  distractors: string[]
  category: string
  difficulty: Difficulty
}

export interface GameSettings {
  category: string
  wordCount: number
  distractorCount: number
  hoverDurationMs: number
  inputMode: InputMode
  performanceMode: PerformanceMode
  interactionMode: InteractionMode
}

export interface GameSession {
  status: GameStatus
  wordIds: string[]
  currentIndex: number
  completedWords: number
  wrongSelections: number
  startedAt: number | null
  finishedAt: number | null
}
