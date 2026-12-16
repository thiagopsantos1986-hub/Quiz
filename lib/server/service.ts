// Regras do servidor. O acesso ao banco entra por parâmetro, para testar sem Supabase.

import type { AnswerResponse, Question } from '../../types/quiz.ts';
import { SESSIONS_PER_HOUR } from '../config.ts';
import { createToken, verifyToken } from './token.ts';

export interface StoredAnswer {
  questionId: string;
  given: boolean;
  correct: boolean;
}

export interface Repository {
  /** Devolve null se o IP estourou o limite. */
  createSession(ipHash: string, limit: number): Promise<string | null>;
  sessionExists(sessionId: string): Promise<boolean>;
  getQuestion(questionId: string): Promise<Question | null>;
  listActiveQuestionIds(): Promise<string[]>;
  listAnswers(sessionId: string): Promise<StoredAnswer[]>;
  /** Não faz nada se a pergunta já foi respondida nesta sessão. */
  insertAnswer(sessionId: string, answer: StoredAnswer): Promise<void>;
  completeSession(sessionId: string, score: number): Promise<void>;
}

export class ServiceError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function startSession(repo: Repository, ipHash: string, secret: string): Promise<{ token: string }> {
  const sessionId = await repo.createSession(ipHash, SESSIONS_PER_HOUR);
  if (!sessionId) throw new ServiceError(429, 'Muitas tentativas seguidas. Aguarde um pouco e tente de novo.');
  return { token: createToken(sessionId, secret) };
}

export async function submitAnswer(repo: Repository, secret: string, body: unknown): Promise<AnswerResponse> {
  const { token, questionId, given } = (body ?? {}) as Record<string, unknown>;
  if (typeof token !== 'string' || typeof questionId !== 'string' || typeof given !== 'boolean') {
    throw new ServiceError(400, 'Requisição inválida.');
  }
  const sessionId = verifyToken(token, secret);
  if (!sessionId || !(await repo.sessionExists(sessionId))) {
    throw new ServiceError(401, 'Sua sessão expirou. Comece o quiz novamente.');
  }
  const question = await repo.getQuestion(questionId);
  if (!question) throw new ServiceError(404, 'O quiz foi atualizado. Recarregue a página.');

  await repo.insertAnswer(sessionId, { questionId, given, correct: question.answer === given });

  // Vale o que ficou gravado: repetir o envio (resposta perdida na rede) não troca a resposta.
  const answers = await repo.listAnswers(sessionId);
  const stored = answers.find((a) => a.questionId === questionId);
  if (!stored) throw new Error(`Resposta não gravada: ${questionId}`);

  const activeIds = await repo.listActiveQuestionIds();
  const counted = answers.filter((a) => activeIds.includes(a.questionId));
  if (counted.length === activeIds.length) {
    await repo.completeSession(sessionId, counted.filter((a) => a.correct).length);
  }

  return {
    given: stored.given,
    correct: stored.correct,
    answer: stored.correct ? stored.given : !stored.given,
    explanation: question.explanation,
    reference: question.reference,
  };
}
