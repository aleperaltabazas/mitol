import { describe, expect, it } from 'vitest'
import { marbleTextureUrl } from './marbleTexture'

describe('marbleTextureUrl', () => {
  it('returns a CSS url() of an SVG built on turbulence noise', () => {
    const url = marbleTextureUrl(7)
    expect(url.startsWith('url("data:image/svg+xml,')).toBe(true)
    expect(url.endsWith('")')).toBe(true)
    expect(decodeURIComponent(url)).toContain('feTurbulence')
  })

  it('uses the seed, so different seeds give different veins', () => {
    expect(decodeURIComponent(marbleTextureUrl(7))).toContain('seed="7"')
    expect(marbleTextureUrl(7)).not.toBe(marbleTextureUrl(8))
  })

  it('is deterministic for the same seed', () => {
    expect(marbleTextureUrl(42)).toBe(marbleTextureUrl(42))
  })
})
