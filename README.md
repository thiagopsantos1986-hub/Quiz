# Quiz Claude Code — Verdadeiro ou Falso

Quiz estático (HTML + CSS + JavaScript com ES modules) sobre o Claude Code: 21 afirmações em 3 níveis. Sem backend e sem build. Escopo e decisões estão em [`prd.md`](prd.md).

## Rodar localmente

Módulos ES e `fetch` do JSON exigem um servidor HTTP (não funciona abrindo `index.html` direto):

```
python -m http.server 8080     # ou: npx serve .
```

Abra http://localhost:8080.

## Testes

Requer Node 18+ (usa o runner nativo, sem dependências):

```
npm test            # ou: node --test test/
node --test test/quiz.test.js   # um arquivo só
```

## Editar as perguntas

Edite `data/questions.json` (sem mexer no código). Cada pergunta precisa de `id` único, `level` existente, `answer` booleano, `explanation` e `reference` (URL https). O arquivo é validado ao carregar e em `test/questions.test.js`. Verifique cada afirmação na documentação oficial antes de publicar: o produto muda rápido.

## Ajustar a classificação

Faixas e chave do `localStorage` ficam em `js/config.js`.

## Deploy

Qualquer hospedagem estática (GitHub Pages, Netlify): publique a raiz do projeto.
