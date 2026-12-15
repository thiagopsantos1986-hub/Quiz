import { validateQuestions } from './validate.js';
import { CLASSIFICATION } from './config.js';
import { createStorage } from './storage.js';
import * as Quiz from './quiz.js';
import * as UI from './ui.js';

const store = createStorage();
let data;
let state;
let screen = 'none'; // 'question' | 'feedback' | outro — controla os atalhos de teclado

async function load() {
  const res = await fetch('data/questions.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const errors = validateQuestions(json);
  if (errors.length) {
    console.error('Banco de perguntas inválido:', errors);
    throw new Error('O banco de perguntas está inválido. Veja o console para detalhes.');
  }
  return json;
}

function showStart() {
  screen = 'start';
  const saved = store.read();
  const resumable = saved.inProgress && Quiz.isValidState(data, saved.inProgress) && !Quiz.isFinished(saved.inProgress);
  UI.renderStart({
    best: saved.best,
    total: data.questions.length,
    hasProgress: Boolean(resumable),
    onStart: () => start(),
    onResume: () => { state = saved.inProgress; showQuestion(); },
  });
}

function start() {
  state = Quiz.createQuiz(data);
  store.saveProgress(state);
  showQuestion();
}

function view() {
  const q = Quiz.currentQuestion(data, state);
  const level = data.levels[state.levelIndex];
  return {
    levelName: level.name,
    levelIndex: state.levelIndex,
    levelCount: data.levels.length,
    done: Quiz.answeredCount(state),
    total: Quiz.totalQuestions(state),
    position: state.questionIndex + 1,
    statement: q.statement,
  };
}

function showQuestion() {
  const answered = Quiz.isAnswered(state);
  screen = answered ? 'feedback' : 'question';
  let feedback = null;
  if (answered) {
    const q = Quiz.currentQuestion(data, state);
    const last = Quiz.lastAnswer(state);
    feedback = {
      correct: last.correct, given: last.given, answer: q.answer,
      explanation: q.explanation, reference: q.reference, isLast: Quiz.isLevelEnd(state),
    };
  }
  UI.renderQuestion(view(), feedback, { onAnswer, onNext });
}

function onAnswer(value) {
  if (Quiz.isAnswered(state)) return;
  state = Quiz.answer(data, state, value);
  store.saveProgress(state);
  showQuestion();
}

function onNext() {
  if (!Quiz.isAnswered(state)) return;
  if (Quiz.isLevelEnd(state)) {
    const finishedLevel = state.levelIndex;
    const isFinal = finishedLevel === data.levels.length - 1;
    state = Quiz.next(state);
    store.saveProgress(state);
    screen = 'summary';
    UI.renderLevelSummary({
      summary: Quiz.levelSummary(data, state, finishedLevel),
      isFinal,
      onContinue: () => (isFinal ? showResult() : showQuestion()),
    });
    return;
  }
  state = Quiz.next(state);
  store.saveProgress(state);
  showQuestion();
}

function showResult() {
  screen = 'result';
  const total = Quiz.totalQuestions(state);
  const summaries = Quiz.summaries(data, state);
  if (store.read().inProgress) {
    store.recordAttempt({
      score: state.score, total,
      byLevel: summaries.map((s) => ({ id: s.id, correct: s.correct, total: s.total })),
    });
  }
  const wrong = Quiz.wrongAnswers(data, state);
  UI.renderResult({
    score: state.score, total,
    label: Quiz.classify(state.score, CLASSIFICATION),
    summaries,
    best: store.read().best,
    hasWrong: wrong.length > 0,
    onRestart: start,
    onReview: () => {
      screen = 'review';
      UI.renderReview({ items: wrong, onBack: showResult });
    },
  });
}

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || screen !== 'question') return;
  const k = e.key.toLowerCase();
  if (k === 'v') onAnswer(true);
  else if (k === 'f') onAnswer(false);
});

try {
  data = await load();
  showStart();
} catch (err) {
  console.error(err);
  UI.renderError(err.message || 'Erro inesperado.');
}
