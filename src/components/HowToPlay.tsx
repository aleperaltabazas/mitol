import { useState } from 'react'
import { hasSeenTutorial, markTutorialSeen } from '../game/tutorial'

export function HowToPlay() {
  const [open, setOpen] = useState(() => !hasSeenTutorial())

  function handleClose() {
    markTutorialSeen()
    setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        className="header-icon-button header-icon-button--left"
        aria-label="Cómo jugar"
        title="Cómo jugar"
        onClick={() => setOpen(true)}
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.25c-.7.35-1.1.9-1.1 1.75M12 17h.01" />
        </svg>
      </button>
      {open && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal how-to-play-modal">
            <h2>Cómo jugar</h2>
            <p className="how-to-play-intro">Adiviná el personaje según las pistas.</p>
            <ul className="how-to-play-list">
              <li>
                Tenés <strong>5 intentos</strong>. Cada vez que te equivoques o pases, se revela la
                siguiente pista. Si se te acaban, perdés.
              </li>
              <li>
                Algunos días podrás pedir <strong>ver una imagen</strong> de ayuda, pero esto cuesta un intento.
              </li>
              <li>
                No importan las mayúsculas ni las tildes, pero sí la ortografía.
              </li>
              <li>
                Generalmente los personajes son de <strong>mitologías y leyendas</strong>, pero también pueden ser de <strong>la literatura moderna</strong>.
              </li>
            </ul>
            <button type="button" className="modal-close" onClick={handleClose}>
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  )
}
