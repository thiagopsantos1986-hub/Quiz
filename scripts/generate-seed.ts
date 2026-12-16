import { readFileSync, writeFileSync } from 'node:fs';
import { buildSeed } from '../lib/seed.ts';

const data = JSON.parse(readFileSync(new URL('../data/questions.json', import.meta.url), 'utf8'));
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), buildSeed(data));
console.log('supabase/seed.sql atualizado.');
