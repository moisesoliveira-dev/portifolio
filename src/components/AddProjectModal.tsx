import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { NewProjectInput } from '../types'
import './AddProjectModal.css'

type Props = {
  open: boolean
  onClose: () => void
  onSubmit: (input: NewProjectInput) => void
}

export function AddProjectModal({ open, onClose, onSubmit }: Props) {
  const titleId = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [url, setUrl] = useState('')
  const [language, setLanguage] = useState('')

  useEffect(() => {
    if (!open) return
    setName('')
    setDescription('')
    setUrl('')
    setLanguage('')
    const t = window.setTimeout(() => nameRef.current?.focus(), 40)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !url.trim()) return
    onSubmit({ name, description, url, language })
    onClose()
  }

  return (
    <div className="add-modal" role="presentation" onMouseDown={onClose}>
      <div
        className="add-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className="add-modal__title">
          novo projeto
        </h2>
        <p className="add-modal__sub">Um cubo novo entra na órbita.</p>

        <form className="add-modal__form" onSubmit={handleSubmit}>
          <label>
            nome
            <input
              ref={nameRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={80}
              placeholder="meu-projeto"
            />
          </label>
          <label>
            url
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              type="url"
              placeholder="https://github.com/..."
            />
          </label>
          <label>
            descrição
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={280}
              placeholder="O que é esse projeto?"
            />
          </label>
          <label>
            linguagem
            <input
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              maxLength={40}
              placeholder="TypeScript"
            />
          </label>

          <div className="add-modal__actions">
            <button type="button" className="add-modal__ghost" onClick={onClose}>
              cancelar
            </button>
            <button type="submit" className="add-modal__submit">
              adicionar cubo
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
