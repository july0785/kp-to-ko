// kp-to-ko/kiwi — 형태소분석(Kiwi) 기반 띄여쓰기 보정 플러그인.
//
// Kiwi(kiwi-nlp, LGPL-2.1-or-later)는 외부 의존성으로만 사용하며 번들에 포함하지 않는다.
// core(`kp-to-ko`)는 이 모듈을 import하지 않으므로, Kiwi가 필요 없는 사용자는 core만 받으면 된다.
//
// 사용:
//   import { createConverter } from 'kp-to-ko';
//   import { createKiwiSpacing } from 'kp-to-ko/kiwi';
//   const spacing = await createKiwiSpacing({ modelDir });
//   const convert = createConverter({ spacing });

export interface KiwiSpacingOptions {
  /**
   * Kiwi 모델 디렉터리. bab2min/Kiwi 릴리스의 kiwi_model_*_base.tgz 를 푼 경로.
   * 미지정 시 환경변수 KP_TO_KO_KIWI_MODEL_DIR 사용.
   */
  modelDir?: string;
}

export type SpacingFn = (text: string) => string;

// kiwi-nlp는 번들러/브라우저 지향 패키징이라 동적 import로 감싼다(플레인 Node에선 로드 실패).
async function loadKiwiBuilder(): Promise<any> {
  const mod: any = await import('kiwi-nlp');
  const KiwiBuilder = mod.KiwiBuilder ?? mod.default?.KiwiBuilder;
  if (!KiwiBuilder) {
    throw new Error('kiwi-nlp not loadable in this environment (bundler/browser only)');
  }
  return KiwiBuilder;
}

async function resolveWasmPath(): Promise<string> {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  return require.resolve('kiwi-nlp/dist/kiwi-wasm.wasm');
}

async function loadModelFiles(modelDir?: string): Promise<Record<string, Uint8Array>> {
  const dir = modelDir ?? process.env.KP_TO_KO_KIWI_MODEL_DIR;
  if (!dir) {
    throw new Error('Kiwi model dir not set. Pass { modelDir } or set KP_TO_KO_KIWI_MODEL_DIR.');
  }
  const { readFileSync, readdirSync } = await import('node:fs');
  const files: Record<string, Uint8Array> = {};
  for (const name of readdirSync(dir)) {
    files[name] = new Uint8Array(readFileSync(`${dir}/${name}`));
  }
  return files;
}

/**
 * Kiwi 토큰 기반 띄여쓰기 보정 함수 생성.
 * 의존명사(NNB: 수/것/때/줄 등) 앞에 공백을 넣어 표준 띄여쓰기로 복원한다.
 */
export async function createKiwiSpacing(options: KiwiSpacingOptions = {}): Promise<SpacingFn> {
  const KiwiBuilder = await loadKiwiBuilder();
  const builder = await KiwiBuilder.create(await resolveWasmPath());
  const kiwi = await builder.build({ modelFiles: await loadModelFiles(options.modelDir) });

  return function space(text: string): string {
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
