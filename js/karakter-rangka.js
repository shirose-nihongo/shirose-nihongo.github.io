/* KARAKTER · RANGKA — sendi untuk model karakter-3d.js: dua lengan ber-siku yang tangannya bisa diarahkan ke titik mana pun, telapak berjari, kaki duduk, dan kepala yang bisa menoleh.
 * Dipakai mini game close-up (js/main-dekat.js, js/main-wahana.js). Satuan = satuan model (tinggi ±445, kaki di y = 0, menghadap +z). */
import * as THREE from "./vendor/three.module.min.js";
import { jangkau, sikapJalan, tungkai } from "./karakter-kaki.js?v=20270109f";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const N = 22, R = 12, ATAS = 50, BAWAH = 50;

/** telapak dengan empat jari + jempol. bentuk: "genggam" (melingkari benda di sumbu y), "datar", "tunjuk", "peace" */
export function telapak(kulit, bentuk = "genggam", sisi = 1) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: kulit, roughness: .72 });
  const m = (geo, x, y, z, rx = 0, ry = 0, rz = 0, s) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); if (s) o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  m(new THREE.SphereGeometry(11.5, 22, 16), 0, 0, 0, 0, 0, 0, bentuk === "datar" ? [.95, 1.15, .55] : [1, 1.05, .82]);
  for (let i = 0; i < 4; i++) {
    const t = i - 1.5;
    if (bentuk === "datar") { const p = [15, 18, 17, 13][i]; m(new THREE.CapsuleGeometry(3.3, p, 5, 12), t * 5.6, 13 + p / 2 - Math.abs(t) * 1.5, 0, 0, 0, -t * .09); }
    else if (bentuk === "peace" && (sisi > 0 ? i < 2 : i > 1)) { const r = (i === 0 || i === 3 ? .24 : -.16) * sisi; m(new THREE.CapsuleGeometry(3.6, 19, 5, 12), t * 5 - Math.sin(r) * 12, 21, 2, 0, 0, r); }
    else if (bentuk === "tunjuk" && i === (sisi > 0 ? 0 : 3)) m(new THREE.CapsuleGeometry(3.5, 18, 5, 12), t * 5.2, 19, 2);
    else { m(new THREE.CapsuleGeometry(3.5, 9, 5, 12), 5 * sisi, t * -5.4, 9.5, 0, 0, Math.PI / 2 - .1 * sisi); m(new THREE.CapsuleGeometry(3.3, 7, 5, 12), -5.5 * sisi, t * -5.4, 14, 0, .9 * sisi, Math.PI / 2); }   // ruas pangkal & ujung jari melingkar
  }
  if (bentuk === "datar") m(new THREE.CapsuleGeometry(3.6, 9, 5, 12), -11 * sisi, 4, 1, 0, 0, .75 * sisi);
  else m(new THREE.CapsuleGeometry(3.7, 8, 5, 12), -8 * sisi, 6, 8, .5, 0, .7 * sisi);
  g.userData.mat = mat; return g;
}

/** pasang rangka pada grup karakter3D. Kembalian: { lengan: [kanan, kiri], duduk(), kepala(kiriKanan, atasBawah), buang() }; lengan.ke(x, y, z, siku) memindahkan tangan */
export function rangka(grup, kulit = "#f2c29b") {
  const asli = grup.children.filter(m => m.name === "tangan"), contoh = asli[0], out = { lengan: [] };
  asli.forEach(m => { m.visible = false; });
  grup.children.filter(m => m.name === "senjata").forEach(m => { m.visible = false; });
  /* baju lengan pendek menyimpan lengan telanjang di lapisan badan: titik berwarna kulit di samping badan dilipat ke dalam */
  const kl = new THREE.Color(kulit).getRGB({}, THREE.SRGBColorSpace);
  for (const m of [...grup.children]) {
    if (!m.isMesh || !["badan", "coret"].includes(m.name) || !m.material.map?.image) continue;
    const c = m.material.map.image, x = c.getContext?.("2d", { willReadFrequently: true }); if (!x) continue;
    const d = x.getImageData(0, 0, c.width, c.height).data, p = m.geometry.attributes.position, uv = m.geometry.attributes.uv; let ada = 0, tengah = 0, sama = 0;
    const kulitDi = (i) => { const k = (Math.min(c.height - 1, Math.round((1 - uv.getY(i)) * c.height)) * c.width + Math.min(c.width - 1, Math.round(uv.getX(i) * c.width))) * 4; return d[k + 3] < 40 ? null : d[k] - d[k + 2] > (kl.r - kl.b) * 140 && Math.abs(d[k] / 255 - kl.r) + Math.abs(d[k + 1] / 255 - kl.g) + Math.abs(d[k + 2] / 255 - kl.b) < .42; };
    for (let i = 0; i < p.count; i += 7) if (Math.abs(p.getX(i)) < 25 && p.getY(i) > 90 && p.getY(i) < 170) { tengah++; if (kulitDi(i)) sama++; }
    if (sama > tengah * .3) continue;   // bajunya sendiri mirip warna kulit: biarkan
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), y = p.getY(i); if (Math.abs(px) < 33 || y > 186 || y < 60) continue;
      if (kulitDi(i)) { p.setXYZ(i, Math.sign(px) * 30, y, p.getZ(i) * .3); ada = 1; }
    }
    if (!ada) continue;
    p.needsUpdate = true; m.geometry.computeVertexNormals();
    if (!grup.children.some(o => o.name === "isi")) {   // sela bekas lengan ditutup badan sewarna bajunya
      const w = []; for (let i = 0; i < p.count; i += 5) if (Math.abs(p.getX(i)) < 26 && p.getY(i) > 120 && p.getY(i) < 185) { const k = (Math.min(c.height - 1, Math.round((1 - uv.getY(i)) * c.height)) * c.width + Math.min(c.width - 1, Math.round(uv.getX(i) * c.width))) * 4; if (d[k + 3] > 200) w.push([d[k], d[k + 1], d[k + 2]]); }
      w.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); const q = w[w.length >> 1] || [240, 240, 240], isi = new THREE.Mesh(new THREE.CapsuleGeometry(31, 56, 10, 24), new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(q[0] / 255, q[1] / 255, q[2] / 255, THREE.SRGBColorSpace), roughness: .8 }));
      isi.name = "isi"; isi.position.set(0, 148, 0); isi.scale.set(1.16, 1, .92); isi.castShadow = isi.receiveShadow = true; grup.add(isi);
    }
  }
  for (const s of [-1, 1]) {   // -1 = tangan kanan karakter (kiri di layar saat menghadap kamera)
    const wadah = new THREE.Group(); grup.add(wadah);
    let peta = contoh?.material || new THREE.MeshStandardMaterial({ color: kulit }), uvBaris = null, geserX = 0;
    if (contoh) {
      const p = contoh.geometry.attributes.position, uv = contoh.geometry.attributes.uv, id = []; for (let i = 0; i < p.count; i++) if (p.getX(i) * s > 0) id.push(i);
      if (id.length) {
        let a = 1e9, b = -1e9; for (const i of id) { a = Math.min(a, p.getX(i)); b = Math.max(b, p.getX(i)); } const tengah = (a + b) / 2; geserX = Math.max(-6, Math.min(16, Math.abs(tengah) - 52));
        uvBaris = Array.from({ length: N + 1 }, (_, k) => { const y = 200 - k / N * 74; let m = [1e9, 0]; for (const i of id) { const j = Math.abs(p.getY(i) - y) * 2 + Math.abs(p.getX(i) - tengah); if (j < m[0]) m = [j, i]; } return [uv.getX(m[1]), uv.getY(m[1])]; });
      }
    }
    const geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * (R + 1) * 3), uvs = new Float32Array((N + 1) * (R + 1) * 2), idx = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= R; j++) { const k = i * (R + 1) + j; if (uvBaris) { uvs[k * 2] = uvBaris[i][0]; uvs[k * 2 + 1] = uvBaris[i][1]; } if (i < N && j < R) idx.push(k, k + 1, k + R + 1, k + 1, k + R + 2, k + R + 1); }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2)); geo.setIndex(idx);
    const mat = peta.clone(); mat.alphaTest = 0; mat.side = THREE.DoubleSide;
    const tabung = new THREE.Mesh(geo, mat); tabung.castShadow = tabung.receiveShadow = true; tabung.frustumCulled = false; tabung.name = "lengan"; wadah.add(tabung);
    const bola = new THREE.SphereGeometry(15, 18, 14); if (uvBaris) { const q = bola.attributes.uv; for (let k = 0; k < q.count; k++) q.setXY(k, uvBaris[1][0], uvBaris[1][1]); }
    const bahu = V(s * (37 + geserX), 199, 0), tutup = new THREE.Mesh(bola, mat); tutup.position.copy(bahu); tutup.castShadow = true; tutup.scale.set(.95, .95, .95); wadah.add(tutup);
    const tangan = new THREE.Group(); wadah.add(tangan);
    let isi = null;
    const L = {
      sisi: s, bahu, tangan, pos: V(s * 58, 122, 6), wadah,
      bentuk(b) { if (L.nama === b) return L; L.nama = b; if (isi) { tangan.remove(isi); isi.traverse(o => o.geometry?.dispose()); } isi = telapak(kulit, b, s); tangan.add(isi); return L; },
      /** pindahkan tangan; siku = arah tekukan (bawaan: ke luar-bawah) */
      ke(x, y, z, siku) {
        const t = L.pos.set(x, y, z), d = t.clone().sub(bahu), n = Math.max(1, d.length()), kali = Math.max(1, n / (ATAS + BAWAH) * 1.01), a = ATAS * kali, b = BAWAH * kali;
        const arah = d.divideScalar(n), c = Math.min(1, Math.max(-1, (a * a + n * n - b * b) / (2 * a * n))), tegak = (siku ? V(...siku) : V(s * .75, -1, -.35)); tegak.addScaledVector(arah, -tegak.dot(arah)).normalize();
        const sk = bahu.clone().addScaledVector(arah, a * c).addScaledVector(tegak, a * Math.sqrt(1 - c * c));
        const kurva = new THREE.CatmullRomCurve3([bahu.clone().add(V(-s * 8, 2, 0)), bahu, sk, t], false, "centripetal"), T = V(), P = V(), U = V(), W = V();
        for (let i = 0; i <= N; i++) {
          const u = i / N; kurva.getPoint(.12 + u * .88, P); kurva.getTangent(.12 + u * .88, T); U.set(0, 0, 1).addScaledVector(T, -T.z); if (U.lengthSq() < .05) U.set(1, 0, 0).addScaledVector(T, -T.x); U.normalize(); W.crossVectors(T, U);
          const jari = 15.5 - 5.5 * u;
          for (let j = 0; j <= R; j++) { const w = j / R * Math.PI * 2, k = (i * (R + 1) + j) * 3, cs = Math.cos(w) * jari, sn = Math.sin(w) * jari; pos[k] = P.x + U.x * cs + W.x * sn; pos[k + 1] = P.y + U.y * cs + W.y * sn; pos[k + 2] = P.z + U.z * cs + W.z * sn; }
        }
        geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); tangan.position.copy(t); return L;
      },
    };
    L.bentuk("genggam").ke(s * (58 + geserX), 122, 8); out.lengan.push(L);
  }
  const TK = tungkai(grup);
  /* kepala (dan semua yang menempel di atas leher) diputar di sekitar leher; hanya titik di atas y = 232 */
  const atas = grup.children.filter(m => m.isMesh && !["lengan", "tungkai", "badan", "tangan", "sayap", "pet", "aura", "senjata"].includes(m.name)).map(m => [m, m.geometry.attributes.position.array.slice()]);
  let lama = "";
  out.kepala = (yaw = 0, pitch = 0) => {
    const k = yaw.toFixed(2) + "/" + pitch.toFixed(2); if (k === lama) return; lama = k;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (const [m, a] of atas) {
      const p = m.geometry.attributes.position, q = p.array;
      for (let i = 0; i < a.length; i += 3) {
        const x = a[i], y = a[i + 1] - 236, z = a[i + 2], w = Math.max(0, Math.min(1, (y + 14) / 26)); if (!w) { q[i] = x; q[i + 1] = a[i + 1]; q[i + 2] = z; continue; }
        const y1 = y * cp - z * sp, z1 = y * sp + z * cp, x2 = x * cy + z1 * sy, z2 = z1 * cy - x * sy;
        q[i] = x + (x2 - x) * w; q[i + 1] = 236 + y + (y1 - y) * w; q[i + 2] = z + (z2 - z) * w;
      }
      p.needsUpdate = true;
    }
  };
  /** kaki ditekuk duduk: paha ke depan, betis turun. Pinggul di y = 92, telapak kaki di y = 92 - 50. n = 0..1, atau [kanan, kiri] untuk mengayuh */
  out.duduk = (n = 1, halus = true) => {
    const nk = [].concat(n); TK?.sikap([0, 1].map(i => { const v = nk[i] ?? nk[0]; return [v * 1.5, v * 1.5]; }));
    for (const m of [...grup.children]) {
      if (!m.isMesh || !["badan", "coret", "wajah"].includes(m.name)) continue;
      const p = m.geometry.attributes.position, a = m.userData.asalDuduk ||= p.array.slice();
      for (let i = 0; i < a.length; i += 3) {
        const x = a[i], y = a[i + 1], z = a[i + 2], t = 96 - y; if (t <= 0 || (m.name === "wajah")) continue;
        const paha = Math.min(t, 46), betis = Math.max(0, t - 46), lipat = Math.max(0, Math.min(1, (t - 38) / 16));
        // titik di paha: "depan" kaki (z) menghadap ke atas; di betis kembali menghadap depan
        const yb = 92 + z * .82 * (1 - lipat) - betis - (lipat ? 4 * lipat : 0), zb = paha + 4 + z * lipat;
        const w = Math.min(1, t / 14), n = nk[x > 0 && nk.length > 1 ? 1 : 0];
        p.array[i] = x * (1 + .06 * w); p.array[i + 1] = y + (yb - y) * n * w; p.array[i + 2] = z + (zb - z) * n * w;
      }
      p.needsUpdate = true; if (halus) m.geometry.computeVertexNormals();
    }
  };
  /** kaki berayun saat berjalan/berlari: a = sudut ayun (radian), kaki kanan & kiri berlawanan; kaki belakang menekuk */
  out.langkah = (a) => { TK?.sikap([-a, a].map(v => [v, Math.max(0, -v) * .9 + Math.abs(a) * .12])); };
  /** satu bingkai siklus jalan: f = fase, k = kekuatan 0..1. Kembalian = berapa satuan badan harus turun supaya telapak menapak */
  out.jalan = (f, k) => { const p = sikapJalan(f, k); TK?.sikap(p.s); return p.turun; };
  /** letakkan pergelangan kaki di (y, z): [kanan, kiri], mis. di pedal sepeda */
  out.pijak = (l) => TK?.sikap(l.map(([y, z]) => jangkau(y, z)));
  return out;
}
