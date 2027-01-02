/* =====================================================================
 * SHIROSE ADMIN — Cloudflare Worker: guru/admin mengganti password siswa.
 * Password TIDAK pernah dibaca/disimpan; hanya di-set baru lewat Firebase Admin API.
 *
 * Deploy: Cloudflare → Workers → buat Worker "shirose-admin" → tempel kode ini.
 * Secret (Settings → Variables → Secret):
 *   FIREBASE_SERVICE_ACCOUNT = isi file JSON service account (Firebase Console →
 *     Project settings → Service accounts → Generate new private key).
 * Hak: guru → hanya siswa; admin/moderator/pemilik → siapa pun kecuali moderator/pemilik lain.
 * ===================================================================== */
const API_KEY = "AIzaSyCPdZmpHeAOIRcFNSfoiLj-HmNTHettrQo";
const OWNER = "randitsmuhamad50@gmail.com";
const ORIGINS = ["https://shirosenihongo.com", "https://www.shirosenihongo.com", "https://shirose-nihongo.github.io"];

const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = (s) => b64u(new TextEncoder().encode(s));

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
async function verify(idToken) {
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }) });
  if (!r.ok) return null;
  const u = (await r.json())?.users?.[0];
  return u && !u.disabled ? { uid: u.localId, email: String(u.email || "").toLowerCase() } : null;
}
async function profil(sa, tok, uid) {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/siswa/${encodeURIComponent(uid)}`, { headers: { Authorization: "Bearer " + tok } });
  if (!r.ok) return null;
  const f = (await r.json()).fields || {};
  return { role: f.role?.stringValue || "student", email: String(f.email?.stringValue || "").toLowerCase() };
}

/* ===== POST /kode — tukar kode unik berdurasi per paket (kode/{KODE}.paketPer = { n1: "12", jft: "12", "ssw_<slug>": "1" }).
 * Dijalankan server supaya siswa tidak bisa menulis tanggal per paketnya sendiri (Rules tidak bisa memeriksa isi peta).
 * - Kode belum terpakai: siswa yang sudah punya akun memperpanjang. Tiap paket di kode ditambah ke sisanya sendiri,
 *   paket lain yang masih aktif tetap (js/akses-paket.js tambahPaket). Kode ditandai terpakai oleh akun ini.
 * - Kode baru saja dipakai akun ini untuk mendaftar (kodeDaftar): tanggal per paket dihitung dari waktu kode dipakai. */
// Salinan dari js/akses-paket.js (node tools/admin-worker-paket.mjs) — jangan diubah di sini.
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
const HARI = { "1": 30, "3": 90, "12": 365 };
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const enc = (v) => typeof v === "string" ? { stringValue: v } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? { integerValue: String(Math.round(v)) } : { mapValue: { fields: encMap(v) } };
const encMap = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const dec = (v) => !v ? undefined : "stringValue" in v ? v.stringValue : "integerValue" in v ? Number(v.integerValue)
  : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue : "mapValue" in v ? fields(v.mapValue) : undefined;
const fields = (doc) => Object.fromEntries(Object.entries(doc?.fields || {}).map(([k, v]) => [k, dec(v)]));
async function bacaDoc(sa, tok, path) {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/${path}`, { headers: { Authorization: "Bearer " + tok } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("baca " + r.status);
  const j = await r.json(); return { f: fields(j), updateTime: j.updateTime };
}
async function tukarKode(sa, tok, caller, kodeRaw, out) {
  const kode = String(kodeRaw || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
  if (kode.length < 8) return out(400, { error: "Kode tidak valid." });
  const kd = await bacaDoc(sa, tok, "kode/" + kode), sw = await bacaDoc(sa, tok, "siswa/" + caller.uid);
  if (!kd) return out(404, { error: "Kode tidak ditemukan." });
  if (!sw) return out(404, { error: "Akun ini belum terdaftar. Hubungi admin." });
  const k = kd.f, s = sw.f, now = Date.now();
  if ((s.role || "student") !== "student") return out(403, { error: "Hanya untuk akun siswa." });
  const hariPer = {};
  for (const [key, p] of Object.entries(k.paketPer || {})) if (HARI[p] && /^(n[1-5]|jft|ssw_[a-z0-9-]+)$/.test(key)) hariPer[key] = HARI[p];
  if (!Object.keys(hariPer).length) return out(400, { error: "Kode ini tidak punya durasi per paket." });
  const paket = ["12", "3", "1"].find((p) => Object.values(k.paketPer).includes(p));
  let hasil, tulisKode, tulisSiswa;
  if (k.terpakai !== true) {
    if (s.status === "nonaktif" && !(Number(s.memberSampai) && Number(s.memberSampai) < now)) return out(403, { error: "Akun ini dinonaktifkan. Hubungi admin." });
    if (s.memberPaket === "permanen") return out(400, { error: "Akunmu sudah permanen, jadi tidak perlu kode lagi." });
    hasil = tambahPaket(s, hariPer, now);
    const d = new Date(now + 7 * 3600000);   // nama kelas mengikuti bulan di WIB
    tulisSiswa = { ...hasil, memberPaket: paket, kelas: "Membership " + BULAN[d.getUTCMonth()] + " " + d.getUTCFullYear(), status: "aktif", kodeTerakhir: kode, kosong: false };
    tulisKode = { terpakai: true, olehUid: caller.uid, terpakaiPada: now, paketDiterapkan: true };
  } else if (k.olehUid === caller.uid && s.kodeDaftar === kode && k.paketDiterapkan !== true) {
    hasil = tambahPaket({}, hariPer, Number(k.terpakaiPada) || now);
    tulisSiswa = { ...hasil };
    tulisKode = { paketDiterapkan: true };
  } else return out(409, { error: "Kode ini sudah dipakai." });
  const root = `projects/${sa.project_id}/databases/(default)/documents/`;
  const hapus = k.terpakai !== true ? ["demoSejak"] : [];
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents:commit`, { method: "POST",
    headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
    body: JSON.stringify({ writes: [
      { update: { name: root + "kode/" + kode, fields: encMap(tulisKode) }, updateMask: { fieldPaths: Object.keys(tulisKode) }, currentDocument: { updateTime: kd.updateTime } },
      // perpanjang: profil tidak boleh berubah sejak dibaca; daftar: cukup kodenya (profil baru bisa langsung disentuh situs)
      { update: { name: root + "siswa/" + caller.uid, fields: encMap(tulisSiswa) }, updateMask: { fieldPaths: [...Object.keys(tulisSiswa), ...hapus] }, currentDocument: k.terpakai !== true ? { updateTime: sw.updateTime } : { exists: true } },
    ] }) });
  if (!r.ok) return out(r.status === 400 || r.status === 409 ? 409 : 502, { error: "Kode sedang dipakai di tempat lain atau akun berubah. Coba lagi." });
  return out(200, { ok: true, aksesSampai: hasil.aksesSampai, memberSampai: hasil.memberSampai });
}

export default {
  async fetch(req, env) {
    const o = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
    const out = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return out(405, { error: "POST saja" });
    try {
      const caller = await verify((req.headers.get("Authorization") || "").replace(/^Bearer /, ""));
      if (!caller) return out(401, { error: "Belum login." });
      if (new URL(req.url).pathname === "/kode") {
        const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
        return await tukarKode(sa, await accessToken(sa), caller, (await req.json().catch(() => ({}))).kode, out);
      }
      const { uid, password } = await req.json();
      if (!uid || typeof password !== "string" || password.length < 6 || password.length > 100) return out(400, { error: "Password minimal 6 karakter." });
      const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
      const tok = await accessToken(sa);
      const isOwner = caller.email === OWNER;
      const me = isOwner ? { role: "developer" } : await profil(sa, tok, caller.uid);
      if (!me || !["guru", "admin", "developer"].includes(me.role)) return out(403, { error: "Hanya guru/admin." });
      const target = await profil(sa, tok, uid);
      if (!target) return out(404, { error: "Akun tidak ditemukan." });
      const tRole = target.role;
      if (target.email === OWNER || tRole === "developer") { if (!isOwner) return out(403, { error: "Akun ini tidak boleh diubah." }); }
      else if (me.role === "guru" && tRole !== "student") return out(403, { error: "Guru hanya boleh mengganti password siswa." });
      const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${sa.project_id}/accounts:update`, { method: "POST",
        headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ localId: uid, password }) });
      if (!r.ok) return out(502, { error: "Firebase menolak (" + r.status + ")." });
      return out(200, { ok: true });
    } catch (e) { return out(500, { error: "Gagal: " + (e && e.message || e) }); }
  },
};
