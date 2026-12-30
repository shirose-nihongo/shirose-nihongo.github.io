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
console.log("OK test-atur-paket");
