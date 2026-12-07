import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GuessHistory } from './GuessHistory'

describe('GuessHistory', () => {
  it('lists only real guesses, hiding skips and image helps', () => {
    const { container } = render(
      <GuessHistory outcomes={['skip', 'help', 'wrong']} guesses={['', '', 'zeus']} />,
    )
    const items = container.querySelectorAll('li')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('zeus')
  })

  it('renders nothing when there are only skips and helps', () => {
    const { container } = render(<GuessHistory outcomes={['help', 'skip']} guesses={['', '']} />)
    expect(container).toBeEmptyDOMElement()
  })
})
