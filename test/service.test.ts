import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startSession, submitAnswer, ServiceError, type Repository, type StoredAnswer } from '../lib/server/service.ts';
import { createToken, verifyToken } from '../lib/server/token.ts';
import { clientIp, hashIp } from '../lib/server/ip.ts';
import { TOKEN_TTL_MS } from '../lib/config.ts';

const SECRET = 'segredo-de-teste';

function fakeRepo({ limitReached = false } = {}) {
  const answers: StoredAnswer[] = [];
  const completed: number[] = [];
  const question = (id: string, answer: boolean) => ({
    id,
    level: 'a',
    statement: 's',
    answer,
    explanation: 'e',
    reference: 'https://x',
  });
  const questions = [question('q1', true), question('q2', false)];
  const repo: Repository = {
    createSession: async () => (limitReached ? null : 'sessao-1'),
    sessionExists: async (id) => id === 'sessao-1',
    getQuestion: async (id) => questions.find((q) => q.id === id) ?? null,
    listActiveQuestionIds: async () => questions.map((q) => q.id),
    listAnswers: async () => [...answers],
    insertAnswer: async (_, a) => {
      if (!answers.some((x) => x.questionId === a.questionId)) answers.push(a);
    },
    completeSession: async (_, score) => void completed.push(score),
  };
  return { repo, answers, completed };
}

const status = (code: number) => (err: unknown) => err instanceof ServiceError && err.status === code;

test('corrige no servidor e devolve o gabarito só depois da resposta', async () => {
  const { repo } = fakeRepo();
  const { token } = await startSession(repo, 'ip', SECRET);
  const r = await submitAnswer(repo, SECRET, { token, questionId: 'q2', given: true });
  assert.deepEqual(r, { given: true, correct: false, answer: false, explanation: 'e', reference: 'https://x' });
});

test('repetir o envio não troca a resposta gravada', async () => {
  const { repo, answers } = fakeRepo();
  const { token } = await startSession(repo, 'ip', SECRET);
  await submitAnswer(repo, SECRET, { token, questionId: 'q1', given: false });
  const again = await submitAnswer(repo, SECRET, { token, questionId: 'q1', given: true });
  assert.equal(again.given, false);
  assert.equal(again.correct, false);
  assert.equal(again.answer, true);
  assert.equal(answers.length, 1);
});

test('grava a pontuação quando a última pergunta é respondida', async () => {
  const { repo, completed } = fakeRepo();
  const { token } = await startSession(repo, 'ip', SECRET);
  await submitAnswer(repo, SECRET, { token, questionId: 'q1', given: true });
  assert.deepEqual(completed, []);
  await submitAnswer(repo, SECRET, { token, questionId: 'q2', given: true });
  assert.deepEqual(completed, [1]);
});

test('recusa corpo, token e pergunta inválidos', async () => {
  const { repo, answers } = fakeRepo();
  const { token } = await startSession(repo, 'ip', SECRET);
  await assert.rejects(submitAnswer(repo, SECRET, null), status(400));
  await assert.rejects(submitAnswer(repo, SECRET, { token, questionId: 'q1', given: 'sim' }), status(400));
  await assert.rejects(submitAnswer(repo, 'outro', { token, questionId: 'q1', given: true }), status(401));
  const orphan = createToken('sessao-apagada', SECRET);
  await assert.rejects(submitAnswer(repo, SECRET, { token: orphan, questionId: 'q1', given: true }), status(401));
  await assert.rejects(submitAnswer(repo, SECRET, { token, questionId: 'zzz', given: true }), status(404));
  assert.equal(answers.length, 0);
});

test('limite por IP vira erro 429', async () => {
  await assert.rejects(startSession(fakeRepo({ limitReached: true }).repo, 'ip', SECRET), status(429));
});

test('token adulterado ou vencido é recusado', () => {
  const token = createToken('abc', SECRET, 1000);
  assert.equal(verifyToken(token, SECRET, 2000), 'abc');
  assert.equal(verifyToken(token, SECRET, 1000 + TOKEN_TTL_MS), null);
  const [, signature] = token.split('.');
  const forged = Buffer.from(JSON.stringify({ sid: 'outro', exp: 9e15 })).toString('base64url');
  assert.equal(verifyToken(`${forged}.${signature}`, SECRET, 2000), null);
  assert.equal(verifyToken('lixo', SECRET), null);
  assert.equal(verifyToken(`${token}.x`, SECRET, 2000), null);
});

test('hash de IP depende do sal e não contém o IP', () => {
  const ip = clientIp(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }));
  assert.equal(ip, '203.0.113.7');
  assert.notEqual(hashIp(ip, 'a'), hashIp(ip, 'b'));
  assert.ok(!hashIp(ip, 'a').includes(ip));
  assert.equal(clientIp(new Headers()), 'unknown');
});
