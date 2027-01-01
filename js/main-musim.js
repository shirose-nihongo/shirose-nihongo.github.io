/* MAIN · MUSIM — warna tumbuhan, helai daun, dan butiran di udara menurut musim (semi, panas, gugur, dingin).
 * Model peta menyimpan NOMOR jenis tumbuhan (JENIS di tools/dunia-kyoto/ekspor3d.py), bukan warnanya, jadi satu berkas cukup untuk empat musim. */
import * as THREE from "./vendor/three.module.min.js";

/** musim & malam mengikuti tanggal dan jam perangkat, sama dengan suasana() di dunia.js */
export const musimKini = (t = new Date()) => ["dingin", "semi", "panas", "gugur"][Math.floor((t.getMonth() + 1) % 12 / 3)];
/* urutan = JENIS: -, sakura, sakuram, momiji, ginkgo, daun, daunm, matsu, umemerah, umeputih, rumput */
const WARNA = {
  semi: ["#fff", "#f7a8c4", "#fdd0de", "#f3b3c8", "#fcdbe5", "#7db551", "#9ccb62", "#3c7a4c", "#e2557e", "#fbeef0", "#7fb04a"],
  panas: ["#fff", "#4a8f45", "#66a94c", "#3f8548", "#5d9a45", "#4f9340", "#72ab48", "#2f6b45", "#4f9340", "#72ab48", "#6ba23e"],
  gugur: ["#fff", "#dd5a2a", "#ea8238", "#c23c26", "#eab93a", "#a2a045", "#c9a63f", "#3f6f45", "#eab93a", "#f0cf6a", "#b98a45"],
  dingin: ["#fff", "#8fa893", "#a9bdac", "#8fa893", "#9db3a0", "#86a18a", "#a3b8a5", "#4c7a62", "#e2557e", "#fbeef0", "#9aa268"],
};
/* bentuk helai: 0 daun bulat, 1 kelopak bunga, 2 daun menjari (momiji), 3 kipas (ginkgo), 4 jarum pinus */
const BENTUK = { semi: [0, 1, 1, 1, 1, 0, 0, 4, 1, 1, 0], panas: [0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0], gugur: [0, 2, 2, 2, 3, 0, 0, 4, 3, 3, 0], dingin: [0, 0, 0, 0, 0, 0, 0, 4, 1, 1, 0] };
export const palet = (musim) => WARNA[musim].map(c => new THREE.Color(c));

const kanvas = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
/* satu gambar per bentuk: serumpun helai, terang di atas dan teduh di bawah */
const SISI = 256, KOLOM = 3;
let _daun = null;
function lembarDaun() {
  if (_daun) return _daun; let bj = 5; const r = (a, b) => { bj = bj * 16807 % 2147483647; return a + bj / 2147483647 * (b - a); };
  const helai = [
    (x, s) => { x.moveTo(0, -s); x.quadraticCurveTo(s * .72, -s * .25, 0, s); x.quadraticCurveTo(-s * .72, -s * .25, 0, -s); },
    (x, s) => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; x.moveTo(0, 0); x.ellipse(Math.cos(a) * s * .5, Math.sin(a) * s * .5, s * .5, s * .34, a, 0, 7); } },
    (x, s) => { for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + (i / 14 - .5) * 4.7, d = i % 2 ? s * .42 : s * (1.05 - Math.abs(i - 7) * .055); x[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d); } x.lineTo(0, s * .55); },
    (x, s) => { x.moveTo(0, s); x.quadraticCurveTo(-s * .25, 0, -s * .95, -s * .3); x.quadraticCurveTo(-s * .5, -s * .95, -s * .06, -s * .8); x.lineTo(0, -s * .45); x.lineTo(s * .06, -s * .8); x.quadraticCurveTo(s * .5, -s * .95, s * .95, -s * .3); x.quadraticCurveTo(s * .25, 0, 0, s); },
    (x, s) => { for (let i = -4; i <= 4; i++) { const a = -Math.PI / 2 + i * .27; x.moveTo(Math.cos(a - .5) * s * .05, s * .5); x.lineTo(Math.cos(a) * s * 1.15, s * .5 + Math.sin(a) * s * 1.5); x.lineTo(Math.cos(a + .5) * s * .05 + s * .1, s * .5); } }];
  const c = kanvas(SISI * KOLOM, SISI * 2, (x) => {
    helai.forEach((f, k) => {
      const X = (k % KOLOM) * SISI, Y = Math.floor(k / KOLOM) * SISI, n = [34, 26, 24, 24, 30][k], T = [];
      for (let i = 0; i < n; i++) { const a = i * 2.4 + r(-.3, .3), d = Math.sqrt((i + .5) / n) * SISI * .355; T.push([Math.cos(a) * d, Math.sin(a) * d, r(0, 6.3), r(.85, 1.15)]); }
      T.sort((a, b) => b[1] - a[1] + r(-40, 40));
      for (const [a, b, p, u] of T) {
        const l = .8 - b / SISI * .5 + r(-.07, .07), v = Math.round(255 * Math.min(1, Math.max(.45, l)));
        x.save(); x.translate(X + SISI / 2 + a, Y + SISI / 2 + b); x.rotate(k === 1 || k === 0 ? p : Math.sin(p) * .9); x.beginPath(); f(x, SISI * [.105, .1, .11, .1, .1][k] * u); x.fillStyle = `rgb(${v},${v},${v})`; x.fill(); x.restore();
      }
    });
  });
  /* tepi tembus pandang diberi warna daun: tanpa ini ada garis gelap di sekeliling tiap helai */
  const k = c.getContext("2d"), im = k.getImageData(0, 0, c.width, c.height), d = new Uint8Array(im.data.buffer); for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 250) { const v = d[i + 3] ? Math.max(d[i], 170) : 190; d[i] = d[i + 1] = d[i + 2] = v; }
  const t = new THREE.DataTexture(d, c.width, c.height); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return _daun = t;
}

/** dedaunan: tiap helai = gambar serumpun daun yang menghadap kamera, cahayanya dihitung dari arah keluar tajuk → halus dari dekat maupun jauh */
export function dedaunan(b, o, { n, skala }, musim, { hemat, malam } = {}) {
  const u = new Uint8Array(b, o), pos = new Int16Array(b.slice(o, o + n * 6)), P = new Float32Array(n * 4), N = new Int8Array(n * 4), W = new Uint8Array(n * 4), pal = palet(musim), c = new THREE.Color();
  let q = n * 6; const uk = u.subarray(q, q += n), ar = new Int8Array(b, o + q, n * 3), jn = u.subarray(q += n * 3, q += n), tr = u.subarray(q, q + n), pakai = hemat ? Math.ceil(n * .55) : n, bs = hemat ? 1.28 : 1;
  for (let i = 0; i < n; i++) {
    P.set([pos[i] / skala, pos[n + i] / skala, pos[n * 2 + i] / skala, uk[i] / 32 * bs], i * 4); const j = jn[i] / 1; N.set([ar[i], ar[n + i], ar[n * 2 + i], BENTUK[musim][j]], i * 4);
    const g = tr[i] / 255 * (.88 + (i * 7919 % 97) / 97 * .24); c.copy(pal[j]); W.set([c.r, c.g, c.b].map(v => Math.min(255, Math.round(Math.sqrt(v * g) * 255))), i * 4);   // akar kuadrat: warna gelap tetap halus dalam 8 bit
    W[i * 4 + 3] = i * 37 % 256;
  }
  const kt = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(); g.index = kt.index; g.setAttribute("position", kt.attributes.position); g.setAttribute("normal", kt.attributes.normal); g.setAttribute("uv", kt.attributes.uv); g.instanceCount = pakai;
  g.setAttribute("aP", new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute("aN", new THREE.InstancedBufferAttribute(N, 4)); g.setAttribute("aW", new THREE.InstancedBufferAttribute(W, 4, true));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 260); const uT = { value: 0 }, uJ = { value: 1e4 }, map = lembarDaun(), salju = musim === "dingin";
  /* helai yang terlalu dekat kamera menyusut supaya pandangan tidak tertutup */
  const titik = `float px = aW.a * 6.283 + sin(uT * 1.1 + aP.x * .35 + aP.z * .22) * .1; vec2 qd = mat2(cos(px), sin(px), -sin(px), cos(px)) * position.xy * aP.w; vec4 mvPosition = viewMatrix * vec4(aP.xyz, 1.); mvPosition.xy += qd * smoothstep(1., 3.6, -mvPosition.z) * step(-mvPosition.z, uJ); mvPosition.x += sin(uT * 1.5 + aP.x * .5) * .05; gl_Position = projectionMatrix * mvPosition;`;   // uJ (jarak render): helai di luarnya berukuran nol
  const uvd = `float jd = aN.w; vUd = (vec2(mod(jd, ${KOLOM}.), floor(jd / ${KOLOM}. + .01)) + vec2(uv.x, 1. - uv.y)) / vec2(${KOLOM}., 2.);`, kepala = `attribute vec4 aP, aN, aW; uniform float uT, uJ; varying vec2 vUd;`;
  const m = new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = uT; s.uniforms.uJ = uJ; s.uniforms.uD = { value: map };
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${kepala} varying vec3 vWd; varying float vAt;`)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(aN.xyz);").replace("#include <begin_vertex>", `vec3 transformed = aP.xyz; ${uvd} vWd = aW.rgb * aW.rgb; vAt = normalize(aN.xyz).y;`).replace("#include <project_vertex>", titik);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uD; varying vec2 vUd; varying vec3 vWd; varying float vAt;")
      .replace("#include <color_fragment>", `vec4 td = texture2D(uD, vUd); if (td.a < .42) discard; diffuseColor.rgb = vWd * (td.r * td.r * 1.35 + .12);${salju ? " diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.91,1.), smoothstep(.25, .8, vAt + (td.r - .8) * 1.4) * .9);" : ""}`)
      .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;")   // dua sisi sama terang
      .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * ${malam ? ".05" : ".1"};`);   // cahaya yang tembus daun
  };
  m.customProgramCacheKey = () => "daun" + salju + !!malam;
  const md = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  md.onBeforeCompile = (s) => {
    s.uniforms.uT = uT; s.uniforms.uJ = uJ; s.uniforms.uD = { value: map };
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${kepala}`).replace("#include <begin_vertex>", `vec3 transformed = aP.xyz; ${uvd}`).replace("#include <project_vertex>", titik);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uD; varying vec2 vUd;").replace("#include <alphatest_fragment>", "if (texture2D(uD, vUd).a < .42) discard;");
  };
  const o3 = new THREE.Mesh(g, m); o3.customDepthMaterial = md; o3.castShadow = o3.receiveShadow = true; o3.frustumCulled = false; o3.onBeforeRender = () => { uT.value = performance.now() / 1000 % 1000; }; o3.name = "daun"; o3.userData.jauh = uJ; return o3;
}

/** butiran di udara: salju, kelopak sakura, daun gugur; kunang-kunang di malam musim panas. Kembalian: langkah(dt, posisi kamera) */
export function udara(scene, musim, { malam, hemat } = {}) {
  if (musim === "panas" && !malam) return () => {};
  const jatuh = { dingin: 1.9, semi: 1.1, gugur: 1.3, panas: 0 }[musim], N = Math.round({ dingin: 900, semi: 260, gugur: 200, panas: 70 }[musim] * (hemat ? .6 : 1)), a = new Float32Array(N * 3), w = new Float32Array(N * 3), c = new THREE.Color(), rw = { dingin: ["#ffffff"], semi: ["#ffd3e1", "#ffb7cf", "#fff0f5"], gugur: ["#dd5a2a", "#eab93a", "#b93a26", "#c98a3a"], panas: ["#e8ff9a"] }[musim];
  for (let i = 0; i < N; i++) { a.set([Math.random() * 60 - 30, Math.random() * (musim === "panas" ? 4 : 26), Math.random() * 60 - 30], i * 3); c.set(rw[i % rw.length]); w.set([c.r, c.g, c.b], i * 3); }
  const t = new THREE.CanvasTexture(kanvas(64, 64, (x) => {
    if (musim === "dingin" || musim === "panas") { const g = x.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, "#fff"); g.addColorStop(.35, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return; }
    x.fillStyle = "#fff"; x.translate(32, 32); x.rotate(.7); x.beginPath(); if (musim === "semi") { x.moveTo(0, 24); x.bezierCurveTo(-26, 4, -18, -24, -4, -24); x.lineTo(0, -17); x.lineTo(4, -24); x.bezierCurveTo(18, -24, 26, 4, 0, 24); } else { x.moveTo(0, -28); x.quadraticCurveTo(24, -2, 0, 28); x.quadraticCurveTo(-24, -2, 0, -28); } x.fill();
  }));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("color", new THREE.BufferAttribute(w, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: { dingin: .22, semi: .26, gugur: .38, panas: .3 }[musim], map: t, vertexColors: true, transparent: true, opacity: .9, depthWrite: false, toneMapped: musim !== "panas" })); p.frustumCulled = false; scene.add(p); let s = 0;
  return (dt, k) => { s += dt; p.position.set(Math.round(k.x / 4) * 4, 0, Math.round(k.z / 4) * 4); for (let i = 0; i < N; i++) { const j = i * 3; if (jatuh) { a[j + 1] -= dt * jatuh; if (a[j + 1] < 0) a[j + 1] = 26; if (musim !== "dingin") a[j] += Math.sin(s * 1.3 + i) * dt * .7; } else { a[j] += Math.sin(s * .5 + i) * dt * .6; a[j + 1] += Math.cos(s * .8 + i * 2) * dt * .3; } } if (musim === "panas") p.material.opacity = .55 + Math.sin(s * 2) * .35; g.attributes.position.needsUpdate = true; };
}
/** langit: [siang, malam] = tiga warna dari atas ke cakrawala + kabut + tanah luar */
export const LANGIT = {
  semi: [["#5b9fe0", "#a9d3f5", "#fbeaf1", "#e6e9f4", "#cfe0b8"], ["#0c1434", "#2c3a78", "#6f6fae", "#565f9c", "#6b7a70"]],
  panas: [["#2f80dc", "#7fc0f2", "#e2f3fc", "#d3e9f6", "#a9cf86"], ["#081433", "#1f3a74", "#4c76aa", "#46639a", "#55705c"]],
  gugur: [["#4f8fd0", "#a8cbe8", "#fbe6cf", "#ece0d4", "#d2b27c"], ["#0f1230", "#33346c", "#7a64a0", "#595a8e", "#7a6a5c"]],
  dingin: [["#3f86d6", "#8fc1f0", "#e6f1fc", "#dbe8f7", "#dfe8f6"], ["#0a1230", "#24356e", "#5a6aa6", "#4c5c98", "#8d9cc4"]],
};
/** tekstur daun dipakai bersama semua panggung: salinan GPU-nya dibuang saat satu panggung ditutup */
export const buangDaun = () => { _daun?.dispose?.(); };
