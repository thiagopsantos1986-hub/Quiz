import type { LevelSummary } from '@/types/quiz';
import { useAnnounce, useAutoFocus } from './a11y';

interface Props {
  score: number;
  total: number;
  label: string;
  summaries: LevelSummary[];
  best: number | null;
  hasWrong: boolean;
  busy: boolean;
  error: string;
  onRestart: () => void;
  onReview: () => void;
}

export function ResultScreen(props: Props) {
  const { score, total, label, summaries, best, hasWrong, busy, error, onRestart, onReview } = props;
  const title = useAutoFocus<HTMLHeadingElement>();
  useAnnounce(error);
  return (
    <section className="card">
      <p className="eyebrow">Resultado final</p>
      <h1 ref={title} tabIndex={-1}>
        {score} de {total}
      </h1>
      <p className="big">Classificação: {label}</p>
      <ul className="levels">
        {summaries.map((s) => (
          <li key={s.id}>
            {s.name}: {s.correct}/{s.total}
          </li>
        ))}
      </ul>
      {best !== null && (
        <p className="best">
          Melhor pontuação: {best}/{total}
        </p>
      )}
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button type="button" className="btn" aria-disabled={busy} onClick={onRestart}>
          {busy ? 'Preparando…' : 'Refazer'}
        </button>
        {hasWrong && (
          <button type="button" className="btn btn-secondary" onClick={onReview}>
            Revisar erros
          </button>
        )}
      </div>
    </section>
  );
}
