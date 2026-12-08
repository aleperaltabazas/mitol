import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { PuzzleHelp } from '../game/types'
import { HelpModal } from './HelpModal'

const helps: PuzzleHelp[] = [
  {
    image: 'https://example.org/a.jpg',
    size: { w: 100, h: 100 },
    crop: { x: 0, y: 0, w: 100, h: 100 },
    caption: 'Primera.',
    credit: 'Dominio público A',
  },
  {
    image: 'https://example.org/b.jpg',
    size: { w: 100, h: 100 },
    crop: { x: 10, y: 20, w: 50, h: 40 },
    caption: 'Segunda.',
    credit: 'Dominio público B',
  },
]

const base = { helps, canRequestMore: false, onRequestMore: vi.fn(), onClose: vi.fn() }

describe('HelpModal', () => {
  it('opens on the latest revealed image with its caption and credit', () => {
    render(<HelpModal {...base} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.org/b.jpg')
    expect(screen.getByText('Segunda.')).toBeInTheDocument()
    expect(screen.getByText('Dominio público B')).toBeInTheDocument()
  })

  it('navigates between revealed images', () => {
    render(<HelpModal {...base} />)
    fireEvent.click(screen.getByRole('button', { name: /anterior/i }))
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.org/a.jpg')
    fireEvent.click(screen.getByRole('button', { name: /siguiente/i }))
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.org/b.jpg')
  })

  it('hides navigation when there is a single image', () => {
    render(<HelpModal {...base} helps={[helps[0]]} />)
    expect(screen.queryByRole('button', { name: /anterior/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /siguiente/i })).not.toBeInTheDocument()
  })

  it('renders an image without a caption, keeping the credit', () => {
    const { caption: _caption, ...noCaption } = helps[0]
    const { container } = render(<HelpModal {...base} helps={[noCaption]} />)
    expect(container.querySelector('img')).toHaveAttribute('alt', '')
    expect(screen.getByText('Dominio público A')).toBeInTheDocument()
  })

  it('offers another image only when more can be requested', () => {
    const onRequestMore = vi.fn()
    const { rerender } = render(<HelpModal {...base} canRequestMore onRequestMore={onRequestMore} />)
    fireEvent.click(screen.getByRole('button', { name: /mostrar otra/i }))
    expect(onRequestMore).toHaveBeenCalled()

    rerender(<HelpModal {...base} canRequestMore={false} />)
    expect(screen.queryByRole('button', { name: /mostrar otra/i })).not.toBeInTheDocument()
  })

  it('closes', () => {
    const onClose = vi.fn()
    render(<HelpModal {...base} onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: /cerrar/i }))
    expect(onClose).toHaveBeenCalled()
  })
})
