import { describe, expect, it } from 'vitest'
import type { Puzzle } from '../types'
import { init, guess, skip, help, isHelpUnlocked } from './progressive'

const puzzle: Puzzle = {
  id: 'atenea',
  answers: ['Atenea'],
  hints: ['h1', 'h2', 'h3', 'h4', 'h5'],
  description: 'Una descripción de prueba.',
  difficulty: 3,
}

describe('progressive mode', () => {
  it('starts with hint 1 revealed and status playing', () => {
    const state = init(puzzle)
    expect(state.status).toBe('playing')
    expect(state.outcomes).toEqual([])
    expect(state.guesses).toEqual([])
  })

  it('a correct guess wins immediately', () => {
    let state = init(puzzle)
    state = guess(state, puzzle, 'atenea')
    expect(state.status).toBe('won')
    expect(state.outcomes).toEqual(['correct'])
    expect(state.guesses).toEqual(['atenea'])
  })

  it('a wrong guess records "wrong" and does not end the game before 5 outcomes', () => {
    let state = init(puzzle)
    state = guess(state, puzzle, 'zeus')
    expect(state.status).toBe('playing')
    expect(state.outcomes).toEqual(['wrong'])
    expect(state.guesses).toEqual(['zeus'])
  })

  it('skip records "skip" and does not end the game before 5 outcomes', () => {
    let state = init(puzzle)
    state = skip(state, puzzle)
    expect(state.status).toBe('playing')
    expect(state.outcomes).toEqual(['skip'])
    expect(state.guesses).toEqual([''])
  })

  it('loses after 5 outcomes without a correct guess', () => {
    let state = init(puzzle)
    for (let i = 0; i < 5; i++) {
      state = guess(state, puzzle, 'zeus')
    }
    expect(state.status).toBe('lost')
    expect(state.outcomes).toEqual(['wrong', 'wrong', 'wrong', 'wrong', 'wrong'])
    expect(state.guesses).toEqual(['zeus', 'zeus', 'zeus', 'zeus', 'zeus'])
  })

  it('does not accept further guesses once the game has ended', () => {
    let state = init(puzzle)
    state = guess(state, puzzle, 'atenea')
    const afterWin = state
    state = guess(state, puzzle, 'zeus')
    expect(state).toEqual(afterWin)
  })

  it('accepts any of several accepted answers', () => {
    const multiAnswerPuzzle: Puzzle = { ...puzzle, answers: ['Susanoo', 'Susano'] }
    let state = init(multiAnswerPuzzle)
    state = guess(state, multiAnswerPuzzle, 'susano')
    expect(state.status).toBe('won')
  })
})

describe('progressive mode: image help', () => {
  const helpPuzzle: Puzzle = {
    ...puzzle,
    helps: [
      {
        image: 'atenea-1.jpg',
        size: { w: 100, h: 100 },
        crop: { x: 10, y: 10, w: 50, h: 50 },
        caption: 'Esculpida en mármol, siglo II.',
        credit: 'Wikimedia Commons, dominio público',
      },
      {
        image: 'atenea-2.jpg',
        size: { w: 100, h: 100 },
        crop: { x: 0, y: 0, w: 100, h: 100 },
        caption: 'Vaso ático de figuras negras.',
        credit: 'Wikimedia Commons, dominio público',
      },
    ],
  }

  it('asking for help costs an attempt and records "help"', () => {
    const state = help(init(helpPuzzle), helpPuzzle)
    expect(state.status).toBe('playing')
    expect(state.outcomes).toEqual(['help'])
    expect(state.guesses).toEqual([''])
  })

  it('each help request consumes one attempt and reveals the next image', () => {
    let state = init(helpPuzzle)
    state = help(state, helpPuzzle)
    state = help(state, helpPuzzle)
    expect(state.outcomes).toEqual(['help', 'help'])
  })

  it('ignores a help request once every image has been used', () => {
    let state = init(helpPuzzle)
    state = help(state, helpPuzzle)
    state = help(state, helpPuzzle)
    const before = state
    state = help(state, helpPuzzle)
    expect(state).toEqual(before)
  })

  it('ignores a help request when the puzzle has no helps', () => {
    const state = init(puzzle)
    expect(help(state, puzzle)).toEqual(state)
  })

  it('loses when help consumes the fifth attempt', () => {
    let state = init(helpPuzzle)
    for (let i = 0; i < 4; i++) state = guess(state, helpPuzzle, 'zeus')
    state = help(state, helpPuzzle)
    expect(state.status).toBe('lost')
  })
})

describe('progressive mode: help unlock hint', () => {
  const gated: Puzzle = {
    ...puzzle,
    helpUnlockHint: 3,
    helps: [
      {
        image: 'https://example.org/a.jpg',
        size: { w: 100, h: 100 },
        crop: { x: 0, y: 0, w: 100, h: 100 },
        caption: 'a',
        credit: 'k',
      },
    ],
  }

  it('is locked while the revealed hint is before the unlock hint', () => {
    expect(isHelpUnlocked(init(gated), gated)).toBe(false)
    expect(help(init(gated), gated)).toEqual(init(gated))
  })

  it('unlocks once the unlock hint is revealed (hint 3 after two outcomes)', () => {
    let state = init(gated)
    state = skip(state, gated)
    expect(isHelpUnlocked(state, gated)).toBe(false)
    state = skip(state, gated)
    expect(isHelpUnlocked(state, gated)).toBe(true)
    expect(help(state, gated).outcomes).toEqual(['skip', 'skip', 'help'])
  })

  it('is available from the start when no unlock hint is set', () => {
    expect(isHelpUnlocked(init(helpPuzzleFixture()), helpPuzzleFixture())).toBe(true)
  })
})

function helpPuzzleFixture(): Puzzle {
  return { ...puzzle, helps: [{ image: 'a', size: { w: 1, h: 1 }, crop: { x: 0, y: 0, w: 1, h: 1 }, caption: 'a', credit: 'k' }] }
}

