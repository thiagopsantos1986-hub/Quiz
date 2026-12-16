# CLAUDE.md

Este arquivo fornece orientações ao Claude Code (claude.ai/code) ao trabalhar com o código deste repositório.

## O que é

Quiz estático de Verdadeiro/Falso sobre o Claude Code, em português (pt-BR): 3 níveis sequenciais (Iniciante → Intermediário → Avançado), 7 perguntas cada (21 no total), com explicação e link da documentação oficial em cada resposta. Texto da interface e conteúdo das perguntas são em pt-BR. O `prd.md` é a fonte de verdade de escopo e requisitos.

## Comandos

- Rodar localmente (precisa de servidor HTTP; `file://` não funciona por causa de ES modules e `fetch`): `python -m http.server 8080` (ou `npm run serve`) e abrir http://localhost:8080.
- Testes (runner nativo do Node 18+, sem dependências): `npm test` ou `node --test test/`.
- Um arquivo de teste só: `node --test test/quiz.test.js`.
- Não há build, lint nem dependências instaladas. No Windows, uma sessão aberta antes de instalar o Node pode não enxergar `node` no PATH; reabra o terminal ou recarregue o PATH.

## Arquitetura

Site estático, JS puro com ES modules, sem framework, sem backend e sem build (bundle < 100 KB).

- `js/quiz.js`: lógica **pura**, sem DOM. O estado é imutável (cada função devolve um novo estado): `{ order, levelIndex, questionIndex, answers[], score }`. `order` guarda os ids já embaralhados por nível, o que permite retomar um quiz interrompido. O RNG é injetável (`createQuiz(data, {rng})`) para testes determinísticos.
- `js/storage.js`: `createStorage(backend, key)` recebe o backend por parâmetro (mockável) e nunca lança erro; se o `localStorage` estiver indisponível ou corrompido, cai para memória. Chave `quiz-claude-code:v1` → `{ best, lastAttempt, history[], inProgress }`.
- `js/validate.js`: `validateQuestions(data)` devolve a lista de erros (vazia = válido). Usado no carregamento (`main.js`) e em `test/questions.test.js`.
- `js/config.js`: faixas de classificação (0–8 / 9–15 / 16–21), chave do storage e limite do histórico.
- `js/ui.js`: só renderiza telas, via `createElement` + `textContent`. `js/main.js`: carrega e valida o JSON, orquestra o fluxo, grava progresso a cada resposta e liga as respostas. Os atalhos V/F ficam em `ui.js` e só valem com o foco no cartão da pergunta (WCAG 2.1.4).
- `data/questions.json`: banco de perguntas, editável sem tocar no código. Cada pergunta precisa de `id` único, `level` existente, `answer` booleano, `explanation` e `reference` (URL https).

## Restrições a respeitar

- **Segurança:** texto vindo do JSON sempre com `textContent`, nunca `innerHTML`. Links externos com `target="_blank" rel="noopener noreferrer"`. A CSP do `index.html` bloqueia script e estilo inline: não adicione `<script>` ou `style=""` inline (manipular `el.style` via JS é permitido).
- **Privacidade:** nenhuma chamada de rede com dados do usuário, sem cookies de terceiros, sem analytics.
- **Acessibilidade (WCAG 2.1 AA):** operável só por teclado, foco visível, `aria-live` no feedback (via `#announcer`, região fixa no `index.html`), certo/errado nunca só por cor (ícone + texto), respeitar `prefers-color-scheme` e `prefers-reduced-motion`.
- **Conteúdo:** o Claude Code muda rápido. Toda pergunta nova ou alterada deve ser conferida na documentação oficial (code.claude.com/docs) e ter `reference` apontando para uma página que realmente abre. Manter ~50/50 entre verdadeiro e falso (hoje 11 V / 10 F).
- Fora de escopo na v1: login, ranking, backend, captação de e-mail, compartilhamento, painel admin, modo adaptativo.

## Diferenças em relação ao PRD

- Foram adicionados `js/config.js`, `js/validate.js`, `package.json` e a pasta `test/` (o PRD só lista `main`, `quiz`, `ui` e `storage`).
- Os testes usam `node --test` (uma das duas opções do PRD); Vitest não é usado.
- As páginas de comandos de barra estão em `https://code.claude.com/docs/en/commands`; a URL `.../slash-commands` abre, mas mostra a página de skills, então não deve ser usada como `reference`.
- O `inProgress` é salvo a cada resposta e removido ao registrar a tentativa final (ao concluir a última pergunta, antes do resumo do nível); só retoma se o estado salvo for compatível com o banco de perguntas atual (`isValidState`).

## Pendências (v1)

- Teste manual no navegador: console, teclado, layouts em 320/768/1280 px e Lighthouse ≥ 90.
- Ativar o GitHub Pages (Settings → Pages → Source: GitHub Actions). O deploy está em `.github/workflows/deploy.yml`. Repositório remoto: https://github.com/thiagopsantos1986-hub/Quiz (branch `main`).
