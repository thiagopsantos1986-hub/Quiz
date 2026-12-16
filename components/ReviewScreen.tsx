import type { AnswerRecord } from '@/types/quiz';
import { useAnnounce, useAutoFocus } from './a11y';

interface Props {
  items: (AnswerRecord & { statement: string })[];
  onBack: () => void;
}

export function ReviewScreen({ items, onBack }: Props) {
  const title = useAutoFocus<HTMLHeadingElement>();
  useAnnounce('');
  return (
    <section className="card">
      <h1 ref={title} tabIndex={-1}>
        Revisão dos erros
      </h1>
      <ol className="review">
        {items.map((item) => (
          <li key={item.id}>
            <p className="statement-sm">{item.statement}</p>
            <p>
              Você respondeu {item.given ? 'Verdadeiro' : 'Falso'}; o correto é {item.answer ? 'Verdadeiro' : 'Falso'}.
            </p>
            <p className="muted">{item.explanation}</p>
            <a href={item.reference} target="_blank" rel="noopener noreferrer">
              Saiba mais
            </a>
          </li>
        ))}
      </ol>
      <button type="button" className="btn" onClick={onBack}>
        Voltar ao resultado
      </button>
    </section>
  );
}
