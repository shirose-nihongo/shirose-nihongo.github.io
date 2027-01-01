/* =====================================================================
 * SHIROSE BAYAR DOKU — Cloudflare Worker: bayar membership lewat DOKU Checkout (QRIS, VA, e-wallet).
 * BELUM DIDEPLOY. Uji dulu di sandbox DOKU.
 *
 * POST /bayar   Authorization: Bearer <Firebase ID token>, body { "produk": "<kode>" }
 *               -> { redirect_url } halaman bayar DOKU Checkout.
 * POST /notif?k=<WEBHOOK_KUNCI>   URL notifikasi, dikirim ke DOKU di tiap tagihan (override_notification_url).
 *
 * Secret:   FIREBASE_SERVICE_ACCOUNT, DOKU_SECRET_KEY (Secret Key di DOKU Back Office),
 *           WEBHOOK_KUNCI (string acak panjang)
 * Variable: DOKU_CLIENT_ID = Client ID di DOKU Back Office
 *           DOKU_API       = https://api-sandbox.doku.com (sandbox) atau https://api.doku.com
 *
 * Daftar paket & harga (PRODUK di bawah) dibuat dari js/landing-config.js oleh `node tools/bayar-produk.mjs`.
 * Jalankan ulang setiap harga berubah, lalu tempel ulang worker ini (terlalu besar untuk variable Cloudflare, batas 5 KB).
 *
 * Isi notifikasi TIDAK dipercaya: hanya order.invoice_number dipakai, lalu status & nominal dicek ulang
 * lewat Check Status API DOKU. Akun pembeli diikat saat /bayar (dari ID token), bukan dari email di notifikasi.
 * Catatan transaksi: koleksi bayar_trx (menunggu -> aktif, atau perlu_cek untuk dicek admin).
 * ===================================================================== */
const API_KEY = "AIzaSyCPdZmpHeAOIRcFNSfoiLj-HmNTHettrQo";
const ORIGINS = ["https://shirosenihongo.com", "https://www.shirosenihongo.com", "https://shirose-nihongo.github.io"];
const HARI = { "1": 30, "3": 90, "12": 365 };
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const ORDER = /^shr-[a-z0-9]{6,12}-[a-f0-9]{8}$/;
// Salinan dari js/akses-paket.js (ditulis oleh node tools/bayar-produk.mjs) — jangan diubah di sini.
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
// { "<kode>": { nama, paket: "1"|"3"|"12", harga, aksesLevel?, aksesJft?, aksesSsw?, aksesSswBidang? } }
const PRODUK = /*PRODUK*/{"jlpt-n5-1":{"nama":"JLPT N5 1 bulan","paket":"1","harga":20000,"aksesLevel":{"n5":true}},"jlpt-n5-3":{"nama":"JLPT N5 3 bulan","paket":"3","harga":50000,"aksesLevel":{"n5":true}},"jlpt-n5-12":{"nama":"JLPT N5 1 tahun","paket":"12","harga":99999,"aksesLevel":{"n5":true}},"jlpt-n4-1":{"nama":"JLPT N4 1 bulan","paket":"1","harga":20000,"aksesLevel":{"n4":true}},"jlpt-n4-3":{"nama":"JLPT N4 3 bulan","paket":"3","harga":50000,"aksesLevel":{"n4":true}},"jlpt-n4-12":{"nama":"JLPT N4 1 tahun","paket":"12","harga":99999,"aksesLevel":{"n4":true}},"jlpt-n3-1":{"nama":"JLPT N3 1 bulan","paket":"1","harga":30000,"aksesLevel":{"n3":true}},"jlpt-n3-3":{"nama":"JLPT N3 3 bulan","paket":"3","harga":75000,"aksesLevel":{"n3":true}},"jlpt-n3-12":{"nama":"JLPT N3 1 tahun","paket":"12","harga":149999,"aksesLevel":{"n3":true}},"jlpt-n2-1":{"nama":"JLPT N2 1 bulan","paket":"1","harga":75000,"aksesLevel":{"n2":true}},"jlpt-n2-3":{"nama":"JLPT N2 3 bulan","paket":"3","harga":187500,"aksesLevel":{"n2":true}},"jlpt-n2-12":{"nama":"JLPT N2 1 tahun","paket":"12","harga":349999,"aksesLevel":{"n2":true}},"jlpt-n1-1":{"nama":"JLPT N1 1 bulan","paket":"1","harga":75000,"aksesLevel":{"n1":true}},"jlpt-n1-3":{"nama":"JLPT N1 3 bulan","paket":"3","harga":187500,"aksesLevel":{"n1":true}},"jlpt-n1-12":{"nama":"JLPT N1 1 tahun","paket":"12","harga":349999,"aksesLevel":{"n1":true}},"jlpt-n5-n4-1":{"nama":"JLPT N5 + N4 1 bulan","paket":"1","harga":30000,"aksesLevel":{"n5":true,"n4":true}},"jlpt-n5-n4-3":{"nama":"JLPT N5 + N4 3 bulan","paket":"3","harga":75000,"aksesLevel":{"n5":true,"n4":true}},"jlpt-n5-n4-12":{"nama":"JLPT N5 + N4 1 tahun","paket":"12","harga":169999,"aksesLevel":{"n5":true,"n4":true}},"jlpt-n5-n4-n3-1":{"nama":"JLPT N5 + N4 + N3 1 bulan","paket":"1","harga":50000,"aksesLevel":{"n5":true,"n4":true,"n3":true}},"jlpt-n5-n4-n3-3":{"nama":"JLPT N5 + N4 + N3 3 bulan","paket":"3","harga":125000,"aksesLevel":{"n5":true,"n4":true,"n3":true}},"jlpt-n5-n4-n3-12":{"nama":"JLPT N5 + N4 + N3 1 tahun","paket":"12","harga":299999,"aksesLevel":{"n5":true,"n4":true,"n3":true}},"jlpt-n2-n1-1":{"nama":"JLPT N2 + N1 1 bulan","paket":"1","harga":100000,"aksesLevel":{"n2":true,"n1":true}},"jlpt-n2-n1-3":{"nama":"JLPT N2 + N1 3 bulan","paket":"3","harga":250000,"aksesLevel":{"n2":true,"n1":true}},"jlpt-n2-n1-12":{"nama":"JLPT N2 + N1 1 tahun","paket":"12","harga":599999,"aksesLevel":{"n2":true,"n1":true}},"jlpt-all-level-n5-n1-12":{"nama":"JLPT All Level N5–N1 1 tahun","paket":"12","harga":799999,"aksesLevel":{"n5":true,"n4":true,"n3":true,"n2":true,"n1":true}},"jft-basic-complete-access-1":{"nama":"JFT-Basic Complete Access 1 bulan","paket":"1","harga":50000,"aksesJft":true},"jft-basic-complete-access-3":{"nama":"JFT-Basic Complete Access 3 bulan","paket":"3","harga":125000,"aksesJft":true},"jft-basic-complete-access-12":{"nama":"JFT-Basic Complete Access 1 tahun","paket":"12","harga":250000,"aksesJft":true},"building-cleaning-mensetsu-1":{"nama":"Building Cleaning + Mensetsu 1 bulan","paket":"1","harga":50000,"aksesSsw":true,"aksesSswBidang":{"building-cleaning":true}},"building-cleaning-mensetsu-3":{"nama":"Building Cleaning + Mensetsu 3 bulan","paket":"3","harga":125000,"aksesSsw":true,"aksesSswBidang":{"building-cleaning":true}},"building-cleaning-mensetsu-12":{"nama":"Building Cleaning + Mensetsu 1 tahun","paket":"12","harga":250000,"aksesSsw":true,"aksesSswBidang":{"building-cleaning":true}},"kaigo-mensetsu-1":{"nama":"Kaigo + Mensetsu 1 bulan","paket":"1","harga":50000,"aksesSsw":true,"aksesSswBidang":{"kaigo":true,"kaigo-jp":true}},"kaigo-mensetsu-3":{"nama":"Kaigo + Mensetsu 3 bulan","paket":"3","harga":125000,"aksesSsw":true,"aksesSswBidang":{"kaigo":true,"kaigo-jp":true}},"kaigo-mensetsu-12":{"nama":"Kaigo + Mensetsu 1 tahun","paket":"12","harga":250000,"aksesSsw":true,"aksesSswBidang":{"kaigo":true,"kaigo-jp":true}},"food-manufacturing-mensetsu-1":{"nama":"Food Manufacturing + Mensetsu 1 bulan","paket":"1","harga":50000,"aksesSsw":true,"aksesSswBidang":{"food-manufacturing":true}},"food-manufacturing-mensetsu-3":{"nama":"Food Manufacturing + Mensetsu 3 bulan","paket":"3","harga":125000,"aksesSsw":true,"aksesSswBidang":{"food-manufacturing":true}},"food-manufacturing-mensetsu-12":{"nama":"Food Manufacturing + Mensetsu 1 tahun","paket":"12","harga":250000,"aksesSsw":true,"aksesSswBidang":{"food-manufacturing":true}},"food-service-mensetsu-1":{"nama":"Food Service + Mensetsu 1 bulan","paket":"1","harga":50000,"aksesSsw":true,"aksesSswBidang":{"food-service":true}},"food-service-mensetsu-3":{"nama":"Food Service + Mensetsu 3 bulan","paket":"3","harga":125000,"aksesSsw":true,"aksesSswBidang":{"food-service":true}},"food-service-mensetsu-12":{"nama":"Food Service + Mensetsu 1 tahun","paket":"12","harga":250000,"aksesSsw":true,"aksesSswBidang":{"food-service":true}},"agriculture-mensetsu-1":{"nama":"Agriculture + Mensetsu 1 bulan","paket":"1","harga":30000,"aksesSsw":true,"aksesSswBidang":{"agriculture":true}},"agriculture-mensetsu-3":{"nama":"Agriculture + Mensetsu 3 bulan","paket":"3","harga":75000,"aksesSsw":true,"aksesSswBidang":{"agriculture":true}},"agriculture-mensetsu-12":{"nama":"Agriculture + Mensetsu 1 tahun","paket":"12","harga":150000,"aksesSsw":true,"aksesSswBidang":{"agriculture":true}},"construction-sipil-mensetsu-1":{"nama":"Construction – Sipil + Mensetsu 1 bulan","paket":"1","harga":75000,"aksesSsw":true,"aksesSswBidang":{"construction":true,"construction-bangunan":false,"construction-lifeline":false}},"construction-sipil-mensetsu-3":{"nama":"Construction – Sipil + Mensetsu 3 bulan","paket":"3","harga":187500,"aksesSsw":true,"aksesSswBidang":{"construction":true,"construction-bangunan":false,"construction-lifeline":false}},"construction-sipil-mensetsu-12":{"nama":"Construction – Sipil + Mensetsu 1 tahun","paket":"12","harga":375000,"aksesSsw":true,"aksesSswBidang":{"construction":true,"construction-bangunan":false,"construction-lifeline":false}},"construction-bangunan-mensetsu-1":{"nama":"Construction – Bangunan + Mensetsu 1 bulan","paket":"1","harga":75000,"aksesSsw":true,"aksesSswBidang":{"construction-bangunan":true}},"construction-bangunan-mensetsu-3":{"nama":"Construction – Bangunan + Mensetsu 3 bulan","paket":"3","harga":187500,"aksesSsw":true,"aksesSswBidang":{"construction-bangunan":true}},"construction-bangunan-mensetsu-12":{"nama":"Construction – Bangunan + Mensetsu 1 tahun","paket":"12","harga":375000,"aksesSsw":true,"aksesSswBidang":{"construction-bangunan":true}},"construction-lifeline-mensetsu-1":{"nama":"Construction – Lifeline + Mensetsu 1 bulan","paket":"1","harga":75000,"aksesSsw":true,"aksesSswBidang":{"construction-lifeline":true}},"construction-lifeline-mensetsu-3":{"nama":"Construction – Lifeline + Mensetsu 3 bulan","paket":"3","harga":187500,"aksesSsw":true,"aksesSswBidang":{"construction-lifeline":true}},"construction-lifeline-mensetsu-12":{"nama":"Construction – Lifeline + Mensetsu 1 tahun","paket":"12","harga":375000,"aksesSsw":true,"aksesSswBidang":{"construction-lifeline":true}},"accommodation-mensetsu-1":{"nama":"Accommodation + Mensetsu 1 bulan","paket":"1","harga":50000,"aksesSsw":true,"aksesSswBidang":{"accommodation":true}},"accommodation-mensetsu-3":{"nama":"Accommodation + Mensetsu 3 bulan","paket":"3","harga":125000,"aksesSsw":true,"aksesSswBidang":{"accommodation":true}},"accommodation-mensetsu-12":{"nama":"Accommodation + Mensetsu 1 tahun","paket":"12","harga":250000,"aksesSsw":true,"aksesSswBidang":{"accommodation":true}},"livestock-mensetsu-1":{"nama":"Livestock + Mensetsu 1 bulan","paket":"1","harga":30000,"aksesSsw":true,"aksesSswBidang":{"livestock":true}},"livestock-mensetsu-3":{"nama":"Livestock + Mensetsu 3 bulan","paket":"3","harga":75000,"aksesSsw":true,"aksesSswBidang":{"livestock":true}},"livestock-mensetsu-12":{"nama":"Livestock + Mensetsu 1 tahun","paket":"12","harga":150000,"aksesSsw":true,"aksesSswBidang":{"livestock":true}},"fishery-mensetsu-1":{"nama":"Fishery + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"fishery":true}},"fishery-mensetsu-3":{"nama":"Fishery + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"fishery":true}},"fishery-mensetsu-12":{"nama":"Fishery + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"fishery":true}},"auto-maintenance-mensetsu-1":{"nama":"Auto Maintenance + Mensetsu 1 bulan","paket":"1","harga":75000,"aksesSsw":true,"aksesSswBidang":{"auto-maintenance":true}},"auto-maintenance-mensetsu-3":{"nama":"Auto Maintenance + Mensetsu 3 bulan","paket":"3","harga":187500,"aksesSsw":true,"aksesSswBidang":{"auto-maintenance":true}},"auto-maintenance-mensetsu-12":{"nama":"Auto Maintenance + Mensetsu 1 tahun","paket":"12","harga":375000,"aksesSsw":true,"aksesSswBidang":{"auto-maintenance":true}},"industrial-manufacturing-mesin-logam-mensetsu-1":{"nama":"Industrial Manufacturing – Mesin Logam +  1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"jaim-machine-metal":true}},"industrial-manufacturing-mesin-logam-mensetsu-3":{"nama":"Industrial Manufacturing – Mesin Logam +  3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"jaim-machine-metal":true}},"industrial-manufacturing-mesin-logam-mensetsu-12":{"nama":"Industrial Manufacturing – Mesin Logam +  1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"jaim-machine-metal":true}},"industrial-manufacturing-elektronik-mensetsu-1":{"nama":"Industrial Manufacturing – Elektronik + M 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"jaim-elec-electronic":true}},"industrial-manufacturing-elektronik-mensetsu-3":{"nama":"Industrial Manufacturing – Elektronik + M 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"jaim-elec-electronic":true}},"industrial-manufacturing-elektronik-mensetsu-12":{"nama":"Industrial Manufacturing – Elektronik + M 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"jaim-elec-electronic":true}},"industrial-manufacturing-permukaan-logam-mensetsu-1":{"nama":"Industrial Manufacturing – Permukaan Loga 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"jaim-metal-surface":true}},"industrial-manufacturing-permukaan-logam-mensetsu-3":{"nama":"Industrial Manufacturing – Permukaan Loga 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"jaim-metal-surface":true}},"industrial-manufacturing-permukaan-logam-mensetsu-12":{"nama":"Industrial Manufacturing – Permukaan Loga 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"jaim-metal-surface":true}},"wood-industry-mensetsu-1":{"nama":"Wood Industry + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"wood-industry":true}},"wood-industry-mensetsu-3":{"nama":"Wood Industry + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"wood-industry":true}},"wood-industry-mensetsu-12":{"nama":"Wood Industry + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"wood-industry":true}},"auto-transport-mensetsu-1":{"nama":"Auto Transport + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"auto-transport":true}},"auto-transport-mensetsu-3":{"nama":"Auto Transport + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"auto-transport":true}},"auto-transport-mensetsu-12":{"nama":"Auto Transport + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"auto-transport":true}},"forestry-mensetsu-1":{"nama":"Forestry + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"forestry":true}},"forestry-mensetsu-3":{"nama":"Forestry + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"forestry":true}},"forestry-mensetsu-12":{"nama":"Forestry + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"forestry":true}},"linen-supply-mensetsu-1":{"nama":"Linen Supply + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"linen-supply":true}},"linen-supply-mensetsu-3":{"nama":"Linen Supply + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"linen-supply":true}},"linen-supply-mensetsu-12":{"nama":"Linen Supply + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"linen-supply":true}},"railway-jalur-mensetsu-1":{"nama":"Railway – Jalur + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"railway-track":true}},"railway-jalur-mensetsu-3":{"nama":"Railway – Jalur + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"railway-track":true}},"railway-jalur-mensetsu-12":{"nama":"Railway – Jalur + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"railway-track":true}},"railway-listrik-mensetsu-1":{"nama":"Railway – Listrik + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"railway-electrical":true}},"railway-listrik-mensetsu-3":{"nama":"Railway – Listrik + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"railway-electrical":true}},"railway-listrik-mensetsu-12":{"nama":"Railway – Listrik + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"railway-electrical":true}},"railway-kereta-mensetsu-1":{"nama":"Railway – Kereta + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"railway-vehicle":true}},"railway-kereta-mensetsu-3":{"nama":"Railway – Kereta + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"railway-vehicle":true}},"railway-kereta-mensetsu-12":{"nama":"Railway – Kereta + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"railway-vehicle":true}},"shipbuilding-mensetsu-1":{"nama":"Shipbuilding + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"shipbuilding":true}},"shipbuilding-mensetsu-3":{"nama":"Shipbuilding + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"shipbuilding":true}},"shipbuilding-mensetsu-12":{"nama":"Shipbuilding + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"shipbuilding":true}},"logistics-warehouse-mensetsu-1":{"nama":"Logistics Warehouse + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"logistics":true}},"logistics-warehouse-mensetsu-3":{"nama":"Logistics Warehouse + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"logistics":true}},"logistics-warehouse-mensetsu-12":{"nama":"Logistics Warehouse + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"logistics":true}},"recycling-mensetsu-1":{"nama":"Recycling + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"recycling":true}},"recycling-mensetsu-3":{"nama":"Recycling + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"recycling":true}},"recycling-mensetsu-12":{"nama":"Recycling + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"recycling":true}},"aviation-ground-handling-mensetsu-1":{"nama":"Aviation – Ground Handling + Mensetsu 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"aviation-gh":true}},"aviation-ground-handling-mensetsu-3":{"nama":"Aviation – Ground Handling + Mensetsu 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"aviation-gh":true}},"aviation-ground-handling-mensetsu-12":{"nama":"Aviation – Ground Handling + Mensetsu 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"aviation-gh":true}},"aviation-aircraft-maintenance-mensetsu-1":{"nama":"Aviation – Aircraft Maintenance + Mensets 1 bulan","paket":"1","harga":100000,"aksesSsw":true,"aksesSswBidang":{"aviation-am":true}},"aviation-aircraft-maintenance-mensetsu-3":{"nama":"Aviation – Aircraft Maintenance + Mensets 3 bulan","paket":"3","harga":250000,"aksesSsw":true,"aksesSswBidang":{"aviation-am":true}},"aviation-aircraft-maintenance-mensetsu-12":{"nama":"Aviation – Aircraft Maintenance + Mensets 1 tahun","paket":"12","harga":500000,"aksesSsw":true,"aksesSswBidang":{"aviation-am":true}}}/*/PRODUK*/;

const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = (s) => b64u(new TextEncoder().encode(s));
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));

/* Header tanda tangan DOKU (non-SNAP): HMAC-SHA256 base64 dari baris Client-Id, Request-Id, Request-Timestamp,
   Request-Target, dan Digest (base64 SHA-256 body, hanya POST), dipisah \n, dengan Secret Key. */
async function dokuHeaders(env, target, body) {
  const id = crypto.randomUUID(), ts = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const baris = ["Client-Id:" + env.DOKU_CLIENT_ID, "Request-Id:" + id, "Request-Timestamp:" + ts, "Request-Target:" + target];
  if (body != null) baris.push("Digest:" + b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body))));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.DOKU_SECRET_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = b64(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(baris.join("\n"))));
  return { "Client-Id": env.DOKU_CLIENT_ID, "Request-Id": id, "Request-Timestamp": ts, Signature: "HMACSHA256=" + sig, "Content-Type": "application/json" };
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64uStr(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3300 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(head + "." + claim));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + head + "." + claim + "." + b64u(sig) });
  if (!r.ok) throw new Error("token " + r.status);
  return (await r.json()).access_token;
}

/* nilai JS <-> nilai Firestore REST */
const enc = (v) => typeof v === "string" ? { stringValue: v } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? { integerValue: String(Math.round(v)) } : { mapValue: { fields: encMap(v) } };
const encMap = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const dec = (v) => !v ? undefined : "stringValue" in v ? v.stringValue : "integerValue" in v ? Number(v.integerValue)
  : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue : "mapValue" in v ? fields(v.mapValue) : undefined;
const fields = (doc) => Object.fromEntries(Object.entries(doc?.fields || {}).map(([k, v]) => [k, dec(v)]));

function firestore(sa, tok) {
  const auth = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };
  const root = `projects/${sa.project_id}/databases/(default)/documents`;
  const api = "https://firestore.googleapis.com/v1/";
  return {
    auth,
    baca: async (path) => {
      const r = await fetch(api + root + "/" + path, { headers: auth });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("firestore " + r.status);
      return r.json();
    },
    tulis: (path, data, doc) => ({ update: { name: root + "/" + path, fields: encMap(data) }, updateMask: { fieldPaths: Object.keys(data) },
      currentDocument: doc ? { updateTime: doc.updateTime } : { exists: false } }),
    commit: async (writes) => {
      const r = await fetch(api + root + ":commit", { method: "POST", headers: auth, body: JSON.stringify({ writes }) });
      if (!r.ok) throw new Error("commit " + r.status); // tidak ada yang tertulis separuh; admin bisa memproses ulang
    },
  };
}

// DOKU menolak (400) nama barang dengan huruf di luar ASCII, misalnya tanda "–" di "JLPT All Level N5–N1".
const namaDoku = (n) => String(n).replace(/[\u2010-\u2015]/g, "-").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim().slice(0, 255);

async function bayar(req, env, out) {
  const t = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: t }) });
  const u = r.ok ? (await r.json())?.users?.[0] : null;
  if (!u || u.disabled) return out(401, { error: "Login dulu ya." });
  const kode = String((await req.json().catch(() => null))?.produk || "");
  const produk = Object.hasOwn(PRODUK, kode) ? PRODUK[kode] : null;
  if (!produk || !HARI[produk.paket] || !(produk.harga > 0)) return out(400, { error: "Paket tidak dikenal." });

  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const db = firestore(sa, await accessToken(sa));
  // Tolak sebelum siswa membayar, supaya uang tidak masuk untuk akun yang tidak bisa diaktifkan.
  const prof = await db.baca("siswa/" + u.localId);
  if (!prof) return out(400, { error: "Profil siswamu belum ada. Buka halaman utama Shirose sekali, lalu coba lagi." });
  const ps = fields(prof);
  if ((ps.role || "student") !== "student") return out(400, { error: "Akun guru/admin tidak perlu berlangganan." });
  if (ps.memberPaket === "permanen") return out(400, { error: "Akunmu sudah punya akses permanen, jadi tidak perlu berlangganan lagi." });
  const orderId ="shr-" + Date.now().toString(36) + "-" + [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, "0")).join("");
  const email = String(u.email || "").toLowerCase();
  await db.commit([db.tulis("bayar_trx/" + orderId, { uid: u.localId, email, produk: kode, harga: produk.harga, status: "menunggu", waktu: Date.now() })]);

  const body = JSON.stringify({
    order: { amount: produk.harga, invoice_number: orderId,
      callback_url: (ORIGINS.includes(req.headers.get("Origin")) ? req.headers.get("Origin") : ORIGINS[0]) + "/?bayar=" + orderId, line_items: [{ name: namaDoku(produk.nama), price: produk.harga, quantity: 1 }] },
    payment: { payment_due_date: 60 },
    customer: email ? { email } : undefined,
    additional_info: { override_notification_url: new URL(req.url).origin + "/notif?k=" + encodeURIComponent(env.WEBHOOK_KUNCI) },
  });
  const r2 = await fetch(env.DOKU_API + "/checkout/v1/payment", { method: "POST", headers: await dokuHeaders(env, "/checkout/v1/payment", body), body });
  if (!r2.ok) { console.log("doku tolak", r2.status, (await r2.text().catch(() => "")).slice(0, 300)); throw new Error("doku " + r2.status); }
  const url = (await r2.json())?.response?.payment?.url;
  if (!url) throw new Error("doku tanpa url");
  return out(200, { redirect_url: url });
}

async function notif(req, env, out) {
  if (!env.WEBHOOK_KUNCI || new URL(req.url).searchParams.get("k") !== env.WEBHOOK_KUNCI) return out(401, { error: "Ditolak." });
  // Notifikasi Checkout berupa JSON; notifikasi QRIS lama berupa form (INVOICE=...). Isinya tidak dipercaya,
  // hanya nomor order yang diambil, lalu status dicek ulang ke DOKU.
  const mentah = await req.text().catch(() => "");
  let id = "";
  try { id = JSON.parse(mentah)?.order?.invoice_number || ""; } catch (e) { id = new URLSearchParams(mentah).get("INVOICE") || ""; }
  return proses(String(id), env, out);
}

// Dipanggil situs saat siswa kembali dari DOKU (dan oleh tombol cek). Tanpa login pun aman: yang diaktifkan
// hanya akun yang tercatat di order itu, dan hanya setelah DOKU sendiri menyatakan lunas.
async function cek(req, env, out) {
  return proses(String((await req.json().catch(() => null))?.order || ""), env, out);
}

async function proses(id, env, out) {
  if (!ORDER.test(id)) return out(200, { abaikan: "bukan order Shirose" });

  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const db = firestore(sa, await accessToken(sa));
  const lama = await db.baca("bayar_trx/" + id);
  if (!lama) return out(200, { abaikan: "order tidak dikenal" });
  const c = fields(lama);
  if (c.status === "aktif") return out(200, { ok: true, sudah: true });

  const target = "/orders/v1/status/" + id;
  const cek = await fetch(env.DOKU_API + target, { headers: await dokuHeaders(env, target, null) });
  if (cek.status === 404) return out(200, { abaikan: "transaksi tidak ada di DOKU" });
  if (!cek.ok) throw new Error("doku " + cek.status);
  const trx = await cek.json();
  if (trx?.order?.invoice_number !== id) return out(200, { abaikan: "transaksi tidak ada di DOKU" });
  if (trx?.transaction?.status !== "SUCCESS") return out(200, { abaikan: "belum lunas" });

  const nominal = Math.round(Number(trx.order.amount)) || 0;
  const tunda = async (alasan) => {
    console.log("perlu_cek", id, alasan);
    await db.commit([db.tulis("bayar_trx/" + id, { status: "perlu_cek", alasan, nominal }, lama)]);
    return out(200, { ok: false, alasan });
  };
  const produk = Object.hasOwn(PRODUK, c.produk) ? PRODUK[c.produk] : null;
  if (!produk || !HARI[produk.paket]) return tunda("produk tidak dikenal");
  if (!(nominal >= c.harga)) return tunda("nominal kurang");

  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${sa.project_id}/accounts:lookup`, { method: "POST", headers: db.auth, body: JSON.stringify({ localId: [c.uid] }) });
  if (!r.ok) throw new Error("lookup " + r.status);
  const akun = (await r.json()).users?.[0];
  if (!akun || akun.disabled) return tunda("akun tidak ditemukan");

  const doc = await db.baca("siswa/" + c.uid);
  if (!doc) return tunda("profil siswa belum ada");
  const s = fields(doc);
  const sampai = Number(s.memberSampai) || 0;
  if ((s.role || "student") !== "student") return tunda("akun staf");
  if (s.memberPaket === "permanen") return tunda("sudah permanen");
  if (s.status === "nonaktif" && !(sampai && sampai < Date.now())) return tunda("akun dinonaktifkan");

  // Tiap paket punya masa aktif sendiri: beli N4 lagi = N4 ditambah, paket lain tidak ikut bertambah.
  const d = new Date(Date.now() + 25200000); // WIB
  await db.commit([
    db.tulis("siswa/" + c.uid, {
      ...hitungAkses(s, produk, HARI[produk.paket], Date.now()), memberPaket: produk.paket,
      kelas: "Membership " + BULAN[d.getUTCMonth()] + " " + d.getUTCFullYear(), status: "aktif", kosong: false,
    }, doc),
    db.tulis("bayar_trx/" + id, { status: "aktif", nominal, dibayar: Date.now() }, lama),
  ]);
  return out(200, { ok: true });
}

// Dijalankan Cloudflare tiap jam (Cron Trigger): tutup paket yang masa aktifnya sudah lewat.
async function rapikan(env) {
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const db = firestore(sa, await accessToken(sa)), now = Date.now();
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents:runQuery`, {
    method: "POST", headers: db.auth, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "siswa" }], limit: 200,
      where: { fieldFilter: { field: { fieldPath: "aksesHabis" }, op: "LESS_THAN_OR_EQUAL", value: { integerValue: String(now) } } } } }) });
  if (!r.ok) throw new Error("runQuery " + r.status);
  let n = 0;
  for (const { document: doc } of await r.json()) {
    if (!doc) continue;
    const { memberSampai, ...f } = hitungAkses(fields(doc), null, 0, now);   // memberSampai biarkan: Rules sudah menutup akun yang habis
    try { await db.commit([db.tulis("siswa/" + doc.name.split("/").pop(), f, doc)]); n++; } catch (e) { console.log("rapikan gagal", e.message); }
  }
  console.log("rapikan", n);
}

export default {
  async scheduled(event, env, ctx) { ctx.waitUntil(rapikan(env)); },
  async fetch(req, env) {
    const o = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
    const out = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return out(405, { error: "POST saja" });
    const path = new URL(req.url).pathname;
    try {
      if (path === "/bayar") return await bayar(req, env, out);
      if (path === "/notif") return await notif(req, env, out);
      if (path === "/cek") return await cek(req, env, out);
      return out(404, { error: "Tidak ada." });
    } catch (e) { console.log("gagal", e && e.message); return out(500, { error: "Gagal diproses." }); }
  },
};
