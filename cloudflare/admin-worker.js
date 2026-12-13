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
