/* MAIN · HEMAT — supaya HP tidak panas di mode 3D: pilihan kualitas Low/Medium, bayangan bulat pengganti shadow map,
 * dan peta yang dipotong per petak: yang dekat dimuat, yang jauh jadi impostor (gambar petak itu sendiri di bidang yang menghadap kamera), yang sangat jauh dibuang. */
import * as THREE from "./vendor/three.module.min.js";
import { tingkat } from "./dunia-grafik.js?v=20270112b";

/* ---------- kualitas ---------- */
const K = "shirose-3d-kualitas";
export const KUALITAS = {
  low: { rasio: 1, fps: 24, jauh: 90, impostor: 45, gambar: 384 },
  medium: { rasio: 1.5, fps: 30, jauh: 140, impostor: 60, gambar: 512 },
};
let _q = null;
const baca = () => { try { return localStorage.getItem(K); } catch (e) { return null; } };
/** belum pernah dipilih: ikut mutu grafik Dunia (Hemat = Low) */
export const namaKualitas = () => _q || (KUALITAS[baca()] ? baca() : tingkat() === "hemat" ? "low" : "medium");
export const kualitas = () => KUALITAS[namaKualitas()];
export const pilihKualitas = (v) => { if (!KUALITAS[v]) return; _q = v; try { localStorage.setItem(K, v); } catch (e) {} globalThis.dispatchEvent?.(new Event(K)); };
export const dengarKualitas = (f) => { addEventListener(K, f); return () => removeEventListener(K, f); };

/* ---------- blob shadow ---------- */
let _bt = null;
const teksturBlob = () => {
  if (_bt) return _bt; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
  g.addColorStop(0, "rgba(10,18,45,.55)"); g.addColorStop(.6, "rgba(10,18,45,.35)"); g.addColorStop(1, "rgba(10,18,45,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return _bt = new THREE.CanvasTexture(c);
};
/** lingkaran gelap rata di tanah, di bawah karakter */
export function blob(lebar = 2.4, dalam = 1.9) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, dalam), new THREE.MeshBasicMaterial({ map: teksturBlob(), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = .04; m.renderOrder = 1; m.name = "blob"; return m;
}

/* ---------- impostor ---------- */
const _v = new THREE.Vector3();
/**
 * Memotret satu benda dari arah `arah` (dari benda ke kamera) ke render target tembus pandang, dengan cahaya panggung yang sama.
 * → { rt, lebar, tinggi, pusat: titik tengah gambar di dunia, putar: arah bidangnya }
 */
export function gambarImpostor(S, isi, kotak, arah, maks) {
  const c = kotak.getCenter(new THREE.Vector3()), R = kotak.getSize(_v).length() / 2;
  const kam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, R * 4); kam.position.copy(c).addScaledVector(arah, R * 2); kam.lookAt(c); kam.updateMatrixWorld();
  const keKam = kam.matrixWorldInverse; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < 8; i++) { _v.set(i & 1 ? kotak.max.x : kotak.min.x, i & 2 ? kotak.max.y : kotak.min.y, i & 4 ? kotak.max.z : kotak.min.z).applyMatrix4(keKam); x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); }
  Object.assign(kam, { left: x0, right: x1, top: y1, bottom: y0 }); kam.updateProjectionMatrix();
  const lebar = x1 - x0, tinggi = y1 - y0, k = maks / Math.max(lebar, tinggi);
  const rt = new THREE.WebGLRenderTarget(Math.max(16, Math.round(lebar * k)), Math.max(16, Math.round(tinggi * k)), { generateMipmaps: false });
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(); sc.environment = S.scene.environment; sc.environmentIntensity = S.scene.environmentIntensity;
  sc.add(new THREE.HemisphereLight(S.langit.color, S.langit.groundColor, S.langit.intensity));
  for (const l of [S.surya, S.tepi]) { const d = new THREE.DirectionalLight(l.color, l.intensity); d.position.copy(l.position).sub(l.target.position); sc.add(d); }
  sc.add(isi);
  const r = S.r, lama = r.getRenderTarget(), warna = r.getClearColor(new THREE.Color()), alfa = r.getClearAlpha();
  r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.render(sc, kam); r.setRenderTarget(lama); r.setClearColor(warna, alfa); sc.remove(isi);
  const pusat = c.clone().add(_v.set((x0 + x1) / 2, (y0 + y1) / 2, 0).applyQuaternion(kam.quaternion));
  return { rt, lebar, tinggi, pusat, putar: kam.quaternion.clone(), arah: arah.clone(), R };
}

/* ---------- potongan peta ---------- */
const PETAK = 48;   // sisi petak, satuan dunia
/* bagi segitiga satu mesh ke petak-petak menurut titik beratnya; larik titik aslinya tetap di CPU */
function potong(mesh, skala) {
  const g = mesh.geometry, P = g.attributes.position.array, I = g.index.array, s = mesh.scale.x * skala, di = new Map();
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 4, b = I[i + 1] * 4, c = I[i + 2] * 4;
    const k = Math.floor((P[a] + P[b] + P[c]) * s / 3 / PETAK) + "," + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) * s / 3 / PETAK);
    let l = di.get(k); if (!l) di.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]);
  }
  return [...di.entries()].map(([k, l]) => {
    const idx = Uint32Array.from(l), kotak = new THREE.Box3();
    for (const v of idx) kotak.expandByPoint(_v.set(P[v * 4], P[v * 4 + 1], P[v * 4 + 2]).multiplyScalar(s));
    return { k, idx, kotak };
  });
}
/* geometri GPU untuk satu petak: hanya titik yang dipakai */
function geometriPetak(g, idx) {
  const nomor = new Int32Array(g.attributes.position.count), asal = [], baru = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) { const v = idx[i]; if (!nomor[v]) nomor[v] = asal.push(v); baru[i] = nomor[v] - 1; }
  const h = new THREE.BufferGeometry();
  for (const n in g.attributes) { const a = g.attributes[n], u = a.itemSize, d = new a.array.constructor(asal.length * u); asal.forEach((v, i) => { for (let j = 0; j < u; j++) d[i * u + j] = a.array[v * u + j]; }); h.setAttribute(n, new THREE.BufferAttribute(d, u, a.normalized)); }
  h.setIndex(new THREE.BufferAttribute(baru, 1)); h.computeBoundingSphere(); return h;
}

/**
 * Ganti mesh besar peta (userData.potong) dengan petak yang dimuat menurut jarak ke pemain.
 * Kembalian: langkah(posisi pemain). Semua dibuang sendiri saat panggung ditutup.
 */
export function potongPeta(S, P) {
  const skala = P.grup.scale.x, petak = [], wadah = new THREE.Group(); S.scene.add(wadah);
  for (const m of P.grup.children.filter(o => o.userData.potong)) {
    for (const q of potong(m, skala)) petak.push({ ...q, asal: m, mesh: null, imp: null });
    P.grup.remove(m); m.geometry.dispose();   // salinan GPU-nya; larik CPU dipakai untuk membuat petak
  }
  const buatMesh = (q) => { const m = new THREE.Mesh(geometriPetak(q.asal.geometry, q.idx), q.asal.material); m.scale.setScalar(q.asal.scale.x * skala); return m; };
  /* bahan peta dipakai bersama semua petak, jadi yang dibuang per petak hanya geometrinya */
  const buangMesh = (q) => { if (!q.mesh) return; wadah.remove(q.mesh); q.mesh.geometry.dispose(); q.mesh = null; };
  const buangImp = (q) => { const p = q.imp; if (!p) return; wadah.remove(p.bidang); p.bidang.geometry.dispose(); p.bidang.material.map.dispose(); p.bidang.material.dispose(); p.rt.dispose(); q.imp = null; };
  const potret = (q, arah, maks) => {
    const m = q.mesh || buatMesh(q), induk = m.parent, o = gambarImpostor(S, m, q.kotak, arah, maks); if (induk) induk.add(m); else m.geometry.dispose();
    buangImp(q);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(o.lebar, o.tinggi), new THREE.MeshBasicMaterial({ map: o.rt.texture, alphaTest: .5 })); b.quaternion.copy(o.putar); b.name = "impostor"; wadah.add(b);
    q.imp = { ...o, bidang: b, maks };
  };
  const arah = new THREE.Vector3(), pusat = new THREE.Vector3();
  const kabut = S.scene.fog, dekat0 = kabut?.near, jauh0 = kabut?.far, daun = P.grup.children.filter(o => o.userData.jauh);
  const langkah = (pemain) => {
    const Q = kualitas(), kam = S.kam.position; let jatah = 1;   // paling banyak satu potret per frame
    /* kabut dan daun mengikuti jarak render, dihitung dari kamera (tampilan atas kameranya jauh dari pemain) */
    const dk = kam.distanceTo(pemain); if (kabut) { kabut.near = Math.min(dekat0, dk + Q.jauh * .55); kabut.far = Math.min(jauh0, dk + Q.jauh * 1.7); }
    for (const d of daun) d.userData.jauh.value = dk + Q.jauh;
    for (const q of petak) {
      const dx = Math.max(q.kotak.min.x - pemain.x, 0, pemain.x - q.kotak.max.x), dz = Math.max(q.kotak.min.z - pemain.z, 0, pemain.z - q.kotak.max.z), d = Math.hypot(dx, dz);
      if (d < Q.impostor + (q.mesh && !q.imp ? 6 : 0)) { buangImp(q); if (!q.mesh) wadah.add(q.mesh = buatMesh(q)); continue; }
      if (d > Q.jauh) { buangImp(q); buangMesh(q); continue; }
      q.kotak.getCenter(pusat); arah.subVectors(kam, pusat).normalize(); if (arah.y < .06) { arah.y = .06; arah.normalize(); }
      if (jatah && (!q.imp || q.imp.maks !== Q.gambar || q.imp.arah.dot(arah) < .975)) { jatah = 0; potret(q, arah, Q.gambar); }
      if (!q.imp) continue; buangMesh(q);
      /* bidangnya dimajukan ke arah kamera (arah sekarang, supaya titik tengahnya tidak bergeser di layar) agar kakinya tidak terpotong tanah, lalu dikecilkan */
      const p = q.imp, D = kam.distanceTo(p.pusat), maju = Math.min(p.R * .8, D * .5);
      p.bidang.position.copy(p.pusat).addScaledVector(arah.subVectors(kam, p.pusat).normalize(), maju); p.bidang.scale.setScalar((D - maju) / D);
    }
  };
  S.lepas(() => { for (const q of petak) { buangImp(q); buangMesh(q); } });
  return { langkah, info: () => ({ petak: petak.length, mesh: petak.filter(q => q.mesh).length, impostor: petak.filter(q => q.imp).length }) };
}
