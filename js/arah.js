/* =====================================================================
 * ARAH — karakter SVG menghadap 8 arah saat berjalan (depan, serong, samping, serong belakang, belakang).
 * Modelnya tetap karakter siswa: lapisan yang sama (mata, rambut, baju, …) digeser/disempitkan, dan punggung disusun
 * dari warna rambut & potongan baju yang sedang dipakai. Arah kiri = cermin arah kanan (kelas .flip di dunia.css).
 * Urutan putaran: 0 bawah (depan) · 1 kanan-bawah · 2 kanan · 3 kanan-atas · 4 atas (belakang) · 5 kiri-atas · 6 kiri · 7 kiri-bawah
 * ===================================================================== */
const NS = "http://www.w3.org/2000/svg";
const JEDA = 55;   // ms per 45°: badan berputar bertahap, tidak langsung melompat
/* per hadapan 0..4: geser & lebar wajah, geser rambut, lebar badan, lebar kaki */
const POSE = [
  { wx: 0, ws: 1, rx: 0, b: 1, k: 1 },
  { wx: 15, ws: .86, rx: 4, b: .92, k: .9 },
  { wx: 31, ws: .52, rx: 7, b: .74, k: .62 },
  { wx: 0, ws: 1, rx: -5, b: .92, k: .9 },
  { wx: 0, ws: 1, rx: 0, b: 1, k: 1 },
];
const el = (tag, at, isi = "") => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.innerHTML = isi; return e; };
const kotak = (e) => { try { return e.getBBox(); } catch (x) { return { x: 0, y: 0, width: 0, height: 0 }; } };
const hex = (e) => /^#[0-9a-f]{3,8}$/i.test(e.getAttribute("fill") || "");
/* bidang berwarna terluas di dalam sebuah lapisan (badan baju, gumpalan rambut) */
const terluas = (g) => [...g.querySelectorAll("path,rect,ellipse")].filter(e => hex(e) && !e.closest("clipPath,defs defs")).map(e => { const b = kotak(e); return [b.width * b.height, e]; }).sort((a, b) => b[0] - a[0])[0]?.[1];

/* dipasang sekali per SVG, saat pertama kali menoleh */
function siapkan(svg) {
  const q = (s) => [...svg.querySelectorAll(s)], slot = (...n) => q(n.map(k => `[data-slot="${k}"]`).join(","));
  const luar = (d) => d.filter(e => !d.some(o => o !== e && o.contains(e)));
  const P = { geser: [], wajah: luar(slot("mata", "mulut", "wajah-cewek")), poni: slot("poni"), rambut: slot("rambut", "jepit"), badan: luar(slot("pakaian", "pakaian-overlay", "celana-overlay", "item_tangan", "lengan-otot")), kaki: luar(slot("lower", "sepatu-overlay")), depan: [], belakang: [], telinga: [] };
  // telinga bawaan: sisi jauh hilang saat menyamping
  P.telinga = q('ellipse[ry="11"]').filter(e => /^(148|252)$/.test(e.getAttribute("cx")) && e.getAttribute("rx") === "7");
  // kacamata/masker ada di daerah wajah → tidak terlihat dari belakang; topi tetap
  slot("aksesori").forEach(a => { const b = kotak(a); if (b.y > 92 && b.y + b.height < 200) { P.wajah.push(a); } else P.rambut.push(a); });
  P.depan = [...P.wajah, ...P.poni, ...slot("anting")];
  // kepala belakang: menutup wajah dengan warna rambut yang dipakai (botak = warna kulit)
  const rb = slot("rambut")[0], kepala = q('ellipse[rx="55"][ry="63"]')[0];
  const jangkar = slot("poni")[0] || rb || slot("mulut")[0] || kepala;
  if (jangkar) {
    const w = (rb && terluas(rb)?.getAttribute("fill")) || svg.querySelector('[fill="#f5d4b3"],[fill="#e0b183"],[fill="#b98858"]')?.getAttribute("fill") || "#f5d4b3";
    const helai = rb ? `<g fill="none" stroke="#000" stroke-opacity=".17" stroke-width="2.4" stroke-linecap="round"><path d="M200 70 Q196 120 198 184"/><path d="M182 74 Q168 120 174 180"/><path d="M218 74 Q232 120 226 180"/><path d="M166 86 Q150 124 158 168"/><path d="M234 86 Q250 124 242 168"/></g><path d="M160 98 Q200 74 240 98" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="7" stroke-linecap="round"/>` : "";
    const cap = el("g", { "data-arah": "kepala" }, `<path d="M143 132 Q141 64 200 63 Q259 64 257 132 Q257 170 238 184 Q220 191 200 188 Q180 191 162 184 Q143 170 143 132Z" fill="${w}"/>${helai}`);
    jangkar.after(cap); P.belakang.push(cap);
    if (rb) {   // menyamping: rambut di belakang telinga
      const sm = el("g", { "data-arah": "samping" }, `<path d="M143 132 Q141 64 200 63 Q184 96 181 122 Q180 160 168 186 Q143 170 143 132Z" fill="${w}"/><path d="M176 82 Q158 122 166 170" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="2.4" stroke-linecap="round"/>`);
      jangkar.after(sm); P.samping = sm;
    }
  }
  // punggung baju: salinan badan baju tanpa kancing, kerah, dan gambar depan
  const baju = slot("pakaian-overlay")[0] || slot("pakaian")[0], bd = baju && terluas(baju);
  if (bd) {
    const g = el("g", { "data-arah": "punggung" }), s = bd.cloneNode(true); s.removeAttribute("id"); g.append(s);
    const b = kotak(bd); if (b.height > 60) g.append(el("path", { d: `M200 ${b.y + 16} V${b.y + b.height - 6}`, stroke: "#000", "stroke-opacity": ".16", "stroke-width": "2.5", fill: "none" }));
    bd.parentNode.append(g); P.belakang.push(g);
  }
  // sayap menempel di punggung → dari belakang tampil di depan badan
  const sy = slot("sayap")[0];
  if (sy) { const s = sy.cloneNode(true); s.dataset.arah = "sayap"; s.removeAttribute("data-slot"); svg.append(s); P.belakang.push(s); P.sayap = sy; }
  P.asli = new Map([...P.wajah, ...P.poni, ...P.rambut, ...P.badan, ...P.kaki, ...P.belakang, ...P.telinga].map(e => [e, e.getAttribute("transform") || ""]));
  return P;
}

function pasang(svg, h) {
  const P = svg.__arah || (svg.__arah = siapkan(svg)), p = POSE[h], blk = h > 2;
  const T = (e, t) => { const a = P.asli.get(e); if (t || a) e.setAttribute("transform", (t + " " + a).trim()); else e.removeAttribute("transform"); };
  const lebar = (s, dx = 0) => s === 1 && !dx ? "" : `translate(${200 + dx} 0) scale(${s} 1) translate(-200 0)`;
  P.wajah.forEach(e => T(e, lebar(p.ws, p.wx)));
  P.poni.forEach(e => T(e, lebar(1, p.rx * 1.6)));
  P.rambut.forEach(e => T(e, lebar(1, p.rx)));
  P.badan.forEach(e => T(e, lebar(p.b)));
  P.kaki.forEach(e => T(e, lebar(p.k)));
  P.belakang.forEach(e => { e.style.display = blk ? "" : "none"; if (e.dataset.arah === "kepala") T(e, lebar(1, h === 3 ? -11 : 0)); });
  P.depan.forEach(e => { e.style.display = blk ? "none" : ""; });
  P.telinga.forEach(e => { const jauh = e.getAttribute("cx") === "252"; e.style.display = jauh && (h === 1 || h === 2) ? "none" : ""; T(e, !jauh && h === 2 ? "translate(38 2)" : !jauh && h === 1 ? "translate(6 0)" : ""); });
  if (P.samping) P.samping.style.display = h === 2 ? "" : "none";
  if (P.sayap) P.sayap.style.display = blk ? "none" : "";
}

/* arah layar (px, py) → indeks 0..7 */
export const indeksArah = (x, y) => (Math.round(Math.atan2(x, y) / (Math.PI / 4)) + 8) % 8;

/** Hadapkan karakter `me` (elemen .dn-me / .dn-ni) ke arah gerak (px layar). Panggil tiap frame selama berjalan. */
export function hadap(me, x, y, kini = performance.now()) {
  if (me.__sprite) {   // karakter 3D: lembar potret 8 arah
    const tuju = indeksArah(x, y), a = me.__hadap ?? 0;
    if (tuju !== a && kini >= (me.__putar || 0)) { me.__hadap = (a + ((tuju - a + 8) % 8 <= 4 ? 1 : 7)) % 8; me.__putar = kini + JEDA; }
    me.__sprite(me.__hadap ?? 0, kini, true);
    return;
  }
  const svg = me.querySelector("svg.cb-svg");
  if (!svg) { if (x) me.classList.toggle("flip", x < 0); return; }   // NPC lukisan: hanya bisa dicermin
  const tuju = indeksArah(x, y), a = me.__hadap ?? 0;
  if (tuju === a || kini < (me.__putar || 0)) return;
  const beda = (tuju - a + 8) % 8, n = (a + (beda <= 4 ? 1 : 7)) % 8;
  me.__hadap = n; me.__putar = kini + JEDA;
  pasang(svg, n > 4 ? 8 - n : n);
  me.classList.toggle("flip", n > 4);
}
