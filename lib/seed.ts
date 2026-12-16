// Gera o SQL de seed a partir do banco de perguntas (data/questions.json).

import type { Bank, Question } from '../types/quiz.ts';
import { validateQuestions } from './validate.ts';

const text = (value: string) => `'${value.replaceAll("'", "''")}'`;

export function buildSeed(data: Bank<Question>): string {
  const errors = validateQuestions(data);
  if (errors.length) throw new Error(`Banco de perguntas inválido:\n${errors.join('\n')}`);

  const levels = data.levels.map((l, i) => `  (${text(l.id)}, ${text(l.name)}, ${text(l.description ?? '')}, ${i})`);
  const questions = data.questions.map(
    (q) =>
      `  (${text(q.id)}, ${text(q.level)}, ${text(q.statement)}, ${q.answer}, ${text(q.explanation)}, ${text(q.reference)})`,
  );
  const ids = data.questions.map((q) => text(q.id)).join(', ');

  return `-- Gerado por "npm run seed:generate" a partir de data/questions.json. Não edite à mão.

insert into public.levels (id, name, description, position) values
${levels.join(',\n')}
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  position = excluded.position;

insert into public.questions (id, level_id, statement, answer, explanation, reference) values
${questions.join(',\n')}
on conflict (id) do update set
  level_id = excluded.level_id,
  statement = excluded.statement,
  answer = excluded.answer,
  explanation = excluded.explanation,
  reference = excluded.reference,
  active = true;

-- Perguntas que saíram do JSON são desativadas, sem apagar respostas já gravadas.
update public.questions set active = false where id not in (${ids});
`;
}
