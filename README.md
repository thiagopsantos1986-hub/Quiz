# Quiz Claude Code

Quiz de Verdadeiro ou Falso sobre o Claude Code, em português: três níveis, 21 perguntas, com explicação e link da documentação em cada resposta. Feito com Next.js, TypeScript e Supabase.

## Rodar localmente

Requer Node 22.18 ou mais recente.

```sh
npm install
cp .env.local.example .env.local   # preencha as variáveis
npm run dev
```

Depois, abra http://localhost:3000.

## Banco de dados

Com Docker, `npx supabase start` sobe um Supabase local já com as tabelas e as perguntas. `npx supabase status` mostra a URL e as chaves.

Em um projeto na nuvem:

```sh
npx supabase login
npx supabase link --project-ref SEU_PROJETO
npx supabase db push --include-seed
```

Se preferir o painel, execute no SQL Editor `supabase/migrations/0001_init.sql` e depois `supabase/seed.sql`.

## Perguntas

Edite `data/questions.json`, rode `npm run seed:generate` e aplique o `supabase/seed.sql` no banco.

## Verificações

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

## Deploy

Na Vercel, importe o repositório e cadastre as variáveis do `.env.local.example`. O GitHub Actions (`.github/workflows/ci.yml`) só roda as verificações.
