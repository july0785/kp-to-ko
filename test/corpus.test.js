import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createConverter } from '../src/index.js';

// 변환 후에도 남아있으면 안 되는 대표 조선어 표기들 (사전/규칙으로 처리되는 것 기준)
const KP_MARKERS = ['콤퓨터', '봉사기', '되였', '《', '》'];

test('corpus: known KP markers are reduced after conversion', async () => {
  const convert = await createConverter();
  const corpus = JSON.parse(readFileSync(new URL('../vendor/ko_kp.sample.json', import.meta.url), 'utf8'));
  let before = 0, after = 0;
  for (const v of Object.values(corpus)) {
    if (typeof v !== 'string') continue;
    for (const m of KP_MARKERS) {
      if (v.includes(m)) before++;
      if (convert(v).includes(m)) after++;
    }
  }
  assert.ok(before > 0, `corpus sample should contain some KP markers (before=${before})`);
  assert.ok(after < before, `expected fewer markers after conversion (before=${before}, after=${after})`);
});
