/* =====================================================================
 * PETA WISATA + RENCANA PERJALANAN — peta skematis buatan sendiri, ketuk kota untuk info,
 * lalu susun rencana (hari per kota, biaya perkiraan). Rencana tersimpan di localStorage `shirose-rencana:{uid}`.
 * Data : ./data/peta.json  ·  Route: #peta
 * ===================================================================== */
const S = () => (typeof window !== "undefined" && (window.__SHIROSE_STATE || window.state)) || {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KEY = () => "shirose-rencana:" + (S().user?.uid || "guest");
const ruby = (t) => esc(t).replace(/([\u4e00-\u9fff々]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
let DATA = null, pilih = null, rencana = [];   // rencana: [{id, hari, biaya}]

/** Total hari & biaya dari rencana (biaya = hari × biaya per hari). Murni, dites. */
export function hitungRencana(r) {
  const hari = r.reduce((a, x) => a + (x.hari || 0), 0);
  const biaya = r.reduce((a, x) => a + (x.hari || 0) * (x.biaya || 0), 0);
  return { hari, biaya };
}
const rp = (n) => "¥" + Math.round(n).toLocaleString("en-US");
const simpan = () => { try { localStorage.setItem(KEY(), JSON.stringify(rencana)); } catch (e) { /* storage penuh: abaikan */ } };
const muatRencana = () => { try { const r = JSON.parse(localStorage.getItem(KEY()) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } };
async function muat() {
  if (DATA) return DATA;
  const r = await fetch("./data/peta.json"); if (!r.ok) throw new Error("Data peta belum tersedia");
  DATA = await r.json(); rencana = muatRencana().filter(x => DATA.kota.some(k => k.id === x.id)); return DATA;
}
const kota = (id) => DATA.kota.find(k => k.id === id);
const root = () => document.getElementById("pt-root");
function ucap(t) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/\[[^\]]*\]/g, "")); u.lang = "ja-JP"; u.rate = 0.85; speechSynthesis.speak(u);
}

const PULAU = [   // siluet skematis, bukan peta akurat
  "M225 40 L270 25 L305 45 L290 85 L250 100 L230 85 Z",
  "M262 130 L285 150 L275 200 L250 240 L225 270 L190 300 L130 320 L70 318 L60 300 L110 285 L150 262 L165 215 L190 185 L225 150 Z",
  "M45 335 L85 330 L95 360 L80 400 L50 405 L35 375 Z",
];
function htmlPeta() {
  return `<svg class="pt-svg" viewBox="0 0 360 470" role="img" aria-label="Peta skematis Jepang">
    ${PULAU.map(d => `<path d="${d}" class="pt-pulau"/>`).join("")}
    <ellipse cx="62" cy="438" rx="22" ry="9" class="pt-pulau"/><path d="M30 415 H100" class="pt-gar"/>
    ${DATA.kota.map(k => `<g class="pt-kota ${pilih === k.id ? "on" : ""} ${rencana.some(r => r.id === k.id) ? "plan" : ""}" tabindex="0" role="button" aria-label="${esc(k.nama)}" onclick="PT.pilih('${k.id}')" onkeydown="if(event.key==='Enter')PT.pilih('${k.id}')">
      <circle cx="${k.x}" cy="${k.y}" r="13" class="pt-hit"/><circle cx="${k.x}" cy="${k.y}" r="6"/>
      <text x="${k.x + 10}" y="${k.y + 4}">${esc(k.nama)}</text></g>`).join("")}</svg>`;
}
function htmlInfo() {
  const k = kota(pilih);
  if (!k) return `<div class="pt-info pt-kosong">Ketuk sebuah kota di peta untuk melihat tempat wisata dan kata berguna.</div>`;
  const ada = rencana.some(r => r.id === k.id);
  return `<div class="pt-info"><h3><span class="jp">${esc(k.jp)}</span> ${esc(k.nama)} <small>${esc(k.wilayah)}</small></h3>
    <p class="pt-musim">🗓 ${esc(k.musim)}</p>
    <ul>${k.spot.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
    <div class="pt-kata">${k.kata.map(w => `<button onclick="PT.ucap('${w[0].replace(/'/g, "")}')"><b class="jp">${ruby(w[0])}</b> ${esc(w[1])}</button>`).join("")}</div>
    <button class="btn ${ada ? "ghost" : ""}" onclick="PT.${ada ? "hapus" : "tambah"}('${k.id}')">${ada ? "✓ Ada di rencana (ketuk = hapus)" : "＋ Masukkan ke rencana"}</button></div>`;
}
const htmlTotal = (T) => `<b>${T.hari} hari</b> · perkiraan <b>${rp(T.biaya)}</b> <small>(di luar tiket pesawat dan antar kota)</small>`;
const totalBaru = () => { const el = document.querySelector(".pt-total"); if (el) el.innerHTML = htmlTotal(hitungRencana(rencana)); };
function htmlRencana() {
  const T = hitungRencana(rencana);
  if (!rencana.length) return `<div class="pt-plan pt-kosong">Rencana masih kosong. Pilih kota lalu "Masukkan ke rencana".</div>`;
  return `<div class="pt-plan"><h3>🧳 Rencana perjalananmu</h3>
    ${rencana.map((r, i) => { const k = kota(r.id); return `<div class="pt-row"><b>${i + 1}. ${esc(k.nama)}</b>
      <span class="pt-ctl"><button onclick="PT.geser(${i},-1)" aria-label="naik">↑</button><button onclick="PT.geser(${i},1)" aria-label="turun">↓</button></span>
      <label>hari <input type="number" min="1" max="30" value="${r.hari}" onchange="PT.hari(${i},this.value)"></label>
      <label>¥/hari <input type="number" min="0" step="500" value="${r.biaya}" onchange="PT.biaya(${i},this.value)"></label>
      <button onclick="PT.hapus('${r.id}')" aria-label="hapus">✕</button></div>`; }).join("")}
    <div class="pt-total">${htmlTotal(T)}</div>
    <p class="cr-sub">Biaya hanyalah perkiraan kasar, harga sebenarnya berbeda tiap musim.</p></div>`;
}
const gambar = () => { if (root()) root().innerHTML = `<div class="panel pt"><h2>🗾 Peta Wisata</h2><p class="cr-sub">Peta skematis (bukan peta akurat). Ketuk kota, lalu susun rencana perjalananmu.</p>${htmlPeta()}${htmlInfo()}${htmlRencana()}</div>`; };

if (typeof window !== "undefined") window.PT = {
  pilih(id) { pilih = id; gambar(); },
  ucap,
  tambah(id) { if (!rencana.some(r => r.id === id)) { rencana.push({ id, hari: 2, biaya: kota(id).biaya }); simpan(); } gambar(); },
  hapus(id) { rencana = rencana.filter(r => r.id !== id); simpan(); gambar(); },
  geser(i, d) { const j = i + d; if (j < 0 || j >= rencana.length) return; [rencana[i], rencana[j]] = [rencana[j], rencana[i]]; simpan(); gambar(); },
  // hanya perbarui total (tanpa render ulang), supaya input yang sedang fokus tidak dicabut dari DOM
  hari(i, v) { rencana[i].hari = Math.min(30, Math.max(1, Math.round(+v) || 1)); simpan(); totalBaru(); },
  biaya(i, v) { rencana[i].biaya = Math.max(0, Math.round(+v) || 0); simpan(); totalBaru(); },
};

export const PETA_ROUTES = {
  peta: () => {
    pilih = null;
    setTimeout(() => muat().then(gambar).catch(e => { if (root()) root().innerHTML = `<div class="panel">${esc(e.message)}</div>`; }), 0);
    return `<div id="pt-root"><div class="loading">Memuat…</div></div>`;
  }
};
