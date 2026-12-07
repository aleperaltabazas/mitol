import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { hasSeenTutorial, markTutorialSeen } from '../game/tutorial'
import { HowToPlay } from './HowToPlay'

describe('HowToPlay', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('opens by itself the first time', () => {
    render(<HowToPlay />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /cómo jugar/i })).toBeInTheDocument()
  })

  it('marks the tutorial as seen only once it is closed', () => {
    render(<HowToPlay />)
    expect(hasSeenTutorial()).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: /entendido/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(hasSeenTutorial()).toBe(true)
  })

  it('does not open by itself once it has been seen', () => {
    markTutorialSeen()
    render(<HowToPlay />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('can be reopened from the header button at any time', () => {
    markTutorialSeen()
    render(<HowToPlay />)
    fireEvent.click(screen.getByRole('button', { name: /cómo jugar/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /entendido/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens with an intro line before the list of rules, not as one of them', () => {
    render(<HowToPlay />)
    const intro = screen.getByText('Adiviná el personaje según las pistas.')
    expect(intro.closest('li')).toBeNull()
  })
})
