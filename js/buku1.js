/* =====================================================================
 * Buku 1 digital — "Kosakata & Kanji JFT" (pulau pelajaran JFT).
 * Isi buku dimuat mentah dari ./data/buku1/book.json (14 bab · 52 subbab · 2.632 kata · 444 kanji).
 * Route: #jft-belajar (peta pulau) · #jft-bab/{n} (daftar subbab) · #jft-buku/{unit} (baca kosakata + kanji)
 * Progres tersimpan per akun di localStorage ("shirose-buku1:{uid}").
 * ===================================================================== */
const S = () => window.__SHIROSE_STATE || window.state || {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => S().user?.uid || "guest";
const KEY = () => `shirose-buku1:${uid()}`;
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
const done = () => LS.get(KEY(), {});
let _book = null;
async function loadBook() {
  if (_book) return _book;
  try {
    const r = await fetch("./data/buku1/book.json?v=20261216a");
    if (!r.ok) throw new Error(r.status);
    _book = await r.json();
    _book.babs = [];
    for (const u of _book.units) {
      let b = _book.babs[u.b - 1];
      if (!b) b = _book.babs[u.b - 1] = { no: u.b, judul: u.bj, units: [] };
      b.units.push(u);
    }
  } catch (e) { _book = null; }
  return _book;
}
const LVN = { "A1": "Dasar (入門)", "A2.1": "Agak sulit (初級1)", "A2.2": "Paling sulit (初級2)" };
const badge = (lv) => `<span class="b1-badge b1-${lv.replace(".", "")}">${esc(lv)}</span>`;
const CAT = { KB: "Kata Benda", KS: "Kata Sifat", KK: "Kata Kerja", KET: "Kata Keterangan", UNG: "Ungkapan" };
const kanjiImg = (c) => `./assets/buku1/k/${c.codePointAt(0).toString(16)}.webp`;
const nkata = (u) => Object.values(u.v).reduce((a, l) => a + l.length, 0);
const loading = '<div class="loading">Memuat buku…</div>';
const gagal = '<div class="panel"><div class="empty">Buku belum bisa dimuat. Periksa koneksi lalu coba lagi.</div></div>';

/* ---------- Peta pulau ---------- */
const POS = [  // 14 titik di sepanjang jalur pulau (viewBox 800×520)
  [95, 420], [190, 365], [120, 285], [215, 225], [140, 150], [270, 105], [390, 150],
  [470, 85], [575, 125], [520, 225], [635, 270], [540, 345], [650, 410], [455, 430],
];
function pulauSvg(B, dn) {
  const prog = (b) => { const n = b.units.length, d = b.units.filter(u => dn[u.u]).length; return [d, n]; };
  const path = POS.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const nodes = B.babs.map((b, i) => {
    const [x, y] = POS[i] || [400, 260], [d, n] = prog(b), full = d === n && n > 0;
    const ring = `<circle cx="${x}" cy="${y}" r="27" fill="${full ? "#2e9e5b" : d ? "#e8731a" : "#2a3270"}" stroke="#fff" stroke-width="3"/>`;
    const lbl = b.judul.length > 22 ? b.judul.slice(0, 21) + "…" : b.judul;
    return `<g class="b1-node" onclick="route('jft-bab/${b.no}')" role="button" tabindex="0" onkeydown="if(event.key==='Enter')route('jft-bab/${b.no}')">
      ${ring}<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${full ? "✓" : b.no}</text>
      <text x="${x}" y="${y + 47}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" stroke="#10163a" stroke-width="3" paint-order="stroke">${esc(lbl)}</text>
      <text x="${x}" y="${y - 35}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" stroke="#10163a" stroke-width="3" paint-order="stroke">${d}/${n}</text></g>`;
  }).join("");
  return `<svg class="b1-island" viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Peta pulau pelajaran JFT">
    <defs>
      <linearGradient id="b1sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c4f9c"/><stop offset="1" stop-color="#0d2a5c"/></linearGradient>
      <radialGradient id="b1land" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#8fd16b"/><stop offset="1" stop-color="#4f9d4a"/></radialGradient>
    </defs>
    <rect width="800" height="520" rx="22" fill="url(#b1sea)"/>
    <g fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="2"><path d="M30 60q40-14 80 0t80 0"/><path d="M600 40q40-14 80 0t80 0"/><path d="M40 490q40-14 80 0t80 0"/><path d="M640 480q40-14 80 0t60 0"/></g>
    <path d="M70 410C20 330 60 250 70 190c10-70 80-120 150-110 70-60 190-70 260-30 60-30 150-20 200 30 50 30 90 90 60 150 40 40 40 120-20 160-30 50-110 70-180 60-70 40-190 50-260 10-90 20-170-10-210-60z" fill="#f3dd9c"/>
    <path d="M85 405C45 335 78 262 88 205c10-60 70-100 130-92 68-52 170-60 235-24 58-25 130-16 172 28 44 26 76 78 52 130 34 34 34 104-18 138-26 44-96 60-156 52-62 34-166 44-228 8-80 16-146-8-182-48z" fill="url(#b1land)"/>
    <path d="M300 245l45-70 38 50 30-42 52 62z" fill="#7a8f6a" opacity=".75"/><path d="M345 175l12 16h-24z" fill="#fff" opacity=".85"/>
    <g fill="#2f7d3a"><circle cx="330" cy="300" r="13"/><circle cx="352" cy="312" r="10"/><circle cx="385" cy="285" r="12"/><circle cx="420" cy="330" r="11"/><circle cx="235" cy="320" r="10"/><circle cx="600" cy="195" r="11"/></g>
    <path d="${path}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(700 470)"><path d="M-30 0h60l-10 16h-40z" fill="#8b5a2b"/><path d="M0 -40v38l24-8z" fill="#fff"/></g>
    ${nodes}</svg>`;
}
async function renderPulau() {
  const B = await loadBook(); if (!B) return gagal;
  const dn = done(), total = B.units.length, dcount = B.units.filter(u => dn[u.u]).length;
  const next = B.units.find(u => !dn[u.u]) || B.units[0];
  const pct = Math.round(dcount * 100 / total);
  return `<div class="panel b1-wrap">
    <h2>🏝️ Pulau Pelajaran JFT <small class="b1-sub">Buku 1 · Kosakata &amp; Kanji</small></h2>
    <div class="b1-prog"><div style="width:${pct}%"></div></div>
    <div class="b1-prog-t">${dcount} dari ${total} subbab selesai · ${pct}%</div>
    <div class="b1-cta"><button class="btn b1-go" onclick="route('jft-buku/${next.u}')">▶ ${dcount ? "Lanjut belajar" : "Mulai belajar sekarang"}<small>Bab ${next.b} · Subbab ${next.h} ${esc(next.j)}</small></button></div>
    ${pulauSvg(B, dn)}
    <div class="b1-legend">${badge("A1")} dasar ${badge("A2.1")} agak sulit ${badge("A2.2")} paling sulit
      <span class="b1-lg"><i style="background:#2a3270"></i>belum <i style="background:#e8731a"></i>sebagian <i style="background:#2e9e5b"></i>selesai</span></div>
    <p class="b1-note">Ketuk angka bab di pulau untuk membuka subbab. Boleh belajar urut dari Bab 1, atau selesaikan semua subbab A1 dulu, lalu A2.1, lalu A2.2.</p>
  </div>`;
}

/* ---------- Daftar subbab ---------- */
async function renderBab(params) {
  const B = await loadBook(); if (!B) return gagal;
  const n = +params[0] || 1, b = B.babs[n - 1]; if (!b) return gagal;
  const dn = done();
  const cards = b.units.map(u => `<div class="b1-unit${dn[u.u] ? " ok" : ""}" onclick="route('jft-buku/${u.u}')" role="button" tabindex="0">
      <div class="t"><span class="no">Subbab ${u.h}</span> ${badge(u.lv)}${dn[u.u] ? '<span class="ck">✓ selesai</span>' : ""}</div>
      <div class="n">${esc(u.j)}</div>
      <div class="m">${nkata(u)} kata · ${u.k.length} kanji</div></div>`).join("");
  const prev = B.babs[n - 2], nxt = B.babs[n];
  return `<div class="panel b1-wrap">
    <div class="b1-top"><button class="btn ghost" onclick="route('jft-belajar')">🏝️ Pulau</button></div>
    <h2>Bab ${b.no} <small class="b1-sub">${esc(b.judul)}</small></h2>
    <div class="b1-units">${cards}</div>
    <div class="b1-nav">${prev ? `<button class="btn ghost" onclick="route('jft-bab/${n - 1}')">← Bab ${n - 1}</button>` : "<span></span>"}${nxt ? `<button class="btn ghost" onclick="route('jft-bab/${n + 1}')">Bab ${n + 1} →</button>` : ""}</div>
  </div>`;
}

/* ---------- Pembaca subbab ---------- */
let _tab = "kosakata";
function kosHtml(u) {
  let no = 0;
  return Object.entries(CAT).map(([c, nama]) => {
    const L = u.v[c]; if (!L) return "";
    return `<h3 class="b1-cat">${nama} <small>(${L.length})</small></h3><div class="b1-list">${L.map(x => {
      no++;
      return `<div class="b1-row"><span class="no">${no}</span><span class="kt">${esc(x[0])}</span><span class="kn">${esc(x[1])}</span><span class="ar">${x[3] ? `<b class="tg">[${esc(x[3])}]</b> ` : ""}${esc(x[2])}</span></div>`;
    }).join("")}</div>`;
  }).join("");
}
function kanjiHtml(B, u) {
  if (!u.k.length) return '<div class="empty">Subbab ini tidak punya kanji baru.</div>';
  return `<div class="b1-kgrid">${u.k.map((c, i) => {
    const k = B.kanji[c];
    return `<div class="b1-k"><div class="h"><span class="no">${i + 1}</span><span class="ch">${esc(c)}</span><span class="a">${esc(k.a)}</span></div>
      <div class="on"><b>ON</b> ${esc(k.on || "-")} <b>KUN</b> ${esc(k.kun || "-")}</div>
      <img class="st" loading="lazy" alt="Urutan goresan ${esc(c)}" src="${kanjiImg(c)}">
      <div class="ex">${k.ex.map(w => `<div><span class="w${w[3] ? " jf" : ""}">${esc(w[0])}</span> <span class="r">${esc(w[1])}</span> <span class="m">${esc(w[2])}</span></div>`).join("")}</div></div>`;
  }).join("")}</div>`;
}
async function renderBuku(params) {
  const B = await loadBook(); if (!B) return gagal;
  const id = +params[0] || 1, u = B.units.find(x => x.u === id); if (!u) return gagal;
  const dn = done(), i = B.units.indexOf(u), prev = B.units[i - 1], nxt = B.units[i + 1];
  window.__b1 = { u: id, bab: u.b };
  return `<div class="panel b1-wrap" id="b1-read">
    <div class="b1-top"><button class="btn ghost" onclick="route('jft-bab/${u.b}')">← Bab ${u.b}</button><button class="btn ghost" onclick="route('jft-belajar')">🏝️ Pulau</button></div>
    <h2>Bab ${u.b} · Subbab ${u.h}: ${esc(u.j)} ${badge(u.lv)}</h2>
    <div class="b1-lvn">${esc(u.bj)} · tingkat ${esc(LVN[u.lv] || u.lv)}</div>
    <div class="b1-tabs"><button class="${_tab === "kosakata" ? "on" : ""}" onclick="B1.tab('kosakata')">📖 Kosakata (${nkata(u)})</button><button class="${_tab === "kanji" ? "on" : ""}" onclick="B1.tab('kanji')">漢字 Kanji (${u.k.length})</button></div>
    <div id="b1-body">${_tab === "kosakata" ? kosHtml(u) : kanjiHtml(B, u)}</div>
    <div class="b1-foot"><button class="btn ${dn[u.u] ? "ghost" : ""}" onclick="B1.selesai(${u.u})">${dn[u.u] ? "✓ Sudah selesai (ketuk untuk batal)" : "✅ Tandai selesai"}</button></div>
    <div class="b1-nav">${prev ? `<button class="btn ghost" onclick="route('jft-buku/${prev.u}')">← ${prev.b}.${prev.h} ${esc(prev.j)}</button>` : "<span></span>"}${nxt ? `<button class="btn ghost" onclick="route('jft-buku/${nxt.u}')">${nxt.b}.${nxt.h} ${esc(nxt.j)} →</button>` : ""}</div>
  </div>`;
}
window.B1 = {
  tab(t) { _tab = t; if (window._curPath) route(window._curPath); },
  selesai(u) { const d = done(); if (d[u]) delete d[u]; else d[u] = 1; LS.set(KEY(), d); route(window._curPath || "jft-belajar"); },
};

export const BUKU1_ROUTES = {
  "jft-belajar": () => { loadBook(); return renderPulau(); },
  "jft-bab": (p) => renderBab(p || []),
  "jft-buku": (p) => renderBuku(p || []),
};
