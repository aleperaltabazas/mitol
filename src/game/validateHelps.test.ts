import { describe, expect, it } from 'vitest'
import { helpsErrors } from './validateHelps'

const valid = {
  image: 'https://commons.wikimedia.org/wiki/Special:FilePath/X.jpg?width=800',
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

  it('requires a non-empty credit', () => {
    expect(helpsErrors('p', [{ ...valid, credit: ' ' }])).toEqual([
      'p: helps[0].credit debe ser un string no vacío',
    ])
  })

  it('rejects an empty caption when present', () => {
    expect(helpsErrors('p', [{ ...valid, caption: '' }])).toEqual([
      'p: helps[0].caption, si está presente, debe ser un string no vacío',
    ])
  })

  it('requires the crop to stay within the image', () => {
    expect(helpsErrors('p', [{ ...valid, crop: { x: 60, y: 0, w: 50, h: 100 } }])).toEqual([
      'p: helps[0].crop debe tener x,y >= 0, w,h > 0, x+w <= 100 y y+h <= 100',
    ])
  })

  it('requires numeric crop values', () => {
    expect(helpsErrors('p', [{ ...valid, crop: { x: '0', y: 0, w: 100, h: 100 } }])).toHaveLength(1)
    expect(helpsErrors('p', [{ ...valid, crop: undefined }])).toHaveLength(1)
  })

  it('reports the index of the faulty help', () => {
    const errors = helpsErrors('p', [valid, { ...valid, credit: '' }])
    expect(errors).toEqual(['p: helps[1].credit debe ser un string no vacío'])
  })
})
