import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateQuestions } from '../lib/validate.ts';

const data = JSON.parse(readFileSync(new URL('../data/questions.json', import.meta.url), 'utf8'));

test('questions.json é válido', () => {
  assert.deepEqual(validateQuestions(data), []);
});

test('7 perguntas por nível e 21 no total', () => {
  assert.equal(data.questions.length, 21);
  for (const lv of data.levels) {
    assert.equal(data.questions.filter((q: { level: string }) => q.level === lv.id).length, 7, lv.id);
  }
});

test('validador detecta problemas', () => {
  const bad = {
    levels: [{ id: 'a', name: 'A' }],
    questions: [
      { id: 'x', level: 'a', statement: 's', answer: 'sim', explanation: '', reference: 'http://x' },
      { id: 'x', level: 'zzz', statement: 's', answer: true, explanation: 'e', reference: 'https://x' },
    ],
  };
  const errors = validateQuestions(bad).join('\n');
  assert.match(errors, /booleano/);
  assert.match(errors, /explanation/);
  assert.match(errors, /https/);
  assert.match(errors, /duplicado/);
  assert.match(errors, /inexistente/);
});

test('validador não quebra com nível nulo', () => {
  const errors = validateQuestions({ levels: [null], questions: data.questions });
  assert.ok(errors.includes('Nível sem "id" ou "name".'));
});
