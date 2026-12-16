import 'server-only';

type ServerVar = 'NEXT_PUBLIC_SUPABASE_URL' | 'SUPABASE_SERVICE_ROLE_KEY' | 'QUIZ_SESSION_SECRET' | 'IP_HASH_SALT';

export function env(name: ServerVar): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}`);
  return value;
}
