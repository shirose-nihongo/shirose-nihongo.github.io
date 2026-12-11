// Penyaji file dari bucket R2 (binding "MEDIA") dengan path SAMA seperti di repo.
// Dipakai oleh Cloudflare Pages Functions: functions/audio/[[path]].js dan functions/assets/ssw/[[path]].js
// Jadi URL di kode (audio/..., assets/ssw/...) tidak perlu diubah sama sekali.

const MIME = {
  mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", m4a: "audio/mp4",
  webp: "image/webp", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", svg: "image/svg+xml", gif: "image/gif",
  pdf: "application/pdf", json: "application/json; charset=utf-8", txt: "text/plain; charset=utf-8",
};

export async function serveR2({ request, env, waitUntil }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  if (!env.MEDIA) return new Response("R2 binding MEDIA belum dipasang", { status: 500 });

  const url = new URL(request.url);
  let key;
  try { key = decodeURIComponent(url.pathname.slice(1)); } catch { return new Response("Bad Request", { status: 400 }); }
  if (!key || key.includes("..") || key.endsWith("/")) return new Response("Not Found", { status: 404 });

  // Cache edge hanya untuk request penuh (tanpa Range)
  const cache = caches.default;
  const cacheable = request.method === "GET" && !request.headers.has("Range");
  if (cacheable) {
    const hit = await cache.match(request);
    if (hit) return hit;
  }

  const obj = await env.MEDIA.get(key, { range: request.headers, onlyIf: request.headers });
  if (obj === null) return new Response("Not Found", { status: 404 });

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  if (!headers.get("Content-Type")) {
    const ext = key.split(".").pop().toLowerCase();
    headers.set("Content-Type", MIME[ext] || "application/octet-stream");
  }
  headers.set("ETag", obj.httpEtag);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=86400"); // 1 hari; file audio dibuat ulang bila isi berubah
  headers.set("Access-Control-Allow-Origin", "*");

  // Conditional request (If-None-Match) -> R2 mengembalikan objek tanpa body
  if (!("body" in obj) || obj.body === undefined) return new Response(null, { status: 304, headers });

  let status = 200;
  if (obj.range) {
    const { offset = 0, length = obj.size - offset } = obj.range;
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${obj.size}`);
    headers.set("Content-Length", String(length));
    status = 206;
  } else {
    headers.set("Content-Length", String(obj.size));
  }

  const res = new Response(request.method === "HEAD" ? null : obj.body, { status, headers });
  if (cacheable && status === 200 && obj.size < 20 * 1024 * 1024) waitUntil(cache.put(request, res.clone()));
  return res;
}
