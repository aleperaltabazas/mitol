import { describe, expect, it } from 'vitest'
import type { PuzzleHelp } from './types'
import { cropStyle } from './cropStyle'

const base = { image: 'x.jpg', caption: 'c', credit: 'k' }

describe('cropStyle', () => {
  it('a crop covering the whole image shows it at its natural size', () => {
    const help: PuzzleHelp = { ...base, size: { w: 500, h: 500 }, crop: { x: 0, y: 0, w: 500, h: 500 } }
    expect(cropStyle(help)).toEqual({ width: '100%', left: '0%', top: '0%', aspectRatio: '500 / 500' })
  })

  it('treats the crop as pixels: (0, 25, 100, 200) on a 500x500 image', () => {
    const help: PuzzleHelp = { ...base, size: { w: 500, h: 500 }, crop: { x: 0, y: 25, w: 100, h: 200 } }
    const style = cropStyle(help)
    expect(style.aspectRatio).toBe('100 / 200')
    expect(style.width).toBe('500%')
    expect(style.left).toBe('0%')
    expect(style.top).toBe('-12.5%')
  })

  it('offsets by pixels and scales by the crop size, for an off-center crop', () => {
    const help: PuzzleHelp = { ...base, size: { w: 3024, h: 4032 }, crop: { x: 1514, y: 190, w: 282, h: 278 } }
    const style = cropStyle(help)
    expect(style.aspectRatio).toBe('282 / 278')
    expect(parseFloat(style.width)).toBeCloseTo((3024 / 282) * 100, 4)
    expect(parseFloat(style.left)).toBeCloseTo((-1514 / 282) * 100, 4)
    expect(parseFloat(style.top)).toBeCloseTo((-190 / 278) * 100, 4)
  })
})
