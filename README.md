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
