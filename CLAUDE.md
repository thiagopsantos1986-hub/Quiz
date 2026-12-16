# CLAUDE.md

Este arquivo fornece orientações ao Claude Code (claude.ai/code) ao trabalhar com o código deste repositório.

## O que é

Quiz de Verdadeiro/Falso sobre o Claude Code, em português (pt-BR): 3 níveis sequenciais (Iniciante → Intermediário → Avançado), 7 perguntas cada (21 no total), com explicação e link da documentação oficial em cada resposta. Texto da interface e conteúdo das perguntas são em pt-BR. O `prd.md` é a fonte de verdade de escopo e requisitos.

Next.js 16 (App Router) + TypeScript + Supabase, com deploy previsto na Vercel. A versão estática anterior (HTML/JS puro) está na branch `main` até o merge e no histórico do git.

## Comandos

- `npm install`, depois `npm run dev` (http://localhost:3000). Precisa do `.env.local` (copie de `.env.local.example`) e de um Supabase com a migration e o seed aplicados.
- Supabase local (requer Docker): `npx supabase start`, `npx supabase db reset` (reaplica migration e seed), `npx supabase status` (URL e chaves), `npx supabase stop`.
- Verificações (as mesmas do CI): `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. `npm run format` corrige a formatação.
- Um arquivo de teste só: `node --test test/quiz.test.ts`. Os testes não precisam de banco.
- `npm run seed:generate`: regera `supabase/seed.sql` depois de editar `data/questions.json`.
- Node 22.18 ou mais recente (os testes rodam `.ts` direto). No Windows, uma sessão aberta antes de instalar o Node pode não enxergar `node` no PATH; reabra o terminal.

## Arquitetura

- `app/`: `page.tsx` (Server Component) carrega as perguntas **sem gabarito** e entrega para `components/QuizApp.tsx`. `app/api/session` cria a sessão; `app/api/answer` corrige no servidor.
- `components/`: `QuizApp.tsx` orquestra o fluxo (cliente); os demais só renderizam telas. Foco e `aria-live` em `a11y.ts`.
- `lib/` (puro, sem DOM nem rede): `quiz.ts` (estado imutável `{ order, levelIndex, questionIndex, answers[], score }`, RNG injetável), `storage.ts` (nunca lança; cai para memória), `validate.ts`, `seed.ts`, `config.ts` (faixas, limite de sessões, validade do token).
- `lib/server/`: `service.ts` (regras, recebe o repositório por parâmetro), `token.ts` (HMAC), `ip.ts` (hash do IP) são testáveis; `db.ts`, `env.ts`, `http.ts` importam `server-only`.
- `types/quiz.ts`: tipos compartilhados.
- `proxy.ts`: CSP com nonce. Por isso todas as páginas são renderizadas a cada requisição.
- `supabase/migrations/`: tabelas `levels`, `questions`, `quiz_sessions`, `answers` e a função `create_quiz_session` (limite por IP).
- `data/questions.json`: fonte das perguntas. O banco é carregado a partir dele pelo seed; editar o JSON não muda o banco até rodar o seed. Cada pergunta precisa de `id` único, `level` existente, `answer` booleano, `explanation` e `reference` (URL https).

O estado do quiz (inclusive o token da sessão) fica no `localStorage`, chave `quiz-claude-code:v1` → `{ best, lastAttempt, history[], inProgress }`. O banco guarda só sessões anônimas e respostas.

Em `lib/`, use imports relativos com extensão `.ts` (o `node --test` não resolve o alias `@/`).

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | reservada, o app não usa |
| `SUPABASE_SERVICE_ROLE_KEY` | acesso ao banco, só no servidor |
| `QUIZ_SESSION_SECRET` | assina o token de sessão |
| `IP_HASH_SALT` | sal do hash de IP |
| `NEXT_PUBLIC_APP_URL` | URL pública (metadata) |

Variável nova: inclua em `.env.local.example`.

## Restrições a respeitar

- **Segredos:** `SUPABASE_SERVICE_ROLE_KEY`, `QUIZ_SESSION_SECRET` e `IP_HASH_SALT` nunca com prefixo `NEXT_PUBLIC_` nem importados por componente de cliente. Não crie nem versione `.env.local`.
- **Gabarito:** `answer`, `explanation` e `reference` só saem do servidor depois da resposta.
- **Banco:** RLS ligado, sem policies. Mudança de schema é uma migration nova, não edição de uma já aplicada.
- **Segurança:** texto sempre como filho JSX, nunca `dangerouslySetInnerHTML`. Links externos com `target="_blank" rel="noopener noreferrer"`. Sem `unsafe-inline` em produção na CSP; não use `style={{…}}`.
- **Privacidade:** do jogador só se grava o hash do IP e as respostas. Sem cookies de terceiros e sem analytics.
- **Acessibilidade (WCAG 2.1 AA):** operável só por teclado, foco visível, `aria-live` no feedback (via `#announcer`, fixo no `layout.tsx`), certo/errado nunca só por cor, respeitar `prefers-color-scheme` e `prefers-reduced-motion`. Os atalhos V/F só valem com o foco no cartão da pergunta.
- **Conteúdo:** o Claude Code muda rápido. Toda pergunta nova ou alterada deve ser conferida na documentação oficial (code.claude.com/docs) e ter `reference` apontando para uma página que realmente abre. Manter ~50/50 entre verdadeiro e falso (hoje 11 V / 10 F). Comandos de barra: use `https://code.claude.com/docs/en/commands` (a URL `.../slash-commands` mostra a página de skills).
- **Dependências:** TypeScript fica na versão 6 enquanto o lint do Next não suportar a 7.
- Fora de escopo: login, ranking, captação de e-mail, compartilhamento, painel admin, modo adaptativo.

## Pendências

- O projeto Supabase na nuvem já tem a migration `0001_init` e o seed (aplicados em 2026-12-16). Falta testar a interface no navegador.
- Conectar o repositório na Vercel e cadastrar as variáveis. Remoto: https://github.com/thiagopsantos1986-hub/Quiz.
- O limite por IP confia no `x-forwarded-for` da Vercel; em outro host, revisar `lib/server/ip.ts`.
- Não há limpeza automática de sessões antigas no banco.
- Lighthouse ≥ 90 e teste com leitor de tela.
