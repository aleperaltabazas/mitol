interface HelpBarProps {
  total: number
  used: number
  canRequest: boolean
  // When set, the first request is disabled until this hint number is revealed
  lockedUntilHint?: number
  onRequest: () => void
  onView: () => void
}

export function HelpBar({ total, used, canRequest, lockedUntilHint, onRequest, onView }: HelpBarProps) {
  if (total === 0) {
    return null
  }
  if (used > 0) {
    return (
      <div className="help-bar">
        <button type="button" onClick={onView}>
          Ver imágenes
        </button>
      </div>
    )
  }
  if (!canRequest) {
    return null
  }
  return (
    <div className="help-bar">
      <button type="button" disabled={lockedUntilHint !== undefined} onClick={onRequest}>
        Ver una imagen
      </button>
    </div>
  )
}
