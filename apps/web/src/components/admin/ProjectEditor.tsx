'use client';

/* eslint-disable @next/next/no-img-element */
import { motion } from 'motion/react';
import { useState } from 'react';
import type { Project } from '@/lib/types';
import { api, errorMessage } from './api';
import { Field, UploadButton } from './fields';

type Draft = Omit<Project, 'id' | 'position'>;

const emptyDraft = (): Draft => ({
  slug: '',
  title: '',
  summary: '',
  description: '',
  year: new Date().getFullYear(),
  role: '',
  category: 'Sistema web',
  status: 'Em produção',
  stack: [],
  color: '#ff4d12',
  coverUrl: null,
  gallery: [],
  liveUrl: null,
  repoUrl: null,
  featured: false,
  published: false,
});

/** A API rejeita campos extras, então só os editáveis são enviados. */
export function toDraft(project: Project): Draft {
  const keys = Object.keys(emptyDraft()) as (keyof Draft)[];
  return Object.fromEntries(keys.map((key) => [key, project[key]])) as unknown as Draft;
}

const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

export function ProjectEditor({ project, onClose, onSaved }: { project: Project | null; onClose: () => void; onSaved: () => void }) {
  const [draft, setDraft] = useState<Draft>(project ? toDraft(project) : emptyDraft());
  const [stack, setStack] = useState(draft.stack.join(', '));
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDirty(true);
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const close = () => {
    if (!dirty || window.confirm('Descartar as alterações não salvas?')) onClose();
  };

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = { ...draft, stack: stack.split(',').map((item) => item.trim()).filter(Boolean) };
      await api(project ? `/admin/projects/${project.id}` : '/admin/projects', { method: project ? 'PUT' : 'POST', body });
      onSaved();
    } catch (caught) {
      setError(errorMessage(caught));
      setSaving(false);
    }
  }

  return (
    <>
      <motion.div className="drawer__shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
      <motion.form
        className="drawer"
        onSubmit={save}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
      >
        <header>
          <h2>{project ? 'Editar sistema' : 'Novo sistema'}</h2>
          <button type="button" className="btn btn--ghost" onClick={close}>
            Fechar
          </button>
        </header>

        <div className="drawer__body form-grid">
          <Field label="Nome" wide>
            <input
              required
              minLength={2}
              maxLength={100}
              value={draft.title}
              onChange={(event) => {
                set('title', event.target.value);
                if (!slugTouched) set('slug', slugify(event.target.value));
              }}
            />
          </Field>
          <Field label="Endereço (slug)" hint={`/sistemas/${draft.slug || '…'}`} wide>
            <input
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              maxLength={80}
              value={draft.slug}
              onChange={(event) => {
                setSlugTouched(true);
                set('slug', event.target.value);
              }}
            />
          </Field>
          <Field label="Resumo" hint="Uma ou duas frases. Aparece nos cards." wide>
            <textarea required minLength={5} maxLength={280} rows={2} value={draft.summary} onChange={(event) => set('summary', event.target.value)} />
          </Field>
          <Field label="Descrição completa" hint="Separe parágrafos com uma linha em branco. O chat usa este texto nas respostas." wide>
            <textarea maxLength={8000} rows={9} value={draft.description} onChange={(event) => set('description', event.target.value)} />
          </Field>
          <Field label="Categoria">
            <input maxLength={60} value={draft.category} onChange={(event) => set('category', event.target.value)} />
          </Field>
          <Field label="Situação">
            <input maxLength={40} value={draft.status} onChange={(event) => set('status', event.target.value)} />
          </Field>
          <Field label="Ano">
            <input type="number" required min={1990} max={2100} value={draft.year} onChange={(event) => set('year', Number(event.target.value))} />
          </Field>
          <Field label="Seu papel">
            <input maxLength={100} value={draft.role} onChange={(event) => set('role', event.target.value)} />
          </Field>
          <Field label="Tecnologias" hint="Separadas por vírgula" wide>
            <input
              value={stack}
              onChange={(event) => {
                setDirty(true);
                setStack(event.target.value);
              }}
            />
          </Field>
          <Field label="Link do sistema">
            <input type="url" placeholder="https://" value={draft.liveUrl ?? ''} onChange={(event) => set('liveUrl', event.target.value || null)} />
          </Field>
          <Field label="Link do código">
            <input type="url" placeholder="https://" value={draft.repoUrl ?? ''} onChange={(event) => set('repoUrl', event.target.value || null)} />
          </Field>
          <Field label="Cor do projeto" hint="Usada no pôster quando não há capa">
            <input type="color" value={draft.color} onChange={(event) => set('color', event.target.value)} />
          </Field>

          <div className="field field--wide">
            <span>Capa</span>
            <div className="thumbs">
              {draft.coverUrl && (
                <figure>
                  <img src={draft.coverUrl} alt="Capa atual" />
                  <button type="button" onClick={() => set('coverUrl', null)} aria-label="Remover capa">
                    ✕
                  </button>
                </figure>
              )}
              <UploadButton label={draft.coverUrl ? 'Trocar capa' : 'Enviar capa'} onUploaded={(url) => set('coverUrl', url)} onError={setError} />
            </div>
          </div>

          <div className="field field--wide">
            <span>Galeria (até 12 telas)</span>
            <div className="thumbs">
              {draft.gallery.map((src) => (
                <figure key={src}>
                  <img src={src} alt="Tela da galeria" />
                  <button type="button" onClick={() => set('gallery', draft.gallery.filter((item) => item !== src))} aria-label="Remover imagem">
                    ✕
                  </button>
                </figure>
              ))}
              {draft.gallery.length < 12 && (
                <UploadButton
                  label="Adicionar tela"
                  onUploaded={(url) => {
                    setDirty(true);
                    setDraft((current) => ({ ...current, gallery: [...current.gallery, url] }));
                  }}
                  onError={setError}
                />
              )}
            </div>
          </div>

          <label className="check">
            <input type="checkbox" checked={draft.published} onChange={(event) => set('published', event.target.checked)} />
            Publicado (visível no site e no chat)
          </label>
          <label className="check">
            <input type="checkbox" checked={draft.featured} onChange={(event) => set('featured', event.target.checked)} />
            Em destaque (pilha de cards)
          </label>
        </div>

        <footer>
          <p className="error" role="alert">
            {error}
          </p>
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar'}
          </button>
        </footer>
      </motion.form>
    </>
  );
}
