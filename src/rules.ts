// 조선어 → 표준 한국어 규칙 역변환 (사전 불필요, 결정적).

export interface EndingRule {
  from: string;
  to: string;
  id?: string;
}

// 조선어 문장부호 → 표준 한국어. 청류 punctuation 규칙의 역방향(소수라 하드코딩).
const PUNCT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['《', '"'], ['》', '"'],
  ['〈', "'"], ['〉', "'"],
];

export function restorePunctuation(text: string): string {
  let out = text;
  for (const [dpr, ko] of PUNCT_PAIRS) {
    out = out.split(dpr).join(ko);
  }
  return out;
}

export function restoreEndings(text: string, endings: readonly EndingRule[]): string {
  // 긴 from 우선 적용 (부분매칭 방지)
  const sorted = [...endings].sort((a, b) => b.from.length - a.from.length);
  let out = text;
  for (const { from, to } of sorted) {
    if (!from) continue;
    out = out.split(from).join(to);
  }
  return out;
}

// ── 두음법칙 복원 (조선어 → 한국어) ──
// 한국어에는 ㄹ로 시작하는 고유어가 없으므로, 어두 ㄹ초성 음절만 안전하게 복원한다.
// 리→이/려→여/류→유/례→예/료→요/랴→야 (이(y)계열), 그 외 라→나/로→노/락→낙/룡→용 등은 ㄴ계열.
// ㄴ초성(녀→여)은 '나/너/노래' 같은 고유어를 망가뜨리므로 일반규칙에서 제외(사전 처리에 맡김).
const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const N_JUNG = 21;
const N_JONG = 28;
const CHO_R = 5; // ㄹ
const CHO_N = 2; // ㄴ
const CHO_O = 11; // ㅇ
// ㅑ(2) ㅕ(6) ㅖ(7) ㅛ(12) ㅠ(17) ㅣ(20) → ㅇ계열로 복원
const Y_MEDIALS = new Set([2, 6, 7, 12, 17, 20]);

function isHangulSyllable(ch: string): boolean {
  const c = ch.charCodeAt(0);
  return c >= HANGUL_START && c <= HANGUL_END;
}

export function restoreDueum(text: string): string {
  // 어두 = 문장 시작 또는 공백 직후(= 어절의 첫 음절)만 변환한다.
  // 닫는 따옴표/문장부호 뒤(예: 》로)의 조사나, 사전이 보호한 자리표는 어두로 보지 않는다.
  let out = '';
  let atBoundary = true;
  for (const ch of text) {
    let emit = ch;
    if (atBoundary && isHangulSyllable(ch)) {
      const code = ch.charCodeAt(0) - HANGUL_START;
      const cho = Math.floor(code / (N_JUNG * N_JONG));
      const rest = code % (N_JUNG * N_JONG);
      const jung = Math.floor(rest / N_JONG);
      const jong = rest % N_JONG;
      if (cho === CHO_R) {
        const newCho = Y_MEDIALS.has(jung) ? CHO_O : CHO_N;
        emit = String.fromCharCode(HANGUL_START + (newCho * N_JUNG + jung) * N_JONG + jong);
      }
    }
    out += emit;
    atBoundary = /\s/.test(ch);
  }
  return out;
}
