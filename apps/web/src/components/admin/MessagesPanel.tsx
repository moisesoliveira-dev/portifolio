'use client';

import { AnimatePresence, motion } from 'motion/react';
import type { Message } from '@/lib/types';
import { api, errorMessage } from './api';

interface Props {
  messages: Message[] | null;
  reload: () => Promise<void>;
  error: string;
  setError: (message: string) => void;
}

export function MessagesPanel({ messages, reload, error, setError }: Props) {
  async function run(action: () => Promise<unknown>) {
    setError('');
    try {
      await action();
      await reload();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  return (
    <section>
      <div className="panel__head">
        <div>
          <h1>Mensagens</h1>
          <p>Enviadas pelo formulário de contato.</p>
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {messages === null ? (
        <p>Carregando…</p>
      ) : messages.length === 0 ? (
        <p className="empty">Nenhuma mensagem por enquanto.</p>
      ) : (
        <ul className="items">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.li layout exit={{ opacity: 0, x: 80 }} key={message.id} className={message.read ? 'card message' : 'card message message--new'}>
                <header>
                  <div>
                    <strong>{message.name}</strong> <a href={`mailto:${message.email}`}>{message.email}</a>
                  </div>
                  <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString('pt-BR')}</time>
                </header>
                <p>{message.body}</p>
                <div className="item__actions">
                  <button type="button" className="btn btn--ghost" onClick={() => run(() => api(`/admin/messages/${message.id}`, { method: 'PATCH', body: { read: !message.read } }))}>
                    {message.read ? 'Marcar como não lida' : 'Marcar como lida'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => {
                      if (window.confirm('Excluir esta mensagem?')) void run(() => api(`/admin/messages/${message.id}`, { method: 'DELETE' }));
                    }}
                  >
                    Excluir
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
