-- Gerado por "npm run seed:generate" a partir de data/questions.json. Não edite à mão.

insert into public.levels (id, name, description, position) values
  ('iniciante', 'Iniciante', 'Conceitos e negócio', 0),
  ('intermediario', 'Intermediário', 'Uso no dia a dia', 1),
  ('avancado', 'Avançado', 'Extensibilidade e automação', 2)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  position = excluded.position;

insert into public.questions (id, level_id, statement, answer, explanation, reference) values
  ('ini-001', 'iniciante', 'O Claude Code só funciona dentro do terminal.', false, 'Além do terminal, há integrações com IDEs (como VS Code e JetBrains), app desktop e versão web.', 'https://code.claude.com/docs/en/overview'),
  ('ini-002', 'iniciante', 'O Claude Code pode ler arquivos do projeto e editar código com a sua permissão.', true, 'Ele lê e edita arquivos, mas pede aprovação conforme o modo de permissão configurado.', 'https://code.claude.com/docs/en/permissions'),
  ('ini-003', 'iniciante', 'O Claude Code é apenas um chat que responde perguntas e não consegue executar comandos.', false, 'Ele é um agente: além de conversar, pode executar comandos, editar arquivos e rodar testes, sempre sujeito às permissões.', 'https://code.claude.com/docs/en/overview'),
  ('ini-004', 'iniciante', 'O Claude Code pode ser usado com uma assinatura Claude (como Pro ou Max) ou com uma conta de API paga por uso.', true, 'Há mais de uma forma de autenticar: planos de assinatura Claude ou o Claude Console (API, cobrança por uso).', 'https://code.claude.com/docs/en/overview'),
  ('ini-005', 'iniciante', 'O Claude Code funciona totalmente offline, sem conexão com a internet.', false, 'Os requisitos de sistema listam conexão com a internet como obrigatória: os modelos rodam nos servidores da Anthropic (ou de um provedor em nuvem).', 'https://code.claude.com/docs/en/setup'),
  ('ini-006', 'iniciante', 'Além de escrever código novo, o Claude Code pode ajudar a entender uma base de código desconhecida.', true, 'Explorar e explicar um projeto é um dos usos mais comuns, por exemplo ao entrar em um time novo.', 'https://code.claude.com/docs/en/common-workflows'),
  ('ini-007', 'iniciante', 'O Claude Code é exclusivo para projetos em Python.', false, 'Ele trabalha com diversas linguagens e tipos de projeto; você descreve a tarefa em linguagem natural.', 'https://code.claude.com/docs/en/overview'),
  ('int-001', 'intermediario', 'O arquivo CLAUDE.md serve para dar instruções e contexto persistentes sobre o projeto.', true, 'Ele é carregado no início das sessões e guarda convenções, comandos e orientações do projeto.', 'https://code.claude.com/docs/en/memory'),
  ('int-002', 'intermediario', 'O comando /clear apaga os arquivos do projeto.', false, 'Ele limpa apenas o histórico da conversa (o contexto), sem tocar nos arquivos.', 'https://code.claude.com/docs/en/commands'),
  ('int-003', 'intermediario', 'O comando /compact resume a conversa atual para liberar espaço na janela de contexto.', true, 'O /compact substitui o histórico por um resumo, mantendo o essencial e abrindo espaço para continuar.', 'https://code.claude.com/docs/en/commands'),
  ('int-004', 'intermediario', 'No plan mode, o Claude edita arquivos livremente sem pedir aprovação.', false, 'O plan mode serve para analisar e propor um plano antes de agir; as alterações só ocorrem depois da sua aprovação.', 'https://code.claude.com/docs/en/common-workflows'),
  ('int-005', 'intermediario', 'O comando /init ajuda a gerar um CLAUDE.md inicial a partir da análise do projeto.', true, 'Ele examina o repositório e cria um CLAUDE.md que você pode revisar e refinar.', 'https://code.claude.com/docs/en/commands'),
  ('int-006', 'intermediario', 'A janela de contexto é ilimitada, então conversas longas nunca prejudicam a qualidade das respostas.', false, 'O contexto é limitado; quanto mais cheio, maior o risco de perder detalhes. Use /clear e /compact para gerenciá-lo.', 'https://code.claude.com/docs/en/costs'),
  ('int-007', 'intermediario', 'O Claude Code pode ajudar a criar commits e pull requests no seu fluxo de git.', true, 'Ele pode montar mensagens de commit e descrições de PR, sempre com a sua aprovação das ações.', 'https://code.claude.com/docs/en/common-workflows'),
  ('ava-001', 'avancado', 'Hooks permitem executar comandos automaticamente em eventos do ciclo de uso, como antes ou depois de uma ferramenta.', true, 'Hooks são configurados em arquivos de configuração (settings.json) e disparam em eventos como PreToolUse e PostToolUse.', 'https://code.claude.com/docs/en/hooks'),
  ('ava-002', 'avancado', 'Servidores MCP só podem ser usados se forem do próprio fornecedor do Claude.', false, 'MCP é um protocolo aberto; qualquer servidor compatível pode ser conectado ao Claude Code.', 'https://code.claude.com/docs/en/mcp'),
  ('ava-003', 'avancado', 'Subagents trabalham com o próprio contexto, separado da conversa principal.', true, 'Cada subagent roda com sua janela de contexto e devolve só o resultado, o que ajuda a preservar o contexto principal.', 'https://code.claude.com/docs/en/sub-agents'),
  ('ava-004', 'avancado', 'Só é possível configurar o Claude Code em nível de usuário; não existe configuração por projeto.', false, 'Há configurações em vários escopos, incluindo o projeto (por exemplo .claude/settings.json), que pode ser compartilhado com o time.', 'https://code.claude.com/docs/en/settings'),
  ('ava-005', 'avancado', 'O Claude Code pode rodar de forma não interativa (modo headless, com claude -p), útil em scripts e CI.', true, 'O modo headless executa um prompt e devolve o resultado, permitindo automações e integração em pipelines.', 'https://code.claude.com/docs/en/headless'),
  ('ava-006', 'avancado', 'Um hook nunca pode bloquear uma ação do Claude; serve apenas para registrar logs.', false, 'Hooks como o PreToolUse podem inspecionar e bloquear uma chamada de ferramenta antes de ela acontecer.', 'https://code.claude.com/docs/en/hooks'),
  ('ava-007', 'avancado', 'Skills são pacotes de instruções (um SKILL.md com arquivos de apoio) que o Claude pode usar quando forem relevantes.', true, 'Uma skill empacota conhecimento e procedimentos reutilizáveis que o Claude carrega sob demanda.', 'https://code.claude.com/docs/en/skills')
on conflict (id) do update set
  level_id = excluded.level_id,
  statement = excluded.statement,
  answer = excluded.answer,
  explanation = excluded.explanation,
  reference = excluded.reference,
  active = true;

-- Perguntas que saíram do JSON são desativadas, sem apagar respostas já gravadas.
update public.questions set active = false where id not in ('ini-001', 'ini-002', 'ini-003', 'ini-004', 'ini-005', 'ini-006', 'ini-007', 'int-001', 'int-002', 'int-003', 'int-004', 'int-005', 'int-006', 'int-007', 'ava-001', 'ava-002', 'ava-003', 'ava-004', 'ava-005', 'ava-006', 'ava-007');
