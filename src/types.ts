export type PortfolioProject = {
  id: string
  name: string
  description: string
  url: string
  language: string | null
  stars: number
  updatedAt: string
  source: 'github' | 'custom'
}

export type ProjectCube = {
  project: PortfolioProject | null
  x: number
  y: number
  z: number
}

/** Modal/câmera ativos após clique no cubo */
export type FocusInfo = {
  project: PortfolioProject
  screenX: number
  screenY: number
} | null

export type NewProjectInput = {
  name: string
  description: string
  url: string
  language: string
}
