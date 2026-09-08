import p5 from 'p5'
import type { FocusInfo, PortfolioProject, ProjectCube } from '../types'

type SketchCallbacks = {
  onFocus: (info: FocusInfo) => void
  onHover: (info: FocusInfo) => void
}

type P5Runtime = p5 & {
  worldToScreen: (x: number, y: number, z?: number) => { x: number; y: number; z: number }
  canvas: HTMLCanvasElement
}

type Vec3 = { x: number; y: number; z: number }

const GREEN = { r: 22, g: 163, b: 74 }
const BLACK = { r: 42, g: 36, b: 48 }
const SPHERE_RADIUS = 260
const BOX_SIZE = 26

/** Esfera completa no estilo do sketch original (anéis de cubos). */
function buildSpherePositions(): Vec3[] {
  const positions: Vec3[] = []
  const radius = SPHERE_RADIUS

  for (let zAngle = 0; zAngle < 180; zAngle += 30) {
    for (let xAngle = 0; xAngle < 360; xAngle += 30) {
      const zRad = (zAngle * Math.PI) / 180
      const xRad = (xAngle * Math.PI) / 180

      // Equivalente a: rotateZ(z); rotateX(x); translate(0, radius, 0)
      const cosx = Math.cos(xRad)
      const sinx = Math.sin(xRad)
      const cosz = Math.cos(zRad)
      const sinz = Math.sin(zRad)

      positions.push({
        x: -radius * cosx * sinz,
        y: radius * cosx * cosz,
        z: radius * sinx,
      })
    }
  }

  return positions
}

function buildCubeLayout(projects: PortfolioProject[]): ProjectCube[] {
  const positions = buildSpherePositions()
  const cubes: ProjectCube[] = positions.map((pos) => ({
    ...pos,
    project: null,
  }))

  if (projects.length === 0) return cubes

  // Distribui projetos de forma uniforme pela esfera
  const step = positions.length / projects.length
  for (let i = 0; i < projects.length; i++) {
    let idx = Math.round(i * step) % positions.length
    for (let k = 0; k < positions.length; k++) {
      const j = (idx + k) % positions.length
      if (!cubes[j].project) {
        cubes[j].project = projects[i]
        break
      }
    }
  }

  return cubes
}

function rotateY(x: number, y: number, z: number, angleDeg: number): Vec3 {
  const a = (angleDeg * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return {
    x: x * cos + z * sin,
    y,
    z: -x * sin + z * cos,
  }
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1
  return { x: v.x / len, y: v.y / len, z: v.z / len }
}

function dot(a: Vec3, b: Vec3) {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

function stableUp(eye: Vec3, center: Vec3): Vec3 {
  const look = normalize({
    x: center.x - eye.x,
    y: center.y - eye.y,
    z: center.z - eye.z,
  })
  if (Math.abs(dot(look, { x: 0, y: 1, z: 0 })) > 0.9) {
    return { x: 0, y: 0, z: 1 }
  }
  return { x: 0, y: 1, z: 0 }
}

function focusCameraForCube(
  cube: ProjectCube,
  angle: number,
  defaultEyeZ: number,
): { eye: Vec3; center: Vec3 } {
  const target = rotateY(cube.x, cube.y, cube.z, angle)
  const radial = normalize(target)

  let side = normalize({ x: -radial.z, y: 0, z: radial.x })
  if (Math.hypot(side.x, side.z) < 0.2) {
    side = { x: 1, y: 0, z: 0 }
  }

  const dist = 200
  const eye = {
    x: target.x + radial.x * dist + side.x * 70,
    y: target.y + radial.y * dist * 0.35 - 30,
    z: target.z + radial.z * dist + side.z * 70,
  }

  const look = normalize({
    x: target.x - eye.x,
    y: target.y - eye.y,
    z: target.z - eye.z,
  })
  if (Math.abs(look.y) > 0.85) {
    eye.x += 80
    eye.z += defaultEyeZ * 0.15
  }

  return { eye, center: target }
}

export function createOrbitSketch(
  host: HTMLElement,
  projects: PortfolioProject[],
  callbacks: SketchCallbacks,
): (sketch: p5) => void {
  let cubes = buildCubeLayout(projects)
  const hitRadius = BOX_SIZE * 1.55

  let hoveredIndex = -1
  let focusIndex = -1
  let exitCubeIndex = -1
  let savedEye: Vec3 = { x: 0, y: 0, z: 600 }
  let savedCenter: Vec3 = { x: 0, y: 0, z: 0 }

  let pressOrigin: { x: number; y: number } | null = null
  let didDrag = false
  let focusT = 0
  let zoomOutAccum = 0

  const beginExit = () => {
    if (focusIndex >= 0 && cubes[focusIndex]) {
      exitCubeIndex = focusIndex
      const defaultEyeZ =
        typeof window !== 'undefined'
          ? window.innerHeight / 2 / Math.tan(Math.PI / 6)
          : 600
      const cam = focusCameraForCube(cubes[focusIndex], 0, defaultEyeZ)
      savedEye = cam.eye
      savedCenter = cam.center
    }
    focusIndex = -1
    zoomOutAccum = 0
    callbacks.onFocus(null)
    callbacks.onHover(null)
  }

  const setProjects = (next: PortfolioProject[]) => {
    const prevId = focusIndex >= 0 ? cubes[focusIndex]?.project?.id : null
    cubes = buildCubeLayout(next)
    if (hoveredIndex >= cubes.length) hoveredIndex = -1

    if (prevId) {
      const nextIdx = cubes.findIndex((c) => c.project?.id === prevId)
      if (nextIdx >= 0) {
        focusIndex = nextIdx
        exitCubeIndex = nextIdx
      } else {
        beginExit()
      }
    }
  }

  const setModalPinned = (_pinned: boolean) => {}

  return (raw: p5) => {
    const p = raw as P5Runtime & {
      __setProjects?: (next: PortfolioProject[]) => void
      __setModalPinned?: (pinned: boolean) => void
      __clearFocus?: () => void
    }
    p.__setProjects = setProjects
    p.__setModalPinned = setModalPinned
    p.__clearFocus = beginExit

    p.setup = () => {
      const w = host.clientWidth || window.innerWidth
      const h = host.clientHeight || window.innerHeight
      p.createCanvas(w, h, p.WEBGL)
      p.perspective(p.PI / 3, w / h, 1, 8000)
      p.angleMode(p.DEGREES)
      p.strokeWeight(2.4)
      p.noFill()

      const ind = (p as P5Runtime & { _loadingIndicator?: HTMLElement })._loadingIndicator
      if (ind) {
        ind.remove()
        ;(p as P5Runtime & { _loadingIndicator?: HTMLElement | null })._loadingIndicator =
          null
      }
      host.querySelectorAll('.loading-indicator').forEach((el) => el.remove())

      p.describe(
        'Esfera 3D de cubos. Cubos verdes têm projetos — clique para abrir. Scroll ou Esc para sair.',
      )
    }

    p.windowResized = () => {
      const w = host.clientWidth || window.innerWidth
      const h = host.clientHeight || window.innerHeight
      p.resizeCanvas(w, h)
      p.perspective(p.PI / 3, w / h, 1, 8000)
    }

    p.mousePressed = () => {
      pressOrigin = { x: p.mouseX, y: p.mouseY }
      didDrag = false
    }

    p.mouseDragged = () => {
      if (!pressOrigin) return
      const dx = p.mouseX - pressOrigin.x
      const dy = p.mouseY - pressOrigin.y
      if (dx * dx + dy * dy > 36) didDrag = true
    }

    p.mouseReleased = () => {
      if (
        !didDrag &&
        hoveredIndex >= 0 &&
        cubes[hoveredIndex]?.project
      ) {
        focusIndex = hoveredIndex
        exitCubeIndex = hoveredIndex
        zoomOutAccum = 0
        const defaultEyeZ = p.height / 2 / Math.tan(Math.PI / 6)
        const cam = focusCameraForCube(cubes[focusIndex], 0, defaultEyeZ)
        savedEye = cam.eye
        savedCenter = cam.center
      }
      pressOrigin = null
      didDrag = false
    }

    p.mouseWheel = (event: WheelEvent) => {
      if (focusIndex >= 0) {
        if (event.deltaY > 0) {
          zoomOutAccum += event.deltaY
          if (zoomOutAccum > 50) beginExit()
        }
        return false
      }
    }

    p.keyPressed = () => {
      if (p.key === 'Escape' && (focusIndex >= 0 || focusT > 0.1)) {
        beginExit()
      }
    }

    p.draw = () => {
      p.background(236, 228, 222)

      const defaultEyeZ = p.height / 2 / Math.tan(Math.PI / 6)
      const focusing = focusIndex >= 0

      focusT = lerp(focusT, focusing ? 1 : 0, focusing ? 0.1 : 0.055)
      if (!focusing && focusT < 0.008) {
        focusT = 0
        exitCubeIndex = -1
      }

      const t = easeInOutCubic(Math.min(1, Math.max(0, focusT)))

      if (t < 0.04) {
        p.orbitControl(1.2, 1.2, 0.35)
      }

      const activeIndex = focusing ? focusIndex : exitCubeIndex

      if (focusing && cubes[focusIndex] && focusT < 0.12) {
        const cam = focusCameraForCube(cubes[focusIndex], 0, defaultEyeZ)
        savedEye = cam.eye
        savedCenter = cam.center
      }

      if (t > 0.02) {
        const eye = {
          x: lerp(0, savedEye.x, t),
          y: lerp(0, savedEye.y, t),
          z: lerp(defaultEyeZ, savedEye.z, t),
        }
        const center = {
          x: lerp(0, savedCenter.x, t),
          y: lerp(0, savedCenter.y, t),
          z: lerp(0, savedCenter.z, t),
        }
        const up = stableUp(eye, center)
        p.camera(eye.x, eye.y, eye.z, center.x, center.y, center.z, up.x, up.y, up.z)
      }

      let nextHover = -1
      let bestScore = Number.POSITIVE_INFINITY

      for (let i = 0; i < cubes.length; i++) {
        const cube = cubes[i]
        const hasProject = cube.project !== null
        p.push()
        p.translate(cube.x, cube.y, cube.z)

        const screen = p.worldToScreen(0, 0, 0)
        const d = p.dist(p.mouseX, p.mouseY, screen.x, screen.y)
        const score = d - screen.z * 0.001

        // Só cubos com projeto são interativos
        if (hasProject && d < hitRadius && score < bestScore) {
          bestScore = score
          nextHover = i
        }

        const isFocused = i === activeIndex && t > 0.12
        const isHot = i === nextHover && !isFocused && t < 0.45
        const pulse = 1 + 0.02 * Math.sin(p.frameCount * 0.05 + i)

        if (isFocused) {
          p.stroke(GREEN.r, GREEN.g, GREEN.b)
          p.strokeWeight(3.2)
          p.fill(GREEN.r, GREEN.g, GREEN.b)
          p.box(BOX_SIZE * (1.15 + 0.1 * t) * pulse)
        } else if (isHot) {
          p.stroke(GREEN.r, GREEN.g, GREEN.b)
          p.strokeWeight(3)
          p.noFill()
          p.box(BOX_SIZE * 1.08 * pulse)
        } else if (hasProject) {
          p.stroke(GREEN.r, GREEN.g, GREEN.b)
          p.strokeWeight(2.4)
          p.noFill()
          p.box(BOX_SIZE * pulse)
        } else {
          // Cubos vazios — aresta preta
          const g = Math.round(lerp(BLACK.r, 100, t * 0.5))
          p.stroke(g, g - 4, g + 2)
          p.strokeWeight(2)
          p.noFill()
          p.box(BOX_SIZE * pulse)
        }

        p.pop()
      }

      hoveredIndex = nextHover

      const focused = focusing ? cubes[focusIndex] : null
      if (focused?.project && t > 0.4) {
        p.push()
        p.translate(focused.x, focused.y, focused.z)
        const screen = p.worldToScreen(0, 0, 0)
        p.pop()
        callbacks.onFocus({
          project: focused.project,
          screenX: screen.x,
          screenY: screen.y,
        })
        callbacks.onHover(null)
      } else if (!focusing && nextHover >= 0 && cubes[nextHover]?.project) {
        // Preview no hover (sem clique / sem zoom)
        p.push()
        p.translate(cubes[nextHover].x, cubes[nextHover].y, cubes[nextHover].z)
        const screen = p.worldToScreen(0, 0, 0)
        p.pop()
        callbacks.onHover({
          project: cubes[nextHover].project!,
          screenX: screen.x,
          screenY: screen.y,
        })
      } else if (!focusing) {
        callbacks.onHover(null)
      }

      p.canvas.style.cursor =
        hoveredIndex >= 0 ? 'pointer' : t > 0.4 ? 'default' : 'grab'
    }
  }
}

export type OrbitSketchInstance = p5 & {
  __setProjects?: (next: PortfolioProject[]) => void
  __setModalPinned?: (pinned: boolean) => void
  __clearFocus?: () => void
}
