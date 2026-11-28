'use client';

export default function SiteError({ reset }: { reset: () => void }) {
  return (
    <main className="lost">
      <h1>Algo saiu do ar por aqui.</h1>
      <button type="button" className="pill pill--solid" onClick={reset}>
        Tentar de novo
      </button>
    </main>
  );
}
