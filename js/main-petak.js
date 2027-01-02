/* PETAK — supaya HP tidak panas di mode 3D: peta luar dipotong per petak 20 × 20, jadi petak di luar pandangan kamera
 * tidak ikut digambar (frustum culling three.js). Tidak ada kabut dan batas jarak: yang jauh tetap kelihatan, daunnya saja yang dijarangkan. Titik-titik modelnya dipakai bersama; yang dipotong hanya urutan segitiganya. */
import { dengarKualitas, kualitas } from "./main-hemat.js?v=20270116a";   // lebat daun ikut mutu grafik
import { THREE } from "./main-mesin.js?v=20270116a";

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
  const g = m.geometry, aP = g.attributes.aP.array, n = g.attributes.aP.count, balik = m.matrixWorld.clone().invert(), v = new THREE.Vector3();
  return kelompok(n, (i) => kunci(aP[i * 4], aP[i * 4 + 2])).map((helai) => {
    const h = new THREE.InstancedBufferGeometry(), kotak = new THREE.Box3(); let besar = 0; h.index = g.index; for (const s of ["position", "normal", "uv"]) h.setAttribute(s, g.attributes[s]);
    for (const s of ["aP", "aN", "aW"]) { const a = g.attributes[s], x = new a.array.constructor(helai.length * 4); helai.forEach((i, j) => x.set(a.array.subarray(i * 4, i * 4 + 4), j * 4)); h.setAttribute(s, new THREE.InstancedBufferAttribute(x, 4, a.normalized)); }
    for (const i of helai) { kotak.expandByPoint(v.set(aP[i * 4], aP[i * 4 + 1], aP[i * 4 + 2])); besar = Math.max(besar, aP[i * 4 + 3]); }
    h.userData.helai = helai.length;   // urutan helai tetap acak: cukup menggambar sebagian dari depan
    const bola = kotak.getBoundingSphere(new THREE.Sphere()); bola.radius += besar * 1.5; h.boundingSphere = bola.applyMatrix4(balik);
    return tiru(m, h);
  });
}

/** peta = P.grup dari peta() */
export function pasangPetak(S, peta) {
  const daunan = [], kam = S.kam.position; peta.updateMatrixWorld(true);
  for (const m of [...peta.children]) {
    const g = m.geometry, daun = g?.isInstancedBufferGeometry;
    if (!m.isMesh || !m.visible || !daun && !(g.index && g.index.count > 6000)) continue;   // laut, cincin, tebing: segelintir segitiga, biarkan. Tersembunyi = mesh asli yang diganti main-lod.js
    const baru = daun ? potongDaun(m) : potongJala(m), grup = new THREE.Group(); grup.add(...baru);
    peta.remove(m); g.dispose(); peta.add(grup); grup.updateMatrixWorld(true);
    if (daun) for (const o of baru) daunan.push({ g: o.geometry, bola: o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld) });
  }
  if (!daunan.length) return;
  /* pohon jauh kecil di layar: helainya dikurangi pelan-pelan sampai separuh, kecuali di Ultra */
  const jarangkan = () => { const { daun, lod } = kualitas(); for (const { g, bola } of daunan) { const d = Math.max(0, Math.hypot(bola.center.x - kam.x, bola.center.z - kam.z) - bola.radius); g.instanceCount = Math.ceil(g.userData.helai * daun * Math.max(.5, Math.min(1, 1.25 - d / lod[1] * .5))); } };
  jarangkan(); const jam = setInterval(jarangkan, 250); S.lepas(() => clearInterval(jam)); S.lepas(dengarKualitas(jarangkan));
}
