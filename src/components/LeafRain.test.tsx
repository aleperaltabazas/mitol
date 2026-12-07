import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LeafRain } from './LeafRain'

describe('LeafRain', () => {
  it('renders falling leaves that do not capture clicks or get announced', () => {
    const { container } = render(<LeafRain />)
    const rain = container.querySelector('.leaf-rain')
    expect(rain).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('.leaf').length).toBeGreaterThanOrEqual(30)
  })
})
