export type Difficulty = 1 | 2 | 3 | 4 | 5

export interface PuzzleHelp {
  image: string
  // Natural pixel size of the source image
  size: { w: number; h: number }
  // Visible window, in pixels of `size`: (x, y) is its top-left corner
  crop: { x: number; y: number; w: number; h: number }
  caption?: string
  credit?: string
}

export interface Puzzle {
  id: string
  answers: [string, ...string[]]
  hints: [string, string, string, string, string]
  description: string
  difficulty: Difficulty
  imageUrl?: string
  helps?: PuzzleHelp[]
  // Optional: image help stays locked until this hint (1-5) is revealed
  helpUnlockHint?: number
}

export type GameMode = 'progressive' | 'unlimited'

export type GuessOutcome = 'correct' | 'wrong' | 'skip' | 'help'

export type GameStatus = 'playing' | 'won' | 'lost' | 'gaveup'

interface BaseGameState {
  puzzleId: string
  status: GameStatus
}

export interface ProgressiveState extends BaseGameState {
  mode: 'progressive'
  outcomes: GuessOutcome[]
  guesses: string[]
}

export interface UnlimitedState extends BaseGameState {
  mode: 'unlimited'
  revealedHints: number
  wrongGuesses: number
}

export type GameState = ProgressiveState | UnlimitedState
