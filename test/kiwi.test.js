import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createConverter } from '../dist/index.js';

test('kiwi plugin: createKiwiSpacing produces an injectable spacing fn (skips w/o env)', async (t) => {
  let createKiwiSpacing;
  try {
    ({ createKiwiSpacing } = await import('../dist/kiwi.js'));
  } catch {
    t.skip('kiwi plugin not built/available');
    return;
  }
  let spacing;
  try {
    spacing = await createKiwiSpacing();
  } catch {
    t.skip('kiwi-nlp / model not available (bundler+model required)');
    return;
  }
  // 주입 후 core가 띄여쓰기를 적용해야 함
  const convert = createConverter({ spacing });
  assert.equal(convert('볼수 있다'), '볼 수 있다');
});
