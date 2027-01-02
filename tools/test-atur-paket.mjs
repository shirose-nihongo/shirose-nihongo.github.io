// Uji tab Membership: atur paket akun siswa yang sudah ada (js/teacher-member.js), tanpa browser.
// Jalankan: node tools/test-atur-paket.mjs
import assert from "node:assert/strict";

const el = {}, inputs = [];
const box = (attrs) => { const o = { checked: false, value: "", dataset: {}, disabled: false, innerHTML: "", ...attrs }; inputs.push(o); return o; };
globalThis.window = globalThis;
globalThis.document = {
  getElementById: (id) => el[id] || null,
  querySelectorAll: (sel) => inputs.filter((o) => o.cls === sel.slice(1).split(":")[0] && (!sel.includes(":checked") || o.checked)),
};
globalThis.confirm = () => true;
const DAY = 86400000, now = Date.now();
window.state = { siswaList: [
  { uid: "a", nama: "Budi Lama", email: "budi@x.id", role: "student", kelas: "Kelas A", aksesLevel: { n5: true }, aksesJft: false, aksesSsw: false },
  { uid: "b", nama: "Sari Member", email: "sari@x.id", role: "student", memberPaket: "1", memberSampai: now + 10 * DAY, aksesLevel: {}, aksesJft: true, aksesSsw: true, aksesSswBidang: { kaigo: true } },
  { uid: "g", nama: "Guru Budi", email: "g@x.id", role: "guru" },
] };
let dipanggil = null;
const FB = {
  memberSisaMs: (s) => { const t = Number(s && s.memberSampai); return t > 0 ? t - Date.now() : null; },
  memberLabel: (p) => ({ "1": "1 Bulan", "3": "3 Bulan", "12": "1 Tahun" }[p] || "Permanen"),
  kelasMembership: () => "Membership Desember 2026",
  aturPaketSiswa: async (uid, o) => { dipanggil = { uid, ...o }; return { aksesLevel: o.akses.aksesLevel, aksesJft: o.akses.aksesJft, aksesSsw: true, aksesSswBidang: o.akses.aksesSswBidang, memberPaket: o.paket, memberSampai: now + 90 * DAY, status: "aktif", kelas: "Membership Desember 2026", kosong: false }; },
};
const toasts = []; let rerender = 0;
const ctx = { toast: (t) => toasts.push(t), rerender: () => { rerender++; } };
const bidang = [{ slug: "kaigo", nama: "Kaigo" }, { slug: "gaishoku", nama: "Food Service" }];
const { renderMemberTab } = await import("../js/teacher-member.js");

// Panel tampil, hasil cari kosong dulu; akun yang belum punya membership tetap bisa dicari.
let html = await renderMemberTab(FB, ctx, bidang);
assert.match(html, /Atur paket akun siswa yang sudah ada/);
assert.match(html, /pkPilih\('b'\)/, "baris membership punya tombol Ubah paket");
el["pk-hasil"] = { innerHTML: "" }; el["pk-form"] = { innerHTML: "" };
window.pkCari("budi");
assert.match(el["pk-hasil"].innerHTML, /pkPilih\('a'\)/, "siswa tanpa membership ketemu");
assert.doesNotMatch(el["pk-hasil"].innerHTML, /pkPilih\('g'\)/, "akun guru tidak ikut");

// Pilih siswa: form terisi akses yang sekarang.
window.pkPilih("a");
html = await renderMemberTab(FB, ctx, bidang);
assert.match(html, /Belum ada membership/);
assert.match(html, /class="pk-lv" data-l="n5" checked/);
assert.doesNotMatch(html, /id="pk-jft" checked/);

// Simpan: N5 + N4, JFT, SSW Kaigo saja, 3 bulan.
["n5", "n4", "n3", "n2", "n1"].forEach((l) => box({ cls: "pk-lv", dataset: { l }, checked: l === "n5" || l === "n4" }));
bidang.forEach((b) => box({ cls: "pk-sb", dataset: { slug: b.slug }, checked: b.slug === "kaigo" }));
el["pk-jft"] = { checked: true }; el["pk-paket"] = { value: "3" }; el["pk-simpan"] = { disabled: false };
await window.pkSimpan();
assert.deepEqual(dipanggil, { uid: "a", paket: "3", akses: { aksesLevel: { n5: true, n4: true, n3: false, n2: false, n1: false }, aksesJft: true, aksesSswBidang: { kaigo: true, gaishoku: false } } });
const a = window.state.siswaList[0];
assert.equal(a.memberPaket, "3"); assert.equal(a.status, "aktif"); assert.equal(a.kelas, "Membership Desember 2026");
assert.match(toasts.at(-1), /Paket diatur: 3 Bulan/);

// Sekarang Budi muncul di daftar membership.
html = await renderMemberTab(FB, ctx, bidang);
assert.match(html, /pkPilih\('a'\)/);
// Masa aktif per paket (js/akses-paket.js): yang dicentang diperpanjang seperti beli, yang tidak dicentang ditutup.
const { aturPaketGuru, hitungAkses } = await import("../js/akses-paket.js");
const lv = (o) => ({ n5: false, n4: false, n3: false, n2: false, n1: false, ...o });
const sSiswa = { memberSampai: now + 10 * DAY, aksesSampai: { n5: now + 10 * DAY, ssw_kaigo: now + 5 * DAY }, aksesLevel: { n5: true }, aksesSswBidang: { kaigo: true }, aksesSsw: true };
const g = aturPaketGuru(sSiswa, { aksesLevel: lv({ n5: true, n4: true }), aksesJft: false, aksesSswBidang: { kaigo: false, "food-service": false } }, 30, now);
assert.equal(g.aksesSampai.n5, now + 40 * DAY, "N5 ditambah ke sisa hari");
assert.equal(g.aksesSampai.n4, now + 30 * DAY, "N4 baru mulai sekarang");
assert.ok(!("ssw_kaigo" in g.aksesSampai), "Kaigo tidak dicentang = ditutup");
assert.deepEqual(g.aksesLevel, lv({ n5: true, n4: true }));
assert.equal(g.aksesSswBidang.kaigo, false); assert.equal(g.aksesSsw, false);
assert.equal(g.aksesHabis, now + 30 * DAY); assert.equal(g.memberSampai, now + 40 * DAY);
// Paket yang dicentang mendapat tanggal yang sama dengan pembelian DOKU.
const beli = hitungAkses(sSiswa, { aksesLevel: { n5: true } }, 30, now);
assert.equal(g.aksesSampai.n5, beli.aksesSampai.n5);
// Akun tanpa tanggal (akses lama dari guru): yang dicentang mulai dari sekarang.
const g2 = aturPaketGuru({ aksesLevel: { n5: true }, aksesJft: true }, { aksesLevel: lv({ n3: true }), aksesJft: true, aksesSswBidang: {} }, 365, now);
assert.deepEqual(g2.aksesSampai, { n3: now + 365 * DAY, jft: now + 365 * DAY });
assert.deepEqual(g2.aksesLevel, lv({ n3: true })); assert.equal(g2.aksesJft, true);
// Tombol cepat (+1 bulan / 1 Tahun) di akun lama bertanggal satu: semua paket yang terbuka dapat tanggal sendiri.
const lamaSatu = { memberSampai: now + 760 * DAY, aksesLevel: { n1: true }, aksesJft: true, aksesSswBidang: { "auto-transport": true } };
const cepat = hitungAkses(lamaSatu, { aksesLevel: lamaSatu.aksesLevel, aksesJft: lamaSatu.aksesJft, aksesSswBidang: lamaSatu.aksesSswBidang }, 30, now);
assert.deepEqual(cepat.aksesSampai, { n1: now + 790 * DAY, jft: now + 790 * DAY, "ssw_auto-transport": now + 790 * DAY });
// Dashboard menampilkan tanggal tiap paket.
window.state.siswaList.push({ uid: "c", nama: "Cici", email: "c@x.id", role: "student", memberPaket: "12", memberSampai: now + 60 * DAY, aksesSampai: { n1: now + 60 * DAY, jft: now + 20 * DAY } });
html = await renderMemberTab(FB, ctx, bidang);
assert.match(html, /JFT s\/d .*· N1 s\/d /);
console.log("OK test-atur-paket");
