// Lógica pura do quiz (sem DOM). O estado é imutável: cada função devolve um novo estado.
//
// state = { order: string[][], levelIndex, questionIndex, answers: [{id, level, given, correct}], score }
// `order` guarda os ids embaralhados por nível, o que permite retomar um quiz interrompido.

import { CLASSIFICATION } from './config.js';

export function shuffle(items, rng = Math.random) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createQuiz(data, { rng = Math.random } = {}) {
  const order = data.levels.map((lv) =>
    shuffle(data.questions.filter((q) => q.level === lv.id).map((q) => q.id), rng),
  );
  return { order, levelIndex: 0, questionIndex: 0, answers: [], score: 0 };
}

export function totalQuestions(state) {
  return state.order.reduce((n, ids) => n + ids.length, 0);
}

export function isFinished(state) {
  return state.levelIndex >= state.order.length;
}

export function currentQuestion(data, state) {
  if (isFinished(state)) return null;
  const id = state.order[state.levelIndex][state.questionIndex];
  return data.questions.find((q) => q.id === id) ?? null;
}

export function isAnswered(state) {
  if (isFinished(state)) return false;
  const id = state.order[state.levelIndex][state.questionIndex];
  return state.answers.some((a) => a.id === id);
}

export function lastAnswer(state) {
  return state.answers[state.answers.length - 1] ?? null;
}

// Registra a resposta da pergunta atual. Respostas não podem ser alteradas.
export function answer(data, state, given) {
  const q = currentQuestion(data, state);
  if (!q || isAnswered(state)) return state;
  const correct = q.answer === given;
  return {
    ...state,
    answers: [...state.answers, { id: q.id, level: q.level, given, correct }],
    score: state.score + (correct ? 1 : 0),
  };
}

// Verdadeiro se a pergunta atual é a última do nível.
export function isLevelEnd(state) {
  return !isFinished(state) && state.questionIndex === state.order[state.levelIndex].length - 1;
}

// Avança para a próxima pergunta (ou nível). Só avança se a atual foi respondida.
export function next(state) {
  if (isFinished(state) || !isAnswered(state)) return state;
  if (isLevelEnd(state)) return { ...state, levelIndex: state.levelIndex + 1, questionIndex: 0 };
  return { ...state, questionIndex: state.questionIndex + 1 };
}

export function levelSummary(data, state, levelIndex) {
  const id = data.levels[levelIndex].id;
  const done = state.answers.filter((a) => a.level === id);
  return { id, name: data.levels[levelIndex].name, correct: done.filter((a) => a.correct).length, total: state.order[levelIndex].length };
}

export function summaries(data, state) {
  return data.levels.map((_, i) => levelSummary(data, state, i));
}

export function answeredCount(state) {
  return state.answers.length;
}

export function classify(score, bands = CLASSIFICATION) {
  let label = bands[0].label;
  for (const b of bands) if (score >= b.min) label = b.label;
  return label;
}

export function wrongAnswers(data, state) {
  return state.answers
    .filter((a) => !a.correct)
    .map((a) => ({ question: data.questions.find((q) => q.id === a.id), given: a.given }));
}

// Verifica se um estado salvo ainda é compatível com o banco de perguntas atual.
export function isValidState(data, state) {
  if (!state || !Array.isArray(state.order) || !Array.isArray(state.answers)) return false;
  if (state.order.length !== data.levels.length) return false;
  // Cada nível salvo precisa ter exatamente as perguntas que o banco tem hoje.
  const sameBank = data.levels.every((lv, i) => {
    const expected = new Set(data.questions.filter((q) => q.level === lv.id).map((q) => q.id));
    const saved = state.order[i];
    return Array.isArray(saved) && saved.length === expected.size
      && new Set(saved).size === saved.length && saved.every((id) => expected.has(id));
  });
  if (!sameBank) return false;
  const { levelIndex, questionIndex, score, answers } = state;
  return Number.isInteger(levelIndex) && levelIndex >= 0 && levelIndex < state.order.length
    && Number.isInteger(questionIndex) && questionIndex >= 0 && questionIndex < state.order[levelIndex].length
    && Number.isInteger(score) && answers.every((a) => a && typeof a.id === 'string');
}
