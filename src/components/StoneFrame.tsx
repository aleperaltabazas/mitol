import { useState } from 'react'
import { marbleTextureUrl } from './marbleTexture'

interface StoneFrameProps {
  kind: 'correct' | 'wrong'
  text: string
}

// Deterministic per-letter scatter for when the stone letters break
function letterMotion(index: number): React.CSSProperties {
  return {
    '--i': index,
    '--dx': `${((index * 37) % 21) - 10}px`,
    '--dy': `${46 + ((index * 53) % 28)}px`,
    '--rot': `${((index * 29) % 61) - 30}deg`,
  } as React.CSSProperties
}

// The guess box turned to marble, with the typed text carved in it. Mount a fresh one (new key) per guess
// so the veins are re-rolled and the animation restarts.
export function StoneFrame({ kind, text }: StoneFrameProps) {
  const [veins] = useState(() => marbleTextureUrl(1 + Math.floor(Math.random() * 9999)))

  return (
    <span
      className="frame-art"
      data-kind={kind}
      aria-hidden="true"
      style={{ '--veins': veins } as React.CSSProperties}
    >
      <i className="marble-block" />
      {kind === 'wrong' && (
        <>
          <i className="shard shard-1" />
          <i className="shard shard-2" />
          <i className="shard shard-3" />
        </>
      )}
      {kind === 'correct' && <i className="glint" />}
      <span className="stone-text" data-kind={kind}>
        {[...text].map((char, index) => (
          <span key={index} className="stone-letter" data-char={char} style={letterMotion(index)}>
            {char}
          </span>
        ))}
      </span>
    </span>
  )
}
