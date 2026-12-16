-- Tabelas do quiz. Todo acesso passa pelo servidor com a chave secreta (service_role):
-- RLS ligado e sem policies, de modo que a chave pública não lê nem grava nada.

create table public.levels (
  id text primary key,
  name text not null,
  description text not null default '',
  position integer not null
);

create table public.questions (
  id text primary key,
  level_id text not null references public.levels (id),
  statement text not null check (length(trim(statement)) > 0),
  answer boolean not null,
  explanation text not null check (length(trim(explanation)) > 0),
  reference text not null check (reference like 'https://%'),
  active boolean not null default true
);

-- Sessões anônimas: do jogador só se guarda o hash (com sal) do IP, para limitar abuso.
create table public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  score integer check (score >= 0)
);

create index quiz_sessions_ip_hash_created_at_idx on public.quiz_sessions (ip_hash, created_at);

-- A chave primária impede responder duas vezes a mesma pergunta na mesma sessão.
create table public.answers (
  session_id uuid not null references public.quiz_sessions (id) on delete cascade,
  question_id text not null references public.questions (id),
  given boolean not null,
  correct boolean not null,
  created_at timestamptz not null default now(),
  primary key (session_id, question_id)
);

alter table public.levels enable row level security;
alter table public.questions enable row level security;
alter table public.quiz_sessions enable row level security;
alter table public.answers enable row level security;

revoke all on public.levels, public.questions, public.quiz_sessions, public.answers from anon, authenticated;
grant select, insert, update, delete
  on public.levels, public.questions, public.quiz_sessions, public.answers to service_role;

-- Cria a sessão respeitando o limite por IP na última hora. Devolve null se estourou.
-- A trava por IP evita que requisições simultâneas furem o limite.
create function public.create_quiz_session(p_ip_hash text, p_limit integer)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  new_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext(p_ip_hash));
  if (
    select count(*) from public.quiz_sessions
    where ip_hash = p_ip_hash and created_at > now() - interval '1 hour'
  ) >= p_limit then
    return null;
  end if;
  insert into public.quiz_sessions (ip_hash) values (p_ip_hash) returning id into new_id;
  return new_id;
end;
$$;

revoke all on function public.create_quiz_session(text, integer) from public, anon, authenticated;
grant execute on function public.create_quiz_session(text, integer) to service_role;
