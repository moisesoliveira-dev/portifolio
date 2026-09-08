import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { portfolioConfig } from '../config'
import {
  addCustomProject,
  getCustomProjects,
  githubRepoToProject,
  subscribeCustomProjects,
  type GitHubApiRepo,
} from '../store/projectStore'
import type { NewProjectInput, PortfolioProject } from '../types'

type GithubState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; repos: PortfolioProject[] }

function useCustomProjects() {
  return useSyncExternalStore(subscribeCustomProjects, getCustomProjects, () => [])
}

export function usePortfolioProjects() {
  const [github, setGithub] = useState<GithubState>({ status: 'loading' })
  const custom = useCustomProjects()

  useEffect(() => {
    const username = portfolioConfig.githubUsername
    const controller = new AbortController()

    async function load() {
      try {
        const res = await fetch(
          `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`,
          {
            headers: { Accept: 'application/vnd.github+json' },
            signal: controller.signal,
          },
        )

        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? `Usuário "${username}" não encontrado no GitHub.`
              : `GitHub API: ${res.status}`,
          )
        }

        const data = (await res.json()) as GitHubApiRepo[]
        const repos = data
          .filter((repo) => !repo.fork && !repo.name.startsWith('.'))
          .sort(
            (a, b) =>
              b.stargazers_count - a.stargazers_count ||
              new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
          )
          .slice(0, portfolioConfig.maxRepos)
          .map(githubRepoToProject)

        setGithub({ status: 'ready', repos })
      } catch (err) {
        if (controller.signal.aborted) return
        setGithub({
          status: 'error',
          message: err instanceof Error ? err.message : 'Falha ao carregar repositórios.',
        })
      }
    }

    void load()
    return () => controller.abort()
  }, [])

  const projects = useMemo(() => {
    const fromGithub = github.status === 'ready' ? github.repos : []
    const githubUrls = new Set(fromGithub.map((p) => p.url))
    const extras = custom.filter((p) => !githubUrls.has(p.url))
    return [...fromGithub, ...extras]
  }, [github, custom])

  const addProject = useCallback((input: NewProjectInput) => {
    return addCustomProject(input)
  }, [])

  const status: 'loading' | 'error' | 'ready' =
    github.status === 'loading' && projects.length === 0
      ? 'loading'
      : github.status === 'error' && projects.length === 0
        ? 'error'
        : 'ready'

  return {
    projects,
    status,
    errorMessage: github.status === 'error' ? github.message : undefined,
    addProject,
  }
}
