import { test } from 'node:test';
import assert from 'node:assert/strict';

test('kiwi spacing splits dependent nouns (볼수 -> 볼 수)', async (t) => {
  let createSpacing;
  try {
    ({ createSpacing } = await import('../src/spacing-kiwi.js'));
  } catch {
    t.skip('kiwi-nlp not installed');
    return;
  }
  let space;
  try {
    space = await createSpacing();
  } catch {
    t.skip('kiwi model not available (set KP_TO_KO_KIWI_MODEL_DIR)');
    return;
  }
  assert.equal(space('볼수 있다'), '볼 수 있다');
});
