import type { PuzzleHelp } from './types'

export interface CropStyle {
  width: string
  left: string
  top: string
  aspectRatio: string
}

// Turns a pixel crop into CSS for an <img> inside a box that shows only the crop.
// The box is 100% of its container's width; the image is scaled so one crop pixel = one box-width / crop.w.
export function cropStyle({ size, crop }: PuzzleHelp): CropStyle {
  return {
    width: `${(size.w / crop.w) * 100}%`,
    left: `${(-crop.x / crop.w) * 100}%`,
    top: `${(-crop.y / crop.h) * 100}%`,
    aspectRatio: `${crop.w} / ${crop.h}`,
  }
}
