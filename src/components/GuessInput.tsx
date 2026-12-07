import { useEffect, useRef, useState } from 'react'
import type { GameMode } from '../game/types'
import { StoneFrame } from './StoneFrame'

// Keep in sync with --form / --solid on .frame-art in Game.css
export const FRAME_FORM_MS = 400
export const FRAME_SOLID_MS = 1000
export const FRAME_LOCK_MS = FRAME_FORM_MS + FRAME_SOLID_MS

export interface GuessFeedback {
  kind: 'correct' | 'wrong'
  id: number
}

interface GuessInputProps {
  mode: GameMode
  onGuess: (value: string) => void
  onSkip?: () => void
  onRevealHint?: () => void
  onGiveUp?: () => void
  hintsExhausted?: boolean
  feedback?: GuessFeedback
}

export function GuessInput({
  mode,
  onGuess,
  onSkip,
  onRevealHint,
  onGiveUp,
  hintsExhausted,
  feedback,
}: GuessInputProps) {
  const [value, setValue] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [drawing, setDrawing] = useState(false)
  const unlockTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(unlockTimer.current), [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (drawing) {
      return
    }
    onGuess(value)
    setSubmitted(value)
    setValue('')
    setDrawing(true)
    unlockTimer.current = setTimeout(() => setDrawing(false), FRAME_LOCK_MS)
  }

  return (
    <form className="guess-form" onSubmit={handleSubmit}>
      <div className="guess-frame" data-stoning={drawing}>
        <input
          type="text"
          value={value}
          readOnly={drawing}
          onChange={(e) => setValue(e.target.value)}
          placeholder="¿Quién es?"
        />
        {feedback && submitted && (
          <StoneFrame key={feedback.id} kind={feedback.kind} text={submitted} />
        )}
      </div>
      <button type="submit">Adivinar</button>
      {mode === 'progressive' && (
        <button type="button" onClick={onSkip}>
          Saltear
        </button>
      )}
      {mode === 'unlimited' &&
        (hintsExhausted ? (
          <button type="button" onClick={onGiveUp}>
            Rendirse
          </button>
        ) : (
          <button type="button" onClick={onRevealHint}>
            Pista siguiente
          </button>
        ))}
    </form>
  )
}
