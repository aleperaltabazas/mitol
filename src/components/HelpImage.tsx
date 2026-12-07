import { useState } from 'react'
import type { PuzzleHelp } from '../game/types'

export function HelpImage({ help }: { help: PuzzleHelp }) {
  const { x, y, w, h } = help.crop
  const [ratio, setRatio] = useState<string>(`${w} / ${h}`)

  return (
    <figure className="help-figure">
      <div className="help-frame" style={{ aspectRatio: ratio }}>
        <img
          src={help.image}
          alt={help.caption ?? ''}
          style={{
            width: `${10000 / w}%`,
            left: `${(-x * 100) / w}%`,
            top: `${(-y * 100) / h}%`,
          }}
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget
            if (naturalWidth && naturalHeight) {
              setRatio(`${w * naturalWidth} / ${h * naturalHeight}`)
            }
          }}
        />
      </div>
      <figcaption>
        {help.caption}
        <small className="help-credit">{help.credit}</small>
      </figcaption>
    </figure>
  )
}
