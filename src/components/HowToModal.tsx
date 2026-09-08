import { useEffect } from 'react'
import './HowToModal.css'

type Props = {
  open: boolean
  onClose: () => void
}

function DragIllustration() {
  return (
    <svg
      className="howto-modal__art"
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* mouse */}
      <rect
        x="58"
        y="28"
        width="36"
        height="56"
        rx="18"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <line
        x1="76"
        y1="28"
        x2="76"
        y2="52"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="76" cy="40" r="3" fill="currentColor" />
      {/* drag arrows */}
      <path
        className="howto-modal__motion"
        d="M28 58 H48 M34 52 L28 58 L34 64"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="howto-modal__motion"
        d="M104 58 H124 M118 52 L124 58 L118 64"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="howto-modal__motion howto-modal__motion--delayed"
        d="M76 18 V8 M70 14 L76 8 L82 14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="howto-modal__motion howto-modal__motion--delayed"
        d="M76 102 V112 M70 106 L76 112 L82 106"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ScrollIllustration() {
  return (
    <svg
      className="howto-modal__art"
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="58"
        y="22"
        width="36"
        height="56"
        rx="18"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <line
        x1="76"
        y1="22"
        x2="76"
        y2="46"
        stroke="currentColor"
        strokeWidth="2"
      />
      {/* scroll wheel */}
      <rect
        className="howto-modal__wheel"
        x="72"
        y="30"
        width="8"
        height="14"
        rx="4"
        fill="currentColor"
      />
      {/* zoom arrows */}
      <path
        className="howto-modal__motion"
        d="M76 88 V108 M70 102 L76 108 L82 102"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="howto-modal__motion howto-modal__motion--delayed"
        d="M110 50 L128 50 M122 44 L128 50 L122 56"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="howto-modal__motion howto-modal__motion--delayed"
        d="M50 50 L32 50 M38 44 L32 50 L38 56"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="80"
        y="118"
        textAnchor="middle"
        className="howto-modal__svg-label"
      >
        zoom
      </text>
    </svg>
  )
}

export function HowToModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="howto-modal" role="presentation">
      <div
        className="howto-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="howto-title"
      >
        <p className="howto-modal__eyebrow">órbita de projetos</p>
        <h2 id="howto-title" className="howto-modal__title">
          Como navegar
        </h2>

        <p className="howto-modal__colors">
          <span className="howto-modal__swatch howto-modal__swatch--green" />
          Cubos <strong>verdes</strong> são projetos ·{' '}
          <span className="howto-modal__swatch howto-modal__swatch--black" />
          pretos são só decoração
        </p>

        <div className="howto-modal__grid">
          <figure className="howto-modal__step">
            <DragIllustration />
            <figcaption>
              <span className="howto-modal__action">Segure e arraste</span>
              <span className="howto-modal__detail">
                Clique e mantenha pressionado para girar a esfera.
              </span>
            </figcaption>
          </figure>

          <figure className="howto-modal__step">
            <ScrollIllustration />
            <figcaption>
              <span className="howto-modal__action">Scroll</span>
              <span className="howto-modal__detail">
                Role o mouse para aproximar ou afastar a câmera.
              </span>
            </figcaption>
          </figure>
        </div>

        <button type="button" className="howto-modal__btn" onClick={onClose}>
          Entendi — explorar
        </button>
      </div>
    </div>
  )
}
