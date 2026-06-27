import { test } from 'node:test';
import assert from 'node:assert/strict';
import { restorePunctuation, restoreEndings, restoreDueum } from '../dist/index.js';

test('restores DPRK quotation marks to standard', () => {
  assert.equal(restorePunctuation('그는 《안녕》이라 말했다'), '그는 "안녕"이라 말했다');
  assert.equal(restorePunctuation('〈강조〉'), "'강조'");
});

test('restoreEndings replaces 되여 -> 되어', () => {
  const endings = [{ from: '되여', to: '되어', id: 'E001' }];
  assert.equal(restoreEndings('실행되여서', endings), '실행되어서');
});

test('restoreEndings applies longest match first', () => {
  const endings = [
    { from: '되여', to: '되어', id: 'E001' },
    { from: '되였', to: '되었', id: 'E002' },
  ];
  assert.equal(restoreEndings('완료되였다', endings), '완료되었다');
});

test('restoreDueum: word-initial ㄹ restored (리상->이상, 력사->역사, 로동->노동, 류행->유행, 락원->낙원, 룡->용)', () => {
  assert.equal(restoreDueum('리상'), '이상');
  assert.equal(restoreDueum('력사'), '역사');
  assert.equal(restoreDueum('로동'), '노동');
  assert.equal(restoreDueum('류행'), '유행');
  assert.equal(restoreDueum('락원'), '낙원');
  assert.equal(restoreDueum('룡'), '용');
});

test('restoreDueum: mid-word ㄹ is preserved (실력 stays)', () => {
  assert.equal(restoreDueum('실력'), '실력');
  assert.equal(restoreDueum('전기료'), '전기료');
});

test('restoreDueum: applies after spaces/start only (not after punctuation)', () => {
  assert.equal(restoreDueum('높은 리상을 가지고'), '높은 이상을 가지고');
  assert.equal(restoreDueum('위대한 로동'), '위대한 노동');
  // 따옴표/문장부호 뒤는 어두로 보지 않음 → 유지 (조사 오변환 방지)
  assert.equal(restoreDueum('《로동》'), '《로동》');
});
