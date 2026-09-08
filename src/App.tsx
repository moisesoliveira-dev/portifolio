import { useCallback, useRef, useState } from 'react'
import { AddProjectModal } from './components/AddProjectModal'
import { HeroChrome } from './components/HeroChrome'
import { HowToModal } from './components/HowToModal'
import { OrbitPortfolio } from './components/OrbitPortfolio'
import { ProjectPanel } from './components/ProjectPanel'
import { useAdminHotkey } from './hooks/useAdminHotkey'
import { usePortfolioProjects } from './hooks/usePortfolioProjects'
import type { FocusInfo, NewProjectInput } from './types'
import './App.css'

export default function App() {
  const { projects, status, errorMessage, addProject } = usePortfolioProjects()
  const [focus, setFocus] = useState<FocusInfo>(null)
  const [hover, setHover] = useState<FocusInfo>(null)
  const [modalPinned, setModalPinned] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [howtoOpen, setHowtoOpen] = useState(true)
  const clearFocusRef = useRef<(() => void) | null>(null)

  useAdminHotkey(
    useCallback(() => {
      setAdminOpen(true)
    }, []),
  )

  const handleFocus = useCallback((info: FocusInfo) => {
    setFocus(info)
    if (info) setHover(null)
    if (!info) setModalPinned(false)
  }, [])

  const handleHover = useCallback((info: FocusInfo) => {
    setHover(info)
  }, [])

  const handleClose = useCallback(() => {
    setFocus(null)
    setHover(null)
    setModalPinned(false)
    clearFocusRef.current?.()
  }, [])

  const handleReady = useCallback((clearFocus: () => void) => {
    clearFocusRef.current = clearFocus
  }, [])

  const handleAdd = useCallback(
    (input: NewProjectInput) => {
      addProject(input)
    },
    [addProject],
  )

  const panelInfo = focus ?? hover
  const panelMode = focus ? 'focus' : 'hover'

  return (
    <div className="app-shell">
      <div className="app-shell__atmosphere" aria-hidden="true" />

      {projects.length > 0 && (
        <OrbitPortfolio
          projects={projects}
          onFocus={handleFocus}
          onHover={handleHover}
          modalPinned={modalPinned}
          onReady={handleReady}
        />
      )}

      <HeroChrome
        repoCount={projects.length}
        status={status}
        errorMessage={errorMessage}
      />

      <ProjectPanel
        info={panelInfo}
        mode={panelMode}
        onPin={setModalPinned}
        onClose={handleClose}
      />

      <HowToModal open={howtoOpen} onClose={() => setHowtoOpen(false)} />

      <AddProjectModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        onSubmit={handleAdd}
      />
    </div>
  )
}
