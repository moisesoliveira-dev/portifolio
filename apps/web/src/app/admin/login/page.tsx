'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import { api, errorMessage } from '@/components/admin/api';
import { Field } from '@/components/admin/fields';

export default function LoginPage() {
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(event.currentTarget)) });
      window.location.assign('/admin');
    } catch (caught) {
      setError(errorMessage(caught));
      setAttempt((value) => value + 1);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <motion.form
        key={attempt}
        className="card login__box"
        onSubmit={submit}
        initial={attempt ? { x: 0 } : { opacity: 0, y: 40 }}
        animate={attempt ? { x: [0, -16, 14, -9, 6, 0] } : { opacity: 1, y: 0 }}
      >
        <h1>Entrar no painel</h1>
        <Field label="E-mail"><input name="email" type="email" required autoComplete="username" /></Field>
        <Field label="Senha"><input name="password" type="password" required autoComplete="current-password" /></Field>
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <p className="error" role="alert">{error}</p>
      </motion.form>
    </main>
  );
}
