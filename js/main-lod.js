/* MAIN · LOD — detail peta 3D menurut jarak kamera. Model peta satu mesh gabungan, jadi bangunannya dikenali otomatis
 * (bagian yang tersambung → kotak batas), lalu tiap bangunan diberi THREE.LOD:
 *   dekat  (0)  : semua segitiga
 *   sedang (25) : hanya bagian besar (dinding, atap, tenda, papan utama); makanan, huruf, dan pernak-pernik hilang
 *   jauh   (60) : satu kotak berwarna dinding & atapnya
 * THREE.LOD hanya MEMILIH levelnya. Yang digambar tetap satu mesh dengan satu bahan (1 draw call): indeksnya disusun ulang saat ada level berubah.
 * Mesh asli disembunyikan, bukan dibuang: tabrakan (padat di main-jalan.js) tetap memakai bentuk penuhnya. */
import { THREE } from "./main-mesin.js?v=20270102c";

export const JARAK = { sedang: 25, jauh: 60 };
const HISTERESIS = .08;        // baru kembali ke detail sesudah 8% lebih dekat, supaya tidak berkedip di batas
const BESAR = 1;               // diagonal bagian (satuan) yang masih digambar di level sedang
const MAKS_LEBAR = 9;          // bagian yang berdekatan digabung jadi satu bangunan selama tidak lebih lebar dari ini
const PETAK = 12;              // benda lepas (di luar bangunan) dikelompokkan per petak

/** mesh peta → { mesh, grup, ubah(kamera), info } */
export function buatLOD(asal, jarakJauh = JARAK.jauh) {
  const g = asal.geometry, P = g.attributes.position, Nr = g.attributes.normal, C = g.attributes.color, ix = g.index.array, s = asal.scale.x, n = P.count;

  /* 1. bagian yang tersambung lewat indeks. Titik di posisi sama sengaja TIDAK disatukan: kalau disatukan, makanan dan huruf
   * yang menempel di meja/papan ikut dianggap bagian besar dan tidak bisa dibuang di level sedang */
  const induk = new Int32Array(n); for (let i = 0; i < n; i++) induk[i] = i;
  const cari = (i) => { while (induk[i] !== i) i = induk[i] = induk[induk[i]]; return i; };
  for (let i = 0; i < ix.length; i += 3) { const a = cari(ix[i]); induk[cari(ix[i + 1])] = a; induk[cari(ix[i + 2])] = a; }
  const bagian = new Map();
  for (let i = 0; i < ix.length; i += 3) {
    const r = cari(ix[i]); let b = bagian.get(r); if (!b) bagian.set(r, b = { k: new THREE.Box3(), t: [] }); b.t.push(i);
    for (let j = 0; j < 3; j++) { const v = ix[i + j]; b.k.expandByPoint(_v.set(P.getX(v) * s, P.getY(v) * s, P.getZ(v) * s)); }
  }

  /* 2. bangunan = gabungan bagian yang tinggi; sisanya ikut bangunan yang memuatnya, atau petak benda lepas */
  const semua = [...bagian.values()], luas = (k) => (k.max.x - k.min.x) * (k.max.z - k.min.z);
  /* tumbuhan (tanda jenis di alfa warna, lihat bahanPeta) tidak pernah jadi bangunan atau ikut dikotakkan */
  for (const b of semua) { const w = C.itemSize === 4 ? C.getW(ix[b.t[0]]) : 0; b.tumbuh = w > .01 && w < .3; }
  const tegak = semua.filter(b => { const u = b.k.getSize(_v); return b.inti = !b.tumbuh && u.y >= 1.6 && Math.min(u.x, u.z) >= .5 && Math.max(u.x, u.z) <= MAKS_LEBAR; }).sort((a, b) => luas(b.k) - luas(a.k));
  const bangunan = [];
  for (const b of tegak) {
    const t = bangunan.find(B => B.k.intersectsBox(b.k) && (_k.copy(B.k).union(b.k).getSize(_v), Math.max(_v.x, _v.z) <= MAKS_LEBAR));
    if (t) { t.k.union(b.k); t.isi.push(b); } else bangunan.push({ k: b.k.clone(), isi: [b], gedung: true });
  }
  const petak = new Map();
  for (const b of semua) {
    if (b.inti) continue; const c = b.k.getCenter(_v), u = b.k.getSize(_w);
    let t = null; if (!b.tumbuh && Math.max(u.x, u.z) <= MAKS_LEBAR) for (const B of bangunan) if (c.x > B.k.min.x - .5 && c.x < B.k.max.x + .5 && c.z > B.k.min.z - .5 && c.z < B.k.max.z + .5 && (!t || luas(B.k) < luas(t.k))) t = B;
    if (!t) { const k = Math.floor(c.x / PETAK) + ":" + Math.floor(c.z / PETAK); t = petak.get(k); if (!t) petak.set(k, t = { k: new THREE.Box3(), isi: [] }); t.k.union(b.k); }
    t.isi.push(b);
  }

  /* 3. indeks tiap level; kotak level jauh ditambahkan di ujung buffer titik */
  const pos = [], nor = [], war = [], nol = n;
  const diag = (b) => b.k.getSize(_v).length();
  const indeks = (l) => { const a = []; for (const b of l) for (const i of b.t) a.push(ix[i], ix[i + 1], ix[i + 2]); return Uint32Array.from(a); };
  const kelompok = [...bangunan, ...petak.values()].map(B => {
    const penuh = indeks(B.isi), sedang = indeks(B.isi.filter(b => diag(b) >= BESAR));
    const u = B.k.getSize(new THREE.Vector3()), kotakkan = B.gedung && Math.min(u.x, u.z) >= 1.5 && u.y <= 14 && beratap(B, u);   // pohon, tiang, gerbang, & menara tinggi tidak dikotakkan
    const jauh = kotakkan ? kotak(B) : B.gedung ? sedang : indeks(B.isi.filter(b => diag(b) >= 1.5));
    const lod = new THREE.LOD(), c = B.k.getCenter(new THREE.Vector3()), r = Math.hypot(u.x, u.z) / 2;   // jarak dihitung dari tepi bangunan, bukan tengahnya
    lod.position.copy(c); lod.addLevel(new THREE.Object3D(), 0); lod.addLevel(new THREE.Object3D(), JARAK.sedang + r, HISTERESIS); lod.addLevel(new THREE.Object3D(), jarakJauh + r, HISTERESIS);
    return { lod, r, level: [penuh, sedang, jauh], kini: -1, gedung: !!B.gedung };
  });

  /* luas bidang yang menghadap ke atas (diproyeksikan ke tanah) minimal 85% tapaknya: rumah dan kios beratap, pohon dan tiang tidak */
  function beratap(B, u) {
    let a = 0;
    for (const b of B.isi) { if (b.k.max.y - B.k.min.y < 1.5) continue; for (const i of b.t) { _a.fromBufferAttribute(P, ix[i]); _b.fromBufferAttribute(P, ix[i + 1]).sub(_a); _c.fromBufferAttribute(P, ix[i + 2]).sub(_a); _b.cross(_c); if (_b.y > 0 && Nr.getY(ix[i]) > .35) a += _b.y * s * s / 2; } }
    return a >= u.x * u.z * .85;
  }

  function kotak(B) {
    const isi = B.isi.filter(b => diag(b) >= BESAR), warna = [[0, 0, 0, 0], [0, 0, 0, 0]], k = new THREE.Box3(); let tinggiAtap = 0;
    for (const b of isi) {
      k.union(b.k);
      for (const i of b.t) {
        const a = ix[i]; _a.fromBufferAttribute(P, a); _b.fromBufferAttribute(P, ix[i + 1]).sub(_a); _c.fromBufferAttribute(P, ix[i + 2]).sub(_a);
        const l = _b.cross(_c).length(), ny = Nr.getY(a), w = ny > .35 ? warna[1] : Math.abs(ny) <= .35 ? warna[0] : null; if (!w) continue;
        w[0] += C.getX(a) * l; w[1] += C.getY(a) * l; w[2] += C.getZ(a) * l; w[3] += l; if (w === warna[1]) tinggiAtap += _a.y * s * l;
      }
    }
    if (k.isEmpty()) return new Uint32Array(0);
    const [dinding, atap] = warna.map(w => w[3] ? [w[0] / w[3], w[1] / w[3], w[2] / w[3]] : null);
    const { x: x0, y: y0, z: z0 } = k.min, { x: x1, z: z1 } = k.max, y1 = atap ? (k.max.y + tinggiAtap / warna[1][3]) / 2 : k.max.y, out = [];
    const sisi = (t, nx, ny, nz, w) => { const m = nol + pos.length / 3; for (const [x, y, z] of t) { pos.push(x / s, y / s, z / s); nor.push(nx, ny, nz); war.push(...w); } out.push(m, m + 1, m + 2, m, m + 2, m + 3); };
    const d = dinding || atap || [.6, .6, .6], a = atap || d;
    sisi([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 0, 0, 1, d); sisi([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], 0, 0, -1, d);
    sisi([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], 1, 0, 0, d); sisi([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], -1, 0, 0, d);
    sisi([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 0, 1, 0, a);
    return Uint32Array.from(out);
  }

  /* 4. satu geometri: titik asli + titik kotak, satu bahan (bahan peta yang sama) */
  const total = n + pos.length / 3, gb = new THREE.BufferGeometry();
  const sambung = (a, tambah, isi) => { const x = new a.array.constructor(total * a.itemSize); for (let i = 0; i < n; i++) for (let j = 0; j < a.itemSize; j++) x[i * a.itemSize + j] = a.array[a.isInterleavedBufferAttribute ? i * a.data.stride + a.offset + j : i * a.itemSize + j]; const h = new THREE.BufferAttribute(x, a.itemSize, a.normalized); for (let i = 0; i < tambah; i++) isi(h, n + i, i); return h; };
  gb.setAttribute("position", sambung(P, total - n, (h, v, i) => h.setXYZ(v, Math.round(pos[i * 3]), Math.round(pos[i * 3 + 1]), Math.round(pos[i * 3 + 2]))));
  gb.setAttribute("normal", sambung(Nr, total - n, (h, v, i) => h.setXYZ(v, nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2])));
  gb.setAttribute("color", sambung(C, total - n, (h, v, i) => { h.setXYZ(v, war[i * 3], war[i * 3 + 1], war[i * 3 + 2]); if (C.itemSize === 4) h.setW(v, 0); }));
  const buf = new Uint32Array(kelompok.reduce((a, k) => a + Math.max(...k.level.map(l => l.length)), 0)), ib = new THREE.BufferAttribute(buf, 1); ib.setUsage(THREE.DynamicDrawUsage); gb.setIndex(ib);
  gb.boundingSphere = g.boundingSphere.clone();

  const mesh = new THREE.Mesh(gb, asal.material); mesh.scale.copy(asal.scale); mesh.castShadow = asal.castShadow; mesh.receiveShadow = asal.receiveShadow;
  const grup = new THREE.Group(); grup.add(mesh); for (const k of kelompok) { k.lod.autoUpdate = false; grup.add(k.lod); }   // level diatur ubah(), bukan renderer

  /** panggil tiap bingkai; true = ada bangunan yang berganti level */
  function ubah(kam, mata) {
    let beda = false;
    if (mata) _f.setFromProjectionMatrix(_m.multiplyMatrices(mata.projectionMatrix, mata.matrixWorldInverse));
    for (const k of kelompok) {
      k.lod.update(kam);
      /* di luar jarak pandang kamera (mata.far): tidak digambar sama sekali */
      _s.center.setFromMatrixPosition(k.lod.matrixWorld); _s.radius = k.r + 6;
      const luar = mata && !_f.intersectsSphere(_s), l = luar ? 3 : k.lod.getCurrentLevel();
      if (l !== k.kini) { k.kini = l; beda = true; }
    }
    if (!beda) return false;
    let o = 0; for (const k of kelompok) { const a = k.level[k.kini]; if (a) { buf.set(a, o); o += a.length; } }
    gb.setDrawRange(0, o); ib.clearUpdateRanges(); ib.addUpdateRange(0, o); ib.needsUpdate = true; return true;
  }
  const jumlah = (l) => kelompok.reduce((a, k) => a + k.level[l].length / 3, 0);
  return { mesh, grup, ubah, dipakai: () => gb.drawRange.count / 3, info: { bangunan: bangunan.length, petak: petak.size, segitiga: [jumlah(0), jumlah(1), jumlah(2)] } };
}
const _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _k = new THREE.Box3();

/** pasang di peta luar: mesh asli disembunyikan, versi LOD mengikuti kamera. Matikan untuk membandingkan: localStorage "shirose-dunia-lod" = "0" */
/* pemain = acuan jarak di mode jalan; tanpa pemain, jarak dihitung dari kamera. Dipasang dunia() (main-wahana.js) dan main-jalan.js. */
export function pasangLOD(S, P, pemain, jarakJauh) {
  if (localStorage.getItem("shirose-dunia-lod") === "0") return null;
  const t0 = performance.now(), asal = P.grup.children[0], L = buatLOD(asal, jarakJauh); L.info.ms = Math.round(performance.now() - t0); asal.visible = false; P.grup.add(L.grup);
  /* jarak dihitung dari titik paling jauh 9 satuan dari pemain ke arah kamera: di mode Atas kameranya tinggi,
   * tapi yang di sekitar pemain tetap harus detail penuh */
  const acuan = { matrixWorld: new THREE.Matrix4(), zoom: 1 }, t = new THREE.Vector3();
  S.tiap(() => { if (pemain) { t.subVectors(S.kam.position, pemain.position); if (t.length() > 9) t.setLength(9); acuan.matrixWorld.setPosition(t.add(pemain.position)); } else acuan.matrixWorld.setPosition(t.setFromMatrixPosition(S.kam.matrixWorld)); if (L.ubah(acuan, S.kam)) S.r.shadowMap.needsUpdate = true; });
  S.lod = L; return L;
}
