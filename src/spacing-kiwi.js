// NOTE: kiwi-nlp(0.23.0)는 번들러/브라우저용으로 패키징되어 있어 플레인 Node에서는
// import 자체가 실패한다(ESM 문법 + type:module 미선언). 그래서 동적 import로 감싸고,
// 로드 불가 환경에서는 호출부(createConverter)가 graceful skip 한다.
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

async function loadKiwiBuilder() {
  const mod = await import('kiwi-nlp');
  return mod.KiwiBuilder ?? mod.default?.KiwiBuilder;
}

// kiwi-nlp 설치 경로의 wasm 위치
function resolveWasmPath() {
  return require.resolve('kiwi-nlp/dist/kiwi-wasm.wasm');
}

// 모델 파일 로더: 환경변수 KP_TO_KO_KIWI_MODEL_DIR 디렉터리에서 모델 파일들을 읽는다.
// 모델은 bab2min/Kiwi 릴리스의 kiwi_model_*_base.tgz 를 풀어 제공한다.
function loadModelFiles() {
  const dir = process.env.KP_TO_KO_KIWI_MODEL_DIR;
  if (!dir) {
    throw new Error('Kiwi model dir not set. Set KP_TO_KO_KIWI_MODEL_DIR to the extracted Kiwi model directory.');
  }
  const files = {};
  for (const name of readdirSync(dir)) {
    files[name] = new Uint8Array(readFileSync(`${dir}/${name}`));
  }
  return files;
}

/**
 * Kiwi 토큰 기반 띄여쓰기 보정 함수 생성.
 * 의존명사(NNB: 수/것/때/줄 등) 앞에 공백을 넣어 표준 띄여쓰기로 복원한다.
 * 모델/패키지 미제공 시 호출부에서 graceful skip 한다.
 * @returns {Promise<(text:string)=>string>}
 */
export async function createSpacing() {
  const KiwiBuilder = await loadKiwiBuilder();
  if (!KiwiBuilder) throw new Error('kiwi-nlp not loadable in this environment (bundler/browser only)');
  const builder = await KiwiBuilder.create(resolveWasmPath());
  const kiwi = await builder.build({ modelFiles: loadModelFiles() });

  return function space(text) {
    const tokens = kiwi.tokenize(text);
    let out = '';
    let cursor = 0;
    for (const tk of tokens) {
      const end = tk.position + tk.length;
      if (tk.tag === 'NNB' && out.length > 0 && !/\s$/.test(out) && text[tk.position - 1] !== ' ') {
        out += ' ' + text.slice(tk.position, end);
      } else {
        out += text.slice(cursor, end);
      }
      cursor = end;
    }
    out += text.slice(cursor);
    return out;
  };
}
