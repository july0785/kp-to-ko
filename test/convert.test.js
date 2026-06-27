import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createConverter } from '../src/index.js';

test('converts KP loanwords/vocabulary to standard Korean', async () => {
  const convert = await createConverter();
  assert.equal(convert('콤퓨터'), '컴퓨터');
  assert.equal(convert('봉사기'), '서버');
  assert.equal(convert('살림집'), '주택');
  assert.equal(convert('인터네트'), '인터넷');
});

test('applies longest-match-first for overlapping keys', async () => {
  const convert = await createConverter();
  assert.equal(convert('콩크리트'), '콘크리트');
});

test('restores dueum, endings and punctuation in a full sentence', async () => {
  const convert = await createConverter();
  assert.equal(convert('높은 리상이 실현되였다'), '높은 이상이 실현되었다');
  assert.equal(convert('《콤퓨터》'), '"컴퓨터"');
});

test('dueum can be disabled via opts', async () => {
  const convert = await createConverter();
  assert.equal(convert('리상', { dueum: false }), '리상');
  assert.equal(convert('리상'), '이상');
});

test('leaves English / already-standard text untouched', async () => {
  const convert = await createConverter();
  assert.equal(convert('Minecraft 1.20'), 'Minecraft 1.20');
  assert.equal(convert(''), '');
});
