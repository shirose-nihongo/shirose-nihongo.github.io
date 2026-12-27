// Tes cutscene 3D tanpa browser: naskah & kamera menutup seluruh durasi, set Kedai Ramen bisa dibangun, main() mundur bila 3D tidak tersedia.
// Jalankan dari akar repo: node tools/test-dunia-adegan.mjs
import assert from "assert";
const simpan = {};
globalThis.localStorage = { getItem: (k) => simpan[k] ?? null, setItem: (k, v) => { simpan[k] = String(v); } };
globalThis.navigator ??= {}; globalThis.innerWidth = 400; globalThis.innerHeight = 800;
// kanvas tiruan untuk tekstur uap; tanpa createElementNS sehingga WebGL dianggap tidak ada
const ctx = new Proxy({}, { get: (_, k) => k === "createRadialGradient" ? () => ({ addColorStop() {} }) : () => {} });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }), getElementById: () => ({}), head: { append() {} } };
const THREE = await import("../js/vendor/three.module.min.js");
const A = await import("../js/dunia-adegan.js");

// kamera: potongan bersambung dari 0 sampai LAMA
A.KAMERA_RAMEN.forEach((k, i) => { assert(k[0] < k[1], "potongan " + i); if (i) assert.equal(k[0], A.KAMERA_RAMEN[i - 1][1], "sambungan potongan " + i); });
assert.equal(A.KAMERA_RAMEN[0][0], 0); assert.equal(A.KAMERA_RAMEN.at(-1)[1], A.LAMA);
// naskah: urut waktu, semua di dalam durasi, ada itadakimasu & gochisousama, tiap baris lengkap 5 kolom
A.NASKAH_RAMEN.forEach((b, i) => { assert.equal(b.length, 5, "baris " + i); assert(b[0] < A.LAMA - 1, "baris " + i + " sempat dibaca"); if (i) assert(b[0] > A.NASKAH_RAMEN[i - 1][0], "urutan baris " + i); });
const jp = A.NASKAH_RAMEN.map(b => b[2]).join();
assert(jp.includes("いただきます") && jp.includes("ごちそうさまでした"), "salam makan");
// set: mangkuk, sumpit, uap; gyoza & nasi muncul hanya bila dibeli
const s1 = new THREE.Scene(), a = A.setRamen(s1, ["味噌[みそ]ラーメン"]);
assert(a.mangkuk && a.sumpit && a.uap.length === 7 && a.isiM.children.length > 5);
const s2 = new THREE.Scene(); A.setRamen(s2, ["しょうゆラーメン", "餃子[ぎょうざ]", "ライス"]);
assert(s2.children.length > s1.children.length, "gyoza dan nasi ditambahkan");
// mundur ke kotak lama: id lain, dimatikan pemain, atau tanpa WebGL (Node tidak punya)
assert.equal(await A.main("konbini"), false);
A.setAktif(false); assert.equal(await A.main("ramen"), false); A.setAktif(true);
assert.equal(A.aktif(), true);
console.log("ok: cutscene ramen", A.KAMERA_RAMEN.length, "potongan,", A.NASKAH_RAMEN.length, "baris,", A.LAMA, "detik");
