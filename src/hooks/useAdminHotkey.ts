import { useEffect } from 'react'
import { portfolioConfig } from '../config'

/** Escuta o atalho secreto (não documentado na UI). */
export function useAdminHotkey(onTrigger: () => void) {
  useEffect(() => {
    const { adminHotkey } = portfolioConfig

    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }

      if (
        e.code === adminHotkey.code &&
        e.ctrlKey === adminHotkey.ctrl &&
        e.altKey === adminHotkey.alt &&
        e.shiftKey === adminHotkey.shift &&
        !e.metaKey
      ) {
        e.preventDefault()
        onTrigger()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onTrigger])
}
