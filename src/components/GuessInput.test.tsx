import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FRAME_FORM_MS, FRAME_LOCK_MS, FRAME_SOLID_MS, GuessInput, type GuessFeedback } from './GuessInput'

describe('GuessInput', () => {
  it('progressive mode: submits a guess and shows a skip button', () => {
    const onGuess = vi.fn()
    const onSkip = vi.fn()
    render(<GuessInput mode="progressive" onGuess={onGuess} onSkip={onSkip} />)

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Atenea' } })
    fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
    expect(onGuess).toHaveBeenCalledWith('Atenea')

    fireEvent.click(screen.getByRole('button', { name: /saltear/i }))
    expect(onSkip).toHaveBeenCalled()

    expect(screen.queryByRole('button', { name: /pista siguiente/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /rendirse/i })).not.toBeInTheDocument()
  })

  it('unlimited mode with hints remaining: shows a reveal-hint button, not give-up', () => {
    const onRevealHint = vi.fn()
    render(
      <GuessInput
        mode="unlimited"
        onGuess={vi.fn()}
        onRevealHint={onRevealHint}
        onGiveUp={vi.fn()}
        hintsExhausted={false}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /pista siguiente/i }))
    expect(onRevealHint).toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: /rendirse/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /saltear/i })).not.toBeInTheDocument()
  })

  it('unlimited mode with hints exhausted: shows a give-up button instead of reveal-hint', () => {
    const onGiveUp = vi.fn()
    render(
      <GuessInput
        mode="unlimited"
        onGuess={vi.fn()}
        onRevealHint={vi.fn()}
        onGiveUp={onGiveUp}
        hintsExhausted={true}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /rendirse/i }))
    expect(onGiveUp).toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: /pista siguiente/i })).not.toBeInTheDocument()
  })

  describe('turning the guess to stone', () => {
    function submitThenGetFeedback(feedback: GuessFeedback, typed = 'Zeus') {
      const view = render(<GuessInput mode="progressive" onGuess={vi.fn()} />)
      fireEvent.change(screen.getByRole('textbox'), { target: { value: typed } })
      fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
      view.rerender(<GuessInput mode="progressive" onGuess={vi.fn()} feedback={feedback} />)
      return view
    }

    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('forms the marble in 400ms and keeps it frozen for a full second before it breaks', () => {
      expect(FRAME_FORM_MS).toBe(400)
      expect(FRAME_SOLID_MS).toBe(1000)
      expect(FRAME_LOCK_MS).toBe(1400)
    })

    it('shows nothing until a guess has been submitted', () => {
      const { container } = render(<GuessInput mode="progressive" onGuess={vi.fn()} />)
      expect(container.querySelector('.stone-text')).toBeNull()
    })

    it('empties the input at once and shows the submitted text as stone letters instead', () => {
      const { container } = submitThenGetFeedback({ kind: 'wrong', id: 1 })
      expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('')
      const letters = container.querySelectorAll('.stone-text .stone-letter')
      expect(letters).toHaveLength(4)
      expect(container.querySelector('.stone-text')).toHaveTextContent('Zeus')
    })

    it('marks whether the stone letters will break or turn gold', () => {
      const wrong = submitThenGetFeedback({ kind: 'wrong', id: 1 })
      expect(wrong.container.querySelector('.stone-text')).toHaveAttribute('data-kind', 'wrong')
      wrong.unmount()

      const correct = submitThenGetFeedback({ kind: 'correct', id: 1 })
      expect(correct.container.querySelector('.stone-text')).toHaveAttribute('data-kind', 'correct')
    })

    it('turns the whole box into a marble block that sits behind the letters', () => {
      const { container } = submitThenGetFeedback({ kind: 'wrong', id: 1 })
      const block = container.querySelector('.frame-art .marble-block')
      const letters = container.querySelector('.frame-art .stone-text')
      expect(block).not.toBeNull()
      expect(letters).not.toBeNull()
      expect(block!.compareDocumentPosition(letters!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('on a wrong guess the block breaks into shards, with no crack line drawn on it', () => {
      const { container } = submitThenGetFeedback({ kind: 'wrong', id: 1 })
      expect(container.querySelector('.frame-art .crack')).toBeNull()
      expect(container.querySelectorAll('.frame-art .shard').length).toBeGreaterThanOrEqual(3)
      expect(container.querySelector('.frame-art .gold')).toBeNull()
    })

    it('on a correct guess the block stays marble, a glint sweeps over it and nothing breaks', () => {
      const { container } = submitThenGetFeedback({ kind: 'correct', id: 1 })
      expect(container.querySelector('.frame-art .marble-block')).not.toBeNull()
      expect(container.querySelector('.frame-art .glint')).not.toBeNull()
      expect(container.querySelector('.frame-art .gold')).toBeNull()
      expect(container.querySelector('.frame-art .shard')).toBeNull()
    })

    it('has no glint on a wrong guess', () => {
      const { container } = submitThenGetFeedback({ kind: 'wrong', id: 1 })
      expect(container.querySelector('.frame-art .glint')).toBeNull()
    })

    it('keeps spaces in the stone text', () => {
      const { container } = submitThenGetFeedback({ kind: 'wrong', id: 1 }, 'a b')
      expect(container.querySelectorAll('.stone-letter')).toHaveLength(3)
    })

    it('keeps the same input element while the stone text restarts', () => {
      const { rerender } = submitThenGetFeedback({ kind: 'wrong', id: 1 })
      const input = screen.getByRole('textbox')
      rerender(<GuessInput mode="progressive" onGuess={vi.fn()} feedback={{ kind: 'wrong', id: 2 }} />)
      expect(screen.getByRole('textbox')).toBe(input)
    })

    it('ignores new submits until the stone starts to break', () => {
      const onGuess = vi.fn()
      render(<GuessInput mode="progressive" onGuess={onGuess} />)
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Zeus' } })
      fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
      fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
      expect(onGuess).toHaveBeenCalledTimes(1)

      act(() => {
        vi.advanceTimersByTime(FRAME_FORM_MS)
      })
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hera' } })
      fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
      expect(onGuess).toHaveBeenCalledTimes(1)

      act(() => {
        vi.advanceTimersByTime(FRAME_LOCK_MS - FRAME_FORM_MS)
      })
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hera' } })
      fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
      expect(onGuess).toHaveBeenCalledTimes(2)
    })
  })
})
