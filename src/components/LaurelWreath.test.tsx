import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LaurelWreath } from './LaurelWreath'

describe('LaurelWreath', () => {
  it('renders two arcs of leaves, hidden from assistive tech', () => {
    const { container } = render(<LaurelWreath />)
    expect(container.querySelectorAll('.wreath-leaf')).toHaveLength(18)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
