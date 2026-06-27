import { defineConfig } from 'tsup';

export default defineConfig([
  // core: 규칙기반 변환 (가볍고 동기적). 사전 JSON 인라인. UMD 포함.
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs', 'iife'],
    globalName: 'KpToKo',
    dts: true,
    clean: true,
    sourcemap: true,
    minify: true,
    outExtension({ format }) {
      if (format === 'esm') return { js: '.js' };
      if (format === 'cjs') return { js: '.cjs' };
      return { js: '.umd.js' }; // iife
    },
  },
  // kiwi 플러그인: 형태소분석 기반 띄여쓰기. Kiwi(kiwi-nlp)는 절대 번들에 넣지 않음(external).
  {
    entry: { kiwi: 'src/kiwi.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    clean: false,
    sourcemap: true,
    external: ['kiwi-nlp'],
    outExtension({ format }) {
      return { js: format === 'cjs' ? '.cjs' : '.js' };
    },
  },
]);
