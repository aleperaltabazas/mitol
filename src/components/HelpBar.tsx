interface HelpBarProps {
  total: number
  used: number
  canRequest: boolean
  onRequest: () => void
  onView: () => void
}

export function HelpBar({ total, used, canRequest, onRequest, onView }: HelpBarProps) {
  if (total === 0 || (used === 0 && !canRequest)) {
    return null
  }
  return (
    <div className="help-bar">
      {used === 0 ? (
        <button type="button" onClick={onRequest}>
          Ver una imagen
        </button>
      ) : (
        <button type="button" onClick={onView}>
          Ver imágenes
        </button>
      )}
    </div>
  )
}
