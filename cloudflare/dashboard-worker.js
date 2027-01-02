/* =====================================================================
 * SHIROSE DASHBOARD — Cloudflare Worker (khusus owner).
 * Mengumpulkan ringkasan: Firestore, uang masuk, Cloudflare (traffic + R2), GitHub, YouTube, Instagram,
 * daftar siswa + nomor WA, dan sisa kuota paket gratis.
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
 *   YT_API_KEY               = API key Google dengan YouTube Data API v3 aktif.
 *   YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN = (opsional) OAuth scope yt-analytics.readonly,
 *                              untuk share, disimpan ke playlist, dan subscriber per video.
 *   IG_TOKEN                 = token Instagram atau token system user Meta (akun Business/Creator).
 * Variable (biasa):
 *   GH_REPO    = shirose-nihongo/shirose-nihongo.github.io
 *   YT_CHANNEL = handle (@nama) atau ID channel (UC...).
 *   IG_USER_ID = (opsional) ID akun Instagram kalau tidak terdeteksi otomatis.
 *
 * Akses: hanya email yang sama dengan secret OWNER_EMAIL dan sudah diverifikasi.
 * Tidak ada email owner di kode. Cek dilakukan di server.
 * Setiap bagian dikerjakan terpisah: kalau satu gagal, bagian lain tetap tampil.
 * ===================================================================== */
const API_KEY = "AIzaSyCPdZmpHeAOIRcFNSfoiLj-HmNTHettrQo"; // API key web Firebase, memang publik
const ORIGINS = ["https://shirosenihongo.com", "https://www.shirosenihongo.com", "https://shirose-nihongo.github.io"];

const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = (s) => b64u(new TextEncoder().encode(s));

async function accessToken(sa, scope = "https://www.googleapis.com/auth/datastore") {
  const now = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64uStr(JSON.stringify({ iss: sa.client_email, scope, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3300 }));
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

function butuh(env, ...nama) {
  const kurang = nama.filter((n) => !env[n]);
  if (kurang.length) throw new Error("Belum diisi di Worker: " + kurang.join(", "));
}
const tanggalLalu = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

async function graphql(env, query, variables) {
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST", headers: { Authorization: "Bearer " + env.CF_API_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!r.ok) throw new Error("Cloudflare GraphQL " + r.status);
  const j = await r.json();
  if (j.errors?.length) throw new Error(j.errors[0].message);
  return j.data.viewer;
}

async function bagianFirestore(env) {
  butuh(env, "FIREBASE_SERVICE_ACCOUNT");
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const tok = await accessToken(sa);
  const base = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
  const auth = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };

  const ambil = async (koleksi, bidang) => {
    const r = await fetch(base + ":runQuery", {
      method: "POST", headers: auth,
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: koleksi }], select: { fields: bidang.map((fieldPath) => ({ fieldPath })) }, limit: 2000 } }),
    });
    if (!r.ok) throw new Error(koleksi + " " + r.status);
    return (await r.json()).filter((x) => x.document).map((x) => ({ id: x.document.name.split("/").pop(), f: x.document.fields || {}, diubah: x.document.updateTime }));
  };
  const [siswa, kontak] = await Promise.all([
    ambil("siswa", ["nama", "email", "kelas", "created", "role"]),
    ambil("kontak_wa", ["wa"]),
  ]);
  const wa = new Map(kontak.map((k) => [k.id, k.f.wa?.stringValue || ""]));
  const waktu = (v, cadangan) => v?.timestampValue || (v?.integerValue ? new Date(Number(v.integerValue)).toISOString() : cadangan);
  const daftar = siswa
    .filter((s) => (s.f.role?.stringValue || "student") === "student")
    .map((s) => ({ uid: s.id, nama: s.f.nama?.stringValue || "-", email: s.f.email?.stringValue || "-", kelas: s.f.kelas?.stringValue || "-", wa: wa.get(s.id) || "", dibuat: waktu(s.f.created, s.diubah) }))
    .sort((a, b) => Date.parse(b.dibuat) - Date.parse(a.dibuat));

  // Aktivitas 14 hari: dokumen siswa/{uid}/activity/m-YYYYMM (1 baca per siswa per bulan).
  const hari = Array.from({ length: 14 }, (_, i) => new Date(Date.now() + 25200000 - (13 - i) * 86400000).toISOString().slice(0, 10).replace(/-/g, ""));
  const bulan = [...new Set(hari.map((h) => h.slice(0, 6)))];
  const akar = base.split("/v1/")[1];
  const nama = daftar.flatMap((s) => bulan.map((b) => `${akar}/siswa/${s.uid}/activity/m-${b}`));
  const aktivitas = new Map();
  let catatanAktivitas = "";
  try {
    if (nama.length) {
      const r = await fetch(base + ":batchGet", { method: "POST", headers: auth, body: JSON.stringify({ documents: nama }) });
      if (!r.ok) throw new Error(String(r.status));
      const angka = (v) => Number(v?.integerValue ?? v?.doubleValue ?? 0);
      for (const x of await r.json()) {
        if (!x.found) continue;
        const uid = x.found.name.split("/").at(-3);
        const a = aktivitas.get(uid) || { hari: {}, terakhir: "" };
        const ts = x.found.fields?.lastTs?.timestampValue || "";
        if (ts > a.terakhir) a.terakhir = ts;
        for (const [ymd, v] of Object.entries(x.found.fields?.hari?.mapValue?.fields || {})) {
          if (!hari.includes(ymd)) continue;
          a.hari[ymd] = Object.fromEntries(Object.entries(v.mapValue?.fields || {}).map(([k, n]) => [k, angka(n)]));
        }
        aktivitas.set(uid, a);
      }
    }
  } catch (e) { catatanAktivitas = "Aktivitas belum terbaca: " + e.message; }

  return {
    siswaTotal: daftar.length, punyaWa: daftar.filter((s) => s.wa).length, hari, catatanAktivitas,
    siswa: daftar.map((s) => ({ ...s, aktivitas: aktivitas.get(s.uid)?.hari || {}, terakhir: aktivitas.get(s.uid)?.terakhir || "" })),
  };
}

/* Riwayat aktivitas bulan ini + 2 bulan sebelumnya. Hanya diambil kalau diminta: 1 baca per dokumen aktivitas.
 * Dua bentuk dokumen: bulanan m-YYYYMM { hari } dan harian lama YYYYMMDD (sama seperti listActivity di aplikasi). */
async function bagianRiwayat(env) {
  butuh(env, "FIREBASE_SERVICE_ACCOUNT");
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const tok = await accessToken(sa);
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents:runQuery`, {
    method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "activity", allDescendants: true }], limit: 20000 } }),
  });
  if (!r.ok) throw new Error("aktivitas " + r.status);
  const kini = new Date(Date.now() + 25200000);
  const bulan = [0, 1, 2].map((i) => new Date(Date.UTC(kini.getUTCFullYear(), kini.getUTCMonth() - i, 1)).toISOString().slice(0, 7).replace("-", ""));
  const dok = (await r.json()).filter((x) => x.document).map((x) => {
    const bagian = x.document.name.split("/");
    return { uid: bagian.at(-3), id: bagian.at(-1), f: x.document.fields || {} };
  });
  const lengkap = new Set(dok.filter((d) => d.id.startsWith("m-") && d.f.lengkap?.booleanValue).map((d) => d.uid + d.id.slice(2)));
  const siswa = {};
  const tambah = (uid, ymd, isi) => {
    const t = ((siswa[uid] ||= {})[ymd] ||= {});
    for (const [k, v] of Object.entries(isi)) { const n = Number(v?.integerValue ?? v?.doubleValue ?? 0); if (n) t[k] = (t[k] || 0) + n; }
  };
  for (const d of dok) {
    if (d.id.startsWith("m-")) {
      for (const [ymd, v] of Object.entries(d.f.hari?.mapValue?.fields || {})) if (bulan.includes(ymd.slice(0, 6))) tambah(d.uid, ymd, v.mapValue?.fields || {});
    } else if (/^\d{8}$/.test(d.id) && bulan.includes(d.id.slice(0, 6)) && !lengkap.has(d.uid + d.id.slice(0, 6))) tambah(d.uid, d.id, d.f);
  }
  return { bulan, siswa };
}

async function bagianTraffic(env) {
  butuh(env, "CF_API_TOKEN", "CF_ZONE_ID");
  const q = `query($zone: String!, $a: Date!, $b: Date!) { viewer { zones(filter: { zoneTag: $zone }) { httpRequests1dGroups(limit: 14, filter: { date_geq: $a, date_leq: $b }) { dimensions { date } sum { requests pageViews } uniq { uniques } } } } }`;
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST", headers: { Authorization: "Bearer " + env.CF_API_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: { zone: env.CF_ZONE_ID, a: tanggalLalu(13), b: tanggalLalu(0) } }),
  });
  if (!r.ok) throw new Error("Cloudflare GraphQL " + r.status);
  const j = await r.json();
  if (j.errors?.length) throw new Error(j.errors[0].message);
  const baris = j.data.viewer.zones[0]?.httpRequests1dGroups || [];
  return baris
    .map((b) => ({ tanggal: b.dimensions.date, permintaan: b.sum.requests, halaman: b.sum.pageViews, pengunjung: b.uniq.uniques }))
    .sort((a, b) => (a.tanggal < b.tanggal ? -1 : 1));
}

/* R2: daftar bucket (izin Account > Workers R2 Storage > Read) + ukuran & jumlah file dari
 * GraphQL Analytics (izin Account > Account Analytics > Read). Salah satu saja sudah cukup. */
async function bagianR2(env) {
  butuh(env, "CF_API_TOKEN", "CF_ACCOUNT_ID");
  const auth = { Authorization: "Bearer " + env.CF_API_TOKEN };
  const daftar = async () => {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/r2/buckets`, { headers: auth });
    if (!r.ok) throw new Error("daftar bucket " + r.status);
    return (await r.json()).result?.buckets || [];
  };
  const ukuran = async () => {
    const q = `query($akun: String!, $a: Date!) { viewer { accounts(filter: { accountTag: $akun }) { r2StorageAdaptiveGroups(limit: 1000, filter: { date_geq: $a }, orderBy: [date_DESC]) { max { objectCount payloadSize } dimensions { bucketName date } } } } }`;
    const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST", headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ query: q, variables: { akun: env.CF_ACCOUNT_ID, a: tanggalLalu(3) } }),
    });
    if (!r.ok) throw new Error("ukuran " + r.status);
    const j = await r.json();
    if (j.errors?.length) throw new Error(j.errors[0].message);
    const hasil = {};
    // urut tanggal terbaru dulu, jadi baris pertama tiap bucket yang dipakai
    for (const x of j.data.viewer.accounts[0]?.r2StorageAdaptiveGroups || []) {
      const n = x.dimensions.bucketName;
      if (!hasil[n]) hasil[n] = { byte: x.max.payloadSize, file: x.max.objectCount };
    }
    return hasil;
  };
  const [d, u] = await Promise.allSettled([daftar(), ukuran()]);
  if (d.status === "rejected" && u.status === "rejected") throw new Error(d.reason.message + "; " + u.reason.message);
  const isi = u.status === "fulfilled" ? u.value : {};
  const nama = new Set([...(d.status === "fulfilled" ? d.value.map((b) => b.name) : []), ...Object.keys(isi)]);
  return {
    bucket: [...nama].sort().map((n) => ({ nama: n, byte: isi[n]?.byte ?? null, file: isi[n]?.file ?? null })),
    catatan: u.status === "rejected" ? "Ukuran tidak terbaca: " + u.reason.message : "",
  };
}

async function bagianGitHub(env) {
  butuh(env, "GH_TOKEN", "GH_REPO");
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

/* Uang masuk: dibaca dari catatan pembayaran yang ditulis doku-worker (bayar_trx) dan mayar-worker
 * (mayar_trx). Ini BUKAN saldo rekening DOKU: tidak memperhitungkan biaya admin atau pencairan. */
async function bagianUang(env) {
  butuh(env, "FIREBASE_SERVICE_ACCOUNT");
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const tok = await accessToken(sa);
  const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents:runQuery`;
  const ambil = async (koleksi, sumber) => {
    const r = await fetch(url, {
      method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: koleksi }], limit: 2000,
        where: { fieldFilter: { field: { fieldPath: "status" }, op: "IN", value: { arrayValue: { values: [{ stringValue: "aktif" }, { stringValue: "perlu_cek" }] } } } } } }),
    });
    if (!r.ok) throw new Error(koleksi + " " + r.status);
    return (await r.json()).filter((x) => x.document).map((x) => {
      const f = x.document.fields || {};
      const angka = (v) => Number(v?.integerValue ?? v?.doubleValue ?? 0);
      return { sumber, email: f.email?.stringValue || "-", produk: f.produk?.stringValue || "-", status: f.status?.stringValue,
        nominal: angka(f.nominal), waktu: angka(f.dibayar) || angka(f.waktu) };
    });
  };
  const semua = [...await ambil("bayar_trx", "DOKU"), ...await ambil("mayar_trx", "Mayar")].sort((a, b) => b.waktu - a.waktu);
  const wib = (ms) => new Date(ms + 25200000).toISOString();
  const hariIni = wib(Date.now()).slice(0, 10), bulanIni = hariIni.slice(0, 7);
  const jumlah = (d) => d.reduce((n, x) => n + x.nominal, 0);
  return {
    hariIni: jumlah(semua.filter((x) => wib(x.waktu).startsWith(hariIni))),
    bulanIni: jumlah(semua.filter((x) => wib(x.waktu).startsWith(bulanIni))),
    total: jumlah(semua), transaksi: semua.length,
    perluCek: semua.filter((x) => x.status === "perlu_cek").length,
    terbaru: semua.slice(0, 10),
    harian: Array.from({ length: 14 }, (_, i) => {
      const tanggal = wib(Date.now() - (13 - i) * 86400000).slice(0, 10);
      return { tanggal, nominal: jumlah(semua.filter((x) => wib(x.waktu).startsWith(tanggal))) };
    }),
  };
}

/* Share, simpan ke playlist, dan subscriber baru per video: hanya ada di YouTube Analytics (wajib OAuth). */
async function analitikYouTube(env, ids) {
  butuh(env, "YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN");
  const t = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN }).toString() });
  if (!t.ok) throw new Error("login YouTube Analytics " + t.status + " (refresh token mungkin kedaluwarsa)");
  const q = new URLSearchParams({ ids: "channel==MINE", startDate: "2005-02-14", endDate: tanggalLalu(0), dimensions: "video",
    metrics: "views,shares,videosAddedToPlaylists,subscribersGained,averageViewPercentage", filters: "video==" + ids.join(","), sort: "-views", maxResults: "50" });
  const r = await fetch("https://youtubeanalytics.googleapis.com/v2/reports?" + q, { headers: { Authorization: "Bearer " + (await t.json()).access_token } });
  if (!r.ok) throw new Error("YouTube Analytics " + r.status);
  return new Map(((await r.json()).rows || []).map(([id, , share, simpan, subscriber, tonton]) => [id, { share, simpan, subscriber, tonton }]));
}

/* durasi ISO 8601 (PT1H2M3S) ke detik */
function detik(iso) {
  const [, h, m, s] = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || "") || [];
  return Number(h || 0) * 3600 + Number(m || 0) * 60 + Number(s || 0);
}

/* YouTube: angka publik lewat YouTube Data API v3 (cukup API key). 50 video terakhir. */
async function bagianYouTube(env) {
  butuh(env, "YT_API_KEY", "YT_CHANNEL");
  const api = async (path) => {
    const r = await fetch("https://www.googleapis.com/youtube/v3/" + path + "&key=" + env.YT_API_KEY);
    if (!r.ok) throw new Error("YouTube " + r.status);
    return r.json();
  };
  const id = env.YT_CHANNEL.startsWith("UC") ? "id=" + encodeURIComponent(env.YT_CHANNEL) : "forHandle=" + encodeURIComponent(env.YT_CHANNEL);
  const ch = (await api("channels?part=snippet,statistics,contentDetails&" + id)).items?.[0];
  if (!ch) throw new Error("Channel tidak ditemukan");
  const daftar = (await api("playlistItems?part=contentDetails&maxResults=50&playlistId=" + ch.contentDetails.relatedPlaylists.uploads)).items || [];
  const video = daftar.length ? (await api("videos?part=snippet,statistics,contentDetails&id=" + daftar.map((v) => v.contentDetails.videoId).join(","))).items : [];
  let tambahan = new Map(), catatan = "";
  try { if (video.length) tambahan = await analitikYouTube(env, video.map((v) => v.id)); }
  catch (e) { catatan = "Share, Simpan, dan Subscriber belum terbaca: " + e.message; }
  return {
    catatan,
    nama: ch.snippet.title, subscriber: Number(ch.statistics.subscriberCount || 0),
    tayangan: Number(ch.statistics.viewCount || 0), jumlahVideo: Number(ch.statistics.videoCount || 0),
    video: video.map((v) => ({ judul: v.snippet.title, url: "https://youtu.be/" + v.id, tayangan: Number(v.statistics.viewCount || 0), suka: Number(v.statistics.likeCount || 0), komentar: Number(v.statistics.commentCount || 0), waktu: v.snippet.publishedAt, share: tambahan.get(v.id)?.share ?? null, simpan: tambahan.get(v.id)?.simpan ?? null, subscriber: tambahan.get(v.id)?.subscriber ?? null,
      tonton: tambahan.get(v.id)?.tonton ?? null, detik: detik(v.contentDetails?.duration), jenis: detik(v.contentDetails?.duration) <= 180 ? "Pendek (≤3 mnt)" : "Panjang" })),
  };
}

/* Instagram (akun Business/Creator). Dua jenis token:
 *  - diawali "IG": "Instagram API with Instagram Login" (graph.instagram.com, berlaku 60 hari);
 *  - selain itu: token system user Meta Business (graph.facebook.com); akun IG harus terhubung
 *    ke Halaman Facebook yang diberikan ke system user itu. */
async function bagianInstagram(env) {
  butuh(env, "IG_TOKEN");
  const token = env.IG_TOKEN.trim();
  const lewatIG = token.startsWith("IG");
  const api = async (path) => {
    const r = await fetch((lewatIG ? "https://graph.instagram.com/" : "https://graph.facebook.com/") + path + "&access_token=" + encodeURIComponent(token));
    if (!r.ok) {
      const pesan = (await r.json().catch(() => null))?.error?.message;
      throw new Error("Instagram " + r.status + (pesan ? ": " + pesan : " (token mungkin kedaluwarsa)"));
    }
    return r.json();
  };
  let akun = "me";
  if (!lewatIG) {
    akun = env.IG_USER_ID || (await api("me/accounts?fields=instagram_business_account")).data?.find((h) => h.instagram_business_account)?.instagram_business_account.id;
    if (!akun) throw new Error("Akun Instagram belum terhubung ke Halaman Facebook yang diberikan ke token");
  }
  const me = await api(akun + "?fields=username,followers_count,media_count");
  const media = (await api(akun + "/media?fields=caption,like_count,comments_count,permalink,timestamp,media_type,media_product_type&limit=50")).data || [];
  let insight = new Map(), bulanan = [], catatan = "";
  if (lewatIG) catatan = "Views, save, share hanya diambil untuk token Meta Business.";
  else {
    const [i, b] = await Promise.allSettled([media.length ? insightInstagram(token, media.map((m) => m.id)) : new Map(), tayanganBulananInstagram(token, akun)]);
    if (i.status === "fulfilled") insight = i.value; else catatan = "Views, save, share belum terbaca: " + i.reason.message;
    if (b.status === "fulfilled") bulanan = b.value; else catatan = catatan || "Tayangan per bulan belum terbaca: " + b.reason.message;
  }
  return {
    bulanan,
    catatan,
    nama: me.username, pengikut: me.followers_count || 0, jumlahPost: me.media_count || 0,
    post: media.map((m) => ({ judul: (m.caption || "(tanpa caption)").slice(0, 70), url: m.permalink, suka: m.like_count || 0, komentar: m.comments_count || 0, waktu: m.timestamp,
      tayangan: insight.get(m.id)?.views ?? null, simpan: insight.get(m.id)?.saved ?? null, share: insight.get(m.id)?.shares ?? null, follow: insight.get(m.id)?.follows ?? null,
      jangkauan: insight.get(m.id)?.reach ?? null, tontonDetik: insight.get(m.id)?.ig_reels_avg_watch_time != null ? insight.get(m.id).ig_reels_avg_watch_time / 1000 : null,
      jenis: m.media_product_type === "REELS" ? "Reels" : m.media_type === "CAROUSEL_ALBUM" ? "Carousel" : m.media_type === "VIDEO" ? "Video" : "Foto" })),
  };
}

/* Angka per post. Permintaan digabung (batch, maksimal 50) supaya tidak melewati batas subrequest Worker.
 * "follows" (tidak ada untuk Reels) dan waktu tonton (hanya Reels) dipisah supaya gagalnya tidak menjatuhkan yang lain. */
async function insightInstagram(token, ids) {
  const hasil = new Map(ids.map((id) => [id, {}]));
  await Promise.all(["views,reach,saved,shares", "follows", "ig_reels_avg_watch_time"].map(async (metrik) => {
    const r = await fetch("https://graph.facebook.com/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ access_token: token, include_headers: "false", batch: JSON.stringify(ids.map((id) => ({ method: "GET", relative_url: `${id}/insights?metric=${metrik}` }))) }).toString() });
    if (!r.ok) throw new Error("insight " + r.status);
    const jawaban = await r.json();
    let galat = "";
    jawaban.forEach((x, i) => {
      const isi = JSON.parse(x?.body || "{}");
      if (x?.code !== 200) { galat = isi.error?.message || galat; return; }
      for (const m of isi.data || []) hasil.get(ids[i])[m.name] = m.values?.[0]?.value ?? m.total_value?.value ?? null;
    });
    if (metrik.startsWith("views") && galat && !jawaban.some((x) => x?.code === 200)) throw new Error(galat);
  }));
  return hasil;
}

/* Total tayangan akun 6 bulan terakhir. Satu permintaan dibatasi 30 hari, jadi tiap bulan dipecah dua. */
async function tayanganBulananInstagram(token, akun) {
  const kini = new Date(), potongan = [];
  for (let i = 5; i >= 0; i--) {
    const awal = Date.UTC(kini.getUTCFullYear(), kini.getUTCMonth() - i, 1), akhir = Date.UTC(kini.getUTCFullYear(), kini.getUTCMonth() - i + 1, 1);
    const tengah = awal + 15 * 86400000, bulan = new Date(awal).toISOString().slice(0, 7);
    for (const [a, b] of [[awal, tengah], [tengah, Math.min(akhir, Date.now())]]) if (a < b) potongan.push({ bulan, a: a / 1000, b: Math.floor(b / 1000) });
  }
  const r = await fetch("https://graph.facebook.com/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ access_token: token, include_headers: "false", batch: JSON.stringify(potongan.map((p) => ({ method: "GET", relative_url: `${akun}/insights?metric=views&metric_type=total_value&period=day&since=${p.a}&until=${p.b}` }))) }).toString() });
  if (!r.ok) throw new Error("insight akun " + r.status);
  const total = new Map();
  let galat = "";
  (await r.json()).forEach((x, i) => {
    const isi = JSON.parse(x?.body || "{}");
    if (x?.code !== 200) { galat = isi.error?.message || galat; return; }
    const n = isi.data?.[0]?.total_value?.value;
    if (n != null) total.set(potongan[i].bulan, (total.get(potongan[i].bulan) || 0) + n);
  });
  if (!total.size && galat) throw new Error(galat);
  return [...total].map(([bulan, tayangan]) => ({ bulan, tayangan }));
}

/* ---------- kuota paket gratis ---------- */

/* Jumlah file tiap proyek Pages, dari pages-info.json yang dibuat tools/cf-pages/build.py. */
async function kuotaPages() {
  const proyek = [
    ["Web utama", "https://shirosenihongo.com"],
    ["Soal JLPT", "https://shirose-jlpt-soal-1.pages.dev"],
    ["Soal JFT", "https://shirose-jft-soal-1.pages.dev"],
    ["Soal SSW", "https://shirose-ssw-soal-1.pages.dev"],
  ];
  return Promise.all(proyek.map(async ([nama, base]) => {
    try {
      const j = await (await fetch(base + "/pages-info.json")).json();
      return { nama, file: Number(j.file), batas: Number(j.batas), mb: Number(j.mb) };
    } catch (e) {
      return { nama, file: null, batas: 20000, mb: null };
    }
  }));
}

async function kuotaWorkers(env) {
  butuh(env, "CF_API_TOKEN", "CF_ACCOUNT_ID");
  const v = await graphql(env, `query($akun: String!, $a: Time!) { viewer { accounts(filter: { accountTag: $akun }) { workersInvocationsAdaptive(limit: 1000, filter: { datetime_geq: $a }) { sum { requests } } } } }`,
    { akun: env.CF_ACCOUNT_ID, a: tanggalLalu(0) + "T00:00:00Z" });
  return { dipakai: (v.accounts[0]?.workersInvocationsAdaptive || []).reduce((n, x) => n + x.sum.requests, 0), batas: 100000 };
}

/* Operasi R2 bulan ini. Class A = tulis/daftar, Class B = baca; hapus gratis. */
async function kuotaR2(env) {
  butuh(env, "CF_API_TOKEN", "CF_ACCOUNT_ID");
  const v = await graphql(env, `query($akun: String!, $a: Time!) { viewer { accounts(filter: { accountTag: $akun }) { r2OperationsAdaptiveGroups(limit: 1000, filter: { datetime_geq: $a }) { sum { requests } dimensions { actionType } } } } }`,
    { akun: env.CF_ACCOUNT_ID, a: tanggalLalu(0).slice(0, 7) + "-01T00:00:00Z" });
  let a = 0, b = 0;
  for (const x of v.accounts[0]?.r2OperationsAdaptiveGroups || []) {
    const t = x.dimensions.actionType;
    if (/^(List|Put|Copy|CompleteMultipart|CreateMultipart|Upload|LifecycleStorageTier)/.test(t)) a += x.sum.requests;
    else if (/^(Get|Head|UsageSummary)/.test(t)) b += x.sum.requests;
  }
  return { classA: a, batasA: 1000000, classB: b, batasB: 10000000, batasByte: 10e9 };
}

/* Firestore hari ini (reset tengah malam waktu Pasifik). Butuh peran "Monitoring Viewer" pada service account. */
async function kuotaFirestore(env) {
  butuh(env, "FIREBASE_SERVICE_ACCOUNT");
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const tok = await accessToken(sa, "https://www.googleapis.com/auth/monitoring.read");
  const [j, m, d] = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Los_Angeles", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date()).split(":").map(Number);
  const detik = Math.max(60, (j % 24) * 3600 + m * 60 + d);
  const hitung = async (jenis) => {
    const q = new URLSearchParams({
      filter: `metric.type="firestore.googleapis.com/document/${jenis}_count"`,
      "interval.startTime": new Date(Date.now() - detik * 1000).toISOString(), "interval.endTime": new Date().toISOString(),
      "aggregation.alignmentPeriod": detik + "s", "aggregation.perSeriesAligner": "ALIGN_SUM", "aggregation.crossSeriesReducer": "REDUCE_SUM",
    });
    const r = await fetch(`https://monitoring.googleapis.com/v3/projects/${sa.project_id}/timeSeries?${q}`, { headers: { Authorization: "Bearer " + tok } });
    if (!r.ok) {
      const pesan = (await r.json().catch(() => null))?.error?.message || "";
      throw new Error(`Monitoring ${r.status} untuk ${sa.client_email}: ${pesan.slice(0, 200)}. Cek peran Monitoring Viewer dan aktifkan Cloud Monitoring API.`);
    }
    return ((await r.json()).timeSeries?.[0]?.points || []).reduce((n, p) => n + Number(p.value.int64Value || 0), 0);
  };
  const [baca, tulis, hapus] = await Promise.all([hitung("read"), hitung("write"), hitung("delete")]);
  return { baca, batasBaca: 50000, tulis, batasTulis: 20000, hapus, batasHapus: 20000 };
}

/* Tiap bagian diberi batas waktu supaya satu layanan yang macet tidak menahan seluruh dashboard. */
async function jalankan(nama, fn) {
  let jam;
  const batas = new Promise((_, tolak) => { jam = setTimeout(() => tolak(new Error("Layanan tidak menjawab dalam 25 detik. Coba Muat ulang.")), 25000); });
  try { return { nama, ok: true, data: await Promise.race([fn(), batas]) }; }
  catch (e) { return { nama, ok: false, error: String(e.message || e) }; }
  finally { clearTimeout(jam); }
}

export default {
  async fetch(req, env) {
    const o = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "GET, OPTIONS", "Vary": "Origin" };
    const out = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "GET") return out(405, { error: "GET saja" });
    try {
      const idToken = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
      if (!idToken || !(await verifikasiOwner(idToken, env))) return out(403, { error: "Bukan owner." });
      const semua = {
        firestore: () => bagianFirestore(env), traffic: () => bagianTraffic(env), r2: () => bagianR2(env), github: () => bagianGitHub(env),
        uang: () => bagianUang(env), youtube: () => bagianYouTube(env), instagram: () => bagianInstagram(env), pages: () => kuotaPages(),
        workers: () => kuotaWorkers(env), r2ops: () => kuotaR2(env), fsKuota: () => kuotaFirestore(env), riwayat: () => bagianRiwayat(env),
      };
      // ?bagian=a,b hanya mengerjakan bagian itu, supaya dashboard bisa tampil bertahap.
      const minta = (new URL(req.url).searchParams.get("bagian") || "").split(",").filter((n) => Object.hasOwn(semua, n));
      const hasil = await Promise.all((minta.length ? minta : Object.keys(semua).filter((n) => n !== "riwayat")).map((n) => jalankan(n, semua[n])));
      return out(200, Object.fromEntries(hasil.map((h) => [h.nama, h])));
    } catch (e) {
      return out(500, { error: "Gagal memuat dashboard." });
    }
  },
};
