/* =====================================================================
 * SHIROSE BAYAR MIDTRANS — Cloudflare Worker: bayar membership lewat Midtrans Snap.
 * BELUM DIDEPLOY. Uji dulu di sandbox Midtrans.
 *
 * POST /bayar   Authorization: Bearer <Firebase ID token>, body { "produk": "<kode>" }
 *               -> { redirect_url } halaman bayar Midtrans (QRIS, VA, GoPay, ...).
 * POST /notif?k=<WEBHOOK_KUNCI>   URL notifikasi di Midtrans: Settings -> Payment -> Notification URL.
 *
 * Secret: FIREBASE_SERVICE_ACCOUNT, MIDTRANS_SERVER_KEY, WEBHOOK_KUNCI (string acak panjang)
 * Variable:
 *   MIDTRANS_API  = https://api.sandbox.midtrans.com (sandbox) atau https://api.midtrans.com
 *   MIDTRANS_SNAP = https://app.sandbox.midtrans.com (sandbox) atau https://app.midtrans.com
 *   PRODUK        = JSON { "<kode>": { "nama": "Membership N5 1 bulan", "paket": "1"|"3"|"12", "harga": 20000,
 *                   "aksesLevel": {"n5": true}, "aksesJft": false, "aksesSsw": false, "aksesSswBidang": {} } }
 *
 * Isi notifikasi TIDAK dipercaya: hanya order_id dipakai, lalu status & nominal dicek ulang ke API Midtrans.
 * Akun pembeli diikat saat /bayar (dari ID token), bukan dari email di notifikasi.
 * Catatan transaksi: koleksi midtrans_trx (menunggu -> aktif, atau perlu_cek untuk dicek admin).
 * ===================================================================== */
const API_KEY = "AIzaSyCPdZmpHeAOIRcFNSfoiLj-HmNTHettrQo";
const ORIGINS = ["https://shirosenihongo.com", "https://www.shirosenihongo.com", "https://shirose-nihongo.github.io"];
const HARI = { "1": 30, "3": 90, "12": 365 };
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const ORDER = /^shr-[a-z0-9]{6,12}-[a-f0-9]{8}$/;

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

/* nilai JS <-> nilai Firestore REST */
const enc = (v) => typeof v === "string" ? { stringValue: v } : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? { integerValue: String(Math.round(v)) } : { mapValue: { fields: encMap(v) } };
const encMap = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const dec = (v) => !v ? undefined : "stringValue" in v ? v.stringValue : "integerValue" in v ? Number(v.integerValue)
  : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue : undefined;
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
      if (!r.ok) throw new Error("commit " + r.status); // Midtrans mengirim ulang; tidak ada yang tertulis separuh
    },
  };
}

async function bayar(req, env, out) {
  const t = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: t }) });
  const u = r.ok ? (await r.json())?.users?.[0] : null;
  if (!u || u.disabled) return out(401, { error: "Login dulu ya." });
  const kode = String((await req.json().catch(() => null))?.produk || "");
  const semua = JSON.parse(env.PRODUK);
  const produk = Object.hasOwn(semua, kode) ? semua[kode] : null;
  if (!produk || !HARI[produk.paket] || !(produk.harga > 0)) return out(400, { error: "Paket tidak dikenal." });

  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const db = firestore(sa, await accessToken(sa));
  const orderId = "shr-" + Date.now().toString(36) + "-" + [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, "0")).join("");
  const email = String(u.email || "").toLowerCase();
  await db.commit([db.tulis("midtrans_trx/" + orderId, { uid: u.localId, email, produk: kode, harga: produk.harga, status: "menunggu", waktu: Date.now() })]);

  const snap = await fetch(env.MIDTRANS_SNAP + "/snap/v1/transactions", { method: "POST",
    headers: { Authorization: "Basic " + btoa(env.MIDTRANS_SERVER_KEY + ":"), "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ transaction_details: { order_id: orderId, gross_amount: produk.harga },
      item_details: [{ id: kode, name: String(produk.nama || "Membership Shirose").slice(0, 50), price: produk.harga, quantity: 1 }],
      customer_details: email ? { email } : undefined }) });
  if (!snap.ok) throw new Error("snap " + snap.status);
  return out(200, { redirect_url: (await snap.json()).redirect_url });
}

async function notif(req, env, out) {
  if (!env.WEBHOOK_KUNCI || new URL(req.url).searchParams.get("k") !== env.WEBHOOK_KUNCI) return out(401, { error: "Ditolak." });
  const id = String((await req.json().catch(() => null))?.order_id || "");
  if (!ORDER.test(id)) return out(200, { abaikan: "bukan order Shirose" });

  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const db = firestore(sa, await accessToken(sa));
  const lama = await db.baca("midtrans_trx/" + id);
  if (!lama) return out(200, { abaikan: "order tidak dikenal" });
  const c = fields(lama);
  if (c.status === "aktif") return out(200, { ok: true, sudah: true });

  const cek = await fetch(`${env.MIDTRANS_API}/v2/${id}/status`, { headers: { Authorization: "Basic " + btoa(env.MIDTRANS_SERVER_KEY + ":"), Accept: "application/json" } });
  if (!cek.ok) throw new Error("midtrans " + cek.status);
  const trx = await cek.json();
  if (trx.order_id !== id || trx.status_code === "404") return out(200, { abaikan: "transaksi tidak ada di Midtrans" });
  const lunas = trx.transaction_status === "settlement" || trx.transaction_status === "capture";
  if (!lunas || (trx.fraud_status && trx.fraud_status !== "accept")) return out(200, { abaikan: "belum lunas" });

  const nominal = Math.round(Number(trx.gross_amount)) || 0;
  const tunda = async (alasan) => {
    console.log("perlu_cek", id, alasan);
    await db.commit([db.tulis("midtrans_trx/" + id, { status: "perlu_cek", alasan, nominal }, lama)]);
    return out(200, { ok: false, alasan });
  };
  const produk = JSON.parse(env.PRODUK)[c.produk];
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

  // Sama seperti mayar-worker: akses diganti sesuai paket yang dibeli, masa berlaku ditambah.
  const d = new Date(Date.now() + 25200000); // WIB
  await db.commit([
    db.tulis("siswa/" + c.uid, {
      memberPaket: produk.paket, memberSampai: Math.max(Date.now(), sampai) + HARI[produk.paket] * 86400000,
      kelas: "Membership " + BULAN[d.getUTCMonth()] + " " + d.getUTCFullYear(), status: "aktif", kosong: false,
      aksesLevel: produk.aksesLevel || {}, aksesJft: !!produk.aksesJft, aksesSsw: !!produk.aksesSsw, aksesSswBidang: produk.aksesSswBidang || {},
    }, doc),
    db.tulis("midtrans_trx/" + id, { status: "aktif", nominal, dibayar: Date.now() }, lama),
  ]);
  return out(200, { ok: true });
}

export default {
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
      return out(404, { error: "Tidak ada." });
    } catch (e) { console.log("gagal", e && e.message); return out(500, { error: "Gagal diproses." }); }
  },
};
