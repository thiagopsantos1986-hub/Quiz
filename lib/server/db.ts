import 'server-only';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Bank } from '../../types/quiz.ts';
import { env } from './env.ts';
import type { Repository } from './service.ts';

let client: SupabaseClient | undefined;

// Chave secreta: este módulo nunca pode ser importado por um componente de cliente.
function db(): SupabaseClient {
  client ??= createClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

function check<T>({ data, error }: { data: T; error: { message: string } | null }): T {
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data;
}

/** Perguntas ativas sem gabarito, explicação nem link: é o que vai para o navegador. */
export async function loadPublicBank(): Promise<Bank> {
  const levels = check(await db().from('levels').select('id, name, description').order('position'));
  const rows = check(await db().from('questions').select('id, level_id, statement').eq('active', true).order('id'));
  const questions = (rows ?? []).map((q) => ({ id: q.id, level: q.level_id, statement: q.statement }));
  const used = (levels ?? []).filter((l) => questions.some((q) => q.level === l.id));
  if (used.length === 0) throw new Error('Nenhuma pergunta no banco. Rode o seed (supabase/seed.sql).');
  return { levels: used, questions };
}

export const repository: Repository = {
  async createSession(ipHash, limit) {
    return check(await db().rpc('create_quiz_session', { p_ip_hash: ipHash, p_limit: limit }));
  },
  async sessionExists(sessionId) {
    return check(await db().from('quiz_sessions').select('id').eq('id', sessionId).maybeSingle()) !== null;
  },
  async getQuestion(questionId) {
    const q = check(
      await db()
        .from('questions')
        .select('id, level_id, statement, answer, explanation, reference')
        .eq('id', questionId)
        .eq('active', true)
        .maybeSingle(),
    );
    if (!q) return null;
    const { level_id: level, ...rest } = q;
    return { ...rest, level };
  },
  async listActiveQuestionIds() {
    const rows = check(await db().from('questions').select('id').eq('active', true));
    return (rows ?? []).map((q) => q.id);
  },
  async listAnswers(sessionId) {
    const rows = check(await db().from('answers').select('question_id, given, correct').eq('session_id', sessionId));
    return (rows ?? []).map((a) => ({ questionId: a.question_id, given: a.given, correct: a.correct }));
  },
  async insertAnswer(sessionId, { questionId, given, correct }) {
    check(
      await db()
        .from('answers')
        .upsert(
          { session_id: sessionId, question_id: questionId, given, correct },
          { onConflict: 'session_id,question_id', ignoreDuplicates: true },
        ),
    );
  },
  async completeSession(sessionId, score) {
    check(
      await db()
        .from('quiz_sessions')
        .update({ score, completed_at: new Date().toISOString() })
        .eq('id', sessionId)
        .is('completed_at', null),
    );
  },
};
