import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AttemptsLeft } from './AttemptsLeft'

describe('AttemptsLeft', () => {
  it('renders one dot per attempt, marking the spent ones', () => {
    const { container } = render(<AttemptsLeft total={5} used={2} />)
    const dots = container.querySelectorAll('.attempt-dot')
    expect(dots).toHaveLength(5)
    expect(container.querySelectorAll('.attempt-dot[data-spent="true"]')).toHaveLength(2)
    expect(screen.getByText('3 intentos restantes')).toBeInTheDocument()
  })

  it('uses the singular for the last attempt', () => {
    render(<AttemptsLeft total={5} used={4} />)
    expect(screen.getByText('1 intento restante')).toBeInTheDocument()
  })
})
