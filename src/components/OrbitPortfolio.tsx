import { useEffect, useRef } from 'react'
import p5 from 'p5'
import {
  createOrbitSketch,
  type OrbitSketchInstance,
} from '../sketch/createOrbitSketch'
import type { FocusInfo, PortfolioProject } from '../types'
import './OrbitPortfolio.css'

type Props = {
  projects: PortfolioProject[]
  onFocus: (info: FocusInfo) => void
  onHover: (info: FocusInfo) => void
  modalPinned: boolean
  onReady?: (clearFocus: () => void) => void
}

export function OrbitPortfolio({
  projects,
  onFocus,
  onHover,
  modalPinned,
  onReady,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const sketchRef = useRef<OrbitSketchInstance | null>(null)
  const onFocusRef = useRef(onFocus)
  const onHoverRef = useRef(onHover)
  const lastFocusKey = useRef<string>('')
  const lastHoverKey = useRef<string>('')
  const projectsRef = useRef(projects)
  const modalPinnedRef = useRef(modalPinned)

  onFocusRef.current = onFocus
  onHoverRef.current = onHover
  projectsRef.current = projects
  modalPinnedRef.current = modalPinned

  useEffect(() => {
    if (!hostRef.current) return

    lastFocusKey.current = ''
    lastHoverKey.current = ''
    const host = hostRef.current
    const sketch = createOrbitSketch(host, projectsRef.current, {
      onFocus: (info) => {
        const key = info
          ? `${info.project.id}:${Math.round(info.screenX / 4)}:${Math.round(info.screenY / 4)}`
          : 'null'
        if (key === lastFocusKey.current) return
        lastFocusKey.current = key
        onFocusRef.current(info)
      },
      onHover: (info) => {
        if (!info && modalPinnedRef.current) return
        const key = info
          ? `${info.project.id}:${Math.round(info.screenX / 6)}:${Math.round(info.screenY / 6)}`
          : 'null'
        if (key === lastHoverKey.current) return
        lastHoverKey.current = key
        onHoverRef.current(info)
      },
    })

    sketchRef.current = new p5(sketch, host) as OrbitSketchInstance

    host.querySelectorAll('.loading-indicator').forEach((el) => el.remove())
    document.querySelectorAll('.loading-indicator').forEach((el) => el.remove())

    onReady?.(() => {
      lastFocusKey.current = ''
      lastHoverKey.current = ''
      sketchRef.current?.__clearFocus?.()
    })

    return () => {
      sketchRef.current?.remove()
      sketchRef.current = null
      host.querySelectorAll('.loading-indicator').forEach((el) => el.remove())
      document.querySelectorAll('.loading-indicator').forEach((el) => el.remove())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    sketchRef.current?.__setProjects?.(projects)
  }, [projects])

  useEffect(() => {
    sketchRef.current?.__setModalPinned?.(modalPinned)
  }, [modalPinned])

  return <div className="orbit-host" ref={hostRef} aria-label="Portfólio 3D interativo" />
}
