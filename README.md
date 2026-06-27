# kp-to-ko

조선(DPR)식 한국어(문화어) 텍스트를 **표준 한국어**로 되돌리는 경량 변환기.

크롬 확장프로그램 [청류](한국어→조선어 변환기)의 변환 사전을 **역방향으로 재활용**해 만들었습니다.
조선어 → 표준 한국어까지만 다루며, 영어 번역은 범위 밖입니다(별도 단계 필요).

```
《콤퓨터》가 실현되였다  →  "컴퓨터"가 실현되었다
높은 리상이 실현되였다   →  높은 이상이 실현되었다
이 봉사기에 접속하라      →  이 서버에 접속하라
```

## 설치

```bash
npm install kp-to-ko
```

## 사용

```js
import { createConverter } from 'kp-to-ko';

const convert = await createConverter();
convert('높은 리상이 실현되였다'); // → "높은 이상이 실현되었다"
convert('《콤퓨터》');             // → "컴퓨터"

// 옵션
convert(text, { dueum: false });   // 어두 두음법칙 복원 끄기(인명 보호용)
```

`convert`는 동기 함수이지만, 생성자(`createConverter`)는 비동기입니다(Kiwi 옵션 로딩 때문).

## 동작 순서

1. **사전 치환** — 조선어 단어 → 한국어 (외래어·순화어·기술용어·일반어휘 포함). 예: `콤퓨터→컴퓨터`, `봉사기→서버`, `살림집→주택`.
2. **어미 복원** — `되여→되어`, `되였→되었`.
3. **두음법칙 복원** — 어두 ㄹ초성 음절을 표준형으로. `리상→이상`, `력사→역사`, `로동→노동`, `류행→유행`, `룡→용`. (한국어엔 ㄹ로 시작하는 고유어가 없어 안전)
4. **문장부호 복원** — `《》→ ""`, `〈〉→ ''`.
5. **(옵션) 띄여쓰기 보정** — Kiwi 형태소 분석 기반. 아래 참고.

## Kiwi 띄여쓰기 (옵션 · 실험적)

띄여쓰기 보정(`볼수→볼 수` 등)은 품사 정보가 필요해 형태소 분석기 [Kiwi](https://github.com/bab2min/Kiwi)(`kiwi-nlp`)를 씁니다.

```js
const convert = await createConverter({ kiwi: true });
```

제약:
- `kiwi-nlp`(0.23.0)는 **번들러(vite/webpack)·브라우저 환경 전용** 패키징이라 플레인 Node에서는 로드되지 않습니다(이 경우 띄여쓰기 보정은 자동으로 건너뜁니다).
- Kiwi **모델 파일**을 별도로 제공해야 합니다. [bab2min/Kiwi 릴리스](https://github.com/bab2min/Kiwi/releases)의 `kiwi_model_*_base.tgz`를 풀어 그 디렉터리를 환경변수 `KP_TO_KO_KIWI_MODEL_DIR`로 지정하세요.
- Kiwi 미사용 시 띄여쓰기는 **건드리지 않습니다**(잘못 띄우는 것보다 원문 유지).

## 한계

- 조선어 → 표준 한국어까지만. 영어 번역은 별도.
- **1:多 외래어**는 표준형 하나로만 복원합니다(예: `쌕스폰→섹소폰`). 충돌 목록은 [`data/conflicts.md`](data/conflicts.md) 참고, 필요시 직접 조정.
- 청류의 **일반 문화어 사전** 기반이라, 특정 도메인 전용 조어(예: 게임 용어 `블로크`)는 포함되지 않을 수 있습니다.
- 어두 ㄹ초성 두음 복원은 **인명/고유명사**(리설주 등)도 바꿀 수 있습니다. 필요시 `{ dueum: false }`.

## 사전 다시 빌드

청류 사전을 갱신했을 때:

```bash
# vendor/cheongryu-dictionary.js 를 새 dictionary.js 로 교체 후
npm run build:dict   # → src/dictionary.json, data/conflicts.md 재생성
```

## 라이선스

- **코드**: [LGPL-3.0-or-later](LICENSE) (GPL-3.0 전문은 [`GPL-3.0.txt`](GPL-3.0.txt)).
- **사전 데이터** (`src/dictionary.json`, `vendor/cheongryu-dictionary.js`): 코드와 **별도**. **사전에 한하여 무단 재배포 및 재사용 금지** / This dictionary only: unauthorized redistribution and reuse are prohibited / 本辞書に限り、無断での再配布および再使用を禁じます / 仅限本词典：禁止擅自再分发与再使用。

### Kiwi 라이선스에 대하여

띄여쓰기 옵션이 쓰는 [Kiwi](https://github.com/bab2min/Kiwi)(`kiwi-nlp`)는 **LGPL-2.1-or-later**입니다. 이 프로젝트와 충돌하지 않습니다:

- `kiwi-nlp`는 **선택적(optional) 별도 패키지**로 동적 import만 하며, 소스를 복사·정적링크하지 않습니다(LGPL의 라이브러리 사용 조건 충족 — 사용자가 Kiwi를 교체 가능).
- 게다가 이 프로젝트 코드도 LGPL(-3.0)이라 약카피레프트끼리 호환됩니다. LGPL은 GPL과 달리 의존하는 쪽 코드를 강제로 같은 라이선스로 만들지 않습니다.
- Kiwi를 쓸 경우 배포물에 Kiwi가 LGPL임을 고지하면 됩니다.
