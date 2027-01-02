/* MAIN · JALAN — mode 3D Dunia: peta yang sama dilihat dari belakang karakter (atau dari matanya, atau dari atas).
 * Posisi pemain, warga, tombol, dan dialog tetap milik dunia.js (W.pos dalam persen gambar); modul ini hanya menggambar dan menggerakkan W.pos.
 * Arah a: 0 = ke kanan peta (+x), PI/2 = ke atas peta (-z). */
import { THREE, V, bidang, buka3D, campur, dariPersen as dariP, jepit, kanvas, kePersen as keP, kumpul, model } from "./main-mesin.js?v=20270116b";
import { pasangPetak } from "./main-petak.js?v=20270116b";
import { dunia, SK_SEPEDA, sepedaKecil } from "./main-wahana.js?v=20270116b";
import { kualitas } from "./main-hemat.js?v=20270116b";
import { pasangLOD } from "./main-lod.js?v=20270116b";
import { warga3D } from "./karakter-warga.js?v=20270102a";
import { JP, labelId } from "./dunia-label.js?v=20270102c";
import { pagarTangga, puncakTangga, TANGGA, tinggiTangga } from "./main-tangga.js?v=20270202a";

const SK = SK_SEPEDA, U = Math.PI * 2, LARI = 6.4, GOWES = 12, DEKAT = 36;   // DEKAT: warga dalam jarak ini memakai model 3D, sisanya papan bergambar
const JURANG = -1.5;   // lebih rendah dari ini = dasar jurang, tidak bisa dijalani (hanya Ochanomizu yang berjurang)
const LAYANG = new Set(["hitodama", "karakasa"]);   // monster yang melayang
const beda = (a, b) => { const d = (a - b) % U; return d > Math.PI ? d - U : d < -Math.PI ? d + U : d; };
const SUDUT = ["belakang", "mata"], K_SUDUT = "shirose-dunia-sudut";

/* papan nama di atas pintu: tulisan Jepang besar, artinya kecil di bawah */
function papanPintu(label, tulis) {
  const id = labelId(label), jp = (tulis || JP[id] || String(label).match(/\s([\u3040-\u30ff\u4e00-\u9fff々]+)$/u)?.[1] || "").replace(/\[[^\]]*\]/g, "");
  const k = kanvas(512, 200, (x) => {
    x.font = "800 74px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; const a = jp ? x.measureText(jp).width : 0; x.font = `700 ${jp ? 38 : 52}px 'Zen Kaku Gothic New',sans-serif`; const b = x.measureText(id).width, w = Math.min(504, Math.max(a, b) + 56);
    x.fillStyle = "rgba(15,27,61,.9)"; x.strokeStyle = "#ffd23f"; x.lineWidth = 6; x.beginPath(); x.roundRect(256 - w / 2, 20, w, 160, 30); x.fill(); x.stroke(); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    if (jp) { x.font = "800 74px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; x.fillText(jp, 256, 78, 480); } x.font = `700 ${jp ? 38 : 52}px 'Zen Kaku Gothic New',sans-serif`; x.fillText(id, 256, jp ? 142 : 100, 480);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, depthWrite: false, toneMapped: false })); s.scale.set(4.6, 1.8, 1); return s;
}

/* benda padat untuk kamera: kotak-kotak .5 satuan dari segitiga modelnya. Kabel dan tiang tipis dilewati supaya kamera tidak tersentak.
 * Kembalian { bebas, pijak, susur, ada, tambal }: bebas(a, arah, jauh) = jarak yang bisa ditempuh kamera dari a sebelum mengenai tembok */
function padat(P, peta) {
  const m = P.grup.children[0], g = m.geometry, p = g.attributes.position, ix = g.index.array, s = m.scale.x * P.grup.scale.x, rg = P.kotak, H = rg ? 5 : 2, N = rg ? 300 : 340, T = 44, tipis = rg ? .13 : .34, langkah = rg ? .16 : .4, isi = new Uint8Array(N * N * T), lapis = new Map(), A = V(), B = V(), C = V(), e1 = V(), e2 = V(), q = V();
  const no = (x, y, z) => { const i = Math.floor(x * H + N / 2), j = Math.floor(y * H + 4), k = Math.floor(z * H + N / 2); return i < 0 || k < 0 || j < 0 || i >= N || k >= N || j >= T ? -1 : (k * N + i) * T + j; };
  for (let i = 0; i < ix.length; i += 3) {
    A.fromBufferAttribute(p, ix[i]).multiplyScalar(s); B.fromBufferAttribute(p, ix[i + 1]).multiplyScalar(s); C.fromBufferAttribute(p, ix[i + 2]).multiplyScalar(s); if (Math.min(A.y, B.y, C.y) > 18) continue;
    e1.subVectors(B, A); e2.subVectors(C, A); const pj = Math.max(e1.length(), e2.length(), B.distanceTo(C)), luas = q.crossVectors(e1, e2).length(); const datar = Math.abs(q.y) > luas * .8; if (luas / (pj || 1) < (datar ? tipis / 3 : tipis)) continue; const kasar = luas / (pj || 1) < tipis;
    const n = Math.min(400, Math.ceil(pj / langkah)); for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) { if (datar) { const y = A.y + (e1.y * u + e2.y * w) / n, i2 = Math.floor((A.x + (e1.x * u + e2.x * w) / n) * H + N / 2), k2 = Math.floor((A.z + (e1.z * u + e2.z * w) / n) * H + N / 2); if (y < 18 && i2 >= 0 && k2 >= 0 && i2 < N && k2 < N) { const j = k2 * N + i2, l = lapis.get(j); if (!l) lapis.set(j, [y]); else { const m = l.findIndex(v => Math.abs(v - y) < .25); if (m < 0) l.push(y); else if (y > l[m]) l[m] = y; } } } if (kasar) continue; const k = no(A.x + (e1.x * u + e2.x * w) / n, A.y + (e1.y * u + e2.y * w) / n, A.z + (e1.z * u + e2.z * w) / n); if (k >= 0) isi[k] = 1; }
  }
const bebas = (a, d, jauh, buka) => {   // buka: dinding depan & langit-langit ruangan boleh ditembus (disembunyikan)
    if (rg) for (const [p0, v, l, h] of [[a.x, d.x, rg[0], rg[1]], [a.y, d.y, -9, buka ? 99 : rg[4]], [a.z, d.z, rg[2], buka ? 99 : rg[3]]]) if (v) jauh = Math.max(.6, Math.min(jauh, ((v > 0 ? h - .35 : l + .35) - p0) / v));   // dinding & langit-langit ruangan
    for (let t = .5; t < jauh + .4; t += .25) { const k = no(a.x + d.x * t, a.y + d.y * t, a.z + d.z * t); if (k >= 0 && isi[k]) return Math.max(rg ? .7 : .9, t - (rg ? .3 : .55)); } return jauh; };
  /* tinggi pijakan: tanah, atau trotoar / jembatan / dermaga di atasnya */
  const tengah = (i) => (i + .5 - N / 2) / H, atasan = (i, k, t) => { let h = -99; for (const y of lapis.get(k * N + i) || []) if (y > h && y < t) h = y; return h; };
  let dek = null;   // petak yang pijakannya bukan tanah, hasil susur()
  const L8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const pijak = (x, z) => { const t = P.tinggi(x, z), g = tinggiTangga(peta, x, z); if (g != null) return Math.max(t, g); const i = Math.floor(x * H + N / 2), k = Math.floor(z * H + N / 2), d = dek?.get(k * N + i); if (d != null) return Math.max(t, d); if (dek) return t; const u = t + (rg ? .4 : 1.1), l = atasan(i, k, u); return l > t && L8.filter(([a, b]) => atasan(i + 2 * a, k + 2 * b, u) > l - .4).length >= 4 ? l : t; };
  /* Peta luar: pijakan disusuri dari daratan kering, naik sedikit demi sedikit, jadi dek jembatan tetap diinjak biarpun tinggi di atas sungai atau jurang.
   * tutup(x, z) = petak yang memang tertutup. Kembalian: Map petak → tinggi pijakan */
  const susur = (tutup) => {
    const h = new Float64Array(N * N).fill(-99), antre = [], air = P.air ?? -99, M = N - 1;
    for (let k = 1; k < M; k++) for (let i = 1; i < M; i++) { const t = P.tinggi(tengah(i), tengah(k)); if (t > -.3 && !tutup(tengah(i), tengah(k))) { h[k * N + i] = Math.max(t, atasan(i, k, t + .45)); antre.push(k * N + i); } }
    for (let n = 0; n < antre.length; n++) {
      const j = antre[n], i = j % N, k = (j - i) / N;
      for (const [a, b] of L8) {
        const p = i + a, q = k + b, m = q * N + p; if (p < 1 || q < 1 || p >= M || q >= M) continue;
        const t = P.tinggi(tengah(p), tengah(q)); let y = atasan(p, q, h[j] + .6); if (t > y && t < h[j] + .6 && t >= air) y = t;
        if (y < h[j] - .7 || y <= h[m] + .05 || y < air - .2 || (t >= air && y > t + 3.5) || tutup(tengah(p), tengah(q))) continue; h[m] = y; antre.push(m);
      }
    }
    dek = new Map(); for (let j = 0; j < N * N; j++) if (h[j] > -99) { const i = j % N, t = P.tinggi(tengah(i), tengah((j - i) / N)); if (h[j] > t + .05) dek.set(j, h[j]); }
  };
  /* ada benda padat antara tinggi y0 dan y1 di (x, z) */
  const ada = (x, z, y0, y1) => { for (let y = y0; y <= y1; y += 1 / H) { const k = no(x, y, z); if (k >= 0 && isi[k]) return true; } return false; };
  /* petak yang dibuka lagi di atas air (celah ujung jembatan): pijakannya diambil dari dek di sekitarnya */
  const tambal = (x, z) => { const i = Math.floor(x * H + N / 2), k = Math.floor(z * H + N / 2); if (pijak(x, z) >= (P.air ?? -99) + .05) return; let m = -99; for (let r = 1; r <= 8 && m < -9; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) m = Math.max(m, dek?.get((k + b) * N + i + a) ?? -99); dek?.set(k * N + i, m > -9 ? m : 0); };
  return { bebas, pijak, susur, ada, tambal, tangga: (x, z) => pagarTangga(peta, x, z) ? 1 : tinggiTangga(peta, x, z) != null ? 0 : null };
}

/* Koreksi kisi jalan dari model 3D, per petak 200 x 112: 1 = tertutup (sungai tanpa jembatan, pagar/tembok panjang).
 * tutup(a, b) = kisi lama, koordinat persen */
export function koreksi(P, T, tutup, asal, tujuan = []) {
  const W = 200, Hh = 112, m = new Uint8Array(W * Hh), dinding = new Uint8Array(W * Hh);
  T.susur((x, z) => { const [a, b] = keP(x, z); return tutup(a, b) && T.ada(x, z, P.tinggi(x, z) + .8, P.tinggi(x, z) + 2); });
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const a = (i + .5) / W * 100, b = (j + .5) / Hh * 100, [x, z] = dariP(a, b), y = T.pijak(x, z), n = j * W + i;
    const tg = T.tangga(x, z); if (tg != null) { m[n] = tg; continue; }   // anak tangga bukan tembok; pagarnya tembok
    if (P.air != null && y < P.air + .05 || y < JURANG) m[n] = 1;
    else if (T.ada(x, z, y + .7, y + 1.5)) dinding[n] = 1;
  }
  /* hanya deretan panjang yang dianggap pagar: tiang, bangku, dan kendaraan tetap boleh dilewati */
  const lihat = new Uint8Array(W * Hh);
  for (let n = 0; n < W * Hh; n++) {
    if (!dinding[n] || lihat[n]) continue; const g = [n]; lihat[n] = 1; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let u = 0; u < g.length; u++) { const i = g[u] % W, j = (g[u] - i) / W, [x, z] = dariP((i + .5) / W * 100, (j + .5) / Hh * 100); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const v = (j + q) * W + i + p; if (i + p >= 0 && i + p < W && v >= 0 && v < W * Hh && dinding[v] && !lihat[v]) { lihat[v] = 1; g.push(v); } } }
    if (Math.hypot(x1 - x0, z1 - z0) >= 7) for (const v of g) m[v] = 1;
  }
  if (asal) sambung(m, T, tutup, asal, tujuan);
  return m;
}

/* jaring pengaman: tujuan yang tadinya terjangkau harus tetap terjangkau. Koreksi di jalur terpendek ke sana dibatalkan.
 * asal = [x, y] titik muncul, tujuan = [[x, y], …] dalam persen */
function sambung(m, T, tutup, asal, tujuan) {
  const W = 200, Hh = 112, pr = (i) => [(i % W + .5) / W * 100, ((i / W | 0) + .5) / Hh * 100], buka = new Uint8Array(W * Hh);
  for (let i = 0; i < W * Hh; i++) { const [x, y] = pr(i); buka[i] = x > 2 && x < 98 && y > 4 && y < 98 && !tutup(x, y); }
  const dekat = (i, [x, y]) => { const [a, b] = pr(i); return Math.hypot(a - x, (b - y) * 1.5) / 3 < 1.9; };
  /* BFS dari titik muncul; ongkos = banyaknya petak koreksi yang dilewati */
  const cari = () => {
    const ongkos = new Int32Array(W * Hh).fill(1e9), dari = new Int32Array(W * Hh).fill(-1); let s = -1, d = 1e9;
    for (let i = 0; i < W * Hh; i++) if (buka[i] && !m[i]) { const [a, b] = pr(i), j = Math.hypot(a - asal[0], b - asal[1]); if (j < d) { d = j; s = i; } }
    if (s < 0) return { ongkos, dari };
    let kini = [s], lain = []; ongkos[s] = 0;
    for (let c = 0; kini.length; c++, kini = lain, lain = []) for (let n = 0; n < kini.length; n++) {
      const i = kini[n]; if (ongkos[i] !== c) continue;
      for (const j of [i - 1, i + 1, i - W, i + W]) { if (j < 0 || j >= W * Hh || !buka[j]) continue; const v = c + m[j]; if (v < ongkos[j]) { ongkos[j] = v; dari[j] = i; (m[j] ? lain : kini).push(j); } }
    }
    return { ongkos, dari };
  };
  for (const t of tujuan) {
    const { ongkos, dari } = cari(); let s = -1, v = 1e9;
    for (let i = 0; i < W * Hh; i++) if (ongkos[i] < v && dekat(i, t)) { v = ongkos[i]; s = i; }
    for (let i = s; v > 0 && i >= 0; i = dari[i]) if (m[i]) for (const j of [i, i - 1, i + 1, i - W, i + W]) if (buka[j] && m[j]) { m[j] = 0; const [x, z] = dariP(...pr(j)); T.tambal(x, z); }
  }
}

/* warga: lembar potret 8 arah x 3 langkah yang sama dengan mode atas, dipasang di papan tegak yang selalu menghadap kamera */
const URUT = [1, 0, 2, 0], bayangT = () => kanvas(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(10,18,45,.5)"); g.addColorStop(1, "rgba(10,18,45,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }).tex;
function papanWarga(L, malam, bayang) {
  const c = document.createElement("canvas"); c.width = L.k.width; c.height = L.k.height; c.getContext("2d").drawImage(L.k, 0, 0);
  const t = new THREE.CanvasTexture(c), nx = Math.round(L.k.width / L.w), ny = Math.round(L.k.height / L.h); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.repeat.set(1 / nx, 1 / ny);
  const m = bidang(7 * SK, 6.6 * SK * 1.08, new THREE.MeshBasicMaterial({ map: t, alphaTest: .45, toneMapped: false, color: malam ? "#c3cbea" : "#ffffff", side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = false; m.position.y = 2.7 * SK * 1.08;
  const b = bidang(2.1, 1.5, new THREE.MeshBasicMaterial({ map: bayang, transparent: true, depthWrite: false }), 0, .06, 0, -Math.PI / 2), g = kumpul(m, b); b.castShadow = false; b.renderOrder = 1;
  return { g, m, pose(arah, langkah) { t.offset.set((arah % nx) / nx, 1 - (langkah + 1) / ny); } };
}

/**
 * o = { wadah, W, sc, peta, kar, hemat, malam, terhalang(x, y), warga() → [{ id, n, x, y }], pintu: titik bertanda, ketuk(x, y), bicara(n), tutup() }
 * Kembalian (sesudah siap digambar): { langkah(dt, keys) → true kalau pemain bergerak, sudut(), sepeda(), tutup() }
 */
export async function bukaJalan(o) {
  let siap, gagal; const janji = new Promise((a, b) => { siap = a; gagal = b; }); janji.catch(() => {});
  const S = await buka3D({ lapis: o.wadah, ikon: "", judul: "", nama: "Mode 3D", kar: o.kar, hemat: o.hemat, malam: o.malam, rasio: 1.5 }, async (S) => { try { siap(await susun(S, o)); } catch (e) { gagal(e); throw e; } }, () => { gagal(Error("ditutup")); o.tutup?.(); });
  const J = await janji; J.tutup = S.tutup; return J;
}

async function susun(S, o) {
  const { W } = o, dlm = !!o.ruang, sk = o.skala || 1, dariPersen = (x, y) => dariP(x, y).map(v => v * sk), kePersen = (x, z) => keP(x / sk, z / sk), D = await dunia(S, o.peta, dlm ? { ruang: 1, skala: sk } : { skala: sk, ...(o.laut ? { luas: 1 } : {}) }), P = D.P, O = await S.orang(), T = padat(P, dlm ? "" : o.peta), { bebas, pijak } = T, pemain = new THREE.Group(), badan = new THREE.Group();
  if (!dlm && o.peta !== "arena") o.koreksi?.(koreksi(P, T, o.kisi, o.asal, o.tujuan));   // sungai, jembatan, dan pagar di mode 3D
  for (const b of o.bilik || []) { const g = await model("rokok", S.info.malam), [bx, bz] = dariPersen(b.x, b.y); g.position.set(bx, pijak(bx, bz), bz); S.scene.add(g); }   // 喫煙所 di pinggir jalan
  /* pelataran batu di puncak tangga: pijakannya dari main-tangga.js, ini wujudnya */
  if (!dlm) { const batu = new THREE.MeshStandardMaterial({ color: "#b4ada0", roughness: .95 }); for (const t of TANGGA[o.peta] || []) { const pj = t.z - .5 - puncakTangga(t), tz = puncakTangga(t) + pj / 2; for (const [w, h, x, y] of [[t.lebar, t.tinggi, 0, t.tinggi / 2 - .04], [.5, .9, -t.lebar / 2 - .25, t.tinggi], [.5, .9, t.lebar / 2 + .25, t.tinggi]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, pj), batu); b.position.set(t.x + x, y, tz); b.receiveShadow = true; S.scene.add(b); } } }
  O.grup.scale.setScalar(SK); badan.add(O.grup); pemain.add(badan); S.scene.add(pemain);
  /* blob milik pemain diam di tanah, tidak ikut melompat atau berbaring */
  O.alas.scale.setScalar(SK); pemain.add(O.alas);
  if (!dlm) pasangLOD(S, P, pemain);   // sesudah padat(): tabrakan memakai mesh penuh
  const santai = (t = 0, k = 0) => { O.kanan.ke(-60 + k * 6, 121 + k * 12 + Math.max(0, -t) * 16, 8 - t * 40 + k * 8); O.kiri.ke(60 - k * 6, 121 + k * 12 + Math.max(0, t) * 16, 8 + t * 40 + k * 8); }; santai();   // tangan berlawanan dengan kaki
  const stik = S.kemudi([]); let sudut = localStorage.getItem(K_SUDUT) || "belakang"; if (!SUDUT.includes(sudut)) sudut = "belakang";
  let h = Math.PI / 2, yaw = Math.PI / 2, dongak = .3, jauh = dlm ? 6 : 8.2, tinggiAtas = dlm ? 30 : 46, bebasGeser = 0, kaki = 0, ayun = 0, kuat = 0, laju = 0, miring = 0, awal = true, sepeda = null, naik = false;
  /* malam: lampu hangat yang ikut pemain, dan langit yang lebih terang supaya jalan tetap kelihatan */
  const lampu = new THREE.PointLight("#ffd9a0", S.info.malam && !dlm ? 60 : 0, 26, 1.5); S.scene.add(lampu); if (S.info.malam && !dlm && !o.bos?.length) { S.langit.intensity = 2.5; S.langit.color.set("#a9b8f0"); S.langit.groundColor.set("#5d5f86"); S.surya.intensity = 1.5; S.r.toneMappingExposure = 1.25; }
  const kini = V(), tanah = (x, z) => pijak(x, z) + .02;

  /* pintu & tempat beraksi: petak kuning di tanah + papan nama */
  const petak = new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: .8, depthWrite: false, toneMapped: false }), tanda = o.pintu.map(t => { const [x, z] = dariPersen(t.x, t.y), p = bidang(dlm ? 1.1 : 1.7, dlm ? .8 : 1.2, petak, x, tanah(x, z) + .07, z, -Math.PI / 2), s = papanPintu(t.nama || t.label, t.bos && t.jp); p.castShadow = p.receiveShadow = false; s.position.set(x, tanah(x, z) + (t.bos ? 7.4 : dlm ? 3.7 : 4.3), z); S.scene.add(p, s); return { t, s, x, z }; });

  /* monster arena: berdiri di belakang petaknya, bernapas, dan menoleh ke pemain yang mendekat */
  const monster = [], BM = .62; for (const t of o.bos || []) { const [x, z] = dariPersen(t.x, t.y), g = new THREE.Group(); g.position.set(x, tanah(x, z), z - 2.2); S.scene.add(g); monster.push({ t, g, h: 0, f: monster.length * 1.7 }); }
  /* yang terdekat dimuat dulu */
  const antre = [...monster].sort((a, b) => Math.hypot(a.t.x - W.pos.x, a.t.y - W.pos.y) - Math.hypot(b.t.x - W.pos.x, b.t.y - W.pos.y)); for (let n = 0; n < 3; n++) (async () => { for (let b; b = antre.shift();) { try { const m = await model("bos-" + b.t.bos, S.info.malam); if (!S.hidup()) return; m.scale.setScalar(BM); b.g.add(m); b.m = m; } catch (e) { console.warn("monster 3D:", e.message); } } })();
  if (monster.length) S.tiap((dt, t) => { const kx = S.kam.position.x, kz = S.kam.position.z, gx = kini.x - kx, gz = kini.z - kz, gg = gx * gx + gz * gz || 1; for (const b of monster) { if (!b.m) continue; const u = Math.min(1, Math.max(0, ((b.g.position.x - kx) * gx + (b.g.position.z - kz) * gz) / gg)); b.m.visible = S.kam.position.y > 7 || u > .8 || Math.hypot(kx + gx * u - b.g.position.x, kz + gz * u - b.g.position.z) > 2; /* yang menghalangi kamera disembunyikan */ const dx = kini.x - b.g.position.x, dz = kini.z - b.g.position.z, d = Math.hypot(dx, dz), a = Math.sin(t * 2.2 + b.f), marah = d < 7; b.h += beda(d < 20 ? Math.atan2(dx, dz) : 0, b.h) * Math.min(1, dt * 3); b.g.rotation.y = b.h; b.m.scale.set(BM * (1 - a * .018), BM * (1 + a * .03), BM * (1 - a * .018)); b.m.position.y = marah ? Math.abs(Math.sin(t * 5 + b.f)) * .35 : LAYANG.has(b.t.bos) ? .5 + a * .25 : 0; b.m.rotation.z = marah ? Math.sin(t * 5 + b.f) * .05 : 0; } });


  /* warga: papan bergambar */
  const by = bayangT(), warga = new Map(), WT = new THREE.Group(); S.scene.add(WT);
  /* model 3D warga dibuat satu per satu, yang terdekat dulu, supaya permainan tidak tersendat */
  const orang = new Map(), maks = () => kualitas().orang[S.W < 700 ? 0 : 1]; S.lepas(() => { for (const v of orang.values()) v.o?.buang(); });
  const calon = () => o.warga().map(w => { const [x, z] = dariPersen(w.x, w.y); return { w, d: Math.hypot(x - kini.x, z - kini.z) }; }).sort((a, b) => a.d - b.d);
  const cetak = async () => {
    const MAKS = maks(), dekat = calon().slice(0, MAKS), n = dekat.find(k => k.w.kar && !orang.has(k.w.kunci) && k.d < DEKAT + 10); if (!n) return false;
    if (orang.size >= MAKS + 4) { const pakai = new Set(dekat.map(k => k.w.kunci)); for (const [k, v] of orang) if (!pakai.has(k) && v.o) { WT.remove(v.o.grup); v.o.buang(); orang.delete(k); break; } }
    const v = {}; orang.set(n.w.kunci, v); try { v.o = await warga3D(n.w.kar(), o.hemat ? 512 : 1024); if (!S.hidup()) { v.o.buang(); return false; } v.o.grup.scale.setScalar(SK / 100); v.o.grup.visible = false; WT.add(v.o.grup); } catch (e) { console.warn("warga 3D:", e.message); } return true;
  };
  const letakWarga = (dt, t) => {
    const ada = new Set();
    for (const w of o.warga()) {
      const k = w.id; ada.add(k); let q = warga.get(k);
      if (!q) { const L = document.getElementById(w.id)?.__lembar; if (!L) continue; const [x, z] = dariPersen(w.x, w.y); q = { ...papanWarga(L, S.info.malam, by), n: w.n, x, z, h: Math.random() * U, gerak: 0 }; warga.set(k, q); WT.add(q.g); }
      const [x, z] = dariPersen(w.x, w.y), dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz); q.x = x; q.z = z;
      if (d > .002 && d < 3) { q.h += beda(Math.atan2(dx, dz), q.h) * Math.min(1, dt * 8); q.gerak = .15; } else q.gerak -= dt;   // h = putaran badan: 0 menghadap +z
      if (W.dialog === w.n) q.h += beda(Math.atan2(kini.x - x, kini.z - z), q.h) * Math.min(1, dt * 6);
      const cx = S.kam.position.x - x, cz = S.kam.position.z - z, dk = Math.hypot(cx, cz); q.g.visible = dk < 90 && dk > 1.6; if (!q.g.visible) continue;
      const f = Math.atan2(cx, cz), jl = q.gerak > 0 ? 1 : 0, y = tanah(x, z); q.g.position.set(x, y, z); q.kuat = campur(q.kuat || 0, jl * .8, Math.min(1, dt * 7)); q.fase = (q.fase || 0) + dt * (jl ? 3 + Math.min(4, d / Math.max(dt, .001)) * 2.4 : 2);
      const m3 = q.m3 = dk < DEKAT || q.m3 && dk < DEKAT + 4 ? orang.get(w.kunci)?.o : null; q.m.visible = !m3; if (m3) { m3.grup.position.set(x, y, z); m3.grup.rotation.y = q.h; m3.jalan(q.fase, q.kuat); m3.grup.visible = true; m3.pakai = t; } else { q.m.rotation.y = f; q.pose((Math.round(beda(q.h, f) / (Math.PI / 4)) + 8) % 8, jl ? URUT[Math.floor(t * 8) % 4] : 0); }
    }
    for (const v of orang.values()) if (v.o && v.o.pakai !== t) v.o.grup.visible = false;
    for (const [k, q] of warga) if (!ada.has(k)) { WT.remove(q.g); q.m.material.map.dispose(); q.m.material.dispose(); warga.delete(k); }
  };

  /* sentuhan: geser = memutar pandangan, cubit / roda = jarak kamera, ketuk = jalan ke situ atau menyapa warga */
  const c = S.r.domElement, jari = new Map(); let cubit = 0, gerak = 0, mulai = 0;
  const zum = (k) => { if (sudut === "atas") tinggiAtas = jepit(tinggiAtas * k, 26, 95); else jauh = jepit(jauh * k, 4.5, 16); };
  c.onpointerdown = (e) => { try { c.setPointerCapture(e.pointerId); } catch (x) {} jari.set(e.pointerId, [e.clientX, e.clientY]); cubit = 0; if (jari.size === 1) { gerak = 0; mulai = performance.now(); } else gerak = 99; };
  c.onpointermove = (e) => {
    const l = jari.get(e.pointerId); if (!l) return; const dx = e.clientX - l[0], dy = e.clientY - l[1]; l[0] = e.clientX; l[1] = e.clientY; gerak += Math.hypot(dx, dy);
    if (jari.size > 1) { const [a, b] = [...jari.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cubit) zum(cubit / d); cubit = d; return; }
    if (gerak < 8 || sudut === "atas") return; yaw -= dx * .0062; dongak = jepit(dongak + dy * .0045, sudut === "mata" ? -1.15 : -1.25, sudut === "mata" ? .7 : 1.15); bebasGeser = 1.6;
  };
  const lepas = (e, ketuk) => { const l = jari.get(e.pointerId); jari.delete(e.pointerId); if (ketuk && l && gerak < 8 && performance.now() - mulai < 450) sentuh(e); };
  c.onpointerup = (e) => lepas(e, true); c.onpointercancel = (e) => lepas(e, false); c.onwheel = (e) => zum(e.deltaY > 0 ? 1.1 : .91);
  function sentuh(e) {
    if (W.dialog === "aksi" || lawan()) return; const s = S.sinar(e), bk = c.getBoundingClientRect(); let dekat = null, jd = 44;
    for (const q of warga.values()) { if (!q.g.visible) continue; const v = V(q.x, q.g.position.y + 1.5, q.z); if (v.distanceTo(S.kam.position) > 45 || V().subVectors(v, S.kam.position).dot(s.direction) < 0) continue; const [a, b] = S.layar(v), d = Math.hypot(a - e.clientX + bk.left, b - e.clientY + bk.top); if (d < jd) { jd = d; dekat = q; } }
    if (dekat) { const [a, b] = kePersen(dekat.x, dekat.z); if (Math.hypot(dekat.x - kini.x, dekat.z - kini.z) < 7) o.bicara(dekat.n); else o.ketuk(a, b + 1.5); return; }
    const pp = tanda.map(q => ({ q, r: s.distanceToPoint(q.s.position), d: q.s.position.distanceTo(S.kam.position) })).filter(k => k.r < 1.3 && k.d < 60).sort((a, b) => a.d - b.d)[0]; if (pp) { o.ketuk(pp.q.t.x, pp.q.t.y); return; }
    const p = V(); for (let d = 1; d < 140; d += .4) { s.at(d, p); if (p.y <= tanah(p.x, p.z)) { o.ketuk(...kePersen(p.x, p.z)); return; } }
  }

  const boleh = (x, z) => { const [a, b] = kePersen(x, z); return a > 2 && a < 98 && b > 4 && b < 98 && !o.terhalang(a, b) && !(basah(x, z) && !basah(kini.x, kini.z)); };
  /* ujung jembatan dan tepi dermaga: pusat petaknya kering, pinggirnya sudah air. Jangan melangkah tercebur (yang sudah terlanjur di air boleh keluar) */
  const basah = (x, z) => { const y = pijak(x, z); return P.air != null && y < P.air - .1 || y < JURANG; };
  const letak = () => { const [x, z] = dariPersen(W.pos.x, W.pos.y); kini.set(x, tanah(x, z), z); };
  /** satu langkah pemain, dipanggil loop dunia.js */
  const langkah = (dt, keys) => {
    letak(); const mx = naik ? GOWES : LARI; let sx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), sy = (keys.up ? 1 : 0) - (keys.down ? 1 : 0), n = Math.hypot(sx, sy); if (keys.arah != null) n = sy = 1; if (n > 1) { sx /= n; sy /= n; } if (!n) { sx = stik.x; sy = stik.y; }
    n = Math.min(1, Math.hypot(sx, sy)); const henti = W.dialog === "aksi" || !!lawan(); if (henti || n < .12) n = 0; bebasGeser -= dt; let jalan = false;
    if (n) {
      W.jalur = null; const arah = keys.arah ?? (sudut === "atas" ? Math.PI / 2 : yaw) + Math.atan2(-sx, sy); /* keys.arah: untuk tes */ h += beda(arah, h) * Math.min(1, dt * (naik ? 5 : 11)); laju = campur(laju, mx * n, Math.min(1, dt * (naik ? 2.2 : 9)));
      if (bebasGeser < 0 && sudut !== "atas") yaw += beda(arah, yaw) * Math.min(1, dt * (sy < -.35 ? 0 : sudut === "mata" ? 1.5 : 1.1));   // kamera pelan-pelan ikut ke belakang karakter; mundur = kamera diam
      const dx = Math.cos(h) * laju * dt, dz = -Math.sin(h) * laju * dt, x = kini.x, z = kini.z, a = boleh(x + dx, z + dz), b = !a && boleh(x + dx, z), d = !a && !b && boleh(x, z + dz);
      if (a || b || d) { const [p, q] = kePersen(x + (a || b ? dx : 0), z + (a || d ? dz : 0)); W.pos.x = p; W.pos.y = q; jalan = true; if (!a) laju *= .9; } else laju = 0;
    } else if (W.jalur?.length && !henti) {   // ketukan: ikuti jalur yang sama dengan mode atas
      const p = W.jalur[0], vx = p.x - W.pos.x, vy = p.y - W.pos.y, m = Math.hypot(vx, vy); laju = campur(laju, mx, Math.min(1, dt * 6));
      const [ux, uz] = m ? dariPersen(W.pos.x + vx / m * .1, W.pos.y + vy / m * .1) : [kini.x, kini.z], per = Math.hypot(ux - kini.x, uz - kini.z) * 10 || 1, s = laju * dt / per;   // per = satuan dunia per persen ke arah itu
      if (m <= s) { W.pos.x = p.x; W.pos.y = p.y; W.jalur.shift(); if (!W.jalur.length) { W.jalur = null; W.tiba = true; } } else { W.pos.x += vx / m * s; W.pos.y += vy / m * s; }
      if (m) { const arah = Math.atan2(-(uz - kini.z), ux - kini.x); h += beda(arah, h) * Math.min(1, dt * 9); if (bebasGeser < 0 && sudut !== "atas") yaw += beda(arah, yaw) * Math.min(1, dt * 1.4); } jalan = true;
    } else laju = campur(laju, 0, Math.min(1, dt * 12));
    letak(); return jalan;
  };

  /* arah pandang yang paling lega, dimulai dari yang diinginkan */
  const arahLega = (dari, a0, e, j, l) => { let k = a0, m = -1; const d = V(); for (const x of l) { const a = a0 + x; d.set(-Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); const b = bebas(dari, d, j); if (b > m + .6) { m = b; k = a; } if (m >= j * .8) break; } return k; }, LEGA = [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1];
  /* sikap yang sama dengan mode atas, dibaca dari kelas karakter di peta (dn-me): olahraga, tidur, dan mengerjakan sesuatu (masak, mandi, mencuci). Lampu padam = layar meredup */
  const elMe = () => document.getElementById("dn-me"), terang0 = S.r.toneMappingExposure; let sikap = "", tSikap = 0, redup = 1, sisiS = 0, selimut = null, uapT = 0;
  const bacaSikap = () => { const m = elMe()?.className.match(/\bor-(push|squat|lompat|tidur)\b/); return m ? m[1] : W.dialog === "rumah" && document.getElementById("dn-mk") ? "kerja" : ""; };
  const KASUR = [24.6, 35.2, 1.02];   // kaki tidur di sini (persen peta kamar) dan tinggi kasurnya
  const pose = (dt, k) => {
    if (k !== sikap) {
      if (sikap) { O.R.jalan(0, 0); santai(); O.bungkuk(0); O.kepala(0, 0); O.grup.position.set(0, 0, 0); badan.rotation.set(0, h, 0); badan.position.set(0, 0, 0); if (selimut) selimut.visible = false; }
      sikap = k; tSikap = 0; ayun = kuat = 0; if (k) { const p = kini.clone(); p.y += 1.6; sisiS = k === "tidur" ? Math.PI / 2 + .5 : arahLega(p, k === "kerja" ? h - .8 : h + Math.PI - .7, .25, 6, [0, 1.4, .5, -.5, 2, 2.6, -1.2, 3.2]); }
    }
    if (!k) return false; tSikap += dt; const f = tSikap / 1.2 * U, n = (1 - Math.cos(f)) / 2, s = SK / 100;
    badan.rotation.set(0, h, 0); O.grup.rotation.y = Math.PI / 2;
    if (k === "push") { const a = .47 - n * .3, c = 182; badan.rotation.z = a - Math.PI / 2; O.R.jalan(0, 0); O.grup.position.y = 0; for (const [l, x] of [[O.kanan, -66], [O.kiri, 66]]) l.ke(x, c * Math.cos(a), c * Math.sin(a) - 8, [Math.sign(x), -.2, -.6]); O.kepala(0, -.35); }
    else if (k === "squat") { const d = n * 44; O.R.pijak([[10 + d, 4 - n * 6], [10 + d, 4 - n * 6]]); O.grup.position.y = -d * s; O.bungkuk(n * .22); O.kanan.ke(-40, 150 + n * 42, 30 + n * 62); O.kiri.ke(40, 150 + n * 42, 30 + n * 62); }
    else if (k === "lompat") { const q = Math.max(0, Math.sin(f)), d = Math.max(0, -Math.sin(f)) * 22; O.R.pijak([[10 + d, 0], [10 + d, 0]]); O.grup.position.y = q * 1.15 - d * s; const y = 130 + q * 130, x = 62 + Math.sin(q * Math.PI) * 34; O.kanan.ke(-x, y, 10); O.kiri.ke(x, y, 10); }
    else if (k === "kerja") { const a = Math.sin(tSikap * 5) * 9, b = Math.cos(tSikap * 5) * 7; O.R.jalan(0, 0); O.grup.position.y = 0; O.bungkuk(.1); O.kepala(0, .22); O.kanan.ke(-26 + a, 148 + b, 62); O.kiri.ke(30, 142, 58); if (document.querySelector(".dn-asap") && (uapT -= dt) < 0) { uapT = .22; const p = V(kini.x + Math.cos(h) * 1.5, kini.y + 1.9, kini.z - Math.sin(h) * 1.5); S.asap?.({ p: [p.x, p.y, p.z], v: [.1, .7, 0], ke: .5, keruh: .4 }); } }
    else {   // tidur: telentang di kasur, kepala di bantal, berselimut
      const [x, z] = dariPersen(KASUR[0], KASUR[1]), y = tanah(x, z) + KASUR[2]; if (!selimut) { const g = new THREE.SphereGeometry(1, 28, 16); selimut = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#5b7fc4", roughness: .95 })); selimut.scale.set(1.05, .5, 1.45); selimut.castShadow = selimut.receiveShadow = true; S.scene.add(selimut); }
      pemain.position.set(x, y, z); badan.rotation.set(0, 0, 0); O.grup.rotation.set(-Math.PI / 2, 0, 0); O.R.jalan(0, 0); O.kanan.ke(-46, 118, 16); O.kiri.ke(46, 118, 16); selimut.visible = true; selimut.position.set(x, y + .02 + Math.sin(tSikap * 1.6) * .02, z - 1.15);
    }
    if (k !== "tidur") O.grup.rotation.x = 0; return true;
  };
  let ngobrol = null, sisi = 0, pendek = 99;
  const lawan = () => { for (const q of warga.values()) if (q.n === W.dialog) return q; return null; }, mata = V(), tj = V(), lh = V(), cx = V(), cl = V();
  S.tiap((dt, t) => {
    letak(); const q = lawan(); if (q) h += beda(Math.atan2(-(q.z - kini.z), q.x - kini.x), h) * Math.min(1, dt * 6);
    pemain.position.set(kini.x, campur(pemain.position.y, kini.y, awal ? 1 : Math.min(1, dt * 12)), kini.z);
    const st = document.getElementById("dn-stage"), rd = st?.querySelector(".dn-gelap") ? .3 : st?.querySelector(".ak-lampu") ? .26 : 1; redup = campur(redup, rd, Math.min(1, dt * 4)); S.r.toneMappingExposure = terang0 * redup;
    const sk = bacaSikap(); O.alas.visible = sk !== "tidur"; document.getElementById("dn-root")?.classList.toggle("dn-sikap", !!sk || W.dialog === "rumah");
    if (!naik && pose(dt, sk)) { /* sikap khusus */ }
    else if (naik) { badan.rotation.y = h; const b = beda(h, miring); miring = h; badan.rotation.x = campur(badan.rotation.x, jepit(-b / Math.max(dt, .001) * .05, -.25, .25), Math.min(1, dt * 6)); if (laju > .4) { kaki += dt * laju; sepeda.kayuh(O, kaki * 1.5); } }
    else {
      badan.rotation.set(0, h, 0); O.grup.rotation.y = Math.PI / 2; kuat = campur(kuat, jepit(laju / LARI), Math.min(1, dt * 9));
      if (kuat > .02) { kaki += dt * (3 + laju * 1.9); O.grup.position.y = -O.R.jalan(kaki, kuat) * SK / 100; santai(Math.sin(kaki) * kuat, kuat); O.bungkuk(kuat * .13); ayun = 1; } else if (ayun) { ayun = 0; kuat = 0; O.R.jalan(0, 0); santai(); O.grup.position.y = 0; O.bungkuk(0); }
    }
    letakWarga(dt, t); for (const k of tanda) { const d = k.s.position.distanceTo(S.kam.position); k.s.visible = sudut === "atas" ? d < 75 : dlm ? d < 14 && d > 2 : d < 42 && d > 5; k.s.material.opacity = sudut === "atas" ? 1 : dlm ? jepit((14 - d) / 3) : Math.min(jepit((42 - d) / 8), jepit((d - 5) / 3)); const b = dlm ? jepit(d / 26, .26, 1) : jepit(d / 24, .4, sudut === "atas" ? 1.7 : 1.15); k.s.scale.set(4.6 * b, 1.8 * b, 1); } petak.opacity = .62 + Math.sin(t * 3) * .18; lampu.position.set(kini.x + Math.cos(yaw) * -1.5, pemain.position.y + 5, kini.z + Math.sin(yaw) * 1.5 + 1); D.ikut(pemain.position);
  });
  if (!dlm) pasangPetak(S, P.grup);   // sesudah padat() & koreksi(): keduanya membaca jala peta yang utuh
  S.kamBebas((dt) => {
    const pot = S.W < S.H, q = lawan(), y = pemain.position.y, px = pemain.position.x, pz = pemain.position.z; let angkat = 0; O.pov(false);
    if (sudut === "atas") { S.kam.fov = 32; const j = tinggiAtas * (pot ? 1.15 : 1); tj.set(kini.x, y + j * .78, kini.z + j * .626); lh.set(kini.x, y + 1.2, kini.z); }
    else if (sudut === "mata" && !q && !sikap) { S.kam.fov = pot ? 72 : 60; O.pov(true); if (P.tutup) P.tutup.visible = true; mata.set(kini.x + Math.cos(yaw) * .25, y + (naik ? 2.75 : 2.62) + Math.abs(Math.sin(kaki)) * .05 * kuat, kini.z - Math.sin(yaw) * .25); S.kam.position.copy(mata); const e = dongak - .3; S.kam.lookAt(mata.x + Math.cos(yaw) * Math.cos(e), mata.y - Math.sin(e), mata.z - Math.sin(yaw) * Math.cos(e)); awal = true; S.kam.updateProjectionMatrix(); return; }
    else {
      S.kam.fov = pot ? 56 : 46; let a = yaw, e = Math.max(.06, dongak), j = jauh * (pot ? 1.1 : 1); lh.set(kini.x, y + 2.2, kini.z);
      if (q) { const r = Math.hypot(q.x - kini.x, q.z - kini.z); e = .18; j = Math.max(pot ? 7.5 : 6, r * (pot ? 1.9 : 1.1) + 2.5); lh.set((q.x + kini.x) / 2, y + (pot ? -.6 : .6), (q.z + kini.z) / 2); if (ngobrol !== q) { ngobrol = q; const k = Math.atan2(-(q.z - kini.z), q.x - kini.x); lh.y += 1; sisi = arahLega(lh, k + .8, e, j, [0, -1.6, .5, -2.1, 1, -2.6, -.5, 1.6]); lh.y -= 1; } a = sisi; } else { ngobrol = null; if (sikap) { a = sisiS; e = sikap === "tidur" ? .75 : .25; j = (sikap === "tidur" ? 5.4 : sikap === "kerja" ? 5 : 6) * (pot ? 1.25 : 1); lh.set(px, y + (sikap === "tidur" ? .2 : pot ? 1.1 : 1.8), pz - (sikap === "tidur" ? 1.4 : 0)); } }   // mengobrol: keduanya terlihat dari samping
      tj.set(lh.x - Math.cos(a) * Math.cos(e) * j, lh.y + Math.sin(e) * j, lh.z + Math.sin(a) * Math.cos(e) * j);
      const dr = tj.clone().sub(lh).normalize(); let bs = bebas(lh, dr, j); if (dlm && bs < 4) bs = Math.max(bs, bebas(lh, dr, j, 1)); if (bs < j) tj.copy(lh).addScaledVector(dr, bs); pendek = campur(pendek, bs, awal || bs < pendek ? 1 : 1 - Math.exp(-dt * 3)); if (pendek < j) tj.copy(lh).addScaledVector(dr, pendek);   // tembok di belakang: kamera langsung maju, mundurnya pelan
      tj.y = Math.max(tj.y, tanah(tj.x, tj.z) + .5);
      if (dongak < .06 && !q && !sikap) angkat = Math.tan(.06 - dongak) * tj.distanceTo(lh);   // geser melewati batas bawah = kamera diam, pandangan mendongak
      if (sikap) { const g = Math.min(pendek, j) * Math.tan(S.kam.fov * Math.PI / 360) * (pot ? .42 : .44 * S.W / S.H), gx = pot ? 0 : Math.sin(a) * g, gz = pot ? 0 : Math.cos(a) * g, gy = pot ? -g : 0; tj.x += gx; tj.y += gy * .3; tj.z += gz; lh.x += gx; lh.y += gy; lh.z += gz; }   // kotak dialog di kanan (HP berdiri: di bawah), orangnya di sisi yang kosong
    }
    if (awal) { cx.copy(tj); cl.copy(lh); } else { cx.lerp(tj, 1 - Math.exp(-dt * 7)); cl.lerp(lh, 1 - Math.exp(-dt * 12)); } awal = false; S.kam.position.copy(cx); if (P.tutup) P.tutup.visible = sudut !== "atas" && cx.z < P.kotak[3] - .3 && cx.y < P.kotak[4] - .2; S.kam.lookAt(cl.x, cl.y + angkat, cl.z); S.kam.updateProjectionMatrix(); O.pov(sudut === "belakang" && !q && cx.distanceTo(cl) < 1.7);
  });
  letak(); for (let i = 0; i < 3; i++) await cetak();   // tiga orang terdekat sudah 3D sejak layar terbuka
  (async () => { while (S.hidup()) { await S.tunggu(450); if (!document.getElementById("dn-main")) await cetak(); } })();
  /* arah hadap pertama: jalan di depan lapang, kamera di belakang tidak terjepit, dan sebisanya ke tengah peta */
  const arahAwal = () => { const p = kini.clone().setY(kini.y + 2), d = V(), tengah = Math.atan2(kini.z, -kini.x); let k = Math.PI / 2, m = -1e9; for (let i = 0; i < 24; i++) { const a = i / 24 * U, c = Math.cos(a), s = Math.sin(a); d.set(-c * Math.cos(dongak), Math.sin(dongak), s * Math.cos(dongak)); const blk = bebas(p, d, jauh), dpn = Math.min(...[-.35, 0, .35].map(b => bebas(p, d.set(Math.cos(a + b), .03, -Math.sin(a + b)), 26))), n = blk / jauh * 2 + dpn / 26 * 2 + Math.cos(a - tengah) * .9; if (n > m) { m = n; k = a; } } return k; };
  letak(); yaw = h = arahAwal(); let memuat = false;
  return {
    langkah, S, sudut: () => sudut, naik: () => naik, info: () => ({ x: kini.x, y: pemain.position.y, z: kini.z, tanah: kini.y, h, yaw, kedalaman: P.air == null ? 0 : P.air - kini.y, warga: warga.size, orang: [...orang.values()].filter(v => v.o).length }),
    gantiSudut() { sudut = SUDUT[(SUDUT.indexOf(sudut) + 1) % SUDUT.length]; localStorage.setItem(K_SUDUT, sudut); dongak = .3; yaw = sudut === "belakang" ? arahLega(kini.clone().setY(kini.y + 2), h, dongak, jauh, LEGA) : h; awal = true; return sudut; },
    async sepeda() {
      if (memuat) return naik; if (!sepeda) { memuat = true; try { sepeda = await sepedaKecil(S.info.malam); badan.add(sepeda.grup); } finally { memuat = false; } }
      naik = !naik; sepeda.grup.visible = naik; miring = h; badan.rotation.set(0, h, 0);
      if (naik) sepeda.naik(O); else { O.grup.position.set(0, 0, 0); O.R.jalan(0, 0); santai(); O.bungkuk(0); ayun = kuat = 0; }
      return naik;
    },
  };
}
