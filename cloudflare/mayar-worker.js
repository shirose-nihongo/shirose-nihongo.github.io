/* =====================================================================
 * SHIROSE BAYAR — Cloudflare Worker: webhook Mayar → aktifkan membership.
 * BELUM DIDEPLOY. Uji dulu di sandbox Mayar.
 *
 * Secret: FIREBASE_SERVICE_ACCOUNT, MAYAR_API_KEY, WEBHOOK_KUNCI (string acak panjang)
 * Variable:
 *   MAYAR_API = https://api.mayar.io/hl/v2 (sandbox) atau https://api.mayar.id/hl/v2
 *   PRODUK    = JSON { "<id link pembayaran Mayar>": { "paket": "1"|"3"|"12", "harga": 20000,
 *               "aksesLevel": {"n5": true}, "aksesJft": false, "aksesSsw": false, "aksesSswBidang": {} } }
 * URL webhook di Mayar: https://<worker>/?k=<WEBHOOK_KUNCI>
 *
 * Isi webhook TIDAK dipercaya: hanya id transaksinya dipakai, lalu dicek ulang ke API Mayar.
 * Catatan transaksi: koleksi mayar_trx (status "aktif" atau "perlu_cek" untuk dicek admin).
 * ===================================================================== */
const HARI = { "1": 30, "3": 90, "12": 365 };
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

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

export default {
  async fetch(req, env) {
    const out = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { "Content-Type": "application/json" } });
    if (req.method !== "POST") return out(405, { error: "POST saja" });
    if (!env.WEBHOOK_KUNCI || new URL(req.url).searchParams.get("k") !== env.WEBHOOK_KUNCI) return out(401, { error: "Ditolak." });
    try {
      const body = await req.json().catch(() => null);
      const id = String(body?.data?.id || "");
      if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) return out(200, { abaikan: "tanpa id transaksi" });

      const cek = await fetch(`${env.MAYAR_API}/transactions/${id}`, { headers: { Authorization: "Bearer " + env.MAYAR_API_KEY } });
      if (cek.status === 404) return out(200, { abaikan: "transaksi tidak ada di Mayar" });
      if (!cek.ok) throw new Error("mayar " + cek.status);
      const trx = (await cek.json()).data;
      if (trx?.status !== "paid") return out(200, { abaikan: "belum lunas" });

      const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
      const auth = { Authorization: "Bearer " + await accessToken(sa), "Content-Type": "application/json" };
      const root = `projects/${sa.project_id}/databases/(default)/documents`;
      const api = "https://firestore.googleapis.com/v1/";
      const baca = async (path) => {
        const r = await fetch(api + root + "/" + path, { headers: auth });
        if (r.status === 404) return null;
        if (!r.ok) throw new Error("firestore " + r.status);
        return r.json();
      };
      const lama = await baca("mayar_trx/" + id);
      if (lama?.fields?.status?.stringValue === "aktif") return out(200, { ok: true, sudah: true });
      const syarat = (doc) => doc ? { updateTime: doc.updateTime } : { exists: false };
      const tulis = (path, data, doc) => ({ update: { name: root + "/" + path, fields: encMap(data) }, updateMask: { fieldPaths: Object.keys(data) }, currentDocument: syarat(doc) });
      const commit = async (writes) => {
        const r = await fetch(api + root + ":commit", { method: "POST", headers: auth, body: JSON.stringify({ writes }) });
        if (!r.ok) throw new Error("commit " + r.status); // Mayar/admin bisa kirim ulang; tidak ada yang tertulis separuh
      };
      const email = String(trx.customer?.email || "").trim().toLowerCase();
      const catat = { email, nominal: Number(trx.amount) || 0, produk: String(trx.paymentLink?.id || ""), waktu: Date.now() };
      const tunda = async (alasan) => {
        console.log("perlu_cek", id, alasan);
        await commit([tulis("mayar_trx/" + id, { ...catat, status: "perlu_cek", alasan }, lama)]);
        return out(200, { ok: false, alasan });
      };

      const produk = JSON.parse(env.PRODUK)[catat.produk];
      if (!produk || !HARI[produk.paket]) return tunda("produk tidak dikenal");
      if (!(catat.nominal >= produk.harga)) return tunda("nominal kurang");

      const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${sa.project_id}/accounts:lookup`, { method: "POST", headers: auth, body: JSON.stringify({ email: [email] }) });
      if (!r.ok) throw new Error("lookup " + r.status);
      const akun = (await r.json()).users?.[0];
      if (!akun || akun.disabled) return tunda("akun tidak ditemukan");
      // Tanpa verifikasi, orang lain bisa mendaftar memakai email pembeli lalu menerima paketnya.
      if (!akun.emailVerified) return tunda("email belum diverifikasi");

      const doc = await baca("siswa/" + akun.localId);
      if (!doc) return tunda("profil siswa belum ada");
      const s = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, dec(v)]));
      const sampai = Number(s.memberSampai) || 0;
      if ((s.role || "student") !== "student") return tunda("akun staf");
      if (s.memberPaket === "permanen") return tunda("sudah permanen");
      if (s.status === "nonaktif" && !(sampai && sampai < Date.now())) return tunda("akun dinonaktifkan");

      // Sama seperti kode membership: akses diganti sesuai paket yang dibeli, masa berlaku ditambah.
      const d = new Date(Date.now() + 25200000); // WIB
      await commit([
        tulis("siswa/" + akun.localId, {
          memberPaket: produk.paket, memberSampai: Math.max(Date.now(), sampai) + HARI[produk.paket] * 86400000,
          kelas: "Membership " + BULAN[d.getUTCMonth()] + " " + d.getUTCFullYear(), status: "aktif", kosong: false,
          aksesLevel: produk.aksesLevel || {}, aksesJft: !!produk.aksesJft, aksesSsw: !!produk.aksesSsw, aksesSswBidang: produk.aksesSswBidang || {},
        }, doc),
        tulis("mayar_trx/" + id, { ...catat, status: "aktif", uid: akun.localId }, lama),
      ]);
      return out(200, { ok: true });
    } catch (e) { console.log("gagal", e && e.message); return out(500, { error: "Gagal diproses." }); }
  },
};
