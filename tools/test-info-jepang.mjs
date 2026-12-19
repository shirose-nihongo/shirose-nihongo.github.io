// Cek rumus kalkulator Info Jepang. Jalankan: node tools/test-info-jepang.mjs
import assert from "node:assert/strict";
globalThis.window = {};
const { potonganGaji, potonganDasar, pajakProgresif, hitungGaji, hitungNenkin, DEF } = await import("../js/info-jepang.js");

// potongan gaji kontinu di tiap batas (tidak boleh melompat)
for (const g of [1900000, 3600000, 6600000, 8500000]) assert.ok(Math.abs(potonganGaji(g) - potonganGaji(g + 1)) < 2, "tidak kontinu di " + g);
assert.equal(potonganGaji(1000000), 650000);
assert.equal(potonganGaji(2400000), 2400000 * 0.3 + 80000);
assert.equal(potonganDasar(1000000), 950000);
assert.equal(potonganDasar(2000000), 880000);
// pajak progresif: 3,3 juta = 10%-97.500 = 232.500 ; batas 1,95 juta = 5% = 97.500 (kontinu)
assert.equal(pajakProgresif(3300000), 232500);
assert.equal(pajakProgresif(1950000), 97500);
// gaji 200.000/bln tanpa bonus: bersih harus < kotor, > 80% kotor, dan potongan sosial = 14,7% dari kotor
const r = hitungGaji({ gaji: 200000, tahunPertama: true });
assert.ok(r.bln.bersih < 200000 && r.bln.bersih > 160000, "bersih di luar akal: " + r.bln.bersih);
assert.equal(Math.round(r.bln.kenpo + r.bln.nenkin + r.bln.koyo), Math.round(200000 * (DEF.kenpo + DEF.nenkin + DEF.koyo)));
assert.equal(r.bln.jumin, 0, "tahun pertama tanpa pajak daerah");
assert.ok(hitungGaji({ gaji: 200000, usia40: true }).bln.kaigo > 0);
assert.ok(hitungGaji({ gaji: 500000 }).bln.pph > hitungGaji({ gaji: 200000 }).bln.pph, "pajak harus naik dengan gaji");
// nenkin: 36 bulan × rata 200.000: 200000 × 9,15% × 36 = 658.800 ; pajak 20,42%
const n = hitungNenkin({ rata: 200000, bulan: 36 });
assert.equal(n.dipakai, 36); assert.equal(Math.round(n.kotor), 658800); assert.equal(Math.round(n.pajak), Math.round(658800 * 0.2042));
assert.equal(hitungNenkin({ rata: 200000, bulan: 5 }).ok, false);
assert.equal(hitungNenkin({ rata: 200000, bulan: 100 }).dipakai, 60, "maks 60 bulan");
assert.equal(hitungNenkin({ rata: 200000, bulan: 41 }).dipakai, 36, "kelipatan 6 ke bawah");
console.log("info-jepang: semua cek lolos", JSON.stringify(r.bln, (k, v) => typeof v === "number" ? Math.round(v) : v));
