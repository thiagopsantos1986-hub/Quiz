// Renderização das telas. Todo texto entra via textContent (nunca innerHTML).

const app = () => document.getElementById('app');

// A região aria-live fica fixa no index.html: leitores de tela só anunciam mudanças em regiões já existentes.
const announce = (text) => { document.getElementById('announcer').textContent = text; };

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c) el.append(c);
  return el;
}

function mount(nodes, focusSelector = 'h1') {
  announce('');
  const root = app();
  root.replaceChildren(...[].concat(nodes));
  const target = root.querySelector(focusSelector) ?? root;
  if (!target.hasAttribute('tabindex') && !/^(BUTTON|A|INPUT)$/.test(target.tagName)) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: false });
}

const card = (...kids) => h('section', { class: 'card' }, ...kids);
const btn = (text, onclick, cls = 'btn', extra = {}) => h('button', { type: 'button', class: cls, onclick, ...extra }, text);

export function renderError(message) {
  mount(card(
    h('h1', { text: 'Não foi possível carregar o quiz' }),
    h('p', { class: 'muted', text: message }),
    btn('Tentar novamente', () => location.reload()),
  ));
}

export function renderStart({ best, total, hasProgress, onStart, onResume }) {
  mount(card(
    h('p', { class: 'eyebrow', text: 'Verdadeiro ou Falso' }),
    h('h1', { text: 'Quiz Claude Code' }),
    h('p', { text: `${total} afirmações em 3 níveis, do básico ao avançado. Responda, veja a explicação e aprenda com a documentação oficial.` }),
    best !== null && h('p', { class: 'best', text: `Melhor pontuação: ${best}/${total}` }),
    h('div', { class: 'actions' },
      hasProgress && btn('Continuar de onde parei', onResume),
      btn(hasProgress ? 'Recomeçar' : 'Começar', onStart, hasProgress ? 'btn btn-secondary' : 'btn'),
    ),
    h('p', { class: 'hint', text: 'Dica: use as teclas V e F para responder.' }),
  ));
}

function header({ levelName, levelIndex, levelCount, done, total }) {
  return h('header', { class: 'top' },
    h('p', { class: 'level', text: `Nível ${levelIndex + 1} de ${levelCount} · ${levelName}` }),
    h('div', { class: 'progress-row' },
      h('progress', { max: total, value: done, 'aria-label': 'Progresso do quiz' }),
      h('span', { class: 'count', text: `${done}/${total}` }),
    ),
  );
}

// view: { levelName, levelIndex, levelCount, done, total, position, statement }
// feedback: null | { correct, given, answer, explanation, reference, isLast }
export function renderQuestion(view, feedback, { onAnswer, onNext }) {
  const answered = Boolean(feedback);
  const choice = (value, label, key) => {
    const picked = answered && feedback.given === value;
    const right = answered && feedback.answer === value;
    return h('button', {
      type: 'button',
      class: `choice${right ? ' right' : ''}${picked && !right ? ' wrong' : ''}`,
      disabled: answered,
      onclick: () => onAnswer(value),
      'aria-keyshortcuts': key,
    },
      h('span', { class: 'choice-label', text: label }),
      h('span', { class: 'choice-key', 'aria-hidden': 'true', text: `(${key})` }),
      right && h('span', { class: 'mark', text: ' ✓ gabarito' }),
      picked && !right && h('span', { class: 'mark', text: ' ✗ sua resposta' }),
    );
  };

  const box = h('div', { class: 'feedback' });
  // Atalhos só com o foco no cartão da pergunta (WCAG 2.1.4).
  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'v') onAnswer(true);
    else if (k === 'f') onAnswer(false);
  };

  let verdict = '';
  let detail = '';
  if (answered) {
    verdict = feedback.correct ? '✓ Correto!' : '✗ Incorreto.';
    detail = `A afirmação é ${feedback.answer ? 'verdadeira' : 'falsa'}. ${feedback.explanation}`;
    box.classList.add(feedback.correct ? 'ok' : 'no');
    box.append(
      h('p', { class: 'verdict', text: verdict }),
      h('p', { text: detail }),
      h('a', { href: feedback.reference, target: '_blank', rel: 'noopener noreferrer', text: 'Saiba mais (documentação oficial)' }),
    );
  }

  mount([
    header(view),
    h('section', { class: 'card', tabindex: '-1', onkeydown: answered ? null : onKey },
      h('p', { class: 'eyebrow', text: `Pergunta ${view.position}` }),
      h('h1', { class: 'statement', id: 'statement', text: view.statement }),
      h('div', { class: 'choices', role: 'group', 'aria-labelledby': 'statement' },
        choice(true, 'Verdadeiro', 'V'),
        choice(false, 'Falso', 'F'),
      ),
      box,
      answered && btn(feedback.isLast ? 'Concluir nível' : 'Próxima', onNext, 'btn next'),
    ),
  ], answered ? '.next' : '.statement');
  if (answered) announce(`${verdict} ${detail}`);
}

export function renderLevelSummary({ summary, isFinal, onContinue }) {
  mount(card(
    h('p', { class: 'eyebrow', text: 'Nível concluído' }),
    h('h1', { text: summary.name }),
    h('p', { class: 'big', text: `${summary.correct} de ${summary.total} acertos` }),
    btn(isFinal ? 'Ver resultado' : 'Próximo nível', onContinue),
  ));
}

export function renderResult({ score, total, label, summaries, best, hasWrong, onRestart, onReview }) {
  mount(card(
    h('p', { class: 'eyebrow', text: 'Resultado final' }),
    h('h1', { text: `${score} de ${total}` }),
    h('p', { class: 'big', text: `Classificação: ${label}` }),
    h('ul', { class: 'levels' },
      summaries.map((s) => h('li', { text: `${s.name}: ${s.correct}/${s.total}` })),
    ),
    best !== null && h('p', { class: 'best', text: `Melhor pontuação: ${best}/${total}` }),
    h('div', { class: 'actions' },
      btn('Refazer', onRestart),
      hasWrong && btn('Revisar erros', onReview, 'btn btn-secondary'),
    ),
  ));
}

export function renderReview({ items, onBack }) {
  mount(card(
    h('h1', { text: 'Revisão dos erros' }),
    h('ol', { class: 'review' },
      items.map(({ question, given }) => h('li', {},
        h('p', { class: 'statement-sm', text: question.statement }),
        h('p', { text: `Você respondeu ${given ? 'Verdadeiro' : 'Falso'}; o correto é ${question.answer ? 'Verdadeiro' : 'Falso'}.` }),
        h('p', { class: 'muted', text: question.explanation }),
        h('a', { href: question.reference, target: '_blank', rel: 'noopener noreferrer', text: 'Saiba mais' }),
      )),
    ),
    btn('Voltar ao resultado', onBack),
  ));
}
