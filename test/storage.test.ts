import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStorage } from '../lib/storage.ts';

function fakeBackend() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), raw: m };
}

const attempt = (score: number) => ({ score, total: 21, byLevel: [] });

const progress = (levelIndex: number) => ({
  order: [],
  levelIndex,
  questionIndex: 0,
  answers: [],
  score: 0,
  token: 't',
});

test('guarda a melhor pontuação e a última tentativa', () => {
  const st = createStorage(fakeBackend());
  st.recordAttempt(attempt(10));
  st.recordAttempt(attempt(5));
  const d = st.read();
  assert.equal(d.best, 10);
  assert.equal(d.lastAttempt?.score, 5);
  assert.equal(d.history.length, 2);
});

test('histórico é limitado', () => {
  const st = createStorage(fakeBackend());
  for (let i = 0; i < 30; i++) st.recordAttempt(attempt(i % 21));
  assert.ok(st.read().history.length <= 10);
});

test('progresso salvo e limpo; fim da tentativa limpa o progresso', () => {
  const st = createStorage(fakeBackend());
  st.saveProgress(progress(1));
  assert.equal(st.read().inProgress?.levelIndex, 1);
  st.recordAttempt(attempt(3));
  assert.equal(st.read().inProgress, null);
  st.saveProgress(progress(2));
  st.clearProgress();
  assert.equal(st.read().inProgress, null);
});

test('persiste entre instâncias', () => {
  const b = fakeBackend();
  createStorage(b).recordAttempt(attempt(7));
  assert.equal(createStorage(b).read().best, 7);
});

test('storage indisponível não quebra (usa memória)', () => {
  const broken = {
    getItem() {
      throw new Error('bloqueado');
    },
    setItem() {
      throw new Error('bloqueado');
    },
  };
  const st = createStorage(broken);
  st.recordAttempt(attempt(4));
  assert.equal(st.read().best, 4);
});

test('JSON corrompido não quebra', () => {
  const b = fakeBackend();
  b.setItem('quiz-claude-code:v1', '{nao-e-json');
  assert.equal(createStorage(b).read().best, null);
});

test('sem backend (undefined) funciona em memória', () => {
  const st = createStorage(null);
  st.recordAttempt(attempt(2));
  assert.equal(st.read().best, 2);
});

test('localStorage que lança ao ser acessado não quebra', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('SecurityError');
    },
  });
  try {
    const st = createStorage();
    st.recordAttempt(attempt(6));
    assert.equal(st.read().best, 6);
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete (globalThis as { localStorage?: Storage }).localStorage;
  }
});

test('falha ao gravar não volta para o valor antigo', () => {
  const full = {
    getItem: () => JSON.stringify({ best: 3 }),
    setItem() {
      throw new Error('cota cheia');
    },
  };
  const st = createStorage(full);
  st.recordAttempt(attempt(20));
  assert.equal(st.read().best, 20);
});
