// Tes kecil js/minta-wa.js: normalisasi nomor + kapan ditanya. Jalankan: node tools/test-minta-wa.mjs
import assert from "node:assert/strict";
const ls = new Map();
globalThis.localStorage = { getItem: k => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v)) };
let dibuka = 0;
globalThis.document = { getElementById: () => null, createElement: () => { dibuka++; throw new Error("modal"); } };
const { normWa, mintaWa } = await import("../js/minta-wa.js");

assert.equal(normWa("0812-3456-7890"), "6281234567890");
assert.equal(normWa("+62 812 3456 7890"), "6281234567890");
assert.equal(normWa("81234567890"), "6281234567890");
assert.equal(normWa("12345"), "");
assert.equal(normWa(""), "");

const disimpan = [];
const FB = { simpanWa: async (w) => { disimpan.push(w); } };
const baru = new Date().toUTCString(), lama = new Date(Date.now() - 864e5).toUTCString();

mintaWa(FB, { uid: "lama", email: "a@b.com", metadata: { creationTime: lama } });
assert.equal(ls.get("shirose-wa-lama"), "1"); assert.equal(dibuka, 0);   // akun lama: tidak ditanya

mintaWa(FB, { uid: "wa", email: "081234567890@shirose.com", metadata: { creationTime: baru } });
await new Promise(r => setTimeout(r, 0));
assert.deepEqual(disimpan, ["6281234567890"]); assert.equal(dibuka, 0);   // daftar pakai nomor WA: langsung tersimpan

assert.throws(() => mintaWa(FB, { uid: "g", email: "g@gmail.com", metadata: { creationTime: baru } }), /modal/);   // akun baru Google: modal dibuka
assert.equal(dibuka, 1);
mintaWa(FB, { uid: "g2", isAnonymous: true, metadata: { creationTime: baru } }); assert.equal(dibuka, 1);   // tamu: tidak ditanya
console.log("minta-wa ok");
