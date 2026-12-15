# PRD — Quiz Claude Code (Verdadeiro ou Falso)

## 1. Visão geral

Quiz web de perguntas **Verdadeiro/Falso** sobre o Claude Code, com **níveis progressivos** (do básico/negócio ao avançado/técnico). Cada resposta mostra uma explicação curta e um link para a documentação oficial.

- **Público:** comunidade e pessoas aprendendo Claude Code (iniciantes, profissionais de negócio, devs).
- **Objetivo de negócio:** educar, gerar engajamento e dar uma forma divertida de medir e consolidar conhecimento sobre Claude Code.
- **Idioma:** português (pt-BR). Estrutura preparada para i18n futuro.

### Metas e métricas de sucesso
| Meta | Indicador |
|---|---|
| Usuário completa o quiz | ≥ 60% dos que iniciam chegam ao resultado final |
| Aprendizado | Explicação exibida em 100% das respostas |
| Retenção | Usuário refaz o quiz (melhor pontuação salva localmente) |
| Performance | Lighthouse ≥ 90 (Performance, Acessibilidade) |

### Fora de escopo (v1)
Login, ranking global, backend, captação de e-mail, compartilhamento em redes, painel admin, modo adaptativo.

## 2. Personas

1. **Profissional de negócio (iniciante):** quer entender o que é o Claude Code e o que ele faz por um time.
2. **Dev iniciante/intermediário:** usa no dia a dia, quer descobrir recursos que desconhece.
3. **Dev avançado:** usa hooks, MCP, subagents, skills e quer validar conhecimento fino.

## 3. Fluxo do usuário

1. **Tela inicial:** título, descrição, botão "Começar", melhor pontuação (se houver).
2. **Quiz por níveis:** 3 níveis em sequência (Iniciante → Intermediário → Avançado), 7 perguntas por nível (21 no total). Ordem das perguntas embaralhada dentro do nível.
3. **Pergunta:** enunciado + dois botões (Verdadeiro / Falso). Barra de progresso e indicador do nível.
4. **Feedback imediato:** certo/errado, explicação, link "Saiba mais" para a documentação. Botão "Próxima".
5. **Transição de nível:** resumo do nível (acertos/total) e botão para continuar.
6. **Resultado final:** pontuação total e por nível, classificação (ex.: Iniciante, Praticante, Especialista), botões "Refazer" e "Revisar erros".
7. **Revisão de erros:** lista das perguntas erradas com explicação.

### Regras
- Todos os níveis são jogados em sequência; 1 ponto por acerto. Sem timer na v1.
- Resposta não pode ser alterada depois de enviada.
- Classificação final: 0–8 Iniciante · 9–15 Praticante · 16–21 Especialista (ajustável em config).

## 4. Requisitos funcionais

| ID | Requisito | Prioridade |
|---|---|---|
| RF01 | Carregar banco de perguntas de arquivo JSON | Alta |
| RF02 | Exibir perguntas agrupadas por nível, ordem embaralhada dentro do nível | Alta |
| RF03 | Registrar resposta V/F e dar feedback imediato | Alta |
| RF04 | Exibir explicação e link de referência por pergunta | Alta |
| RF05 | Calcular pontuação total e por nível | Alta |
| RF06 | Tela de resultado com classificação | Alta |
| RF07 | Salvar no `localStorage`: melhor pontuação, última tentativa e histórico resumido | Média |
| RF08 | Revisar perguntas erradas ao final | Média |
| RF09 | Refazer o quiz (reinicia estado, mantém melhor pontuação) | Alta |
| RF10 | Retomar quiz interrompido (estado salvo no `localStorage`) | Baixa |

## 5. Requisitos não funcionais

- **Acessibilidade (WCAG 2.1 AA):** navegação por teclado (teclas V/F e Enter), foco visível, contraste adequado, `aria-live` para feedback, não depender só de cor para certo/errado.
- **Responsivo:** mobile-first; funciona de 320px até desktop.
- **Performance:** sem frameworks pesados; bundle total < 100 KB (sem contar fontes).
- **Privacidade:** nenhum dado enviado a servidores; sem cookies de terceiros; sem analytics na v1.
- **Compatibilidade:** últimas 2 versões de Chrome, Edge, Firefox e Safari.
- **Manutenibilidade:** perguntas editáveis sem tocar no código.

## 6. Arquitetura técnica

**Stack:** site estático — HTML5 + CSS + JavaScript (ES modules), **sem build obrigatório e sem backend**. Perguntas em JSON. Deploy em hospedagem estática (GitHub Pages ou Netlify).

### Estrutura de pastas
```
Quiz/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js        # bootstrap e roteamento de telas
│   ├── quiz.js        # lógica: estado, pontuação, níveis
│   ├── ui.js          # renderização das telas
│   └── storage.js     # wrapper do localStorage
├── data/
│   └── questions.json
├── prd.md
└── README.md
```

### Modelo de dados — `data/questions.json`
```json
{
  "version": 1,
  "levels": [
    { "id": "iniciante", "name": "Iniciante", "description": "Conceitos e negócio" },
    { "id": "intermediario", "name": "Intermediário", "description": "Uso no dia a dia" },
    { "id": "avancado", "name": "Avançado", "description": "Extensibilidade e automação" }
  ],
  "questions": [
    {
      "id": "ini-001",
      "level": "iniciante",
      "statement": "Texto da afirmação.",
      "answer": true,
      "explanation": "Por que é verdadeiro/falso.",
      "reference": "https://docs.claude.com/..."
    }
  ]
}
```
Validação no carregamento: ids únicos, `level` existente, `answer` booleano, `explanation` não vazia. Falha de validação mostra erro amigável e loga no console.

### Estado (em memória) e persistência
- Estado: `{ levelIndex, questionIndex, answers[], score }`.
- `localStorage` chave `quiz-claude-code:v1`: `{ best, lastAttempt, history[], inProgress }`. Tratar `localStorage` indisponível (modo privado) sem quebrar.

### Segurança
- Renderizar texto com `textContent` (nunca `innerHTML` com dados do JSON).
- Links de referência com `rel="noopener noreferrer"` e `target="_blank"`.
- Content-Security-Policy restritiva via `<meta>`.

### Testes
- Testes unitários da lógica (`quiz.js`, `storage.js`) com Vitest ou o runner nativo do Node (`node --test`).
- Teste de validação do `questions.json` (schema e ids únicos) rodando em CI/local.
- Checklist manual: teclado, leitor de tela, mobile.

## 7. Design / UX

- Visual limpo, tema claro e escuro (`prefers-color-scheme`), tipografia legível, cantos arredondados.
- Botões V/F grandes e lado a lado; cor de acerto/erro acompanhada de ícone e texto.
- Cabeçalho com nível atual e barra de progresso (`n/21`).
- Microinterações discretas (respeitar `prefers-reduced-motion`).

## 8. Conteúdo — banco de perguntas

Meta v1: **21 perguntas** (7 por nível), equilíbrio entre V e F (~50/50). Perguntas devem ser **verificadas contra a documentação oficial** antes da publicação, pois o produto muda rápido; cada uma carrega `reference`.

### Níveis e temas
- **Iniciante (negócio/conceitos):** o que é, onde roda (terminal, IDE, desktop, web), modelos, custo/plano, privacidade básica, diferença para chat comum, casos de uso.
- **Intermediário (uso diário):** `CLAUDE.md`, comandos de barra (`/init`, `/clear`, `/compact`), modos de permissão, plan mode, contexto e janela de contexto, git e PRs, boas práticas de prompts.
- **Avançado (extensibilidade):** hooks, servidores MCP, subagents, skills, configurações (`settings.json`), SDK/modo headless, automação em CI, gerenciamento de contexto em tarefas longas.

### Exemplos de perguntas (semente — validar na documentação)
| Nível | Afirmação | Resp. | Explicação resumida |
|---|---|---|---|
| Iniciante | O Claude Code só funciona dentro do terminal. | F | Também há integrações com IDEs, app desktop e web. |
| Iniciante | O Claude Code pode ler arquivos do projeto e editar código com a sua permissão. | V | Ele pede aprovação conforme o modo de permissão. |
| Intermediário | O arquivo `CLAUDE.md` serve para dar instruções e contexto persistentes sobre o projeto. | V | É carregado no início das sessões. |
| Intermediário | O comando `/clear` apaga os arquivos do projeto. | F | Limpa apenas o histórico da conversa/contexto. |
| Avançado | Hooks permitem executar comandos automaticamente em eventos do ciclo de uso, como antes/depois de uma ferramenta. | V | São configurados em `settings.json`. |
| Avançado | Servidores MCP só podem ser usados se forem do próprio fornecedor do Claude. | F | MCP é um protocolo aberto; qualquer servidor compatível pode ser conectado. |

## 9. Plano de entrega (para o Claude Code)

1. **Setup:** estrutura de pastas, `index.html`, CSS base, `README.md`.
2. **Dados:** `questions.json` com 21 perguntas + teste de validação.
3. **Lógica:** `quiz.js` e `storage.js` com testes unitários.
4. **UI:** telas (início, pergunta, feedback, transição, resultado, revisão) em `ui.js`.
5. **Acessibilidade e responsivo:** teclado, aria, temas, mobile.
6. **Polimento e deploy:** auditoria Lighthouse, CSP, publicação em hospedagem estática.

### Critérios de aceite
- [ ] Quiz completo jogável do início ao resultado sem erros no console.
- [ ] 21 perguntas válidas, com explicação e link cada.
- [ ] Melhor pontuação persiste após recarregar a página.
- [ ] Totalmente operável apenas pelo teclado.
- [ ] Layout correto em 320px, 768px e 1280px.
- [ ] Testes automatizados passando.
- [ ] Lighthouse ≥ 90 em Performance e Acessibilidade.

## 10. Riscos e premissas

| Risco | Mitigação |
|---|---|
| Perguntas ficam desatualizadas (produto evolui) | Campo `reference` + campo de versão; revisão periódica do JSON |
| Respostas ambíguas em V/F | Escrever afirmações objetivas e revisar por uma segunda pessoa |
| Usuário "colar" respostas via devtools | Aceito: quiz educativo, sem ranking |
| `localStorage` indisponível | Degradar para modo sem persistência |

## 11. Evoluções futuras (pós-v1)

Compartilhar resultado (card/texto), banco maior com sorteio, modo adaptativo, ranking e login (exigiria backend), timer, i18n (EN/ES), analytics com consentimento.
