// Semua gambar di galeri /dunia dan latar login harus ada. Jalankan: node tools/test-dunia-demo.mjs
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
const { DEMO, SLIDE } = await import("../js/dunia-demo.js");
const semua = [...DEMO.flatMap(g => g[1]), ...SLIDE];
const hilang = semua.filter(p => !existsSync(root + p.src.slice(2)));
assert.deepEqual(hilang, [], "gambar tidak ada");
assert.ok(semua.every(p => p.label && !/[<>]/.test(p.label)));
console.log(`dunia-demo ok: ${DEMO.flatMap(g => g[1]).length} peta`);
