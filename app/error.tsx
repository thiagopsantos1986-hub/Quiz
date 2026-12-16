'use client';

export default function ErrorPage() {
  return (
    <section className="card">
      <h1>Não foi possível carregar o quiz</h1>
      <p className="muted">Verifique sua conexão e tente novamente.</p>
      <button type="button" className="btn" onClick={() => location.reload()}>
        Tentar novamente
      </button>
    </section>
  );
}
