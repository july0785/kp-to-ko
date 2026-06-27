import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('vendor dictionary loads and exposes DICTIONARY', () => {
  const raw = readFileSync(new URL('../vendor/cheongryu-dictionary.js', import.meta.url), 'utf8');
  const DICTIONARY = new Function(raw + '\nreturn DICTIONARY;')();
  assert.ok(DICTIONARY.loanwords['컴퓨터'], 'loanwords should contain 컴퓨터');
  assert.equal(DICTIONARY.loanwords['컴퓨터'], '콤퓨터');
});
