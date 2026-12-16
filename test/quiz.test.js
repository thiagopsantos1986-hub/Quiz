import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createQuiz, currentQuestion, answer, next, isAnswered, isFinished, isLevelEnd,
  summaries, classify, wrongAnswers, totalQuestions, isValidState, shuffle,
} from '../js/quiz.js';

const data = {
  levels: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
  questions: [
    { id: 'a1', level: 'a', answer: true },
    { id: 'a2', level: 'a', answer: false },
    { id: 'b1', level: 'b', answer: true },
  ],
};
const noShuffle = () => 0.999999; // mantém a ordem original no Fisher-Yates

test('shuffle preserva os elementos', () => {
  assert.deepEqual(shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4]);
});

test('createQuiz agrupa por nível e respeita a ordem dos níveis', () => {
  const s = createQuiz(data, { rng: noShuffle });
  assert.deepEqual(s.order, [['a1', 'a2'], ['b1']]);
  assert.equal(totalQuestions(s), 3);
});

test('resposta pontua e não pode ser alterada', () => {
  let s = createQuiz(data, { rng: noShuffle });
  s = answer(data, s, true);
  assert.equal(s.score, 1);
  assert.ok(isAnswered(s));
  const again = answer(data, s, false);
  assert.equal(again, s);
});

test('next só avança depois de responder', () => {
  const s = createQuiz(data, { rng: noShuffle });
  assert.equal(next(s), s);
});

test('fluxo completo, resumo por nível e classificação', () => {
  let s = createQuiz(data, { rng: noShuffle });
  s = answer(data, s, true); // a1 certo
  assert.ok(!isLevelEnd(s));
  s = next(s);
  s = answer(data, s, true); // a2 errado
  assert.ok(isLevelEnd(s));
  s = next(s);
  assert.equal(currentQuestion(data, s).id, 'b1');
  s = answer(data, s, true);
  s = next(s);
  assert.ok(isFinished(s));
  assert.equal(s.score, 2);
  assert.deepEqual(summaries(data, s).map((x) => [x.correct, x.total]), [[1, 2], [1, 1]]);
  assert.deepEqual(wrongAnswers(data, s).map((w) => w.question.id), ['a2']);
});

test('classify usa as faixas configuradas', () => {
  assert.equal(classify(0), 'Iniciante');
  assert.equal(classify(8), 'Iniciante');
  assert.equal(classify(9), 'Praticante');
  assert.equal(classify(15), 'Praticante');
  assert.equal(classify(16), 'Especialista');
  assert.equal(classify(21), 'Especialista');
});

test('isValidState rejeita estados incompatíveis', () => {
  const s = createQuiz(data);
  assert.ok(isValidState(data, s));
  assert.ok(!isValidState(data, null));
  assert.ok(!isValidState(data, { ...s, order: [['zzz'], ['b1']] }));
});

test('isValidState rejeita índices fora do intervalo e banco alterado', () => {
  const s = createQuiz(data, { rng: noShuffle });
  assert.ok(!isValidState(data, { ...s, questionIndex: 99 }));
  assert.ok(!isValidState(data, { ...s, levelIndex: -1 }));
  assert.ok(!isValidState(data, { ...s, answers: [null] }));
  assert.ok(!isValidState(data, { ...s, order: [['a1'], ['b1']] })); // pergunta nova no banco
  assert.ok(!isValidState(data, { ...s, order: [['a1', 'b1'], ['a2']] })); // pergunta mudou de nível
  assert.ok(!isValidState(data, { ...s, order: [['a1', 'a1'], ['b1']] }));
});
