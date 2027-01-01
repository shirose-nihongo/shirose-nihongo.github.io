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
/* Guru mengatur paket dari dashboard: yang dicentang = paket yang aktif. Paket yang dicentang diperpanjang persis seperti
   membeli (hitungAkses), paket yang tidak dicentang ditutup. akses = { aksesLevel, aksesJft, aksesSswBidang } lengkap true/false. */
function aturPaketGuru(s, akses, hari, now) {
  const r = hitungAkses(s, akses, hari, now), pilih = new Set(kunciPaket(akses)), aktif = {};
  for (const [k, t] of Object.entries(r.aksesSampai)) if (pilih.has(k)) aktif[k] = t;
  const aksesLevel = {}; for (const l of ["n5", "n4", "n3", "n2", "n1"]) aksesLevel[l] = (akses.aksesLevel || {})[l] === true;
  const aksesSswBidang = {}; for (const [k, v] of Object.entries(akses.aksesSswBidang || {})) aksesSswBidang[k] = v === true;
  const t = Object.values(aktif);
  return { aksesSampai: aktif, aksesHabis: t.length ? Math.min(...t) : HABIS_KOSONG, memberSampai: t.length ? Math.max(...t) : now + hari * 86400000,
    aksesLevel, aksesJft: akses.aksesJft === true, aksesSswBidang, aksesSsw: Object.values(aksesSswBidang).some(Boolean) };
}
export { kunciPaket, hitungAkses, aturPaketGuru, HABIS_KOSONG };
