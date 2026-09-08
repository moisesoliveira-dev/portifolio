import { portfolioConfig } from '../config'
import type { NewProjectInput, PortfolioProject } from '../types'

type GitHubApiRepo = {
  id: number
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  updated_at: string
  fork: boolean
}

function loadCustom(): PortfolioProject[] {
  try {
    const raw = localStorage.getItem(portfolioConfig.storageKey)
    if (!raw) return []
    const parsed = JSON.parse(raw) as PortfolioProject[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveCustom(projects: PortfolioProject[]) {
  localStorage.setItem(portfolioConfig.storageKey, JSON.stringify(projects))
}

/** Store em memória com persistência local (localStorage). */
let memoryCustom = loadCustom()
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

export function subscribeCustomProjects(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getCustomProjects(): PortfolioProject[] {
  return memoryCustom
}

/** Limpa projetos custom (útil para remover dados antigos/mock). */
export function clearCustomProjects() {
  memoryCustom = []
  localStorage.removeItem(portfolioConfig.storageKey)
  emit()
}

export function addCustomProject(input: NewProjectInput): PortfolioProject {
  const project: PortfolioProject = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(),
    description: input.description.trim(),
    url: input.url.trim(),
    language: input.language.trim() || null,
    stars: 0,
    updatedAt: new Date().toISOString(),
    source: 'custom',
  }

  memoryCustom = [...memoryCustom, project]
  saveCustom(memoryCustom)
  emit()
  return project
}

export function githubRepoToProject(repo: GitHubApiRepo): PortfolioProject {
  return {
    id: `github-${repo.id}`,
    name: repo.name,
    description: repo.description || '',
    url: repo.html_url,
    language: repo.language,
    stars: repo.stargazers_count,
    updatedAt: repo.updated_at,
    source: 'github',
  }
}

export type { GitHubApiRepo }
