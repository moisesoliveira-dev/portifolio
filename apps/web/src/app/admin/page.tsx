'use client';

import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { MessagesPanel } from '@/components/admin/MessagesPanel';
import { ProfilePanel } from '@/components/admin/ProfilePanel';
import { ProjectsPanel } from '@/components/admin/ProjectsPanel';
import { api, errorMessage } from '@/components/admin/api';
import type { Message } from '@/lib/types';

const TABS = ['Sistemas', 'Perfil', 'Mensagens'] as const;
type Tab = (typeof TABS)[number];

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('Sistemas');
  const [email, setEmail] = useState('');
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [messageError, setMessageError] = useState('');

  const loadMessages = useCallback(async () => {
    try {
      setMessages(await api<Message[]>('/admin/messages'));
    } catch (error) {
      setMessageError(errorMessage(error));
    }
  }, []);

  useEffect(() => {
    api<{ email: string }>('/auth/me')
      .then((me) => {
        setEmail(me.email);
        void loadMessages();
      })
      .catch(() => {});
  }, [loadMessages]);

  if (!email) return <p className="admin-loading">Verificando sessão…</p>;
  const unread = messages?.filter((message) => !message.read).length ?? 0;

  return (
    <div className="admin">
      <aside className="admin__nav">
        <strong>Painel</strong>
        <nav>
          {TABS.map((item) => (
            <button key={item} type="button" aria-current={tab === item ? 'page' : undefined} onClick={() => setTab(item)}>
              {tab === item && <motion.span layoutId="admin-tab" className="admin__marker" />}
              <span>
                {item}
                {item === 'Mensagens' && unread > 0 && <b>{unread}</b>}
              </span>
            </button>
          ))}
        </nav>
        <div className="admin__user">
          <small>{email}</small>
          <a href="/" target="_blank" rel="noreferrer">Ver site ↗</a>
          <button
            type="button"
            onClick={async () => {
              await api('/auth/logout', { method: 'POST' });
              window.location.assign('/admin/login');
            }}
          >
            Sair
          </button>
        </div>
      </aside>

      <main className="admin__main">
        {tab === 'Sistemas' && <ProjectsPanel />}
        {tab === 'Perfil' && <ProfilePanel />}
        {tab === 'Mensagens' && <MessagesPanel messages={messages} reload={loadMessages} error={messageError} setError={setMessageError} />}
      </main>
    </div>
  );
}
