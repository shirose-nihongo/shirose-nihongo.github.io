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
    try { // bunpou lama (208 pola) dipetakan ke subbab buku baru
      const [bp, mp] = await Promise.all([fetch("./data/bunpou-ir0.json").then(r => r.json()), fetch("./data/buku1/bunpou.json?v=20261216a").then(r => r.json())]);
      _book.bun = {}; for (const [u, ix] of Object.entries(mp.unit)) _book.bun[u] = ix.map(i => bp[i]).filter(Boolean);
    } catch (e) { _book.bun = {}; }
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
// Pulau tiap bab = gambar (img/jft-pulau/bN.webp); titik pedestal (px pada gambar 1932×1932) untuk menaruh logo subbab melayang
const PEDESTAL = {
  1: [[453, 970], [660, 1115], [965, 1215], [1268, 1118], [1475, 962]],
  2: [[965, 720], [720, 985], [1210, 985]],
  3: [[685, 960], [800, 750], [940, 1190], [1330, 1090], [1045, 835]],
  4: [[900, 1030], [1100, 1160]],
  5: [[757, 968], [965, 865], [1175, 985], [965, 1100], [742, 1225], [1190, 1195], [965, 1345]],
  6: [[990, 1130], [1303, 938]],
  7: [[540, 830], [965, 890], [950, 600], [1410, 975], [960, 1295]],
  8: [[710, 1110], [965, 1265]],
  9: [[965, 985], [620, 730], [1310, 730], [1310, 1140], [555, 1190]],
  10: [[965, 720], [965, 1260], [1320, 1010]],
  11: [[965, 985]],
  12: [[1015, 925], [660, 1170], [1015, 1350]],
  13: [[765, 1010], [965, 1010], [1170, 1010], [760, 1200], [965, 1200], [1170, 1200]],
  14: [[640, 1010], [1295, 1020], [965, 590]],
};
// warna latar halaman tiap bab (diambil dari laut/latar gambar)
const BG = { 1: ["#ece9de", "#c7e4e3"], 2: ["#27224a", "#222145"], 3: ["#87ccd3", "#57a4b6"], 4: ["#f9d5cd", "#eeb0ad"], 5: ["#f9c081", "#d67d58"], 6: ["#549ec4", "#458baf"], 7: ["#244b70", "#244c6e"], 8: ["#eed5a2", "#d1a36c"], 9: ["#4fa3ce", "#51a1c5"], 10: ["#c9e9e3", "#88c9ce"], 11: ["#f8d2cc", "#f4b8b6"], 12: ["#286290", "#2a658d"], 13: ["#6b9ab0", "#5e8ca2"], 14: ["#e5c695", "#deb57e"] };
const pulauImg = (n) => `img/jft-pulau/b${n}.webp?v=16`;
// Peta utama: 14 pulau melayang
function pulauGrid(B, dn) {
  return `<div class="b1-isles">${B.babs.map((b, i) => { const r = babProg(b, dn);
    return `<button class="b1-isle ${i % 2 ? "kn" : "kr"} ${r.st}" style="--d:${(i % 5) * .5}s" onclick="route('jft-bab/${b.no}')" aria-label="Bab ${b.no} ${esc(b.judul)}">
      <span class="tt"><b>BAB ${b.no}</b><em>${esc(b.judul)}</em></span>
      <span class="tp">${b.units.map(u => esc(u.j)).join(" · ")}</span>
      <span class="pic"><img src="${pulauImg(b.no)}" alt="" loading="lazy" decoding="async"></span>
      </button>`; }).join("")}</div>`;
}
// Pulau satu bab: gambar + logo subbab melayang di atas pedestal
function subIslandHtml(b, dn, sel) {
  const P = PEDESTAL[b.no] || [], bg = BG[b.no] || ["#3a4590", "#1f2650"];
  const pins = b.units.map((u, i) => { const pt = P[i] || [966, 700 + i * 80], ok = !!dn[u.u];
    return `<button class="b1-pin${ok ? " ok" : ""}${sel === u.u ? " sel" : ""}" data-u="${u.u}" style="left:${(pt[0] / 19.32).toFixed(2)}%;top:${(pt[1] / 19.32).toFixed(2)}%;--d:${(i * .35).toFixed(2)}s" onclick="B1.pick(${u.u})" aria-label="Subbab ${u.h} ${esc(u.j)} ${esc(u.lv)}">
      <span class="bub"><em>${u.h}</em>${ok ? '<i class="ck">✓</i>' : ""}</span>
      <span class="nm">${esc(u.j)} ${badge(u.lv)}</span><span class="st"></span></button>`; }).join("");
  return `<div class="b1-stage"><div class="b1-sbox"><img src="${pulauImg(b.no)}" alt="Pulau bab ${b.no}" decoding="async">${pins}</div></div>`;
}
/* ---------- Hafalan (memakai mesin hafalan lama: flashcard, cocokkan, pilihan ganda) ---------- */
const THEME = { 1: ["#1c3d3a", "#2b5d55", "#8fe3bd"], 2: ["#1d2a4d", "#2e3f72", "#f5c963"], 3: ["#174a55", "#22707e", "#86dbe4"], 4: ["#4a2340", "#74385e", "#ffa6d2"], 5: ["#4a2a1a", "#74432a", "#ffb877"], 6: ["#173d5c", "#235e8a", "#96d4ff"], 7: ["#26324a", "#3a4c76", "#a9bcff"], 8: ["#4d3a22", "#745a34", "#ffd885"], 9: ["#2a4a2e", "#3f7448", "#c0f593"], 10: ["#1b4a4a", "#286f6f", "#94f2e3"], 11: ["#4b2a45", "#72406a", "#ffbbdd"], 12: ["#1f3355", "#2f4f82", "#98c9ff"], 13: ["#2e3d4a", "#455e72", "#c0daec"], 14: ["#4a3a22", "#725833", "#ffd593"] };
const themeStyle = (b) => { const t = THEME[b] || THEME[1]; return `--ta:${t[2]};background:linear-gradient(160deg,${t[0]},${t[1]});`; };
const CATKEY = "shirose-b1-cat";
const catSel = () => { const v = LS.get(CATKEY, []); return Array.isArray(v) ? v.filter(c => CAT[c]) : []; };
const catBar = (units) => { const sel = catSel(), cnt = {}; units.forEach(u => Object.keys(CAT).forEach(c => { cnt[c] = (cnt[c] || 0) + (u.v[c] || []).length; }));
  return `<div class="b1-cats"><span class="l">Jenis kata:</span><button class="${sel.length ? "" : "on"}" onclick="B1.cat('')">Semua</button>${Object.entries(CAT).filter(([c]) => cnt[c]).map(([c, nm]) => `<button class="${sel.includes(c) ? "on" : ""}" onclick="B1.cat('${c}')">${nm} <small>${cnt[c]}</small></button>`).join("")}<small class="h">Berlaku untuk materi &amp; hafalan</small></div>`; };
const gnoMap = (B) => { let n = 0; const m = {}; B.units.forEach(u => { m[u.u] = n; n += nkata(u); }); return m; };
function wordsOf(B, u, base) {
  let no = base; const out = [];
  Object.keys(CAT).forEach(c => (u.v[c] || []).forEach(x => { no++; out.push({ no, c, kata: x[0], kana: x[1], arti: x[2], tag: x[3] || "" }); }));
  return out;
}
const hafItemsOf = (B, units) => { const m = gnoMap(B), sel = catSel(); return units.flatMap(u => wordsOf(B, u, m[u.u]).filter(w => !sel.length || sel.includes(w.c)).map(w => ({ tipe: "ssw", idx: w.no - 1, no: w.no, front: w.kata, fraw: w.kata, reading: w.kana, back: w.arti, vid: "b1-" + w.no, badge: `JFT · BAB ${u.b}.${u.h}` }))); };
const hafBar = (scope, kind) => { kind = kind === "kanji" ? "kanji" : "kosakata";
  return `<div class="b1-haf"><b>🧠 Hafalan</b>
  <button onclick="route('jft-hafal/${scope}/${kind}')">🃏 Flashcard</button>
  <button onclick="route('jft-hafal/${scope}/${kind}')">🔗 Pilih-pilih (cocokkan)</button>
  <button onclick="route('jft-hafal/${scope}/${kind}')">✅ Pilihan ganda</button>
  <button onclick="route('jft-hafal/${scope}/${kind}')">⚙️ Atur hafalan</button></div>`; };
const kanjiItemsOf = (B, units) => { const ks = Object.keys(B.kanji), seen = new Set(), out = [];
  /* Hafalan Kanji = semua "anak kanji": kosakata contoh tiap kanji (seperti hafalan Kanji JLPT, bukan kanji satuan). */
  units.forEach(u => u.k.forEach(c => { const k = B.kanji[c], ki = ks.indexOf(c); (k.ex || []).forEach((w, j) => { if (seen.has(w[0])) return; seen.add(w[0]); const no = 500000 + ki * 10 + j; out.push({ tipe: "ssw", idx: no - 1, no, front: w[0], fraw: w[0], reading: w[1], back: w[2], vid: "b1-x" + no, badge: `JFT · BAB ${u.b}.${u.h} · 漢字 ${c}` }); }); }));
  return out; };
async function renderPulau() {
  const B = await loadBook(); if (!B) return gagal;
  setTimeout(() => { try { window._fillHomeCalendar && window._fillHomeCalendar(); } catch (e) {} }, 60);
  const dn = done(), total = B.units.length, dcount = B.units.filter(u => dn[u.u]).length;
  const next = B.units.find(u => !dn[u.u]) || B.units[0];
  const pct = Math.round(dcount * 100 / total);
  return `<div class="panel b1-wrap"><div class="sw-sky b1-sea" aria-hidden="true"><i class="sw-cloud c1"></i><i class="sw-cloud c2"></i><i class="sw-cloud c3"></i></div>
    <div class="b1-hub"><div class="b1-chara">${window.__chara ? window.__chara() : ""}</div><button class="b1-ul" onclick="route('jft-tryout')"><b>📝 ULANGAN · TRYOUT JFT</b><small>Simulasi JFT-Basic 50 soal · 60 menit</small></button>
      <div class="b1-menu">${[["🛒","Shop","shop"],["📋","Sylabus","sylabus"],["🏆","Leaderboard","leaderboard"],["🧠","Hafalan","hafalan"],["📅","Kalender","kalender"],["📒","Rangkuman","jft-rangkuman"]].map(m => `<button onclick="route('${m[2]}')"><i>${m[0]}</i>${m[1]}</button>`).join("")}</div></div>
    <div class="b1-title"><div class="jp">日本語 · 学習島</div><h1>BELAJAR JFT</h1><p>dari Buku Shirose · 14 bab</p></div>
    <div class="b1-cta"><button class="btn b1-go" onclick="route('jft-buku/${next.u}')">▶ ${dcount ? "Lanjut belajar" : "Mulai belajar sekarang"}<small>Bab ${next.b} · Subbab ${next.h} ${esc(next.j)}</small></button></div>
    ${pulauGrid(B, dn)}
    <div class="b1-legend">${badge("A1")} dasar ${badge("A2.1")} agak sulit ${badge("A2.2")} paling sulit</div>
    <div class="panel" id="home-calendar-panel" style="margin-top:14px"><h2>📅 Kalender Belajar</h2><div id="home-cal-body"><div style="color:var(--gray);padding:20px;text-align:center">Memuat kalender...</div></div></div>
    <p class="b1-note">Ketuk pulau untuk membuka subbab. Boleh belajar urut dari Bab 1, atau selesaikan semua subbab A1 dulu, lalu A2.1, lalu A2.2.</p>
  </div>`;
}

/* ---------- Daftar subbab ---------- */
const babNav = (B, n) => { const pv = B.babs[n - 2], nx = B.babs[n];
  return `<div class="b1-babnav">${pv ? `<button onclick="route('jft-bab/${pv.no}')"><small>← Bab sebelumnya</small><b>Bab ${pv.no} · ${esc(pv.judul)}</b></button>` : "<span></span>"}${nx ? `<button class="r" onclick="route('jft-bab/${nx.no}')"><small>Bab berikutnya →</small><b>Bab ${nx.no} · ${esc(nx.judul)}</b></button>` : "<span></span>"}</div>`; };
const _sel = {};
function selHtml(B, u) {
  const m = gnoMap(B), ws = wordsOf(B, u, m[u.u]);
  return `<div class="b1-sel"><div class="b1-sel-h"><span class="no">${u.h}</span><div><h3>Subbab ${u.h} · ${esc(u.j)} ${badge(u.lv)}</h3><small>${nkata(u)} kata · ${u.k.length} kanji · ${bunOf(B, u).length} pola bunpou · ${esc(LVN[u.lv] || u.lv)}</small></div></div>
    <div class="b1-sel-list"><b>Daftar kata (${ws.length})</b><div>${ws.map(w => `<span title="${esc(w.arti)}"><em>${esc(w.kata)}</em> ${esc(w.arti)}</span>`).join("")}</div></div>
    <button class="btn b1-mulai" onclick="route('jft-buku/${u.u}')">▶ Mulai belajar subbab ${u.h}</button></div>`;
}
async function renderBab(params) {
  const B = await loadBook(); if (!B) return gagal;
  const n = +params[0] || 1, b = B.babs[n - 1]; if (!b) return gagal;
  const dn = done();
  if (!b.units.some(u => u.u === _sel[n])) _sel[n] = (b.units.find(u => !dn[u.u]) || b.units[0]).u;
  const cur = b.units.find(u => u.u === _sel[n]);
  window.__b1 = { bab: n };
  return `<div class="panel b1-wrap"><div class="sw-sky b1-sea" aria-hidden="true"><i class="sw-cloud c1"></i><i class="sw-cloud c2"></i><i class="sw-cloud c3"></i></div>
    <div class="b1-top"><button class="btn ghost" onclick="route('jft-belajar')">🏝️ Pulau</button>${babPindah(B, n)}</div>
    <div class="b1-title"><div class="jp">BAB ${b.no}</div><h1>${esc(b.judul)}</h1><p class="tp2">${b.units.map(u => esc(u.j)).join(" · ")}</p><p>${b.units.length} subbab · ketuk nomor di pulau, lalu tekan Mulai belajar</p></div>
    ${subIslandHtml(b, dn, _sel[n])}
    <div id="b1-selbox">${selHtml(B, cur)}</div>
    <div class="b1-top b1-bottom">${babPindah(B, n)}</div>
  </div>`;
}
/* tombol pindah bab: sebelumnya / berikutnya */
function babPindah(B, n) {
  const p = B.babs[n - 2], q = B.babs[n];
  return `<span class="b1-bnv">${p ? `<button class="btn ghost" onclick="route('jft-bab/${n - 1}')">‹ Bab ${p.no}</button>` : ""}${q ? `<button class="btn ghost" onclick="route('jft-bab/${n + 1}')">Bab ${q.no} ›</button>` : ""}</span>`;
}

/* ---------- Pembaca subbab ---------- */
let _tab = "kosakata";
function kosHtml(B, u) {
  const vf = window.__vf, masu = !!(vf && vf.masu && vf.masu());
  const m = gnoMap(B), sel = catSel(), ws = wordsOf(B, u, m[u.u]).filter(w => !sel.length || sel.includes(w.c));
  const hasKK = ws.some(w => w.c === "KK");
  
  let no = 0;
  const body = Object.entries(CAT).map(([c, nama]) => {
    const L = ws.filter(w => w.c === c); if (!L.length) return "";
    return `<h3 class="b1-cat">${nama} <small>(${L.length})</small></h3><div class="materi-list">${L.map(w => {
      no++; let kata = w.kata, kana = w.kana;
      if (masu && c === "KK" && vf.derive) { const d = vf.derive(kata, kana); if (d) { kata = d.km; kana = d.ms; } }
      return `<div class="materi-item" role="button" tabindex="0" onclick="B1.wd(${w.no},${u.u})" onkeydown="if(event.key==='Enter')B1.wd(${w.no},${u.u})"><span class="no-badge">${no}</span><div class="kanji">${esc(kata)}</div><div class="reading">${esc(kana)}</div><div class="meaning">${w.tag ? `<b class="tg">[${esc(w.tag)}]</b> ` : ""}${esc(w.arti)}</div></div>`;
    }).join("")}</div>`;
  }).join("");
  return body;
}
const rubyBr = (t) => esc(t).replace(/([\u3400-\u9fff々〆]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
const bunOf = (B, u) => (B.bun && B.bun[u.u]) || [];
function bunpouHtml(B, u) {
  const L = bunOf(B, u);
  if (!L.length) return '<div class="empty">Subbab ini fokus ke kosakata &amp; kanji — belum ada pola bunpou yang dikaitkan.</div>';
  return `<p class="b1-khint">Pola bunpou yang dipakai di tema <b>${esc(u.j)}</b> (dari materi bunpou Shirose, sudah disesuaikan dengan bab ini).</p>` + L.map((b, i) => `<div class="panel b1-bun"><div class="h"><span class="no-badge">${i + 1}</span><div><div class="kanji b1-bp">${rubyBr(b.pola)}</div><div class="meaning"><b>${esc(b.arti)}</b></div></div></div>
    <p>${esc(b.penjelasan)}</p>${(b.rumus || []).length ? `<div class="b1-rumus">${b.rumus.map(r => `<div>▸ ${rubyBr(r)}</div>`).join("")}</div>` : ""}${b.note ? `<p><small>${esc(b.note)}</small></p>` : ""}
    <div class="b1-ct"><div class="jp">${rubyBr(b.contoh)}</div><div class="id">${esc(b.arti_contoh)}</div>${(b.contoh_lain || []).map(c => `<div class="jp">${rubyBr(c.jp)}</div><div class="id">${esc(c.id)}</div>`).join("")}</div></div>`).join("");
}
function toolHtml(B, u) {
  if (_tab === "bunpou") return "";
  const vf = window.__vf, hasKK = !!(u.v.KK && u.v.KK.length);
  return `<div class="b1-tool">${hafBar("u" + u.u, _tab)}${_tab === "kosakata" ? catBar([u]) : ""}${_tab === "kosakata" && hasKK && vf ? `<div class="vf-row">Bentuk kata kerja: ${vf.btn("B1.vf")}</div>` : ""}${window.__displayBar ? window.__displayBar("materi") : ""}</div>`;
}
function kanjiHtml(B, u) {
  if (!u.k.length) return '<div class="empty">Subbab ini tidak punya kanji baru.</div>';
  return `<p class="b1-khint">Ketuk kanji untuk melihat cara menulis (書き順) dan latihan menulis (書いてみよう).</p><div class="b1-kgrid">${u.k.map((c, i) => {
    const k = B.kanji[c];
    return `<div class="b1-k" role="button" tabindex="0" onclick="B1.kd('${c}',${u.u})" onkeydown="if(event.key==='Enter')B1.kd('${c}',${u.u})"><div class="h"><span class="no">${i + 1}</span><span class="ch">${esc(c)}</span><span class="a">${esc(k.a)}</span></div>
      <div class="on"><b>ON</b> ${esc(k.on || "-")} <b>KUN</b> ${esc(k.kun || "-")}</div>
      <img class="st" loading="lazy" alt="Urutan goresan ${esc(c)}" src="${kanjiImg(c)}" onload="B1.stSize(this)">
      <div class="ex">${k.ex.map(w => `<div><span class="w${w[3] ? " jf" : ""}">${esc(w[0])}</span> <span class="r">${esc(w[1])}</span> <span class="m">${esc(w[2])}</span></div>`).join("")}</div></div>`;
  }).join("")}</div>`;
}
const subNav = (prev, nxt) => `<div class="b1-babnav b1-subnav">${prev ? `<button onclick="route('jft-buku/${prev.u}');window.scrollTo(0,0)"><small>← Subbab sebelumnya</small><b>${prev.b}.${prev.h} · ${esc(prev.j)}</b></button>` : "<span></span>"}${nxt ? `<button class="r" onclick="route('jft-buku/${nxt.u}');window.scrollTo(0,0)"><small>Subbab berikutnya →</small><b>${nxt.b}.${nxt.h} · ${esc(nxt.j)}</b></button>` : "<span></span>"}</div>`;
async function renderBuku(params) {
  const B = await loadBook(); if (!B) return gagal;
  const id = +params[0] || 1, u = B.units.find(x => x.u === id); if (!u) return gagal;
  const dn = done(), i = B.units.indexOf(u), prev = B.units[i - 1], nxt = B.units[i + 1];
  window.__b1 = { u: id, bab: u.b };
  return `<div class="panel b1-wrap" id="b1-read">
    ${subNav(prev, nxt)}
    <div class="b1-top"><button class="btn ghost" onclick="route('jft-bab/${u.b}')">← Bab ${u.b}</button><button class="btn ghost" onclick="route('jft-belajar')">🏝️ Pulau</button></div>
    <h2>Bab ${u.b} · Subbab ${u.h}: ${esc(u.j)} ${badge(u.lv)}</h2>
    <div class="b1-lvn">${esc(u.bj)} · tingkat ${esc(LVN[u.lv] || u.lv)}</div>
    <div class="b1-tabs"><button class="${_tab === "kosakata" ? "on" : ""}" onclick="B1.tab('kosakata')">📖 Kosakata (${nkata(u)})</button><button class="${_tab === "kanji" ? "on" : ""}" onclick="B1.tab('kanji')">漢字 Kanji (${u.k.length})</button><button class="${_tab === "bunpou" ? "on" : ""}" onclick="B1.tab('bunpou')">文法 Bunpou (${bunOf(B, u).length})</button></div>
    ${toolHtml(B, u)}
    <div id="b1-body">${_tab === "kosakata" ? kosHtml(B, u) : _tab === "bunpou" ? bunpouHtml(B, u) : kanjiHtml(B, u)}</div>
    <div class="b1-foot">${nxt && !dn[u.u] ? `<button class="btn b1-lanjut" onclick="B1.selesaiLanjut(${u.u},${nxt.u})">✅ Selesai &amp; lanjut ke subbab berikutnya →</button>` : ""}<button class="btn ${dn[u.u] ? "ghost" : (nxt ? "ghost" : "")}" onclick="B1.selesai(${u.u})">${dn[u.u] ? "✓ Sudah selesai (ketuk untuk batal)" : "✅ Tandai selesai saja"}</button></div>
    ${subNav(prev, nxt)}
  </div>`;
}
const HAF = (bab, kind, one) => { if (!bab) return ""; const o = JSON.stringify(String(one)).replace(/"/g, "&quot;"); const btn = (m, t) => `<button class="btn ghost" onclick="document.getElementById('b1-kd').remove();B1.haf('u${bab}','${m}','${kind}',${o})">${t}</button>`;
  return `<div class="bt hf"><b>🧠 Hafalan ${kind === "kanji" ? "kanji" : "kata"}:</b>${btn("flashcard", "🃏 Flashcard")}${btn("matching", "🔗 Cocokkan")}${btn("multiple", "✅ Pilihan ganda")}</div>`; };
let _pend = null;
let _wl = [], _wi = 0, _kl = [], _ki = 0, _kb = 0, _ku = 0;
const qs = (t) => String(t || "").replace(/['"\\]/g, "");
function openModal(inner, kind, pos, total) {
  const old = document.getElementById("b1-kd"); if (old) old.remove();
  const el = document.createElement("div"); el.id = "b1-kd"; el.className = "b1-kd";
  el.onclick = (e) => { if (e.target === el) el.remove(); };
  let x0 = null; el.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  el.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) B1.nav(kind, dx < 0 ? 1 : -1); });
  el.innerHTML = `<div class="panel kd"><button class="x" onclick="document.getElementById('b1-kd').remove()" aria-label="Tutup">✕</button>
    <div class="kd-nav"><button onclick="B1.nav('${kind}',-1)" aria-label="Sebelumnya">‹</button><span>${pos} / ${total}</span><button onclick="B1.nav('${kind}',1)" aria-label="Berikutnya">›</button></div>${inner}</div>`;
  document.body.appendChild(el);
  if (!window.__b1key) { window.__b1key = true; document.addEventListener("keydown", e => { const m = document.getElementById("b1-kd"); if (!m) return; if (e.key === "ArrowRight") B1.nav(m.dataset.k, 1); else if (e.key === "ArrowLeft") B1.nav(m.dataset.k, -1); else if (e.key === "Escape") m.remove(); }); }
  el.dataset.k = kind;
}
function showKanji(c) {
  const B = _book, k = B.kanji[c], no = 300000 + Object.keys(B.kanji).indexOf(c), kana = (k.kun || k.on || "").split(/[、,\s]/)[0] || "";
  openModal(`<div class="big">${esc(c)}</div><div class="am">${esc(k.a)}</div>
    <div class="rd"><div><span>Onyomi</span>${esc(k.on || "-")}</div><div><span>Kunyomi</span>${esc(k.kun || "-")}</div></div>
    <img class="st" alt="Urutan goresan ${esc(c)}" src="${kanjiImg(c)}" onload="B1.stSize(this)">
    <details class="kd-kw"><summary>📖 <b>Kosakata dengan Kanji ini</b> <small>(${k.ex.length}) · klik untuk buka</small></summary><div class="ex">${k.ex.map(w => `<div><span class="w">${esc(w[0])}</span> <span class="r">${esc(w[1])}</span> <span class="m">${esc(w[2])}</span></div>`).join("")}</div></details>
    <div class="bt hf"><button class="btn gold" onclick="B1.hafEx('${qs(c)}','flashcard')">🃏 Flashcard kosakata Kanji ini</button><button class="btn ghost" onclick="B1.hafEx('${qs(c)}','multiple')">✅ Pilihan ganda</button></div>
    <div class="bt"><button class="btn" data-say="${qs(c)}" data-role="kanji" onclick="window.SV&&SV.btn(this)">🔊 Dengar</button>
      <button class="btn ghost" onclick="document.getElementById('b1-kd').remove();showStrokeOrder('${qs(c)}')">書き順を見る</button>
      <button class="btn" onclick="document.getElementById('b1-kd').remove();kcBuka('openVocab','${qs(c)}','${qs(kana)}','${qs(k.a)}',${no},'latihan')">書いてみよう ✍️</button></div>`, "k", _ki + 1, _kl.length);
}
const hasKanji = (t) => /[\u3400-\u9fff]/.test(t || "");
function showWord(w) {
  const vf = window.__vf, masu = !!(vf && vf.masu && vf.masu());
  let kata = w.kata, kana = w.kana, ex = "";
  if (w.c === "KK" && vf && vf.derive) { const d = vf.derive(w.kata, w.kana); if (d) ex = `<div class="rd"><div><span>辞書形</span>${esc(w.kata)} <small>${esc(w.kana)}</small></div><div><span>ます形</span>${esc(d.km)} <small>${esc(d.ms)}</small></div></div>`; if (masu && d) { kata = d.km; kana = d.ms; } }
  const clean = String(kata).replace(/（[^）]*）|\([^)]*\)/g, "");
  const no = 400000 + w.no;
  openModal(`<div class="kd-tag">${esc(CAT[w.c])} · Bab ${w.unit.b}.${w.unit.h} ${esc(w.unit.j)} · No. ${w.no}${w.tag ? " · " + esc(w.tag) : ""}</div>
    <div class="big wd">${esc(kata)}</div><div class="rdg">${esc(kana)}</div><div class="am">${esc(w.arti)}</div>${ex}
    <div class="bt"><button class="btn" data-say="${qs(clean)}" data-read="${qs(kana)}" data-role="kosakata" onclick="window.SV&&SV.btn(this)">🔊 Dengar</button>
      ${hasKanji(kata) ? `<button class="btn ghost" onclick="document.getElementById('b1-kd').remove();showStrokeOrder('${qs(clean)}')">書き順を見る</button>
      <button class="btn" onclick="document.getElementById('b1-kd').remove();kcBuka('openVocab','${qs(clean)}','${qs(kana)}','${qs(w.arti)}',${no},'latihan')">書いてみよう ✍️</button>` : ""}
      <button class="btn gold" onclick='window.rangkumCepat&&rangkumCepat({jp:${JSON.stringify(clean)},kana:${JSON.stringify(kana)},arti:${JSON.stringify(w.arti)}},"JFT Bab ${w.unit.b}")'>➕ Rangkuman</button></div>`+HAF(w.unit.u, "kosakata", w.no), "w", _wi + 1, _wl.length);
}
window.B1 = {
  /* Semua strip goresan memakai ukuran kotak yang SAMA (gambar asli ukurannya beda-beda: kanji sedikit goresan diperbesar). */
  stSize(img) {
    const W = img.naturalWidth, H = img.naturalHeight; if (!W || !H) return;
    const cell = W >= 650 ? W / 7 : H * 0.97;          // lebar satu kotak di gambar asli
    const box = img.parentElement ? img.parentElement.clientWidth : 0;
    const target = Math.max(40, Math.min(img.closest(".kd") ? 96 : 84, box ? Math.floor((box - 4) / 7) : 84));
    img.style.width = Math.round(W * target / cell) + "px"; img.style.maxWidth = "100%"; img.style.height = "auto";
  },
  tab(t) { _tab = t; if (window._curPath) route(window._curPath); },
  kd(c, uid) {
    const B = _book; if (!B || !B.kanji[c]) return;
    if (uid) { const u = B.units.find(x => x.u === +uid); _kl = u ? u.k.slice() : [c]; _ku = +uid; _kb = u ? u.b : 0; }
    if (!_kl.includes(c)) _kl = [c];
    _ki = _kl.indexOf(c); showKanji(c);
  },
  wd(no, uid) {
    const B = _book; if (!B) return;
    if (uid) { const u = B.units.find(x => x.u === +uid); if (!u) return; const m = gnoMap(B), sel = catSel();
      _wl = Object.keys(CAT).flatMap(c => wordsOf(B, u, m[u.u]).filter(w => w.c === c && (!sel.length || sel.includes(c))).map(w => Object.assign({ unit: u }, w))); }
    _wi = _wl.findIndex(w => w.no === no); if (_wi < 0) return; showWord(_wl[_wi]);
  },
  nav(kind, d) {
    if (kind === "w") { if (!_wl.length) return; _wi = (_wi + d + _wl.length) % _wl.length; showWord(_wl[_wi]); }
    else { if (!_kl.length) return; _ki = (_ki + d + _kl.length) % _kl.length; showKanji(_kl[_ki]); }
  },
  pick(uid) {
    const B = _book; if (!B) return; const u = B.units.find(x => x.u === +uid); if (!u) return;
    _sel[u.b] = u.u;
    document.querySelectorAll(".b1-pin").forEach(el => el.classList.toggle("sel", +el.dataset.u === u.u));
    const box = document.getElementById("b1-selbox"); if (box) { box.innerHTML = selHtml(B, u); box.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
  },
  cat(c) { let v = catSel(); if (!c) v = []; else v = v.includes(c) ? v.filter(x => x !== c) : [...v, c]; LS.set(CATKEY, v); if (window._curPath) route(window._curPath); },
  vf(m) { window.setVerbForm && window.setVerbForm(m); if (window._curPath) route(window._curPath); },
  async haf(scope, mode, kind, one) {
    const B = await loadBook(); if (!B || !window.sswHafalStart) return;
    const units = scope[0] === "b" ? B.units.filter(u => u.b === +scope.slice(1)) : B.units.filter(u => u.u === +scope.slice(1));
    kind = kind === "kanji" ? "kanji" : "kosakata";
    const all = kind === "kanji" ? kanjiItemsOf(B, units) : hafItemsOf(B, units);
    if (!all.length) { if (window.toast) window.toast(kind === "kanji" ? "Subbab ini tidak punya kanji" : "Tidak ada kata untuk jenis kata yang dipilih"); return; }
    const sat = one != null ? all.find(x => kind === "kanji" ? x.front === one : x.no === +one) : null;
    if (sat) {
      _pend = { scope, mode, kind, all, sat };
      const old = document.getElementById("b1-pick"); if (old) old.remove();
      const el = document.createElement("div"); el.id = "b1-pick"; el.className = "b1-kd"; el.onclick = (e) => { if (e.target === el) el.remove(); };
      const nm = kind === "kanji" ? "kanji" : "kata";
      el.innerHTML = `<div class="panel kd" style="max-width:380px"><button class="x" onclick="document.getElementById('b1-pick').remove()" aria-label="Tutup">✕</button>
        <h3 style="margin:4px 0 12px">Mau latihan yang mana?</h3>
        <div class="bt" style="flex-direction:column;align-items:stretch"><button class="btn" onclick="B1.hafGo(0)">Semua ${nm} subbab ini (${all.length})</button>
        <button class="btn ghost" onclick="B1.hafGo(1)">Hanya ${nm} ini: ${esc(sat.front)}</button></div></div>`;
      document.body.appendChild(el); return;
    }
    B1._run(scope, mode, all);
  },
  hafEx(c, mode) { const k = _book.kanji[c], ki = Object.keys(_book.kanji).indexOf(c); const items = k.ex.map((w, j) => { const no = 500000 + ki * 10 + j; return { tipe: "ssw", idx: no - 1, no, front: w[0], fraw: w[0], reading: w[1], back: w[2], vid: "b1-x" + no, badge: "JFT · 漢字 " + c }; }); const m = document.getElementById("b1-kd"); if (m) m.remove(); B1._run("u" + _ku, mode, items); },
  hafGo(one) { const el = document.getElementById("b1-pick"); if (el) el.remove(); const q = _pend; if (!q) return; B1._run(q.scope, q.mode, one ? [q.sat] : q.all); },
  async _run(scope, mode, items) {
    let md = mode; if (md === "mixed") md = ["flashcard", "multiple", "matching"][Math.floor(Math.random() * 3)];
    window.__sswSlug = () => "jft-baru";
    await window.sswHafalStart({ items, mode: md, back: scope[0] === "b" ? "jft-bab/" + scope.slice(1) : "jft-buku/" + scope.slice(1) });
  },
  selesaiLanjut(u, nx) { const d = done(); d[u] = 1; LS.set(KEY(), d); route("jft-buku/" + nx); window.scrollTo(0, 0); },
  selesai(u) { const d = done(); if (d[u]) delete d[u]; else d[u] = 1; LS.set(KEY(), d); route(window._curPath || "jft-belajar"); },
};

async function renderHafal(params) {
  const B = await loadBook(); if (!B) return gagal;
  const scope = params[0] || "u1", tab = params[1] === "kanji" ? "kanji" : "kosakata";
  const units = scope[0] === "b" ? B.units.filter(u => u.b === +scope.slice(1)) : B.units.filter(u => u.u === +scope.slice(1));
  if (!units.length) return gagal;
  const back = scope[0] === "b" ? "jft-bab/" + scope.slice(1) : "jft-buku/" + scope.slice(1);
  const title = scope[0] === "b" ? "Bab " + scope.slice(1) : `Bab ${units[0].b}.${units[0].h} ${esc(units[0].j)}`;
  return window.jftHafalMenu({ kos: hafItemsOf(B, units), knj: kanjiItemsOf(B, units), tipe: tab, title, back, route: "jft-hafal/" + scope + "/" + tab });
}
export const BUKU1_ROUTES = {
  "jft-belajar": () => { loadBook(); return renderPulau(); },
  "jft-bab": (p) => renderBab(p || []),
  "jft-buku": (p) => renderBuku(p || []),
  "jft-hafal": (p) => renderHafal(p || []),
};
