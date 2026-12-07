import { useState } from 'react'
import type { PuzzleHelp } from '../game/types'
import { HelpImage } from './HelpImage'

interface HelpModalProps {
  helps: readonly PuzzleHelp[]
  canRequestMore: boolean
  onRequestMore: () => void
  onClose: () => void
}

export function HelpModal({ helps, canRequestMore, onRequestMore, onClose }: HelpModalProps) {
  const [index, setIndex] = useState(helps.length - 1)
  const current = Math.min(index, helps.length - 1)

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal help-modal">
        <HelpImage key={helps[current].image} help={helps[current]} />
        {helps.length > 1 && (
          <div className="actions-row">
            <button type="button" disabled={current === 0} onClick={() => setIndex(current - 1)}>
              ← Anterior
            </button>
            <span>
              {current + 1}/{helps.length}
            </span>
            <button
              type="button"
              disabled={current === helps.length - 1}
              onClick={() => setIndex(current + 1)}
            >
              Siguiente →
            </button>
          </div>
        )}
        <div className="actions-row">
          {canRequestMore && (
            <button type="button" onClick={onRequestMore}>
              Mostrar otra
            </button>
          )}
          <button type="button" className="modal-close" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
