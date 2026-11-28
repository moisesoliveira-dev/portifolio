'use client';

import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { ChatEvent, ChatTurn } from '@/lib/types';

interface Turn extends ChatTurn {
  /** Avisos de erro aparecem na tela, mas não voltam no histórico. */
  failed?: boolean;
}

const SUGGESTIONS = ['Quais sistemas você já fez?', 'Quais tecnologias domina?', 'Está disponível para projetos?'];

/** Transforma caminhos de sistemas e URLs em links; o resto fica como texto puro. */
function RichText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const parts = text.replace(/\*\*(.+?)\*\*/g, '$1').split(/(\/sistemas\/[a-z0-9-]+|https?:\/\/[^\s)]+[^\s).,;:!?])/g);

  return parts.map((part, index) => {
    if (index % 2 === 0) return part;
    return part.startsWith('/') ? (
      <Link key={index} href={part} onClick={onNavigate}>
        ver sistema ↗
      </Link>
    ) : (
      <a key={index} href={part} target="_blank" rel="noreferrer">
        {part}
      </a>
    );
  });
}

/** Lê o fluxo SSE da API e entrega um evento por vez. */
async function readEvents(body: ReadableStream<Uint8Array>, onEvent: (event: ChatEvent) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() ?? '';
    for (const block of blocks) {
      if (block.startsWith('data: ')) onEvent(JSON.parse(block.slice(6)));
    }
  }
}

export function ChatWidget({ ownerName }: { ownerName: string }) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [activity, setActivity] = useState('');
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const firstName = ownerName.split(' ')[0];

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns, activity, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function ask(question: string) {
    const content = question.trim();
    if (!content || busy) return;

    const history: Turn[] = [...turns, { role: 'user', content }];
    setTurns(history);
    setInput('');
    setBusy(true);
    setActivity('pensando');

    let answer = '';
    const show = (text: string, failed = false) => setTurns([...history, { role: 'assistant', content: text, failed }]);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history
            .filter((turn) => !turn.failed)
            .slice(-12)
            .map(({ role, content }) => ({ role, content: content.slice(0, 4000) })),
        }),
      });

      if (!response.ok || !response.body) {
        const error = await response.json().catch(() => null);
        show(typeof error?.message === 'string' ? error.message : 'Não consegui falar com o assistente agora.', true);
        return;
      }

      await readEvents(response.body, (event) => {
        if (event.type === 'status') setActivity(event.text);
        if (event.type === 'token') {
          answer += event.text;
          setActivity('');
          show(answer);
        }
        if (event.type === 'error') show(event.text, true);
      });
    } catch {
      if (!controller.signal.aborted) show(answer || 'A conexão caiu. Tente de novo.', !answer);
    } finally {
      setBusy(false);
      setActivity('');
    }
  }

  return (
    <div className="chat">
      <AnimatePresence>
        {open && (
          <motion.section
            className="chat__panel"
            role="dialog"
            aria-label={`Chat sobre ${ownerName}`}
            data-lenis-prevent
            initial={{ clipPath: 'circle(0% at 100% 100%)', rotate: 5, y: 40 }}
            animate={{ clipPath: 'circle(150% at 100% 100%)', rotate: 0, y: 0 }}
            exit={{ clipPath: 'circle(0% at 100% 100%)', rotate: 5, y: 40 }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <header>
              <div>
                <strong>Pergunte sobre {firstName}</strong>
                <small>assistente com IA · pode errar</small>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Fechar chat">
                ✕
              </button>
            </header>

            <div className="chat__log" ref={logRef} aria-live="polite">
              <p className="bubble bubble--assistant">
                Oi! Sei sobre a trajetória de {firstName} e os sistemas do portfólio. O que quer saber?
              </p>

              {turns.map((turn, index) => (
                <motion.p
                  key={index}
                  className={`bubble bubble--${turn.role}`}
                  initial={{ scale: 0.5, opacity: 0, y: 24 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                >
                  {turn.role === 'assistant' ? <RichText text={turn.content} onNavigate={() => setOpen(false)} /> : turn.content}
                </motion.p>
              ))}

              {activity && (
                <p className="chat__activity">
                  {[0, 1, 2].map((dot) => (
                    <motion.i key={dot} animate={{ y: [0, -7, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: dot * 0.12 }} />
                  ))}
                  {activity}
                </p>
              )}

              {turns.length === 0 && (
                <div className="chat__suggestions">
                  {SUGGESTIONS.map((suggestion, index) => (
                    <motion.button
                      key={suggestion}
                      type="button"
                      onClick={() => ask(suggestion)}
                      initial={{ x: 60, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.35 + index * 0.09, type: 'spring' }}
                    >
                      {suggestion}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void ask(input);
              }}
            >
              <textarea
                ref={inputRef}
                value={input}
                rows={1}
                maxLength={800}
                placeholder="Escreva sua pergunta"
                aria-label="Sua pergunta"
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    void ask(input);
                  }
                }}
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Enviar pergunta">
                ↑
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="chat__toggle"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? 'Fechar chat' : `Abrir chat sobre ${ownerName}`}
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 13, delay: 1.2 }}
        whileHover={{ scale: 1.12, rotate: -10 }}
        whileTap={{ scale: 0.85 }}
      >
        <motion.span key={String(open)} initial={{ y: 30, rotate: 40 }} animate={{ y: 0, rotate: 0 }}>
          {open ? '✕' : '?!'}
        </motion.span>
      </motion.button>
    </div>
  );
}
