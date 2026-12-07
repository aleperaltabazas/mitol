import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { StoneFrame } from './StoneFrame'

describe('StoneFrame', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('gives the marble random veins at runtime, different on every mount', () => {
    const random = vi.spyOn(Math, 'random')

    random.mockReturnValue(0.1)
    const first = render(<StoneFrame kind="wrong" text="Zeus" />)
    const firstVeins = (first.container.querySelector('.frame-art') as HTMLElement).style.getPropertyValue('--veins')
    first.unmount()

    random.mockReturnValue(0.9)
    const second = render(<StoneFrame kind="wrong" text="Zeus" />)
    const secondVeins = (second.container.querySelector('.frame-art') as HTMLElement).style.getPropertyValue('--veins')

    expect(firstVeins).toContain('data:image/svg+xml')
    expect(secondVeins).toContain('data:image/svg+xml')
    expect(firstVeins).not.toBe(secondVeins)
  })

  it('keeps the same veins while it stays mounted', () => {
    const { container, rerender } = render(<StoneFrame kind="wrong" text="Zeus" />)
    const veins = (container.querySelector('.frame-art') as HTMLElement).style.getPropertyValue('--veins')
    rerender(<StoneFrame kind="wrong" text="Zeus" />)
    expect((container.querySelector('.frame-art') as HTMLElement).style.getPropertyValue('--veins')).toBe(veins)
  })
})
