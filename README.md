# Quiz Claude Code

Quiz de Verdadeiro ou Falso sobre o Claude Code, em português: três níveis, 21 perguntas, com explicação e link da documentação em cada resposta.

## Rodar localmente

É preciso um servidor HTTP (`file://` não funciona):

```sh
python -m http.server 8080
```

Depois, abra http://localhost:8080.

## Testes

Requer Node 18 ou mais recente, sem dependências:

```sh
npm test
```

## Perguntas

Ficam em `data/questions.json` e podem ser editadas sem tocar no código.

## Deploy

Cada push na `main` roda os testes e publica no GitHub Pages (`.github/workflows/deploy.yml`). Só `index.html`, `css/`, `js/` e `data/` vão para o site.

Ativação, uma única vez: em **Settings → Pages**, escolha **GitHub Actions** como fonte.
