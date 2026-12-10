import type { PuzzleHelp } from '../game/types'
import { cropStyle } from '../game/cropStyle'

export function HelpImage({ help }: { help: PuzzleHelp }) {
  const { width, left, top, aspectRatio } = cropStyle(help)

  return (
    <figure className="help-figure">
      <div className="help-frame" style={{ aspectRatio }}>
        <img src={help.image} alt={help.caption ?? ''} style={{ width, left, top }} />
      </div>
      <figcaption>
        {help.caption}
        {help.credit && <small className="help-credit">{help.credit}</small>}
      </figcaption>
    </figure>
  )
}
