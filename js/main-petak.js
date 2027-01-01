/* PETAK — supaya HP tidak panas di mode 3D: peta luar dipotong per petak 20 × 20, jarak pandang dibatasi,
 * dan petak di luar jarak itu disembunyikan. Titik-titik modelnya dipakai bersama; yang dipotong hanya urutan segitiganya. */
import { dengarKualitas, kualitas } from "./main-hemat.js?v=adem4";   // jarak pandang ikut Low / Medium
import { THREE } from "./main-mesin.js?v=20270102c";

const UKURAN = 20;
const kunci = (x, z) => Math.floor(x / UKURAN) + "," + Math.floor(z / UKURAN);
const kelompok = (n, di) => { const m = new Map(); for (let i = 0; i < n; i++) { const k = di(i), a = m.get(k); if (a) a.push(i); else m.set(k, [i]); } return [...m.values()]; };
const tiru = (asal, g) => { const o = new THREE.Mesh(g, asal.material); o.position.copy(asal.position); o.quaternion.copy(asal.quaternion); o.scale.copy(asal.scale); for (const s of ["name", "castShadow", "receiveShadow", "renderOrder", "customDepthMaterial", "onBeforeRender"]) o[s] = asal[s]; o.frustumCulled = true; return o; };

/* jala biasa: segitiga dikelompokkan menurut titik tengahnya; kotak batasnya hanya dari titik milik petak itu */
function potongJala(m) {
  const g = m.geometry, p = g.attributes.position, ix = g.index.array, e = m.matrixWorld.elements, v = new THREE.Vector3();
  const tengah = (i) => { let x = 0, z = 0; for (let k = 0; k < 3; k++) { const a = ix[i * 3 + k], px = p.getX(a), py = p.getY(a), pz = p.getZ(a); x += e[0] * px + e[4] * py + e[8] * pz + e[12]; z += e[2] * px + e[6] * py + e[10] * pz + e[14]; } return kunci(x / 3, z / 3); };
  return kelompok(ix.length / 3, tengah).map((segi) => {
    const idx = new Uint32Array(segi.length * 3), kotak = new THREE.Box3(); let n = 0;
    for (const i of segi) for (let k = 0; k < 3; k++) { const a = ix[i * 3 + k]; idx[n++] = a; kotak.expandByPoint(v.set(p.getX(a), p.getY(a), p.getZ(a))); }
    const h = new THREE.BufferGeometry(); for (const s in g.attributes) h.setAttribute(s, g.attributes[s]); h.setIndex(new THREE.BufferAttribute(idx, 1)); h.boundingBox = kotak; h.boundingSphere = kotak.getBoundingSphere(new THREE.Sphere());
    return tiru(m, h);
  });
}

/* dedaunan (main-musim.js): shader-nya menaruh helai di aP dalam satuan dunia tanpa matriks benda, jadi bola batasnya dikembalikan ke ruang benda */
function potongDaun(m) {
  const g = m.geometry, aP = g.attributes.aP.array, n = g.attributes.aP.count, bagian = g.instanceCount / n, balik = m.matrixWorld.clone().invert(), v = new THREE.Vector3();
  return kelompok(n, (i) => kunci(aP[i * 4], aP[i * 4 + 2])).map((helai) => {
    const h = new THREE.InstancedBufferGeometry(), kotak = new THREE.Box3(); let besar = 0; h.index = g.index; for (const s of ["position", "normal", "uv"]) h.setAttribute(s, g.attributes[s]);
    for (const s of ["aP", "aN", "aW"]) { const a = g.attributes[s], x = new a.array.constructor(helai.length * 4); helai.forEach((i, j) => x.set(a.array.subarray(i * 4, i * 4 + 4), j * 4)); h.setAttribute(s, new THREE.InstancedBufferAttribute(x, 4, a.normalized)); }
    for (const i of helai) { kotak.expandByPoint(v.set(aP[i * 4], aP[i * 4 + 1], aP[i * 4 + 2])); besar = Math.max(besar, aP[i * 4 + 3]); }
    h.instanceCount = Math.round(helai.length * bagian);   // urutan helai tetap acak: mode hemat masih menggambar bagian yang sama banyaknya
    const bola = kotak.getBoundingSphere(new THREE.Sphere()); bola.radius += besar * 1.5; h.boundingSphere = bola.applyMatrix4(balik);
    return tiru(m, h);
  });
}

/**
 * peta = P.grup dari peta(); kubah = bola langit; warna = warna cakrawala, untuk kabut.
 * Kembalian: { atur(jarak) } — jarak = jauh kamera ke pemain saat pandangan atas, 0 untuk pandangan lain.
 */
export function pasangPetak(S, peta, kubah, warna) {
  const petak = []; let tinggi = 0;
  peta.updateMatrixWorld(true);
  for (const m of [...peta.children]) {
    const g = m.geometry, daun = g?.isInstancedBufferGeometry;
    if (!m.isMesh || !m.visible || !daun && !(g.index && g.index.count > 6000)) continue;   // laut, cincin, tebing: segelintir segitiga, biarkan. Tersembunyi = mesh asli yang diganti main-lod.js
    const baru = daun ? potongDaun(m) : potongJala(m), grup = new THREE.Group(); grup.add(...baru);
    peta.remove(m); g.dispose(); peta.add(grup); grup.updateMatrixWorld(true);
    for (const o of baru) { const bola = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); petak.push({ o, bola }); tinggi = Math.max(tinggi, bola.center.y + (o.geometry.boundingBox ? o.geometry.boundingBox.max.y * o.matrixWorld.getMaxScaleOnAxis() - bola.center.y : 0)); }
  }
  const dasar = () => Math.max(kualitas().jauh, tinggi + 25);   // peta bermenara (Skytree, Tokyo Tower): puncaknya harus tetap kelihatan saat mendongak
  const kabut = S.scene.fog; kabut.color.set(warna);
  const kamera = S.kam.position;
  function updateVisibility() {
    const batas = S.kam.far;
    for (const { o, bola } of petak) o.visible = Math.hypot(bola.center.x - kamera.x, bola.center.z - kamera.z) - bola.radius < batas;
  }
  let jarakAtas = 0;
  const atur = (jarak) => {
    jarakAtas = jarak; const jauh = jarak ? Math.max(dasar(), jarak + 45) : dasar(); if (S.kam.far === jauh) return;
    S.kam.far = jauh; kabut.near = jauh * .6; kabut.far = jauh * .97; kubah.scale.setScalar(jauh * .92 / kubah.geometry.parameters.radius); updateVisibility();   // projection matrix diperbarui pemanggil
  };
  atur(0); const jam = setInterval(updateVisibility, 200); S.lepas(() => clearInterval(jam));
  S.lepas(dengarKualitas(() => { atur(jarakAtas); S.kam.updateProjectionMatrix(); }));
  return { atur };
}
