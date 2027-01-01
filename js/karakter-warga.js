/* KARAKTER · WARGA — model karakter-3d.js diringkas jadi satu mesh dengan satu tekstur, supaya belasan warga 3D bisa berjalan bersamaan di HP.
 * Kaki dan tangan diayun di shader (rumus kaki sama dengan karakter-kaki.js). Satuan model: tinggi ±445, menghadap +z. */
import * as THREE from "./vendor/three.module.min.js";
import * as C from "./character.js?v=20270101km";
import { karakter3D, mutu } from "./karakter-3d.js?v=20270109f";
import { GLSL_KAKI, sikapJalan, tungkai } from "./karakter-kaki.js?v=20270109f";

/* potongan gambar yang dipakai tiap lapisan disusun ke satu kanvas; skala terbesar yang masih muat */
function susun(kotak, N) {
  const urut = kotak.map((k, i) => [k, i]).sort((a, b) => b[0].h - a[0].h);
  for (let s = 1.1; s > .1; s *= .94) {
    let x = 2, y = 2, t = 0, muat = true; const o = []; for (const [k, i] of urut) { const w = Math.ceil(k.w * s), h = Math.ceil(k.h * s); if (x + w + 2 > N) { x = 2; y += t + 4; t = 0; } if (w + 4 > N || y + h + 2 > N) { muat = false; break; } o[i] = [x, y, w, h]; x += w + 4; t = Math.max(t, h); }
    if (muat) return o;
  }
  return null;
}

export async function warga3D(kar, N = 1024) {
  mutu(true); let janji; try { janji = karakter3D(C, { ...kar.equipped, item_tangan: "none", aura: "none" }, kar.skinTone || "light", { hairColor: kar.hairColor, body: kar.body, bentuk: kar.bentuk }); } finally { mutu(false); }
  const g = await janji, T = tungkai(g), isi = g.children.filter(m => m.isMesh && m.geometry.index && !["aura", "kaca", "senjata"].includes(m.name) && (m.material.map || m === T?.mesh));
  const kt = isi.map(m => { if (!m.material.map) return { w: 6, h: 6 }; const uv = m.geometry.attributes.uv, c = m.material.map.image; let a = 1, b = 1, u = 0, v = 0; for (const i of m.geometry.index.array) { a = Math.min(a, uv.getX(i)); u = Math.max(u, uv.getX(i)); b = Math.min(b, uv.getY(i)); v = Math.max(v, uv.getY(i)); } a = Math.max(0, a); b = Math.max(0, b); u = Math.min(1, u); v = Math.min(1, v); return { c, a, b, u, v, w: Math.max(2, (u - a) * c.width), h: Math.max(2, (v - b) * c.height) }; });
  const letak = susun(kt, N); if (!letak) throw Error("atlas warga tidak muat"); const kan = document.createElement("canvas"), x = kan.getContext("2d"); kan.width = kan.height = N;
  const pos = [], nor = [], uv = [], col = [], bag = [], idx = [];
  isi.forEach((m, n) => {
    const p = m.geometry.attributes.position, q = m.geometry.attributes.normal, k = kt[n], [lx, ly, lw, lh] = letak[n], w = m.geometry.attributes.color, t = m.geometry.attributes.uv, awal = pos.length / 3, nama = m.name, peta = new Map();
    if (k.c) x.drawImage(k.c, k.a * k.c.width, (1 - k.v) * k.c.height, k.w, k.h, lx, ly, lw, lh); else { x.fillStyle = "#fff"; x.fillRect(lx - 1, ly - 1, lw + 2, lh + 2); }
    for (const i of m.geometry.index.array) { let j = peta.get(i); if (j == null) { j = awal + peta.size; peta.set(i, j); const px = p.getX(i); pos.push(px, p.getY(i), p.getZ(i)); nor.push(q.getX(i), q.getY(i), q.getZ(i)); if (k.c) uv.push((lx + (t.getX(i) - k.a) / (k.u - k.a || 1) * lw) / N, 1 - (ly + (k.v - t.getY(i)) / (k.v - k.b || 1) * lh) / N); else uv.push((lx + lw / 2) / N, 1 - (ly + lh / 2) / N); col.push(...(w ? [w.getX(i), w.getY(i), w.getZ(i)] : [1, 1, 1])); bag.push(nama === "tungkai" ? (px < 0 ? 1 : 2) : nama === "tangan" ? (px < 0 ? 3 : 4) : 0); } idx.push(j); }
    m.geometry.dispose(); m.material.dispose();
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute("bagian", new THREE.Float32BufferAttribute(bag, 1)); geo.setIndex(idx); geo.computeBoundingSphere();
  const tex = new THREE.CanvasTexture(kan); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const uK = { value: new THREE.Vector4() }, uT = { value: 0 }, mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: .8, alphaTest: .45, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uK = uK; s.uniforms.uT = uT;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute float bagian; uniform vec4 uK; uniform float uT;\n${GLSL_KAKI}`)
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nif(bagian>.5&&bagian<2.5){ vec2 s=bagian<1.5?uK.xy:uK.zw; objectNormal.yz=putarK(objectNormal.yz, s.x-s.y*(1.-smoothstep(40.,56.,position.y))); }")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nif(bagian>.5&&bagian<2.5){ vec2 s=bagian<1.5?uK.xy:uK.zw; transformed.yz=tekukK(transformed.yz,s.x,s.y); } else if(bagian>2.5){ float w=smoothstep(38.,48.,abs(position.x)); vec2 q=putarK(transformed.yz-vec2(199.,0.),bagian<3.5?-uT:uT)+vec2(199.,0.); transformed.yz=mix(transformed.yz,q,w); }");
  };
  mat.customProgramCacheKey = () => "warga3D";
  const mesh = new THREE.Mesh(geo, mat), grup = new THREE.Group(); mesh.castShadow = true; mesh.receiveShadow = true; grup.add(mesh);
  return { grup, mesh, segi: idx.length / 3, /** f = fase, k = kekuatan jalan 0..1 */ jalan(f, k) { const p = sikapJalan(f, k); uK.value.set(...p.s[0], ...p.s[1]); uT.value = Math.sin(f) * .6 * k; mesh.position.y = -p.turun; }, buang() { geo.dispose(); tex.dispose(); mat.dispose(); } };
}
