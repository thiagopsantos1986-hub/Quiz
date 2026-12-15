// Wrapper do localStorage. Nunca lança: se o armazenamento estiver indisponível
// (modo privado, bloqueado) ou corrompido, cai para memória.

import { STORAGE_KEY, HISTORY_LIMIT } from './config.js';

const EMPTY = () => ({ best: null, lastAttempt: null, history: [], inProgress: null });

export function createStorage(backend = globalThis.localStorage, key = STORAGE_KEY) {
  let memory = EMPTY();

  function read() {
    try {
      const raw = backend?.getItem(key);
      if (!raw) return memory;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return memory;
      return { ...EMPTY(), ...parsed, history: Array.isArray(parsed.history) ? parsed.history : [] };
    } catch {
      return memory;
    }
  }

  function write(data) {
    memory = data;
    try {
      backend?.setItem(key, JSON.stringify(data));
    } catch {
      /* sem persistência: segue em memória */
    }
  }

  return {
    read,
    // attempt: { score, total, byLevel: [{id, correct, total}] }
    recordAttempt(attempt) {
      const cur = read();
      const entry = { ...attempt, date: new Date().toISOString() };
      write({
        ...cur,
        best: cur.best === null || attempt.score > cur.best ? attempt.score : cur.best,
        lastAttempt: entry,
        history: [...cur.history, entry].slice(-HISTORY_LIMIT),
        inProgress: null,
      });
    },
    saveProgress(state) {
      write({ ...read(), inProgress: state });
    },
    clearProgress() {
      write({ ...read(), inProgress: null });
    },
  };
}
