/* =====================================================================
 * Buku 1 digital — "Kosakata & Kanji JFT" (pulau pelajaran JFT).
 * Isi buku dimuat mentah dari ./data/buku1/book.json (14 bab · 52 subbab · 2.632 kata · 444 kanji).
 * Route: #jft-belajar (hub 4 pulau) · #jft-pulau/{1-4} (peta bangunan bab) · #jft-bab/{n} (daftar subbab) · #jft-buku/{unit} (baca kosakata + kanji)
 * Progres tersimpan per akun di localStorage ("shirose-buku1:{uid}").
 * ===================================================================== */
import { islandSVG, buildingSVG } from "./ssw-art.js?v=20261118k";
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

/* ---------- Pulau & bangunan (tampilan ala SSW) ---------- */
// 14 bab Buku 1 dikelompokkan jadi 4 pulau tema; tiap bab = satu bangunan di peta pulaunya.
const PULAU = [
  { id: 1, nama: "Pulau Perkenalan", jp: "はじめの島", tema: "kaigo", bab: [1, 2, 3, 4], ket: "Perkenalan, waktu & angka, rumah, pakaian" },
  { id: 2, nama: "Pulau Sehari-hari", jp: "毎日の島", tema: "restaurant", bab: [5, 6, 7, 8], ket: "Makanan, sekolah, hobi, belanja" },
  { id: 3, nama: "Pulau Alam & Kota", jp: "自然と町の島", tema: "farm", bab: [9, 10, 11, 12], ket: "Alam, tubuh, perasaan, kota" },
  { id: 4, nama: "Pulau Kerja", jp: "仕事の島", tema: "factory", bab: [13, 14], ket: "Dunia kerja, dokumen, gaji & sewa" },
];
const BLD = { 1: "cn_house", 2: "hotel", 3: "ac_room", 4: "fs_shop", 5: "ac_dine", 6: "exam", 7: "ag_green", 8: "fs_serve", 9: "lv_pasture", 10: "kg_home", 11: "kg_heart", 12: "cn_crane", 13: "fm_plant", 14: "ac_safe" };
const pulauOf = (babNo) => (PULAU.find(p => p.bab.includes(babNo)) || PULAU[0]).id;
const babProg = (b, dn) => { const n = b.units.length, d = b.units.filter(u => dn[u.u]).length; return { d, n, pct: n ? Math.round(d * 100 / n) : 0, st: d === n && n ? "selesai" : d ? "proses" : "belum" }; };
const pulauProg = (B, P, dn) => { let d = 0, n = 0; P.bab.forEach(no => { const r = babProg(B.babs[no - 1], dn); d += r.d; n += r.n; }); return { d, n, pct: n ? Math.round(d * 100 / n) : 0 }; };

async function renderPulau() {
  const B = await loadBook(); if (!B) return gagal;
  const dn = done(), total = B.units.length, dcount = B.units.filter(u => dn[u.u]).length;
  const next = B.units.find(u => !dn[u.u]) || B.units[0];
  const pct = Math.round(dcount * 100 / total);
  const isl = PULAU.map((P, i) => {
    const r = pulauProg(B, P, dn);
    const tag = r.pct === 100 ? "✓ Selesai" : r.d ? `${r.pct}% · ${r.d}/${r.n}` : `${r.n} subbab`;
    return `<button class="sw-isl on pos${i % 4}" style="--d:${(i * 0.7).toFixed(1)}s" onclick="route('jft-pulau/${P.id}')" aria-label="${esc(P.nama)}">
      ${islandSVG(P.tema)}<span class="sw-isl-name"><b>${esc(P.nama)}</b><i class="jp">${esc(P.jp)}</i></span>
      <span class="sw-isl-tag ${r.pct === 100 ? "ok" : ""}">${tag}</span></button>`;
  }).join("");
  return `<div class="sw-wrap sw-hub b1-hub">
    <div class="sw-sky" aria-hidden="true"><i class="sw-cloud c1"></i><i class="sw-cloud c2"></i><i class="sw-cloud c3"></i></div>
    <div class="sw-top"><button class="sw-back" onclick="route('home')">← Beranda</button></div>
    <div class="sw-head"><div class="jp">日本語 · 学習島</div><h1>🏝️ Pulau Pelajaran JFT</h1>
      <p>Buku 1 · Kosakata &amp; Kanji. Ketuk sebuah pulau, lalu pilih bangunan babnya.</p></div>
    <div class="b1-hubprog"><div class="b1-prog"><div style="width:${pct}%"></div></div><div class="b1-prog-t">${dcount} dari ${total} subbab selesai · ${pct}%</div></div>
    <div class="b1-cta"><button class="btn b1-go" onclick="route('jft-buku/${next.u}')">▶ ${dcount ? "Lanjut belajar" : "Mulai belajar sekarang"}<small>Bab ${next.b} · Subbab ${next.h} ${esc(next.j)}</small></button></div>
    <div class="sw-world" id="sw-world">${isl}</div>
  </div>`;
}

/* peta bangunan satu pulau: simpul = bab, jalur berkelok (sama dengan peta SSW) */
function nodeSVG(bld, x, y, size, st, label, sub, pct, go) {
  const col = { belum: "#8b93b5", proses: "#f5b83d", selesai: "#37c58a" }[st];
  const w = size, h = size * 110 / 120;
  return `<g class="sw-node st-${st}" onclick="${go}" role="button" tabindex="0" aria-label="${esc(label)}" onkeydown="if(event.key==='Enter')${go}">
    <svg x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" viewBox="0 0 120 110">${buildingSVG(bld).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
    <g transform="translate(${x} ${y + h / 2 + 10})"><text class="sw-nl" text-anchor="middle" y="0">${esc(label)}</text><text class="sw-ns" text-anchor="middle" y="15">${esc(sub)}</text></g>
    <g transform="translate(${x + w / 2 - 6} ${y - h / 2 + 4})"><circle r="15" fill="#161b36" stroke="${col}" stroke-width="3"/><text class="sw-np" text-anchor="middle" y="4" fill="${col}">${pct}%</text></g></g>`;
}
function mapSVG(nodes, vertical) {
  const n = nodes.length;
  let W, H, pts;
  if (vertical) { W = 360; const step = 200; H = 90 + (n - 1) * step + 150; pts = nodes.map((_, i) => [i % 2 ? 250 : 110, 100 + i * step]); }
  else { H = 420; const step = Math.min(250, 760 / Math.max(1, n - 1)); W = 140 + (n - 1) * step + 140; pts = nodes.map((_, i) => [120 + i * step, i % 2 ? 270 : 150]); }
  let d = `M ${pts[0][0]} ${pts[0][1] + 40}`;
  for (let i = 1; i < n; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += vertical ? ` C ${x0} ${y0 + 110}, ${x1} ${y1 - 110}, ${x1} ${y1 + 40}` : ` C ${x0 + 90} ${y0 + 40}, ${x1 - 90} ${y1 + 40}, ${x1} ${y1 + 40}`;
  }
  const flag = `<g class="sw-flag"><path d="M0 0 V-26" stroke="#e9e3d0" stroke-width="2"/><path class="wave" d="M0 -26 L16 -21 L0 -15Z" fill="#ef6a9a"/></g>`;
  return `<svg class="sw-map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin meet" xmlns="http://www.w3.org/2000/svg">
    <path d="${d}" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="14" stroke-linecap="round" transform="translate(0 4)"/>
    <path d="${d}" fill="none" stroke="#f3e6b8" stroke-width="10" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#fff7d6" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 12" class="sw-dash"/>
    ${nodes.map((nd, i) => nodeSVG(nd.bld, pts[i][0], pts[i][1], vertical ? 128 : 136, nd.st, nd.label, nd.sub, nd.pct, nd.go)).join("")}
    <g transform="translate(${pts[0][0] - 74} ${pts[0][1] + 10})">${flag}</g></svg>`;
}
async function renderPulauDetail(params) {
  const B = await loadBook(); if (!B) return gagal;
  const P = PULAU.find(x => x.id === (+params[0] || 1)) || PULAU[0];
  const dn = done(), r = pulauProg(B, P, dn);
  const nodes = P.bab.map(no => {
    const b = B.babs[no - 1], pr = babProg(b, dn);
    const sub = b.judul.length > 24 ? b.judul.slice(0, 23) + "…" : b.judul;
    return { bld: BLD[no] || "training", st: pr.st, label: `BAB ${no}`, sub, pct: pr.pct, go: `route('jft-bab/${no}')` };
  });
  const nxt = P.bab.map(no => B.babs[no - 1]).flatMap(b => b.units).find(u => !dn[u.u]);
  return `<div class="sw-wrap sw-mapwrap b1-pulau">
    <div class="sw-sky" aria-hidden="true"><i class="sw-cloud c1"></i><i class="sw-cloud c2"></i><i class="sw-cloud c3"></i></div>
    <div class="sw-top"><button class="sw-back" onclick="route('jft-belajar')">← Semua pulau</button></div>
    <div class="sw-head compact"><div class="jp">${esc(P.jp)}</div><h1>${esc(P.nama)}</h1><p>${esc(P.ket)}. Ketuk sebuah bangunan untuk masuk ke babnya.</p></div>
    <div class="b1-hubprog"><div class="b1-prog"><div style="width:${r.pct}%"></div></div><div class="b1-prog-t">${r.d} dari ${r.n} subbab selesai · ${r.pct}%</div></div>
    <div class="sw-map sw-map-p">${mapSVG(nodes, true)}</div>
    <div class="sw-map sw-map-l">${mapSVG(nodes, false)}</div>
    ${nxt ? `<div class="sw-actions"><button class="btn" onclick="route('jft-buku/${nxt.u}')">▶ Lanjut: Bab ${nxt.b} · ${esc(nxt.j)}</button></div>` : `<div class="sw-actions"><span class="b1-prog-t">✓ Semua bab di pulau ini selesai</span></div>`}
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
    <div class="b1-top"><button class="btn ghost" onclick="route('jft-pulau/${pulauOf(b.no)}')">🏝️ ${esc(PULAU[pulauOf(b.no) - 1].nama)}</button></div>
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
  "jft-pulau": (p) => { loadBook(); return renderPulauDetail(p || []); },
  "jft-bab": (p) => renderBab(p || []),
  "jft-buku": (p) => renderBuku(p || []),
};
