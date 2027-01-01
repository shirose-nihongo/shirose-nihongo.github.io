// node tools/bayar-produk.mjs         -> tulis PRODUK ke cloudflare/doku-worker.js
// node tools/bayar-produk.mjs --cek   -> gagal kalau PRODUK di worker sudah beda dengan js/landing-config.js
// Jalankan ulang (lalu tempel ulang worker ke Cloudflare) setiap kali harga atau paket di landing-config.js berubah:
// worker menagih harga dari PRODUK, bukan dari halaman.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const baca = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const win = {};
vm.runInNewContext(baca("js/landing-config.js"), { window: win });
const M = win.LANDING_CONFIG.membership;

// Bidang SSW dari js/ssw-core.js (DEFAULT_BIDANG): slug, jp, induk.
const BIDANG = [...baca("js/ssw-core.js").matchAll(/\{ slug: "([^"]+)"[^}]*?jp: "([^"]+)"([^}]*)\}/g)]
  .map(([, slug, jp, rest]) => ({ slug, jp, induk: (/induk: "([^"]+)"/.exec(rest) || [])[1] }));
const JP_PAKET = new Set(M.ssw.map((p) => p.jp));

// Harus sama dengan kodeOf() di js/membership.js.
export const kodeOf = (nama) => nama.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const KALI3 = typeof M.tigaBulanKali === "number" ? M.tigaBulanKali : 2.5;   // sama dengan tigaOf() di membership.js
const tigaOf = (p) => typeof p.tiga === "number" ? (p.tiga > 0 ? p.tiga : undefined) : (p.bulanan > 0 ? Math.round(p.bulanan * KALI3) : undefined);

function akses(jenis, p) {
  if (jenis === "jlpt") {
    const lv = /All Level/.test(p.nama) ? ["N5", "N4", "N3", "N2", "N1"] : p.nama.match(/N[1-5]/g) || [];
    assert.ok(lv.length, "level JLPT tidak terbaca: " + p.nama);
    return { aksesLevel: Object.fromEntries(lv.map((l) => [l.toLowerCase(), true])) };
  }
  if (jenis === "jft") return { aksesJft: true };
  const b = BIDANG.find((x) => x.jp === p.jp);
  assert.ok(b, "bidang SSW tidak ditemukan untuk " + p.nama);
  // Subbidang ikut induknya kecuali diatur sendiri (ssw-core sswAllowed): yang dijual terpisah ditutup, sisanya ikut dibuka.
  const sb = { [b.slug]: true };
  BIDANG.filter((x) => x.induk === b.slug).forEach((x) => { sb[x.slug] = !JP_PAKET.has(x.jp); });
  return { aksesSsw: true, aksesSswBidang: sb };
}

const PRODUK = {};
for (const jenis of ["jlpt", "jft", "ssw"]) {
  for (const p of M[jenis] || []) {
    for (const [paket, harga] of [["1", p.bulanan], ["3", tigaOf(p)], ["12", p.tahun]]) {
      if (!(harga > 0)) continue;
      const kode = kodeOf(p.nama) + "-" + paket;
      assert.ok(!PRODUK[kode], "kode dobel: " + kode);
      PRODUK[kode] = { nama: p.nama.slice(0, 41) + " " + { 1: "1 bulan", 3: "3 bulan", 12: "1 tahun" }[paket], paket, harga, ...akses(jenis, p) };
    }
  }
}

const FILE = new URL("../cloudflare/doku-worker.js", import.meta.url);
const src = readFileSync(FILE, "utf8"), BLOK = /\/\*PRODUK\*\/[\s\S]*?\/\*\/PRODUK\*\//;
assert.match(src, BLOK, "penanda /*PRODUK*/ tidak ada di worker");
// fungsi masa aktif per paket disalin dari js/akses-paket.js supaya worker (satu file) dan situs memakai aturan yang sama
const AK = /\/\*AKSES\*\/[\s\S]*?\/\*\/AKSES\*\//;
const blokAkses = AK.exec(readFileSync(new URL("../js/akses-paket.js", import.meta.url), "utf8"));
assert.ok(blokAkses && AK.test(src), "penanda /*AKSES*/ tidak ada di js/akses-paket.js atau di worker");
const baru = src.replace(BLOK, "/*PRODUK*/" + JSON.stringify(PRODUK) + "/*/PRODUK*/").replace(AK, () => blokAkses[0]);
if (process.argv.includes("--cek")) {
  assert.equal(src, baru, "PRODUK atau fungsi akses di cloudflare/doku-worker.js sudah beda: jalankan node tools/bayar-produk.mjs");
  console.log("OK bayar-produk (" + Object.keys(PRODUK).length + " paket)");
} else {
  writeFileSync(FILE, baru);
  console.log("PRODUK ditulis: " + Object.keys(PRODUK).length + " paket");
}
