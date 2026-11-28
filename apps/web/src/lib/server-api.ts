import 'server-only';
import { cache } from 'react';
import type { Profile, Project } from './types';

const base = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

async function get<T>(path: string): Promise<T | null> {
  const response = await fetch(`${base}/api${path}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`API respondeu ${response.status} em ${path}`);
  return response.json() as Promise<T>;
}

export const getProfile = cache(async () => {
  const profile = await get<Profile>('/profile');
  if (!profile) throw new Error('Perfil não encontrado na API.');
  return profile;
});

export const getProjects = cache(async () => (await get<Project[]>('/projects')) ?? []);

export const getProject = cache((slug: string) => get<Project>(`/projects/${encodeURIComponent(slug)}`));
