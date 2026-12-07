const CENTER = 120
const RADIUS = 92
const LEAVES_PER_SIDE = 9
const SPAN_START = 0.1 * Math.PI
const SPAN_END = 0.9 * Math.PI

type Side = 1 | -1

function arcPoint(side: Side, theta: number): { x: number; y: number } {
  return { x: CENTER + side * RADIUS * Math.sin(theta), y: CENTER + RADIUS * Math.cos(theta) }
}

function stemPath(side: Side): string {
  const start = arcPoint(side, SPAN_START)
  const end = arcPoint(side, SPAN_END)
  const sweep = side === 1 ? 0 : 1
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 0 ${sweep} ${end.x} ${end.y}`
}

function leafTransforms(side: Side): string[] {
  return Array.from({ length: LEAVES_PER_SIDE }, (_, index) => {
    const t = index / (LEAVES_PER_SIDE - 1)
    const theta = SPAN_START + t * (SPAN_END - SPAN_START)
    const { x, y } = arcPoint(side, theta)
    const tangent = (Math.atan2(-Math.sin(theta), side * Math.cos(theta)) * 180) / Math.PI
    const outward = index % 2 === 0 ? 1 : -1
    const tilt = outward * 32 * side
    return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(tangent + tilt).toFixed(1)})`
  })
}

export function LaurelWreath() {
  return (
    <svg className="wreath-art" viewBox="0 0 240 240" aria-hidden="true">
      {([1, -1] as const).map((side) => (
        <g key={side}>
          <path className="wreath-stem" d={stemPath(side)} pathLength={1} />
          {leafTransforms(side).map((transform, index) => (
            <g key={index} transform={transform}>
              <ellipse
                className="wreath-leaf"
                data-tone={index % 2 === 0 ? 'green' : 'gold'}
                style={{ '--i': index } as React.CSSProperties}
                cx="11"
                cy="0"
                rx="14"
                ry="5.6"
              />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}
