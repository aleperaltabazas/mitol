import { beforeEach, describe, expect, it } from 'vitest'
import { hasSeenTutorial, markTutorialSeen } from './tutorial'

describe('tutorial storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('has not been seen by a new player', () => {
    expect(hasSeenTutorial()).toBe(false)
  })

  it('remembers once it has been marked as seen', () => {
    markTutorialSeen()
    expect(hasSeenTutorial()).toBe(true)
  })
})
