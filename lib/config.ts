// Configuração ajustável do quiz.

export const STORAGE_KEY = 'quiz-claude-code:v1';
export const HISTORY_LIMIT = 10;

// Faixas de classificação: vale a maior faixa com `min` <= pontuação.
export const CLASSIFICATION = [
  { min: 0, label: 'Iniciante' },
  { min: 9, label: 'Praticante' },
  { min: 16, label: 'Especialista' },
];

export const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// Máximo de sessões novas por IP (em hash) a cada hora.
export const SESSIONS_PER_HOUR = 30;
