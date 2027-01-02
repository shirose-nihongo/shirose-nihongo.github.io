// Uji tab Membership: atur paket akun siswa yang sudah ada (js/teacher-member.js + js/akses-paket.js), tanpa browser.
// Jalankan: node tools/test-atur-paket.mjs
import assert from "node:assert/strict";
import { aturPaketGuru, hitungAkses } from "../js/akses-paket.js";

const el = {}, inputs = [];
const box = (attrs) => { const o = { checked: false, value: "", dataset: {}, disabled: false, innerHTML: "", ...attrs }; inputs.push(o); return o; };
globalThis.window = globalThis;
globalThis.document = {
  getElementById: (id) => el[id] || null,
  querySelectorAll: (sel) => inputs.filter((o) => o.cls === sel.slice(1).split(":")[0] && (!sel.includes(":checked") || o.checked)),
};
globalThis.confirm = () => true;
const DAY = 86400000, now = Date.now();
const bidang = [{ slug: "kaigo", nama: "Kaigo" }, { slug: "auto-transport", nama: "Truk & Bus" }];
window.state = { siswaList: [
  { uid: "a", nama: "Budi Lama", email: "budi@x.id", role: "student", kelas: "Kelas A", aksesLevel: { n5: true }, aksesJft: false, aksesSsw: false },
  { uid: "b", nama: "Sari Member", email: "sari@x.id", role: "student", memberPaket: "1", memberSampai: now + 10 * DAY, aksesLevel: {}, aksesJft: true, aksesSsw: true, aksesSswBidang: { kaigo: true } },
  { uid: "g", nama: "Guru Budi", email: "g@x.id", role: "guru" },
] };
let dipanggil = null;
const FB = {
  memberSisaMs: (s) => { const t = Number(s && s.memberSampai); return t > 0 ? t - Date.now() : null; },
  memberLabel: (p) => ({ "1": "1 Bulan", "3": "3 Bulan", "12": "1 Tahun" }[p] || "Permanen"),
  kelasMembership: () => "Membership Januari 2027",
  aturPaketSiswa: async (uid, o) => {
    dipanggil = { uid, ...o };
    const hari = Object.fromEntries(Object.entries(o.paketPer).map(([k, p]) => [k, { "1": 30, "3": 90, "12": 365 }[p]]));
    return { ...aturPaketGuru(window.state.siswaList.find((s) => s.uid === uid), hari, o.sswSemua, now, o.ulang), status: "aktif", kelas: "Membership Januari 2027" };
  },
};
const toasts = [];
const ctx = { toast: (t) => toasts.push(t), rerender: () => {} };
const { renderMemberTab } = await import("../js/teacher-member.js");

// Panel tampil; akun yang belum punya membership tetap bisa dicari, akun guru tidak.
let html = await renderMemberTab(FB, ctx, bidang);
assert.match(html, /Atur paket akun siswa yang sudah ada/);
assert.match(html, /pkPilih\('b'\)/, "baris membership punya tombol Ubah paket");
el["pk-hasil"] = { innerHTML: "" }; el["pk-form"] = { innerHTML: "" };
window.pkCari("budi");
assert.match(el["pk-hasil"].innerHTML, /pkPilih\('a'\)/);
assert.doesNotMatch(el["pk-hasil"].innerHTML, /pkPilih\('g'\)/);

// Form: satu baris per paket, tiap baris punya durasinya sendiri.
window.pkPilih("a");
html = await renderMemberTab(FB, ctx, bidang);
assert.match(html, /Belum ada membership/);
assert.match(html, /class="pk-cek" data-k="n5" checked/);
assert.match(html, /class="pk-dur" data-k="ssw_kaigo"/);
assert.match(html, /id="pk-ulang"/);

// Simpan: N1 1 tahun, JFT 1 tahun, SSW Truk & Bus 1 bulan. Tiap paket dihitung sendiri, bukan ditumpuk.
const pilih = { n1: "12", jft: "12", "ssw_auto-transport": "1" };
["n5", "n4", "n3", "n2", "n1", "jft", "ssw_kaigo", "ssw_auto-transport"].forEach((k) => {
  box({ cls: "pk-cek", dataset: { k }, checked: k in pilih });
  box({ cls: "pk-dur", dataset: { k }, value: pilih[k] || "1" });
});
el["pk-ulang"] = { checked: false }; el["pk-simpan"] = { disabled: false };
await window.pkSimpan();
assert.deepEqual(dipanggil, { uid: "a", paketPer: pilih, sswSemua: ["kaigo", "auto-transport"], ulang: false });
const a = window.state.siswaList[0];
assert.deepEqual(a.aksesSampai, { n1: now + 365 * DAY, jft: now + 365 * DAY, "ssw_auto-transport": now + 30 * DAY });
assert.equal(a.aksesLevel.n5, false, "N5 tidak dicentang = ditutup");
assert.equal(a.aksesSswBidang.kaigo, false); assert.equal(a.aksesSswBidang["auto-transport"], true);
assert.match(toasts.at(-1), /3 paket diatur/);
html = await renderMemberTab(FB, ctx, bidang);
assert.match(html, /SSW Truk &amp; Bus s\/d .*· N1 s\/d /, "dashboard menampilkan tanggal tiap paket");

// Buat kode unik: tiap paket dengan durasinya sendiri.
assert.match(html, /class="mb-dur" data-k="ssw_kaigo"/);
{
  let dibuat = null;
  FB.buatKode = async (o) => { dibuat = o; return ["AAAA-BBBB-CCCC"]; };
  const kp = { n1: "12", jft: "12", "ssw_auto-transport": "1" };
  ["n1", "jft", "ssw_kaigo", "ssw_auto-transport"].forEach((k) => { box({ cls: "mb-cek", dataset: { k }, checked: k in kp }); box({ cls: "mb-dur", dataset: { k }, value: kp[k] || "3" }); });
  Object.assign(el, { "mb-gen": { disabled: false }, "mb-jml": { value: "2" }, "mb-cat": { value: "Andi" }, "mb-hasil": { innerHTML: "" } });
  await window.mbBuatKode();
  assert.deepEqual(dibuat, { paketPer: kp, jumlah: "2", catatan: "Andi" });
}
// Akun lama bertanggal satu yang ketumpuk (760 hari): "hitung dari hari ini" membetulkan tiap paket.
const tumpuk = { memberSampai: now + 760 * DAY, aksesLevel: { n1: true }, aksesJft: true, aksesSswBidang: { "auto-transport": true } };
const betul = aturPaketGuru(tumpuk, { n1: 365, jft: 365, "ssw_auto-transport": 30 }, ["auto-transport"], now, true);
assert.deepEqual(betul.aksesSampai, { n1: now + 365 * DAY, jft: now + 365 * DAY, "ssw_auto-transport": now + 30 * DAY });
assert.equal(betul.memberSampai, now + 365 * DAY); assert.equal(betul.aksesHabis, now + 30 * DAY);
// Tanpa "hitung dari hari ini": ditambahkan ke sisa paket itu, sama dengan membeli lewat DOKU.
const s1 = { memberSampai: now + 10 * DAY, aksesSampai: { n5: now + 10 * DAY, ssw_kaigo: now + 5 * DAY }, aksesLevel: { n5: true }, aksesSswBidang: { kaigo: true } };
const tambah = aturPaketGuru(s1, { n5: 30, n4: 90 }, ["kaigo"], now, false);
assert.equal(tambah.aksesSampai.n5, hitungAkses(s1, { aksesLevel: { n5: true } }, 30, now).aksesSampai.n5);
assert.equal(tambah.aksesSampai.n4, now + 90 * DAY);
assert.ok(!("ssw_kaigo" in tambah.aksesSampai)); assert.equal(tambah.aksesSsw, false);
// Tombol cepat (+1 bulan / 1 Tahun) di akun bertanggal satu: tiap paket yang terbuka dapat tanggal sendiri.
const cepat = hitungAkses(tumpuk, { aksesLevel: tumpuk.aksesLevel, aksesJft: tumpuk.aksesJft, aksesSswBidang: tumpuk.aksesSswBidang }, 30, now);
assert.deepEqual(cepat.aksesSampai, { n1: now + 790 * DAY, jft: now + 790 * DAY, "ssw_auto-transport": now + 790 * DAY });
// Kode unik dengan durasi per paket (tambahPaket): tiap paket tanggal sendiri, paket lama yang masih aktif tetap.
{
  const { tambahPaket } = await import("../js/akses-paket.js");
  const baru = tambahPaket({}, { n1: 365, jft: 365, "ssw_auto-transport": 30 }, now);
  assert.deepEqual(baru.aksesSampai, { n1: now + 365 * DAY, jft: now + 365 * DAY, "ssw_auto-transport": now + 30 * DAY });
  assert.equal(baru.memberSampai, now + 365 * DAY); assert.equal(baru.aksesHabis, now + 30 * DAY);
  assert.equal(baru.aksesLevel.n1, true); assert.equal(baru.aksesJft, true); assert.equal(baru.aksesSswBidang["auto-transport"], true);
  // Kode kedua di akun lama bertanggal satu (N5 s/d +10 hari): N5 tetap, JFT ditambah sendiri.
  const lama = tambahPaket({ memberSampai: now + 10 * DAY, aksesLevel: { n5: true }, aksesJft: false }, { jft: 365 }, now);
  assert.deepEqual(lama.aksesSampai, { n5: now + 10 * DAY, jft: now + 365 * DAY });
  assert.equal(lama.aksesLevel.n5, true); assert.equal(lama.aksesJft, true);
  // Kode yang sama dipakai lagi: paket itu ditambah ke sisanya.
  const lagi = tambahPaket(baru, { "ssw_auto-transport": 30 }, now);
  assert.equal(lagi.aksesSampai["ssw_auto-transport"], now + 60 * DAY); assert.equal(lagi.aksesSampai.n1, now + 365 * DAY);
}
// Salinan fungsi paket di cloudflare/admin-worker.js harus sama persis dengan js/akses-paket.js.
{
  const fs = await import("node:fs");
  const blok = (src, m) => { const r = new RegExp("/\\*" + m + "\\*/([\\s\\S]*?)/\\*/" + m + "\\*/").exec(src); return r && r[1]; };
  const ap = fs.readFileSync(new URL("../js/akses-paket.js", import.meta.url), "utf8"), aw = fs.readFileSync(new URL("../cloudflare/admin-worker.js", import.meta.url), "utf8");
  for (const m of ["AKSES", "PAKETKODE"]) assert.ok(blok(ap, m) && blok(ap, m) === blok(aw, m), "salinan /*" + m + "*/ di admin-worker beda");
}
// Kartu "Langganan saya" (js/membership.js): akun bertanggal satu tetap tampil per paket.
{
  const vm = await import("node:vm"), fs = await import("node:fs");
  const kosong = () => ({ appendChild() {}, setAttribute() {}, classList: { add() {} }, style: {} });
  const sb = { window: {}, location: { search: "" }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setInterval, clearInterval, URLSearchParams,
    document: { readyState: "complete", getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: kosong, createTextNode: kosong, head: kosong(), body: kosong(), documentElement: kosong() } };
  sb.window = sb; sb.addEventListener = () => {}; sb.navigator = { userAgent: "" };
  vm.runInNewContext(fs.readFileSync(new URL("../js/membership.js", import.meta.url), "utf8"), sb);
  const r = sb.ringkasLangganan({ role: "student", memberPaket: "12", ...tumpuk }, { "auto-transport": "Truk & Bus" });
  assert.equal(r.paket.map((p) => p.nama).sort().join("|"), "JFT-Basic|JLPT N1|SSW Truk & Bus");
}
console.log("OK test-atur-paket");
