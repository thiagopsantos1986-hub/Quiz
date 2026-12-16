// Wrapper do localStorage. Nunca lança: se o armazenamento estiver indisponível
// (modo privado, bloqueado) ou corrompido, cai para memória.

import type { SavedQuiz } from '../types/quiz.ts';
import { HISTORY_LIMIT, STORAGE_KEY } from './config.ts';

export interface Attempt {
  score: number;
  total: number;
  byLevel: { id: string; correct: number; total: number }[];
}

export interface StoredData {
  best: number | null;
  lastAttempt: (Attempt & { date: string }) | null;
  history: (Attempt & { date: string })[];
  inProgress: SavedQuiz | null;
}

type Backend = Pick<Storage, 'getItem' | 'setItem'>;

const EMPTY = (): StoredData => ({ best: null, lastAttempt: null, history: [], inProgress: null });

// Só acessar `localStorage` já lança SecurityError se o navegador bloquear os dados do site.
function defaultBackend(): Backend | null {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function createStorage(backend: Backend | null = defaultBackend(), key = STORAGE_KEY) {
  let memory = EMPTY();
  let unsaved = false; // a última gravação falhou: a memória é mais nova que o backend

  function read(): StoredData {
    if (unsaved) return memory;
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

  function write(data: StoredData) {
    memory = data;
    try {
      backend?.setItem(key, JSON.stringify(data));
      unsaved = false;
    } catch {
      unsaved = true; // sem persistência: segue em memória
    }
  }

  return {
    read,
    recordAttempt(attempt: Attempt) {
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
    saveProgress(state: SavedQuiz) {
      write({ ...read(), inProgress: state });
    },
    clearProgress() {
      write({ ...read(), inProgress: null });
    },
  };
}
