import type { GameStatus } from '../game/types'
import { CopyButton } from './CopyButton'
import { LaurelWreath } from './LaurelWreath'
import { LeafRain } from './LeafRain'
import { ResultDetails } from './ResultDetails'

interface ResultModalProps {
  shareText: string
  answer: string
  description: string
  imageUrl?: string
  status: Exclude<GameStatus, 'playing'>
  onClose: () => void
}

const TITLE_BY_STATUS: Record<Exclude<GameStatus, 'playing'>, string> = {
  won: '¡Lo lograste!',
  lost: 'No lo lograste',
  gaveup: 'Te rendiste',
}

export function ResultModal({ shareText, answer, description, imageUrl, status, onClose }: ResultModalProps) {
  const won = status === 'won'
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      {won && <LeafRain />}
      <div className="modal">
        <h2>{TITLE_BY_STATUS[status]}</h2>
        {won && (
          <div className="wreath">
            <LaurelWreath />
            <span className="wreath-answer" data-long={answer.length > 10}>
              {answer}
            </span>
          </div>
        )}
        <ResultDetails
          answer={answer}
          description={description}
          imageUrl={imageUrl}
          hideAnswerLine={won}
        />
        <div className="actions-row">
          <CopyButton shareText={shareText} />
          <button type="button" className="modal-close" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
