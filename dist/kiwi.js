// src/kiwi.ts
async function loadKiwiBuilder() {
  const mod = await import("kiwi-nlp");
  const KiwiBuilder = mod.KiwiBuilder ?? mod.default?.KiwiBuilder;
  if (!KiwiBuilder) {
    throw new Error("kiwi-nlp not loadable in this environment (bundler/browser only)");
  }
  return KiwiBuilder;
}
async function resolveWasmPath() {
  const { createRequire } = await import("module");
  const require2 = createRequire(import.meta.url);
  return require2.resolve("kiwi-nlp/dist/kiwi-wasm.wasm");
}
async function loadModelFiles(modelDir) {
  const dir = modelDir ?? process.env.KP_TO_KO_KIWI_MODEL_DIR;
  if (!dir) {
    throw new Error("Kiwi model dir not set. Pass { modelDir } or set KP_TO_KO_KIWI_MODEL_DIR.");
  }
  const { readFileSync, readdirSync } = await import("fs");
  const files = {};
  for (const name of readdirSync(dir)) {
    files[name] = new Uint8Array(readFileSync(`${dir}/${name}`));
  }
  return files;
}
async function createKiwiSpacing(options = {}) {
  const KiwiBuilder = await loadKiwiBuilder();
  const builder = await KiwiBuilder.create(await resolveWasmPath());
  const kiwi = await builder.build({ modelFiles: await loadModelFiles(options.modelDir) });
  return function space(text) {
    const tokens = kiwi.tokenize(text);
    let out = "";
    let cursor = 0;
    for (const tk of tokens) {
      const end = tk.position + tk.length;
      if (tk.tag === "NNB" && out.length > 0 && !/\s$/.test(out) && text[tk.position - 1] !== " ") {
        out += " " + text.slice(tk.position, end);
      } else {
        out += text.slice(cursor, end);
      }
      cursor = end;
    }
    out += text.slice(cursor);
    return out;
  };
}
export {
  createKiwiSpacing
};
//# sourceMappingURL=kiwi.js.map