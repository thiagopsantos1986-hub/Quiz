'use client';

// Orquestra o fluxo: cria a sessão, envia respostas, grava o progresso e escolhe a tela.

import { useRef, useState, useSyncExternalStore } from 'react';
import * as Quiz from '@/lib/quiz';
import { createStorage } from '@/lib/storage';
import type { AnswerResponse, Bank, SavedQuiz } from '@/types/quiz';
import { ApiError, post } from './api';
import { LevelSummaryScreen } from './LevelSummaryScreen';
import { QuestionCard } from './QuestionCard';
import { ResultScreen } from './ResultScreen';
import { ReviewScreen } from './ReviewScreen';
import { StartScreen } from './StartScreen';

type Screen = { name: 'start' | 'question' | 'result' | 'review' } | { name: 'summary'; levelIndex: number };

let store: ReturnType<typeof createStorage> | undefined;
const getStore = () => (store ??= createStorage());

const subscribe = () => () => {};

export function QuizApp({ bank }: { bank: Bank }) {
  // O localStorage só existe no navegador: a primeira renderização mostra "Carregando…".
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [screen, setScreen] = useState<Screen>({ name: 'start' });
  const [quiz, setQuiz] = useState<SavedQuiz | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false); // bloqueia clique duplo antes de a tela atualizar

  if (!hydrated) return <p className="loading">Carregando…</p>;

  async function request(work: () => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      if (err.status === 401) {
        getStore().clearProgress();
        setQuiz(null);
        setScreen({ name: 'start' });
      }
      setError(err.message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const start = () =>
    void request(async () => {
      const { token } = await post<{ token: string }>('/api/session');
      const state = { ...Quiz.createQuiz(bank), token };
      getStore().saveProgress(state);
      setQuiz(state);
      setScreen({ name: 'question' });
    });

  if (screen.name === 'start' || !quiz) {
    const saved = getStore().read();
    const resumable = Quiz.isResumable(bank, saved.inProgress) ? saved.inProgress : null;
    return (
      <StartScreen
        best={saved.best}
        total={bank.questions.length}
        hasProgress={resumable !== null}
        busy={busy}
        error={error}
        onStart={start}
        onResume={() => {
          setError('');
          setQuiz(resumable);
          setScreen({ name: 'question' });
        }}
      />
    );
  }

  const total = Quiz.totalQuestions(quiz);

  if (screen.name === 'question') {
    const question = Quiz.currentQuestion(bank, quiz)!;

    const onAnswer = (given: boolean) => {
      if (Quiz.isAnswered(quiz)) return;
      void request(async () => {
        const result = await post<AnswerResponse>('/api/answer', {
          token: quiz.token,
          questionId: question.id,
          given,
        });
        const state = Quiz.answer(bank, quiz, result);
        getStore().saveProgress(state);
        setQuiz(state);
      });
    };

    const onNext = () => {
      if (!Quiz.isAnswered(quiz)) return;
      const levelEnded = Quiz.isLevelEnd(quiz);
      const finishedLevel = quiz.levelIndex;
      const state = Quiz.next(quiz);
      // A tentativa é registrada já aqui: fechar a página no último resumo não pode perdê-la.
      if (Quiz.isFinished(state)) {
        getStore().recordAttempt({
          score: state.score,
          total,
          byLevel: Quiz.summaries(bank, state).map(({ id, correct, total }) => ({ id, correct, total })),
        });
      } else {
        getStore().saveProgress(state);
      }
      setError('');
      setQuiz(state);
      if (levelEnded) setScreen({ name: 'summary', levelIndex: finishedLevel });
    };

    return (
      <QuestionCard
        key={question.id}
        view={{
          levelName: bank.levels[quiz.levelIndex].name,
          levelIndex: quiz.levelIndex,
          levelCount: bank.levels.length,
          done: quiz.answers.length,
          total,
          position: quiz.questionIndex + 1,
          statement: question.statement,
        }}
        feedback={Quiz.currentAnswer(quiz)}
        isLast={Quiz.isLevelEnd(quiz)}
        sending={busy}
        error={error}
        onAnswer={onAnswer}
        onNext={onNext}
      />
    );
  }

  if (screen.name === 'summary') {
    const isFinal = Quiz.isFinished(quiz);
    return (
      <LevelSummaryScreen
        summary={Quiz.levelSummary(bank, quiz, screen.levelIndex)}
        isFinal={isFinal}
        onContinue={() => setScreen({ name: isFinal ? 'result' : 'question' })}
      />
    );
  }

  const wrong = Quiz.wrongAnswers(bank, quiz);
  if (screen.name === 'review') {
    return <ReviewScreen items={wrong} onBack={() => setScreen({ name: 'result' })} />;
  }

  return (
    <ResultScreen
      score={quiz.score}
      total={total}
      label={Quiz.classify(quiz.score)}
      summaries={Quiz.summaries(bank, quiz)}
      best={getStore().read().best}
      hasWrong={wrong.length > 0}
      busy={busy}
      error={error}
      onRestart={start}
      onReview={() => {
        setError('');
        setScreen({ name: 'review' });
      }}
    />
  );
}
