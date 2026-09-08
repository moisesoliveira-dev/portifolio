export const portfolioConfig = {
  githubUsername: import.meta.env.VITE_GITHUB_USERNAME || 'moisesoliveira-dev',
  name: 'Moisés Oliveira',
  title: 'Developer',
  tagline: 'arraste · hover no verde · clique para zoom',
  maxRepos: 48,
  /**
   * Atalho secreto para abrir o formulário de novo projeto.
   * Não aparece na UI — só quem sabe.
   * Padrão: Ctrl + Alt + Shift + O
   */
  adminHotkey: {
    ctrl: true,
    alt: true,
    shift: true,
    code: 'KeyO',
  },
  storageKey: 'portfolio-orbit-projects-v2',
} as const
