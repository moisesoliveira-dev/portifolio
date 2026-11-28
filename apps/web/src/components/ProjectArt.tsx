import type { Project } from '@/lib/types';

/** Capa do sistema. Sem imagem enviada, vira um pôster tipográfico na cor do projeto. */
export function ProjectArt({ project, src }: { project: Project; src?: string | null }) {
  const image = src ?? project.coverUrl;

  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="art art--image" src={image} alt={`Tela do sistema ${project.title}`} loading="lazy" />;
  }

  const initials = project.title
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('');

  return (
    <div className="art art--poster" style={{ '--tone': project.color } as React.CSSProperties} aria-hidden>
      <span className="art__initials">{initials}</span>
      <span className="art__meta">
        {project.category} / {project.year}
      </span>
      <span className="art__rings" />
    </div>
  );
}
