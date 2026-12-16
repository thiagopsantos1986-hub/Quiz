// Lógica pura do quiz (sem DOM, sem rede). O estado é imutável: cada função devolve um novo estado.
// `order` guarda os ids embaralhados por nível, o que permite retomar um quiz interrompido.
// A correção é feita no servidor; `answer` só registra o resultado recebido.

import type {
  AnswerRecord,
  AnswerResponse,
  Bank,
  LevelSummary,
  PublicQuestion,
  QuizState,
  SavedQuiz,
} from '../types/quiz.ts';
import { CLASSIFICATION } from './config.ts';

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createQuiz(data: Bank, { rng = Math.random }: { rng?: () => number } = {}): QuizState {
  const order = data.levels.map((lv) =>
    shuffle(
      data.questions.filter((q) => q.level === lv.id).map((q) => q.id),
      rng,
    ),
  );
  return { order, levelIndex: 0, questionIndex: 0, answers: [], score: 0 };
}

export function totalQuestions(state: QuizState): number {
  return state.order.reduce((n, ids) => n + ids.length, 0);
}

export function isFinished(state: QuizState): boolean {
  return state.levelIndex >= state.order.length;
}

export function currentQuestion(data: Bank, state: QuizState): PublicQuestion | null {
  if (isFinished(state)) return null;
  const id = state.order[state.levelIndex][state.questionIndex];
  return data.questions.find((q) => q.id === id) ?? null;
}

/** Registro da pergunta atual, ou null se ainda não foi respondida. */
export function currentAnswer(state: QuizState): AnswerRecord | null {
  if (isFinished(state)) return null;
  const id = state.order[state.levelIndex][state.questionIndex];
  return state.answers.find((a) => a.id === id) ?? null;
}

export function isAnswered(state: QuizState): boolean {
  return currentAnswer(state) !== null;
}

// Registra o resultado da pergunta atual. Respostas não podem ser alteradas.
export function answer<S extends QuizState>(data: Bank, state: S, result: AnswerResponse): S {
  const q = currentQuestion(data, state);
  if (!q || isAnswered(state)) return state;
  const { given, correct, answer: expected, explanation, reference } = result;
  return {
    ...state,
    answers: [...state.answers, { id: q.id, level: q.level, given, correct, answer: expected, explanation, reference }],
    score: state.score + (correct ? 1 : 0),
  };
}

// Verdadeiro se a pergunta atual é a última do nível.
export function isLevelEnd(state: QuizState): boolean {
  return !isFinished(state) && state.questionIndex === state.order[state.levelIndex].length - 1;
}

// Avança para a próxima pergunta (ou nível). Só avança se a atual foi respondida.
export function next<S extends QuizState>(state: S): S {
  if (isFinished(state) || !isAnswered(state)) return state;
  if (isLevelEnd(state)) return { ...state, levelIndex: state.levelIndex + 1, questionIndex: 0 };
  return { ...state, questionIndex: state.questionIndex + 1 };
}

export function levelSummary(data: Bank, state: QuizState, levelIndex: number): LevelSummary {
  const { id, name } = data.levels[levelIndex];
  const done = state.answers.filter((a) => a.level === id);
  return { id, name, correct: done.filter((a) => a.correct).length, total: state.order[levelIndex].length };
}

export function summaries(data: Bank, state: QuizState): LevelSummary[] {
  return data.levels.map((_, i) => levelSummary(data, state, i));
}

export function classify(score: number, bands = CLASSIFICATION): string {
  let label = bands[0].label;
  for (const b of bands) if (score >= b.min) label = b.label;
  return label;
}

export function wrongAnswers(data: Bank, state: QuizState) {
  return state.answers
    .filter((a) => !a.correct)
    .map((a) => ({ ...a, statement: data.questions.find((q) => q.id === a.id)?.statement ?? '' }));
}

function isRecord(a: Partial<AnswerRecord> | null): boolean {
  return Boolean(
    a &&
    typeof a.id === 'string' &&
    typeof a.given === 'boolean' &&
    typeof a.correct === 'boolean' &&
    typeof a.answer === 'boolean' &&
    typeof a.explanation === 'string' &&
    typeof a.reference === 'string' &&
    a.reference.startsWith('https://'),
  );
}

// Verifica se um estado salvo ainda é compatível com o banco de perguntas atual.
export function isValidState(data: Bank, value: unknown): value is QuizState {
  const state = value as Partial<QuizState> | null | undefined;
  if (!state || !Array.isArray(state.order) || !Array.isArray(state.answers)) return false;
  const { order, levelIndex, questionIndex, score, answers } = state;
  if (order.length !== data.levels.length) return false;
  // Cada nível salvo precisa ter exatamente as perguntas que o banco tem hoje.
  const sameBank = data.levels.every((lv, i) => {
    const expected = new Set(data.questions.filter((q) => q.level === lv.id).map((q) => q.id));
    const saved = order[i];
    return (
      Array.isArray(saved) &&
      saved.length === expected.size &&
      new Set(saved).size === saved.length &&
      saved.every((id) => expected.has(id))
    );
  });
  if (!sameBank) return false;
  return (
    Number.isInteger(levelIndex) &&
    levelIndex! >= 0 &&
    levelIndex! < order.length &&
    Number.isInteger(questionIndex) &&
    questionIndex! >= 0 &&
    questionIndex! < order[levelIndex!].length &&
    Number.isInteger(score) &&
    answers.every(isRecord)
  );
}

// Só dá para retomar um quiz que também tenha o token da sessão no servidor.
export function isResumable(data: Bank, value: unknown): value is SavedQuiz {
  return isValidState(data, value) && typeof (value as Partial<SavedQuiz>).token === 'string';
}
