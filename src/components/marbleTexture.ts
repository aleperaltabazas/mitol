// Procedural marble, veined in the page's terracotta: soft clouds plus two layers of thin veins, all from SVG turbulence noise.
// Cheap (one small raster per guess) and random per seed, so every block looks different.

function veinFilter(
  id: string,
  frequency: string,
  octaves: number,
  seed: number,
  [r, g, b]: [number, number, number],
  peak: number,
  alpha: number,
): string {
  // Alpha is non-zero only in a narrow band of the noise value, which draws thin winding lines
  const points = 32
  const table = Array.from({ length: points }, () => 0)
  const center = Math.floor(peak * (points - 1))
  ;([[-1, 0.55], [0, 1], [1, 0.55]] as const).forEach(([offset, weight]) => {
    table[center + offset] = Number((weight * alpha).toFixed(2))
  })
  return (
    `<filter id="${id}" x="0" y="0" width="100%" height="100%">` +
    `<feTurbulence type="turbulence" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${seed}" result="t"/>` +
    `<feColorMatrix in="t" type="matrix" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 1 0 0 0 0"/>` +
    `<feComponentTransfer><feFuncA type="table" tableValues="${table.join(' ')}"/></feComponentTransfer>` +
    `</filter>`
  )
}

export function marbleTextureUrl(seed: number): string {
  const clouds =
    `<filter id="c" x="0" y="0" width="100%" height="100%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.005 0.018" numOctaves="3" seed="${seed}"/>` +
    `<feColorMatrix type="matrix" values="0 0 0 0 .66 0 0 0 0 .38 0 0 0 0 .22 0 0 0 .5 -.15"/>` +
    `</filter>`
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 80" preserveAspectRatio="none">` +
    clouds +
    veinFilter('v1', '0.006 0.02', 5, seed + 11, [0.6, 0.3, 0.17], 0.34, 0.5) +
    veinFilter('v2', '0.012 0.05', 4, seed + 23, [0.72, 0.42, 0.27], 0.3, 0.26) +
    `<rect width="400" height="80" filter="url(#c)"/>` +
    `<rect width="400" height="80" filter="url(#v1)"/>` +
    `<rect width="400" height="80" filter="url(#v2)"/>` +
    `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
