/* KARAKTER · KAKI — kaki kanan & kiri yang terpisah dan berlutut untuk model karakter-3d.js. Lembar "kaki" aslinya menyambung kiri-kanan,
 * jadi melar seperti rok kalau dilangkahkan. Di sini bentuknya dicetak ulang jadi dua tabung bersepatu, warnanya diambil dari baju aslinya.
 * Dipakai karakter-rangka.js (pemain) dan karakter-warga.js (warga). Satuan model: pinggul y = 92, lutut 48, pergelangan 10, telapak 0, depan = +z. */
import * as THREE from "./vendor/three.module.min.js";

export const PINGGUL = 92, LUTUT = 48, KAKI = 10, PAHA = PINGGUL - LUTUT, BETIS = LUTUT - KAKI;
const RUAS = 14, halus = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };

/** sikap berjalan: f = fase (radian), k = kekuatan 0..1 → { s: [[pinggul, lutut] kanan (x<0), kiri (x>0)], turun: berapa badan turun supaya telapak menapak } */
export function sikapJalan(f, k) {
  const s = [0, Math.PI].map(b => { const p = f + b; return [(.06 + Math.sin(p) * .66) * k, (.14 + Math.max(0, Math.cos(p)) * 1.05) * k]; });
  return { s, turun: Math.min(...s.map(([a, l]) => PINGGUL - PAHA * Math.cos(a) - BETIS * Math.cos(a - l) - KAKI)) };
}
/** sudut pinggul & lutut supaya pergelangan sampai di (y, z) */
export function jangkau(y, z) {
  const dy = PINGGUL - y, d = Math.min(PAHA + BETIS - .5, Math.max(12, Math.hypot(dy, z))), c = (v) => Math.acos(Math.min(1, Math.max(-1, v)));
  return [Math.atan2(z, dy) + c((PAHA * PAHA + d * d - BETIS * BETIS) / (2 * PAHA * d)), Math.PI - c((PAHA * PAHA + BETIS * BETIS - d * d) / (2 * PAHA * BETIS))];
}

/** GLSL yang sama dengan tekuk() di bawah */
export const GLSL_KAKI = `vec2 putarK(vec2 p, float a){ float c=cos(a), s=sin(a); return vec2(p.x*c+p.y*s, p.y*c-p.x*s); }
vec2 tekukK(vec2 p, float a, float l){ vec2 q=putarK(p-vec2(${KAKI}.,0.),(l-a)*.75)+vec2(${KAKI}.,0.); q=mix(p,q,1.-smoothstep(9.,16.,p.x)); vec2 b=putarK(q-vec2(${LUTUT}.,0.),-l)+vec2(${LUTUT}.,0.); b=mix(q,b,1.-smoothstep(40.,56.,p.x)); return putarK(b-vec2(${PINGGUL}.,0.),a)+vec2(${PINGGUL}.,0.); }`;

/** lepaskan kaki asli dari grup dan pasang dua kaki baru. Kembalian: { mesh, asal, sikap([[pinggul, lutut], [pinggul, lutut]]) } */
export function tungkai(grup) {
  const lap = grup.children.filter(m => m.isMesh && ["kaki", "badan"].includes(m.name)), kk = lap.filter(m => m.name === "kaki"); if (!kk.length) return null;
  const baca = new Map(), piksel = (m, i) => {
    const c = m.material.map?.image; if (!c?.getContext) return null; if (!baca.has(c)) baca.set(c, c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data);
    const uv = m.geometry.attributes.uv, d = baca.get(c), k = (Math.min(c.height - 1, Math.max(0, Math.round((1 - uv.getY(i)) * c.height))) * c.width + Math.min(c.width - 1, Math.max(0, Math.round(uv.getX(i) * c.width)))) * 4; return d[k + 3] < 130 ? null : [d[k], d[k + 1], d[k + 2]];
  };
  const muka = (m) => { const p = m.geometry.attributes.position; let z = 0; for (let i = 0; i < p.count; i += 5) z += p.getZ(i); return z >= 0 ? 1 : -1; };
  const lembar = lap.map(m => ({ m, muka: muka(m), p: m.geometry.attributes.position })).reverse();   // lapisan teratas dulu
  const YS = []; for (let y = 100; y > 24; y -= 5) YS.push(y); for (let y = 22; y > 1; y -= 2.5) YS.push(y); YS.push(0);
  const warna = (sx, x, y, mk) => { for (const L of lembar) { if (L.muka !== mk) continue; let b = 26, n = -1; for (let i = 0; i < L.p.count; i++) { const dx = L.p.getX(i) * sx - x, dy = L.p.getY(i) - y, d = dx * dx + dy * dy; if (d >= b) continue; b = d; n = i; } if (n >= 0) { const w = piksel(L.m, n); if (w) return w; } } return null; };
  const pos = [], col = [], idx = [], C = new THREE.Color(), U = YS.length * (RUAS + 1);
  for (const sx of [-1, 1]) {
    let akhir = [60, 60, 70];
    YS.forEach((y, r) => {
      let a = 1e9, b = 0, z = 0; for (const m of kk) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { if (Math.abs(p.getY(i) - Math.max(5, Math.min(92, y))) > 5) continue; const x = p.getX(i) * sx; if (x > 1) { a = Math.min(a, x); b = Math.max(b, x); z = Math.max(z, Math.abs(p.getZ(i))); } } }
      if (a > b) { a = 3; b = 28; z = 16; } a = Math.max(2.2, a); const sol = halus(6, 0, y), lancip = 1 - sol * .22, cx = (a + b) / 2, rx = (b - a) / 2 * lancip * (1 - .1 * halus(60, 20, y) * halus(8, 18, y)), rz = z * .86 * lancip, ujung = 11 * halus(17, 8, y) * (1 - sol * .3);
      for (let j = 0; j <= RUAS; j++) {
        const t = j / RUAS * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), pz = s * rz; pos.push(sx * (cx + c * rx), y, pz + Math.max(0, s) * ujung);
        const w = warna(sx, cx + c * rx * .72, Math.max(3, Math.min(94, y)), s >= -.01 ? 1 : -1) || akhir; if (j === 4) akhir = w; C.setRGB(w[0] / 255, w[1] / 255, w[2] / 255, THREE.SRGBColorSpace); col.push(C.r, C.g, C.b);
        if (r && j < RUAS) { const o = sx < 0 ? 0 : U, q = o + (r - 1) * (RUAS + 1) + j, w2 = q + RUAS + 1; sx > 0 ? idx.push(q, q + 1, w2, q + 1, w2 + 1, w2) : idx.push(q, w2, q + 1, q + 1, w2, w2 + 1); }
      }
    });
    const o = sx < 0 ? 0 : U, d = o + (YS.length - 1) * (RUAS + 1); for (let j = 1; j < RUAS - 1; j++) sx > 0 ? idx.push(d, d + j, d + j + 1) : idx.push(d, d + j + 1, d + j);   // telapak
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide })); mesh.name = "tungkai"; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; grup.add(mesh);
  for (const m of kk) { grup.remove(m); m.geometry.dispose(); }
  for (const m of lap) if (m.name === "badan") {   // baju cewek menyimpan lapisan kaki sendiri di bawah roknya
    const p = m.geometry.attributes.position, ix = m.geometry.index.array, o = []; for (let i = 0; i < ix.length; i += 3) { const l = [ix[i], ix[i + 1], ix[i + 2]]; if (!l.every(v => p.getY(v) < 66 && Math.abs(p.getX(v)) < 32)) o.push(...l); } if (o.length < ix.length) m.geometry.setIndex(o);
  }
  const asal = Float32Array.from(pos), q = g.attributes.position.array, put = (y, z, a) => { const c = Math.cos(a), s = Math.sin(a); return [y * c + z * s, z * c - y * s]; };
  let lama = "";
  return { mesh, asal, sikap(s) {
    const kc = s.map(v => v.map(n => n.toFixed(3))).join(); if (kc === lama) return; lama = kc;
    for (let i = 0; i < asal.length; i += 3) {
      const [a, l] = s[asal[i] < 0 ? 0 : 1], y0 = asal[i + 1], z0 = asal[i + 2]; let y = y0, z = z0; const wt = halus(16, 9, y0), wl = halus(56, 40, y0);
      if (wt) { const [u, v] = put(y - KAKI, z, (l - a) * .75); y += (u + KAKI - y) * wt; z += (v - z) * wt; } if (wl) { const [u, v] = put(y - LUTUT, z, -l); y += (u + LUTUT - y) * wl; z += (v - z) * wl; }
      const [u, v] = put(y - PINGGUL, z, a); q[i + 1] = u + PINGGUL; q[i + 2] = v;
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  } };
}
