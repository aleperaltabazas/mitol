function isNonEmptyString(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

function isValidCrop(crop: unknown): boolean {
  if (typeof crop !== 'object' || crop === null) return false
  const { x, y, w, h } = crop as Record<string, unknown>
  if (![x, y, w, h].every((value) => typeof value === 'number' && Number.isFinite(value))) {
    return false
  }
  const [cx, cy, cw, ch] = [x, y, w, h] as number[]
  return cx >= 0 && cy >= 0 && cw > 0 && ch > 0 && cx + cw <= 100 && cy + ch <= 100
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
    const { image, crop, caption, credit } = help as Record<string, unknown>
    if (typeof image !== 'string' || !image.startsWith('https://')) {
      errors.push(`${where}.image debe ser una URL https`)
    }
    if (!isValidCrop(crop)) {
      errors.push(`${where}.crop debe tener x,y >= 0, w,h > 0, x+w <= 100 y y+h <= 100`)
    }
    if (caption !== undefined && !isNonEmptyString(caption)) {
      errors.push(`${where}.caption, si está presente, debe ser un string no vacío`)
    }
    if (!isNonEmptyString(credit)) {
      errors.push(`${where}.credit debe ser un string no vacío`)
    }
  })
  return errors
}
