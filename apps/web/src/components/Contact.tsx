'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import type { Profile } from '@/lib/types';
import { Magnetic } from './motion/Magnetic';
import { SplitText } from './motion/SplitText';

type Status = { type: 'idle' | 'sending' | 'sent' } | { type: 'error'; message: string };

function ContactForm() {
  const [status, setStatus] = useState<Status>({ type: 'idle' });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus({ type: 'sending' });
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) {
        const message = response.status === 429 ? 'Muitos envios seguidos. Aguarde um minuto.' : 'Confira os campos e tente de novo.';
        return setStatus({ type: 'error', message });
      }
      form.reset();
      setStatus({ type: 'sent' });
    } catch {
      setStatus({ type: 'error', message: 'Sem conexão com o servidor.' });
    }
  }

  return (
    <form className="contact__form" onSubmit={submit}>
      <label>
        <span>Seu nome</span>
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" />
      </label>
      <label>
        <span>Seu e-mail</span>
        <input name="email" type="email" required maxLength={120} autoComplete="email" />
      </label>
      <label className="contact__wide">
        <span>O que você precisa construir?</span>
        <textarea name="body" required minLength={10} maxLength={3000} rows={3} />
      </label>
      <input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
      <div className="contact__wide contact__actions">
        <Magnetic strength={0.5}>
          <button type="submit" className="round-button" disabled={status.type === 'sending'}>
            {status.type === 'sending' ? 'Enviando' : 'Enviar'}
          </button>
        </Magnetic>
        <p role="status">
          {status.type === 'sent' && 'Mensagem recebida. Respondo em breve.'}
          {status.type === 'error' && status.message}
        </p>
      </div>
    </form>
  );
}

export function Contact({ profile }: { profile: Profile }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const curve = useTransform(scrollYProgress, [0, 1], [140, 0]);
  const { scrollYProgress: reveal } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const titleX = useTransform(reveal, [0, 1], ['18%', '0%']);

  return (
    <footer className="contact" id="contato" ref={ref}>
      <motion.div className="contact__curve" style={{ height: curve }} aria-hidden>
        <i />
      </motion.div>

      <div className="contact__inner">
        <p className="eyebrow">({profile.experiences.length ? '03' : '02'}) Contato</p>
        <motion.h2 className="contact__title" style={{ x: titleX }}>
          <SplitText text="Vamos" by="letter" /> <br />
          <SplitText text="conversar?" by="letter" delay={0.2} className="serif" playful />
        </motion.h2>

        <ContactForm />

        <div className="contact__bottom">
          {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
          {profile.links.map((link) => (
            <Magnetic key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer" className="pill pill--light">
                {link.label} ↗
              </a>
            </Magnetic>
          ))}
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
