import { validateQuestions } from './validate.js';
import { CLASSIFICATION } from './config.js';
import { createStorage } from './storage.js';
import * as Quiz from './quiz.js';
import * as UI from './ui.js';

const store = createStorage();
let data;
let state;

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

function recordResult() {
  store.recordAttempt({
    score: state.score,
    total: Quiz.totalQuestions(state),
    byLevel: Quiz.summaries(data, state).map(({ id, correct, total }) => ({ id, correct, total })),
  });
}

function onNext() {
  if (!Quiz.isAnswered(state)) return;
  const levelEnded = Quiz.isLevelEnd(state);
  const finishedLevel = state.levelIndex;
  state = Quiz.next(state);
  // A tentativa é registrada já aqui: fechar a página no último resumo não pode perdê-la.
  const isFinal = Quiz.isFinished(state);
  if (isFinal) recordResult();
  else store.saveProgress(state);

  if (!levelEnded) {
    showQuestion();
    return;
  }
  UI.renderLevelSummary({
    summary: Quiz.levelSummary(data, state, finishedLevel),
    isFinal,
    onContinue: () => (isFinal ? showResult() : showQuestion()),
  });
}

function showResult() {
  const total = Quiz.totalQuestions(state);
  const summaries = Quiz.summaries(data, state);
  const wrong = Quiz.wrongAnswers(data, state);
  UI.renderResult({
    score: state.score, total,
    label: Quiz.classify(state.score, CLASSIFICATION),
    summaries,
    best: store.read().best,
    hasWrong: wrong.length > 0,
    onRestart: start,
    onReview: () => {
      UI.renderReview({ items: wrong, onBack: showResult });
    },
  });
}

try {
  data = await load();
  showStart();
} catch (err) {
  console.error(err);
  UI.renderError('Verifique sua conexão e tente novamente.');
}
