/* MAIN · LATIH — satu hari pelatihan SSW dimainkan sebagai cutscene + tugas 3D di dunia: kerja luar di lapangan pulau SSW, pabrik di dalam ruangan.
 * Panggung: main-mesin.js (karakter pemain asli), tempat: main-wahana.js. Isi hari: data/latih-ssw/<slug>.json. Semua perintah diucapkan dalam bahasa Jepang. */
import { THREE, V, buka3D, bunyi, campur, cat, dariPersen, donat, esc, furi, jepit, kanvas, kePersen, kotak, kumpul, polos, tabung, ucapkan } from "./main-mesin.js?v=20270116b";
import { dunia } from "./main-wahana.js?v=20270116b";
import { LANGKAH } from "./dunia-langkah.js?v=20270202a";   // petak peta yang menghalangi jalan (gedung, pagar, air)

const orang = (skinTone, hairColor, cewek, rambut = cewek ? "fh_bob_pendek" : "short") => ({ skinTone, hairColor, ...(cewek ? { body: "female" } : {}), equipped: { rambut } });
const PELATIH = {
  construction: orang("tan", "#2b2b2b"), agriculture: orang("tan", "#6b6b6b"), "aviation-gh": orang("light", "#2b1d16", 1), "food-manufacturing": orang("light", "#3b2a22"),
  kaigo: orang("light", "#3b2a22", 1), accommodation: orang("light", "#1f1a17", 1), "linen-supply": orang("light", "#5a3a28", 1), "building-cleaning": orang("tan", "#4a4a4a", 1), "food-service": orang("light", "#222222"), livestock: orang("tan", "#5a3a28"),
};
const SERAGAM = (k, baju) => ({ ...k, equipped: { ...(k?.equipped?.rambut ? { rambut: k.equipped.rambut } : { rambut: k?.body === "female" ? "fh_bob_pendek" : "spiky" }), pakaian: baju, celana: "clc_bahan_hitam", sepatu: "shirose_sepatu" } });

const FURI = /([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/g;
const ja = (s) => `<span lang="ja">${furi(s)}</span>`;
const acak = (l) => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const HURUF = "ABCDEFGHI";

/* teks Jepang di kanvas, cara baca kecil di atas kanji */
function tulisJa(x, s, cx, y, ukuran, warna, lebar = 1e9) {
  const bagian = []; let akhir = 0; for (const m of String(s).matchAll(FURI)) { if (m.index > akhir) bagian.push([s.slice(akhir, m.index)]); bagian.push([m[1], m[2]]); akhir = m.index + m[0].length; } if (akhir < s.length) bagian.push([s.slice(akhir)]);
  const F = (u) => `800 ${u}px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif`, satuan = []; for (const [t, r] of bagian) { if (r) satuan.push([t, r]); else for (const c of t) satuan.push([c]); }
  x.font = F(ukuran); const baris = [[]]; let w = 0; for (const u of satuan) { const lu = x.measureText(u[0]).width; if (w + lu > lebar && w && !"。、」）".includes(u[0])) { baris.push([]); w = 0; } baris.at(-1).push([u[0], u[1], lu]); w += lu; }
  x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fillStyle = warna;
  baris.forEach((b, i) => { let px = cx - b.reduce((a, u) => a + u[2], 0) / 2; const by = y + i * ukuran * 1.6; for (const [t, r, lu] of b) { x.font = F(ukuran); x.fillText(t, px, by); if (r) { x.font = F(ukuran * .46); x.textAlign = "center"; x.fillText(r, px + lu / 2, by - ukuran * .95, lu + 6); x.textAlign = "left"; } px += lu; } });
  return baris.length * ukuran * 1.6;
}
/* kartu melayang: gambar (emoji) + kata */
function kartu(ikon, jp) {
  const k = kanvas(320, 320, () => {}), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, transparent: true, depthWrite: false, fog: false }));
  s.userData.lukis = (kata = true, latar = "#ffffff") => { const x = k.x; x.clearRect(0, 0, 320, 320); x.fillStyle = latar; x.strokeStyle = "#1e5aa8"; x.lineWidth = 9; x.beginPath(); x.roundRect(8, 8, 304, 304, 46); x.fill(); x.stroke(); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#10264a"; x.font = `${kata ? 150 : 200}px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif`; x.fillText(ikon, 160, kata ? 108 : 170); if (kata && jp) { const n = polos(jp).length; tulisJa(x, jp, 160, n > 7 ? 228 : 260, Math.max(30, Math.min(52, 290 / n)), "#10264a", 290); } k.tex.needsUpdate = true; };
  s.userData.lukis(); s.scale.setScalar(1.35); return s;
}
/* peti dengan huruf di depannya */
function peti(huruf, warna = "#c08a52") {
  const g = kumpul(kotak(1, .7, .85, cat(warna, .8), 0, .36, 0, 0, 0, 0, .05), kotak(1.06, .1, .9, cat("#8a5c36", .8), 0, .14, 0), kotak(1.06, .1, .9, cat("#8a5c36", .8), 0, .62, 0));
  if (huruf) { const k = kanvas(128, 128, (x) => { x.fillStyle = "#fff"; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.fillStyle = "#1e5aa8"; x.font = "900 84px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(huruf, 64, 68); }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, transparent: true })); s.scale.setScalar(.6); s.position.set(0, 1.15, 0); g.add(s); g.userData.huruf = s; }
  return g;
}

/* ---------- benda rakitan (3d-pasang) ---------- */
const M = {};
const mat = (c) => M[c] || (M[c] = new THREE.MeshLambertMaterial({ color: c }));
const pasangKe = (induk, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); induk.add(m); return m; };
const balok = (g, c, w, h, d, x, y, z) => pasangKe(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)), x, y, z);
const silinder = (g, c, r, h, x, y, z, r2 = r, n = 14) => pasangKe(g, new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, n), mat(c)), x, y, z);
const grup = (induk, x = 0, y = 0, z = 0) => pasangKe(induk, new THREE.Group(), x, y, z);
const kerucut = (g, x, z) => silinder(g, "#f27b21", .2, .7, x, .35, z, .03);
const BENTUK = {
  perancah: [
    (g) => { for (const x of [-2, 2]) for (const z of [-.7, .7]) balok(g, "#6b7280", .45, .12, .45, x, .06, z); },
    (g) => { for (const x of [-2, 2]) for (const z of [-.7, .7]) silinder(g, "#c0c7ce", .08, 3.4, x, 1.8, z); },
    (g) => { for (const y of [.9, 2.3]) for (const z of [-.7, .7]) balok(g, "#c0c7ce", 4.1, .1, .1, 0, y, z); },
    (g) => { for (const s of [-1, 1]) { const m = balok(g, "#e0a030", 4.3, .08, .08, 0, 1.6, -.72); m.rotation.z = s * .33; } },
    (g) => { balok(g, "#b9813f", 4.2, .12, 1.5, 0, 2.38, 0); },
    (g) => { for (const y of [3, 3.4]) for (const z of [-.7, .7]) balok(g, "#f4c430", 4.1, .08, .08, 0, y, z); },
    (g) => { balok(g, "#2c5aa0", 4.2, .35, .08, 0, 2.6, .78); },
  ],
  tulangan: [
    (g) => { balok(g, "#8d877c", 5, .15, 3, 0, .08, 0); },
    (g) => { for (const x of [-2, -.7, .7, 2]) for (const z of [-1, 1]) balok(g, "#d9d2c0", .25, .2, .25, x, .25, z); },
    (g) => { for (const z of [-1, -.33, .33, 1]) balok(g, "#7a4a32", 4.6, .09, .09, 0, .4, z); },
    (g) => { for (let x = -2.1; x <= 2.2; x += .7) balok(g, "#8a5a3c", .09, .09, 2.5, x, .49, 0); },
    (g) => { for (let x = -2.1; x <= 2.2; x += .7) for (const z of [-1, -.33, .33, 1]) balok(g, "#30343a", .16, .16, .16, x, .45, z); },
    (g) => { for (const z of [-1.4, 1.4]) balok(g, "#b9813f", 5, .8, .15, 0, .55, z); for (const x of [-2.5, 2.5]) balok(g, "#b9813f", .15, .8, 2.9, x, .55, 0); },
    (g) => { balok(g, "#9ea3a8", 4.85, .5, 2.65, 0, .42, 0); },
  ],
  bedeng: [
    (g) => { balok(g, "#8a6a45", 5.4, .12, 2.8, 0, .06, 0); },
    (g) => { balok(g, "#5d4128", 4.8, .42, 1.9, 0, .32, 0); },
    (g) => { for (let x = -2; x <= 2; x += .8) balok(g, "#3a2718", .34, .08, .34, x, .55, 0); },
    (g) => { for (let x = -2; x <= 2; x += .8) pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), mat("#f3e3a3")), x, .6, 0); },
    (g) => { for (let x = -2; x <= 2; x += .8) balok(g, "#6b4a2c", .4, .08, .4, x, .66, 0); },
    (g) => { for (let x = -2; x <= 2; x += .8) { silinder(g, "#57a63a", .04, .4, x, .9, 0); pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.17, 8, 6), mat("#6cc24a")), x, 1.14, 0).scale.y = .6; } },
    (g) => { for (let x = -2; x <= 2; x += .8) for (const y of [1.5, 1.85]) pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), mat("#4aa3e0")), x, y, (x * 7 % 1) * .3); },
  ],
  kemas: [
    (g) => { balok(g, "#6b7280", 5, .3, 2.4, 0, .75, 0); for (const x of [-2.2, 2.2]) for (const z of [-.9, .9]) balok(g, "#6b7280", .18, .7, .18, x, .35, z); },
    (g) => { balok(g, "#fdfdfd", 1.8, .18, 1.3, 0, 1, 0); },
    (g) => { for (const [x, z, c] of [[-.45, -.25, "#e07a3a"], [.35, -.2, "#57a63a"], [-.2, .3, "#f3d46b"], [.5, .35, "#c4572f"]]) pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), mat(c)), x, 1.22, z).scale.y = .7; },
    (g) => { balok(g, "#8a8f96", .9, .18, .9, 2, 1, 0); balok(g, "#1f8a4c", .5, .24, .05, 2, 1.02, .46); },
    (g) => { pasangKe(g, new THREE.Mesh(new THREE.BoxGeometry(1.86, .45, 1.36), new THREE.MeshLambertMaterial({ color: "#bfe6ff", transparent: true, opacity: .35 })), 0, 1.26, 0); },
    (g) => { balok(g, "#ffffff", .75, .02, .45, .35, 1.5, .3); balok(g, "#222222", .5, .025, .07, .35, 1.5, .34); },
    (g) => { balok(g, "#b9813f", 1.6, .9, 1.4, -2, 1.35, 0); balok(g, "#e7c48a", .2, .92, 1.42, -2, 1.36, 0); },
  ],
  kontainer: [
    (g) => { balok(g, "#e8eef5", 3, 2, 2.4, 3.2, 2.2, -.6); balok(g, "#30343a", 1.2, .9, .1, 3.2, 2.1, .62); },
    (g) => { balok(g, "#f4c430", 2.4, .25, 2, -.6, .6, 0); for (const x of [-1.5, .3]) for (const z of [-.9, .9]) { const r = silinder(g, "#222222", .3, .22, x, .3, z); r.rotation.x = Math.PI / 2; } },
    (g) => { balok(g, "#c0c7ce", 1.8, 1.5, 1.8, -.6, 1.5, 0); balok(g, "#2c5aa0", 1.82, .3, 1.82, -.6, 1.7, 0); },
    (g) => { for (const x of [-1.6, .4]) for (const z of [-.95, .95]) balok(g, "#c4572f", .2, .25, .15, x, .85, z); },
    (g) => { balok(g, "#57a63a", .25, .25, .25, .9, .9, 1); },
    (g) => { balok(g, "#f4c430", .15, 1.6, .15, 1.4, 1.3, .9); balok(g, "#f4c430", .15, 1.6, .15, 1.4, 1.3, -.9); },
    (g) => { kerucut(g, -2.6, .8); kerucut(g, 2.2, 1.4); },
  ],
  selang: [
    (g) => { balok(g, "#dfe6ee", 6, 1.6, 1.2, 0, 2.6, -1.6); },
    (g) => { balok(g, "#2c5aa0", 2.4, 1, 1.4, -2.2, .9, .8); for (const x of [-3, -1.4]) { const r = silinder(g, "#222222", .35, 1.6, x, .35, .8); r.rotation.x = Math.PI / 2; } },
    (g) => { balok(g, "#30343a", .5, .5, .1, .6, 2.4, -.98); },
    (g) => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.2, 1, .8), new THREE.Vector3(0, .3, .6), new THREE.Vector3(.5, 1.4, 0), new THREE.Vector3(.6, 2.4, -.95)]); pasangKe(g, new THREE.Mesh(new THREE.TubeGeometry(c, 32, .1, 8), mat("#1a1d22"))); },
    (g) => { balok(g, "#57a63a", .25, .25, .25, -1.4, 1.6, 1.3); },
    (g) => { kerucut(g, 2.2, .9); },
    (g) => { for (const x of [-3.6, 3.4]) silinder(g, "#f27b21", .2, .7, x, .35, 1.8, .03); },
  ],
  susun: Array.from({ length: 9 }, (_, i) => (g) => { balok(g, ["#2c5aa0", "#e07a3a", "#3a7d5b", "#c0c7ce"][i % 4], 1.1, .6, 1.1, (i % 3 - 1) * 1.3, .3 + Math.floor(i / 3) * .65, 0); }),
};
const ABA = { maju: ["前[まえ]へ", "maju"], kiri: ["左[ひだり]へ", "belok kiri"], kanan: ["右[みぎ]へ", "belok kanan"], turun: ["下[さ]げて", "turunkan"], naik: ["上[あ]げて", "naikkan"], habis: ["オーライ、終[お]わりです", "oke, selesai"] };
function buatMesin(induk, jenis) {
  const g = grup(induk), alat = grup(g);
  const roda = (r, x, z) => { const m = silinder(g, "#222222", r, .28, x, r, z); m.rotation.z = Math.PI / 2; };
  if (jenis === "ekskavator" || jenis === "bulldozer") for (const x of [-.75, .75]) balok(g, "#2a2a2a", .42, .45, 2.2, x, .23, 0);
  else if (jenis !== "polisher") for (const z of [-.6, .6]) for (const x of [-.75, .75]) roda(jenis === "traktor" && z < 0 ? .55 : .36, x, z);
  if (jenis === "ekskavator") { balok(g, "#f4c430", 1.5, .8, 1.5, 0, .85, -.2); balok(g, "#f4c430", .7, .8, .8, -.4, 1.6, -.1); balok(g, "#9fd0e8", .6, .5, .05, -.4, 1.65, .31); const l = balok(alat, "#f4c430", .22, .22, 1.5, .35, 1.35, .9); l.rotation.x = -.35; balok(alat, "#f4c430", .18, 1.1, .18, .35, 1, 1.65); balok(alat, "#6b7280", .8, .4, .5, .35, .45, 1.8); }
  else if (jenis === "bulldozer") { balok(g, "#f4c430", 1.3, .7, 1.7, 0, .8, -.1); balok(g, "#f4c430", .9, .8, .8, 0, 1.5, -.45); balok(alat, "#8a8f96", 2.2, .8, .18, 0, .5, 1.35); }
  else if (jenis === "forklift") { balok(g, "#e07a3a", 1.4, .8, 1.5, 0, .85, -.25); for (const x of [-.6, .6]) balok(g, "#30343a", .1, 1.4, .1, x, 1.9, -.7); balok(g, "#30343a", 1.35, .1, 1, 0, 2.6, -.5); balok(g, "#30343a", 1.2, 2.2, .12, 0, 1.2, .6); for (const x of [-.4, .4]) balok(alat, "#c0c7ce", .16, .1, 1.2, x, .25, 1.25); }
  else if (jenis === "traktor") { balok(g, "#c4572f", 1, .6, 1.8, 0, .85, .1); balok(g, "#c4572f", 1, .8, .7, 0, 1.4, -.55); balok(alat, "#6b7280", 1.8, .25, .5, 0, .3, -1.4); for (let x = -.7; x <= .7; x += .35) balok(alat, "#30343a", .08, .35, .08, x, .05, -1.4); }
  else { silinder(g, "#30343a", .75, .18, 0, .3, .3); balok(g, "#c4572f", .5, .45, .5, 0, .6, .3); const t = balok(g, "#c0c7ce", .1, 1.5, .1, 0, 1.1, -.35); t.rotation.x = -.6; balok(g, "#222222", .8, .1, .1, 0, 1.7, -.78); silinder(alat, "#4aa3e0", .68, .1, 0, .16, .3); }
  g.userData = { alat };
  return g;
}

/* ================= satu hari ================= */
async function main(S, hari, D, slug, opsi, beres) {
  /* modul aksi bidang (docs/latih-aksi.md); boleh tidak ada */
  const mod = await import(`./latih-aksi/${slug}.js${new URL(import.meta.url).search}`).catch((e) => { console.warn("latih-aksi/" + slug + ":", e.message); return {}; });
  /* gedung bidang (docs/latih-aksi.md): dipakai bila hari itu punya adegan "di": "nama_stasiun"; boleh tidak ada */
  const peta = hari.adegan.some(a => typeof a.di === "string") ? await import(`./latih-peta/${slug}.js${new URL(import.meta.url).search}`).catch((e) => { console.warn("latih-peta/" + slug + ":", e.message); return null; }) : null;
  const T = { x: 50, y: 70, baju: "hoodie_biru", ...opsi.tempat, ...mod.TEMPAT }, ruangan = !!T.ruang && !peta;
  const W = await dunia(S, ruangan ? T.ruang : T.peta, ruangan ? { ruang: true } : {}), P = W.P; if (!S.hidup()) return;
  if (P.tutup) P.tutup.visible = false;
  const G = new THREE.Group();
  /* lantai yang boleh diinjak, dalam koordinat dunia: bukan gedung, pagar, air, atau laut */
  const injak = (wx, wz) => {
    if (ruangan) { const [x0, x1, z0, z1] = P.kotak; return wx > x0 + .5 && wx < x1 - .5 && wz > z0 + .5 && wz < z1 - .5; }
    const [a, b] = kePersen(wx, wz); return a > 1 && a < 99 && b > 1 && b < 99 && !LANGKAH[T.peta]?.(a, b, true) && !(P.air != null && P.tinggi(wx, wz) <= P.air + .05);
  };
  if (ruangan) { const [x0, x1, z0, z1] = P.kotak; G.position.set((x0 + x1) / 2 + T.x, .02, (z0 + z1) / 2 + T.y + (z1 - z0) * .16); }
  else {
    /* tempat paling lapang di dekat T: tidak ada petak terhalang, dan sesedikit mungkin hiasan setinggi badan (roda gigi, rel, pagar kecil) yang menutupi pandangan */
    const m = P.grup.children[0], v = m.geometry.attributes.position, ix = m.geometry.index.array, sk = m.scale.x, tinggi = new Map();
    for (let i = 0; i < ix.length; i += 3) {   // puncak benda per petak 1 satuan (kotak tiap segitiga)
      const t = [ix[i], ix[i + 1], ix[i + 2]], X = t.map(j => v.getX(j) * sk), Z = t.map(j => v.getZ(j) * sk), x0 = Math.round(Math.min(...X)), x1 = Math.round(Math.max(...X)), z0 = Math.round(Math.min(...Z)), z1 = Math.round(Math.max(...Z)), y = Math.max(...t.map(j => v.getY(j) * sk));
      if (y < -1 || x1 - x0 > 12 || z1 - z0 > 12) continue;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = x + "," + z; if (!(tinggi.get(k) >= y)) tinggi.set(k, y); }
    }
    const nilai = (x, y) => { const [cx, cz] = dariPersen(x, y), alas = P.tinggi(cx, cz); let n = 0; for (let dx = -6; dx <= 6; dx++) for (let dz = -5; dz <= 8; dz++) { if (!injak(cx + dx, cz + dz)) n += dz > 4 ? 1 : 100; else if (tinggi.get(Math.round(cx + dx) + "," + Math.round(cz + dz)) > alas + .6) n++; } return n; };
    let terbaik = [nilai(T.x, T.y), T.x, T.y];
    for (let r = 2; r <= 26 && terbaik[0] > 3; r += 2) for (let k = 0; k < 16; k++) { const x = T.x + Math.cos(k * Math.PI / 8) * r, y = T.y + Math.sin(k * Math.PI / 8) * r, n = nilai(x, y) + r * .1; if (n < terbaik[0]) terbaik = [n, x, y]; }
    const [cx, cz] = dariPersen(terbaik[1], terbaik[2]); G.position.set(cx, P.tinggi(cx, cz) + .03, cz);
  }
  /* gedung punya lantai dan penghalang sendiri, dalam koordinat gedung (B); G = tempat kerja, dipindah antar stasiun */
  const B = new THREE.Group(), halang = [], BADAN = .4;
  let gedung = null;
  const diKotak = (x, z, [x0, z0, x1, z1], r = 0) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
  const boleh = (x, z) => {
    if (!gedung) return injak(G.position.x + x, G.position.z + z);
    const u = G.position.x - B.position.x + x, w = G.position.z - B.position.z + z;
    return diKotak(u, w, gedung.batas) && !halang.some(h => diKotak(u, w, h, BADAN));
  };
  const bebas = (x, z) => { if (boleh(x, z)) return [x, z]; for (let r = .5; r < 14; r += .5) for (let k = 0; k < 20; k++) { const u = x + Math.cos(k / 20 * Math.PI * 2) * r, v = z + Math.sin(k / 20 * Math.PI * 2) * r; if (boleh(u, v)) return [u, v]; } return [0, 0]; };
  S.scene.add(G); S.titikKonfeti = G.position.clone().add(V(0, 4, 0)).toArray();
  S.tiap(() => W.ikut(G.position));

  const SK = .95, diam = (o) => { o.kanan.ke(-52, 118, 14); o.kiri.ke(52, 118, 14); };
  const [aku, bos] = [await S.orang(SERAGAM(S.info.kar, T.baju)), await S.orang(SERAGAM(PELATIH[slug] || orang("light", "#2b2b2b"), T.baju), true)]; if (!S.hidup()) return;
  /* rambut di atas tepi helm tidak digambar, supaya tidak menembus helm */
  const pangkas = (o) => { const batas = { value: (3.08 + (T.caping ? .2 : .12)) * 100 }; for (const m of o.dalam.children) if (m.isMesh && (m.name === "rambut" || m.name === "poni")) { m.updateMatrix(); const lama = m.material.onBeforeCompile, uM = { value: m.matrix }; m.material.onBeforeCompile = (s, r) => { lama.call(m.material, s, r); s.uniforms.uM = uM; s.uniforms.uBatas = batas; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uM;\nvarying float vTinggi;").replace("#include <project_vertex>", "vTinggi = (uM * vec4(transformed, 1.)).y;\n#include <project_vertex>"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uBatas;\nvarying float vTinggi;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vTinggi > uBatas) discard;"); }; m.material.customProgramCacheKey = () => "latih-pangkas"; m.material.needsUpdate = true; } };
  /* alat pelindung di kepala sesuai bidang */
  const pelindung = (o) => {
    const g = new THREE.Group(), w = cat(T.helm || "#ffffff", .4, { clearcoat: .7 });
    if (T.caping) g.add(tabung(.12, 1.25, .5, w, 0, .42, 0), tabung(1.27, 1.27, .05, cat("#b98a45", .8), 0, .18, 0));
    else if (T.kerudung) g.add(new THREE.Mesh(new THREE.SphereGeometry(.72, 24, 12, 0, 7, 0, 1.35), w), tabung(.72, .72, .1, cat("#3a63c8", .6), 0, .18, 0));
    else g.add(new THREE.Mesh(new THREE.SphereGeometry(.7, 24, 12, 0, 7, 0, 1.45), w), tabung(.76, .78, .05, w, 0, .08, .06));
    if (T.helm) { g.position.set(0, 3.08, 0); o.grup.add(g); }
    if (T.rompi) o.grup.add(tabung(.42, .5, .8, cat(T.rompi, .6, { transparent: true, opacity: .75 }), 0, 1.45, 0));
  };
  for (const o of [aku, bos]) { o.grup.scale.setScalar(SK); diam(o); G.add(o.grup); pelindung(o); if (T.helm) pangkas(o); }
  const BOS = [-1.75, 0], AKU = [1.45, .7];
  bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .45; aku.grup.position.set(AKU[0], 0, AKU[1]); aku.grup.rotation.y = -.35;
  /* ---------- gedung ---------- */
  if (peta) {
    try {
      const halangi = (x0, z0, x1, z1) => halang.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
      const alatBangun = {
        S, THREE, G: B, aku, bos, kotak, tabung, cat, kanvas, furi, tulisJa,
        halang: halangi,
        lantai: (x0, z0, x1, z1, warna = "#d8b98a", y = 0) => { const m = kotak(x1 - x0, .2, z1 - z0, cat(warna, .85), (x0 + x1) / 2, y - .1, (z0 + z1) / 2, 0, 0, 0, .02); m.receiveShadow = true; B.add(m); return m; },
        /* tembok lurus dari (x0, z0) ke (x1, z1), sejajar sumbu; pintu = sisakan celah ≥ 2 */
        tembok(x0, z0, x1, z1, { tinggi = 1.1, warna = "#f3ead8", tebal = .3 } = {}) {
          const w = Math.abs(x1 - x0) || tebal, d = Math.abs(z1 - z0) || tebal, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, m = kotak(w, tinggi, d, cat(warna, .8), cx, tinggi / 2, cz, 0, 0, 0, .04);
          B.add(m); halangi(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2); return m;
        },
        /* perabot di (x, z); lebar × dalam = tapak yang tidak bisa ditembus (0 = hiasan) */
        benda(o, x, z, lebar = 0, dalam = 0, y = 0) { o.position.set(x, y, z); B.add(o); if (lebar && dalam) halangi(x - lebar / 2, z - dalam / 2, x + lebar / 2, z + dalam / 2); return o; },
        /* papan nama Jepang berfurigana */
        papan(jp, x, z, y = 2.4, lebar = 2.6) {
          const k = kanvas(512, 160, (c) => { c.fillStyle = "#fff"; c.strokeStyle = "#1e5aa8"; c.lineWidth = 10; c.beginPath(); c.roundRect(6, 6, 500, 148, 30); c.fill(); c.stroke(); tulisJa(c, jp, 256, 112, Math.min(68, 460 / Math.max(1, polos(jp).length)), "#10264a"); });
          const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, lebar * 160 / 512), new THREE.MeshBasicMaterial({ map: k.tex, transparent: true, toneMapped: false })); m.position.set(x, y, z); B.add(m); return m;
        },
      };
      const h = await peta.bangun(alatBangun) || {}; if (!S.hidup()) return;
      for (const q of h.penghalang || []) halang.push(q);
      gedung = { batas: [-20, -14, 20, 14], tutup: [], ...h };
      /* gedung berdiri di laut di selatan pulau, pulaunya jadi latar */
      B.position.set(0, Math.max(0, P.air ?? 0) + .25, dariPersen(50, 0)[1] - gedung.batas[1] + 4); S.scene.add(B);
      const awal = peta.STASIUN[hari.adegan.find(a => typeof a.di === "string").di] || Object.values(peta.STASIUN)[0];
      G.position.set(B.position.x + awal[0], B.position.y + .01, B.position.z + awal[1]); S.titikKonfeti = G.position.clone().add(V(0, 4, 0)).toArray();
      const m = gedung.mulai || [awal[0] + AKU[0], awal[1] + AKU[1]]; aku.grup.position.set(m[0] - awal[0], 0, m[1] - awal[1]);
      /* atap & tembok depan disembunyikan selama pemain di dalam */
      S.tiap(() => { const u = G.position.x - B.position.x + aku.grup.position.x, w = G.position.z - B.position.z + aku.grup.position.z; for (const t of gedung.tutup) { const ada = !diKotak(u, w, t.kotak); for (const o of t.objek) o.visible = ada; } });
    } catch (e) { console.warn("latih-peta/" + slug + ":", e); B.removeFromParent(); gedung = null; halang.length = 0; }
  }
  /* lantai kerja */
  if (!gedung) G.add(tabung(5.8, 5.8, .04, cat("#3a63c8", .9, { transparent: true, opacity: .13 }), 0, 0, -.5), donat(5.8, .06, cat("#ffffff", .7), 0, .03, -.5));

  /* ---------- kamera ---------- */
  S.kam.fov = 44; S.kam.updateProjectionMatrix();
  const SUDUT = {
    lebar: [[0, 1.7, -.6], [0, .5, 1], 8.2, 5.4], dua: [[-.1, 2, .2], [0, .28, 1], 6, 4],
    pelatih: [[BOS[0] + .2, 2.5, BOS[1]], [.42, .18, 1], 3.1, 3], aku: [[AKU[0] - .1, 2.4, AKU[1]], [-.36, .18, 1], 3.1, 3],
    meja: [[0, 1.5, -.9], [0, .62, 1], 8, 5.4], jauh: [[0, 1.2, -1], [0, .85, 1], 10.8, 8],
  };
  const shot = (n, langsung) => { const [c, d, w, h] = SUDUT[n]; S.bingkai([G.position.x + c[0], G.position.y + c[1], G.position.z + c[2]], d, w, h, langsung); };
  shot("lebar", 1.5);

  /* ---------- gerak ---------- */
  let fase = 0;
  const jalanLurus = (o, x, z, v, bawa) => new Promise(ok => {
    const no = o.no = (o.no || 0) + 1, h = S.tiap((dt) => {
      if (o.no !== no) { h(); ok(); return; }
      const p = o.grup.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
      if (d < .1) { o.R.langkah(0); if (!bawa) diam(o); h(); ok(); return; }
      const n = Math.min(d, v * dt); p.x += dx / d * n; p.z += dz / d * n;
      let e = Math.atan2(dx, dz) - o.grup.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); o.grup.rotation.y += e * Math.min(1, dt * 14);
      fase += dt * 12; const s = Math.sin(fase); o.R.langkah(s * .6);
      if (!bawa) { o.kanan.ke(-50, 132 + s * 6, s * 40); o.kiri.ke(50, 132 - s * 6, -s * 40); }
    });
  });
  /* di dalam gedung, jalan otomatis memutari tembok & perabot */
  const jalan = async (o, x, z, v = 5.5, bawa = false) => {
    const no = o.urutJalan = (o.urutJalan || 0) + 1, p = o.grup.position, n = gedung ? Math.ceil(Math.hypot(x - p.x, z - p.z) / .3) : 0;
    const buntu = n > 1 && boleh(x, z) && Array.from({ length: n - 1 }, (_, i) => (i + 1) / n).some(t => !boleh(campur(p.x, x, t), campur(p.z, z, t)));
    for (const [u, w] of buntu ? cariJalan(p, [x, z]) : [[x, z]]) { if (o.urutJalan !== no) return; await jalanLurus(o, u, w, v, bawa); }
  };
  const hadap = (o, ry) => S.gerak(220, (t) => { o.grup.rotation.y = campur(o.grup.rotation.y, ry, t); });
  const bungkuk = (o, sudut = .5, ms = 700) => S.gerak(ms, (t) => { o.bungkuk(Math.sin(t * Math.PI) * sudut); }).then(() => o.bungkuk(0));
  let bicaraSampai = 0;
  S.tiap((dt, t) => { bos.kepala(Math.sin(t * .8) * .08, t < bicaraSampai ? Math.sin(t * 11) * .09 : 0); aku.kepala(Math.sin(t * .6) * .06, 0); });
  const ucapBos = (jp) => { bicaraSampai = S.t + Math.min(4, polos(jp).length * .17); ucapkan(jp); bos.kanan.ke(-22, 240, 62); S.nanti(1100, () => bos.kanan.ke(-52, 118, 14)); };
  const sorak = (o) => { o.kanan.ke(-34, 325, 30); o.kiri.ke(34, 325, 30); S.gerak(600, (t) => { o.grup.position.y = Math.abs(Math.sin(t * Math.PI * 2)) * .5; }).then(() => { o.grup.position.y = 0; diam(o); }); };
  const geleng = () => S.gerak(700, (t) => { bos.grup.rotation.y = .45 + Math.sin(t * Math.PI * 5) * .22 * (1 - t); });

  /* ---------- antarmuka ---------- */
  const pelatih = hari.adegan.find(a => a.t === "cerita")?.siapa || "指導員[しどういん]";
  const dialog = (jp, id, nama = pelatih) => S.kata(`<small>${ja(nama)}</small><div style="font-size:18px;line-height:1.9">「${ja(jp)}」</div><small>${esc(id)}</small>`);
  const tekan = (daftar) => new Promise(ok => S.tombol(daftar.map(([id, n, k, utama, fn]) => [id, n, k, { utama, turun: () => { if (fn) fn(); else { S.tombol(); ok(id); } } }])));
  const lanjut = async (jp, label = "次へ ▶", ket = "Lanjut") => { await tekan([...(jp ? [["ulang", "🔊", "もう一度", false, () => ucapBos(jp)]] : []), ["lanjut", label, ket, true]]); S.sfx("pilih", .4); S.tombol(); };
  /* pilih benda di panggung (ketuk) atau lewat tombol */
  const sinar = new THREE.Raycaster();
  const pilih = (benda, tombol = []) => new Promise(ok => {
    let sudah = false; const selesai = (id) => { if (sudah) return; sudah = true; S.el.removeEventListener("pointerdown", ketuk, true); S.tombol(); ok(id); };
    const ketuk = (e) => { if (e.target !== S.r.domElement) return; const q = S.r.domElement.getBoundingClientRect(); sinar.setFromCamera(new THREE.Vector2((e.clientX - q.left) / q.width * 2 - 1, -(e.clientY - q.top) / q.height * 2 + 1), S.kam); let id = null, jarak = 1e9; for (const [o, i] of benda) { const h = o.visible && sinar.intersectObject(o, true)[0]; if (h && h.distance < jarak) { jarak = h.distance; id = i; } } if (id != null) selesai(id); };
    S.el.addEventListener("pointerdown", ketuk, true); S.lepas(() => S.el.removeEventListener("pointerdown", ketuk, true));
    S.tombol(tombol.map(([id, n, k]) => [String(id), n, k, { turun: () => selesai(id) }]));
  });
  let salah = 0;
  const benar = (kata = "はい、いいです！") => { S.sfx("benar"); S.pop(kata); };
  const keliru = (kata = "ちがいます") => { salah++; S.sfx("salah"); S.pop(kata); geleng(); };
  const bersih = []; const taruh = (o, induk = G) => { induk.add(o); bersih.push(o); return o; };
  const kosongkan = () => { for (const o of bersih.splice(0)) o.removeFromParent(); };
  const kosakata = new Map();

  /* ---------- angkat satu benda dan bawa ---------- */
  const angkutKe = async (benda, ke, tinggi = 0) => {
    const b = benda.position; await jalan(aku, b.x, b.z + .95); await hadap(aku, Math.PI);
    aku.kanan.ke(-26, 110, 80); aku.kiri.ke(26, 110, 80); await S.gerak(260, (t) => aku.bungkuk(t * .55));
    const asal = b.clone(); aku.kanan.ke(-26, 168, 72); aku.kiri.ke(26, 168, 72);
    const ikut = S.tiap(() => benda.position.set(aku.grup.position.x + Math.sin(aku.grup.rotation.y) * .75, 1.15, aku.grup.position.z + Math.cos(aku.grup.rotation.y) * .75));
    await S.gerak(300, (t) => aku.bungkuk((1 - t) * .55)); S.bunyi.don(.25);
    await jalan(aku, ke[0], ke[2] + 1, 5, true); await hadap(aku, Math.PI); ikut();
    const dari = benda.position.clone(); await S.gerak(320, (t) => { benda.position.lerpVectors(dari, V(ke[0], ke[1] + tinggi, ke[2]), t); aku.bungkuk(Math.sin(t * Math.PI) * .4); }); aku.bungkuk(0); diam(aku); S.bunyi.desis(.08, 600, .12);
    return asal;
  };

  /* ================= berjalan sendiri: ketuk tanah, tombol arah, atau papan ketik ================= */
  const sementara = taruhTetap();
  function taruhTetap() { const g = new THREE.Group(); G.add(g); return g; }
  /* jalan memutari gedung: pencarian lebar di kisi 0,5 satuan */
  const cariJalan = (dari, ke) => {
    const U = .5, [x0, z0, x1, z1] = gedung ? gedung.batas.map((v, i) => v - (i % 2 ? G.position.z - B.position.z : G.position.x - B.position.x)) : [-14, -14, 14, 14];
    const OX = -Math.floor(x0 / U), OZ = -Math.floor(z0 / U), NX = OX + Math.ceil(x1 / U) + 1, NZ = OZ + Math.ceil(z1 / U) + 1, sel = (x, z) => [jepit(Math.round(x / U) + OX, 0, NX - 1), jepit(Math.round(z / U) + OZ, 0, NZ - 1)];
    const bisa = (x, z) => boleh((x - OX) * U, (z - OZ) * U);
    const [ax, az] = sel(dari.x, dari.z), [bx, bz] = sel(ke[0], ke[1]), asal = new Int32Array(NX * NZ).fill(-1), q = [az * NX + ax]; asal[q[0]] = q[0];
    for (let h = 0; h < q.length && asal[bz * NX + bx] < 0; h++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const px = q[h] % NX, pz = q[h] / NX | 0, x = px + i, z = pz + j, n = z * NX + x; if (x >= 0 && z >= 0 && x < NX && z < NZ && asal[n] < 0 && bisa(x, z) && (!gedung || !(i && j) || (bisa(x, pz) && bisa(px, z)))) { asal[n] = q[h]; q.push(n); } }
    const hasil = [ke]; let c = bz * NX + bx; if (asal[c] < 0) return hasil;
    for (c = asal[c]; c !== q[0]; c = asal[c]) hasil.unshift([(c % NX - OX) * U, ((c / NX | 0) - OZ) * U]);
    return hasil;
  };
  const ARAH = [["l", "◀", "左[ひだり]", "ArrowLeft", "a"], ["u", "▲", "前[まえ]", "ArrowUp", "w"], ["d", "▼", "後[うし]ろ", "ArrowDown", "s"], ["r", "▶", "右[みぎ]", "ArrowRight", "d"]];
  let papanArah = null;   // tombol panah / WASD, hanya selagi pemain berjalan
  S.kunciTombol(Object.fromEntries(ARAH.flatMap(([id, , , k1, k2]) => [k1, k2].map(k => [k, (b) => papanArah?.(id, b)]))));
  /* pemain digerakkan sampai cek(posisi) tidak null. benda = [[objek3d, [x, z]]] yang boleh diketuk untuk didatangi; ikut() dipanggil tiap bingkai */
  const gerakBebas = (cek, { benda = [], ikut, bawa = false } = {}) => new Promise(ok => {
    aku.no = (aku.no || 0) + 1; const dir = {}; let rute = [];
    S.tombol(ARAH.map(([id, n, k]) => [id, n, ja(k), { turun: () => { dir[id] = 1; rute = []; }, naik: () => { dir[id] = 0; } }]));
    for (const b of S.el.querySelectorAll(".mn-tombol button")) { b.style.minWidth = "70px"; b.style.padding = "6px 8px"; }
    papanArah = (id, b) => { dir[id] = b ? 1 : 0; rute = []; };
    const ketuk = (e) => {
      if (e.target !== S.r.domElement) return; const sinarnya = S.sinar(e); sinar.ray.copy(sinarnya); sinar.camera = S.kam;
      const kena = benda.find(([o]) => o.visible && sinar.intersectObject(o, true)[0]);
      const t = kena ? kena[1] : (() => { const v = sinarnya.intersectPlane(new THREE.Plane(V(0, 1, 0), -G.position.y), V()); return v && [v.x - G.position.x, v.z - G.position.z]; })();
      if (t) rute = cariJalan(aku.grup.position, bebas(...t));
    };
    S.el.addEventListener("pointerdown", ketuk, true);
    const lepas = () => { papanArah = null; S.el.removeEventListener("pointerdown", ketuk, true); };
    S.lepas(lepas);
    const p = aku.grup.position, h = S.tiap((dt) => {
      let dx = (dir.r || 0) - (dir.l || 0), dz = (dir.d || 0) - (dir.u || 0), d = Math.hypot(dx, dz), jarak = 5 * dt;
      if (!d && rute.length) { dx = rute[0][0] - p.x; dz = rute[0][1] - p.z; d = Math.hypot(dx, dz); if (d <= jarak) { jarak = d; rute.shift(); } }
      if (d > .001) {
        const nx = p.x + dx / d * jarak, nz = p.z + dz / d * jarak;
        if (boleh(nx, nz)) { p.x = nx; p.z = nz; } else if (boleh(nx, p.z)) p.x = nx; else if (boleh(p.x, nz)) p.z = nz;
        let e = Math.atan2(dx, dz) - aku.grup.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); aku.grup.rotation.y += e * Math.min(1, dt * 14);
        fase += dt * 12; const s = Math.sin(fase); aku.R.langkah(s * .6); if (!bawa) { aku.kanan.ke(-50, 132 + s * 6, s * 40); aku.kiri.ke(50, 132 - s * 6, -s * 40); }
      } else { aku.R.langkah(0); if (!bawa) diam(aku); }
      ikut?.();
      S.bingkai([G.position.x + p.x, G.position.y + 1.4, G.position.z + p.z - .6], [0, .95, 1], 8.5, 7.5);
      const hasil = cek(p); if (hasil != null) { h(); lepas(); aku.R.langkah(0); if (!bawa) diam(aku); S.tombol(); ok(hasil); }
    });
  });
  const penanda = (x, z, warna = "#ffd23f", r = .75) => { const g = new THREE.Group(), m = cat(warna, .4, { emissive: warna, emissiveIntensity: .35 }), panah = tabung(.34, 0, .6, m, 0, 2.2, 0); g.add(donat(r, .08, m, 0, .08, 0), panah); g.position.set(x, 0, z); sementara.add(g); const h = S.tiap((dt, t) => { if (!g.parent) return h(); panah.position.y = 2.2 + Math.sin(t * 4) * .2; }); return g; };
  const dekatKe = (p, x, z, r = .8) => Math.hypot(p.x - x, p.z - z) < r;
  const pergi = async (x, z, jp = "ここへ来[き]てください。", bawaan = {}) => {
    const [tx, tz] = bebas(x, z), t = penanda(tx, tz);
    S.kata(`👣 「${ja(jp)}」<br><small>Ketuk tanah atau pakai tombol arah.</small>`); ucapkan(jp); S.tuju = V(G.position.x + tx, G.position.y, G.position.z + tz);
    await gerakBebas((p) => dekatKe(p, tx, tz) ? true : null, bawaan);
    t.removeFromParent(); S.tuju = null; S.kata(); S.sfx("pilih", .5);
  };

  /* ================= mekanik umum (ctx, docs/latih-aksi.md) ================= */
  const dunia3 = (o) => o.getWorldPosition(V());
  const diLayar = (o, e) => { const k = S.r.domElement.getBoundingClientRect(), [x, y] = S.layar(dunia3(o)); return Math.hypot(e.clientX - k.left - x, e.clientY - k.top - y); };
  /* sentuhan jari di panggung; kembalian: fungsi pelepas */
  const jari = (turun, geser, naik) => {
    let id = null, lx = 0, ly = 0;
    const a = (e) => { if (e.target !== S.r.domElement || id != null) return; e.preventDefault(); id = e.pointerId; lx = e.clientX; ly = e.clientY; try { S.r.domElement.setPointerCapture(id); } catch (x) {} turun?.(e); };
    const b = (e) => { if (e.pointerId !== id) return; const d = Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; geser?.(e, d); };
    const c = (e) => { if (e.pointerId !== id) return; id = null; naik?.(e); };
    const pasang = [["pointerdown", a], ["pointermove", b], ["pointerup", c], ["pointercancel", c]];   // di panggungnya sendiri: main-mesin menahan peristiwa supaya tidak sampai ke window
    for (const [j, f] of pasang) S.el.addEventListener(j, f, true);
    const lepas = () => { for (const [j, f] of pasang) S.el.removeEventListener(j, f, true); };
    S.lepas(lepas); return lepas;
  };
  /* satu kali tarik salah satu benda; selesai saat jari diangkat */
  const tarik = (daftar) => new Promise(ok => {
    let o = null, awal = null; const bidang = new THREE.Plane(V(0, 1, 0), 0);
    const lepas = jari((e) => { const d = daftar.filter(x => x.visible).map(x => [diLayar(x, e), x]).sort((a, b) => a[0] - b[0])[0]; if (!d || d[0] > 80) return; o = d[1]; awal = o.position.clone(); bidang.constant = -dunia3(o).y; S.sfx("pilih", .4); },
      (e) => { if (!o) return; const v = S.sinar(e).intersectPlane(bidang, V()); if (v) { o.parent.worldToLocal(v); o.position.set(v.x, awal.y + .25, v.z); } },
      () => { if (!o) return; lepas(); o.position.y = awal.y; ok({ o, awal }); });
  });
  const titikDi = (t, y) => Array.isArray(t) ? V(t[0], y, t[1]) : t.isObject3D ? t.position.clone() : t.clone();
  const balik = (o, ke) => { const d = o.position.clone(); return S.gerak(260, (t) => o.position.lerpVectors(d, ke, t)); };
  const seret = async (benda, tujuan, { radius = 1 } = {}) => {
    const ke = titikDi(tujuan, benda.position.y), t = penanda(ke.x, ke.z, "#3ddc84", radius);
    while (S.hidup()) {
      const { o, awal } = await tarik([benda]);
      if (Math.hypot(o.position.x - ke.x, o.position.z - ke.z) < radius) { await balik(o, ke); break; }
      if (o.position.distanceTo(awal) > .4) keliru(); await balik(o, awal);
    }
    t.removeFromParent(); benar();
  };
  const pilah = async (benda, wadah, { radius = 1.2 } = {}) => {
    const sisa = new Set(benda);
    while (sisa.size && S.hidup()) {
      const { o, awal } = await tarik([...sisa]);
      const j = wadah.map((w, i) => [Math.hypot(o.position.x - w.position.x, o.position.z - w.position.z), i]).sort((a, b) => a[0] - b[0])[0];
      if (j && j[0] < radius && j[1] === o.userData.wadah) { sisa.delete(o); await balik(o, wadah[j[1]].position.clone().setY(awal.y)); benar(); }
      else { if (j && j[0] < radius) keliru(); await balik(o, awal); }
    }
  };
  const usap = async (area, persen = .8) => {
    let x, y, z, w, d, tegak = false;
    if (Array.isArray(area)) { [x, z, w, d] = area; y = .08; }
    else { area.updateWorldMatrix(true, true); const k = new THREE.Box3().setFromObject(area), u = k.getSize(V()), c = k.getCenter(V()).sub(G.position); tegak = u.y > u.z; x = c.x; w = u.x; if (tegak) { y = c.y; d = u.y; z = c.z + u.z / 2 + .05; } else { y = k.max.y - G.position.y + .05; z = c.z; d = u.z; } }
    const N = 14, bahan = new THREE.MeshBasicMaterial({ color: "#6b4a2c", transparent: true, opacity: .85, depthWrite: false });
    const noda = Array.from({ length: N }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(Math.max(.2, Math.min(.4, Math.min(w, d) * .16)), 14), bahan.clone()), kx = (i % 5 + .2 + Math.random() * .6) / 5 - .5, ky = ((i / 5 | 0) + .2 + Math.random() * .6) / 3 - .5; if (!tegak) m.rotation.x = -Math.PI / 2; m.position.set(x + kx * w, tegak ? y + ky * d : y + i * .001, tegak ? z : z + ky * d); m.userData.sisa = 1; m.renderOrder = 2; sementara.add(m); return m; });
    S.el.querySelector(".mn-kata").insertAdjacentHTML("beforeend", "<small class=\"mn-petunjuk\"><br>👆 Gosok dengan jari sampai bersih.</small>");
    await new Promise(ok => {
      let bersih = 0; S.ukur(0, [persen, 1]);
      const gosok = (e, jauh) => { for (const m of noda) { if (!m.parent || diLayar(m, e) > 34) continue; m.userData.sisa -= Math.max(jauh, 6) / 90; m.material.opacity = .85 * Math.max(0, m.userData.sisa); if (m.userData.sisa <= 0) { m.removeFromParent(); bersih++; S.sfx("pilih", .3); } } aku.kanan.ke(-22 + Math.sin(S.t * 18) * 16, 200, 82); S.ukur(bersih / N, [persen, 1]); if (bersih / N >= persen) { lepas(); ok(); } };
      const lepas = jari((e) => gosok(e, 6), gosok, () => diam(aku));
    });
    for (const m of noda) m.removeFromParent(); S.el.querySelector(".mn-petunjuk")?.remove(); S.ukur(); diam(aku); benar("きれい！");
  };
  const tahanIsi = async (label, detik = 2) => {
    let isi = 0, ditekan = false;
    await new Promise(ok => {
      S.tombol([["tahan", `👉 ${ja(label)}`, "Tahan sampai penuh", { utama: true, turun: () => { ditekan = true; aku.kanan.ke(-22, 230, 85); }, naik: () => { ditekan = false; diam(aku); } }]]);
      const h = S.tiap((dt) => { isi = jepit(isi + (ditekan ? dt : -dt * 1.5) / detik); S.ukur(isi); if (ditekan) aku.kanan.ke(-22 + Math.sin(S.t * 14) * 12, 225, 85); if (isi >= 1) { h(); ok(); } });
    });
    S.tombol(); S.ukur(); S.tekan.tahan = false; diam(aku); benar("よし！");
  };
  const putar = async (benda, putaran = 2, { sumbu = "y", arah = 0 } = {}) => {
    S.el.querySelector(".mn-kata").insertAdjacentHTML("beforeend", `<small class="mn-petunjuk"><br>👆 Putar dengan jari melingkar${arah ? (arah > 0 ? " searah jarum jam ↻" : " berlawanan jarum jam ↺") : ""}.</small>`);
    const target = putaran * Math.PI * 2; let jumlah = 0, salahArah = 0, lalu = null;
    const sudut = (e) => { const k = S.r.domElement.getBoundingClientRect(), [x, y] = S.layar(dunia3(benda)); return Math.atan2(e.clientY - k.top - y, e.clientX - k.left - x); };
    await new Promise(ok => {
      S.ukur(0);
      const lepas = jari((e) => { lalu = sudut(e); }, (e) => {
        const s = sudut(e); let d = s - lalu; d = Math.atan2(Math.sin(d), Math.cos(d)); lalu = s;
        if (arah && d * arah < 0) { salahArah += Math.abs(d); if (salahArah > 1.5) { salahArah = 0; keliru(); } return; }
        jumlah += d; benda.rotation[sumbu] -= d; const n = Math.abs(jumlah) / target; S.ukur(n); if (n >= 1) { lepas(); ok(); }
      });
    });
    S.el.querySelector(".mn-petunjuk")?.remove(); S.ukur(); benar();
  };
  const waktu = async (label, zona = [.4, .62], { cepat = .8 } = {}) => {
    let v = 0;
    await new Promise(ok => {
      const h = S.tiap((dt) => { v = (v + dt * cepat) % 2; S.ukur(0, zona, v > 1 ? 2 - v : v); });
      S.tombol([["pas", `⏱️ ${ja(label)}`, "Tekan saat jarum di zona hijau", { utama: true, turun: () => { const j = v > 1 ? 2 - v : v; if (j >= zona[0] && j <= zona[1]) { h(); ok(); } else keliru(); } }]]);
    });
    S.tombol(); S.ukur(); S.tekan.pas = false; benar();
  };
  const depan = (jauh = .75) => [aku.grup.position.x + Math.sin(aku.grup.rotation.y) * jauh, aku.grup.position.z + Math.cos(aku.grup.rotation.y) * jauh];
  const bawa = async (benda, x, z) => {
    const y0 = benda.position.y, nama = S.el.querySelector(".mn-kata").innerHTML;
    await pergi(benda.position.x, benda.position.z + .8, "取[と]りに行[い]ってください。", { benda: [[benda, [benda.position.x, benda.position.z + .8]]] });
    await hadap(aku, Math.PI); await S.gerak(260, (t) => aku.bungkuk(t * .55)); aku.kanan.ke(-26, 168, 72); aku.kiri.ke(26, 168, 72);
    const ikut = () => { const [u, v] = depan(); benda.position.set(u, 1.15, v); };
    await S.gerak(260, (t) => { aku.bungkuk((1 - t) * .55); }); ikut(); S.bunyi.don(.25); if (nama) S.kata(nama);
    await pergi(x, z + .8, "運[はこ]んでください。", { ikut, bawa: true });
    await hadap(aku, Math.PI); const dari = benda.position.clone(); await S.gerak(320, (t) => { benda.position.lerpVectors(dari, V(x, y0, z), t); aku.bungkuk(Math.sin(t * Math.PI) * .4); });
    aku.bungkuk(0); diam(aku); benar();
  };
  const periksa = async (daftar, cacat) => {
    const salahnya = new Set(cacat.map(c => typeof c === "number" ? c : daftar.indexOf(c))), ketemu = new Set();
    while (ketemu.size < salahnya.size && S.hidup()) {
      const i = await pilih(daftar.map((o, i) => [o, i]).filter(([, i]) => !ketemu.has(i)), daftar.map((_, i) => [i, "①②③④⑤⑥⑦⑧⑨⑩"[i] || String(i + 1), ""]).filter(([i]) => !ketemu.has(i)));
      if (!salahnya.has(i)) { keliru(); continue; }
      ketemu.add(i); const p = daftar[i].position, r = penanda(p.x, p.z, "#ff5a5a", .6); r.position.y = p.y; benar("みつけた！");
    }
  };
  const jalur = async (titik, jp = "順番[じゅんばん]に回[まわ]ってください。") => {
    const T3 = titik.map(([x, z]) => bebas(x, z)), tanda = T3.map(([x, z]) => donat(.35, .07, cat("#ffffff", .7), x, .06, z)); sementara.add(...tanda);
    for (let i = 0; i < T3.length && S.hidup(); i++) { await pergi(...T3[i], `${jp}`); tanda[i].removeFromParent(); S.pop(`${i + 1}/${T3.length}`); }
    benar();
  };

  /* ================= adegan ================= */
  const sedikit = (s, jawab) => { if (s.length <= 4) return s; const lain = acak(s.filter((x) => x !== jawab)).slice(0, 3); return s.filter((x) => x === jawab || lain.includes(x)); };   // paling banyak 4 tombol supaya adegan tidak tertutup
  const ADEGAN = {
    async cerita(a, i) {
      const awal = i === 0, akhir = i === hari.adegan.length - 1;
      if (awal) { if (!gedung) { const [sx, sz] = bebas(6.5, 3.5); aku.grup.position.set(sx, 0, sz); } await pergi(...AKU, "指導員[しどういん]のところへ行[い]ってください。"); await jalan(aku, ...AKU); shot("lebar"); await hadap(aku, -.9); await hadap(bos, 1); bungkuk(aku, .55, 900); await bungkuk(bos, .35, 900); bos.grup.rotation.y = .45; aku.grup.rotation.y = -.35; }
      shot("pelatih"); dialog(a.jp, a.id, a.siapa); ucapBos(a.jp); await lanjut(a.jp);
      if (akhir) { shot("dua"); S.konfeti(S.titikKonfeti); sorak(aku); dialog("お疲[つか]れ様[さま]でした。", "Terima kasih atas kerja kerasmu.", a.siapa); ucapBos("お疲[つか]れ様[さま]でした。"); await lanjut("お疲[つか]れ様[さま]でした。"); await bungkuk(aku, .6, 900); }
    },
    async alat(a) {
      const n = a.daftar.length, atas = Math.ceil(n / 2);
      const K = a.daftar.map(([ikon, jp, arti], i) => { const s = kartu(ikon, jp), b = i < atas ? 0 : 1, kol = b ? i - atas : i, jml = b ? n - atas : atas; s.position.set((kol - (jml - 1) / 2) * 1.45, b ? 1.3 : 2.85, -2.6 + b * .5); s.userData.rumah = s.position.clone(); s.visible = false; kosakata.set(jp, arti); s.visible = true; return taruh(s); });
      aku.grup.position.set(2.7, 0, 1.2); bos.grup.position.set(-2.7, 0, .2);
      shot("meja"); dialog("道具[どうぐ]の名前[なまえ]を覚[おぼ]えてください。", "Hafalkan nama alat dan istilahnya."); ucapBos("道具[どうぐ]の名前[なまえ]を覚[おぼ]えてください。"); await lanjut();
      for (let i = 0; i < n; i++) {
        const [ikon, jp, arti, fungsi] = a.daftar[i], s = K[i], dari = s.userData.rumah, ke = V(0, 2.3, .6);
        s.visible = true; S.bunyi.nada(520 + i * 60, .15); await S.gerak(380, (t) => { s.position.lerpVectors(dari, ke, t); s.scale.setScalar(1.35 + t * .9); });
        S.kata(`<div style="font-size:21px;line-height:1.9"><b>${ja(jp)}</b></div>${esc(arti)}<br><small>${esc(fungsi)}</small>`); ucapBos(jp);
        await lanjut(jp, "次へ ▶", `${i + 1}/${n}`);
        await S.gerak(300, (t) => { s.position.lerpVectors(ke, dari, t); s.scale.setScalar(2.25 - t * .9); });
      }
      /* perintah lisan: ambil benda yang disebut; tulisannya disembunyikan */
      for (const s of K) s.userData.lukis(false);
      let lalu = -1;
      for (let r = 0; r < 3 && S.hidup(); r++) {
        let i; do i = Math.random() * n | 0; while (i === lalu); lalu = i;
        const jp = a.daftar[i][1], suruh = `${jp}を指[さ]してください。`;
        const tanya = () => { dialog(suruh, `Ketuk benda yang disebut (${r + 1}/3)`); ucapBos(suruh); };
        tanya();
        for (;;) {
          const j = await pilih(K.map((s, k) => [s, k]), [["ulang", "🔊 もう一度", "Ulangi"], ...a.daftar.map(([ikon], k) => [k, ikon, ""])]);
          if (j === "ulang") { tanya(); continue; }
          S.tombol(); if (j === i) { const s = K[i]; s.userData.lukis(true, "#d9f2dc"); benar(); await jalan(aku, s.position.x * .9, .4); await hadap(aku, Math.PI); aku.kanan.ke(-20, 235, 80); await S.tunggu(900); diam(aku); s.userData.lukis(false); await jalan(aku, 2.7, 1.2); await hadap(aku, -.35); break; }
          keliru(); K[j].userData.lukis(true, "#ffd9d9"); S.kata(`Itu ${ja(a.daftar[j][1])} = ${esc(a.daftar[j][2])}.`); ucapkan(a.daftar[j][1]); await S.tunggu(1500); K[j].userData.lukis(false); tanya();
        }
      }
      kosongkan(); bos.grup.position.set(BOS[0], 0, BOS[1]); aku.grup.position.set(AKU[0], 0, AKU[1]); aku.grup.rotation.y = -.35; bos.grup.rotation.y = .45;
    },
    async aturan(a) {
      const k = kanvas(1024, 1024, () => {}), x = k.x, n = a.daftar.length;
      const lukis = (sampai) => { x.fillStyle = "#fdfdf8"; x.fillRect(0, 0, 1024, 1024); x.fillStyle = "#1f7a4d"; x.fillRect(0, 0, 1024, 150); tulisJa(x, a.judul || "職場[しょくば]のルール", 512, 108, 58, "#fff", 990); let y = 240; const u = n > 3 ? 62 : 74; for (let i = 0; i <= sampai; i++) y += tulisJa(x, `${i + 1}. ${a.daftar[i][0]}`, 512, y, u, i === sampai ? "#c0392b" : "#10264a", 950) + 30; k.tex.needsUpdate = true; };
      const papan = kumpul(kotak(4.5, 4.5, .14, cat("#5a4632", .8), 0, 3, 0), new THREE.Mesh(new THREE.PlaneGeometry(4.25, 4.25), new THREE.MeshBasicMaterial({ map: k.tex, toneMapped: false })), tabung(.09, .09, 1.4, cat("#8a8f96", .5), -1.8, .6, 0), tabung(.09, .09, 1.4, cat("#8a8f96", .5), 1.8, .6, 0));
      papan.children[1].position.set(0, 3, .09); papan.position.set(.3, 0, -2.4); taruh(papan);
      bos.grup.position.set(-2.9, 0, -.6); aku.grup.position.set(2.7, 0, 1.2); aku.grup.rotation.y = Math.PI + .6;
      for (let i = 0; i < n; i++) {
        const [jp, id] = a.daftar[i]; lukis(i); S.bingkai([G.position.x + .2, G.position.y + 2.8, G.position.z - 1.8], [0, .12, 1], 5.6, 4.8);
        dialog(jp, id); ucapBos(jp); await lanjut(jp, "はい！", "Siap, mengerti"); ucapkan("はい、わかりました。"); S.pop("はい！"); await bungkuk(aku, .45, 500);
      }
      kosongkan(); bos.grup.position.set(BOS[0], 0, BOS[1]); aku.grup.position.set(AKU[0], 0, AKU[1]); aku.grup.rotation.y = -.35;
    },
    /* urutan kerja, variasi 1: ambil peti langkah sesuai urutan lalu bawa ke tempat kerja */
    async angkut(a) {
      const n = a.langkah.length, acakan = acak([...a.langkah.keys()]), atas = Math.ceil(n / 2);
      const B = acakan.map((asli, i) => { const b = i < atas ? 0 : 1, kol = b ? i - atas : i, jml = b ? n - atas : atas, o = taruh(peti(HURUF[i])); o.position.set((kol - (jml - 1) / 2) * 1.5 - .6, 0, -3.4 + b * 1.5); o.userData.asli = asli; return o; });
      const zona = taruh(kotak(2.6, .06, 1.8, cat("#3a9d5d", .8), 3.2, .04, -.2)); bos.grup.position.set(-3.6, 0, .4); bos.grup.rotation.y = .9;
      shot("jauh"); const suruh = `順番[じゅんばん]どおりに持[も]ってきてください。`; S.kata(`<b>${ja(a.judul)}</b><br>「${ja(suruh)}」<br><small>Bawa sesuai urutan yang benar.</small>`); ucapBos(suruh);
      let ke = 0, tampil = [], untuk = -1; const ambil = new Set();
      while (ke < n && S.hidup()) {
        const sisa = B.map((o, i) => [o, i]).filter(([o]) => !ambil.has(o));
        if (untuk !== ke) { tampil = sedikit(sisa, sisa.find(([o]) => o.userData.asli === ke)); untuk = ke; }
        const i = await pilih(sisa, tampil.map(([o, i]) => [i, `${HURUF[i]} ${ja(a.langkah[o.userData.asli][0])}`, esc(a.langkah[o.userData.asli][1])])); S.tombol();
        const o = B[i], [jp, id] = a.langkah[o.userData.asli];
        if (o.userData.asli !== ke) { keliru(); S.kata(`Belum. Apa yang dikerjakan lebih dulu? (${ke + 1}/${n})`); S.gerak(400, (t) => { o.rotation.z = Math.sin(t * Math.PI * 4) * .2 * (1 - t); }); continue; }
        ambil.add(o); ucapkan(jp); S.kata(`${ke + 1}/${n} <b>${ja(jp)}</b><br><small>${esc(id)}</small>`);
        o.userData.huruf.visible = false; await angkutKe(o, [3.2 + (ke % 2 - .5) * 1.05, .05, -.5 + Math.floor(ke / 2) % 2 * .6], Math.floor(ke / 4) * .72); benar(); ke++;
      }
      sorak(aku); await lanjut(); kosongkan(); bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .45; await jalan(aku, ...AKU); aku.grup.rotation.y = -.35;
    },
    async "3d-pasang"(a) {
      const n = a.bagian.length, acakan = acak([...a.bagian.keys()]), B = BENTUK[a.bentuk] || BENTUK.susun;
      const T2 = acakan.map((asli, i) => { const o = taruh(peti(HURUF[i])); o.position.set(-4.3 + (i % 2) * 1.25, 0, -2.6 + Math.floor(i / 2) * 1.25); o.userData.asli = asli; return o; });
      const rakit = taruh(new THREE.Group()); rakit.position.set(1.3, 0, -2.3); rakit.scale.setScalar(.62);
      bos.grup.position.set(-2.2, 0, 1.2); bos.grup.rotation.y = .9; await jalan(aku, 3.4, 1.2); shot("jauh");
      S.kata(`<b>${ja(a.judul)}</b><br>「${ja(a.jp || "順番[じゅんばん]に組[く]み立[た]ててください。")}」`); ucapBos(a.jp || "順番[じゅんばん]に組[く]み立[た]ててください。");
      let ke = 0, tampil = [], untuk = -1; const ambil = new Set();
      while (ke < n && S.hidup()) {
        const sisa = T2.map((o, i) => [o, i]).filter(([o]) => !ambil.has(o));
        if (untuk !== ke) { tampil = sedikit(sisa, sisa.find(([o]) => o.userData.asli === ke)); untuk = ke; }
        const i = await pilih(sisa, tampil.map(([o, i]) => [i, `${HURUF[i]} ${ja(a.bagian[o.userData.asli][0])}`, esc(a.bagian[o.userData.asli][1])])); S.tombol();
        const o = T2[i], [jp, id] = a.bagian[o.userData.asli];
        if (o.userData.asli !== ke) { keliru(); S.kata(`Belum waktunya. (${ke + 1}/${n})`); continue; }
        ambil.add(o); ucapkan(jp); S.kata(`${ke + 1}/${n} <b>${ja(jp)}</b><br><small>${esc(id)}</small>`); o.userData.huruf.visible = false;
        await angkutKe(o, [1.3, 0, -1]); o.visible = false;
        const g = new THREE.Group(); rakit.add(g); B[ke % B.length](g); const d = V(g.position.x, g.position.y, g.position.z);
        S.bunyi.don(.35); S.asap({ p: G.position.clone().add(V(1.3, .6, -2)), n: 8, sebar: 1.6, ke: 1.4, lama: .9 });
        await S.gerak(420, (t) => g.position.set(d.x, d.y + (1 - t) * 3, d.z)); benar(); ke++;
      }
      sorak(aku); await lanjut(); kosongkan(); bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .45; await jalan(aku, ...AKU); aku.grup.rotation.y = -.35;
    },
    async "3d-angkat"(a) {
      const n = a.benda.length, SIKAP = [["腰[こし]を落[お]とす", "Turunkan pinggang"], ["持[も]ち上[あ]げる", "Angkat"], ["運[はこ]んで置[お]く", "Bawa dan taruh"]];
      const bentuk = () => { const g = new THREE.Group(); if (a.bentuk === "kayu") { const m = silinder(g, "#b9813f", .22, 1.6, 0, .22, 0); m.rotation.z = Math.PI / 2; } else if (a.bentuk === "karung") g.add(kotak(1, .55, .7, cat("#d9c9a0", .9), 0, .3, 0, 0, 0, 0, .25)); else g.add(peti("")); return g; };
      const B = a.benda.map((_, i) => { const o = taruh(bentuk()); o.position.set(-3.8 + (i % 2) * 1.2, 0, -2.4 + Math.floor(i / 2) * 1.3); return o; });
      taruh(kotak(2.6, .06, 2.4, cat("#3a9d5d", .8), 3, .04, -1.6)); bos.grup.position.set(-.4, 0, -2.6); bos.grup.rotation.y = 0; shot("jauh");
      for (let i = 0; i < n && S.hidup(); i++) {
        const o = B[i], [jp, id] = a.benda[i]; dialog(`${jp}を${a.tujuan[0]}へ運[はこ]んでください。`, `Bawa ${id} ke ${a.tujuan[1]} (${i + 1}/${n})`); ucapBos(`${jp}を${a.tujuan[0]}へ運[はこ]んでください。`);
        await jalan(aku, o.position.x, o.position.z + .95); await hadap(aku, Math.PI);
        for (let s = 0; s < 3; ) {
          const j = await pilih([], acak([0, 1, 2]).map(k => [k, ja(SIKAP[k][0]), esc(SIKAP[k][1])])); S.tombol();
          if (j !== s) { keliru("腰[こし]に気[き]をつけて".replace(FURI, "$1")); continue; }
          ucapkan(SIKAP[s][0]); S.sfx("pilih");
          if (s === 0) { aku.kanan.ke(-26, 105, 80); aku.kiri.ke(26, 105, 80); await S.gerak(450, (t) => { aku.grup.position.y = -.42 * t; aku.bungkuk(.18 * t); }); }
          else if (s === 1) { aku.kanan.ke(-26, 168, 72); aku.kiri.ke(26, 168, 72); const d = o.position.clone(); await S.gerak(500, (t) => { aku.grup.position.y = -.42 * (1 - t); aku.bungkuk(.18 * (1 - t)); o.position.lerpVectors(d, V(aku.grup.position.x, 1.15, aku.grup.position.z - .75), t); }); S.bunyi.don(.3); }
          else { const ikut = S.tiap(() => o.position.set(aku.grup.position.x + Math.sin(aku.grup.rotation.y) * .75, 1.15, aku.grup.position.z + Math.cos(aku.grup.rotation.y) * .75)), x = 2.5 + (i % 2) * 1.1, z = -2.2 + Math.floor(i / 2) * 1.1; await jalan(aku, x, z + 1, 4.6, true); await hadap(aku, Math.PI); ikut(); const d = o.position.clone(); await S.gerak(420, (t) => { o.position.lerpVectors(d, V(x, .04, z), t); aku.bungkuk(Math.sin(t * Math.PI) * .45); }); aku.bungkuk(0); diam(aku); benar(); }
          s++;
        }
      }
      sorak(aku); await lanjut(); kosongkan(); bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .45; await jalan(aku, ...AKU); aku.grup.rotation.y = -.35;
    },
    async "3d-pilah"(a) {
      const n = a.wadah.length, jarak = Math.min(2.6, 7.4 / n);
      const W2 = a.wadah.map(([jp, , warna], i) => { const g = new THREE.Group(), t = jarak * .72; balok(g, warna, t, .1, t, 0, .05, 0); for (const s of [-1, 1]) { balok(g, warna, t, .85, .1, 0, .43, s * t / 2); balok(g, warna, .1, .85, t, s * t / 2, .43, 0); } const s = kartu(["①", "②", "③", "④"][i], jp); s.position.set(0, 1.85, 0); s.scale.setScalar(Math.min(1.5, jarak * .8)); g.add(s); g.position.set((i - (n - 1) / 2) * jarak, 0, -3.1); return taruh(g); });
      bos.grup.position.set(-3.1, 0, .6); bos.grup.rotation.y = 1; await jalan(aku, 2.5, 1.4); shot("jauh");
      S.kata(`<b>${ja(a.judul)}</b><br>「${ja(a.jp || "分[わ]けてください。")}」`); ucapBos(a.jp || "分[わ]けてください。"); await lanjut();
      const urutan = acak(a.benda);
      for (let i = 0; i < urutan.length && S.hidup(); i++) {
        const [jp, id, k] = urutan[i], o = taruh(peti("", "#d9d2c0")), s = kartu("📦", jp); s.position.set(0, 1.55, 0); s.scale.setScalar(1.5); o.add(s); o.position.set(0, 0, -.2);
        dialog(`${jp}はどこですか。`, `${id} masuk ke mana? (${i + 1}/${urutan.length})`); ucapBos(`${jp}はどこですか。`);
        for (;;) {
          const j = await pilih(W2.map((g, q) => [g, q]), a.wadah.map(([w, wid], q) => [q, `${"①②③④"[q]} ${ja(w)}`, esc(wid)])); S.tombol();
          if (j !== k) { keliru(); continue; }
          s.visible = false; await angkutKe(o, [W2[k].position.x, .2, -3.1]); o.visible = false; benar(); break;
        }
      }
      sorak(aku); await lanjut(); kosongkan(); bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .45; await jalan(aku, ...AKU); aku.grup.rotation.y = -.35;
    },
    async tekan(a) {
      const kali = a.kali || 3; shot("dua"); await hadap(aku, .15);
      S.kata(`<b>${ja(a.judul)}</b><div style="font-size:18px;line-height:1.9">${a.ikon || ""} ${ja(a.jp)}</div><small>Tahan tombol sampai penuh.</small>`); ucapBos(a.jp);
      for (let n = 0; n < kali && S.hidup(); n++) {
        await new Promise(ok => {
          let isi = 0, tekanBtn = false;
          S.tombol([["tahan", "👉 よし！", `Tahan · ${n}/${kali}`, { utama: true, turun: () => { tekanBtn = true; aku.kanan.ke(-22, 230, 85); shot("aku"); }, naik: () => { tekanBtn = false; diam(aku); } }]]);
          const h = S.tiap((dt) => { isi = jepit(isi + (tekanBtn ? dt : -dt * 1.5)); S.ukur(isi); if (isi >= 1) { h(); ok(); } });
        });
        S.tombol(); S.ukur(); S.tekan.tahan = false; benar("よし！"); ucapkan("よし！"); aku.kanan.ke(-22, 230, 85); await S.tunggu(500); diam(aku); shot("dua");
      }
      aku.grup.rotation.y = -.35; await lanjut();
    },
    /* urutan kerja, variasi 2 & 4: pemain sendiri berjalan dari pos ke pos (variasi 4 sambil mendorong troli) */
    async pos(a, i, troli) {
      const n = a.langkah.length, acakan = acak([...a.langkah.keys()]);
      bos.grup.position.set(-3.8, 0, 2.2); bos.grup.rotation.y = 1.2;
      const POS = acakan.map((asli, k) => { const [x, z] = bebas((k - (n - 1) / 2) * Math.min(2.7, 11 / n), -3 + (k % 2) * 1.6), g = taruh(new THREE.Group()), s = kartu(HURUF[k], a.langkah[asli][0]); g.position.set(x, 0, z); g.add(tabung(.6, .7, .5, cat("#b98656", .7), 0, .25, 0), s); s.position.set(0, 2.1 + (k % 2) * .25, 0); return { g, s, x, z, asli }; });
      let dorong = null, ikut;
      if (troli) { dorong = taruh(new THREE.Group()); dorong.add(kotak(1, .35, .7, cat("#2c5aa0", .6), 0, .55, 0), kotak(.7, .45, .5, cat("#c08a52", .8), 0, .95, 0)); for (const x of [-.4, .4]) for (const z of [-.28, .28]) dorong.add(tabung(.16, .16, .12, cat("#222222", .6), x, .16, z, 0, 0, Math.PI / 2)); ikut = () => { const [u, v] = depan(1.1); dorong.position.set(u, 0, v); dorong.rotation.y = aku.grup.rotation.y; aku.kanan.ke(-26, 160, 70); aku.kiri.ke(26, 160, 70); }; ikut(); }
      const suruh = troli ? "台車[だいしゃ]を押[お]して、順番[じゅんばん]に回[まわ]ってください。" : "順番[じゅんばん]どおりに作業[さぎょう]してください。";
      const tulis = (k) => S.kata(`<b>${ja(a.judul)}</b><br>「${ja(suruh)}」<br><small>Datangi pos sesuai urutan (${k}/${n}).</small>`); ucapBos(suruh);
      let tolak = null;
      for (let k = 0; k < n && S.hidup(); k++) {
        tulis(k); const benarnya = POS.find(q => q.asli === k); S.tuju = V(G.position.x + benarnya.x, G.position.y, G.position.z + benarnya.z);
        for (;;) {
          const q = await gerakBebas((p) => { if (tolak && !dekatKe(p, tolak.x, tolak.z, 1.5)) tolak = null; return POS.find(q => !q.beres && q !== tolak && dekatKe(p, q.x, q.z, 1.15)) || null; }, { benda: POS.map(q => [q.g, [q.x, q.z + .8]]), ikut, bawa: troli });
          if (q.asli !== k) { tolak = q; keliru(); tulis(k); continue; }
          const [jp, id] = a.langkah[k]; q.beres = true; S.tuju = null; ucapkan(jp); S.kata(`${k + 1}/${n} <b>${ja(jp)}</b><br><small>${esc(id)}</small>`);
          await hadap(aku, Math.atan2(q.x - aku.grup.position.x, q.z - aku.grup.position.z)); shot("jauh");
          for (let u = 0; u < 3; u++) { aku.kanan.ke(-22, 240, 80); aku.kiri.ke(22, 200, 80); await S.tunggu(180); aku.kanan.ke(-26, 150, 75); S.bunyi.don(.2); await S.tunggu(160); } diam(aku);
          q.s.userData.lukis(true, "#d9f2dc"); benar(); break;
        }
      }
      sorak(aku); await lanjut();
    },
    /* urutan kerja, variasi 3: pilih kartu langkah, lalu rakit bagiannya */
    async rakit(a) {
      const n = a.langkah.length, acakan = acak([...a.langkah.keys()]), B = BENTUK[T.bentuk] || BENTUK.susun;
      const K = acakan.map((asli, k) => { const s = taruh(kartu(HURUF[k], a.langkah[asli][0])), atas = Math.ceil(n / 2), b = k < atas ? 0 : 1, jml = b ? n - atas : atas; s.position.set(((b ? k - atas : k) - (jml - 1) / 2) * 1.5, b ? 2.2 : 3.75, -2.2); s.userData.asli = asli; return s; });
      const hasil = taruh(new THREE.Group()); hasil.position.set(0, 0, -.9); hasil.scale.setScalar(.6);
      bos.grup.position.set(-3, 0, .5); await jalan(aku, 2.4, 1); shot("jauh");
      const suruh = "順番[じゅんばん]に組[く]み立[た]ててください。"; ucapBos(suruh);
      for (let k = 0; k < n && S.hidup(); k++) {
        S.kata(`<b>${ja(a.judul)}</b><br>「${ja(suruh)}」<br><small>Ketuk kartu langkah ke-${k + 1}.</small>`);
        const sisa = K.map((s, i) => [s, i]).filter(([s]) => s.visible), tampil = sedikit(sisa, sisa.find(([s]) => s.userData.asli === k));
        const i = await pilih(sisa, tampil.map(([s, i]) => [i, `${HURUF[i]} ${ja(a.langkah[s.userData.asli][0])}`, esc(a.langkah[s.userData.asli][1])]));
        if (K[i].userData.asli !== k) { keliru(); k--; continue; }
        const [jp, id] = a.langkah[k]; K[i].visible = false; ucapkan(jp); S.kata(`${k + 1}/${n} <b>${ja(jp)}</b><br><small>${esc(id)}</small>`);
        await jalan(aku, 1.4, .3); await hadap(aku, -2.4); await tahanIsi(jp, 1.2);
        const g = new THREE.Group(); hasil.add(g); B[k % B.length](g); const y = g.position.y; S.bunyi.don(.35); await S.gerak(380, (t) => { g.position.y = y + (1 - t) * 3; }); await jalan(aku, 2.4, 1);
      }
      sorak(aku); await lanjut();
    },
    /* kerja fisik, variasi 2: gosok bidang kotor */
    async gosok(a) {
      const alas = taruh(kotak(3.6, .16, 2.2, cat("#cfd8e3", .5), 0, .08, -1.4)); await jalan(aku, 0, .3); await hadap(aku, Math.PI);
      S.bingkai([G.position.x, G.position.y + 1.2, G.position.z - 1], [0, .9, 1], 5.4, 5);
      S.kata(`<b>${ja(a.judul)}</b><div style="font-size:18px;line-height:1.9">${a.ikon || ""} ${ja(a.jp)}</div>`); ucapBos(a.jp);
      await usap(alas, .85); shot("dua"); await lanjut();
    },
    /* kerja fisik, variasi 3: kerjakan di beberapa titik lapangan */
    async keliling(a) {
      const kali = Math.min(a.kali || 3, 5), TITIK = [[-3.5, -2], [3.5, -1], [0, -3.5], [-3, 2], [3, 2.5]];
      const pos = TITIK.slice(0, kali).map(([x, z]) => { const [u, v] = bebas(x, z), o = taruh(peti("")); o.position.set(u, 0, v); return o; });
      S.kata(`<b>${ja(a.judul)}</b><div style="font-size:18px;line-height:1.9">${a.ikon || ""} ${ja(a.jp)}</div>`); ucapBos(a.jp); await lanjut();
      for (let k = 0; k < kali && S.hidup(); k++) {
        const p = pos[k].position; await pergi(p.x, p.z + .9, a.jp); await hadap(aku, Math.PI); shot("jauh");
        S.kata(`${a.ikon || ""} ${ja(a.jp)} <small>(${k + 1}/${kali})</small>`); await tahanIsi(a.jp, 1.4); pos[k].visible = false; S.asap({ p: G.position.clone().add(p).add(V(0, .6, 0)), n: 6, sebar: 1.2, ke: 1, lama: .8 });
      }
      await lanjut();
    },
    /* kerja fisik, variasi 4: ayunkan alat tepat waktu */
    async irama(a) {
      const kali = a.kali || 3; await jalan(aku, 0, .4); await hadap(aku, .2); const balokKerja = taruh(peti("")); balokKerja.position.set(1.1, 0, .9);
      shot("dua"); ucapBos(a.jp);
      for (let k = 0; k < kali && S.hidup(); k++) {
        S.kata(`<b>${ja(a.judul)}</b><div style="font-size:18px;line-height:1.9">${a.ikon || ""} ${ja(a.jp)}</div><small>${k}/${kali}</small>`); aku.kanan.ke(-30, 300, 60);
        await waktu("今[いま]！", [.38, .64]); aku.kanan.ke(-20, 150, 90); S.bunyi.don(.5); await S.gerak(220, (t) => { balokKerja.scale.y = 1 - Math.sin(t * Math.PI) * .25; }); await S.tunggu(250); diam(aku);
      }
      await lanjut();
    },
    async kuis(a) {
      shot(a.jp ? "pelatih" : "dua");
      const tampil = () => S.kata(`${a.jp ? `<div style="font-size:18px;line-height:1.9">「${ja(a.jp)}」</div>` : ""}<b>${furi(a.tanya)}</b>`);
      tampil(); if (a.jp) ucapBos(a.jp);
      const urutan = acak(a.pilihan.map((p, i) => [p, i])), mati = new Set();
      for (;;) {
        const j = await pilih([], [...(a.jp ? [["ulang", "🔊 もう一度", "Ulangi"]] : []), ...urutan.filter(([, i]) => !mati.has(i)).map(([p, i]) => [i, ja(p), ""])]);
        if (j === "ulang") { ucapBos(a.jp); continue; }
        S.tombol(); if (j === a.benar) break;
        mati.add(j); keliru(); await S.tunggu(700);
      }
      shot("dua"); benar("せいかい！"); sorak(aku); bungkuk(bos, .25, 600);
      S.kata(`<b>${ja(a.pilihan[a.benar])}</b><br><small>${furi(a.jelas || "Benar!")}</small>`); await lanjut();
    },
    /* alat berat: periksa, lalu setir sendiri mengikuti aba-aba pemandu */
    async "3d-kendali"(a) {
      bos.grup.position.set(0, 0, -4.6); bos.grup.rotation.y = 0; await jalan(aku, -1.9, 2.6); shot("jauh");
      const polisher = a.jenis === "polisher", kali = a.kali || 3, m = buatMesin(G, a.jenis), { alat } = m.userData; bersih.push(m); m.position.set(0, 0, 2.5); m.rotation.y = Math.PI;
      if (a.periksa?.length) {
        const sisa = new Set(a.periksa.keys()); S.kata(`<b>${ja(a.judul)}</b><br>「${ja("乗[の]る前[まえ]に点検[てんけん]してください。")}」${a.catatan ? `<br><small>⚠️ ${furi(a.catatan)}</small>` : ""}`); ucapBos("乗[の]る前[まえ]に点検[てんけん]してください。");
        while (sisa.size && S.hidup()) { const j = await pilih([], [...sisa].map(k => [k, ja(a.periksa[k][0]), esc(a.periksa[k][1])])); sisa.delete(j); ucapkan(a.periksa[j][0]); benar("よし！"); await jalan(aku, m.position.x + Math.cos(j * 2.1) * 1.9, m.position.z + Math.sin(j * 2.1) * 1.9); await hadap(aku, Math.atan2(m.position.x - aku.grup.position.x, m.position.z - aku.grup.position.z)); aku.kanan.ke(-22, 225, 85); await S.tunggu(350); diam(aku); }
        S.tombol();
      }
      aku.grup.visible = false;
      const ambil = taruh(new THREE.Group()), tujuan = taruh(new THREE.Group()); ambil.position.set(-3.6, 0, -2.4); tujuan.position.set(3.6, 0, -2.4); const noda = [];
      if (polisher) for (let i = 0; i < kali; i++) noda.push(taruh(silinder(G, "#8a6a45", .75, .05, [-3.2, 3.2, 0, -2, 2][i % 5], .05, [-2, -1, -3.2, 2, 1.8][i % 5])));
      else { silinder(ambil, "#6b4a2c", 1.1, .7, 0, .35, 0, .15, 10); balok(tujuan, "#2c5aa0", 2.2, .35, 1.8, 0, .18, 0); for (const s of [-1, 1]) { balok(tujuan, "#2c5aa0", 2.2, .5, .12, 0, .55, s * .85); balok(tujuan, "#2c5aa0", .12, .5, 1.8, s * 1.05, .55, 0); } }
      const muatan = taruh(new THREE.Group()); silinder(muatan, "#6b4a2c", .45, .5, 0, 0, 0, .1, 8); muatan.visible = false;
      const stik = S.kemudi([["naik", "⤒ 上げ"], ["turun", "⤓ 下げ", true]]); S.el.querySelector(".mn-bawah").style.paddingBottom = "175px"; S.kunciTombol({ w: (b) => { S.tekan.naik = b; }, s: (b) => { S.tekan.turun = b; } });
      S.bingkai([G.position.x, G.position.y + .5, G.position.z - .4], [0, 1.25, 1], 11.5, 9);
      let tinggi = polisher ? 1 : .5, isi = false, n = 0, aba = "";
      const beri = (k) => { if (k === aba) return; aba = k; S.kata(`👷 「${ja(ABA[k][0])}」 <small>${esc(ABA[k][1])}</small><br><small>${polisher ? "Noda bersih" : "Muatan terkirim"}: ${n}/${kali}</small>`); ucapkan(ABA[k][0]); };
      await new Promise(ok => {
        const h = S.tiap((dt) => {
          const maju = jepit(stik.y, -1, 1), belok = -jepit(stik.x, -1, 1);
          m.rotation.y += belok * 1.8 * dt; m.position.x = jepit(m.position.x + Math.sin(m.rotation.y) * maju * 3 * dt, -5.5, 5.5); m.position.z = jepit(m.position.z + Math.cos(m.rotation.y) * maju * 3 * dt, -4, 4);
          if (Math.abs(maju) > .2) S.bunyi.desis(.03, 180, .05);
          tinggi = jepit(tinggi + ((S.tekan.naik ? 1 : 0) - (S.tekan.turun ? 1 : 0)) * 1.4 * dt); alat.position.y = tinggi * (a.jenis === "forklift" ? 1 : .55);
          const sasaran = polisher ? noda.find(t => t.visible) : isi ? tujuan : ambil, dx = sasaran.position.x - m.position.x, dz = sasaran.position.z - m.position.z, jarak = Math.hypot(dx, dz);
          let sudut = Math.atan2(dx, dz) - m.rotation.y; sudut = Math.atan2(Math.sin(sudut), Math.cos(sudut));
          muatan.visible = isi; muatan.position.set(m.position.x + Math.sin(m.rotation.y) * 1.7, .45 + alat.position.y, m.position.z + Math.cos(m.rotation.y) * 1.7);
          if (polisher) {
            const kena = Math.hypot(sasaran.position.x - m.position.x - Math.sin(m.rotation.y) * .3, sasaran.position.z - m.position.z - Math.cos(m.rotation.y) * .3) < 1;
            if (kena && tinggi < .2) { sasaran.scale.x = sasaran.scale.z = Math.max(0, sasaran.scale.x - dt * .8); alat.rotation.y += dt * 9; if (sasaran.scale.x <= .05) { sasaran.visible = false; n++; aba = ""; S.sfx("benar"); } }
            else beri(kena ? "turun" : Math.abs(sudut) > .35 ? (sudut > 0 ? "kiri" : "kanan") : "maju");
          } else if (jarak < 2.4) {
            if (!isi) { if (tinggi > .15) beri("turun"); else { isi = true; S.sfx("benar"); } }
            else if (tinggi < .85) beri("naik");
            else { isi = false; n++; aba = ""; S.sfx("benar"); S.pop("オーライ！"); silinder(tujuan, "#6b4a2c", .6, .3, (n % 3 - 1) * .4, .45 + n * .08, 0, .1, 8); }
          } else if (Math.abs(sudut) > .35) beri(sudut > 0 ? "kiri" : "kanan");
          else beri("maju");
          if (n >= kali) { h(); ok(); }
        });
      });
      muatan.visible = false; S.el.querySelectorAll(".mn-stik,.mn-jempol").forEach(e => e.remove()); S.el.querySelector(".mn-bawah").style.paddingBottom = ""; S.stik = null; beri("habis"); S.sfx("lulus");
      aku.grup.visible = true; shot("dua"); sorak(aku); await lanjut(); kosongkan(); bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .45; aku.grup.position.set(AKU[0], 0, AKU[1]); aku.grup.rotation.y = -.35;
    },
    /* pesawat datang sampai berangkat */
    async "3d-pesawat"(a) {
      const jet = taruh(new THREE.Group()), badan = silinder(jet, "#f4f7fb", .9, 7, 0, 1.8, 0); badan.rotation.x = Math.PI / 2;
      pasangKe(jet, new THREE.Mesh(new THREE.SphereGeometry(.9, 24, 14), mat("#f4f7fb")), 0, 1.8, 3.5);
      balok(jet, "#d7dde5", 9, .14, 1.5, 0, 1.6, .2); balok(jet, "#d7dde5", 3.4, .1, .8, 0, 2, -3.3); balok(jet, "#2c5aa0", .14, 2, 1.1, 0, 3.2, -3.3);
      for (const x of [-2.4, 2.4]) { const e = silinder(jet, "#2c5aa0", .45, 1.2, x, 1.05, .5); e.rotation.x = Math.PI / 2; }
      for (let z = -2.4; z <= 2.6; z += .6) balok(jet, "#30343a", 1.82, .18, .22, 0, 2.1, z);
      for (const [x, z] of [[0, 2.8], [-1.1, -.2], [1.1, -.2]]) { balok(jet, "#6b7280", .14, .9, .14, x, .65, z); const r = silinder(jet, "#222222", .32, .25, x, .32, z); r.rotation.z = Math.PI / 2; }
      const tiba = a.langkah.some(l => l[2] === "datang"), Z = -2.5; jet.position.set(0, 0, tiba ? -18 : Z);
      await jalan(aku, 0, 4.2); aku.grup.rotation.y = Math.PI; bos.grup.position.set(-3.6, 0, 3.4); bos.grup.rotation.y = .9;
      S.bingkai([G.position.x, G.position.y + 1.6, G.position.z], [.55, .6, 1], 11, 9);
      const ganjal = [], anim = (detik, f) => S.gerak(detik * 1000, f);
      const ke = (o, [x, y, z], detik = .8, lengkung = 0) => { const d = o.position.clone(); return anim(detik, q => o.position.set(campur(d.x, x, q), campur(d.y, y, q) + Math.sin(q * Math.PI) * lengkung, campur(d.z, z, q))); };
      const mobil = (warna, x, z, isi) => { const g = taruh(new THREE.Group()); g.position.set(x > 0 ? 14 : -14, 0, z); balok(g, warna, 1.8, .8, 1.2, 0, .75, 0); balok(g, warna, .7, .7, 1.1, x > 0 ? 1 : -1, 1.45, 0); for (const s of [-.6, .6]) for (const q of [-.55, .55]) { const r = silinder(g, "#222222", .3, .2, s, .3, q); r.rotation.x = Math.PI / 2; } isi?.(g); ke(g, [x, 0, z], 1.1); return g; };
      const kontainer = (x, y, z) => { const g = taruh(new THREE.Group()); g.position.set(x, y, z); balok(g, "#c0c7ce", 1, .9, 1, 0, .45, 0); balok(g, "#2c5aa0", 1.02, .18, 1.02, 0, .6, 0); return g; };
      const AKSI = {
        datang: async () => { aku.kanan.ke(-34, 330, 30); aku.kiri.ke(34, 330, 30); await anim(2.8, q => { jet.position.z = campur(-18, Z, q); const s = Math.sin(q * 30) * 30 * (1 - q); aku.kanan.ke(-40 - s, 315, 30); aku.kiri.ke(40 - s, 315, 30); }); diam(aku); },
        ganjal: async () => { await jalan(aku, 1.2, 1.4); await bungkuk(aku, .7, 700); for (const dz of [-.45, .45]) ganjal.push(taruh(kotak(.6, .25, .2, cat("#f4c430", .6), 0, .13, Z + 2.8 + dz))); await jalan(aku, 2.2, 4); },
        turunkan: async () => { const k = mobil("#f4c430", 3.6, Z - 1.4), c = kontainer(1, 1.2, Z - 1.4); c.visible = false; await anim(1.2, () => {}); c.visible = true; await ke(c, [3.6, 1.15, Z - 1.4], .9, .7); await anim(.9, q => { k.position.x = 3.6 + 11 * q; c.position.x = 3.6 + 11 * q; }); },
        muat: async () => { const k = mobil("#f4c430", 3.6, Z - 1.4), c = kontainer(14, 1.15, Z - 1.4); await ke(c, [3.6, 1.15, Z - 1.4], 1.1); await ke(c, [.9, 1.2, Z - 1.4], .9, .6); c.visible = false; await ke(k, [14, 0, Z - 1.4], .8); },
        air: async () => { mobil("#4aa3e0", -3.6, Z - 2.4, g => silinder(g, "#e8eef5", .5, 1.4, 0, 1.6, 0)); await anim(1.5, () => {}); },
        bbm: async () => { mobil("#c4572f", -4.8, Z + .6, g => { const t = silinder(g, "#c0c7ce", .6, 1.7, 0, 1.7, 0); t.rotation.z = Math.PI / 2; }); await anim(1.5, () => {}); },
        listrik: async () => { mobil("#3a7d5b", 3.2, Z + 3.4); await anim(1.2, () => {}); const c = new THREE.CatmullRomCurve3([V(2.4, .9, Z + 3.4), V(1.4, .3, Z + 3.2), V(.75, 1.6, Z + 2.9)]); taruh(new THREE.Mesh(new THREE.TubeGeometry(c, 20, .07, 6), mat("#1a1d22"))); },
        bersih: async () => { await jalan(aku, -1.7, Z + 2); await hadap(aku, Math.PI / 2); await anim(1.2, q => aku.kanan.ke(-22 + Math.sin(q * 22) * 24, 210, 80)); diam(aku); await jalan(aku, -1.5, 4); },
        lepas: async () => { await jalan(aku, 1.2, 1.4); await bungkuk(aku, .7, 700); for (const g of ganjal) g.visible = false; await jalan(aku, 2.2, 4); },
        dorong: async () => { for (const g of ganjal) g.visible = false; const t = mobil("#f4c430", 0, Z + 5.4); await anim(1.2, () => {}); await anim(2, q => { jet.position.z = Z - 7 * q; t.position.z = Z + 5.4 - 7 * q; }); },
        lambai: async () => { await jalan(aku, 2.6, 3); await hadap(aku, -2.4); await anim(1.8, q => aku.kiri.ke(44 + Math.sin(q * 25) * 26, 318, 30)); diam(aku); },
      };
      S.kata(`<b>${ja(a.judul)}</b><br>「${ja(a.jp || "順番[じゅんばん]に作業[さぎょう]してください。")}」`); ucapBos(a.jp || "順番[じゅんばん]に作業[さぎょう]してください。");
      const sisa = new Set(acak([...a.langkah.keys()])); let n = 0, tampil = [], untuk = -1;
      while (sisa.size && S.hidup()) {
        if (untuk !== n) { tampil = sedikit([...sisa], n); untuk = n; }
        const j = await pilih([], tampil.map(k => [k, ja(a.langkah[k][0]), esc(a.langkah[k][1])])); S.tombol();
        if (j !== n) { keliru(); continue; }
        const [jp, id, aksi] = a.langkah[j]; sisa.delete(j); ucapkan(jp); S.sfx("benar"); S.kata(`${n + 1}/${a.langkah.length} <b>${ja(jp)}</b><br><small>${esc(id)}</small>`); await AKSI[aksi]?.(); benar(); n++;
      }
      shot("dua"); sorak(aku); await lanjut(); kosongkan(); bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .45; aku.grup.position.set(AKU[0], 0, AKU[1]); aku.grup.rotation.y = -.35;
    },
  };

  /* ---------- pindah tempat kerja antar stasiun gedung: pemain berjalan sendiri ---------- */
  const pindah = async (nama, jalanKaki = true) => {
    const s = peta.STASIUN[nama]; if (!s) { console.warn("latih-peta: stasiun tidak ada: " + nama); return; }
    const dx = B.position.x + s[0] - G.position.x, dz = B.position.z + s[1] - G.position.z;
    if (Math.hypot(dx, dz) < .01 && dekatKe(aku.grup.position, ...AKU, 1.5)) return;
    G.position.x += dx; G.position.z += dz; aku.grup.position.x -= dx; aku.grup.position.z -= dz; S.titikKonfeti = G.position.clone().add(V(0, 4, 0)).toArray();
    bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.set(0, .45, 0);
    if (!jalanKaki) return;
    await pergi(...AKU, `${peta.NAMA?.[nama] || "次[つぎ]の場所[ばしょ]"}へ行[い]ってください。`); aku.grup.rotation.y = -.35; shot("dua");
  };

  /* ---------- urutan hari ---------- */
  const ctx = {
    S, THREE, G, aku, bos, benda: taruhTetap(), pergi, jalan, shot, dialog, ucapBos, tekan, pilih, lanjut, kartu, peti, benar, keliru, hadap, bungkuk, sorak, geleng,
    seret, usap, tahanIsi, putar, waktu, bawa, periksa, jalur, pilah, data: hari, slug,
    kosongkan() { ctx.benda.clear(); sementara.clear(); kosongkan(); },
  };
  /* kembali ke keadaan awal sesudah satu aksi */
  const rapikan = async () => {
    if (!S.hidup()) return;
    ctx.kosongkan(); S.tombol(); S.ukur(); S.kata(); S.tuju = null;
    bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.set(0, .45, 0); bos.grup.visible = aku.grup.visible = true; aku.grup.position.y = 0; aku.bungkuk(0); bos.bungkuk(0); diam(aku); diam(bos);
    shot("dua"); if (!dekatKe(aku.grup.position, ...AKU, .3)) await jalan(aku, ...AKU, 7); aku.grup.rotation.set(0, -.35, 0);
  };
  /* alat kerja di tangan selama aksi fisik */
  const pegangan = () => {
    const g = new THREE.Group(), jenis = T.alat || "lap", kayu = cat("#9b6a3c", .7);
    if (jenis === "lap") g.add(kotak(.34, .08, .34, cat("#5fc2e8", .8), 0, 0, 0));
    else g.add(tabung(.05, .05, .9, kayu, 0, -.15, 0), jenis === "palu" ? kotak(.45, .2, .2, cat("#5b6470", .4), 0, -.6, 0) : jenis === "sapu" ? kotak(.5, .24, .16, cat("#e0a030", .9), 0, -.62, 0) : kotak(.32, .34, .06, cat("#8a8f96", .4), 0, -.66, 0));
    return aku.pegang(aku.kanan, g);
  };
  /* tiap adegan "urut"/"tahan" bergiliran variasinya menurut hari, supaya tidak ada dua hari yang sama berturut-turut */
  const urutan = [ADEGAN.angkut, ADEGAN.pos, ADEGAN.rakit, (a, i) => ADEGAN.pos(a, i, true)], fisik = [ADEGAN.tekan, ADEGAN.keliling, ADEGAN.irama];
  const BERSIH = /拭|洗|掃|磨|清掃|bersih|cuci|gosok|sapu|sikat|amplas|gerinda|\blap\b|\bpel\b/i;   // menggosok hanya untuk kerja yang memang menggosok
  const VARIAN = { urut: (a, i, k) => urutan[(hari.n + k) % 4](a, i), tahan: (a, i, k) => BERSIH.test(a.judul + a.jp) ? ADEGAN.gosok(a, i) : fisik[(hari.n + k) % 3](a, i) };
  const urutKartu = (a) => ({ ...a, langkah: a.langkah.map(([jp, id]) => [jp, id]) });
  const siap = (a) => ({ "3d-pasang": a.bagian, "3d-angkat": a.benda && a.tujuan, "3d-pilah": a.benda && a.wadah, "3d-kendali": a.jenis, "3d-pesawat": a.langkah?.[0]?.[2] })[a.t];
  const bawaan = (a, i, k) => {
    if (VARIAN[a.t]) return VARIAN[a.t](a, i, k);
    if (siap(a)) return ADEGAN[a.t](a, i);
    return a.langkah ? VARIAN.urut(urutKartu(a), i, k) : null;
  };
  const STASIUN = [[-4.8, 1.8], [4.8, -1], [-4.5, -3], [4.5, 2.8], [0, 3.8], [-5, -1], [5, 1]];
  const judulKecil = S.el.querySelector(".mn-judul small");
  let aksiKe = 0;
  for (let i = 0; i < hari.adegan.length && S.hidup(); i++) {
    const a = hari.adegan[i]; if (judulKecil) judulKecil.textContent = `Hari ${hari.n} · ${i + 1}/${hari.adegan.length}`;
    if (typeof a.di === "string" && gedung) await pindah(a.di, i > 0);
    const khusus = mod.AKSI?.[a.t], aksi = khusus || VARIAN[a.t] || a.t.startsWith("3d-");
    if (!aksi) { await ADEGAN[a.t]?.(a, i); continue; }
    const k = aksiKe++;
    if (Array.isArray(a.di)) await pergi(...a.di);
    else if (!khusus && !a.di) {   // ambil perlengkapan dulu
      const [x, z] = bebas(...STASIUN[(hari.n * 3 + k) % STASIUN.length]), o = taruh(peti("")); o.position.set(x, 0, z - .9);
      await pergi(x, z, "道具[どうぐ]を取[と]りに行[い]ってください。"); await hadap(aku, Math.PI); await bungkuk(aku, .5, 450); o.removeFromParent(); S.bunyi.don(.2);
    }
    shot("dua");
    const alat = a.t === "tahan" && !khusus ? pegangan() : null;
    let jadi = false;
    if (khusus) { try { await khusus(ctx, a); jadi = true; } catch (e) { console.warn("latih-aksi " + a.t + ":", e); await rapikan(); } }
    if (!jadi && S.hidup()) await bawaan(a, i, k);
    alat?.removeFromParent(); await rapikan();
  }
  if (!S.hidup()) return;
  S.kata(); beres();
  S.tamat(salah < 2 ? 3 : salah < 6 ? 2 : 1, [...kosakata].slice(0, 7).map(([jp, arti]) => `${ja(jp)} = ${esc(arti)}`).join("<br>"));
}

/** mainkan satu hari. Kembalian: Promise<boolean> — selesai dan lulus, sesudah layar ditutup. */
export function mainkanHari(hari, D, slug, opsi = {}) {
  return new Promise((ok, gagal) => {
    let lulus = false;
    buka3D({ ikon: "🎓", judul: hari.judul, nama: `${D.nama} · Hari ${hari.n}`, kal: null, latar: null, kar: opsi.kar || { skinTone: "light", equipped: {} }, hemat: !!opsi.hemat, malam: false },
      (S) => main(S, hari, D, slug, opsi, () => { lulus = true; }), () => ok(lulus)).catch(gagal);
  });
}
