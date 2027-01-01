// node tools/test-langganan-saya.mjs — ringkasan "Langganan saya" di js/membership.js
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../js/membership.js", import.meta.url), "utf8");
const potong = (nama) => new RegExp("  function " + nama + "\\([\\s\\S]*?\\n  }\\n").exec(src)[0];
const { ringkasLangganan: f, teksLangganan: t } = new Function(potong("rapi") + potong("ringkasLangganan") + potong("teksLangganan") + "return { ringkasLangganan, teksLangganan };")();
const hari = 86400000;

assert.equal(f({ role: "guru", memberPaket: "permanen" }), null, "staf tidak punya langganan");
assert.equal(f({ kelas: "A" }), null, "akun kelas biasa tanpa membership");

let r = f({ memberPaket: "1", memberSampai: Date.now() + 10 * hari, aksesLevel: { n5: true, n4: true }, aksesJft: true,
  aksesSswBidang: { kaigo: true, "kaigo-jp": true, "food-service": true, construction: false } }, { kaigo: "Kaigo" });
assert.deepEqual(r.akses, ["JLPT N5", "JLPT N4", "JFT-Basic", "SSW Kaigo", "SSW Food Service"]);
assert.equal(r.sisa, 10);
assert.match(t(r), /^Aktif sampai .* \(10 hari lagi\)$/);

r = f({ memberPaket: "permanen", aksesLevel: { n5: true } });
assert.equal(r.perm, true);
assert.equal(t(r), "Akses permanen");

r = f({ memberPaket: "1", memberSampai: Date.now() - hari });
assert.equal(r.habis, true);
assert.match(t(r), /^Sudah habis sejak /);
console.log("OK langganan-saya");
