import type { AnswerRecord } from '@/types/quiz';
import { useAnnounce, useAutoFocus } from './a11y';

export interface QuestionView {
  levelName: string;
  levelIndex: number;
  levelCount: number;
  done: number;
  total: number;
  position: number;
  statement: string;
}

interface Props {
  view: QuestionView;
  feedback: AnswerRecord | null;
  isLast: boolean;
  sending: boolean;
  error: string;
  onAnswer: (value: boolean) => void;
  onNext: () => void;
}

export function QuestionCard({ view, feedback, isLast, sending, error, onAnswer, onNext }: Props) {
  const answered = feedback !== null;
  const statement = useAutoFocus<HTMLHeadingElement>();
  // Depois de responder, o foco vai para o botão "Próxima" (que só então existe).
  const nextButton = useAutoFocus<HTMLButtonElement>(answered);

  const verdict = feedback ? (feedback.correct ? '✓ Correto!' : '✗ Incorreto.') : '';
  const detail = feedback ? `A afirmação é ${feedback.answer ? 'verdadeira' : 'falsa'}. ${feedback.explanation}` : '';
  useAnnounce(feedback ? `${verdict} ${detail}` : error);

  // Atalhos só com o foco no cartão da pergunta (WCAG 2.1.4).
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (answered || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'v') onAnswer(true);
    else if (k === 'f') onAnswer(false);
  };

  const choice = (value: boolean, label: string, key: string) => {
    const picked = feedback?.given === value;
    const right = feedback?.answer === value;
    return (
      <button
        type="button"
        className={`choice${right ? ' right' : ''}${picked && !right ? ' wrong' : ''}`}
        disabled={answered}
        aria-disabled={sending || undefined}
        aria-keyshortcuts={key}
        onClick={() => onAnswer(value)}
      >
        <span className="choice-label">{label}</span>
        <span className="choice-key" aria-hidden="true">
          ({key})
        </span>
        {right && <span className="mark"> ✓ gabarito</span>}
        {picked && !right && <span className="mark"> ✗ sua resposta</span>}
      </button>
    );
  };

  return (
    <>
      <header className="top">
        <p className="level">
          Nível {view.levelIndex + 1} de {view.levelCount} · {view.levelName}
        </p>
        <div className="progress-row">
          <progress max={view.total} value={view.done} aria-label="Progresso do quiz" />
          <span className="count">
            {view.done}/{view.total}
          </span>
        </div>
      </header>
      <section className="card" tabIndex={-1} onKeyDown={onKeyDown}>
        <p className="eyebrow">Pergunta {view.position}</p>
        <h1 ref={statement} tabIndex={-1} className="statement" id="statement">
          {view.statement}
        </h1>
        <div className="choices" role="group" aria-labelledby="statement">
          {choice(true, 'Verdadeiro', 'V')}
          {choice(false, 'Falso', 'F')}
        </div>
        {sending && <p className="muted">Enviando resposta…</p>}
        {error && <p className="error">{error}</p>}
        {feedback && (
          <div className={`feedback ${feedback.correct ? 'ok' : 'no'}`}>
            <p className="verdict">{verdict}</p>
            <p>{detail}</p>
            <a href={feedback.reference} target="_blank" rel="noopener noreferrer">
              Saiba mais (documentação oficial)
            </a>
          </div>
        )}
        {answered && (
          <button ref={nextButton} type="button" className="btn next" onClick={onNext}>
            {isLast ? 'Concluir nível' : 'Próxima'}
          </button>
        )}
      </section>
    </>
  );
}
