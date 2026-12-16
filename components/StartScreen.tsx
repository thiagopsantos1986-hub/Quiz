import { useAnnounce, useAutoFocus } from './a11y';

interface Props {
  best: number | null;
  total: number;
  hasProgress: boolean;
  busy: boolean;
  error: string;
  onStart: () => void;
  onResume: () => void;
}

export function StartScreen({ best, total, hasProgress, busy, error, onStart, onResume }: Props) {
  const title = useAutoFocus<HTMLHeadingElement>();
  useAnnounce(error);
  return (
    <section className="card">
      <p className="eyebrow">Verdadeiro ou Falso</p>
      <h1 ref={title} tabIndex={-1}>
        Quiz Claude Code
      </h1>
      <p>
        {total} afirmações em 3 níveis, do básico ao avançado. Responda, veja a explicação e aprenda com a documentação
        oficial.
      </p>
      {best !== null && (
        <p className="best">
          Melhor pontuação: {best}/{total}
        </p>
      )}
      {error && <p className="error">{error}</p>}
      <div className="actions">
        {hasProgress && (
          <button type="button" className="btn" onClick={onResume}>
            Continuar de onde parei
          </button>
        )}
        <button
          type="button"
          className={hasProgress ? 'btn btn-secondary' : 'btn'}
          aria-disabled={busy}
          onClick={onStart}
        >
          {busy ? 'Preparando…' : hasProgress ? 'Recomeçar' : 'Começar'}
        </button>
      </div>
      <p className="hint">Dica: use as teclas V e F para responder.</p>
      <p className="hint">
        Suas respostas são registradas de forma anônima, com um código derivado do endereço IP para evitar abuso.
      </p>
    </section>
  );
}
