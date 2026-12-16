import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSeed } from '../lib/seed.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n', '\n');

test('seed.sql está em dia com questions.json', () => {
  assert.equal(read('../supabase/seed.sql'), buildSeed(JSON.parse(read('../data/questions.json'))));
});

test('seed escapa aspas simples', () => {
  const sql = buildSeed({
    levels: [{ id: 'a', name: 'A' }],
    questions: [{ id: 'q', level: 'a', statement: "d'água", answer: true, explanation: 'e', reference: 'https://x' }],
  });
  assert.ok(sql.includes("'d''água'"));
});
