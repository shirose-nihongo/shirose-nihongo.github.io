/* =====================================================================
 * KARAKTER 3D — gambar karakter siswa (renderCharacter) digembungkan menjadi model three.js.
 * Tiap lapisan (badan, baju, rambut, topi, senjata, sayap, pet, …) dirender ke kanvas, lalu bentuknya dijadikan
 * permukaan depan + belakang yang menempel di atas lapisan di bawahnya. Tidak ada model per barang:
 * semua barang di katalog, termasuk yang ditambahkan nanti, otomatis punya bentuk 3D.
 * ===================================================================== */
import * as THREE from "./vendor/three.module.min.js";

const X0 = -150, Y0 = -90, W = 700, H = 620;   // daerah gambar (satuan SVG); S = langkah kisi, L = piksel per satuan
let S = 2, L = 2, NX = W / S + 1, NY = H / S + 1;
/* ringan = kisi & kanvas setengah ukuran (±4x lebih cepat) untuk sosok kecil. Berlaku global: buat model satu per satu. */
export const mutu = (ringan) => { S = ringan ? 4 : 2; L = ringan ? 1 : 2; NX = W / S + 1; NY = H / S + 1; };
const WAJAH = new Set(["mata", "mulut", "wajah-cewek", "kumis"]);
/* tebal: jari-jari gembung, k: kepipihan, dua: punggung ikut digambar, polos: punggung tanpa gambar depan */
const JENIS = {
  kepala: { tebal: 56, k: .92, dua: 1 }, telinga: { tebal: 8, k: .8, dua: 1 }, leher: { tebal: 14, k: .9, dua: 1 }, coret: { tebal: 0, k: 0 }, wajah: { tebal: 2, k: .5 },
  kaki: { tebal: 15, k: 1.3, dua: 1 }, badan: { tebal: 46, k: .84, dua: 1, polos: 1 }, tangan: { tebal: 13, k: .95, dua: 1 }, rambut: { tebal: 9, k: .8, dua: 1, kap: 1 }, poni: { tebal: 7, k: .8 },
  jepit: { tebal: 6, k: .8 }, anting: { tebal: 4, k: .9, dua: 1 }, topi: { tebal: 30, k: .9, dua: 1 }, kacamata: { tebal: 3, k: .7 }, sayap: { tebal: 9, k: .5, dua: 1, z: -60 }, pet: { tebal: 34, k: .8, dua: 1, lepas: 1, polos: 1 }, aura: { tebal: 0, k: 0, z: -62 },
};
const PADAT = new Set(["kepala", "kaki", "badan", "tangan"]);
const DARI = { lower: "kaki", "sepatu-overlay": "kaki", "celana-overlay": "kaki", pakaian: "badan", "pakaian-overlay": "badan", item_tangan: "tangan", "lengan-otot": "tangan", rambut: "rambut", poni: "poni", jepit: "jepit", anting: "anting", sayap: "sayap", pet: "pet", celana: "kaki" };

function jenisDari(e) {
  const s = e.dataset?.slot;
  if (WAJAH.has(s)) return "wajah";
  if (s === "aksesori") { const b = e.getBBox(); return b.y > 92 && b.y + b.height < 200 ? "kacamata" : b.y > 175 ? "badan" : "topi"; }
  if (DARI[s]) return DARI[s];
  if (e.tagName === "ellipse") {
    if (e.getAttribute("rx") === "90") return null;   // bayangan 2D: diganti bayangan asli
    if (+e.getAttribute("ry") > 50) return "kepala";
    if (e.getAttribute("ry") === "11") return "telinga";
  }
  const b = e.getBBox();
  if (b.y < 120 && b.height > 90 && b.width > 70) return "kepala";   // kepala cewek: bentuknya sudah diubah menjadi path
  if (e.tagName === "rect" && b.y > 160 && b.y < 180) return "leher";
  if (b.y > 325 && b.height > 14) return b.width > 60 ? "badan" : "kaki";   // rok & kaki lepas (badan cewek)
  if (b.y > 180 && b.width > 60 && b.height > 60) return "badan";
  return "coret";
}

/* lapisan = elemen ber-slot atau elemen lepas, urut gambar; grup pembungkus dibuka */
function lapisan(svg, nAura) {
  const out = [], aura = new Set([...svg.children].slice(0, nAura));
  (function jalan(n) {
    for (const e of n.children) {
      if (/^(defs|style|clipPath|filter|title)$/i.test(e.tagName)) continue;
      if (e.tagName === "g" && !e.dataset.slot && !aura.has(e) && e.querySelector("[data-slot]")) { jalan(e); continue; }
      const j = aura.has(e) ? "aura" : jenisDari(e);
      if (j) out.push([e, j]);
    }
  })(svg);
  return out;
}

const muat = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const _data = new Map();
/* gambar luar (poni PNG) tidak dimuat di dalam SVG-sebagai-gambar → jadikan data URL */
async function tanam(svg) {
  await Promise.all([...svg.querySelectorAll("image")].map(async (e) => {
    const h = e.getAttribute("href") || e.getAttribute("xlink:href");
    if (!h || h.startsWith("data:")) return;
    if (!_data.has(h)) _data.set(h, fetch(h).then(r => r.blob()).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); })));
    e.setAttribute("href", await _data.get(h)); e.removeAttribute("xlink:href");
  }));
}

async function kanvas(svg, e) {
  const c = svg.cloneNode(true), asal = [...svg.querySelectorAll("*")], sal = [...c.querySelectorAll("*")];
  let n = sal[asal.indexOf(e)];
  while (n !== c) {   // buang semua saudara kecuali definisi
    for (const s of [...n.parentNode.children]) if (s !== n && s.tagName !== "defs") s.remove();
    n = n.parentNode;
  }
  c.setAttribute("viewBox", `${X0} ${Y0} ${W} ${H}`); c.setAttribute("width", W * L); c.setAttribute("height", H * L);
  c.removeAttribute("style"); c.removeAttribute("class");
  const k = document.createElement("canvas"); k.width = W * L; k.height = H * L;
  const x = k.getContext("2d", { willReadFrequently: true });
  x.drawImage(await muat("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c))), 0, 0);
  return [k, x];
}

/* jarak ke tepi bentuk (chamfer 2 lintasan), satuan SVG */
function jarak(m) {
  const d = new Float32Array(NX * NY), a = S, b = S * Math.SQRT2;
  for (let i = 0; i < d.length; i++) d[i] = m[i] ? 1e6 : 0;
  for (let y = 1; y < NY; y++) for (let x = 1; x < NX - 1; x++) { const i = y * NX + x; if (d[i]) d[i] = Math.min(d[i], d[i - 1] + a, d[i - NX] + a, d[i - NX - 1] + b, d[i - NX + 1] + b); }
  for (let y = NY - 2; y >= 0; y--) for (let x = NX - 2; x > 0; x--) { const i = y * NX + x; if (d[i]) d[i] = Math.min(d[i], d[i + 1] + a, d[i + NX] + a, d[i + NX + 1] + b, d[i + NX - 1] + b); }
  for (let k = 0; k < (S > 2 ? 4 : 14); k++) {   // haluskan: tanpa ini punggungan jarak terlihat sebagai garis-garis
    const a0 = d.slice();
    for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) { const i = y * NX + x; if (m[i]) d[i] = (a0[i] * 2 + a0[i - 1] + a0[i + 1] + a0[i - NX] + a0[i + NX]) / 6; }
  }
  return d;
}
const gembung = (d, R, k) => { if (!R) return 0; const t = 1 - Math.min(d, R) / R; return Math.sqrt(Math.max(0, 1 - t * t)) * R * k; };

/* warna terluas tiap baris: punggung baju/rambut tanpa kancing, dasi, atau gambar depan */
function punggung(k, x, penuh) {
  const w = k.width, h = k.height, a = x.getImageData(0, 0, w, h).data, o = document.createElement("canvas"); o.width = w; o.height = h;
  const c = o.getContext("2d"), hit = new Map(); let akhir = null;
  for (let y = 0; y < h; y += 2) {
    hit.clear();
    for (let i = 0; i < w; i += 2) { const p = (y * w + i) * 4; if (a[p + 3] > 200) { const q = (a[p] >> 4) << 8 | (a[p + 1] >> 4) << 4 | a[p + 2] >> 4, e = hit.get(q) || [0, 0, 0, 0]; e[0]++; e[1] += a[p]; e[2] += a[p + 1]; e[3] += a[p + 2]; hit.set(q, e); } }
    const e = [...hit.values()].sort((p, q) => q[0] - p[0])[0];
    if (e && e[0] > 3) akhir = `rgb(${e[1] / e[0] | 0},${e[2] / e[0] | 0},${e[3] / e[0] | 0})`;
    if (akhir) { c.fillStyle = akhir; c.fillRect(0, y, w, 2); }
  }
  if (!penuh) { c.globalCompositeOperation = "destination-in"; c.drawImage(k, 0, 0); }
  return o;
}

/* lebarkan warna tepi selebar satu sel kisi (depan & belakang bertemu tanpa celah) */
function tebalkan(k) {
  const o = document.createElement("canvas"); o.width = k.width; o.height = k.height;
  const c = o.getContext("2d");
  for (const [x, y] of [...[S * L * 1.5, S * L * .75].flatMap(r => [...Array(12)].map((_, i) => [Math.cos(i * Math.PI / 6) * r, Math.sin(i * Math.PI / 6) * r])), [0, 0]]) c.drawImage(k, x, y);
  return o;
}

/* 4 satuan terluar memakai warna sedikit di dalam: garis tepi 2D tidak melar menjadi pita di sisi badan */
function masuk(d, i) {
  const e = 5 - d[i]; if (e <= 0) return [0, 0];
  const gx = d[i + 1] - d[i - 1] || 0, gy = d[i + NX] - d[i - NX] || 0, n = Math.hypot(gx, gy);
  return n ? [gx / n * e, gy / n * e] : [0, 0];
}

/* proporsi figur mungil: kepala lebih besar, bahu ramping, kaki pendek. y diukur dari telapak kaki */
const halus = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const LEHER = 288;
export function proporsi(jenis, x, y, z, bentuk = {}) {
  const badanY = (v) => v < 130 ? v * .74 : v < LEHER ? 96 + (v - 130) * .86 : 96 + (LEHER - 130) * .86 + (v - LEHER);
  if (jenis === "sayap") z -= Math.abs(x) * .32;   // sayap menyapu ke belakang
  if (jenis === "pet" || jenis === "aura") return [x, y * .9, z];
  if (jenis === "sayap") return [x * .95, badanY(y), z];
  if (jenis === "tangan") return [x * (.84 + .16 * halus(75, 130, Math.abs(x))) * (bentuk.badan || 1), badanY(y), z];
  const h = halus(LEHER - 14, LEHER + 14, y), q = halus(105, 135, y), w = bentuk.wajah || 1, b = bentuk.badan || 1, k = bentuk.kaki || 1;
  const sx = .84 * (k + (b - k) * q) * (1 - h) + 1.24 * w * h;   // lebar kaki -> badan -> kepala, termasuk setelan bentuk badan siswa
  return [x * sx, y > LEHER ? badanY(LEHER) + (y - LEHER) * 1.16 : badanY(y), z * (.98 + .22 * h)];
}

function lembar(z, m, sisi, kan, opsi) {
  const peta = new Int32Array(NX * NY).fill(-1), pos = [], uv = [], idx = [];
  const titik = (i) => {
    if (peta[i] < 0) { const x = i % NX, y = i / NX | 0; const [gx, gy] = opsi.d ? masuk(opsi.d, i) : [0, 0]; peta[i] = pos.length / 3; pos.push(...proporsi(opsi.jenis, X0 + x * S - 200, 470 - (Y0 + y * S), z[i], opsi.bentuk)); uv.push((x * S + gx) / W, 1 - (y * S + gy) / H); }
    return peta[i];
  };
  for (let y = 0; y < NY - 1; y++) for (let x = 0; x < NX - 1; x++) {
    const i = y * NX + x;
    if (!(m[i] || m[i + 1] || m[i + NX] || m[i + NX + 1])) continue;
    const a = titik(i), b = titik(i + 1), c = titik(i + NX), d = titik(i + NX + 1);
    sisi > 0 ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const t = new THREE.CanvasTexture(kan); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const mat = opsi.bening ? new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ map: t, roughness: .8, alphaTest: .45, ...(opsi.halus ? { transparent: true, alphaTest: .03, depthWrite: false } : {}) });
  const r = new THREE.Mesh(g, mat);
  r.castShadow = !opsi.bening && !opsi.halus; r.receiveShadow = !opsi.bening;
  return r;
}

/** C = modul character.js; eq = barang yang dipakai → THREE.Group */
export function karakter3D(C, eq = {}, kulit = "light", opsi = {}) {
  const set = C.CATALOG.set[eq.set]?.parts, aura = C.AURAS[set?.aura || eq.aura]?.svg, t = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  if (aura) t.innerHTML = aura();
  // bentuk badan dipatok 1: penyesuaian lebar memakai <use> beriris yang tidak bisa dipisah per lapisan
  return buat3D(C.renderCharacter(eq, kulit, { ...opsi, wide: true, bentuk: { ...opsi.bentuk, wajah: 1, badan: 1, kaki: 1 } }), t.children.length, opsi.bentuk);
}

/** svgTeks (hasil renderCharacter/charSvg) → THREE.Group; tinggi ±470 satuan, kaki di y=0, menghadap +z */
export async function buat3D(svgTeks, nAura = 0, bentuk = {}) {
  const wadah = document.createElement("div"); wadah.style.cssText = "position:fixed;left:-9999px;top:0;width:400px;height:500px;visibility:hidden";
  wadah.innerHTML = svgTeks; document.body.append(wadah);
  const svg = wadah.querySelector("svg"), grup = new THREE.Group();
  try {
    await tanam(svg);
    const lap = lapisan(svg, nAura), kan = await Promise.all(lap.map(([e]) => kanvas(svg, e)));
    const depan = new Float32Array(NX * NY), blk = new Float32Array(NX * NY), kepala = new Uint8Array(NX * NY);
    lap.forEach(([, jenis], u) => {
      const J = JENIS[jenis], [k, x] = kan[u], px = x.getImageData(0, 0, k.width, k.height).data, m = new Uint8Array(NX * NY), ambang = jenis === "wajah" || jenis === "coret" || jenis === "aura" ? 8 : 110;
      let ada = 0;
      for (let y = 0; y < NY; y++) for (let i = 0; i < NX; i++) { const p = (Math.min(k.height - 1, y * S * L) * k.width + Math.min(k.width - 1, i * S * L)) * 4 + 3; if (px[p] > ambang) { m[y * NX + i] = 1; ada++; } }
      if (!ada) return;
      const d = jarak(m), z = new Float32Array(NX * NY), zb = new Float32Array(NX * NY), warna = jenis === "aura" ? k : tebalkan(k);
      // rambut ikut volume kepala: siluet kepala+rambut digembungkan sebesar kepala
      const kap = J.kap && jarak(m.map((v, i) => v || kepala[i])), volume = (i) => kap ? gembung(kap[i], JENIS.kepala.tebal, JENIS.kepala.k) : 0;
      for (let i = 0; i < z.length; i++) {
        const g = gembung(d[i], J.tebal, J.k);
        if (J.lepas) z[i] = 20 + g;
        else if (J.z) z[i] = J.z + g;
        else if (J.k && J.tebal > 12) z[i] = Math.max(m[i] ? depan[i] + 1.5 : 0, g);   // badan: gembung sendiri, tetap di luar lapisan bawah
        else z[i] = (m[i] || depan[i] ? depan[i] + .7 : 0) + g, kap && m[i] && (z[i] = Math.max(z[i], volume(i) + 3));   // tempelan: mengikuti permukaan di bawahnya
      }
      const pasang = (r) => { if (!r) return; r.name = jenis; r.renderOrder = u; grup.add(r); };
      pasang(lembar(z, m, 1, warna, { jenis, bentuk, bening: jenis === "aura", halus: jenis === "wajah" || jenis === "coret", d: PADAT.has(jenis) && d }));
      if (jenis === "kepala") kepala.set(m);
      if (jenis === "topi") {   // kaca helm: bidang tembus pandang yang luas di gambar menjadi kubah
        let n = 0, a = [1e9, 1e9, -1e9, -1e9];
        for (let y = 0; y < NY; y++) for (let i = 0; i < NX; i++) { const q = px[(Math.min(k.height - 1, y * S * L) * k.width + Math.min(k.width - 1, i * S * L)) * 4 + 3]; if (q > 12 && q <= 110) { n++; a = [Math.min(a[0], i), Math.min(a[1], y), Math.max(a[2], i), Math.max(a[3], y)]; } }
        if (n * S * S > 6000) {
          const t = proporsi("topi", X0 + (a[0] + a[2]) / 2 * S - 200, 470 - Y0 - (a[1] + a[3]) / 2 * S, 0), kubah = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshStandardMaterial({ color: "#cfe6f5", transparent: true, opacity: .26, roughness: .08, depthWrite: false }));
          kubah.position.set(...t); kubah.scale.set((a[2] - a[0]) * S / 2 * 1.24, (a[3] - a[1]) * S / 2 * 1.16, (a[2] - a[0]) * S / 2 * 1.24); kubah.name = "kaca"; kubah.renderOrder = 90; grup.add(kubah);
        }
      }
      if (J.dua) {
        let mb = m, wb = warna;
        if (J.kap) {   // rambut dari belakang: menutup batok kepala + sela helai panjang
          mb = Uint8Array.from(m);
          for (let y = 0; y < NY; y++) {
            const ys = Y0 + y * S; let a = -1, b = -1;
            for (let i = 0; i < NX; i++) { if (m[y * NX + i]) { if (a < 0) a = i; b = i; } if (kepala[y * NX + i] && ys < 176) mb[y * NX + i] = 1; }
            if (a >= 0 && (b - a) * S > 60 && (b - a) * S < 190) for (let i = a; i <= b; i++) mb[y * NX + i] = 1;
          }
          wb = punggung(k, x, true);
          const c = wb.getContext("2d"); c.globalAlpha = .85; c.save(); c.beginPath(); c.rect(0, 0, k.width, (95 - Y0) * L); c.clip(); c.drawImage(k, 0, 0); c.restore();
        } else if (J.polos) wb = punggung(warna, warna.getContext("2d", { willReadFrequently: true }), false);
        else if (jenis === "topi") {   // penutup mata/masker tidak ikut tergambar di belakang kepala
          mb = Uint8Array.from(m);
          for (let y = (112 - Y0) / S; y < (175 - Y0) / S; y++) for (let i = (152 - X0) / S; i < (248 - X0) / S; i++) mb[y * NX + i] = 0;
        }
        const db = mb === m ? d : jarak(mb);
        for (let i = 0; i < zb.length; i++) {
          const g = gembung(db[i], J.tebal, J.k);
          zb[i] = J.lepas ? 20 - g : J.z ? J.z - g : J.k && J.tebal > 12 ? -Math.max(mb[i] ? blk[i] + 1.5 : 0, g) : -(mb[i] || blk[i] ? blk[i] + .7 : 0) - g;
          if (kap && mb[i]) zb[i] = Math.min(zb[i], -volume(i) - 4);
        }
        pasang(lembar(zb, mb, -1, wb, { jenis, bentuk, d: PADAT.has(jenis) && db }));
        if (!J.lepas && !J.z) for (let i = 0; i < zb.length; i++) if (mb[i]) blk[i] = Math.max(blk[i], -zb[i]);
      }
      if (!J.lepas && !J.z && jenis !== "coret" && jenis !== "wajah") for (let i = 0; i < z.length; i++) if (m[i]) depan[i] = Math.max(depan[i], z[i]);
    });
  } finally { wadah.remove(); }
  return grup;
}

/* pose selfie: tangan di sisi `pegang` (+1/-1 = sumbu x) menyodor ke kamera seperti memegang HP, tangan satunya naik membentuk peace ✌️ */
export function poseSelfie(grup, pegang, kulit) {
  const BAHU = new THREE.Vector3(48, 212, 0), Z = new THREE.Vector3(0, 0, 1), X = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3();
  const putarTitik = (s, w) => {   // w 0..1: melengkung halus mulai dari bahu
    const pusat = BAHU.clone().setX(BAHU.x * s);
    v.sub(pusat);
    if (s === pegang) v.applyAxisAngle(X, -.95 * w).applyAxisAngle(Z, s * .8 * w);
    else v.applyAxisAngle(Z, s * 2.55 * w).add(new THREE.Vector3(0, 0, 34 * w));
    return v.add(pusat);
  };
  const ujung = { [-pegang]: [] };
  for (const m of grup.children) {
    if (m.name !== "tangan") continue;
    const p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const s = v.x < 0 ? -1 : 1;
      if (s !== pegang) ujung[s].push(v.clone());
      putarTitik(s, halus(0, 45, BAHU.y - v.y)); p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true; m.geometry.computeVertexNormals();
  }
  const s = -pegang, t = ujung[s]; if (!t.length) return;
  const bawah = Math.min(...t.map(a => a.y)), telapak = t.filter(a => a.y < bawah + 16).reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(t.filter(a => a.y < bawah + 16).length);
  v.copy(telapak); putarTitik(s, 1);
  const bahan = new THREE.MeshStandardMaterial({ color: kulit, roughness: .8 });
  for (const sudut of [-.3, .3]) {   // dua jari
    const jari = new THREE.Mesh(new THREE.CapsuleGeometry(5.5, 24, 4, 10), bahan);
    jari.position.set(v.x - Math.sin(sudut) * 20, v.y + Math.cos(sudut) * 20, v.z + 6); jari.rotation.z = sudut; jari.castShadow = true; grup.add(jari);
  }
}

/** putar karakter; aura selalu menghadap kamera di belakang badan */
export function putar(grup, sudut) {
  grup.rotation.y = sudut;
  for (const a of grup.children) if (a.name === "aura") a.rotation.y = -sudut;
}

/** panggung sederhana: cahaya hangat + bayangan */
export function panggung(lebar, tinggi, alas = false) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(lebar, tinggi, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02;
  const s = new THREE.Scene(), kam = new THREE.OrthographicCamera(-lebar / 2, lebar / 2, tinggi / 2, -tinggi / 2, 1, 6000);
  s.add(new THREE.HemisphereLight("#ffffff", "#d8b9a0", 2.1));
  const m = new THREE.DirectionalLight("#fff0dc", 1.9); m.position.set(-420, 900, 700); m.castShadow = true; m.shadow.mapSize.set(1024, 1024); m.shadow.bias = -.002; m.shadow.normalBias = 2;
  Object.assign(m.shadow.camera, { left: -500, right: 500, top: 600, bottom: -500, far: 3000 }); s.add(m);
  if (alas) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(120, 124, 14, 48), new THREE.MeshStandardMaterial({ color: "#d9d2c4", roughness: .9 }));
    a.position.y = -8; a.receiveShadow = true; s.add(a);
  }
  return { r, s, kam, THREE };
}
