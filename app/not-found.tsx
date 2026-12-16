import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="card">
      <h1>Página não encontrada</h1>
      <Link href="/">Voltar ao quiz</Link>
    </section>
  );
}
