import { portfolioConfig } from '../config'
import './HeroChrome.css'

type Props = {
  repoCount: number
  status: 'loading' | 'error' | 'ready'
  errorMessage?: string
}

export function HeroChrome({ repoCount, status, errorMessage }: Props) {
  return (
    <div className="chrome">
      <header className="chrome__top">
        <div className="chrome__brand">
          <p className="chrome__name">{portfolioConfig.name}</p>
          <p className="chrome__meta">
            <span>{portfolioConfig.title}</span>
            {status === 'ready' && repoCount > 0 && (
              <>
                <span className="chrome__sep" aria-hidden="true" />
                <span>
                  {repoCount} projeto{repoCount === 1 ? '' : 's'}
                </span>
              </>
            )}
          </p>
          {status === 'error' && (
            <p className="chrome__error">{errorMessage}</p>
          )}
        </div>

        <a
          className="chrome__link"
          href={`https://github.com/${portfolioConfig.githubUsername}`}
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </header>

      <p className="chrome__hint">{portfolioConfig.tagline}</p>
    </div>
  )
}
