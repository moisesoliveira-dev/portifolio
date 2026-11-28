import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="lost">
      <p className="lost__code">404</p>
      <h1>Essa página não existe.</h1>
      <Link href="/" className="pill pill--solid">
        Voltar ao início
      </Link>
    </main>
  );
}
