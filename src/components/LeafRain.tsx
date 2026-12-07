import { useState } from 'react'

const LEAF_COUNT = 36

interface Leaf {
  left: number
  delay: number
  duration: number
  drift: number
  spin: number
  size: number
  tone: 'green' | 'gold'
}

function makeLeaves(): Leaf[] {
  return Array.from({ length: LEAF_COUNT }, (_, index) => ({
    left: Math.random() * 100,
    delay: Math.random() * 1.6,
    duration: 3.2 + Math.random() * 2.4,
    drift: (Math.random() - 0.5) * 160,
    spin: (Math.random() < 0.5 ? -1 : 1) * (240 + Math.random() * 360),
    size: 14 + Math.random() * 12,
    tone: index % 3 === 0 ? 'gold' : 'green',
  }))
}

export function LeafRain() {
  const [leaves] = useState(makeLeaves)

  return (
    <div className="leaf-rain" aria-hidden="true">
      {leaves.map((leaf, index) => (
        <span
          key={index}
          className="leaf"
          data-tone={leaf.tone}
          style={
            {
              left: `${leaf.left}%`,
              width: `${leaf.size}px`,
              animationDelay: `${leaf.delay}s`,
              animationDuration: `${leaf.duration}s`,
              '--drift': `${leaf.drift}px`,
              '--spin': `${leaf.spin}deg`,
            } as React.CSSProperties
          }
        >
          <svg viewBox="-8 -12 16 24">
            <path d="M0,-11 C7,-6 7,6 0,11 C-7,6 -7,-6 0,-11 Z" />
            <path className="leaf-vein" d="M0,-8 L0,9" />
          </svg>
        </span>
      ))}
    </div>
  )
}
