import { restorePunctuation, restoreEndings, restoreDueum, type EndingRule } from './rules.js';
import dictionary from './dictionary.json';

// 규칙 유틸도 공개 (개별 사용·테스트용)
export { restorePunctuation, restoreEndings, restoreDueum } from './rules.js';
export type { EndingRule } from './rules.js';

/** 띄여쓰기 보정 함수. core는 동기적이므로 외부(예: kiwi 플러그인)에서 동기 함수를 주입받는다. */
export type SpacingFn = (text: string) => string;

export interface ConverterOptions {
  /** 어두 두음법칙 복원 기본값 (리상→이상). 기본 true. */
  dueum?: boolean;
  /** 띄여쓰기 보정 함수(예: kp-to-ko/kiwi의 createKiwiSpacing 결과). 미주입 시 띄여쓰기 미변환. */
  spacing?: SpacingFn;
}

export interface ConvertOptions {
  /** 이 호출에서 두음법칙 복원 끄기. */
  dueum?: boolean;
  /** 이 호출에서 띄여쓰기 보정 끄기. */
  spacing?: boolean;
}

interface Dictionary {
  words: Record<string, string>;
  endings: EndingRule[];
}

const data = dictionary as unknown as Dictionary;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PH_OPEN = '￼';
const PH_CLOSE = '�';
const PH_RE = /￼(\d+)�/g;

interface WordReplacer {
  /** 사전 단어를 자리표(placeholder)로 치환하고, 자리표→한국어 매핑을 모은다. */
  protect(text: string, spans: string[]): string;
}

function compileWordReplacer(words: Record<string, string>): WordReplacer {
  // 키를 길이 내림차순 정렬 → longest-match 우선
  const keys = Object.keys(words).sort((a, b) => b.length - a.length);
  const re = keys.length === 0 ? null : new RegExp(keys.map(escapeRegExp).join('|'), 'g');
  return {
    protect(text, spans) {
      if (!re) return text;
      return text.replace(re, (m) => {
        const idx = spans.length;
        spans.push(words[m] ?? m);
        return `${PH_OPEN}${idx}${PH_CLOSE}`;
      });
    },
  };
}

/**
 * 조선어(문화어)→표준 한국어 변환기 생성 (동기, 경량 core).
 * 띄여쓰기 보정이 필요하면 `options.spacing`에 동기 함수를 주입한다(kp-to-ko/kiwi 참고).
 */
export function createConverter(options: ConverterOptions = {}): (text: string, opts?: ConvertOptions) => string {
  const replacer = compileWordReplacer(data.words);
  const endings = data.endings ?? [];
  const dueumDefault = options.dueum !== false;
  const spacingFn = options.spacing;

  return function convert(text: string, opts: ConvertOptions = {}): string {
    if (typeof text !== 'string' || text.length === 0) return text;
    const spans: string[] = [];
    let out = replacer.protect(text, spans); // 1. 단어 치환(자리표로 보호: 두음 등 후속규칙이 못 건드리게)
    out = restoreEndings(out, endings); // 2. 어미 복원 (되여→되어)
    const dueum = opts.dueum ?? dueumDefault;
    if (dueum) out = restoreDueum(out); // 3. 어두 두음법칙 복원 (리상→이상; 보호된 외래어는 제외)
    out = restorePunctuation(out); // 4. 문장부호 복원 (《》→ "")
    out = out.replace(PH_RE, (_, i) => spans[Number(i)] ?? ''); // 5. 자리표 복원
    if (spacingFn && opts.spacing !== false) out = spacingFn(out); // 6. (주입 시) 띄여쓰기
    return out;
  };
}
