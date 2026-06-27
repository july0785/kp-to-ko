"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/kiwi.ts
var kiwi_exports = {};
__export(kiwi_exports, {
  createKiwiSpacing: () => createKiwiSpacing
});
module.exports = __toCommonJS(kiwi_exports);
var import_meta = {};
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
  const require2 = createRequire(import_meta.url);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createKiwiSpacing
});
//# sourceMappingURL=kiwi.cjs.map