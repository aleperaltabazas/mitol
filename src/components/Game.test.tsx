import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Puzzle } from '../game/types'
import { FRAME_LOCK_MS } from './GuessInput'
import { Game, RESULT_DELAY_MS } from './Game'

const puzzle: Puzzle = {
  id: 'atenea',
  answers: ['Atenea'],
  hints: ['h1', 'h2', 'h3', 'h4', 'h5'],
  description: 'Una descripción de prueba.',
  difficulty: 3,
}

function advanceResultDelay() {
  act(() => {
    vi.advanceTimersByTime(RESULT_DELAY_MS)
  })
}

function finishFrame() {
  act(() => {
    vi.advanceTimersByTime(FRAME_LOCK_MS)
  })
}

function submitGuess(value: string) {
  fireEvent.change(screen.getByRole('textbox'), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
}

describe('Game', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } })
    localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders hint 1 initially', () => {
    render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
    expect(screen.getByText('h1')).toBeInTheDocument()
    expect(screen.queryByText('h2')).not.toBeInTheDocument()
  })

  it('titles the hints section "Pistas"', () => {
    render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
    expect(screen.getByRole('heading', { name: /pistas/i })).toBeInTheDocument()
  })

  it('progressive mode: shows the attempts left and spends one per outcome', () => {
    render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
    expect(screen.getByText('5 intentos restantes')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /saltear/i }))
    expect(screen.getByText('4 intentos restantes')).toBeInTheDocument()
  })

  it('unlimited mode: shows no attempts counter', () => {
    render(<Game puzzle={puzzle} mode="unlimited" puzzleNumber={1} />)
    expect(screen.queryByText(/intentos? restantes?/i)).not.toBeInTheDocument()
  })

  it('shows the skip button in progressive mode and reveal-hint in unlimited mode', () => {
    const { rerender } = render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
    expect(screen.getByRole('button', { name: /saltear/i })).toBeInTheDocument()

    rerender(<Game puzzle={puzzle} mode="unlimited" puzzleNumber={1} />)
    expect(screen.getByRole('button', { name: /pista siguiente/i })).toBeInTheDocument()
  })

  it('opens a result modal on a correct guess, revealing every hint underneath', () => {
    render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Atenea' } })
    fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
    advanceResultDelay()

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('¡Lo lograste!')).toBeInTheDocument()
    expect(screen.getByText('h1')).toBeInTheDocument()
    expect(screen.getByText('h2')).toBeInTheDocument()
    expect(screen.getByText('h5')).toBeInTheDocument()
  })

  it('opens a result modal after exhausting all guesses, revealing every hint', () => {
    render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
    for (let i = 0; i < 5; i++) {
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'zeus' } })
      fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
      finishFrame()
    }
    advanceResultDelay()

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('No lo lograste')).toBeInTheDocument()
    expect(screen.getByText('h5')).toBeInTheDocument()
  })

  it('moves the result to the main screen only after the modal is closed', () => {
    render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Atenea' } })
    fireEvent.click(screen.getByRole('button', { name: /adivinar/i }))
    advanceResultDelay()

    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /cerrar/i }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Atenea', { selector: 'strong' })).toBeInTheDocument()
  })

  describe('guess feedback', () => {
    it('a wrong guess turns the box to marble and does not open anything', () => {
      const { container } = render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
      submitGuess('zeus')
      expect(container.querySelector('.stone-text')).toHaveAttribute('data-kind', 'wrong')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('a correct guess draws the frame first and opens the result only after the delay', () => {
      const { container } = render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
      submitGuess('Atenea')

      expect(container.querySelector('.stone-text')).toHaveAttribute('data-kind', 'correct')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByRole('textbox')).toBeInTheDocument()

      advanceResultDelay()

      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    })

    it('keeps the input on screen while the marble is frozen and opens the result only after it breaks', () => {
      render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
      submitGuess('Atenea')

      act(() => {
        vi.advanceTimersByTime(FRAME_LOCK_MS)
      })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByRole('textbox')).toBeInTheDocument()

      act(() => {
        vi.advanceTimersByTime(RESULT_DELAY_MS - FRAME_LOCK_MS)
      })
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('losing on the last wrong guess also waits for the delay', () => {
      render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
      for (let i = 0; i < 5; i++) {
        submitGuess('zeus')
        finishFrame()
      }
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      advanceResultDelay()
      expect(screen.getByText('No lo lograste')).toBeInTheDocument()
    })

    it('skipping does not animate the frame', () => {
      const { container } = render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
      fireEvent.click(screen.getByRole('button', { name: /saltear/i }))
      expect(container.querySelector('.stone-text')).toBeNull()
    })
  })

  describe('image help', () => {
    const helpPuzzle: Puzzle = {
      ...puzzle,
      helps: [
        {
          image: 'https://example.org/a.jpg',
          size: { w: 100, h: 100 },
          crop: { x: 0, y: 0, w: 100, h: 100 },
          caption: 'Esculpida en mármol.',
          credit: 'Wikimedia Commons',
        },
        {
          image: 'https://example.org/b.jpg',
          size: { w: 100, h: 100 },
          crop: { x: 0, y: 0, w: 100, h: 100 },
          caption: 'Vaso ático.',
          credit: 'Wikimedia Commons',
        },
      ],
    }

    it('requesting an image opens a modal with it, consumes an attempt and reveals the next hint', () => {
      render(<Game puzzle={helpPuzzle} mode="progressive" puzzleNumber={1} />)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /ver una imagen/i }))

      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.org/a.jpg')
      expect(screen.getByText('Esculpida en mármol.')).toBeInTheDocument()
      expect(screen.getByText('h2')).toBeInTheDocument()
    })

    it('after closing, the bar lets the player view the images again without spending attempts', () => {
      render(<Game puzzle={helpPuzzle} mode="progressive" puzzleNumber={1} />)
      fireEvent.click(screen.getByRole('button', { name: /ver una imagen/i }))
      fireEvent.click(screen.getByRole('button', { name: /cerrar/i }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /ver imágenes/i }))
      expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.org/a.jpg')
      expect(screen.queryByText('h3')).not.toBeInTheDocument()
    })

    it('can request the next image from inside the modal', () => {
      render(<Game puzzle={helpPuzzle} mode="progressive" puzzleNumber={1} />)
      fireEvent.click(screen.getByRole('button', { name: /ver una imagen/i }))
      fireEvent.click(screen.getByRole('button', { name: /mostrar otra/i }))
      expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.org/b.jpg')
      expect(screen.queryByRole('button', { name: /mostrar otra/i })).not.toBeInTheDocument()
    })

    it('locks the image request until the configured hint is revealed', () => {
      render(<Game puzzle={{ ...helpPuzzle, helpUnlockHint: 3 }} mode="progressive" puzzleNumber={1} />)
      expect(screen.getByRole('button', { name: /^ver una imagen$/i })).toBeDisabled()

      fireEvent.click(screen.getByRole('button', { name: /saltear/i }))
      fireEvent.click(screen.getByRole('button', { name: /saltear/i }))

      expect(screen.getByRole('button', { name: /^ver una imagen$/i })).toBeEnabled()
    })

    it('shows no help bar when the puzzle has no helps', () => {
      render(<Game puzzle={puzzle} mode="progressive" puzzleNumber={1} />)
      expect(screen.queryByRole('button', { name: /ver una imagen/i })).not.toBeInTheDocument()
    })

    it('does not offer help in unlimited mode', () => {
      render(<Game puzzle={helpPuzzle} mode="unlimited" puzzleNumber={1} />)
      expect(screen.queryByRole('button', { name: /ver una imagen/i })).not.toBeInTheDocument()
    })
  })
})
