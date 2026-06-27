// 조선어 문장부호 → 표준 한국어. 청류 punctuation 규칙의 역방향(소수라 하드코딩).
const PUNCT_PAIRS = [
  ['《', '"'], ['》', '"'],
  ['〈', "'"], ['〉', "'"],
];

export function restorePunctuation(text) {
  let out = text;
  for (const [dpr, ko] of PUNCT_PAIRS) {
    out = out.split(dpr).join(ko);
  }
  return out;
}

export function restoreEndings(text, endings) {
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
// 한국어에는 ㄹ로 시작하는 고유어가 없으므로, 어두(ㄹ초성) 음절만 안전하게 복원한다.
// 리→이/려→여/류→유/례→예/료→요/랴→야 (이(y)계열), 그 외 라→나/로→노/락→낙/룡→용 등은 ㄴ계열.
// ㄴ초성(녀→여)은 '나/너/노래' 같은 고유어를 망가뜨리므로 일반규칙에서 제외(사전 처리에 맡김).
const HANGUL_START = 0xAC00, HANGUL_END = 0xD7A3;
const N_JUNG = 21, N_JONG = 28;
const CHO_R = 5, CHO_N = 2, CHO_O = 11; // ㄹ, ㄴ, ㅇ
// ㅑ(2) ㅕ(6) ㅖ(7) ㅛ(12) ㅠ(17) ㅣ(20) → ㅇ계열로 복원
const Y_MEDIALS = new Set([2, 6, 7, 12, 17, 20]);

function isHangulSyllable(ch) {
  const c = ch.charCodeAt(0);
  return c >= HANGUL_START && c <= HANGUL_END;
}

export function restoreDueum(text) {
  let out = '';
  let prevHangul = false;
  for (const ch of text) {
    if (isHangulSyllable(ch)) {
      if (!prevHangul) {
        const code = ch.charCodeAt(0) - HANGUL_START;
        const cho = Math.floor(code / (N_JUNG * N_JONG));
        const rest = code % (N_JUNG * N_JONG);
        const jung = Math.floor(rest / N_JONG);
        const jong = rest % N_JONG;
        if (cho === CHO_R) {
          const newCho = Y_MEDIALS.has(jung) ? CHO_O : CHO_N;
          out += String.fromCharCode(HANGUL_START + (newCho * N_JUNG + jung) * N_JONG + jong);
          prevHangul = true;
          continue;
        }
      }
      out += ch;
      prevHangul = true;
    } else {
      out += ch;
      prevHangul = false;
    }
  }
  return out;
}
