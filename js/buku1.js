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
// Logo perwakilan tiap bab (urut Bab 1-14)
const babProg = (b, dn) => { const n = b.units.length, d = b.units.filter(u => dn[u.u]).length; return { d, n, st: d === n && n ? "selesai" : d ? "proses" : "belum" }; };
// Logo tiap subbab (kunci = nama subbab); bila tak ada, pakai logo babnya
const SUBICON = { Perkenalan: "🙋", Keluarga: "👨‍👩‍👧", Tunjuk: "👉", Ungkapan: "💬", Tanggapan: "🗣️", Kalender: "📅", Waktu: "⏰", Frekuensi: "🔁",
  Rumah: "🏠", Elektronik: "📺", Perkakas: "🔧", Kendaraan: "🚗", Pakaian: "👕", Warna: "🎨", Segar: "🥬", Bahan: "🥚", Hidangan: "🍱", Minuman: "🥤",
  Rasa: "😋", Dapur: "🍳", Restoran: "🍽️", Belajar: "📚", Hitungan: "🔢", Hobi: "🎮", Ponsel: "📱", Festival: "🎆", Wisata: "🧳", Belanja: "🛒",
  Layanan: "🛎️", Cuaca: "⛅", Alam: "🏞️", Hewan: "🐶", Bencana: "🌪️", Sampah: "♻️", Tubuh: "🧍", Kesehatan: "🩺", Olahraga: "⚽", Perasaan: "😊",
  Negara: "🌏", Kota: "🏙️", Jalan: "🛣️", Pekerjaan: "💼", Rapat: "👥", Shift: "🕘", Melamar: "📝", Penghubung: "🔗", Dokumen: "📄", Gaji: "💴", Sewa: "🔑" };
const ITEMS = { Perkenalan: "🤝📛🎓", Keluarga: "👨👩👧👴", Tunjuk: "👈📍🔎", Ungkapan: "🙇💬🙏", Tanggapan: "👍❓😲", Kalender: "📆🗓️🎂", Waktu: "🕐⌚⏳", Frekuensi: "🔄📊☀️",
  Rumah: "🛋️🚪🪟", Elektronik: "💡🔌📺", Perkakas: "🔨🪛🧹", Kendaraan: "🚌🚲🚄", Pakaian: "👔👖🧢", Warna: "🔴🔵🟡", Segar: "🍎🥕🐟", Bahan: "🧂🥚🌾", Hidangan: "🍚🍣🍜", Minuman: "☕🍵🧃",
  Rasa: "🌶️🍬🍋", Dapur: "🍴🔪🍲", Restoran: "🧾🥢🍽️", Belajar: "✏️📖🎒", Hitungan: "1️⃣➕🧮", Hobi: "🎨🎸📷", Ponsel: "📲💬🔋", Festival: "🎎🏮🎇", Wisata: "🗻🏯🎫", Belanja: "🛒💴🏷️",
  Layanan: "🏦📮💇", Cuaca: "☔❄️🌡️", Alam: "🌸⛰️🌊", Hewan: "🐱🐟🐦", Bencana: "🌋🌀🚨", Sampah: "🗑️🧴📦", Tubuh: "👀👂✋", Kesehatan: "💊🌡️😷", Olahraga: "🏃🏊🥋", Perasaan: "😢😠❤️",
  Negara: "🇯🇵🇮🇩🗺️", Kota: "🏬🏦🚉", Jalan: "🚦🛣️➡️", Pekerjaan: "👷🧰📋", Rapat: "📊💻🗂️", Shift: "🌙☀️📅", Melamar: "📝📨🧑‍💼", Penghubung: "➕↔️🔗", Dokumen: "🪪📑🖋️", Gaji: "💰🧾🏧", Sewa: "🏘️🔑📃" };
const subItems = (u) => ITEMS[u.j] || "";
const subIcon = (u) => SUBICON[u.j] || ICON[u.b - 1] || "📘";
const ICON = ["🙋", "⏰", "🏠", "👕", "🍜", "🏫", "🎌", "🛍️", "🌳", "🏥", "💬", "🏙️", "💼", "📄"];
const POS = [  // 14 kerajaan, jalur ular 4 baris (viewBox 800×760)
  [260, 170], [420, 170], [580, 170],
  [640, 310], [490, 310], [340, 310], [190, 310],
  [180, 450], [330, 450], [480, 450], [630, 450],
  [570, 590], [420, 590], [270, 590],
];
function pulauSvg(B, dn) {
  const path = POS.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1] + 12}`).join(" ");
  const nodes = B.babs.map((b, i) => {
    const [x, y] = POS[i] || [400, 300], n = b.units.length, d = b.units.filter(u => dn[u.u]).length, full = d === n && n > 0;
    const fl = full ? "#2e9e5b" : d ? "#e8731a" : "#b8332f";
    const lbl = b.judul.length > 16 ? b.judul.slice(0, 15) + "…" : b.judul, w = Math.max(84, lbl.length * 6.8 + 16);
    return `<g class="b1-node" onclick="route('jft-bab/${b.no}')" role="button" tabindex="0" aria-label="Kerajaan Bab ${b.no} ${esc(b.judul)}" onkeydown="if(event.key==='Enter')route('jft-bab/${b.no}')">
      <ellipse cx="${x}" cy="${y + 30}" rx="52" ry="15" fill="rgba(60,30,5,.3)"/>
      <ellipse cx="${x}" cy="${y + 24}" rx="50" ry="15" fill="#a47a43"/>
      <ellipse cx="${x}" cy="${y + 20}" rx="50" ry="15" fill="#d9b573" stroke="#6b4423" stroke-width="2"/>
      <path d="M${x - 30} ${y + 20}q8-5 16 0M${x + 14} ${y + 22}q8-5 16 0" stroke="#8a6232" stroke-width="1.5" fill="none"/>
      <g transform="translate(${x + 34} ${y + 18})"><path d="M0 0V-56" stroke="#5a381b" stroke-width="3" stroke-linecap="round"/><path d="M1.5 -56h24l-7 8 7 8h-24z" fill="${fl}" stroke="#4a2a10" stroke-width="1.2"/></g>
      <text x="${x}" y="${y + 12}" text-anchor="middle" font-size="46" class="b1-ic">${full ? "✅" : ICON[i] || "📘"}</text>
      <g transform="translate(${x - 38} ${y - 26})"><circle r="14" fill="#a3221f" stroke="#5a1210" stroke-width="2.4"/><circle r="10.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/><text y="5.5" text-anchor="middle" font-size="15" font-weight="800" fill="#ffe9c9">${b.no}</text></g>
      <g class="b1-lbl"><rect x="${x - w / 2}" y="${y + 40}" width="${w}" height="22" rx="4" fill="#f6e3b0" stroke="#6b4423" stroke-width="2"/>
      <text x="${x}" y="${y + 55.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#4a2a10">${esc(lbl)}</text>
      <text x="${x}" y="${y + 76}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#6b4423" stroke="#f1dba0" stroke-width="3" paint-order="stroke">${d}/${n} subbab</text></g></g>`;
  }).join("");
  const ink = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="#6b4423" stroke-width="2" stroke-linejoin="round" opacity=".75"><path d="M-26 0L-8 -30L4 -14L14 -26L30 0z" fill="rgba(107,68,35,.12)"/><path d="M-8 -30l5 9M14 -26l-4 8"/></g>`;
  const paper = "M70 42C150 30 260 52 400 40S640 30 735 46c-14 80 14 150 0 230s12 150 0 230 10 140 0 214c-120 14-250-8-390 6S160 728 66 716c12-90-14-160 0-240S54 330 66 250 54 120 70 42z";
  return `<svg class="b1-island b1-scroll" viewBox="0 0 800 780" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Peta JFT">
    <defs>
      <radialGradient id="b1pp" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#fbeec4"/><stop offset=".7" stop-color="#efd597"/><stop offset="1" stop-color="#cfa766"/></radialGradient>
      <linearGradient id="b1roll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a22"/><stop offset=".3" stop-color="#d9a45f"/><stop offset=".55" stop-color="#f3cd8a"/><stop offset="1" stop-color="#6b3f1c"/></linearGradient>
      <filter id="b1tex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .28  0 0 0 0 .1  0 0 0 .55 0"/></filter>
      <filter id="b1sh"><feGaussianBlur stdDeviation="5"/></filter>
      <clipPath id="b1clip"><path d="${paper}"/></clipPath>
    </defs>
    <rect width="800" height="780" rx="22" fill="#3b2410"/>
    <path d="${paper}" transform="translate(0 8)" fill="#000" opacity=".4" filter="url(#b1sh)"/>
    <path d="${paper}" fill="url(#b1pp)"/>
    <g clip-path="url(#b1clip)"><rect width="800" height="780" filter="url(#b1tex)" opacity=".5"/>
      <path d="${paper}" fill="none" stroke="#8a5a2b" stroke-width="22" opacity=".35"/>
      <circle cx="140" cy="640" r="46" fill="#a3541f" opacity=".12"/><circle cx="660" cy="130" r="38" fill="#a3541f" opacity=".1"/></g>
    <path d="M90 78H710V700H90z" fill="none" stroke="#6b4423" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round" opacity=".6"/>
    ${ink(120,140,.9)}${ink(690,150,1)}${ink(130,620,1)}${ink(700,420,.8)}${ink(110,380,.8)}${ink(690,640,.9)}
    <g fill="none" stroke="#3d78a8" stroke-width="2" opacity=".6" stroke-linecap="round"><path d="M230 72q12-7 24 0t24 0"/><path d="M520 70q12-7 24 0t24 0"/><path d="M300 692q12-7 24 0t24 0"/><path d="M560 686q12-7 24 0t24 0"/></g>
    <path d="${path}" fill="none" stroke="#6b4423" stroke-width="3.5" stroke-dasharray="3 9" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
    <g transform="translate(655 680)"><circle r="34" fill="#f6e3b0" stroke="#6b4423" stroke-width="2.5"/><path d="M0 -30L8 0L0 30L-8 0z" fill="#a3221f"/><path d="M-30 0L0 -8L30 0L0 8z" fill="#6b4423"/><circle r="4" fill="#f6e3b0" stroke="#6b4423"/><text y="-37" text-anchor="middle" font-size="12" font-weight="800" fill="#4a2a10">N</text></g>
    ${nodes}
    <g><rect x="14" y="0" width="772" height="46" rx="23" fill="url(#b1roll)" stroke="#4a2a10" stroke-width="2.5"/><circle cx="26" cy="23" r="21" fill="#e2b36d" stroke="#4a2a10" stroke-width="2.5"/><circle cx="26" cy="23" r="9" fill="#7a4a22"/><circle cx="774" cy="23" r="21" fill="#e2b36d" stroke="#4a2a10" stroke-width="2.5"/><circle cx="774" cy="23" r="9" fill="#7a4a22"/></g>
    <g><rect x="14" y="734" width="772" height="46" rx="23" fill="url(#b1roll)" stroke="#4a2a10" stroke-width="2.5"/><circle cx="26" cy="757" r="21" fill="#e2b36d" stroke="#4a2a10" stroke-width="2.5"/><circle cx="26" cy="757" r="9" fill="#7a4a22"/><circle cx="774" cy="757" r="21" fill="#e2b36d" stroke="#4a2a10" stroke-width="2.5"/><circle cx="774" cy="757" r="9" fill="#7a4a22"/></g>
  </svg>`;
}
async function renderPulau() {
  const B = await loadBook(); if (!B) return gagal;
  const dn = done(), total = B.units.length, dcount = B.units.filter(u => dn[u.u]).length;
  const next = B.units.find(u => !dn[u.u]) || B.units[0];
  const pct = Math.round(dcount * 100 / total);
  return `<div class="panel b1-wrap">
    <div class="b1-title"><div class="jp">日本語 · 王国の地図</div><h1>🗺️ PETA JFT</h1><p>Buku 1 · 14 kerajaan (bab) · Kosakata &amp; Kanji</p></div>
    <div class="b1-prog"><div style="width:${pct}%"></div></div>
    <div class="b1-prog-t">${dcount} dari ${total} subbab selesai · ${pct}%</div>
    <div class="b1-cta"><button class="btn b1-go" onclick="route('jft-buku/${next.u}')">▶ ${dcount ? "Lanjut belajar" : "Mulai belajar sekarang"}<small>Bab ${next.b} · Subbab ${next.h} ${esc(next.j)}</small></button></div>
    ${pulauSvg(B, dn)}
    <div class="b1-chips">${B.babs.map((b, i) => { const r = babProg(b, dn); return `<button class="b1-chip ${r.st}" onclick="route('jft-bab/${b.no}')"><span class="ic">${r.st === "selesai" ? "✅" : ICON[i] || "📘"}</span><span class="tx"><b>Bab ${b.no}</b> ${esc(b.judul)}</span><span class="pg">${r.d}/${r.n}</span></button>`; }).join("")}</div>
    <div class="b1-legend">${badge("A1")} dasar ${badge("A2.1")} agak sulit ${badge("A2.2")} paling sulit
      <span class="b1-lg"><i style="background:#2a3270"></i>belum <i style="background:#e8731a"></i>sebagian <i style="background:#2e9e5b"></i>selesai</span></div>
    <p class="b1-note">Ketuk kerajaan (bab) di peta untuk membuka subbab. Boleh belajar urut dari Bab 1, atau selesaikan semua subbab A1 dulu, lalu A2.1, lalu A2.2.</p>
  </div>`;
}

/* ---------- Daftar subbab ---------- */
async function renderBab(params) {
  const B = await loadBook(); if (!B) return gagal;
  const n = +params[0] || 1, b = B.babs[n - 1]; if (!b) return gagal;
  const dn = done();
  const cards = b.units.map(u => `<div class="b1-house lv${u.lv.replace(".", "")}${dn[u.u] ? " ok" : ""}" onclick="route('jft-buku/${u.u}')" role="button" tabindex="0">
      <div class="roof"><span class="no">${u.h}</span></div>
      <div class="wall">
        <div class="ic">${dn[u.u] ? "✅" : subIcon(u)}</div>
        <div class="items">${subItems(u)}</div>
        <div class="n">${esc(u.j)}</div>
        <div class="lv">${badge(u.lv)} <span>${esc(LVN[u.lv] || u.lv)}</span></div>
        <div class="m">${nkata(u)} kata · ${u.k.length} kanji${dn[u.u] ? " · ✓ selesai" : ""}</div>
      </div></div>`).join("");
  const prev = B.babs[n - 2], nxt = B.babs[n];
  return `<div class="panel b1-wrap">
    <div class="b1-top"><button class="btn ghost" onclick="route('jft-belajar')">🗺️ Peta</button></div>
    <div class="b1-title"><div class="jp">王国 · Kerajaan ${b.no}</div><h1>${ICON[n - 1] || ""} ${esc(b.judul)}</h1><p>${b.units.length} rumah (subbab) · ketuk rumah untuk belajar</p></div>
    <div class="b1-kingdom">${cards}</div>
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
    <div class="b1-top"><button class="btn ghost" onclick="route('jft-bab/${u.b}')">← Bab ${u.b}</button><button class="btn ghost" onclick="route('jft-belajar')">🗺️ Peta</button></div>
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
