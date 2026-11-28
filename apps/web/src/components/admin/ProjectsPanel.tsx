'use client';

import { AnimatePresence, Reorder, useDragControls } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Project } from '@/lib/types';
import { api, errorMessage } from './api';
import { ProjectEditor, toDraft } from './ProjectEditor';

interface RowProps {
  project: Project;
  index: number;
  total: number;
  onDragEnd: () => void;
  onMove: (offset: number) => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function Row({ project, index, total, onDragEnd, onMove, onToggle, onEdit, onDelete }: RowProps) {
  const controls = useDragControls();

  return (
    <Reorder.Item value={project} dragListener={false} dragControls={controls} onDragEnd={onDragEnd} className="item">
      <button type="button" className="item__handle" onPointerDown={(event) => controls.start(event)} aria-label="Arrastar para reordenar">
        ⠿
      </button>
      <span className="item__color" style={{ background: project.color }} />
      <div className="item__text">
        <strong>{project.title}</strong>
        <small>
          {project.category} · {project.year}
          {project.featured && ' · destaque'}
        </small>
      </div>
      <div className="item__actions">
        <button type="button" className="btn btn--ghost" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Subir">
          ↑
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Descer">
          ↓
        </button>
        <button type="button" className={project.published ? 'status status--on' : 'status'} onClick={onToggle} title="Alternar publicação">
          {project.published ? 'Publicado' : 'Rascunho'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onEdit}>
          Editar
        </button>
        <button type="button" className="btn btn--danger" onClick={onDelete}>
          Excluir
        </button>
      </div>
    </Reorder.Item>
  );
}

export function ProjectsPanel() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [editing, setEditing] = useState<Project | 'new' | null>(null);
  const [error, setError] = useState('');
  const latest = useRef<Project[]>([]);

  const show = (list: Project[]) => {
    latest.current = list;
    setProjects(list);
  };

  const load = useCallback(async () => {
    try {
      show(await api<Project[]>('/admin/projects'));
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }, []);

  useEffect(() => void load(), [load]);

  async function run(action: () => Promise<unknown>) {
    setError('');
    try {
      await action();
    } catch (caught) {
      setError(errorMessage(caught));
    }
    await load();
  }

  const saveOrder = () => run(() => api('/admin/projects/order', { method: 'PUT', body: { ids: latest.current.map((item) => item.id) } }));

  function move(index: number, offset: number) {
    const list = [...latest.current];
    [list[index], list[index + offset]] = [list[index + offset], list[index]];
    show(list);
    void saveOrder();
  }

  return (
    <section>
      <div className="panel__head">
        <div>
          <h1>Sistemas</h1>
          <p>Arraste para definir a ordem no site.</p>
        </div>
        <button type="button" className="btn" onClick={() => setEditing('new')}>
          + Novo sistema
        </button>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {projects === null ? (
        <p>Carregando…</p>
      ) : projects.length === 0 ? (
        <p className="empty">Nenhum sistema cadastrado ainda.</p>
      ) : (
        <Reorder.Group axis="y" values={projects} onReorder={show} className="items">
          {projects.map((project, index) => (
            <Row
              key={project.id}
              project={project}
              index={index}
              total={projects.length}
              onDragEnd={saveOrder}
              onMove={(offset) => move(index, offset)}
              onEdit={() => setEditing(project)}
              onToggle={() =>
                run(() => api(`/admin/projects/${project.id}`, { method: 'PUT', body: { ...toDraft(project), published: !project.published } }))
              }
              onDelete={() => {
                if (window.confirm(`Excluir "${project.title}"? Não dá para desfazer.`)) {
                  void run(() => api(`/admin/projects/${project.id}`, { method: 'DELETE' }));
                }
              }}
            />
          ))}
        </Reorder.Group>
      )}

      <AnimatePresence>
        {editing && (
          <ProjectEditor
            project={editing === 'new' ? null : editing}
            onClose={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              void load();
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
