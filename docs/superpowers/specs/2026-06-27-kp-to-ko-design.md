# kp-to-ko — 설계 문서

작성일: 2026-06-27
상태: 승인됨 (설계 v2)

## 한 줄 요약

조선(DPR)식 한국어(문화어) 텍스트를 **표준 한국어(SK)** 로 되돌리는 경량 JS 라이브러리.
청류(한국어→조선어 변환기)의 사전을 **뒤집어** 재활용한다. 영어 번역은 범위 밖(별도 단계).

## 배경 / 동기

- 청류 = 한국어(남) → 조선어(문화어) 변환 크롬 확장프로그램.
  - 구성: `dictionary.js`(단어 매핑) + `converter.js`(두음법칙·사이시옷·어미·띄여쓰기 규칙엔진) + Kiwi WASM(형태소 분석).
  - 기준 소스: `청류 프로젝트 파일/확장프로그램 (다국어)` v1.4.0 (최신).
- 요청: Cullin이 EPG(편성표) 데이터에 쓸 **조선어→한국어(반대 방향)** 변환기를 원함.
  - 청류 엔진은 정방향(SK→DPR)이라 그대로는 못 씀 → 역방향 전용 도구가 필요.
- 청류에서 만든 자산을 재활용하되, 불필요한 확장프로그램 요소를 떼고 **가볍고 독립적인** 라이브러리로 깃헙 공개.

## 핵심 통찰 — 역방향이 정방향보다 단순하다

청류 정방향은 동음이의어를 문맥으로 골라야 한다. 예) `이상`은 異常/以上/理想에 따라 `이상`을 유지할지 `리상`으로 바꿀지 결정해야 해서 `converter.js` 296~357행에 문맥 보호 규칙이 수십 줄 있다.

역방향(DPR→SK)은 이 복잡성이 **통째로 불필요**하다.

- `리상`은 표준 한국어에 없는 표기 → 보이는 족족 `이상`으로 복원.
- `살림집 → 주택` 도 무조건 치환 (정방향의 복합어 보호 로직은 불필요).

즉 두음법칙·순화어·어휘·조선체 카테고리는 **거의 깔끔한 1:1 무조건 치환**으로 역변환된다.
유일하게 모호한 건 외래어의 1:多 충돌(예: `색소폰`·`섹소폰` 둘 다 → `쌕스폰`)뿐이며, 이건 표준형 하나를 선택해 확정한다.

## 결과물 형태

npm 패키지 `kp-to-ko`(가칭). 핵심은 **`dictionary.json`(데이터) + Kiwi 기반 `convert()`**.
두 가지 사용 경로:

1. `import { createConverter } from 'kp-to-ko'` → 코드에서 호출.
2. `dictionary.json`만 떼어 다른 언어(파이썬 등)로 포팅 (Kiwi는 파이썬판 `kiwipiepy` 존재).

## 프로젝트 구조

```
kp-to-ko/
├─ package.json            # ESM + CJS
├─ README.md               # 사용법 + 한계 명시
├─ src/
│  ├─ index.js             # 공개 API: createConverter() → convert(text, options)
│  ├─ dictionary.json      # KP→KO 사전 (뒤집기로 생성된 산출물)
│  ├─ rules.js             # 규칙 역변환 (두음법칙 복원·문장부호 등, 무조건 치환)
│  └─ kiwi/                # Kiwi WASM (토큰화·띄여쓰기)
├─ scripts/
│  └─ build-dict.mjs       # 청류 dictionary.js → dictionary.json 뒤집기 + 충돌 리포트
├─ data/
│  └─ conflicts.md         # 1:多 충돌(외래어 위주) 수동 확정 목록 (build가 생성)
└─ test/
   └─ convert.test.js      # 골든 테스트
```

## 공개 API

Kiwi 로드가 비동기라 init 후 동기 호출 패턴:

```js
import { createConverter } from 'kp-to-ko';

const convert = await createConverter();      // Kiwi WASM 1회 로드
convert("리상적인 콤퓨터로 봉사기에 접속하라");
// → "이상적인 컴퓨터로 서버에 접속하라"

convert(text, { spacing: false, protectEnglish: true });
```

옵션(초안):
- `spacing`(기본 true): Kiwi 기반 띄여쓰기 보정 on/off.
- `protectEnglish`(기본 true): 영어/브랜드 토큰 보호(Minecraft 등).

## convert 파이프라인 (KP → 표준 한국어)

1. 고유명사/영어 토큰 보호 (Minecraft 등 잠금).
2. Kiwi 토큰화 → 단어 경계 파악.
3. 사전 치환 (KP 단어 → KO, 긴 단어 우선).
4. 두음법칙 복원 (리상→이상, 락하→낙하, 룡→용) — **무조건**.
5. 외래어 표기 복원 (콤퓨터→컴퓨터, 인터네트→인터넷).
6. 문장부호 복원 (《》→ "" 등).
7. Kiwi 기반 띄여쓰기 보정.

## 사전 생성 전략 (뒤집기 + 수정)

- `build-dict.mjs`가 청류 `dictionary.js`의 단어맵(loanwords/purified/technical/vocabulary/joseon_style)을 읽어 key↔value 뒤집기.
- 두음/순화어/어휘/조선체 → 거의 1:1 (정방향 전용 문맥보호는 폐기).
- **1:多 충돌(주로 외래어)**: 자동으론 표준형 하나를 기본값으로, 나머지는 `data/conflicts.md`에 기록 → 사용자가 검토·확정.
- `dueum_words`/`ending_rules`/`spacing_rules`/`punctuation`은 사전이 아니라 `rules.js`에서 규칙으로 역변환.

## 범위 / 한계

- KP 한국어 → 표준 한국어(SK)까지만. **영어 번역은 범위 밖** (Cullin이 SK→EN을 별도 API로).
- 1:多 외래어는 표준형으로만 복원(완벽 원복 불가).
- 띄여쓰기는 best-effort.
- 이름/라벨은 국제 청중용으로 "Korean" 표기 사용 (변종 라벨: *DPRK/Munhwaeo Korean → Standard Korean*).

## 테스트 전략

- `조선어 번역 프로젝트 파일/ko_kp.json`(조선어 마인크래프트 코퍼스)에서 샘플을 뽑아 골든 테스트(입력 KP → 기대 KO).
- 1:多 충돌 케이스 회귀 테스트.

## 미해결 / 구현 시 확인할 점

- Kiwi WASM을 크롬 확장 샌드박스가 아닌 **Node/브라우저 독립 환경**에서 로드하는 방법 (npm Kiwi WASM 바인딩 조사 필요).
- 패키지 최종 이름 확정 (`kp-to-ko` 가칭).
- 깃헙 배포: 현재 `gh` 미설치 — 설치 또는 수동 repo 생성 + git push.
