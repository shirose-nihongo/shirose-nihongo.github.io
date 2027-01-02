/* MAIN · LATIH — satu hari pelatihan SSW dimainkan sebagai cutscene + tugas 3D di dunia: kerja luar di lapangan pulau SSW, pabrik di dalam ruangan.
 * Panggung: main-mesin.js (karakter pemain asli), tempat: main-wahana.js. Isi hari: data/latih-ssw/<slug>.json. Semua perintah diucapkan dalam bahasa Jepang. */
import { THREE, V, buka3D, bunyi, campur, cat, dariPersen, donat, esc, furi, jepit, kanvas, kotak, kumpul, polos, tabung, ucapkan } from "./main-mesin.js?v=20270102c";
import { dunia } from "./main-wahana.js?v=20270102c";

/* tempat tiap bidang: lapangan di pulau (persen gambar peta) atau ruangan */
const TEMPAT = {
  construction: { peta: "pulau-konstruksi", x: 50, y: 70, helm: "#ffd23f", baju: "hoodie_biru", rompi: "#ff8a2a" },
  agriculture: { peta: "pulau-pertanian", x: 50, y: 70, helm: "#d9b36a", baju: "hoodie_hijau", caping: true },
  "aviation-gh": { peta: "haneda", x: 12, y: 30, helm: "#ff8a2a", baju: "kaos_kuning", rompi: "#ff8a2a" },
  "food-manufacturing": { ruang: "roti", x: 0, y: 0, helm: "#ffffff", baju: "kemeja_putih", kerudung: true },
};
const PELATIH = {
  construction: { skinTone: "tan", hairColor: "#2b2b2b", equipped: { rambut: "spiky" } },
  agriculture: { skinTone: "tan", hairColor: "#6b6b6b", equipped: { rambut: "hr_kmid" } },
  "aviation-gh": { skinTone: "light", hairColor: "#2b1d16", body: "female", equipped: { rambut: "hr_kmid" } },
  "food-manufacturing": { skinTone: "light", hairColor: "#3b2a22", equipped: { rambut: "hr_kmid" } },
};
const SERAGAM = (k, baju) => ({ ...k, equipped: { ...(k?.equipped?.rambut ? { rambut: k.equipped.rambut } : { rambut: "spiky" }), pakaian: baju, celana: "clc_bahan_hitam", sepatu: "shirose_sepatu" } });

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
  const T = TEMPAT[slug] || TEMPAT.construction, ruangan = !!T.ruang;
  const W = await dunia(S, ruangan ? T.ruang : T.peta, ruangan ? { ruang: true } : {}), P = W.P; if (!S.hidup()) return;
  if (P.tutup) P.tutup.visible = false;
  const G = new THREE.Group();
  if (ruangan) { const [x0, x1, z0, z1] = P.kotak; G.position.set((x0 + x1) / 2 + T.x, .02, (z0 + z1) / 2 + T.y + (z1 - z0) * .16); }
  else { const [cx, cz] = dariPersen(T.x, T.y); G.position.set(cx, P.tinggi(cx, cz) + .03, cz); }
  S.scene.add(G); S.titikKonfeti = G.position.clone().add(V(0, 4, 0)).toArray();
  S.tiap(() => W.ikut(G.position));

  const SK = .95, diam = (o) => { o.kanan.ke(-52, 118, 14); o.kiri.ke(52, 118, 14); };
  const [aku, bos] = [await S.orang(SERAGAM(S.info.kar, T.baju)), await S.orang(SERAGAM(PELATIH[slug] || PELATIH.construction, T.baju), true)]; if (!S.hidup()) return;
  /* rambut di atas tepi helm tidak digambar, supaya tidak menembus helm */
  const pangkas = (o) => { const batas = { value: (3.08 + (T.caping ? .2 : .12)) * 100 }; for (const m of o.dalam.children) if (m.isMesh && (m.name === "rambut" || m.name === "poni")) { m.updateMatrix(); const lama = m.material.onBeforeCompile, uM = { value: m.matrix }; m.material.onBeforeCompile = (s, r) => { lama.call(m.material, s, r); s.uniforms.uM = uM; s.uniforms.uBatas = batas; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uM;\nvarying float vTinggi;").replace("#include <project_vertex>", "vTinggi = (uM * vec4(transformed, 1.)).y;\n#include <project_vertex>"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uBatas;\nvarying float vTinggi;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vTinggi > uBatas) discard;"); }; m.material.customProgramCacheKey = () => "latih-pangkas"; m.material.needsUpdate = true; } };
  /* alat pelindung di kepala sesuai bidang */
  const pelindung = (o) => {
    const g = new THREE.Group(), w = cat(T.helm, .4, { clearcoat: .7 });
    if (T.caping) g.add(tabung(.12, 1.25, .5, w, 0, .42, 0), tabung(1.27, 1.27, .05, cat("#b98a45", .8), 0, .18, 0));
    else if (T.kerudung) g.add(new THREE.Mesh(new THREE.SphereGeometry(.72, 24, 12, 0, 7, 0, 1.35), w), tabung(.72, .72, .1, cat("#3a63c8", .6), 0, .18, 0));
    else g.add(new THREE.Mesh(new THREE.SphereGeometry(.7, 24, 12, 0, 7, 0, 1.45), w), tabung(.76, .78, .05, w, 0, .08, .06));
    g.position.set(0, 3.08, 0); o.grup.add(g);
    if (T.rompi) o.grup.add(tabung(.42, .5, .8, cat(T.rompi, .6, { transparent: true, opacity: .75 }), 0, 1.45, 0));
  };
  for (const o of [aku, bos]) { o.grup.scale.setScalar(SK); diam(o); G.add(o.grup); pelindung(o); pangkas(o); }
  const BOS = [-1.75, 0], AKU = [1.45, .7];
  bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .45; aku.grup.position.set(AKU[0], 0, AKU[1]); aku.grup.rotation.y = -.35;
  /* lantai kerja */
  G.add(tabung(5.8, 5.8, .04, cat("#3a63c8", .9, { transparent: true, opacity: .13 }), 0, 0, -.5), donat(5.8, .06, cat("#ffffff", .7), 0, .03, -.5));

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
  const jalan = (o, x, z, v = 5.5, bawa = false) => new Promise(ok => {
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
  const tekan = (daftar) => new Promise(ok => S.tombol(daftar.map(([id, n, k, utama, fn]) => [id, n, k, { utama, turun: () => { if (fn) fn(); else ok(id); } }])));
  const lanjut = async (jp, label = "次へ ▶", ket = "Lanjut") => { await tekan([...(jp ? [["ulang", "🔊", "もう一度", false, () => ucapBos(jp)]] : []), ["lanjut", label, ket, true]]); S.sfx("pilih", .4); S.tombol(); };
  /* pilih benda di panggung (ketuk) atau lewat tombol */
  const sinar = new THREE.Raycaster();
  const pilih = (benda, tombol = []) => new Promise(ok => {
    let sudah = false; const selesai = (id) => { if (sudah) return; sudah = true; S.el.removeEventListener("pointerdown", ketuk); ok(id); };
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

  /* ================= adegan ================= */
  const sedikit = (s, jawab) => { if (s.length <= 4) return s; const lain = acak(s.filter((x) => x !== jawab)).slice(0, 3); return s.filter((x) => x === jawab || lain.includes(x)); };   // paling banyak 4 tombol supaya adegan tidak tertutup
  const ADEGAN = {
    async cerita(a, i) {
      const awal = i === 0, akhir = i === hari.adegan.length - 1;
      if (awal) { aku.grup.position.set(6, 0, 2.2); shot("lebar"); S.kata(""); await jalan(aku, ...AKU, 4.5); await hadap(aku, -.9); await hadap(bos, 1); bungkuk(aku, .55, 900); await bungkuk(bos, .35, 900); bos.grup.rotation.y = .45; aku.grup.rotation.y = -.35; }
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
    /* urutan kerja: ambil peti langkah sesuai urutan lalu bawa ke tempat kerja */
    async urut(a) {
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
      bos.grup.position.set(-2.2, 0, 1.2); bos.grup.rotation.y = .9; aku.grup.position.set(3.4, 0, 1.2); shot("jauh");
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
      bos.grup.position.set(-3.1, 0, .6); bos.grup.rotation.y = 1; aku.grup.position.set(2.5, 0, 1.4); shot("jauh");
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
    async tahan(a) {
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
      bos.grup.position.set(0, 0, -4.6); bos.grup.rotation.y = 0; aku.grup.position.set(-1.9, 0, 2.6); shot("jauh");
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
      aku.grup.position.set(0, 0, 4.2); aku.grup.rotation.y = Math.PI; bos.grup.position.set(-3.6, 0, 3.4); bos.grup.rotation.y = .9;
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

  const judulKecil = S.el.querySelector(".mn-judul small");
  for (let i = 0; i < hari.adegan.length && S.hidup(); i++) {
    const a = hari.adegan[i]; if (judulKecil) judulKecil.textContent = `Hari ${hari.n} · ${i + 1}/${hari.adegan.length}`;
    await ADEGAN[a.t]?.(a, i);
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
