'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import type { AdminProfile, Experience, Link } from '@/lib/types';
import { api, errorMessage } from './api';
import { Field, UploadButton } from './fields';

const TEXT_FIELDS = [
  'name', 'role', 'headline', 'shortBio', 'about', 'location', 'availability', 'email', 'chatNotes',
] as const;

/** A API rejeita campos extras (id, updatedAt), então o corpo é montado explicitamente. */
function toBody(profile: AdminProfile, skills: string) {
  return {
    ...Object.fromEntries(TEXT_FIELDS.map((key) => [key, profile[key]])),
    photoUrl: profile.photoUrl,
    links: profile.links,
    experiences: profile.experiences,
    skills: skills.split(',').map((item) => item.trim()).filter(Boolean),
  };
}

export function ProfilePanel() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [skills, setSkills] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', error: false });

  useEffect(() => {
    api<AdminProfile>('/admin/profile')
      .then((data) => {
        setProfile(data);
        setSkills(data.skills.join(', '));
      })
      .catch((error) => setFeedback({ text: errorMessage(error), error: true }));
  }, []);

  if (!profile) return <p>{feedback.text || 'Carregando…'}</p>;

  const set = <K extends keyof AdminProfile>(key: K, value: AdminProfile[K]) => {
    setFeedback({ text: '', error: false });
    setProfile((current) => (current ? { ...current, [key]: value } : current));
  };

  const setLink = (index: number, patch: Partial<Link>) =>
    set('links', profile.links.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const setExperience = (index: number, patch: Partial<Experience>) =>
    set('experiences', profile.experiences.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await api('/admin/profile', { method: 'PUT', body: toBody(profile!, skills) });
      setFeedback({ text: 'Perfil salvo.', error: false });
    } catch (error) {
      setFeedback({ text: errorMessage(error), error: true });
    } finally {
      setSaving(false);
    }
  }

  const text = (key: (typeof TEXT_FIELDS)[number], max: number) => ({
    value: profile[key],
    maxLength: max,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, event.target.value),
  });

  return (
    <form onSubmit={save}>
      <div className="panel__head">
        <div>
          <h1>Perfil</h1>
          <p>O que aparece no site e o que o chat sabe sobre você.</p>
        </div>
      </div>

      <div className="card form-grid">
        <Field label="Nome"><input required {...text('name', 80)} /></Field>
        <Field label="Cargo"><input {...text('role', 100)} /></Field>
        <Field label="Frase de destaque" wide><input {...text('headline', 200)} /></Field>
        <Field label="Bio curta" wide><textarea rows={2} {...text('shortBio', 400)} /></Field>
        <Field label="Sobre" hint="Texto grande que se revela com a rolagem. Fica melhor com até 70 palavras." wide>
          <textarea rows={6} {...text('about', 4000)} />
        </Field>
        <Field label="Localização"><input {...text('location', 80)} /></Field>
        <Field label="Disponibilidade" hint="Deixe vazio para esconder o selo"><input {...text('availability', 80)} /></Field>
        <Field label="E-mail público" hint="Visível no site. Deixe vazio para esconder."><input type="email" {...text('email', 120)} /></Field>
        <Field label="Habilidades" hint="Separadas por vírgula">
          <input value={skills} onChange={(event) => setSkills(event.target.value)} />
        </Field>

        <div className="field field--wide">
          <span>Foto</span>
          <div className="thumbs">
            {profile.photoUrl && (
              <figure>
                <img src={profile.photoUrl} alt="Foto atual" />
                <button type="button" onClick={() => set('photoUrl', null)} aria-label="Remover foto">✕</button>
              </figure>
            )}
            <UploadButton label="Enviar foto" onUploaded={(url) => set('photoUrl', url)} onError={(message) => setFeedback({ text: message, error: true })} />
          </div>
        </div>
      </div>

      <h2>Links</h2>
      <div className="card">
        {profile.links.map((link, index) => (
          <div className="repeat repeat--link" key={index}>
            <input required maxLength={40} placeholder="Rótulo" aria-label="Rótulo do link" value={link.label} onChange={(event) => setLink(index, { label: event.target.value })} />
            <input required placeholder="https://" aria-label="Endereço do link" value={link.url} onChange={(event) => setLink(index, { url: event.target.value })} />
            <button type="button" className="btn btn--danger" onClick={() => set('links', profile.links.filter((_, i) => i !== index))}>Remover</button>
          </div>
        ))}
        <button type="button" className="btn btn--ghost" onClick={() => set('links', [...profile.links, { label: '', url: '' }])}>+ Link</button>
      </div>

      <h2>Experiências</h2>
      <div className="card">
        {profile.experiences.map((item, index) => (
          <div className="repeat form-grid" key={index}>
            <Field label="Período"><input maxLength={60} value={item.period} onChange={(event) => setExperience(index, { period: event.target.value })} /></Field>
            <Field label="Cargo"><input maxLength={100} value={item.title} onChange={(event) => setExperience(index, { title: event.target.value })} /></Field>
            <Field label="Empresa" wide><input maxLength={100} value={item.company} onChange={(event) => setExperience(index, { company: event.target.value })} /></Field>
            <Field label="O que fez" wide><textarea rows={3} maxLength={1000} value={item.description} onChange={(event) => setExperience(index, { description: event.target.value })} /></Field>
            <button type="button" className="btn btn--danger" onClick={() => set('experiences', profile.experiences.filter((_, i) => i !== index))}>
              Remover experiência
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => set('experiences', [...profile.experiences, { period: '', title: '', company: '', description: '' }])}
        >
          + Experiência
        </button>
      </div>

      <h2>Assistente do chat</h2>
      <div className="card">
        <Field
          label="Informações extras"
          hint="Atenção: o chat pode repetir isto a qualquer visitante. Não coloque senhas, valores sigilosos ou dados pessoais que você não quer divulgar."
          wide
        >
          <textarea rows={7} placeholder="Ex.: formato de trabalho, idiomas, interesses, perguntas frequentes…" {...text('chatNotes', 8000)} />
        </Field>
      </div>

      <div className="savebar">
        <p className={feedback.error ? 'error' : 'success'} role="status">{feedback.text}</p>
        <button type="submit" className="btn" disabled={saving}>{saving ? 'Salvando…' : 'Salvar perfil'}</button>
      </div>
    </form>
  );
}
