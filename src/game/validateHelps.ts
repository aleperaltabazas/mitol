function isNonEmptyString(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function validSize(size: unknown): size is { w: number; h: number } {
  if (typeof size !== 'object' || size === null) return false
  const { w, h } = size as Record<string, unknown>
  return isPositiveInt(w) && isPositiveInt(h)
}

function cropFits(crop: unknown, size: { w: number; h: number }): boolean {
  if (typeof crop !== 'object' || crop === null) return false
  const { x, y, w, h } = crop as Record<string, unknown>
  if (!isNonNegativeInt(x) || !isNonNegativeInt(y) || !isPositiveInt(w) || !isPositiveInt(h)) return false
  return x + w <= size.w && y + h <= size.h
}

export function helpsErrors(id: string, helps: unknown): string[] {
  if (helps === undefined) return []
  if (!Array.isArray(helps)) return [`${id}: "helps" debe ser un array`]

  const errors: string[] = []
  helps.forEach((help: unknown, index) => {
    const where = `${id}: helps[${index}]`
    if (typeof help !== 'object' || help === null) {
      errors.push(`${where} debe ser un objeto`)
      return
    }
    const { image, size, crop, caption, credit } = help as Record<string, unknown>
    if (typeof image !== 'string' || !image.startsWith('https://')) {
      errors.push(`${where}.image debe ser una URL https`)
    }
    if (!validSize(size)) {
      errors.push(`${where}.size debe ser { w, h } con enteros positivos`)
    } else if (!cropFits(crop, size)) {
      errors.push(`${where}.crop debe estar dentro de size (x+w <= ${size.w}, y+h <= ${size.h})`)
    }
    if (caption !== undefined && !isNonEmptyString(caption)) {
      errors.push(`${where}.caption, si está presente, debe ser un string no vacío`)
    }
    if (credit !== undefined && !isNonEmptyString(credit)) {
      errors.push(`${where}.credit, si está presente, debe ser un string no vacío`)
    }
  })
  return errors
}

export function helpUnlockErrors(id: string, value: unknown): string[] {
  if (value === undefined) return []
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 5) {
    return [`${id}: "helpUnlockHint", si está presente, debe ser un entero entre 1 y 5`]
  }
  return []
}
