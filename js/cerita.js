/* =====================================================================
 * CERITA — cerita pendek bergambar (foto dari bank Kaiwa) + furigana, terjemah, suara, kuis
 * Data : ./data/cerita.json (orisinal). Progres: localStorage `shirose-cerita:{uid}`
 * Route: #cerita
 * ===================================================================== */
const S = () => window.__SHIROSE_STATE || window.state || {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KEY = () => "shirose-cerita:" + (S().user?.uid || "guest");
const getP = () => { try { return JSON.parse(localStorage.getItem(KEY()) || "{}"); } catch (e) { return {}; } };
const setP = (p) => { try { localStorage.setItem(KEY(), JSON.stringify(p)); } catch (e) { /* storage penuh: abaikan */ } };
const foto = (id) => `./data/jft/gambar/jft-${id}.webp`;
export const polos = (t) => String(t).replace(/\[[^\]]*\]/g, "");   // buang furigana → teks untuk suara
export const ruby = (t) => esc(t).replace(/([\u4e00-\u9fff々]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
let DATA = null, aktif = null, furi = true, arti = true, jawab = null;

async function muat() {
  if (DATA) return DATA;
  const r = await fetch("./data/cerita.json");
  if (!r.ok) throw new Error("Data cerita belum tersedia");
  return (DATA = await r.json());
}
function ucap(t, selesai) {
  if (!("speechSynthesis" in window)) return selesai && selesai();
  const u = new SpeechSynthesisUtterance(polos(t)); u.lang = "ja-JP"; u.rate = 0.85;
  const v = speechSynthesis.getVoices().find(x => /^ja/i.test(x.lang)); if (v) u.voice = v;
  if (selesai) u.onend = selesai;
  speechSynthesis.speak(u);
}
const root = () => document.getElementById("cr-root");

function htmlDaftar() {
  const p = getP();
  return `<div class="panel cr"><h2>📖 Cerita</h2>
    <p class="cr-sub">Baca cerita pendek bergambar, ketuk kalimat untuk mendengar, lalu jawab kuis.</p>
    <div class="cr-grid">${DATA.cerita.map(c => `
      <button class="cr-kartu" onclick="CR.buka('${c.id}')">
        <img src="${foto(c.foto)}" alt="" loading="lazy" onerror="this.style.display='none'">
        <span class="cr-lv">${esc(c.level)}</span>${p[c.id] ? `<span class="cr-ok">✓</span>` : ""}
        <b>${esc(c.judul)}</b></button>`).join("")}</div>
    <p class="cr-sub">Teks disusun sebagai bahan latihan; sebaiknya dikoreksi guru penutur asli.</p></div>`;
}
function htmlBaca() {
  const c = aktif, sudah = getP()[c.id];
  return `<div class="panel cr">
    <button class="btn ghost" onclick="CR.daftar()">← Semua cerita</button>
    <h2>${esc(c.judul)} <span class="cr-lv">${esc(c.level)}</span></h2>
    <img class="cr-foto" src="${foto(c.foto)}" alt="" onerror="this.style.display='none'">
    <div class="cr-bar">
      <button class="btn ghost" onclick="CR.furi()">${furi ? "Sembunyikan" : "Tampilkan"} furigana</button>
      <button class="btn ghost" onclick="CR.arti()">${arti ? "Sembunyikan" : "Tampilkan"} arti</button>
      <button class="btn" onclick="CR.semua()">🔊 Dengarkan semua</button></div>
    <div class="cr-teks ${furi ? "" : "tanpa-furi"}">${c.kalimat.map((k, i) => `
      <div class="cr-k" onclick="CR.ucap(${i})"><div class="jp">${ruby(k[0])}</div>${arti ? `<div class="cr-id">${esc(k[1])}</div>` : ""}</div>`).join("")}</div>
    <h3>Kosakata</h3>
    <div class="cr-voc">${c.vocab.map(v => `<span><b class="jp">${ruby(v[0])}</b> — ${esc(v[1])}</span>`).join("")}</div>
    <h3>Kuis</h3><div class="cr-kuis"><p>${esc(c.kuis.tanya)}</p>
      ${c.kuis.opsi.map((o, i) => `<button class="btn ghost ${jawab === i ? (i === c.kuis.benar ? "cr-benar" : "cr-salah") : ""}" onclick="CR.pilih(${i})">${esc(o)}</button>`).join("")}
      ${jawab === c.kuis.benar ? `<p class="cr-benar">✅ Benar!${sudah ? "" : " Hadiah diterima."}</p>` : jawab != null ? `<p class="cr-salah">❌ Coba lagi.</p>` : ""}</div></div>`;
}
const gambar = () => { if (root()) root().innerHTML = aktif ? htmlBaca() : htmlDaftar(); };

window.CR = {
  buka(id) { aktif = DATA.cerita.find(c => c.id === id); jawab = null; speechSynthesis?.cancel(); gambar(); window.scrollTo(0, 0); },
  daftar() { aktif = null; speechSynthesis?.cancel(); gambar(); },
  furi() { furi = !furi; gambar(); },
  arti() { arti = !arti; gambar(); },
  ucap(i) { speechSynthesis?.cancel(); ucap(aktif.kalimat[i][0]); },
  semua() {
    speechSynthesis?.cancel();
    const urut = (i) => { if (aktif && i < aktif.kalimat.length) ucap(aktif.kalimat[i][0], () => urut(i + 1)); };
    urut(0);
  },
  pilih(i) {
    jawab = i;
    if (i === aktif.kuis.benar) {
      const p = getP();
      if (!p[aktif.id]) { p[aktif.id] = 1; setP(p); window.awardXP?.(15, 5); }   // hadiah sekali per cerita (batas di sisi klien)
    }
    gambar();
  }
};

export const CERITA_ROUTES = {
  cerita: () => {
    setTimeout(() => muat().then(gambar).catch(e => { if (root()) root().innerHTML = `<div class="panel">${esc(e.message)}</div>`; }), 0);
    aktif = null;
    return `<div id="cr-root"><div class="loading">Memuat…</div></div>`;
  }
};
