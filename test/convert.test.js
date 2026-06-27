import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createConverter } from '../dist/index.js';

test('converts KP loanwords/vocabulary to standard Korean', () => {
  const convert = createConverter();
  assert.equal(convert('콤퓨터'), '컴퓨터');
  assert.equal(convert('봉사기'), '서버');
  assert.equal(convert('살림집'), '주택');
  assert.equal(convert('인터네트'), '인터넷');
});

test('applies longest-match-first for overlapping keys', () => {
  const convert = createConverter();
  assert.equal(convert('콩크리트'), '콘크리트');
});

test('restores dueum, endings and punctuation in a full sentence', () => {
  const convert = createConverter();
  assert.equal(convert('높은 리상이 실현되였다'), '높은 이상이 실현되었다');
  assert.equal(convert('《콤퓨터》'), '"컴퓨터"');
});

test('dueum can be disabled via opts or converter options', () => {
  const convert = createConverter();
  assert.equal(convert('리상', { dueum: false }), '리상');
  assert.equal(convert('리상'), '이상');
  const noDueum = createConverter({ dueum: false });
  assert.equal(noDueum('리상'), '리상');
});

test('injected spacing function is applied (and can be skipped per call)', () => {
  const upcase = (t) => t.replaceAll(' ', '·'); // 주입 동작 확인용 더미 spacing
  const convert = createConverter({ spacing: upcase });
  assert.equal(convert('콤퓨터 봉사기'), '컴퓨터·서버');
  assert.equal(convert('콤퓨터 봉사기', { spacing: false }), '컴퓨터 서버');
});

test('does not over-apply dueum: loanwords and particles after punctuation are safe', () => {
  const convert = createConverter();
  // ㄹ초성 외래어는 사전 보호로 두음 미적용 (라지오→라디오, NOT 나디오)
  assert.equal(convert('라지오'), '라디오');
  // 닫는 따옴표 뒤 조사 '로'는 어두가 아니므로 유지 (NOT 노)
  assert.equal(convert('《콤퓨터》로'), '"컴퓨터"로');
});

test('leaves English / already-standard text untouched', () => {
  const convert = createConverter();
  assert.equal(convert('Minecraft 1.20'), 'Minecraft 1.20');
  assert.equal(convert(''), '');
});
