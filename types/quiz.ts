export interface Level {
  id: string;
  name: string;
  description?: string;
}

/** O que o navegador conhece antes de responder: sem gabarito. */
export interface PublicQuestion {
  id: string;
  level: string;
  statement: string;
}

export interface QuestionResult {
  correct: boolean;
  answer: boolean;
  explanation: string;
  reference: string;
}

export type Question = PublicQuestion & Omit<QuestionResult, 'correct'>;

export interface Bank<Q extends PublicQuestion = PublicQuestion> {
  levels: Level[];
  questions: Q[];
}

export interface AnswerRecord extends QuestionResult {
  id: string;
  level: string;
  given: boolean;
}

export interface QuizState {
  order: string[][];
  levelIndex: number;
  questionIndex: number;
  answers: AnswerRecord[];
  score: number;
}

/** Quiz em andamento, como fica salvo no localStorage. */
export type SavedQuiz = QuizState & { token: string };

/** Resposta de POST /api/answer. */
export type AnswerResponse = QuestionResult & { given: boolean };

export interface LevelSummary {
  id: string;
  name: string;
  correct: number;
  total: number;
}
