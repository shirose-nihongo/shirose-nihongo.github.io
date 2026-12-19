/* =====================================================================
 * PETA WISATA — peta Jepang nyata (bentuk 47 prefektur dari Natural Earth, domain publik, proyeksi
 * Web Mercator seperti Google Maps). Ketuk daerah → zoom → pin tempat wisata → kartu info + tombol
 * "Buka di Google Maps". Rencana perjalanan tersimpan di localStorage `shirose-rencana2:{uid}`.
 * Data : ./data/jepang-geo.json (tools/build-peta-geo.py) · ./data/wisata.json · Route: #peta
 * Foto opsional: ./assets/wisata/<id>.webp (kalau ada tampil di kartu, kalau tidak disembunyikan)
 * ===================================================================== */
const S = () => (typeof window !== "undefined" && (window.__SHIROSE_STATE || window.state)) || {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KEY = () => "shirose-rencana2:" + (S().user?.uid || "guest");
const BIAYA_DEF = 12000;   // perkiraan kasar per orang per hari (penginapan hemat + makan + transport lokal)
let GEO = null, WIS = null, wil = null, pilih = null, rencana = [];   // rencana: [{id, hari, biaya}]
let cur = null, rafId = 0;

/** Total hari & biaya dari rencana. Murni, dites. */
export function hitungRencana(r) {
  return { hari: r.reduce((a, x) => a + (x.hari || 0), 0), biaya: r.reduce((a, x) => a + (x.hari || 0) * (x.biaya || 0), 0) };
}
/** lon/lat → koordinat SVG (Web Mercator, sama dengan tools/build-peta-geo.py). */
export function keSvg(lat, lon, P) {
  const x = (lon * Math.PI / 180 - P.x0) * P.sc;
  const y = (P.y1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI / 180) / 2))) * P.sc;
  return [x, y];
}
const rp = (n) => "¥" + Math.round(n).toLocaleString("en-US");
const simpan = () => { try { localStorage.setItem(KEY(), JSON.stringify(rencana)); } catch (e) { /* storage penuh: abaikan */ } };
const bacaRencana = () => { try { const r = JSON.parse(localStorage.getItem(KEY()) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } };
const semuaSpot = () => WIS.wilayah.flatMap(w => w.spot.map(s => ({ ...s, w: w.id })));
const spot = (id) => semuaSpot().find(s => s.id === id);
const root = () => document.getElementById("pt-root");
const gmaps = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);

async function muat() {
  if (GEO) return;
  const [g, w] = await Promise.all(["jepang-geo", "wisata"].map(n => fetch(`./data/${n}.json`).then(r => { if (!r.ok) throw new Error("Data peta belum tersedia"); return r.json(); })));
  GEO = g; WIS = w;
  GEO.bb = {};
  for (const p of GEO.pref) {
    const n = (p.d.match(/-?\d+\.?\d*/g) || []).map(Number); let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < n.length; i += 2) { a = Math.min(a, n[i]); c = Math.max(c, n[i]); b = Math.min(b, n[i + 1]); d = Math.max(d, n[i + 1]); }
    p.bb = [a, b, c, d];
  }
  // kotak daerah dari posisi spot wisata (bukan prefektur: pulau terluar Kyushu/Okinawa membuat kotak terlalu lebar)
  for (const w2 of WIS.wilayah) {
    const pts = w2.spot.map(s => keSvg(s.ll[0], s.ll[1], GEO.proj));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    GEO.bb[w2.id] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }
  rencana = bacaRencana().filter(x => spot(x.id));
}
const vbSemua = () => [40, 0, 1480, 1700];
function vbWilayah(id) {
  const [a, b, c, d] = GEO.bb[id]; const pad = Math.max(c - a, d - b) * 0.28 + 20;
  let w = c - a + 2 * pad, h = d - b + 2 * pad; const asp = 0.9;   // lebar:tinggi, sama dengan aspect-ratio CSS
  if (w / h < asp) w = h * asp; else h = w / asp;
  return [(a + c) / 2 - w / 2, (b + d) / 2 - h / 2, w, h];
}
function animVB(to) {
  const svg = document.getElementById("pt-svg"); if (!svg) return;
  const from = cur || to; cancelAnimationFrame(rafId); const t0 = performance.now();
  const f = (t) => { const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3); cur = from.map((v, i) => v + (to[i] - v) * e); svg.setAttribute("viewBox", cur.join(" ")); if (k < 1) rafId = requestAnimationFrame(f); };
  rafId = requestAnimationFrame(f);
}
const WARNA = { kuil: "#d9534f", alam: "#34a853", kota: "#4285f4", kastel: "#8d5a2b", onsen: "#f39c12", kuliner: "#d6458c", festival: "#8e44ad", budaya: "#16a2b3", hiburan: "#e0a800" };
const NAMA_KAT = { kuil: "Kuil/Jinja", alam: "Alam", kota: "Kota", kastel: "Kastel", onsen: "Onsen", kuliner: "Kuliner", festival: "Festival", budaya: "Budaya", hiburan: "Hiburan" };

function isiPeta() {
  const vb = wil ? vbWilayah(wil) : vbSemua(), s = vb[2] / 40;   // s = satuan relatif zoom
  const prefs = GEO.pref.map(p => `<path d="${p.d}" class="pt-pref ${wil && p.w !== wil ? "redup" : ""} ${wil === p.w ? "aktif" : ""}" onclick="PT.wilayah('${p.w}')"><title>${esc(p.nama)}</title></path>`).join("");
  let atas = "";
  if (!wil) {
    atas = WIS.wilayah.map(w => { const [a, b, c, d] = GEO.bb[w.id]; const x = (a + c) / 2, y = (b + d) / 2, n = w.spot.length;
      return `<g class="pt-wl" onclick="PT.wilayah('${w.id}')"><text x="${x}" y="${y}" font-size="${vb[2] / 52}">${esc(w.nama)}</text><circle cx="${x}" cy="${y + vb[2] / 40}" r="${vb[2] / 90}"/><text class="n" x="${x}" y="${y + vb[2] / 40 + vb[2] / 300}" font-size="${vb[2] / 90}">${n}</text></g>`; }).join("");
  } else {
    atas = GEO.pref.filter(p => p.w === wil).map(p => `<text class="pt-pn" x="${(p.bb[0] + p.bb[2]) / 2}" y="${(p.bb[1] + p.bb[3]) / 2}" font-size="${vb[2] / 70}">${esc(p.nama)}</text>`).join("");
    const w = WIS.wilayah.find(x => x.id === wil);
    atas += w.spot.map(sp => { const [x, y] = keSvg(sp.ll[0], sp.ll[1], GEO.proj), on = pilih === sp.id, ada = rencana.some(r => r.id === sp.id);
      return `<g class="pt-pin ${on ? "on" : ""}" transform="translate(${x} ${y}) scale(${s * 0.1 * (on ? 1.4 : 1)})" onclick="PT.spot('${sp.id}')" tabindex="0" role="button" aria-label="${esc(sp.nama)}"><path d="M0 0C-8-10-11-17-11-21a11 11 0 1 1 22 0c0 4-3 11-11 21z" fill="${ada ? "#2e7d32" : WARNA[sp.kat] || "#d9534f"}" stroke="#fff" stroke-width="2"/><circle cy="-21" r="4.5" fill="#fff"/><title>${esc(sp.nama)}</title></g>`; }).join("");
    atas += w.spot.filter(sp => sp.id === pilih).map(sp => { const [x, y] = keSvg(sp.ll[0], sp.ll[1], GEO.proj); return `<text class="pt-sn" x="${x + s * 2.6}" y="${y - s * 2.2}" font-size="${vb[2] / 85}">${esc(sp.nama.split(",")[0].split(" & ")[0])}</text>`; }).join("");
  }
  document.getElementById("pt-g").innerHTML = `<g id="pt-prefs">${prefs}</g>${atas}`;
  if (!cur) cur = vb; animVB(vb);
}
function htmlChips() {
  return `<div class="pt-chips"><button class="${wil ? "" : "on"}" onclick="PT.wilayah(null)">🗾 Jepang</button>${WIS.wilayah.map(w => `<button class="${wil === w.id ? "on" : ""}" onclick="PT.wilayah('${w.id}')">${esc(w.nama)}</button>`).join("")}</div>`;
}
function htmlInfo() {
  const w = wil && WIS.wilayah.find(x => x.id === wil), sp = pilih && spot(pilih);
  if (sp) {
    const ada = rencana.some(r => r.id === sp.id);
    return `<div class="pt-info"><img class="pt-foto" src="./assets/wisata/${esc(sp.id)}.webp" alt="" loading="lazy" onerror="this.remove()">
      <h3><span class="jp">${esc(sp.jp)}</span><br>${esc(sp.nama)}</h3>
      <span class="pt-kat" style="background:${WARNA[sp.kat] || "#999"}">${esc(NAMA_KAT[sp.kat] || sp.kat)}</span>
      <p>${esc(sp.ket)}</p><p class="pt-tips">💡 ${esc(sp.tips)}</p>
      <div class="pt-aksi"><a class="btn" href="${gmaps(sp.cari)}" target="_blank" rel="noopener">📍 Buka di Google Maps</a>
      <button class="btn ${ada ? "ghost" : ""}" onclick="PT.${ada ? "hapus" : "tambah"}('${sp.id}')">${ada ? "✓ Ada di rencana (hapus)" : "＋ Masukkan ke rencana"}</button></div>
      <p class="cr-sub">Ulasan, foto, dan jam buka dibaca di Google Maps.</p></div>`;
  }
  if (w) return `<div class="pt-info"><img class="pt-foto" src="./assets/peta/${esc(w.id)}.webp" alt="" loading="lazy" onerror="this.remove()"><h3><span class="jp">${esc(w.jp)}</span> ${esc(w.nama)}</h3><p>${esc(w.ringkas)}</p>
    <div class="pt-daftar">${w.spot.map(s => `<button onclick="PT.spot('${s.id}')"><i style="background:${WARNA[s.kat] || "#999"}"></i><b>${esc(s.nama)}</b><small>${esc(s.jp)}</small></button>`).join("")}</div></div>`;
  return `<div class="pt-info pt-kosong"><img class="pt-foto" src="./assets/peta/jepang.webp" alt="" loading="lazy" onerror="this.remove()">Ketuk sebuah daerah di peta (atau tombol di atas) untuk zoom dan melihat tempat wisatanya.</div>`;
}
const htmlTotal = (T) => `<b>${T.hari} hari</b> · perkiraan <b>${rp(T.biaya)}</b> <small>(di luar tiket pesawat dan antar kota)</small>`;
const totalBaru = () => { const el = document.querySelector(".pt-total"); if (el) el.innerHTML = htmlTotal(hitungRencana(rencana)); };
function htmlRencana() {
  if (!rencana.length) return `<div class="pt-plan pt-kosong">Rencana masih kosong. Pilih tempat lalu "Masukkan ke rencana".</div>`;
  return `<div class="pt-plan"><h3>🧳 Rencana perjalananmu</h3>${rencana.map((r, i) => { const s = spot(r.id); return `<div class="pt-row"><b>${i + 1}. ${esc(s.nama)}</b>
      <span class="pt-ctl"><button onclick="PT.geser(${i},-1)" aria-label="naik">↑</button><button onclick="PT.geser(${i},1)" aria-label="turun">↓</button></span>
      <label>hari <input type="number" min="1" max="30" value="${r.hari}" onchange="PT.hari(${i},this.value)"></label>
      <label>¥/hari <input type="number" min="0" step="500" value="${r.biaya}" onchange="PT.biaya(${i},this.value)"></label>
      <button onclick="PT.hapus('${r.id}')" aria-label="hapus">✕</button></div>`; }).join("")}
    <div class="pt-total">${htmlTotal(hitungRencana(rencana))}</div><p class="cr-sub">Biaya hanyalah perkiraan kasar; harga sebenarnya berbeda tiap musim.</p></div>`;
}
function gambar() {
  const r = root(); if (!r) return;
  if (!document.getElementById("pt-svg")) {
    cur = null;
    r.innerHTML = `<div class="panel pt"><h2>🗾 Peta Wisata Jepang</h2><p class="cr-sub">Bentuk peta asli (data Natural Earth). Ketuk daerah untuk zoom, lalu ketuk pin untuk detail.</p>
      <div id="pt-chips"></div><svg id="pt-svg" class="pt-svg" viewBox="${vbSemua().join(" ")}" role="img" aria-label="Peta Jepang"><rect x="-500" y="-500" width="3000" height="3000" class="pt-air" onclick="PT.wilayah(null)"/><g id="pt-g"></g></svg>
      <div id="pt-info"></div><div id="pt-plan"></div></div>`;
  }
  document.getElementById("pt-chips").innerHTML = htmlChips();
  isiPeta();
  document.getElementById("pt-info").innerHTML = htmlInfo();
  document.getElementById("pt-plan").innerHTML = htmlRencana();
}

if (typeof window !== "undefined") window.PT = {
  wilayah(id) { wil = id; pilih = null; gambar(); },
  spot(id) { const s = spot(id); if (!s) return; if (wil !== s.w) { wil = s.w; } pilih = id; gambar(); document.getElementById("pt-info")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); },
  tambah(id) { if (!rencana.some(r => r.id === id)) { rencana.push({ id, hari: 1, biaya: BIAYA_DEF }); simpan(); } gambar(); },
  hapus(id) { rencana = rencana.filter(r => r.id !== id); simpan(); gambar(); },
  geser(i, d) { const j = i + d; if (j < 0 || j >= rencana.length) return; [rencana[i], rencana[j]] = [rencana[j], rencana[i]]; simpan(); gambar(); },
  // hanya perbarui total (tanpa render ulang), supaya input yang sedang fokus tidak dicabut dari DOM
  hari(i, v) { rencana[i].hari = Math.min(30, Math.max(1, Math.round(+v) || 1)); simpan(); totalBaru(); },
  biaya(i, v) { rencana[i].biaya = Math.max(0, Math.round(+v) || 0); simpan(); totalBaru(); },
};

export const PETA_ROUTES = {
  peta: () => {
    wil = null; pilih = null;
    setTimeout(() => muat().then(gambar).catch(e => { if (root()) root().innerHTML = `<div class="panel">${esc(e.message)}</div>`; }), 0);
    return `<div id="pt-root"><div class="loading">Memuat…</div></div>`;
  }
};
