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
const POS = [  // 14 titik, jalur ular 4 baris (viewBox 800×720)
  [260, 135], [420, 135], [580, 135],
  [630, 280], [480, 280], [330, 280], [180, 280],
  [170, 425], [320, 425], [470, 425], [620, 425],
  [560, 565], [410, 565], [260, 565],
];
function pulauSvg(B, dn) {
  const prog = (b) => { const n = b.units.length, d = b.units.filter(u => dn[u.u]).length; return [d, n]; };
  const path = POS.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const nodes = B.babs.map((b, i) => {
    const [x, y] = POS[i] || [400, 260], [d, n] = prog(b), full = d === n && n > 0;
    const col = full ? "#2e9e5b" : d ? "#e8731a" : "#3a4590";
    const lbl = b.judul.length > 19 ? b.judul.slice(0, 18) + "…" : b.judul;
    const [top, side] = full ? ["#5fd68a", "#1f7a45"] : d ? ["#ffb35c", "#b5560f"] : ["#7d8cf0", "#2c3796"];
    // pedestal silinder 3D + logo melayang berbayang
    return `<g class="b1-node" onclick="route('jft-bab/${b.no}')" role="button" tabindex="0" aria-label="Bab ${b.no} ${esc(b.judul)}" onkeydown="if(event.key==='Enter')route('jft-bab/${b.no}')">
      <ellipse cx="${x}" cy="${y + 34}" rx="44" ry="14" fill="rgba(0,0,0,.35)"/>
      <path d="M${x - 38} ${y + 14}v14a38 13 0 0 0 76 0v-14z" fill="${side}"/>
      <path d="M${x - 38} ${y + 14}v14a38 13 0 0 0 38 13v-27z" fill="rgba(0,0,0,.18)"/>
      <ellipse cx="${x}" cy="${y + 14}" rx="38" ry="13" fill="${top}" stroke="#fff" stroke-width="2.5"/>
      <ellipse cx="${x}" cy="${y + 12}" rx="26" ry="8" fill="rgba(255,255,255,.28)"/>
      <ellipse cx="${x}" cy="${y + 10}" rx="19" ry="5" fill="rgba(0,0,0,.22)"/>
      <text x="${x + 2}" y="${y + 6}" text-anchor="middle" font-size="46" opacity=".35" filter="url(#b1blur)">${full ? "✅" : ICON[i] || "📘"}</text>
      <text class="b1-ic" x="${x}" y="${y - 2}" text-anchor="middle" font-size="46">${full ? "✅" : ICON[i] || "📘"}</text>
      <g transform="translate(${x - 36} ${y - 24})"><circle r="13" fill="#10163a" stroke="#fff" stroke-width="2.2"/><text y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${b.no}</text></g>
      <text class="b1-lbl" x="${x}" y="${y + 61}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff" stroke="#10163a" stroke-width="3.5" paint-order="stroke">${esc(lbl)}</text>
      <text class="b1-lbl" x="${x}" y="${y + 74}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffe9a8" stroke="#10163a" stroke-width="3" paint-order="stroke">${d}/${n} subbab</text></g>`;
  }).join("");
  return islandFrame(nodes, path, "Peta pulau JFT");
}
function islandFrame(nodes, path, aria) {
  const LAND = "M70 410C20 330 60 250 70 190c10-70 80-120 150-110 70-60 190-70 260-30 60-30 150-20 200 30 50 30 90 90 60 150 40 40 40 120-20 160-30 50-110 70-180 60-70 40-190 50-260 10-90 20-170-10-210-60z";
  return `<svg class="b1-island" viewBox="0 0 800 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${aria}">
    <defs>
      <linearGradient id="b1sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33b6e8"/><stop offset=".55" stop-color="#1b78c4"/><stop offset="1" stop-color="#0c3b86"/></linearGradient>
      <radialGradient id="b1land" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="#fffdf2"/><stop offset=".6" stop-color="#fbeec6"/><stop offset="1" stop-color="#efd89c"/></radialGradient>
      <linearGradient id="b1cliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a52"/><stop offset="1" stop-color="#6e4224"/></linearGradient>
      <radialGradient id="b1glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9ff0ff" stop-opacity=".85"/><stop offset="1" stop-color="#9ff0ff" stop-opacity="0"/></radialGradient>
      <filter id="b1blur"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>
    <rect width="800" height="720" rx="22" fill="url(#b1sea)"/>
    <ellipse cx="400" cy="380" rx="400" ry="330" fill="url(#b1glow)" opacity=".55"/>
    <g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round"><path d="M30 40q40-14 80 0t80 0"/><path d="M600 30q40-14 80 0t80 0"/><path d="M40 690q40-14 80 0t80 0"/><path d="M640 700q40-14 80 0t60 0"/></g>
    <g transform="translate(400 330) scale(1.07 1.07) translate(-400 -330)"><path d="${LAND}" transform="translate(0 10) scale(1 1.25)" fill="#5fe0d6" opacity=".55"/></g>
    <g transform="translate(400 330) scale(1.035 1.035) translate(-400 -330)"><path d="${LAND}" transform="translate(0 10) scale(1 1.25)" fill="#9cf3e6" opacity=".7"/></g>
    <g transform="translate(0 10) scale(1 1.25)">
    <g transform="translate(0 56)"><use href="#b1l" fill="rgba(0,20,60,.4)" filter="url(#b1blur)"/></g>
    <path id="b1l" d="${LAND}" transform="translate(0 46)" fill="#5a3418"/>
    <path d="${LAND}" transform="translate(0 34)" fill="url(#b1cliff)"/>
    <path d="${LAND}" transform="translate(0 22)" fill="#b87a45"/>
    <path d="${LAND}" transform="translate(0 10)" fill="#e9cf8d"/>
    <path d="${LAND}" fill="#f6e5aa"/>
    <path d="${LAND}" transform="translate(400 260) scale(.955) translate(-400 -260)" fill="url(#b1land)"/>
    <path d="${LAND}" transform="translate(400 260) scale(.955) translate(-400 -260)" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="3"/>
    </g>
    ${[[95,350,1],[705,350,1.05],[105,505,1],[700,505,1],[690,195,.95],[110,195,.95]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="6" cy="16" rx="26" ry="7" fill="rgba(120,80,20,.28)"/><path d="M-2 16Q-8 -6 4 -34" stroke="#8a5a2b" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-2 16Q-8 -6 4 -34" stroke="#c28a4e" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="3 5"/><g fill="#2f9e4f" stroke="#1d7a38" stroke-width="1.2"><path d="M4 -34Q-18 -52 -38 -36Q-18 -42 4 -34z"/><path d="M4 -34Q-4 -60 -26 -66Q-10 -52 4 -34z"/><path d="M4 -34Q18 -62 40 -62Q22 -50 4 -34z"/><path d="M4 -34Q28 -48 46 -32Q26 -36 4 -34z"/><path d="M4 -34Q-10 -26 -30 -20Q-8 -22 4 -34z"/><path d="M4 -34Q20 -24 38 -16Q18 -20 4 -34z"/></g><circle cx="1" cy="-31" r="4.5" fill="#6b4423"/><circle cx="8" cy="-30" r="4.5" fill="#5a381b"/></g>`).join("")}
    ${[[250,200],[560,205],[250,350],[560,350]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#f7c9d4"/><ellipse cx="${x}" cy="${y-1.5}" rx="6" ry="3" fill="#fff"/>`).join("")}
    <path d="${path}" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round" transform="translate(0 3)"/>
    <path d="${path}" fill="none" stroke="#c58a3e" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(706 650)"><ellipse cx="0" cy="22" rx="40" ry="7" fill="rgba(0,0,0,.3)"/><path d="M-32 0h64l-12 20h-40z" fill="#8b5a2b"/><path d="M-32 0h64l-3 5h-58z" fill="#c98a52"/><path d="M0 -44v42l28-8z" fill="#fff"/><path d="M0 -44v42l-20-6z" fill="#e3ecf8"/></g>
    ${nodes}</svg>`;
}

// Pulau tiap bab: subbab = bangunan + barang-barangnya
function subIslandSvg(b, dn, sc) {
  const n = b.units.length, per = 3, rows = Math.ceil(n / per), y0 = rows > 2 ? 190 : 250, gy = rows > 2 ? 150 : 190;
  const pts = b.units.map((u, i) => { const r = Math.floor(i / per), c = i % per, inRow = Math.min(per, n - r * per), cx = 400 + (c - (inRow - 1) / 2) * 190 * (r % 2 ? -1 : 1); return [cx, y0 + r * gy]; });
  if (sc && sc.pts) sc.pts.forEach((p, i) => { if (pts[i]) pts[i] = p; });
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1] + 14}`).join(" ");
  const nodes = b.units.map((u, i) => {
    const [x, y] = pts[i], ok = !!dn[u.u], lc = { A1: "#4a8be0", "A2.1": "#f0902f", "A2.2": "#8d5fd6" }[u.lv] || "#4a8be0";
    const [top, side] = ok ? ["#5fd68a", "#1f7a45"] : ["#fff0cf", "#b98a4a"];
    return `<g class="b1-node" onclick="route('jft-buku/${u.u}')" role="button" tabindex="0" aria-label="Subbab ${u.h} ${esc(u.j)}" onkeydown="if(event.key==='Enter')route('jft-buku/${u.u}')">
      <ellipse cx="${x}" cy="${y + 40}" rx="62" ry="17" fill="rgba(90,60,20,.3)"/>
      <path d="M${x - 56} ${y + 18}v16a56 17 0 0 0 112 0v-16z" fill="${side}"/>
      <ellipse cx="${x}" cy="${y + 18}" rx="56" ry="17" fill="${top}" stroke="#fff" stroke-width="3"/>
      <path d="M${x - 34} ${y - 4}L${x} ${y - 44}L${x + 34} ${y - 4}z" fill="${lc}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity=".0"/>
      <text x="${x}" y="${y + 8}" text-anchor="middle" font-size="52" class="b1-ic">${ok ? "✅" : subIcon(u)}</text>
      <text x="${x}" y="${y + 36}" text-anchor="middle" font-size="19" letter-spacing="3">${subItems(u)}</text>
      <g transform="translate(${x - 52} ${y - 22})"><circle r="14" fill="#10163a" stroke="#fff" stroke-width="2.2"/><text y="5.5" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${u.h}</text></g>
      <g transform="translate(${x + 30} ${y - 38})"><rect width="50" height="20" rx="10" fill="${lc}" stroke="#fff" stroke-width="2"/><text x="25" y="14.5" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${esc(u.lv)}</text></g>
      <text class="b1-lbl" x="${x}" y="${y + 66}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" stroke="#10163a" stroke-width="4" paint-order="stroke">${esc(u.j)}</text></g>`;
  }).join("");
  if (sc) return `<svg class="b1-island" viewBox="0 0 800 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pulau bab ${b.no}">
    <defs><linearGradient id="b1sc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc.sea[0]}"/><stop offset="1" stop-color="${sc.sea[1]}"/></linearGradient><filter id="b1blur"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <rect width="800" height="720" rx="22" fill="url(#b1sc)"/>
    <g fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"><path d="M24 40q40-14 80 0t80 0"/><path d="M600 30q40-14 80 0t80 0"/><path d="M30 700q40-14 80 0t80 0"/><path d="M600 700q40-14 80 0t80 0"/></g>
    ${sc.art}${nodes}</svg>`;
  return islandFrame(nodes, path, "Pulau bab " + b.no);
}
async function renderPulau() {
  const B = await loadBook(); if (!B) return gagal;
  const dn = done(), total = B.units.length, dcount = B.units.filter(u => dn[u.u]).length;
  const next = B.units.find(u => !dn[u.u]) || B.units[0];
  const pct = Math.round(dcount * 100 / total);
  return `<div class="panel b1-wrap">
    <div class="b1-title"><div class="jp">日本語 · 学習島</div><h1>🏝️ PULAU JFT</h1><p>Buku 1 · Kosakata &amp; Kanji · 14 bab</p></div>
    <div class="b1-prog"><div style="width:${pct}%"></div></div>
    <div class="b1-prog-t">${dcount} dari ${total} subbab selesai · ${pct}%</div>
    <div class="b1-cta"><button class="btn b1-go" onclick="route('jft-buku/${next.u}')">▶ ${dcount ? "Lanjut belajar" : "Mulai belajar sekarang"}<small>Bab ${next.b} · Subbab ${next.h} ${esc(next.j)}</small></button></div>
    ${pulauSvg(B, dn)}
    <div class="b1-chips">${B.babs.map((b, i) => { const r = babProg(b, dn); return `<button class="b1-chip ${r.st}" onclick="route('jft-bab/${b.no}')"><span class="ic">${r.st === "selesai" ? "✅" : ICON[i] || "📘"}</span><span class="tx"><b>Bab ${b.no}</b> ${esc(b.judul)}</span><span class="pg">${r.d}/${r.n}</span></button>`; }).join("")}</div>
    <div class="b1-legend">${badge("A1")} dasar ${badge("A2.1")} agak sulit ${badge("A2.2")} paling sulit
      <span class="b1-lg"><i style="background:#2a3270"></i>belum <i style="background:#e8731a"></i>sebagian <i style="background:#2e9e5b"></i>selesai</span></div>
    <p class="b1-note">Ketuk logo bab di pulau untuk membuka subbab. Boleh belajar urut dari Bab 1, atau selesaikan semua subbab A1 dulu, lalu A2.1, lalu A2.2.</p>
  </div>`;
}

/* ---------- Daftar subbab ---------- */
async function renderBab(params) {
  const B = await loadBook(); if (!B) return gagal;
  const n = +params[0] || 1, b = B.babs[n - 1]; if (!b) return gagal;
  const dn = done();
  let sc = null; try { sc = (await import("./buku1-scenes.js?v=20261219b")).getScene(n); } catch (e) { sc = null; }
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
    <div class="b1-top"><button class="btn ghost" onclick="route('jft-belajar')">🏝️ Pulau</button></div>
    <div class="b1-title"><div class="jp">島 · Bab ${b.no}</div><h1>${ICON[n - 1] || ""} ${esc(b.judul)}</h1><p>${b.units.length} subbab · ketuk bangunan untuk belajar</p></div>
    ${subIslandSvg(b, dn, sc)}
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
