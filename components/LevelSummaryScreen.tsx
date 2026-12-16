import type { LevelSummary } from '@/types/quiz';
import { useAnnounce, useAutoFocus } from './a11y';

interface Props {
  summary: LevelSummary;
  isFinal: boolean;
  onContinue: () => void;
}

export function LevelSummaryScreen({ summary, isFinal, onContinue }: Props) {
  const title = useAutoFocus<HTMLHeadingElement>();
  useAnnounce('');
  return (
    <section className="card">
      <p className="eyebrow">Nível concluído</p>
      <h1 ref={title} tabIndex={-1}>
        {summary.name}
      </h1>
      <p className="big">
        {summary.correct} de {summary.total} acertos
      </p>
      <button type="button" className="btn" onClick={onContinue}>
        {isFinal ? 'Ver resultado' : 'Próximo nível'}
      </button>
    </section>
  );
}
