// node tools/test-membership-kode.mjs — kode paket di tombol Bayar (js/membership.js) harus ada di PRODUK worker Midtrans.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const baca = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const mb = baca("js/membership.js");
const kodeOf = new Function("return " + /function kodeOf\(nama\) \{[^\n]*\}/.exec(mb)[0])();
const DUR = JSON.parse(/var DUR = (\{[^}]*\})/.exec(mb)[1]);
const P = JSON.parse(/\/\*PRODUK\*\/([\s\S]*?)\/\*\/PRODUK\*\//.exec(baca("cloudflare/midtrans-worker.js"))[1]);
const win = {};
vm.runInNewContext(baca("js/landing-config.js"), { window: win });
const M = win.LANDING_CONFIG.membership;

let n = 0;
for (const p of [...M.jlpt, ...M.jft, ...M.ssw]) {
  for (const [durasi, harga] of [["1 Bulan", p.bulanan], ["1 Tahun", p.tahun]]) {
    if (!(harga > 0)) continue;
    const k = kodeOf(p.nama) + "-" + DUR[durasi];
    assert.ok(P[k], "tombol " + p.nama + " " + durasi + " tidak ada di PRODUK: " + k);
    assert.equal(P[k].harga, harga, "harga " + k + " beda dengan halaman");
    n++;
  }
}
assert.ok(P[kodeOf(M.jlpt[0].nama) + "-" + DUR["3 Bulan"]], "paket 3 bulan ada");
console.log("OK membership-kode (" + n + " tombol)");
