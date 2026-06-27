import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const WORD_CATEGORIES = ['loanwords', 'purified', 'technical', 'vocabulary', 'joseon_style', 'dueum_words'];

/**
 * 청류 DICTIONARY 객체 → { words: {조선어:한국어}, endings: [{from,to,id}], conflicts: {조선어:[후보]} }
 */
export function buildReverse(DICTIONARY) {
  const words = {};
  const conflicts = {};

  for (const cat of WORD_CATEGORIES) {
    const map = DICTIONARY[cat];
    if (!map || typeof map !== 'object') continue;
    for (const [ko, dpr] of Object.entries(map)) {
      if (typeof dpr !== 'string' || typeof ko !== 'string') continue;
      if (ko.startsWith('_') || ko === dpr) continue;
      if (words[dpr] && words[dpr] !== ko) {
        if (!conflicts[dpr]) conflicts[dpr] = [words[dpr]];
        if (!conflicts[dpr].includes(ko)) conflicts[dpr].push(ko);
      } else if (!words[dpr]) {
        words[dpr] = ko;
      }
    }
  }

  const endings = ((DICTIONARY.ending_rules && DICTIONARY.ending_rules.rules) || [])
    .filter(r => typeof r.pattern === 'string' && typeof r.replacement === 'string' && r.pattern !== r.replacement)
    .map(r => ({ from: r.replacement, to: r.pattern, id: r.id }));

  return { words, endings, conflicts };
}

export function loadCheongryuDict(jsPath) {
  const raw = readFileSync(jsPath, 'utf8');
  return new Function(raw + '\nreturn DICTIONARY;')();
}

// CLI 실행부 (테스트 import 시에는 실행 안 됨)
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const srcPath = new URL('../vendor/cheongryu-dictionary.js', import.meta.url);
  const DICT = loadCheongryuDict(srcPath);
  const { words, endings, conflicts } = buildReverse(DICT);

  mkdirSync(new URL('../src/', import.meta.url), { recursive: true });
  mkdirSync(new URL('../data/', import.meta.url), { recursive: true });

  const _notice = {
    ko: '사전에 한하여 무단 재배포 및 재사용 금지',
    en: 'This dictionary only: unauthorized redistribution and reuse are prohibited.',
    ja: '本辞書に限り、無断での再配布および再使用を禁じます。',
    zh: '仅限本词典：禁止擅自再分发与再使用。',
  };

  writeFileSync(
    new URL('../src/dictionary.json', import.meta.url),
    JSON.stringify({ _notice, words, endings }, null, 0)
  );

  const conflictKeys = Object.keys(conflicts).sort();
  let md = `# 1:多 충돌 목록\n\n조선어 1단어가 한국어 여러 단어에서 왔음. **굵게**가 현재 기본값(첫 번째). 바꾸려면 build 후 수동 편집하거나 우선순위 카테고리 조정.\n\n`;
  for (const k of conflictKeys) {
    const cands = conflicts[k];
    md += `- \`${k}\` → **${cands[0]}** | ${cands.slice(1).join(', ')}\n`;
  }
  writeFileSync(new URL('../data/conflicts.md', import.meta.url), md);

  console.log(`words: ${Object.keys(words).length}, endings: ${endings.length}, conflicts: ${conflictKeys.length}`);
}
