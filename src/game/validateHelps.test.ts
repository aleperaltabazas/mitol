import { describe, expect, it } from 'vitest'
import { helpsErrors, helpUnlockErrors } from './validateHelps'

const valid = {
  image: 'https://commons.wikimedia.org/wiki/Special:FilePath/X.jpg?width=800',
  size: { w: 200, h: 100 },
  crop: { x: 10, y: 20, w: 50, h: 40 },
  caption: 'Óleo de Delacroix.',
  credit: 'Wikimedia Commons, dominio público',
}

describe('helpsErrors', () => {
  it('accepts a puzzle without helps', () => {
    expect(helpsErrors('p', undefined)).toEqual([])
  })

  it('accepts a complete help, and one without caption', () => {
    const { caption: _caption, ...noCaption } = valid
    expect(helpsErrors('p', [valid, noCaption])).toEqual([])
  })

  it('requires helps to be an array', () => {
    expect(helpsErrors('p', 'nope')).toEqual(['p: "helps" debe ser un array'])
  })

  it('requires an https image URL', () => {
    expect(helpsErrors('p', [{ ...valid, image: 'x.jpg' }])).toEqual([
      'p: helps[0].image debe ser una URL https',
    ])
  })

  it('accepts a help without credit', () => {
    const { credit: _credit, ...noCredit } = valid
    expect(helpsErrors('p', [noCredit])).toEqual([])
  })

  it('rejects an empty credit when present', () => {
    expect(helpsErrors('p', [{ ...valid, credit: ' ' }])).toEqual([
      'p: helps[0].credit, si está presente, debe ser un string no vacío',
    ])
  })

  it('rejects an empty caption when present', () => {
    expect(helpsErrors('p', [{ ...valid, caption: '' }])).toEqual([
      'p: helps[0].caption, si está presente, debe ser un string no vacío',
    ])
  })

  it('requires the crop, in pixels, to stay within the image size', () => {
    expect(helpsErrors('p', [{ ...valid, crop: { x: 160, y: 0, w: 50, h: 40 } }])).toEqual([
      'p: helps[0].crop debe estar dentro de size (x+w <= 200, y+h <= 100)',
    ])
    expect(helpsErrors('p', [{ ...valid, crop: { x: 0, y: 80, w: 50, h: 40 } }])).toHaveLength(1)
  })

  it('accepts a full-image crop expressed in pixels', () => {
    expect(helpsErrors('p', [{ ...valid, crop: { x: 0, y: 0, w: 200, h: 100 } }])).toEqual([])
  })

  it('requires a positive pixel size for the source image', () => {
    expect(helpsErrors('p', [{ ...valid, size: undefined }])).toEqual([
      'p: helps[0].size debe ser { w, h } con enteros positivos',
    ])
    expect(helpsErrors('p', [{ ...valid, size: { w: 0, h: 100 } }])).toHaveLength(1)
  })

  it('requires whole-pixel crop values', () => {
    expect(helpsErrors('p', [{ ...valid, crop: { x: 1.5, y: 0, w: 50, h: 40 } }])).toHaveLength(1)
  })

  it('requires numeric crop values', () => {
    expect(helpsErrors('p', [{ ...valid, crop: { x: '0', y: 0, w: 100, h: 100 } }])).toHaveLength(1)
    expect(helpsErrors('p', [{ ...valid, crop: undefined }])).toHaveLength(1)
  })

  it('reports the index of the faulty help', () => {
    const errors = helpsErrors('p', [valid, { ...valid, credit: '' }])
    expect(errors).toEqual(['p: helps[1].credit, si está presente, debe ser un string no vacío'])
  })
})

describe('helpUnlockErrors', () => {
  it('accepts no value, or a hint number from 1 to 5', () => {
    expect(helpUnlockErrors('p', undefined)).toEqual([])
    expect(helpUnlockErrors('p', 1)).toEqual([])
    expect(helpUnlockErrors('p', 5)).toEqual([])
  })

  it('rejects anything else', () => {
    expect(helpUnlockErrors('p', 0)).toHaveLength(1)
    expect(helpUnlockErrors('p', 6)).toHaveLength(1)
    expect(helpUnlockErrors('p', 2.5)).toHaveLength(1)
    expect(helpUnlockErrors('p', '3')).toHaveLength(1)
  })
})

