import { readFileSync } from 'node:fs';
import { restorePunctuation, restoreEndings, restoreDueum } from './rules.js';

const data = JSON.parse(readFileSync(new URL('./dictionary.json', import.meta.url), 'utf8'));

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function compileWordReplacer(words) {
  // 키를 길이 내림차순 정렬 → 정규식 교체에서 longest-match 우선
  const keys = Object.keys(words).sort((a, b) => b.length - a.length);
  if (keys.length === 0) return (t) => t;
  const re = new RegExp(keys.map(escapeRegExp).join('|'), 'g');
  return (text) => text.replace(re, (m) => words[m] ?? m);
}

/**
 * 조선어→한국어 변환기 생성.
 * @param {{ kiwi?: boolean }} [options]
 * @returns {Promise<(text: string, opts?: { spacing?: boolean, dueum?: boolean }) => string>}
 */
export async function createConverter(options = {}) {
  const replaceWords = compileWordReplacer(data.words);
  const endings = data.endings || [];

  let applySpacing = null;
  if (options.kiwi) {
    const mod = await import('./spacing-kiwi.js');
    applySpacing = await mod.createSpacing();
  }

  return function convert(text, opts = {}) {
    if (typeof text !== 'string' || text.length === 0) return text;
    let out = text;
    out = replaceWords(out);             // 1. 단어 치환 (외래어·순화어·어휘·일부 두음 포함)
    out = restoreEndings(out, endings);  // 2. 어미 복원 (되여→되어 등)
    if (opts.dueum !== false) {
      out = restoreDueum(out);           // 3. 어두 두음법칙 복원 (리상→이상 등)
    }
    out = restorePunctuation(out);       // 4. 문장부호 복원 (《》→ "")
    if (applySpacing && opts.spacing !== false) {
      out = applySpacing(out);           // 5. (옵션) Kiwi 띄여쓰기 보정
    }
    return out;
  };
}
