/* =====================================================================
 * SHIROSE DASHBOARD — Cloudflare Worker (khusus owner).
 * Mengumpulkan ringkasan: Firestore, Cloudflare (traffic + R2), GitHub, DOKU.
 * Semua secret hanya ada di Worker; frontend tidak pernah melihatnya.
 *
 * Deploy: Cloudflare → Workers → buat Worker "shirose-dashboard" → tempel kode ini.
 * Secret (Settings → Variables → Secret):
 *   FIREBASE_SERVICE_ACCOUNT = JSON service account Firebase (read Firestore).
 *   CF_API_TOKEN             = API token Cloudflare read-only (Analytics, R2).
 *   CF_ACCOUNT_ID            = ID akun Cloudflare (variable biasa juga boleh).
 *   CF_ZONE_ID               = ID zone shirosenihongo.com (untuk traffic).
 *   GH_TOKEN                 = fine-grained PAT GitHub read-only untuk repo.
 *   OWNER_EMAIL              = email Google owner dashboard.
 * Variable (biasa):
 *   GH_REPO = shirose-nihongo/shirose-nihongo.github.io
 *
 * Akses: hanya email yang sama dengan secret OWNER_EMAIL dan sudah diverifikasi.
 * Tidak ada email owner di kode. Cek dilakukan di server.
 * Setiap bagian dikerjakan terpisah: kalau satu gagal, bagian lain tetap tampil.
 * ===================================================================== */
const API_KEY = "AIzaSyCPdZmpHeAOIRcFNSfoiLj-HmNTHettrQo"; // API key web Firebase, memang publik
const ORIGINS = ["https://shirosenihongo.com", "https://www.shirosenihongo.com", "https://shirose-nihongo.github.io"];

const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = (s) => b64u(new TextEncoder().encode(s));

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64uStr(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3300 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(head + "." + claim));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + head + "." + claim + "." + b64u(sig) });
  if (!r.ok) throw new Error("token Google " + r.status);
  return (await r.json()).access_token;
}

/* Verifikasi ID token Firebase lewat Identity Toolkit. Hanya email OWNER_EMAIL yang sudah diverifikasi yang lolos. */
async function verifikasiOwner(idToken, env) {
  const owner = String(env.OWNER_EMAIL || "").trim().toLowerCase();
  if (!owner) return false;
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }),
  });
  if (!r.ok) return false;
  const u = (await r.json())?.users?.[0];
  return !!u && !u.disabled && u.emailVerified === true && String(u.email || "").toLowerCase() === owner;
}

/* ---------- bagian data ---------- */

async function bagianFirestore(env) {
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const tok = await accessToken(sa);
  const base = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
  const auth = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };

  const agg = await fetch(base + ":runAggregationQuery", {
    method: "POST", headers: auth,
    body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: "siswa" }] }, aggregations: [{ alias: "n", count: {} }] } }),
  });
  if (!agg.ok) throw new Error("Firestore " + agg.status);
  const jumlah = Number((await agg.json())?.[0]?.result?.aggregateFields?.n?.integerValue || 0);

  const terbaru = await fetch(base + ":runQuery", {
    method: "POST", headers: auth,
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "siswa" }], orderBy: [{ field: { fieldPath: "created" }, direction: "DESCENDING" }], limit: 5 } }),
  });
  const daftar = terbaru.ok ? (await terbaru.json()).filter((x) => x.document).map((x) => {
    const f = x.document.fields || {};
    return { nama: f.nama?.stringValue || "-", email: f.email?.stringValue || "-", dibuat: f.created?.timestampValue || x.document.updateTime };
  }) : [];

  return { siswaTotal: jumlah, siswaTerbaru: daftar, diperbarui: new Date().toISOString() };
}

async function bagianTraffic(env) {
  const tgl = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  const q = `query($zone: String!, $a: Date!, $b: Date!) { viewer { zones(filter: { zoneTag: $zone }) { httpRequests1dGroups(limit: 14, filter: { date_geq: $a, date_leq: $b }) { dimensions { date } sum { requests pageViews } uniq { uniques } } } } }`;
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST", headers: { Authorization: "Bearer " + env.CF_API_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: { zone: env.CF_ZONE_ID, a: tgl(13), b: tgl(0) } }),
  });
  if (!r.ok) throw new Error("Cloudflare GraphQL " + r.status);
  const j = await r.json();
  if (j.errors?.length) throw new Error(j.errors[0].message);
  const baris = j.data.viewer.zones[0]?.httpRequests1dGroups || [];
  return baris
    .map((b) => ({ tanggal: b.dimensions.date, permintaan: b.sum.requests, halaman: b.sum.pageViews, pengunjung: b.uniq.uniques }))
    .sort((a, b) => (a.tanggal < b.tanggal ? -1 : 1));
}

async function bagianR2(env) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/r2/buckets`, { headers: { Authorization: "Bearer " + env.CF_API_TOKEN } });
  if (!r.ok) throw new Error("R2 " + r.status);
  const buckets = (await r.json()).result?.buckets || [];
  // API bucket R2 tidak memberi ukuran penyimpanan; hanya daftar nama dan tanggal dibuat.
  return buckets.map((b) => ({ nama: b.name, dibuat: b.creation_date }));
}

async function bagianGitHub(env) {
  const h = { Authorization: "Bearer " + env.GH_TOKEN, Accept: "application/vnd.github+json", "User-Agent": "shirose-dashboard" };
  const [commits, pages] = await Promise.all([
    fetch(`https://api.github.com/repos/${env.GH_REPO}/commits?per_page=5`, { headers: h }),
    fetch(`https://api.github.com/repos/${env.GH_REPO}/pages/builds/latest`, { headers: h }),
  ]);
  if (!commits.ok) throw new Error("GitHub commits " + commits.status);
  const daftar = (await commits.json()).map((c) => ({ sha: c.sha.slice(0, 7), pesan: c.commit.message.split("\n")[0], waktu: c.commit.author.date }));
  const build = pages.ok ? await pages.json() : null;
  return { commitTerbaru: daftar, deployPages: build ? { status: build.status, waktu: build.updated_at } : null };
}

/* DOKU: belum terhubung. Isi setelah endpoint saldo/settlement DOKU dipastikan dari dokumentasi merchant. */
async function bagianDoku() {
  return { status: "belum_dikonfigurasi", pesan: "Endpoint saldo DOKU belum dipasang." };
}

async function jalankan(nama, fn) {
  try { return { nama, ok: true, data: await fn() }; }
  catch (e) { return { nama, ok: false, error: String(e.message || e) }; }
}

export default {
  async fetch(req, env) {
    const o = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "GET, OPTIONS", "Vary": "Origin" };
    const out = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "GET") return out(405, { error: "GET saja" });
    try {
      const idToken = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
      if (!idToken || !(await verifikasiOwner(idToken, env))) return out(403, { error: "Bukan owner." });
      const [firestore, traffic, r2, github, doku] = await Promise.all([
        jalankan("firestore", () => bagianFirestore(env)),
        jalankan("traffic", () => bagianTraffic(env)),
        jalankan("r2", () => bagianR2(env)),
        jalankan("github", () => bagianGitHub(env)),
        jalankan("doku", () => bagianDoku(env)),
      ]);
      return out(200, { firestore, traffic, r2, github, doku });
    } catch (e) {
      return out(500, { error: "Gagal memuat dashboard." });
    }
  },
};
