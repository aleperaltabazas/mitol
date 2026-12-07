interface AttemptsLeftProps {
  total: number
  used: number
}

export function AttemptsLeft({ total, used }: AttemptsLeftProps) {
  const left = Math.max(total - used, 0)
  const label = `${left} ${left === 1 ? 'intento restante' : 'intentos restantes'}`
  return (
    <div className="attempts-left">
      <span className="attempts-label">Intentos</span>
      <span className="sr-only">{label}</span>
      <span className="attempts-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <span key={index} className="attempt-dot" data-spent={index < used} />
        ))}
      </span>
    </div>
  )
}
