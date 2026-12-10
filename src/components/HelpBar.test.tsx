import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { HelpBar } from './HelpBar'

describe('HelpBar', () => {
  it('renders nothing when the puzzle has no helps', () => {
    const { container } = render(
      <HelpBar total={0} used={0} canRequest onRequest={vi.fn()} onView={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('offers to request an image, before any has been used', () => {
    const onRequest = vi.fn()
    render(<HelpBar total={3} used={0} canRequest onRequest={onRequest} onView={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /^ver una imagen$/i }))
    expect(onRequest).toHaveBeenCalled()
  })

  it('offers to view the images already requested, with a counter', () => {
    const onView = vi.fn()
    render(<HelpBar total={3} used={2} canRequest onRequest={vi.fn()} onView={onView} />)
    fireEvent.click(screen.getByRole('button', { name: /ver imágenes/i }))
    expect(onView).toHaveBeenCalled()
  })

  it('renders nothing when no image was used and none can be requested', () => {
    const { container } = render(
      <HelpBar total={3} used={0} canRequest={false} onRequest={vi.fn()} onView={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the request as locked until the unlock hint, and does not fire it', () => {
    const onRequest = vi.fn()
    render(
      <HelpBar total={3} used={0} canRequest lockedUntilHint={3} onRequest={onRequest} onView={vi.fn()} />,
    )
    const button = screen.getByRole('button', { name: /^ver una imagen$/i })
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(onRequest).not.toHaveBeenCalled()
  })

  it('still lets the player view images already requested, even if the bar is locked', () => {
    render(<HelpBar total={3} used={1} canRequest lockedUntilHint={3} onRequest={vi.fn()} onView={vi.fn()} />)
    expect(screen.getByRole('button', { name: /ver imágenes/i })).toBeEnabled()
  })
})

