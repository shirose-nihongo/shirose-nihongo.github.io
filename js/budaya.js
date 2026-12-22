/* Budaya Jepang — route #budaya. Daftar + pencarian + halaman detail. Gambar: assets/budaya/<id>.webp (placeholder emoji bila belum ada). */
import { BUDAYA, KATEGORI } from "./budaya-data.js?v=20261222t";

const kat = Object.fromEntries(KATEGORI.map(([k, e, n]) => [k, { e, n }]));
const ITEM = BUDAYA.map(([id, e, k, jp, ro, judul, ringkas, tips]) => ({ id, e, k, jp, ro, judul, ringkas, tips }));
const S = { k: "semua", q: "", buka: null };

const gambar = (b, kelas) => `<div class="${kelas}"><img src="./assets/budaya/${b.id}.webp" alt="${b.judul}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'bd-ph',textContent:'${b.e}'}))"></div>`;

const daftar = () => {
  const q = S.q.trim().toLowerCase();
  const l = ITEM.filter(b => (S.k === "semua" || b.k === S.k) && (!q || (b.judul + b.jp + b.ro + b.ringkas).toLowerCase().includes(q)));
  return l.length ? l.map(b => `<button class="bd-kartu" onclick="BD.buka('${b.id}')">${gambar(b, "bd-gb")}<span class="bd-t"><b>${b.judul}</b><span class="jp">${b.jp}</span></span></button>`).join("") : `<div class="bd-kosong">Tidak ada yang cocok. Coba kata lain.</div>`;
};
const detail = (b) => {
  const i = ITEM.indexOf(b), p = ITEM[(i + ITEM.length - 1) % ITEM.length], n = ITEM[(i + 1) % ITEM.length];
  return `<button class="btn" onclick="BD.tutup()">← Semua budaya</button>
    ${gambar(b, "bd-gd")}
    <div class="bd-kat">${kat[b.k].e} ${kat[b.k].n}</div>
    <h1 class="bd-h">${b.judul}</h1><div class="bd-jp"><span class="jp">${b.jp}</span> · ${b.ro}</div>
    <p class="bd-p">${b.ringkas}</p><div class="bd-tips"><b>💡 Yang perlu kamu tahu</b><br>${b.tips}</div>
    <div class="bd-nav"><button class="btn ghost" onclick="BD.buka('${p.id}')">‹ ${p.judul.split(":")[0]}</button><button class="btn ghost" onclick="BD.buka('${n.id}')">${n.judul.split(":")[0]} ›</button></div>`;
};
const isi = () => S.buka ? detail(ITEM.find(b => b.id === S.buka)) : `
  <div class="bd-head"><div class="jp bd-jpbig">日本の文化</div><h1>Budaya Jepang</h1><p>${ITEM.length} topik tentang tradisi, etiket, makanan, dan kehidupan di Jepang.</p>
  <button class="btn" onclick="route('lainnya')">← Seputar Jepang</button></div>
  <input class="bd-cari" id="bd-cari" type="search" placeholder="Cari budaya…" value="${S.q.replace(/"/g, "&quot;")}" oninput="BD.cari(this.value)">
  <div class="bd-chips">${[["semua", "✨", "Semua"], ...KATEGORI].map(([k, e, n]) => `<button class="${S.k === k ? "on" : ""}" onclick="BD.kat('${k}')">${e} ${n}</button>`).join("")}</div>
  <div class="bd-grid" id="bd-grid">${daftar()}</div>`;

const STYLE = `<style>
.bd{max-width:760px;width:100%;min-width:0;overflow-x:hidden;box-sizing:border-box;margin:0 auto;padding:14px 14px 70px;color:var(--white)}
.bd-head{text-align:center;margin-bottom:12px}.bd-jpbig{font-size:1.8rem;color:var(--pink-light)}.bd-head h1{margin:4px 0}.bd-head p{color:var(--gray);margin:6px 0 12px}
.bd-cari{width:100%;padding:12px 14px;border-radius:14px;border:1px solid var(--border);background:var(--navy);color:var(--white);font:inherit;margin:6px 0 10px}
.bd-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;scrollbar-width:none}.bd-chips::-webkit-scrollbar{display:none}
.bd-chips button{flex:none;padding:8px 12px;border-radius:999px;border:1px solid var(--border);background:var(--navy);color:var(--gray);font:inherit;font-size:.85rem;font-weight:700;cursor:pointer}
.bd-chips button.on{background:var(--pink);border-color:var(--pink);color:#fff}
.bd-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:640px){.bd-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.bd-kartu{display:flex;flex-direction:column;text-align:left;padding:0;border-radius:16px;overflow:hidden;border:1px solid var(--border);background:var(--navy);color:var(--white);font:inherit;cursor:pointer}
.bd-kartu:hover{border-color:var(--pink)}
.bd-gb,.bd-gd{position:relative;background:linear-gradient(135deg,#1e2a5a,#3a2a55);aspect-ratio:16/9;overflow:hidden}
.bd-gd{border-radius:16px;margin:12px 0}.bd-gb img,.bd-gd img{width:100%;height:100%;object-fit:cover;display:block}
.bd-ph{position:absolute;inset:0;display:grid;place-items:center;font-size:2.6rem}.bd-gd .bd-ph{font-size:4.5rem}
.bd-t{display:flex;flex-direction:column;gap:2px;padding:8px 10px 10px}.bd-t b{font-size:.9rem;line-height:1.25}.bd-t .jp{font-size:.8rem;color:var(--pink-light)}
.bd-kat{color:var(--pink-light);font-size:.85rem;font-weight:700}.bd-h{margin:4px 0}.bd-jp{color:var(--gray);margin-bottom:10px}
.bd-p{line-height:1.7;font-size:1.02rem}.bd-tips{margin:14px 0;padding:12px 14px;border-radius:14px;background:rgba(236,72,153,.12);border-left:4px solid var(--pink);line-height:1.6}
.bd-nav{display:flex;justify-content:space-between;gap:10px;margin-top:16px}.bd-kosong{grid-column:1/-1;text-align:center;color:var(--gray);padding:30px 0}
</style>`;

const root = () => document.getElementById("bd-root");
const gambarUlang = () => { const r = root(); if (r) { r.innerHTML = isi(); if (!S.buka) { window.scrollTo({ top: 0 }); } } };
window.BD = {
  buka(id) { S.buka = id; gambarUlang(); window.scrollTo({ top: 0 }); },
  tutup() { S.buka = null; gambarUlang(); },
  kat(k) { S.k = k; gambarUlang(); },
  cari(q) { S.q = q; const g = document.getElementById("bd-grid"); if (g) g.innerHTML = daftar(); },
};

const halaman = () => { S.buka = null; return `${STYLE}<div class="bd" id="bd-root">${isi()}</div>`; };
export const BUDAYA_ROUTES = { budaya: halaman };
