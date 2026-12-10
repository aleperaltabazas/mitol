import { useEffect, useRef, useState } from 'react'
import './Game.css'
import { getEngine } from '../game/modes/engine'
import { progressiveShareText, unlimitedShareText } from '../game/share'
import { loadGameState, saveGameState } from '../game/storage'
import type { GameMode, GameState, Puzzle } from '../game/types'
import { AttemptsLeft } from './AttemptsLeft'
import { GuessHistory } from './GuessHistory'
import { FRAME_LOCK_MS, GuessInput, type GuessFeedback } from './GuessInput'
import { HelpBar } from './HelpBar'
import { HelpModal } from './HelpModal'
import { HintList } from './HintList'
import { ResultModal } from './ResultModal'
import { ShareResult } from './ShareResult'

const MAX_ATTEMPTS = 5
// The marble forms and stays frozen (FRAME_LOCK_MS), then breaks or turns gold (FRAME_BREAK_MS).
// Keep FRAME_BREAK_MS in sync with --break in Game.css
const FRAME_BREAK_MS = 350
export const RESULT_DELAY_MS = FRAME_LOCK_MS + FRAME_BREAK_MS

interface GameProps {
  puzzle: Puzzle
  mode: GameMode
  puzzleNumber: number
}

function initState(puzzle: Puzzle, mode: GameMode): GameState {
  const saved = loadGameState(puzzle.id, mode)
  if (saved) {
    return saved
  }
  return mode === 'progressive'
    ? getEngine('progressive').init(puzzle)
    : getEngine('unlimited').init(puzzle)
}

function revealedCount(state: GameState): number {
  if (state.status !== 'playing') {
    return 5
  }
  return state.mode === 'progressive' ? Math.min(state.outcomes.length + 1, 5) : state.revealedHints
}

export function Game({ puzzle, mode, puzzleNumber }: GameProps) {
  const [state, setState] = useState<GameState>(() => initState(puzzle, mode))
  const [modalOpen, setModalOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [feedback, setFeedback] = useState<GuessFeedback>()
  const [resultPending, setResultPending] = useState(false)
  const resultTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(resultTimer.current), [])

  function applyState(next: GameState, { delayResult = false } = {}) {
    if (state.status === 'playing' && next.status !== 'playing') {
      if (delayResult) {
        setResultPending(true)
        resultTimer.current = setTimeout(() => {
          setResultPending(false)
          setModalOpen(true)
        }, RESULT_DELAY_MS)
      } else {
        setModalOpen(true)
      }
    }
    setState(next)
    saveGameState(next)
  }

  function showFeedback(next: GameState) {
    const kind = next.status === 'won' ? 'correct' : 'wrong'
    setFeedback((previous) => ({ kind, id: (previous?.id ?? 0) + 1 }))
  }

  function handleGuess(rawGuess: string) {
    const next =
      state.mode === 'progressive'
        ? getEngine('progressive').guess(state, puzzle, rawGuess)
        : getEngine('unlimited').guess(state, puzzle, rawGuess)
    showFeedback(next)
    applyState(next, { delayResult: true })
  }

  function handleSkip() {
    if (state.mode === 'progressive') {
      applyState(getEngine('progressive').skip(state, puzzle))
    }
  }

  function handleHelp() {
    if (state.mode === 'progressive') {
      const next = getEngine('progressive').help(state, puzzle)
      applyState(next)
      setHelpOpen(next !== state && next.status === 'playing')
    }
  }

  function handleRevealHint() {
    if (state.mode === 'unlimited') {
      applyState(getEngine('unlimited').revealNextHint(state))
    }
  }

  function handleGiveUp() {
    if (state.mode === 'unlimited') {
      applyState(getEngine('unlimited').giveUp(state))
    }
  }

  const gameOver = state.status !== 'playing' && !resultPending
  const helps = puzzle.helps ?? []
  const helpsUsed =
    state.mode === 'progressive' ? state.outcomes.filter((o) => o === 'help').length : 0
  const shareText =
    state.mode === 'progressive'
      ? progressiveShareText(state, puzzleNumber, puzzle.hints[0], window.location.href)
      : unlimitedShareText(state, puzzleNumber, puzzle.hints[0], window.location.href)

  const attemptsUsed = state.mode === 'progressive' ? state.outcomes.length : 0
  const helpLocked =
    state.mode === 'progressive' && !getEngine('progressive').isHelpUnlocked(state, puzzle)

  return (
    <div className="game-layout">
      <div className="game-col-left">
        <section className="hints-section">
          <h2>Pistas</h2>
          <HintList hints={puzzle.hints} revealedCount={revealedCount(state)} />
        </section>
      </div>
      <div className="game-col-right">
        <div className="input-card">
          {!gameOver && (
            <GuessInput
              mode={mode}
              onGuess={handleGuess}
              onSkip={handleSkip}
              onRevealHint={handleRevealHint}
              onGiveUp={handleGiveUp}
              hintsExhausted={state.mode === 'unlimited' && state.revealedHints >= 5}
              feedback={feedback}
            />
          )}
          {state.mode === 'progressive' && (
            <HelpBar
              total={helps.length}
              used={helpsUsed}
              canRequest={!gameOver && helpsUsed < helps.length}
              lockedUntilHint={helpLocked ? puzzle.helpUnlockHint : undefined}
              onRequest={handleHelp}
              onView={() => setHelpOpen(true)}
            />
          )}
          {state.mode === 'progressive' && <AttemptsLeft total={MAX_ATTEMPTS} used={attemptsUsed} />}
          {state.mode === 'progressive' && (
            <GuessHistory outcomes={state.outcomes} guesses={state.guesses} />
          )}
          {gameOver && modalOpen && (
            <ResultModal
              shareText={shareText}
              answer={puzzle.answers[0]}
              description={puzzle.description}
              imageUrl={puzzle.imageUrl}
              status={state.status as Exclude<typeof state.status, 'playing'>}
              onClose={() => setModalOpen(false)}
            />
          )}
          {gameOver && !modalOpen && (
            <ShareResult
              shareText={shareText}
              answer={puzzle.answers[0]}
              description={puzzle.description}
              imageUrl={puzzle.imageUrl}
            />
          )}
        </div>
      </div>
      {helpOpen && helpsUsed > 0 && (
        <HelpModal
          key={helpsUsed}
          helps={helps.slice(0, helpsUsed)}
          canRequestMore={!gameOver && helpsUsed < helps.length}
          onRequestMore={handleHelp}
          onClose={() => setHelpOpen(false)}
        />
      )}
    </div>
  )
}
