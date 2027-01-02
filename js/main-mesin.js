/* MAIN · MESIN — panggung three.js layar penuh untuk mini game Dunia: karakter pemain yang asli (karakter-3d.js + karakter-rangka.js), kamera yang mendekat halus,
 * tombol besar di jangkauan jempol, partikel asap/percikan, bunyi sintetis, dan pemuat model peta (assets/dunia/3d, dibuat tools/dunia-kyoto/ekspor3d.py).
 * Permainannya sendiri: main-dekat.js (close-up) dan main-wahana.js (kendaraan & wahana). Satuan: 1 = 100 satuan karakter (tinggi karakter ±4,45). */
import { urai } from "./main-padat.js?v=20261231c";
import * as THREE from "./vendor/three.module.min.js";
import { buangDaun, LANGIT, dedaunan, musimKini, palet } from "./main-musim.js?v=20270116b";
import { PARKIR } from "./data-parkir.js?v=20270109f";
import * as C from "./character.js?v=20270102a";
import { karakter3D, mutu } from "./karakter-3d.js?v=20270109f";
import { rangka } from "./karakter-rangka.js?v=20270102c";
import { furi } from "./dunia-label.js?v=20270102c";
import * as Suara from "./dunia-suara.js?v=20270102a";
import { turunkanKeHemat } from "./dunia-grafik.js?v=20270116b";
import { KUALITAS, blob, dengarKualitas, kualitas } from "./main-hemat.js?v=20270116b";
export { THREE };

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), campur = (a, b, t) => a + (b - a) * t, acak = (a = 1, b) => b == null ? Math.random() * a : a + Math.random() * (b - a);
export const licin = (t) => { t = jepit(t); return t * t * (3 - 2 * t); };
export const pilihAcak = (l) => l[Math.floor(Math.random() * l.length)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const FURI = /([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu;
export const polos = (s) => s.replace(FURI, "$1"), kana = (s) => s.replace(FURI, "$2");
export const ucapkan = (jp) => Suara.putar(Suara.kunci(polos(jp)), kana(jp));
export { furi };

const CSS = `body:has(#dn-main) #dn-root{visibility:hidden}#dn-main{position:fixed;inset:0;z-index:9500;background:#0d1c36;color:#fff;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-size:14px;animation:mn-masuk .35s ease both}
@keyframes mn-masuk{from{opacity:0;transform:scale(.94)}}
#dn-main canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.mn-latar{position:absolute;inset:-6%;background-repeat:no-repeat;filter:blur(7px) saturate(1.08);transform:scale(1.02)}
.mn-latar::after{content:"";position:absolute;inset:0;background:radial-gradient(90% 80% at 50% 42%,transparent 40%,rgba(6,16,40,.6)),linear-gradient(180deg,transparent 55%,rgba(6,16,40,.55))}
.mn-atas{position:absolute;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));display:flex;gap:8px;align-items:flex-start;pointer-events:none;z-index:3}
.mn-judul{flex:1;min-width:0;background:rgba(9,28,64,.78);border:1.5px solid #7db7ff;border-radius:14px;padding:7px 12px;pointer-events:auto;max-width:520px}
.mn-judul b{font-size:15px}.mn-judul p{margin:2px 0 0;font-size:13px;line-height:1.35}.mn-judul small{color:#cfe4ff}
.mn-judul button{background:none;border:0;color:inherit;font-size:15px;padding:0 4px;cursor:pointer}
.mn-atas>button{pointer-events:auto}
.mn-bulat{width:44px;height:44px;flex:none;border-radius:50%;border:2px solid #7db7ff;background:rgba(9,28,64,.82);color:#fff;font-size:18px;cursor:pointer}
.mn-kanan{margin-left:auto;display:flex;gap:8px;pointer-events:none}.mn-kanan button{pointer-events:auto}
.mn-bawah{position:absolute;left:0;right:0;bottom:0;padding:10px 12px calc(14px + env(safe-area-inset-bottom));z-index:3;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
.mn-kata{background:rgba(9,28,64,.82);border-radius:12px;padding:7px 14px;text-align:center;font-weight:600;max-width:min(94vw,520px);line-height:1.4}.mn-kata:empty{display:none}
.mn-ukur{width:min(86vw,360px);height:16px;border-radius:99px;background:rgba(9,28,64,.8);border:2px solid #fff;position:relative;overflow:hidden}
.mn-ukur i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#4fc3f7,#2979ff);border-radius:99px}
.mn-ukur u{position:absolute;top:0;bottom:0;background:#3ddc84aa}
.mn-ukur s{position:absolute;top:-2px;bottom:-2px;width:5px;margin-left:-2px;background:#ffd23f;border-radius:3px}
.mn-ukur[hidden]{display:none}
.mn-tombol{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;pointer-events:auto;max-width:min(96vw,640px)}
.mn-tombol:empty{display:none}
.mn-tombol button,.mn-hasil button{min-height:54px;min-width:92px;padding:8px 18px;border-radius:18px;border:2px solid #123a70;background:linear-gradient(#f4fbff,#bfe0ff);color:#10264a;font:inherit;font-weight:800;font-size:16px;box-shadow:0 5px 0 #123a70;cursor:pointer;touch-action:none;line-height:1.15}
.mn-tombol button small{display:block;font-weight:600;font-size:11px;color:#31548a}
.mn-tombol button.utama,.mn-hasil button.utama{background:linear-gradient(#4f9bff,#1e5aa8);color:#fff}.mn-tombol button.utama small{color:#d9ebff}
.mn-tombol button.tekan,.mn-tombol button:active{transform:translateY(4px);box-shadow:0 1px 0 #123a70}
.mn-tombol button:disabled{opacity:.45}
.mn-pop{position:absolute;z-index:2;font-weight:900;font-size:26px;color:#fff;-webkit-text-stroke:5px #123a70;paint-order:stroke fill;pointer-events:none;transform:translate(-50%,-50%);animation:mn-pop 1s ease-out both;white-space:nowrap}
@keyframes mn-pop{0%{opacity:0;transform:translate(-50%,-20%) scale(.6)}25%{opacity:1;transform:translate(-50%,-60%) scale(1.12)}100%{opacity:0;transform:translate(-50%,-150%)}}
.mn-hasil{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:rgba(6,16,40,.55);padding:16px;overflow:auto;touch-action:pan-y}
.mn-hasil>div{width:min(94vw,430px);background:linear-gradient(170deg,#f4fbff,#d3eaff);color:#10264a;border:3px solid #1e5aa8;border-radius:20px;padding:18px;text-align:center}
.mn-hasil h3{margin:0 0 6px;font-size:21px;color:#10264a}.mn-hasil .jp{font-size:19px;font-weight:700;margin:10px 0 2px}.mn-hasil p{margin:4px 0;color:#10264a}.mn-hasil .bint{font-size:30px;letter-spacing:4px}
.mn-hasil div.br{display:flex;gap:10px;justify-content:center;margin-top:14px}
.mn-muat{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;z-index:4;background:rgba(8,22,50,.55)}
.mn-stik{position:absolute;left:18px;bottom:calc(26px + env(safe-area-inset-bottom));width:128px;height:128px;border-radius:50%;background:rgba(9,28,64,.45);border:2px solid #ffffff99;z-index:4;touch-action:none}
.mn-stik i{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px;border-radius:50%;background:linear-gradient(#f4fbff,#9cc7ee);border:2px solid #123a70}
.mn-jempol{position:absolute;right:16px;bottom:calc(26px + env(safe-area-inset-bottom));z-index:4;display:flex;flex-direction:column;gap:12px;align-items:flex-end}
.mn-jempol button{width:78px;height:78px;border-radius:50%;border:2px solid #123a70;background:linear-gradient(#4f9bff,#1e5aa8);color:#fff;font:inherit;font-weight:800;font-size:14px;box-shadow:0 5px 0 #123a70;touch-action:none;cursor:pointer}
.mn-jempol button.k{width:60px;height:60px;background:linear-gradient(#f4fbff,#bfe0ff);color:#10264a;font-size:12px}
.mn-jempol button.tekan{transform:translateY(4px);box-shadow:0 1px 0 #123a70}
body:has(#dn-main) :is(.dn-hp,.dn-tawar){display:none}
#dn-3d{position:absolute;inset:0;z-index:10;overflow:hidden;touch-action:none;background:#0d1c36;animation:mn-masuk3 .5s ease both}#dn-3d canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}#dn-3d :is(.mn-atas,.mn-bawah,.mn-muat,.mn-jempol){display:none}
@keyframes mn-masuk3{from{opacity:0}}
@media (max-height:480px){.mn-judul p{display:none}.mn-tombol button{min-height:44px;padding:5px 14px}.mn-bawah{gap:5px;padding-bottom:8px}}
@media (prefers-reduced-motion:reduce){#dn-main,.mn-pop{animation-duration:.01s}}`;

/* ---------- bunyi sintetis (ketukan, nada, desis) ---------- */
let ac = null;
export const konteks = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) {} return ac; };
export const senyap = () => localStorage.getItem("shirose-dunia-suara") === "0" || window.Musik?.aktif?.() === false;
export const bunyi = {
  nada(f, lama = .25, jenis = "triangle", keras = .16, geser = 0) { const a = !senyap() && konteks(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = jenis; o.frequency.setValueAtTime(f, t); if (geser) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * geser), t + lama); g.gain.setValueAtTime(keras, t); g.gain.exponentialRampToValueAtTime(.0008, t + lama); o.connect(g).connect(a.destination); o.start(t); o.stop(t + lama + .02); },
  desis(lama = .2, f = 2000, keras = .12, q = .8) { const a = !senyap() && konteks(); if (!a) return; const n = Math.max(1, a.sampleRate * lama | 0), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = a.createBufferSource(), p = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; p.type = "bandpass"; p.frequency.value = f; p.Q.value = q; g.gain.value = keras; s.connect(p).connect(g).connect(a.destination); s.start(); },
  don(keras = .5) { bunyi.nada(150, .32, "sine", keras, .4); bunyi.desis(.06, 500, .14); }, ka() { bunyi.desis(.07, 2600, .3, 2); bunyi.nada(900, .05, "square", .05); },
  petik(f, keras = .16) { bunyi.nada(f, .8, "sawtooth", keras * .45); bunyi.nada(f * 2, .4, "triangle", keras * .5); },
  /** dengung terus-menerus (mesin, angin): kembalian { atur(frek, keras), henti() } */
  dengung(jenis = "sawtooth", saring = 400) { const a = !senyap() && konteks(); if (!a) return { atur() {}, henti() {} }; const o = a.createOscillator(), p = a.createBiquadFilter(), g = a.createGain(); o.type = jenis; p.type = "lowpass"; p.frequency.value = saring; g.gain.value = 0; o.connect(p).connect(g).connect(a.destination); o.start(); return { atur(f, k) { o.frequency.setTargetAtTime(f, a.currentTime, .08); g.gain.setTargetAtTime(k, a.currentTime, .1); }, henti() { g.gain.setTargetAtTime(0, a.currentTime, .05); o.stop(a.currentTime + .3); } }; },
};

/* ---------- bahan & bentuk ---------- */
const _m = new Map();
export const cat = (warna, kasar = .6, lain = {}) => { const k = warna + kasar + JSON.stringify(lain); if (!_m.has(k)) _m.set(k, new THREE.MeshPhysicalMaterial({ color: warna, roughness: kasar, ...lain })); return _m.get(k); };
export const kaca = (warna = "#ffffff", op = .28) => cat(warna, .06, { transparent: true, opacity: op, depthWrite: false, clearcoat: 1 });
const taruh = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = !m.material.transparent; m.receiveShadow = true; return m; };
/** kotak bersudut tumpul */
export function kotak(w, h, d, mat, x, y, z, rx, ry, rz, r = .06) {
  r = Math.min(r, w / 2 - .001, h / 2 - .001); const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
  const t = Math.min(r * .5, d / 2 - .001), g = new THREE.ExtrudeGeometry(s, { depth: d - t * 2, bevelEnabled: true, bevelThickness: t, bevelSize: t * .8, bevelOffset: -t * .8, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - t * 2) / 2); return taruh(new THREE.Mesh(g, mat), x, y, z, rx, ry, rz);
}
export const tabung = (r1, r2, h, mat, x, y, z, rx, ry, rz, n = 40) => taruh(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), mat), x, y, z, rx, ry, rz);
export const bola = (r, mat, x, y, z, s) => { const m = taruh(new THREE.Mesh(new THREE.SphereGeometry(r, 36, 26), mat), x, y, z); if (s) m.scale.set(...s); return m; };
export const donat = (r, t, mat, x, y, z, rx = Math.PI / 2, ry, rz, busur = Math.PI * 2) => taruh(new THREE.Mesh(new THREE.TorusGeometry(r, t, 16, 48, busur), mat), x, y, z, rx, ry, rz);
export const bubut = (pts, mat, x, y, z, n = 56) => { const m = taruh(new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), mat), x, y, z); return m; };
export const pipa = (pts, r, mat, n = 40, tutup = false) => taruh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), tutup), n, r, 12, tutup), mat));
export const bidang = (w, h, mat, x, y, z, rx, ry, rz) => taruh(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), x, y, z, rx, ry, rz);
export const kumpul = (...isi) => { const g = new THREE.Group(); isi.flat().forEach(m => m && g.add(m)); return g; };
/** tekstur kanvas: lukis(ctx, w, h) → { tex, x, ulang() } */
export function kanvas(w, h, lukis) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const o = { c, x, tex, w, h, ulang() { lukis?.(x, w, h); tex.needsUpdate = true; } }; o.ulang(); return o; }
export const teks = (s, w, h, { latar = null, warna = "#10264a", font = 60, tebal = 800, garis = null, radius = 20 } = {}) => kanvas(w, h, (x) => {
  x.clearRect(0, 0, w, h); if (latar) { x.fillStyle = latar; x.beginPath(); x.roundRect(0, 0, w, h, radius); x.fill(); } if (garis) { x.strokeStyle = garis; x.lineWidth = 8; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, radius); x.stroke(); }
  x.fillStyle = warna; x.textAlign = "center"; x.textBaseline = "middle"; const b = String(s).split("\n"); b.forEach((t, i) => { x.font = `${tebal} ${font}px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif`; x.fillText(t, w / 2, h / 2 + (i - (b.length - 1) / 2) * font * 1.25, w - 16); });
});
export const papan = (s, w, h, x, y, z, opsi = {}) => { const k = teks(s, Math.round(256 * w / h > 1400 ? 1400 : 256 * w / h), 256, { latar: "#fff", font: 110, ...opsi }); return taruh(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: k.tex, transparent: true, roughness: .7 })), x, y, z); };
let _asap = null;
const asapTex = () => _asap ||= kanvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.45, "rgba(255,255,255,.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }).tex;

/* ---------- pemuat model peta & kendaraan ---------- */
const _b = new Map();
const buka = (u) => { if (!_b.has(u)) { const p = fetch(u).then(r => { if (!r.ok) throw Error(r.status + " " + u); return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }); p.catch(() => _b.delete(u)); _b.set(u, p); if (_b.size > 6) _b.delete(_b.keys().next().value); } return _b.get(u); };
const D3 = new URL("../assets/dunia/3d/", import.meta.url).href, VER = "?v=20270114a";
const kepala = (b) => { const n = new DataView(b).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), 4 + n]; };
/* musim: "" = benda tanpa salju (ruangan, kendaraan). Tanda 6 x nomor jenis = tumbuhan, warnanya dari palet musim */
function bahanPeta(malam, musim) {
  const salju = musim === "dingin", tumbuh = musim ? { value: palet(musim) } : null;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    if (tumbuh) s.uniforms.uTb = tumbuh;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vDn; varying float vNy; varying float vTd;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nif (color.a > .9) transformed += normalize(objectNormal) * (.04 / length(modelMatrix[0].xyz));")   // bidang menyala (panel terang, jendela) sering rata dengan dinding: dimajukan 4 cm supaya tidak berebut kedalaman (garis-garis berkedip)
      .replace("#include <color_vertex>", "#include <color_vertex>\nvTd = color.a; vColor.rgb = pow(color.rgb, vec3(2.2)); vDn = (modelMatrix * vec4(position, 1.)).xyz; vNy = normalize(mat3(modelMatrix) * normal).y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${tumbuh ? "uniform vec3 uTb[11];" : ""}varying vec3 vDn; varying float vNy; varying float vTd;
      float acakS(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float derauS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(acakS(i),acakS(i+vec2(1,0)),f.x),mix(acakS(i+vec2(0,1)),acakS(i+vec2(1,1)),f.x),f.y);}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\ndiffuseColor.a = 1.; ${tumbuh ? "if(vTd<.3){ int jt=int(floor(vTd*42.5+.5)); if(jt>0){ if(vDn.y>2.2&&distance(vDn,cameraPosition)<6.5) discard; diffuseColor.rgb*=uTb[jt]; } }" : ""} ${salju ? "if(vTd<.3){ float n=derauS(vDn.xz*.7)*.65+derauS(vDn.xz*2.3)*.35; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,1.),smoothstep(1.22,1.3,vNy+n*.6)); }" : ""}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\nif(vTd>.51&&vTd<.53){ ${malam ? "diffuseColor.rgb = vec3(.02,.035,.1); totalEmissiveRadiance += vec3(.012,.022,.07);" : "totalEmissiveRadiance += diffuseColor.rgb * .55;"} }\nif(vTd>.9) totalEmissiveRadiance += diffuseColor.rgb * ${malam ? "1.7" : ".35"};`);
  };
  m.customProgramCacheKey = () => "peta" + malam + musim; return m;
}
function geometri(b) {
  const [k, o] = kepala(b), r = urai(b, o, k.titik, k.segi), g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(r.pos, 4)); g.setAttribute("normal", new THREE.BufferAttribute(r.nor, 4, true)); g.setAttribute("color", new THREE.BufferAttribute(r.warna, 4, true));
  g.setIndex(new THREE.BufferAttribute(r.idx, 1)); g.computeBoundingSphere(); return [g, 1 / k.skala, k];
}
/** satu benda (mobil, angsa, …); alasnya di y = 0, menghadap +x */
export async function model(nama, malam = false) { const [g, s] = geometri(await buka(D3 + "m-" + nama + ".bin" + VER)), m = new THREE.Mesh(g, bahanPeta(malam, "")); m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; return kumpul(m); }
/** peta utuh → { grup, tinggi(x, z), air: y permukaan air } */
/* sepeda parkir disamakan ukurannya dengan sepeda pemain (roda 1,2 satuan), berputar di tempatnya masing-masing */
function kecilkanParkir(g, s, L) {
  if (!L) return; const p = g.attributes.position, D = L.map(([x, z, a, h]) => ({ x: x / s, z: z / s, c: Math.cos(a), n: Math.sin(a), u: h * 1.52 / s, v: h * .6 / s, t: h * 2.1 / s, k: 1.2 / h }));
  /* titik di sekitar sepeda dikumpulkan per bagian yang menyatu (roda, rangka, keranjang), lalu tiap bagian ikut sepeda yang paling dekat: sepeda yang berdempetan tidak saling menarik */
  const dekat = new Uint8Array(p.count), induk = new Map(), cari = (i) => { let r = i; while (induk.get(r) !== r) r = induk.get(r); while (induk.get(i) !== r) { const n = induk.get(i); induk.set(i, r); i = n; } return r; };
  const milik = (d, x, z) => { const dx = x - d.x, dz = z - d.z; return Math.abs(dx) <= d.u && Math.abs(dz) <= d.u && Math.abs(dx * d.c + dz * d.n) <= d.u && Math.abs(dz * d.c - dx * d.n) <= d.v; };
  const sama = new Map(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (!D.some(d => y <= d.t && milik(d, x, z))) continue; dekat[i] = 1; const k = x + "," + y + "," + z, a = sama.get(k); if (a == null) { sama.set(k, i); induk.set(i, i); } else induk.set(i, cari(a)); }
  const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; for (const [m, n] of [[a, b], [b, c]]) if (dekat[m] && dekat[n]) induk.set(cari(m), cari(n)); }
  const bagian = new Map(); for (const i of induk.keys()) { const r = cari(i), b = bagian.get(r) || bagian.set(r, { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }).get(r), x = p.getX(i), z = p.getZ(i); b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.z0 = Math.min(b.z0, z); b.z1 = Math.max(b.z1, z); }
  for (const b of bagian.values()) { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; b.d = D.reduce((a, d) => Math.hypot(d.x - x, d.z - z) < Math.hypot(a.x - x, a.z - z) ? d : a); }
  for (const i of induk.keys()) { const d = bagian.get(cari(i)).d; p.setXYZ(i, d.x + (p.getX(i) - d.x) * d.k, p.getY(i) * d.k, d.z + (p.getZ(i) - d.z) * d.k); }
}
/** ruangan → sama bentuknya dengan peta(); kotak = batas lantai dalam satuan dunia, tutup = dinding depan + langit-langit */
export async function ruang(nama, { malam = false, skala = 1 } = {}) {
  const [b, t] = await Promise.all([buka(D3 + "r-" + nama + ".bin" + VER), buka(D3 + "r-" + nama + "-tutup.bin" + VER)]), grup = new THREE.Group(), [g, s, k] = geometri(b), m = new THREE.Mesh(g, bahanPeta(malam, "")); m.scale.setScalar(s * skala); m.castShadow = m.receiveShadow = true;
  const [gt, st] = geometri(t), tutup = new THREE.Mesh(gt, bahanPeta(malam, "")); tutup.scale.setScalar(st * skala); tutup.receiveShadow = true; grup.add(m, tutup); return { grup, tinggi: () => 0, air: null, laut: null, skala, tutup, kotak: k.ruang.map(v => v * skala), musim: "" };
}
export async function peta(nama, { malam = false, air = -.75, bayangan = true, luas = 0, musim = musimKini(), skala = 1, hemat = false } = {}) {
  const v = nama.startsWith("pulau-") ? "?v=20270115a" : VER, tl = new THREE.TextureLoader(), arena = nama === "arena"; if (arena) { musim = "semi"; air = null; } const [b, t, tex] = await Promise.all([buka(D3 + nama + ".bin" + v), buka(D3 + nama + "-tanah.bin" + v), tl.loadAsync(D3 + nama + "-tanah-" + musim + ".webp" + v)]);
  const grup = new THREE.Group(), [g, s] = geometri(b), m = new THREE.Mesh(g, bahanPeta(malam, musim)); kecilkanParkir(g, s, PARKIR[nama]); m.scale.setScalar(s); m.castShadow = m.receiveShadow = bayangan; grup.add(m); if (skala !== 1) grup.scale.setScalar(skala);
  { const kt = kepala(t)[0], [d, h] = await Promise.all([kt.daun && buka(D3 + nama + "-daun.bin" + v), kt.hias && musim === "dingin" && buka(D3 + nama + "-hias.bin" + v)]); if (d) { const [kd, od] = kepala(d), dn = dedaunan(d, od, kd, musim, { hemat, malam }); dn.castShadow = dn.receiveShadow = bayangan; grup.add(dn); } if (h) { const [gh, sh] = geometri(h), x = new THREE.Mesh(gh, bahanPeta(malam, "")); x.scale.setScalar(sh); x.castShadow = x.receiveShadow = bayangan; grup.add(x); } }
  const [k, o] = kepala(t), q = new Int16Array(t, o, k.nx * k.ny * 4), n = k.nx * k.ny, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), w = new Float32Array(n * 3), idx = [];
  for (let i = 0; i < n; i++) { pos.set([q[i * 4] / 64, q[i * 4 + 1] / 64, q[i * 4 + 2] / 64], i * 3); const gx = (i % k.nx) / (k.nx - 1) * 108 - 4, gy = Math.floor(i / k.nx) / (k.ny - 1) * 108 - 4; uv[i * 2] = gx / 100; uv[i * 2 + 1] = 1 - gy / 100; const a = .45 + .55 * q[i * 4 + 3] / 1000; w.fill(a * a, i * 3, i * 3 + 3); }
  let alas = -4; { let d = 0; for (let i = 0; i < n; i++) d = Math.min(d, pos[i * 3 + 1]); if (d < -2.5) { alas = d - 1.5; if (air != null) air = d + .55; } }   // peta berjurang: airnya di dasar jurang, bukan setinggi jalan
  for (let y = 0; y < k.ny - 1; y++) for (let x = 0; x < k.nx - 1; x++) { const a = y * k.nx + x; idx.push(a, a + k.nx, a + 1, a + 1, a + k.nx, a + k.nx + 1); }
  const gt = new THREE.BufferGeometry(); gt.setAttribute("position", new THREE.BufferAttribute(pos, 3)); gt.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); gt.setAttribute("color", new THREE.BufferAttribute(w, 3)); gt.setIndex(idx); gt.computeVertexNormals();
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const tanah = new THREE.Mesh(gt, new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: .95 })); tanah.receiveShadow = true; grup.add(tanah);
  const luar = new THREE.Mesh(new THREE.RingGeometry(60, 700, 48, 1), new THREE.MeshStandardMaterial({ color: arena ? "#2a1420" : LANGIT[musim][malam ? 1 : 0][4], roughness: 1 })); luar.rotation.x = -Math.PI / 2; luar.position.y = -2.2; if (!luas) grup.add(luar);
  if (luas) {   // laut luas di sekeliling peta: tepi tanahnya diberi tebing
    const tp = [], ti = [], sisi = []; for (let x = 0; x < k.nx; x++) sisi.push(x); for (let y = 1; y < k.ny; y++) sisi.push(y * k.nx + k.nx - 1); for (let x = k.nx - 2; x >= 0; x--) sisi.push((k.ny - 1) * k.nx + x); for (let y = k.ny - 2; y >= 0; y--) sisi.push(y * k.nx);
    sisi.forEach((q, i) => { tp.push(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2], pos[q * 3], alas, pos[q * 3 + 2]); if (i) ti.push(i * 2, i * 2 - 1, i * 2 - 2, i * 2, i * 2 + 1, i * 2 - 1); }); const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(tp, 3)); tg.setIndex(ti); tg.computeVertexNormals(); grup.add(new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: malam ? "#5a5a70" : "#a08a72", roughness: 1, side: THREE.DoubleSide })));
    const ds = new THREE.Mesh(new THREE.CircleGeometry(700, 48), new THREE.MeshStandardMaterial({ color: malam ? "#0d2b52" : "#1f6f9f", roughness: 1 })); ds.rotation.x = -Math.PI / 2; ds.position.y = alas; grup.add(ds);
  }
  /* tinggi tanah: kisi tidak rata di z (perspektif peta), jadi baris dicari dulu, lalu kolom */
  const tinggi = (px, pz) => {
    px /= skala; pz /= skala; let a = 0, c = k.ny - 1; while (c - a > 1) { const t2 = (a + c) >> 1; if (pos[(t2 * k.nx + (k.nx >> 1)) * 3 + 2] < pz) a = t2; else c = t2; }
    const x0 = pos[a * k.nx * 3], x1 = pos[(a * k.nx + k.nx - 1) * 3], i = jepit(Math.round((px - x0) / (x1 - x0) * (k.nx - 1)), 0, k.nx - 1); return pos[(a * k.nx + i) * 3 + 1] * skala;
  };
  let laut = null;
  if (air != null) {
    laut = new THREE.Mesh(new THREE.PlaneGeometry(luas ? 1300 : 260, luas ? 1300 : 260, 1, 1), new THREE.MeshPhysicalMaterial({ color: malam ? "#123a66" : "#2f86b8", roughness: .12, metalness: .1, transparent: true, opacity: .86, normalMap: gelombang(), normalScale: new THREE.Vector2(.35, .35) })); laut.rotation.x = -Math.PI / 2; laut.position.y = air; laut.receiveShadow = true; laut.renderOrder = -1; if (luas) { const u = laut.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 5, u.getY(i) * 5); } grup.add(laut);
  }
  return { grup, tinggi, laut, air: air == null ? null : air * skala, skala, musim };
}
let _gel = null;
const gelombang = () => { if (_gel) return _gel; const N = 256, h = new Float32Array(N * N), T = Math.PI * 2 / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = Math.sin((x * 3 + y * 2) * T) + Math.sin((x * -2 + y * 5) * T + 1) * .7 + Math.sin((x * 7 + y * 4) * T + 2) * .4 + Math.sin((x * 9 - y * 8) * T) * .25; const c = document.createElement("canvas"); c.width = c.height = N; const k = c.getContext("2d"), im = k.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x], i = (y * N + x) * 4; im.data.set([128 - dx * 260, 128 - dy * 260, 255, 255], i); } k.putImageData(im, 0, 0); _gel = new THREE.CanvasTexture(c); _gel.wrapS = _gel.wrapT = THREE.RepeatWrapping; _gel.repeat.set(26, 26); return _gel; };
/** ambil sebagian segitiga: pisah(benda, (x, y, z) => benar) mengembalikan mesh baru berisi bagian itu dan membuangnya dari benda asal */
export function pisah(m, f) {
  const g = m.geometry, p = g.attributes.position, s = m.scale.x, ix = g.index.array, a = [], b = [];
  for (let i = 0; i < ix.length; i += 3) { const [u, v, w] = [ix[i], ix[i + 1], ix[i + 2]]; (f((p.getX(u) + p.getX(v) + p.getX(w)) * s / 3, (p.getY(u) + p.getY(v) + p.getY(w)) * s / 3, (p.getZ(u) + p.getZ(v) + p.getZ(w)) * s / 3, u) ? a : b).push(u, v, w); }
  g.setIndex(b); const h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(a); h.boundingSphere = g.boundingSphere; const o = new THREE.Mesh(h, m.material); o.scale.copy(m.scale); o.castShadow = o.receiveShadow = true; return o;
}
/** nomor gugus (bagian yang tersambung) tiap titik, dengan kotak batasnya: untuk memisahkan kaki, roda, dan gondola */
export function gugus(m) {
  const p = m.geometry.attributes.position, ix = m.geometry.index.array, n = p.count, ind = new Int32Array(n), k = new Map(), cari = (i) => { while (ind[i] !== i) i = ind[i] = ind[ind[i]]; return i; };
  for (let i = 0; i < n; i++) { const q = p.getX(i) + "," + p.getY(i) + "," + p.getZ(i); ind[i] = k.has(q) ? k.get(q) : (k.set(q, i), i); }
  for (let i = 0; i < ix.length; i += 3) { const a = cari(ix[i]); ind[cari(ix[i + 1])] = a; ind[cari(ix[i + 2])] = a; }
  const kt = new Map(), s = m.scale.x; for (let i = 0; i < n; i++) { const r = cari(i); if (!kt.has(r)) kt.set(r, new THREE.Box3()); kt.get(r).expandByPoint(new THREE.Vector3(p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s)); } return { di: (i) => cari(i), kotak: (i) => kt.get(cari(i)) };
}
/** persen gambar peta → titik dunia three.js (sama dengan rakit.dunia: kamera turun 33°, jarak 330) dan sebaliknya */
const E = 33 * Math.PI / 180, SE = Math.sin(E), CE = Math.cos(E), DE = 330;
export const dariPersen = (x, y, h = 0) => { const cx = (x - 50) * 1.6, cy = (50 - y) * .9, t = (h - DE * SE) / (cy * CE - DE * SE); return [t * cx, -(-DE * CE + t * (cy * SE + DE * CE))]; };
export const kePersen = (x, z, h = 0) => { const Y = -z, k = DE / (DE + Y * CE - h * SE); return [x * k / 1.6 + 50, 50 - (Y * SE + h * CE) * k / .9]; };

/* ---------- panggung ---------- */
export const bisa3D = (() => { let y; return () => y ??= (() => { try { if (typeof WebGL2RenderingContext === "undefined" || typeof document === "undefined") return false; const c = document.createElement("canvas"), g = c.getContext?.("webgl2"); g?.getExtension?.("WEBGL_lose_context")?.loseContext(); return !!g && typeof DecompressionStream !== "undefined"; } catch (e) { return false; } })(); })();
let kini = null;
export const tutupMain = () => kini?.tutup();

/* bahan, tekstur, dan geometri bersama masih menyimpan pendengar "dispose" milik renderer lama; tanpa dispose() renderer & kanvasnya tidak pernah
 * dilepas dari memori. dispose() hanya membuang salinan di GPU, jadi benda bersama tetap bisa dipakai panggung berikutnya. */
const buangBahan = (m) => { if (!m) return; for (const k in m) if (m[k]?.isTexture) m[k].dispose(); for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture) u.value.dispose(); m.dispose?.(); };
const buangIsi = (sc) => { sc.traverse(o => { o.geometry?.dispose?.(); for (const m of [].concat(o.material || [], o.customDepthMaterial || [])) buangBahan(m); if (o.isInstancedMesh || o.isLight) o.dispose?.(); o.skeleton?.dispose?.(); }); sc.environment?.dispose?.(); sc.background?.dispose?.(); };
/**
 * info = { ikon, judul (furigana), nama, kal: [jp, romaji, arti], catatan, latar: { src, x, y, zum } | null, kar, hemat, malam }
 * main(S) membangun permainan; S.tamat(bintang 1-3, pesan) menampilkan hasil. pulang() dipanggil sekali saat layar ditutup.
 */
export async function buka3D(info, main, pulang) {
  const lapis = info.lapis;   // mode 3D Dunia: panggung di dalam halaman peta, di bawah tombol & dialognya; papan tik tetap milik peta
  if (!lapis) kini?.tutup();
  if (!document.getElementById("mn-css")) document.head.insertAdjacentHTML("beforeend", `<style id="mn-css">${CSS}</style>`);
  const el = document.createElement("div"); el.id = lapis ? "dn-3d" : "dn-main"; el.setAttribute("role", lapis ? "application" : "dialog"); el.setAttribute("aria-label", info.nama);
  const L = info.latar;
  el.innerHTML = `${L ? `<div class="mn-latar" style="background-image:url('${L.src}');background-size:auto ${(L.zum || 3) * 100}%;background-position:${L.x}% ${L.y}%"></div>` : ""}
    <div class="mn-atas"><div class="mn-judul"><b>${info.ikon} <span lang="ja">${furi(info.judul)}</span></b> <small>${esc(info.nama)}</small>${info.kal ? `<p><span lang="ja">「${furi(info.kal[0])}」</span><button type="button" data-u aria-label="Dengarkan">🔊</button><br><small>${esc(info.kal[2])}</small></p>` : ""}</div><div class="mn-kanan"><button type="button" class="mn-bulat" data-p hidden aria-label="Ganti sudut pandang">👁</button><button type="button" class="mn-bulat" data-x aria-label="Selesai">✕</button></div></div>
    <div class="mn-bawah"><div class="mn-kata" role="status"></div><div class="mn-ukur" hidden><u></u><i></i><s hidden></s></div><div class="mn-tombol"></div></div><div class="mn-muat">Menyiapkan…</div>`;
  (lapis || document.body).append(el);
  let hidup = true, raf = 0, r = null; const lepas = [], tiap = new Set(), jam = new Set();
  const q = (s) => el.querySelector(s);
  const S = { el, info, V, hidup: () => hidup, sfx: (n, k) => window.Musik?.sfx(n, k), bunyi };
  S.tutup = () => { if (!hidup) return; hidup = false; if (kini === S) kini = null; cancelAnimationFrame(raf); jam.forEach(clearTimeout); lepas.forEach(f => { try { f(); } catch (e) {} }); el.remove(); if (r) { buangIsi(S.scene); for (const m of _m.values()) buangBahan(m); _asap?.dispose(); buangDaun(); r.dispose(); r.forceContextLoss(); r.domElement.width = r.domElement.height = 1; } pulang?.(); };
  if (!lapis) kini = S; q("[data-x]").onclick = S.tutup; if (q("[data-u]")) q("[data-u]").onclick = () => ucapkan(info.kal[0]);
  /* papan tik milik permainan ini saja: karakter di peta tidak ikut berjalan. Enter/spasi/tab pada tombol tetap bekerja biasa */
  const petaTombol = []; const tik = (e) => { const t = e.type === "keydown"; if (e.key === "Escape") { e.stopImmediatePropagation(); if (t) S.tutup(); return; } if (e.target?.tagName === "BUTTON" && el.contains(e.target) && ["Enter", " ", "Tab"].includes(e.key)) return; e.stopImmediatePropagation(); for (const m of petaTombol) { const f = m[e.key] || m[e.key.toLowerCase()]; if (f) { e.preventDefault(); if (!e.repeat) f(t); } } };
  if (!lapis) for (const j of ["keydown", "keyup"]) { addEventListener(j, tik, true); lepas.push(() => removeEventListener(j, tik, true)); }
  for (const j of ["keydown", "keyup", "click", "pointerdown", "pointerup", "touchstart", "mousedown", "wheel"]) el.addEventListener(j, e => e.stopPropagation(), { passive: true });
  if (!lapis) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  try {
    r = new THREE.WebGLRenderer({ antialias: kualitas() === KUALITAS.ultra, alpha: !!L, powerPreference: kualitas() === KUALITAS.ultra ? "high-performance" : "low-power" });
  } catch (e) { S.tutup(); throw e; }
  /* GPU kehabisan memori: tutup panggungnya, jangan biarkan layar hitam, dan pakai mutu Hemat sesudahnya */
  r.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!hidup) return; turunkanKeHemat(); S.tutup(); window.toast?.("HP-mu kehabisan memori grafis. Mutu diturunkan ke Hemat."); });
  S.r = r; r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.04; r.shadowMap.type = THREE.PCFSoftShadowMap;
  el.insertBefore(r.domElement, q(".mn-atas"));
  const scene = S.scene = new THREE.Scene(), kam = S.kam = new THREE.PerspectiveCamera(32, 1, .05, 900);
  /* pantulan lembut: ruang kecil berlampu */
  { const pm = new THREE.PMREMGenerator(r), e = new THREE.Scene(); e.background = new THREE.Color(info.malam ? "#5b6b9c" : "#c9dcf2"); const lp = (c, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(4), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; lp("#ffffff", -5, 6, 4, 5, 4); lp("#ffe6c0", 6, 3, 2, 2, 5); lp("#a9cdff", 0, 4, -7, 7, 2); scene.environment = pm.fromScene(e, .03).texture; scene.environmentIntensity = .45; pm.dispose(); }
  const langit = S.langit = new THREE.HemisphereLight("#ffffff", "#c9b3a6", 1.5), surya = S.surya = new THREE.DirectionalLight("#fff0dc", 2.1); surya.position.set(-3, 7, 6); surya.shadow.bias = -.0006; surya.shadow.normalBias = .03; Object.assign(surya.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: .5, far: 24 }); scene.add(langit, surya, surya.target);
  /* bayangan sungguhan hanya di Tinggi & Ultra; di bawahnya cukup blob di kaki karakter */
  const bayang = () => { const u = kualitas().bayang; r.shadowMap.enabled = surya.castShadow = !!u; if (u && surya.shadow.mapSize.x !== u) { surya.shadow.mapSize.set(u, u); surya.shadow.map?.dispose(); surya.shadow.map = null; } r.shadowMap.needsUpdate = true; }; bayang(); lepas.push(dengarKualitas(bayang));
  const tepi = S.tepi = new THREE.DirectionalLight("#9cc7ff", 1.1); tepi.position.set(4, 4, -6); scene.add(tepi);

  /* kamera: bingkai = kotak yang harus muat di layar; pindah halus */
  const K = { c: V(0, 2.4, 0), d: V(0, .1, 1), w: 3, h: 3, u: V(0, 2.4, 0), ud: V(0, .1, 1), uw: 6, uh: 6, lepas: false };
  S.bingkai = (c, d, w, h, langsung) => { K.c.set(...c); K.d.set(...d).normalize(); K.w = w; K.h = h; K.lepas = false; if (langsung) { K.u.copy(K.c); K.ud.copy(K.d); K.uw = w * (langsung === true ? 1 : langsung); K.uh = h * (langsung === true ? 1 : langsung); } };
  S.kamBebas = (f) => { K.lepas = f; };
  let nb = 0, lb = 0, bagi = 1;   // penghitung perangkat pelan dan pembagi fps, lihat bingkai()
  let bawah = 0;   // tinggi bagian layar yang dipakai tombol: isi digeser ke atasnya
  const ukur = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, kualitas().rasio * (S.lambat ? .75 : 1))); r.setSize(w, h, false); kam.aspect = w / h; S.W = w; S.H = h; kam.updateProjectionMatrix(); };
  addEventListener("resize", ukur); lepas.push(() => removeEventListener("resize", ukur)); lepas.push(dengarKualitas(() => { S.lambat = false; bagi = 1; nb = lb = 0; ukur(); })); ukur(); if (lapis) { const ro = new ResizeObserver(ukur); ro.observe(el); lepas.push(() => ro.disconnect()); }
  const kamera = (dt) => {
    if (K.lepas) { if (kam.view?.enabled) kam.clearViewOffset(); K.lepas(dt); return; }
    const f = 1 - Math.exp(-dt * 3.4); K.u.lerp(K.c, f); K.ud.lerp(K.d, f).normalize(); K.uw += (K.w - K.uw) * f; K.uh += (K.h - K.uh) * f;
    const b = q(".mn-bawah").offsetHeight / S.H, a = Math.min(.2, (q(".mn-atas").offsetHeight + 12) / S.H); bawah += (b - bawah) * f; const ruang = Math.max(.35, 1 - bawah - a), t = Math.tan(kam.fov * Math.PI / 360);
    const jauh = Math.max(K.uh / 2 / t / ruang, K.uw / 2 / (t * kam.aspect)); kam.position.copy(K.u).addScaledVector(K.ud, jauh); kam.lookAt(K.u);
    const g = Math.round((bawah - a) / 2 * S.H); kam.setViewOffset(S.W, S.H, 0, g, S.W, S.H);
  };

  /* HUD */
  const siap = () => q(".mn-muat")?.remove();   // layar "Menyiapkan" hilang begitu permainan menampilkan petunjuk pertamanya
  S.kata = (h = "") => { if (h) siap(); const k = q(".mn-kata"); if (k.innerHTML !== h) k.innerHTML = h; };
  S.kataJp = (jp, arti, suara = true) => { S.kata(`<span lang="ja">${furi(jp)}</span><br><small>${esc(arti)}</small>`); if (suara) ucapkan(jp); };
  const uk = q(".mn-ukur"); S.ukur = (v, zona, jarum) => { if (v == null && jarum == null) { uk.hidden = true; return; } uk.hidden = false; uk.querySelector("i").style.width = jepit(v || 0) * 100 + "%"; const u = uk.querySelector("u"); u.style.left = (zona?.[0] ?? 0) * 100 + "%"; u.style.width = zona ? (zona[1] - zona[0]) * 100 + "%" : 0; const s = uk.querySelector("s"); s.hidden = jarum == null; if (jarum != null) s.style.left = jepit(jarum) * 100 + "%"; };
  const tekan = {}; S.tekan = tekan;
  const pasangTekan = (b, id, turun, naik) => {
    const t = (e) => { e.preventDefault(); if (b.disabled || tekan[id]) return; konteks(); tekan[id] = true; b.classList.add("tekan"); try { b.setPointerCapture?.(e.pointerId); } catch (x) {} turun?.(); }, n = () => { if (!tekan[id]) return; tekan[id] = false; b.classList.remove("tekan"); naik?.(); };
    b.onpointerdown = t; b.onpointerup = b.onpointercancel = b.onlostpointercapture = n; b.oncontextmenu = (e) => e.preventDefault(); b.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) t(e); }; b.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") n(); };
  };
  /** tombol([[id, label, keterangan, { utama, turun, naik, mati }], …]) */
  S.tombol = (l = []) => { if (l.length) siap(); const w = q(".mn-tombol"); for (const [id] of l) tekan[id] = false; w.innerHTML = l.map(([id, n, k, o = {}]) => `<button type="button" data-t="${esc(id)}" class="${o.utama ? "utama" : ""}"${o.mati ? " disabled" : ""}>${n}${k ? `<small>${k}</small>` : ""}</button>`).join(""); l.forEach(([id, , , o = {}], i) => pasangTekan(w.children[i], id, o.turun, o.naik)); };
  S.mati = (id, b) => { const t = q(`.mn-tombol [data-t="${id}"]`); if (t) t.disabled = b; };
  S.pop = (s, x = .5, y = .36) => { const p = document.createElement("div"); p.className = "mn-pop"; p.textContent = s; p.style.left = (x.isVector3 ? S.layar(x)[0] : x * S.W) + "px"; p.style.top = (x.isVector3 ? S.layar(x)[1] : y * S.H) + "px"; el.append(p); setTimeout(() => p.remove(), 1000); };
  S.layar = (v) => { const p = v.clone().project(kam); return [(p.x + 1) / 2 * S.W, (1 - p.y) / 2 * S.H]; };
  S.nanti = (ms, f) => { const j = setTimeout(() => { jam.delete(j); if (hidup) f(); }, ms); jam.add(j); return j; };
  S.tunggu = (ms) => new Promise(ok => S.nanti(ms, ok));
  S.tiap = (f) => { tiap.add(f); return () => tiap.delete(f); };
  S.lepas = (f) => lepas.push(f);
  /** gerakkan nilai 0→1 selama ms; f(t halus) */
  S.gerak = (ms, f) => new Promise(ok => { let t = 0; const h = S.tiap((dt) => { t += dt * 1000 / ms; f(licin(t)); if (t >= 1) { h(); ok(); } }); });
  const sinar = new THREE.Raycaster();
  S.sinar = (e, l) => { const k = r.domElement.getBoundingClientRect(); sinar.setFromCamera(new THREE.Vector2((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2), kam); return l ? sinar.intersectObjects([].concat(l), true) : sinar.ray; };
  /** sentuhan di panggung: { turun(e), geser(e, dx, dy), naik(e) } */
  S.sentuh = ({ turun, geser, naik }) => { const c = r.domElement; let l = null; c.onpointerdown = (e) => { konteks(); try { c.setPointerCapture(e.pointerId); } catch (x) {} l = [e.clientX, e.clientY]; turun?.(e); }; c.onpointermove = (e) => { if (!l) return; const dx = e.clientX - l[0], dy = e.clientY - l[1]; l = [e.clientX, e.clientY]; geser?.(e, dx, dy); }; c.onpointerup = c.onpointercancel = (e) => { if (l) { l = null; naik?.(e); } }; };
  S.pov = (f) => { const b = q("[data-p]"); b.hidden = !f; b.onclick = f; };
  S.kunciTombol = (peta) => { petaTombol.push(peta); };
  /** stik kiri + tombol jempol kanan untuk mengemudi: S.stik = { x, y } (-1..1) */
  S.kemudi = (tmb = []) => {
    const s = S.stik = { x: 0, y: 0 }, w = document.createElement("div"); w.className = "mn-stik"; w.innerHTML = "<i></i>"; const j = document.createElement("div"); j.className = "mn-jempol"; j.innerHTML = tmb.map(([id, n, kecil]) => `<button type="button" data-j="${id}" class="${kecil ? "k" : ""}">${n}</button>`).join(""); el.append(w, j);
    [...j.children].forEach((b, i) => pasangTekan(b, tmb[i][0], tmb[i][3], tmb[i][4]));
    const atur = (e) => { const k = w.getBoundingClientRect(); let x = (e.clientX - k.left - k.width / 2) / (k.width / 2), y = (e.clientY - k.top - k.height / 2) / (k.height / 2); const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } s.x = x; s.y = -y; w.firstChild.style.transform = `translate(${x * 38}px,${y * 38}px)`; };
    let p = null; w.onpointerdown = (e) => { e.preventDefault(); konteks(); p = e.pointerId; try { w.setPointerCapture(p); } catch (x) {} atur(e); }; w.onpointermove = (e) => { if (e.pointerId === p) atur(e); }; w.onpointerup = w.onpointercancel = () => { p = null; s.x = s.y = 0; w.firstChild.style.transform = ""; };
    const t = {}, h = () => { if (p != null) return; s.x = (t.r ? 1 : 0) - (t.l ? 1 : 0); s.y = (t.u ? 1 : 0) - (t.d ? 1 : 0); }, kt = (n) => (b) => { t[n] = b; h(); };
    S.kunciTombol({ ArrowLeft: kt("l"), a: kt("l"), ArrowRight: kt("r"), d: kt("r"), ArrowUp: kt("u"), w: kt("u"), ArrowDown: kt("d"), s: kt("d"), ...(tmb[0] ? { " ": (b) => { tekan[tmb[0][0]] = b; b ? tmb[0][3]?.() : tmb[0][4]?.(); } } : {}) });
    return s;
  };

  /* karakter pemain: grup skala 1/100 + rangka. tubuh.pov(true) menyembunyikan badan (tangan tetap) untuk kamera orang pertama */
  S.orang = async (kar = info.kar, ringan = info.hemat) => {
    mutu(!!ringan); let g; try { g = await karakter3D(C, { ...kar.equipped, item_tangan: "none", aura: "none" }, kar.skinTone || "light", { hairColor: kar.hairColor, body: kar.body, bentuk: kar.bentuk }); } finally { mutu(false); }
    const kulit = (C.SKIN_TONES[kar.skinTone] || C.SKIN_TONES.light).skin; g.children.filter(m => m.name === "aura").forEach(m => g.remove(m));
    const R = rangka(g, kulit), w = new THREE.Group(), alas = blob(); g.scale.setScalar(.01); w.add(g, alas);
    let zm = 60; for (const m of g.children) if (m.name === "kepala") { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) if (Math.abs(p.getY(i) - 250) < 6 && Math.abs(p.getX(i)) < 10) zm = Math.max(zm, p.getZ(i)); }
    const badan = g.children.filter(m => m.isMesh);
    const o = { grup: w, dalam: g, R, kulit, kanan: R.lengan[0], kiri: R.lengan[1], mulut: [0, 250, zm], pov: (b) => { badan.forEach(m => { if (m.userData.lihat == null) m.userData.lihat = m.visible; m.visible = b ? false : m.userData.lihat; }); }, kepala: R.kepala, alas, duduk: () => { alas.visible = false; R.duduk(); } };
    /** membungkuk: semua di atas pinggang diputar di shader; lengan ikut diputar sebagai grup */
    const u = { value: 0 }; badan.forEach(m => { const lama = m.material; m.material = lama.clone(); m.material.onBeforeCompile = (s) => { s.uniforms.uB = u; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uB;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ float w=smoothstep(86.,112.,transformed.y); float a=uB*w,c=cos(a),s=sin(a); float y=transformed.y-94.; transformed.y=94.+y*c-transformed.z*s; transformed.z=y*s+transformed.z*c; }").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n{ float a=uB*smoothstep(86.,112.,position.y),c=cos(a),s=sin(a); objectNormal=vec3(objectNormal.x,objectNormal.y*c-objectNormal.z*s,objectNormal.y*s+objectNormal.z*c); }"); }; });
    const poros = R.lengan.map(l => l.wadah);
    o.bungkuk = (a) => { u.value = a; const c = Math.cos(a), s = Math.sin(a); poros.forEach(p => { p.rotation.x = a; p.position.set(0, 94 - 94 * c, -94 * s); }); };
    /** pegang(tangan, benda): benda ikut tangan; posisi & putaran benda dalam satuan panggung */
    o.pegang = (t, benda, x = 0, y = 0, z = 0) => { const p = new THREE.Group(); p.scale.setScalar(100); p.position.set(x, y, z); p.add(benda); t.tangan.add(p); return p; };
    return o;
  };
  /* asap / uap / percikan */
  const kolam = [];
  S.asap = ({ p, v = [0, .6, 0], lama = 2, dari = .12, ke = .8, warna = "#ffffff", keruh = .5, sebar = .12, n = 1, tambah = false }) => { for (let i = 0; i < n; i++) { let s = kolam.find(k => !k.visible); if (!s) { if (kolam.length > 160) return; s = new THREE.Sprite(new THREE.SpriteMaterial({ map: asapTex(), transparent: true, depthWrite: false })); kolam.push(s); scene.add(s); } s.visible = true; s.material.color.set(warna); s.material.blending = tambah ? THREE.AdditiveBlending : THREE.NormalBlending; s.position.set(p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]); s.userData = { v: V(v[0] + acak(-sebar, sebar), v[1] + acak(-sebar, sebar), v[2] + acak(-sebar, sebar)), t: 0, lama: lama * acak(.8, 1.2), dari, ke, keruh }; } };
  S.tiap((dt) => { for (const s of kolam) if (s.visible) { const d = s.userData; d.t += dt; const t = d.t / d.lama; if (t >= 1) { s.visible = false; continue; } s.position.addScaledVector(d.v, dt); d.v.multiplyScalar(1 - dt * .7); s.scale.setScalar(campur(d.dari, d.ke, Math.sqrt(t))); s.material.opacity = d.keruh * Math.min(1, t * 8) * (1 - t); } });
  const serpih = []; const gS = new THREE.PlaneGeometry(.09, .13);
  S.konfeti = (p = [0, 3, 1]) => { for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(gS, new THREE.MeshBasicMaterial({ color: pilihAcak(["#ffd23f", "#ff6b8a", "#4fc3f7", "#7ee08a", "#ffffff"]), side: 2 })); m.position.set(...p); m.userData.v = V(acak(-2.4, 2.4), acak(1.5, 4.5), acak(-1.4, 1.4)); m.userData.r = V(acak(-9, 9), acak(-9, 9), acak(-9, 9)); scene.add(m); serpih.push(m); } };
  S.tiap((dt) => { for (let i = serpih.length; i--;) { const m = serpih[i], d = m.userData; d.v.y -= 5 * dt; d.v.multiplyScalar(1 - dt * .9); m.position.addScaledVector(d.v, dt); m.rotation.x += d.r.x * dt; m.rotation.y += d.r.y * dt; d.t = (d.t || 0) + dt; if (d.t > 3) { m.removeFromParent(); m.material.dispose(); serpih.splice(i, 1); } } });
  /** meja kayu bundar di depan karakter */
  S.meja = (y = 1.28, z = 1.05, r2 = 1.35, warna = "#b98656") => { const m = kumpul(tabung(r2, r2, .09, cat(warna, .5, { clearcoat: .4 }), 0, y - .045, z, 0, 0, 0, 64), donat(r2, .045, cat("#8a5c36", .55), 0, y - .045, z), tabung(.1, .16, y, cat("#6d4a2e", .6), 0, y / 2 - .05, z)); scene.add(m); return m; };

  let bintangTerakhir = 0;
  S.tamat = (bintang = 3, pesan = "", lanjut = null) => {
    if (!hidup || q(".mn-hasil")) return; bintangTerakhir = jepit(Math.round(bintang), 1, 3); S.tombol(); S.ukur(); S.kata(); S.selesaiSudah = true; if (bintangTerakhir === 3) S.konfeti(S.titikKonfeti || [K.u.x, K.u.y + .6, K.u.z + .4]); S.sfx(bintangTerakhir > 1 ? "menang" : "selesai", .8);
    S.nanti(bintangTerakhir === 3 ? 900 : 300, () => {
      const k = info.kal;
      el.insertAdjacentHTML("beforeend", `<div class="mn-hasil"><div><div class="bint">${"⭐".repeat(bintangTerakhir)}${"☆".repeat(3 - bintangTerakhir)}</div><h3>${["Lumayan!", "Bagus!", "Sempurna!"][bintangTerakhir - 1]}</h3>${pesan ? `<p>${pesan}</p>` : ""}${k ? `<p class="jp" lang="ja">${furi(k[0])}</p><p><i>${esc(k[1])}</i><br>${esc(k[2])}</p>` : ""}${info.catatan ? `<p><small>${furi(esc(info.catatan))}</small></p>` : ""}<div class="br"><button type="button" data-l>🔁 Lagi</button><button type="button" class="utama" data-s>Selesai</button></div></div></div>`);
      q("[data-l]").onclick = () => { S.tutupTanpaPulang = true; const p = pulang; pulang = null; S.tutup(); buka3D(info, main, p); }; q("[data-s]").onclick = S.tutup; q("[data-s]").focus({ preventScroll: true });
      if (k) ucapkan(k[0]);
    });
  };
  el.__S = S;   // untuk tes
  let lalu = performance.now(), t = 0, lama = lalu, layar = 0, vs = 1000 / 60, hitung = 0;
  const bingkai = (now) => {
    if (!hidup) return; if (!el.isConnected) return S.tutup(); raf = requestAnimationFrame(bingkai);
    /* digambar tiap n kali layar menyala, n bulat: jeda antargambar selalu sama. (24 fps di layar 60 Hz = jeda 2, 3, 2, 3 → terlihat patah-patah) */
    const jl = now - layar; layar = now; if (jl > 3 && jl < 40) vs = Math.min(jl, vs * 1.002);
    const n = Math.max(1, Math.round(1000 / vs / kualitas().fps)) * bagi, sela = vs * n; if (++hitung < n) return; hitung = 0;
    if (lapis && (document.getElementById("dn-main") || !el.closest("#dn-awal") && document.getElementById("dn-awal"))) { lalu = lama = now; return; } const dt = Math.min(.05, Math.max(0, (now - lalu) / 1000)); lalu = now; t += dt; S.t = t;
    /* perangkat tidak sanggup: resolusi turun dulu (kecuali Ultra), lalu fps dibagi dua. 30 fps yang rata lebih enak dilihat daripada 40 yang naik turun */
    if (t > 4 && now - lama < 250) { lb += now - lama; if (++nb === 60) { if (lb / nb > sela * 1.2 && bagi < 2) { if (S.lambat || kualitas() === KUALITAS.ultra) bagi = 2; else { S.lambat = true; ukur(); } } nb = lb = 0; } }
    lama = now;
    for (const f of [...tiap]) f(dt, t); kamera(dt); r.render(scene, kam);
  };
  kamera(0); raf = requestAnimationFrame(bingkai);   // gambar berjalan terus; permainan (main) menunggu gerak & tombol di atasnya
  Promise.resolve().then(() => main(S)).catch((e) => { if (!hidup) return; console.error("mini game gagal", info.nama, e); S.tutup(); window.toast?.(lapis ? "Mode 3D tidak bisa dibuka. Cek koneksi internetmu, ya." : "Mini game tidak bisa dibuka. Coba lagi, ya."); });
  return S;
}
