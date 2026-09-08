import type { FocusInfo } from '../types'
import './ProjectPanel.css'

type Props = {
  info: FocusInfo
  mode: 'hover' | 'focus'
  onPin: (pinned: boolean) => void
  onClose: () => void
}

export function ProjectPanel({ info, mode, onPin, onClose }: Props) {
  if (!info) return null

  const { project, screenX, screenY } = info
  const panelW = 280
  const gap = 24

  const preferRight = screenX + gap + panelW < window.innerWidth - 16
  const left = preferRight
    ? screenX + gap
    : Math.max(16, screenX - gap - panelW)
  const top = Math.min(Math.max(72, screenY - 36), window.innerHeight - 220)

  return (
    <aside
      key={`${mode}-${project.id}`}
      className={`project-panel project-panel--${mode}`}
      style={{ left, top }}
      aria-live="polite"
      onMouseEnter={() => onPin(true)}
      onMouseLeave={() => onPin(false)}
    >
      <div className="project-panel__head">
        <p className="project-panel__eyebrow">
          {project.source === 'custom' ? 'projeto' : 'github'}
        </p>
        {mode === 'focus' ? (
          <button
            type="button"
            className="project-panel__close"
            onClick={onClose}
            aria-label="Fechar"
          >
            ×
          </button>
        ) : (
          <span className="project-panel__hint-tag">clique para zoom</span>
        )}
      </div>
      <h2 className="project-panel__title">{project.name}</h2>
      <p className="project-panel__desc">
        {project.description || 'Sem descrição.'}
      </p>
      <div className="project-panel__meta">
        {project.language && <span>{project.language}</span>}
        {project.source === 'github' && <span>★ {project.stars}</span>}
      </div>
      <a
        className="project-panel__link"
        href={project.url}
        target="_blank"
        rel="noreferrer"
      >
        abrir projeto →
      </a>
    </aside>
  )
}
