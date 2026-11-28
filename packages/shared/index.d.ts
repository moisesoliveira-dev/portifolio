/**
 * Contrato entre a API e o site. Só tipos: importe sempre com `import type`,
 * assim nada deste pacote existe em tempo de execução.
 */

/** Campos que o painel envia ao criar ou editar um sistema. */
export interface ProjectInput {
  slug: string;
  title: string;
  summary: string;
  description: string;
  year: number;
  role: string;
  category: string;
  status: string;
  stack: string[];
  color: string;
  coverUrl?: string | null;
  gallery: string[];
  liveUrl?: string | null;
  repoUrl?: string | null;
  featured: boolean;
  published: boolean;
}

export interface Project extends Required<ProjectInput> {
  id: string;
  position: number;
}

export interface Experience {
  period: string;
  title: string;
  company: string;
  description: string;
}

export interface Link {
  label: string;
  url: string;
}

export interface ProfileInput {
  name: string;
  role: string;
  headline: string;
  shortBio: string;
  about: string;
  location: string;
  availability: string;
  email: string;
  photoUrl?: string | null;
  skills: string[];
  links: Link[];
  experiences: Experience[];
  /** Contexto extra para o assistente; não aparece na API pública. */
  chatNotes: string;
}

export interface AdminProfile extends Required<ProfileInput> {}

export type Profile = Omit<AdminProfile, 'chatNotes'>;

export interface ContactInput {
  name: string;
  email: string;
  body: string;
  /** Campo-isca contra bots. */
  website?: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

/** Eventos enviados pelo chat via SSE. */
export type ChatEvent =
  | { type: 'status'; text: string }
  | { type: 'token'; text: string }
  | { type: 'error'; text: string }
  | { type: 'done' };
