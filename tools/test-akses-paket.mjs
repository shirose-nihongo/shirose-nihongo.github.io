// node tools/test-akses-paket.mjs — masa aktif per paket (js/akses-paket.js, disalin ke worker DOKU)
import assert from "node:assert/strict";
import { hitungAkses, HABIS_KOSONG } from "../js/akses-paket.js";

const H = 86400000, now = Date.UTC(2027, 0, 1);
const N1 = { aksesLevel: { n1: true } }, N4 = { aksesLevel: { n4: true } }, JFT = { aksesJft: true };
const AUTO = { aksesSswBidang: { "automobile-transport": true, "automobile-transport-truk": false } };

// beli N1 setahun, lalu N4 setahun, JFT setahun, Auto sebulan: tiap paket tanggalnya sendiri
let s = {};
s = { ...s, ...hitungAkses(s, N1, 365, now) };
s = { ...s, ...hitungAkses(s, N4, 365, now) };
s = { ...s, ...hitungAkses(s, JFT, 365, now) };
s = { ...s, ...hitungAkses(s, AUTO, 30, now) };
assert.deepEqual(s.aksesSampai, { n1: now + 365 * H, n4: now + 365 * H, jft: now + 365 * H, "ssw_automobile-transport": now + 30 * H });
assert.equal(s.memberSampai, now + 365 * H);
assert.equal(s.aksesHabis, now + 30 * H);
assert.deepEqual(s.aksesLevel, { n1: true, n4: true });
assert.equal(s.aksesJft, true);
assert.deepEqual(s.aksesSswBidang, { "automobile-transport": true, "automobile-transport-truk": false }, "subbidang yang dijual terpisah tetap tertutup");

// beli N1 3 bulan lagi: hanya N1 yang bertambah
s = { ...s, ...hitungAkses(s, N1, 90, now) };
assert.equal(s.aksesSampai.n1, now + 455 * H);
assert.equal(s.aksesSampai.n4, now + 365 * H);

// 31 hari kemudian (dijalankan server tiap jam): Auto Transport tertutup, sisanya tetap
const nanti = now + 31 * H;
s = { ...s, ...hitungAkses(s, null, 0, nanti) };
assert.equal(s.aksesSswBidang["automobile-transport"], false);
assert.equal(s.aksesSsw, false);
assert.equal(s.aksesSampai["ssw_automobile-transport"], undefined);
assert.equal(s.aksesLevel.n1, true);
assert.equal(s.aksesHabis, now + 365 * H);

// semua lewat: semua tertutup, aksesHabis tidak terpilih lagi oleh server
s = { ...s, ...hitungAkses(s, null, 0, now + 500 * H) };
assert.deepEqual(s.aksesLevel, { n1: false, n4: false });
assert.equal(s.aksesJft, false);
assert.equal(s.aksesHabis, HABIS_KOSONG);

// akun lama (satu tanggal, tanpa aksesSampai): akses aktifnya diberi tanggal memberSampai
let lama = { memberSampai: now + 100 * H, aksesLevel: { n5: true, n3: false }, aksesJft: true };
let r = hitungAkses(lama, N4, 30, now);
assert.deepEqual(r.aksesSampai, { n5: now + 100 * H, jft: now + 100 * H, n4: now + 30 * H });
assert.equal(r.aksesLevel.n3, undefined);

// akun kelas dari guru (tanpa memberSampai): akses lamanya tetap dibawa
r = hitungAkses({ aksesLevel: { n5: true }, aksesSswBidang: { kaigo: true } }, N4, 30, now);
assert.equal(r.aksesLevel.n5, true);
assert.equal(r.aksesSswBidang.kaigo, true);
assert.equal(r.aksesLevel.n4, true);

// akun yang sudah habis: akses lama tidak dibawa
r = hitungAkses({ memberSampai: now - H, aksesLevel: { n5: true } }, N4, 30, now);
assert.deepEqual(r.aksesLevel, { n4: true });
console.log("OK akses-paket");
