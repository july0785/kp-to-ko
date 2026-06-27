# kp-to-ko

조선(DPR)식 한국어(문화어) 텍스트를 **표준 한국어**로 되돌리는 경량 변환기.

크롬 확장프로그램 [청류](한국어→조선어 변환기)의 변환 사전을 **역방향으로 재활용**해 만들었습니다.
조선어 → 표준 한국어까지만 다루며, 영어 번역은 범위 밖입니다(별도 단계 필요).

```
《콤퓨터》로 봉사기에 접속  →  "컴퓨터"로 서버에 접속
높은 리상이 실현되였다       →  높은 이상이 실현되었다
```

## 구조

- **core (`kp-to-ko`)** — 규칙기반 변환(사전 + 두음법칙 + 어미 + 문장부호). **가볍고 동기적.** 사전 데이터는 번들에 인라인.
- **kiwi 플러그인 (`kp-to-ko/kiwi`)** — 형태소분석 기반 띄여쓰기 보정. 무거워서 **선택적**으로 분리. Kiwi([`kiwi-nlp`](https://github.com/bab2min/Kiwi))는 **외부 의존성**(번들에 미포함).

## 설치 (npm)

```bash
npm install kp-to-ko
```

```js
import { createConverter } from 'kp-to-ko';

const convert = createConverter();           // 동기
convert('높은 리상이 실현되였다');           // → "높은 이상이 실현되었다"
convert('《콤퓨터》');                        // → "컴퓨터"

convert('리설주', { dueum: false });         // 어두 두음법칙 끄기(인명 보호)
```

## 웹페지에 직접 탑재 (`<script>` + CDN)

빌드도 번들러도 필요 없이 jsDelivr로 바로:

```html
<script src="https://cdn.jsdelivr.net/gh/<github-user>/kp-to-ko@v0.1.0/dist/index.umd.js"></script>
<script>
  const convert = KpToKo.createConverter();
  document.body.textContent = convert('《콤퓨터》로 봉사기에 접속');
</script>
```

전역 이름은 `KpToKo`. (GitHub에 태그를 달면 `@<tag>` 경로가 활성화됩니다.)

## 띄여쓰기 보정 (옵션 · Kiwi 플러그인)

띄여쓰기(`볼수→볼 수`)는 품사 정보가 필요해 형태소분석기 Kiwi를 씁니다. core에 **동기 함수로 주입**하는 구조:

```bash
npm install kiwi-nlp          # 선택적 — 띄여쓰기 쓸 때만
```

```js
import { createConverter } from 'kp-to-ko';
import { createKiwiSpacing } from 'kp-to-ko/kiwi';

const spacing = await createKiwiSpacing({ modelDir: './kiwi-model' });
const convert = createConverter({ spacing });
convert('할수 있다');         // → 할 수 있다
```

제약:
- `kiwi-nlp`(0.23.0)는 **번들러(vite/webpack)·브라우저 지향** 패키징이라 플레인 Node에서는 로드되지 않습니다.
- Kiwi **모델 파일**을 별도 제공해야 합니다. [bab2min/Kiwi 릴리스](https://github.com/bab2min/Kiwi/releases)의 `kiwi_model_*_base.tgz`를 풀어 `modelDir`(또는 환경변수 `KP_TO_KO_KIWI_MODEL_DIR`)로 지정.
- 미사용 시 띄여쓰기는 **건드리지 않습니다**(잘못 띄우는 것보다 원문 유지).

## 동작 순서 (core)

1. **사전 치환** — 조선어 단어 → 한국어 (외래어·순화어·기술용어·일반어휘). `콤퓨터→컴퓨터`, `봉사기→서버`, `살림집→주택`. (치환 결과는 이후 규칙에서 보호됨)
2. **어미 복원** — `되여→되어`, `되였→되었`.
3. **두음법칙 복원** — 어두(공백/문장시작) ㄹ초성만. `리상→이상`, `력사→역사`, `로동→노동`, `룡→용`.
4. **문장부호 복원** — `《》→ ""`, `〈〉→ ''`.
5. **(주입 시) 띄여쓰기 보정**.

## 한계

- 조선어 → 표준 한국어까지만. 영어 번역은 별도.
- **1:多 외래어**는 표준형 하나로만 복원(예: `쌕스폰→섹소폰`). 충돌 목록 [`data/conflicts.md`](data/conflicts.md).
- 청류 **일반 문화어 사전** 기반 — 특정 도메인 전용 조어(예: 게임 용어)는 미포함.
- 두음 복원은 어두 ㄹ초성만(공백/시작 뒤). 인명도 바뀔 수 있어 `{ dueum: false }` 제공. ㄴ초성 두음(녀자→여자)은 사전 처리에 한정.

## 빌드 / 사전 재생성

```bash
npm run build:dict   # vendor/cheongryu-dictionary.js → src/dictionary.json + data/conflicts.md
npm run build        # build:dict + tsup (dist/ 에 ESM·CJS·UMD·.d.ts)
npm test             # 빌드 후 node:test
```

`dist/`는 jsDelivr GH 경로를 위해 저장소에 커밋됩니다.

## 라이선스

- **코드**: [LGPL-3.0-or-later](LICENSE) (GPL-3.0 전문 [`GPL-3.0.txt`](GPL-3.0.txt)).
- **사전 데이터** (`src/dictionary.json`, `vendor/cheongryu-dictionary.js`): 코드와 **별도**. **사전에 한하여 무단 재배포 및 재사용 금지** / This dictionary only: unauthorized redistribution and reuse are prohibited / 本辞書に限り、無断での再配布および再使用を禁じます / 仅限本词典：禁止擅自再分发与再使用。

### Kiwi 라이선스

띄여쓰기 플러그인이 쓰는 [Kiwi](https://github.com/bab2min/Kiwi)(`kiwi-nlp`)는 **LGPL-2.1-or-later**입니다. 이 프로젝트와 충돌하지 않습니다:

- `kiwi-nlp`는 **외부 의존성(peer, optional)**으로 동적 import만 하며 **번들에 넣지 않습니다** → 사용자가 Kiwi를 교체 가능(LGPL 핵심 의무 충족).
- `<script>`/UMD로 쓸 땐 Kiwi를 사용자가 직접 로드해야 합니다(플러그인 UMD에 Kiwi를 박지 않음).
- 이 프로젝트 코드도 LGPL이라 약카피레프트끼리 호환되며, Kiwi 사용 시 LGPL 고지만 함께 배포하면 됩니다.
