/* Masa aktif per paket (dipakai bersama: js/firebase-sync.js dan salinannya di cloudflare/doku-worker.js).
   siswa.aksesSampai = { n4: <epoch ms>, jft: ..., "ssw_<slug>": ... } — tiap paket punya tanggal berakhir sendiri.
   Flag akses (aksesLevel / aksesJft / aksesSsw / aksesSswBidang) diturunkan dari peta itu, memberSampai = tanggal paling akhir,
   aksesHabis = tanggal paling awal (dipakai server untuk menutup paket yang sudah lewat). Ubah fungsi ini di sini, lalu
   jalankan node tools/bayar-produk.mjs supaya salinan di worker ikut. */
/*AKSES*/
const HABIS_KOSONG = 9999999999999;
function kunciPaket(p) {
  const k = [];
  for (const [lv, v] of Object.entries((p && p.aksesLevel) || {})) if (v === true) k.push(lv);
  if (p && p.aksesJft === true) k.push("jft");
  for (const [sl, v] of Object.entries((p && p.aksesSswBidang) || {})) if (v === true) k.push("ssw_" + sl);
  return k;
}
function hitungAkses(s, paket, hari, now) {
  s = s || {};
  const sampai = Number(s.memberSampai) || 0, lama = { ...(s.aksesSampai || {}) };
  const bawa = !sampai;   // akun tanpa tanggal (akses dari guru/kelas): akses lamanya tetap dibawa
  if (sampai > now) {     // akun lama tanpa tanggal per paket: akses yang aktif berakhir di memberSampai
    for (const [k, v] of Object.entries(s.aksesLevel || {})) if (v === true && !(k in lama)) lama[k] = sampai;
    if (s.aksesJft === true && !("jft" in lama)) lama.jft = sampai;
    for (const [k, v] of Object.entries(s.aksesSswBidang || {})) if (v === true && !(("ssw_" + k) in lama)) lama["ssw_" + k] = sampai;
  }
  for (const k of kunciPaket(paket)) lama[k] = Math.max(now, Number(lama[k]) || 0) + hari * 86400000;
  const aktif = {};
  for (const [k, t] of Object.entries(lama)) if (Number(t) > now) aktif[k] = Number(t);
  const aksesLevel = {}, aksesSswBidang = {};
  if (bawa) for (const [k, v] of Object.entries(s.aksesLevel || {})) if (v === true) aksesLevel[k] = true;
  // subbidang yang dijual terpisah tetap tertutup walau induknya terbuka
  for (const m of [s.aksesSswBidang, paket && paket.aksesSswBidang]) for (const [k, v] of Object.entries(m || {})) if (v === false || (bawa && v === true)) aksesSswBidang[k] = v;
  for (const k of Object.keys(lama)) {
    if (k === "jft") continue;
    const on = k in aktif;
    if (k.startsWith("ssw_")) { if (on || !(k.slice(4) in aksesSswBidang)) aksesSswBidang[k.slice(4)] = on; }
    else if (on || !aksesLevel[k]) aksesLevel[k] = on;
  }
  const t = Object.values(aktif);
  return {
    aksesSampai: aktif, aksesHabis: t.length ? Math.min(...t) : HABIS_KOSONG, memberSampai: t.length ? Math.max(...t) : sampai,
    aksesLevel, aksesJft: "jft" in aktif || (bawa && s.aksesJft === true), aksesSswBidang,
    aksesSsw: Object.values(aksesSswBidang).some(Boolean),
  };
}
/*/AKSES*/
/* Guru mengatur paket dari dashboard, tiap paket dengan durasinya sendiri. hariPer = { n4: 365, jft: 30, "ssw_kaigo": 90 }
   hanya berisi paket yang dicentang; paket lain ditutup. Tanpa `ulang`, hari ditambahkan ke sisa paket itu (seperti membeli);
   dengan `ulang`, paket itu dihitung dari hari ini (untuk membetulkan tanggal yang salah). sswSemua = semua slug bidang di form. */
function aturPaketGuru(s, hariPer, sswSemua, now, ulang) {
  s = s || {};
  const as = s.aksesSampai || {}, sampai = Number(s.memberSampai) || 0, sb = s.aksesSswBidang || {};
  const buka = (k) => k === "jft" ? s.aksesJft === true : k.startsWith("ssw_") ? sb[k.slice(4)] === true : (s.aksesLevel || {})[k] === true;
  const sisa = (k) => k in as ? Number(as[k]) || 0 : (buka(k) && sampai > now ? sampai : 0);   // akun lama bertanggal satu
  const aktif = {};
  for (const [k, h] of Object.entries(hariPer)) aktif[k] = (ulang ? now : Math.max(now, sisa(k))) + h * 86400000;
  const aksesLevel = {}; for (const l of ["n5", "n4", "n3", "n2", "n1"]) aksesLevel[l] = l in aktif;
  const aksesSswBidang = {}; for (const sl of sswSemua) aksesSswBidang[sl] = ("ssw_" + sl) in aktif;
  const t = Object.values(aktif);
  return { aksesSampai: aktif, aksesHabis: t.length ? Math.min(...t) : HABIS_KOSONG, memberSampai: t.length ? Math.max(...t) : now,
    aksesLevel, aksesJft: "jft" in aktif, aksesSswBidang, aksesSsw: Object.values(aksesSswBidang).some(Boolean) };
}
/*PAKETKODE*/
/* Kode unik dengan durasi per paket: hariPer = { n1: 365, jft: 365, "ssw_auto-transport": 30 }. Tiap paket ditambahkan ke sisanya
   sendiri (aturan hitungAkses, sama dengan beli lewat DOKU); paket lain yang masih aktif tetap. Dipakai juga di cloudflare/admin-worker.js. */
function tambahPaket(s, hariPer, now) {
  const grup = {};
  for (const [k, h] of Object.entries(hariPer)) (grup[h] = grup[h] || []).push(k);
  let cur = { ...(s || {}) };
  for (const [h, ks] of Object.entries(grup)) {
    const p = { aksesLevel: {}, aksesSswBidang: {} };
    for (const k of ks) { if (k === "jft") p.aksesJft = true; else if (k.startsWith("ssw_")) p.aksesSswBidang[k.slice(4)] = true; else p.aksesLevel[k] = true; }
    cur = { ...cur, ...hitungAkses(cur, p, Number(h), now) };
  }
  const { aksesSampai, aksesHabis, memberSampai, aksesLevel, aksesJft, aksesSsw, aksesSswBidang } = cur;
  return { aksesSampai, aksesHabis, memberSampai, aksesLevel, aksesJft, aksesSsw, aksesSswBidang };
}
/*/PAKETKODE*/
export { kunciPaket, hitungAkses, aturPaketGuru, tambahPaket, HABIS_KOSONG };
