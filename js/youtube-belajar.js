/* Belajar dari YouTube: pemutar + subtitle Jepang yang menyala sesuai waktu video. Ketuk kata = arti (dari kamus kosakata N5–N1), ketuk baris = lompat ke bagian itu.
 * Daftar video: data/youtube.json (jlpt/jft/ssw) + video yang ditambahkan pengguna sendiri (disimpan di perangkat).
 * Subtitle: tempel format SRT, atau tulis per baris "menit:detik teks" (mis. 0:12 おはようございます). Terjemahan opsional setelah tanda " | ". */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const KEY = "shirose-yt-saya";

export const ambilId = (u) => { const m = String(u || "").trim().match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || String(u || "").trim().match(/^([\w-]{11})$/); return m ? m[1] : null; };
const detik = (t) => { const p = String(t).replace(",", ".").split(":").map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0]; };

/** SRT atau "m:ss teks | terjemahan" → [{t, e, jp, id}] */
export function bacaSub(txt) {
  const out = [];
  const blok = String(txt || "").replace(/\r/g, "").split(/\n\s*\n/);
  for (const b of blok) {
    const m = b.match(/(\d+:\d+:\d+[.,]\d+|\d+:\d+[.,]\d+)\s*-->\s*(\d+:\d+:\d+[.,]\d+|\d+:\d+[.,]\d+)\s*\n([\s\S]+)/);
    if (m) { const [jp, id] = m[3].replace(/\n/g, " ").split("|").map(x => x.trim()); out.push({ t: detik(m[1]), e: detik(m[2]), jp, id: id || "" }); }
  }
  if (!out.length) for (const ln of String(txt || "").split("\n")) {
    const m = ln.match(/^\s*(\d+:\d+(?::\d+)?)\s+(.+)$/); if (!m) continue;
    const [jp, id] = m[2].split("|").map(x => x.trim()); out.push({ t: detik(m[1]), e: 0, jp, id: id || "" });
  }
  out.sort((a, b) => a.t - b.t);
  out.forEach((x, i) => { if (!x.e || x.e <= x.t) x.e = out[i + 1] ? out[i + 1].t : x.t + 6; });
  return out;
}

let KAMUS = null;   // kata → {kana, arti}
async function muatKamus() {
  if (KAMUS) return KAMUS;
  KAMUS = new Map();
  for (const l of ["n5", "n4", "n3", "n2", "n1"]) {
    try { for (const w of await (await fetch(`./data/kosakata-${l}.json`)).json()) { for (const k of [w.kata, w.kana]) if (k && !KAMUS.has(k)) KAMUS.set(k, { kata: w.kata, kana: w.kana, arti: w.arti }); } } catch (e) {}
  }
  return KAMUS;
}
/** teks → HTML dengan kata yang dikenal dibungkus <b data-k> (pencocokan terpanjang, maks 8 huruf) */
export function tandai(jp, kamus) {
  const a = [...jp]; let h = "";
  for (let i = 0; i < a.length;) {
    let n = 0;
    for (let L = Math.min(8, a.length - i); L >= 1; L--) {
      const s = a.slice(i, i + L).join("");
      if (kamus.has(s) && (L >= 2 || /[\u4e00-\u9fff]/.test(s))) { n = L; break; }
    }
    if (n) { const s = a.slice(i, i + n).join(""); h += `<b class="yt-k" data-k="${esc(s)}">${esc(s)}</b>`; i += n; } else { h += esc(a[i]); i++; }
  }
  return h;
}

let PL = null, timer = null, S = null;
const stop = () => { clearInterval(timer); timer = null; try { PL && PL.destroy && PL.destroy(); } catch (e) {} PL = null; S = null; };
function muatApi() {
  return new Promise((ok, gagal) => {
    if (window.YT && window.YT.Player) return ok();
    const sebelum = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { sebelum && sebelum(); ok(); };
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = gagal; document.head.appendChild(s);
    setTimeout(() => gagal(new Error("timeout")), 10000);
  });
}

/** daftar video untuk satu bidang (bawaan + milik pengguna) */
export async function daftar(bidang) {
  let d = {}; try { d = await (await fetch("./data/youtube.json")).json(); } catch (e) {}
  const saya = LS.get(KEY, []).filter(v => v.bidang === bidang);
  return [...(d[bidang] || []).map(v => ({ ...v, bawaan: true })), ...saya];
}
export const simpanSaya = (v) => LS.set(KEY, [...LS.get(KEY, []), v]);
export const hapusSaya = (id) => LS.set(KEY, LS.get(KEY, []).filter(v => v.id !== id));

/** layar pemutar */
export async function putar(root, v, balik) {
  stop();
  const kamus = await muatKamus();
  const sub = Array.isArray(v.sub) ? v.sub : bacaSub(v.subTeks || "");
  S = { sub, aktif: -1, ikut: true };
  root.innerHTML = `<div class="gc-play yt-wrap"><div class="gc-bar"><button class="gc-x" id="yt-x">✕</button><b>${esc(v.judul)}</b></div>
    <div class="yt-vid"><div id="yt-pl"></div></div>
    <div class="yt-info" id="yt-info">Ketuk kata Jepang di subtitle untuk melihat artinya. Ketuk barisnya untuk lompat ke bagian itu.</div>
    <div class="yt-sub" id="yt-sub">${sub.length ? sub.map((x, i) => `<div class="yt-l" data-i="${i}"><span class="jp">${tandai(x.jp, kamus)}</span>${x.id ? `<small>${esc(x.id)}</small>` : ""}</div>`).join("") : `<div class="gc-msg">Video ini belum punya subtitle. Tambahkan lewat tombol ✏️ di daftar video.</div>`}</div></div>`;
  document.getElementById("yt-x").onclick = balik;
  const subEl = document.getElementById("yt-sub"), info = document.getElementById("yt-info");
  subEl.onclick = (e) => {
    const k = e.target.closest(".yt-k"), l = e.target.closest(".yt-l");
    if (k) { const w = kamus.get(k.dataset.k); if (w) info.innerHTML = `<b class="jp">${esc(w.kata)}</b> <span class="jp">${esc(w.kana)}</span> — ${esc(w.arti)}`; try { PL && PL.pauseVideo(); } catch (x) {} return; }
    if (l) { try { PL && PL.seekTo(sub[+l.dataset.i].t, true); PL.playVideo(); } catch (x) {} }
  };
  try {
    await muatApi();
    PL = new YT.Player("yt-pl", { videoId: v.id, width: "100%", playerVars: { rel: 0, playsinline: 1, cc_load_policy: 0, hl: "ja" } });
  } catch (e) { document.getElementById("yt-pl").innerHTML = `<div class="gc-msg">Pemutar YouTube tidak bisa dimuat (periksa koneksi). <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}">Buka di YouTube</a></div>`; }
  timer = setInterval(() => {
    if (!document.getElementById("yt-sub")) return stop();
    let t = 0; try { t = PL.getCurrentTime(); } catch (e) { return; }
    const i = sub.findIndex(x => t >= x.t && t < x.e);
    if (i === S.aktif) return; S.aktif = i;
    subEl.querySelectorAll(".yt-l.on").forEach(x => x.classList.remove("on"));
    const el = subEl.querySelector(`.yt-l[data-i="${i}"]`); if (el) { el.classList.add("on"); subEl.scrollTo({ top: el.offsetTop - subEl.clientHeight / 3, behavior: "smooth" }); }
  }, 250);
}
export { stop as berhenti };
