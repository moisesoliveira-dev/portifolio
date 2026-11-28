'use client';

import { useState } from 'react';
import { errorMessage, uploadImage } from './api';

export function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={wide ? 'field field--wide' : 'field'}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function UploadButton({ label, onUploaded, onError }: { label: string; onUploaded: (url: string) => void; onError: (message: string) => void }) {
  const [busy, setBusy] = useState(false);

  return (
    <label className="btn btn--ghost upload" aria-busy={busy}>
      {busy ? 'Enviando…' : label}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        disabled={busy}
        onChange={async (event) => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          if (!file) return;
          setBusy(true);
          try {
            onUploaded(await uploadImage(file));
          } catch (error) {
            onError(errorMessage(error));
          } finally {
            setBusy(false);
            input.value = '';
          }
        }}
      />
    </label>
  );
}
