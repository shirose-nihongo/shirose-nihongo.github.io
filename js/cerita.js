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
export const polos = (t) => String(t).replace(/\[[^\]]*\]/g, "").replace("¶", "");   // buang furigana → teks untuk suara
export const ruby = (t) => esc(t).replace(/([\u4e00-\u9fff々]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
let DATA = null, aktif = null, furi = true, arti = true, jawab = null;

let filterLv = "semua";
async function muat() {
  if (DATA) return DATA;
  const [a, b] = await Promise.all(["cerita", "berita"].map(n => fetch(`./data/${n}.json`).then(r => { if (!r.ok) throw new Error("Data cerita belum tersedia"); return r.json(); })));
  return (DATA = { cerita: [...a.cerita, ...b.cerita.map(x => ({ ...x, jenis: "berita" }))] });
}
// Teks berfurigana → HTML; kata yang ada di daftar kosakata cerita menjadi bisa diketuk (popup arti)
export function tulis(t, vocab) {
  const ks = (vocab || []).map(v => v[0]).sort((x, y) => y.length - x.length);
  if (!ks.length) return ruby(t);
  const re = new RegExp("(" + ks.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")");
  return t.split(re).map(p => ks.includes(p) ? `<span class="cr-w" onclick="event.stopPropagation();CR.kata(${(vocab.findIndex(v => v[0] === p))})">${ruby(p)}</span>` : ruby(p)).join("");
}
function ucap(t, selesai) {
  if (!("speechSynthesis" in window)) return selesai && selesai();
  const u = new SpeechSynthesisUtterance(polos(t)); u.lang = "ja-JP"; u.rate = 0.85;
  const v = speechSynthesis.getVoices().find(x => /^ja/i.test(x.lang)); if (v) u.voice = v;
  if (selesai) u.onend = selesai;
  speechSynthesis.speak(u);
}
const root = () => document.getElementById("cr-root");

const LV = ["semua", "N5", "N4", "N3", "N2", "N1"];
function htmlDaftar() {
  const p = getP(), L = DATA.cerita.filter(c => filterLv === "semua" || c.level === filterLv);
  return `<div class="panel cr"><h2>📖 Cerita &amp; Berita</h2>
    <p class="cr-sub">Cerita pendek dan berita latihan N5–N1. Ketuk kata bergaris bawah untuk melihat artinya, ketuk kalimat untuk mendengar.</p>
    <div class="cr-chips">${LV.map(l => `<button class="${filterLv === l ? "on" : ""}" onclick="CR.lv('${l}')">${l === "semua" ? "Semua" : l}</button>`).join("")}</div>
    <div class="cr-grid">${L.map(c => `
      <button class="cr-kartu" onclick="CR.buka('${c.id}')">
        <img src="${foto(c.foto)}" alt="" loading="lazy" onerror="this.style.display='none'">
        <span class="cr-lv">${esc(c.level)}</span>${p[c.id] ? `<span class="cr-ok">✓</span>` : ""}
        <b>${c.jenis === "berita" ? "📰 " : ""}${esc(c.judul)}</b></button>`).join("")}</div>
    <p class="cr-sub">Teks disusun sebagai bahan latihan (bukan berita sungguhan); sebaiknya dikoreksi guru penutur asli.</p></div>`;
}
const paragraf = (c) => { const P = []; c.kalimat.forEach((k, i) => { if (!P.length || k[0].startsWith("¶")) P.push([]); P[P.length - 1].push(i); }); return P; };
function htmlTeks(c) {
  if (c.jenis === "berita") {
    return `<article class="cr-berita ${furi ? "" : "tanpa-furi"}">${paragraf(c).map(idx => `
      <p class="jp">${idx.map(i => `<span class="cr-s" onclick="CR.ucap(${i})">${tulis(c.kalimat[i][0].replace("¶", ""), c.vocab)}</span>`).join("")}</p>
      ${arti ? `<p class="cr-id">${idx.map(i => esc(c.kalimat[i][1])).join(" ")}</p>` : ""}`).join("")}</article>`;
  }
  return `<div class="cr-teks ${furi ? "" : "tanpa-furi"}">${c.kalimat.map((k, i) => `
      <div class="cr-k" onclick="CR.ucap(${i})"><div class="jp">${tulis(k[0], c.vocab)}</div>${arti ? `<div class="cr-id">${esc(k[1])}</div>` : ""}</div>`).join("")}</div>`;
}
function htmlBaca() {
  const c = aktif, sudah = getP()[c.id], b = c.jenis === "berita";
  return `<div class="panel cr">
    <button class="btn ghost" onclick="CR.daftar()">← Semua cerita</button>
    ${b ? `<div class="cr-kop"><span>📰 SHIROSE NEWS · edisi latihan</span><span>${esc(c.kategori || "")}</span></div>` : ""}
    <h2 class="${b ? "cr-judul jp" : ""}">${b ? ruby(c.judul) : esc(c.judul)} <span class="cr-lv">${esc(c.level)}</span></h2>
    <img class="cr-foto" src="${foto(c.foto)}" alt="" onerror="this.style.display='none'">
    <div class="cr-bar">
      <button class="btn ghost" onclick="CR.furi()">${furi ? "Sembunyikan" : "Tampilkan"} furigana</button>
      <button class="btn ghost" onclick="CR.arti()">${arti ? "Sembunyikan" : "Tampilkan"} arti</button>
      <button class="btn" onclick="CR.semua()">🔊 Dengarkan semua</button></div>
    ${htmlTeks(c)}
    <h3>Kosakata</h3>
    <div class="cr-voc">${c.vocab.map((v, i) => `<button class="cr-vb" onclick="CR.kata(${i})"><b class="jp">${ruby(v[0])}</b> — ${esc(v[1])}</button>`).join("")}</div>
    <h3>Kuis</h3><div class="cr-kuis"><p>${esc(c.kuis.tanya)}</p>
      ${c.kuis.opsi.map((o, i) => `<button class="btn ghost ${jawab === i ? (i === c.kuis.benar ? "cr-benar" : "cr-salah") : ""}" onclick="CR.pilih(${i})">${esc(o)}</button>`).join("")}
      ${jawab === c.kuis.benar ? `<p class="cr-benar">✅ Benar!${sudah ? "" : " Hadiah diterima."}</p>` : jawab != null ? `<p class="cr-salah">❌ Coba lagi.</p>` : ""}</div>
    <div id="cr-pop" class="cr-pop" hidden></div></div>`;
}
const gambar = () => { if (root()) root().innerHTML = aktif ? htmlBaca() : htmlDaftar(); };

window.CR = {
  buka(id) { aktif = DATA.cerita.find(c => c.id === id); jawab = null; speechSynthesis?.cancel(); gambar(); window.scrollTo(0, 0); },
  daftar() { aktif = null; speechSynthesis?.cancel(); gambar(); },
  lv(l) { filterLv = l; gambar(); },
  kata(i) {
    const v = aktif.vocab[i], pop = document.getElementById("cr-pop"); if (!v || !pop) return;
    pop.innerHTML = `<b class="jp">${ruby(v[0])}</b><span>${esc(v[1])}</span><button class="btn" onclick="CR.suara(${i})">🔊</button><button class="btn ghost" onclick="document.getElementById('cr-pop').hidden=true">✕</button>`;
    pop.hidden = false; ucap(v[0]);
  },
  suara(i) { speechSynthesis?.cancel(); ucap(aktif.vocab[i][0]); },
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
