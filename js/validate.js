// Validação do banco de perguntas. Retorna uma lista de mensagens de erro (vazia = válido).

export function validateQuestions(data) {
  const errors = [];
  if (!data || typeof data !== 'object') return ['Arquivo de perguntas inválido.'];
  if (!Array.isArray(data.levels) || data.levels.length === 0) errors.push('"levels" ausente ou vazio.');
  if (!Array.isArray(data.questions) || data.questions.length === 0) errors.push('"questions" ausente ou vazio.');
  if (errors.length) return errors;

  const levelIds = new Set();
  for (const lv of data.levels) {
    if (!lv?.id || !lv?.name) errors.push('Nível sem "id" ou "name".');
    else if (levelIds.has(lv.id)) errors.push(`Nível duplicado: ${lv.id}`);
    if (lv?.id) levelIds.add(lv.id);
  }

  const seen = new Set();
  for (const q of data.questions) {
    const tag = q && q.id ? q.id : '(sem id)';
    if (!q || !q.id) errors.push('Pergunta sem "id".');
    else if (seen.has(q.id)) errors.push(`id duplicado: ${q.id}`);
    else seen.add(q.id);
    if (!levelIds.has(q?.level)) errors.push(`${tag}: nível inexistente "${q?.level}".`);
    if (typeof q?.statement !== 'string' || !q.statement.trim()) errors.push(`${tag}: "statement" vazio.`);
    if (typeof q?.answer !== 'boolean') errors.push(`${tag}: "answer" deve ser booleano.`);
    if (typeof q?.explanation !== 'string' || !q.explanation.trim()) errors.push(`${tag}: "explanation" vazia.`);
    if (typeof q?.reference !== 'string' || !/^https:\/\//.test(q.reference)) errors.push(`${tag}: "reference" deve ser uma URL https.`);
  }

  for (const id of levelIds) {
    if (!data.questions.some((q) => q?.level === id)) errors.push(`Nível sem perguntas: ${id}`);
  }
  return errors;
}
