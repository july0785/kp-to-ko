import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReverse } from '../scripts/build-dict.mjs';

test('reverses simple word maps (조선어 -> 한국어)', () => {
  const DICT = { loanwords: { '컴퓨터': '콤퓨터', '인터넷': '인터네트' }, vocabulary: { '주택': '살림집' } };
  const { words } = buildReverse(DICT);
  assert.equal(words['콤퓨터'], '컴퓨터');
  assert.equal(words['인터네트'], '인터넷');
  assert.equal(words['살림집'], '주택');
});

test('detects 1:多 collisions and keeps first as default', () => {
  const DICT = { loanwords: { '색소폰': '쌕스폰', '섹소폰': '쌕스폰' } };
  const { words, conflicts } = buildReverse(DICT);
  assert.equal(words['쌕스폰'], '색소폰'); // first wins
  assert.deepEqual(conflicts['쌕스폰'].sort(), ['색소폰', '섹소폰']);
});

test('reverses ending rules (replacement -> pattern)', () => {
  const DICT = { ending_rules: { rules: [{ id: 'E001', pattern: '되어', replacement: '되여' }] } };
  const { endings } = buildReverse(DICT);
  assert.deepEqual(endings[0], { from: '되여', to: '되어', id: 'E001' });
});

test('skips identity mappings and non-strings', () => {
  const DICT = { vocabulary: { '같다': '같다', '_description': 'x' } };
  const { words } = buildReverse(DICT);
  assert.equal(words['같다'], undefined);
  assert.equal(words['x'], undefined);
});
