import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const W = 1080, H = 1920, FONT = '"M PLUS Rounded 1c"';
// awal tiap adegan (detik); disetel ulang setelah narasi jadi
export const T = window.WAKTU || { hook: 0, datang: 5.4, tanya: 7.55, jawab: 12.0, maksud: 14.05, kosong: 18.75, ulang: 21.7, benar: 22.55, chashu: 27.3, tutup: 29.3, habis: 33.2 };
const urut = Object.keys(T);
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const hal = (t) => { t = kl(t); return t * t * (3 - 2 * t); };
const pop = (t) => { t = kl(t); const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const jatuh = (t) => { t = kl(t); return t < .6 ? 1 - (t / .6) ** 2 : .12 * Math.sin((t - .6) / .4 * Math.PI) * (1 - (t - .6) / .4); };
let acakS = 7; const acak = () => (acakS = (acakS * 16807) % 2147483647) / 2147483647;

const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .62, clearcoat: .12, clearcoatRoughness: .6, ...o });
const M = (g, m, p, s, r) => { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); if (s) Array.isArray(s) ? x.scale.set(...s) : x.scale.setScalar(s); if (r) x.rotation.set(...r); x.castShadow = x.receiveShadow = true; return x; };
const bola = (r = 1, n = 40) => new THREE.SphereGeometry(r, n, Math.round(n * .75));
const kotak = (x, y, z, r = .06) => new RoundedBoxGeometry(x, y, z, 4, r);
const grup = (...a) => { const g = new THREE.Group(); a.length && g.add(...a); return g; };
function kanvas(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

/* ---------- orang ---------- */
const HR = [1, .93, .9];
const muka = (yaw, pit, l = 0) => { const d = new THREE.Vector3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); return new THREE.Vector3(d.x * (HR[0] + l), d.y * (HR[1] + l), d.z * (HR[2] + l)); };
function tempel(cx, cy, rx, ry, m, { lift = .012, dome = 0, atas = 1, bawah = 1, putar = 0 } = {}) {
  const R = 8, A = 48, o = muka(cx, cy, 0), p = [], ix = [], uv = [];
  for (let r = 0; r <= R; r++) for (let a = 0; a < A; a++) {
    const q = r / R, an = a / A * Math.PI * 2; let x = Math.cos(an) * rx * q, y = Math.sin(an) * ry * q; y *= y > 0 ? atas : bawah;
    const X = x * Math.cos(putar) - y * Math.sin(putar), Y = x * Math.sin(putar) + y * Math.cos(putar), v = muka(cx + X, cy + Y, lift + dome * Math.sqrt(1 - q * q)).sub(o);
    p.push(v.x, v.y, v.z); uv.push(.5 + Math.cos(an) * q / 2, .5 + Math.sin(an) * q / 2);
    if (r < R) { const b = r * A + a, c = r * A + (a + 1) % A; ix.push(b, b + A, c, c, b + A, c + A); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const x = new THREE.Mesh(g, m); x.position.copy(o); return x;
}
const garis = (tt, r, m, lift = .015) => { const c = new THREE.CatmullRomCurve3(tt.map(([a, b]) => muka(a, b, lift))), g = grup(M(new THREE.TubeGeometry(c, 24, r, 10), m)); for (const u of [0, 1]) g.add(M(bola(r, 12), m, c.getPoint(u).toArray())); g.children.forEach(x => x.castShadow = false); return g; };
const pipiT = kanvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,92,98,.62)"); g.addColorStop(1, "rgba(255,92,98,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });

function bob() {   // dari ubun-ubun turun ke garis rambut; ujungnya melipat ke dalam
  const A = 240, B = 46, p = [], ix = [];
  for (let b = 0; b <= B; b++) for (let a = 0; a < A; a++) {
    const y = (a / A) * Math.PI * 2 - Math.PI, ay = Math.abs(y), sisi = hal((ay - .74) / .3), poni = .37 - .1 * hal(ay / .8) + .035 * Math.abs(Math.sin(y * 3.6 + .5));
    const bawah = mix(poni, -.78 + .08 * hal((ay - 1.6) / 1.2), sisi), q = Math.min(1, b / (B - 7)), pit = mix(Math.PI / 2, bawah, q), lipat = Math.max(0, (b - (B - 7)) / 7);
    const alur = .014 * Math.sin(y * 26 + Math.sin(pit * 3) * .8) * Math.min(1, q * 1.5), r = 1.13 + alur + .1 * sisi * hal((q - .45) / .5) - .22 * (1 - Math.sqrt(1 - Math.min(1, lipat) ** 2)), pd = pit - Math.sin(lipat * Math.PI / 2) * .05;
    p.push(Math.sin(y) * Math.cos(pd) * r * 1.0, Math.sin(pd) * r * .96 + .03, Math.cos(y) * Math.cos(pd) * r * .93 - .02);
    if (b < B) { const c = b * A + a, d = b * A + (a + 1) % A; ix.push(c, c + A, d, d, c + A, d + A); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function orang(o) {
  const kulit = mat(o.kulit, { roughness: .55, sheen: .5, sheenColor: new THREE.Color("#ff9a7a"), sheenRoughness: .5 }), baju = mat(o.baju, { roughness: .9, sheen: .6, sheenColor: new THREE.Color("#ffffff"), clearcoat: 0 }), rmb = mat(o.rambut, { side: THREE.DoubleSide, roughness: .42, clearcoat: .35, clearcoatRoughness: .4 });
  const hitam = mat("#2a1712", { roughness: .12, clearcoat: 1, clearcoatRoughness: .05 }), putih = new THREE.MeshBasicMaterial({ color: "#fff" }), alis = mat(o.alis || o.rambut), merah = mat("#8e2430", { roughness: .5 }), lidah = mat("#f4807f"), bibir = mat("#7a2f2a");
  const kep = grup(M(bola(1, 64), kulit, null, HR)); const ev = {}, mv = {}, av = {};
  for (const s of [-1, 1]) kep.add(M(bola(.2, 24), kulit, [s * .98, -.08, -.02], [.6, 1, .8]), tempel(s * .56, -.3, .2, .14, new THREE.MeshBasicMaterial({ map: pipiT, transparent: true, depthWrite: false }), { lift: .01 }));
  kep.add(M(bola(.075, 20), kulit, muka(0, -.13, .0).toArray(), [1.1, .8, .8]));
  const E = (n, ...a) => { const g = ev[n] = grup(...a); kep.add(g); }, B = (n, ...a) => { const g = mv[n] = grup(...a); kep.add(g); }, A = (n, ...a) => { const g = av[n] = grup(...a); kep.add(g); };
  const k = [-1, 1], ex = .36;
  const mata = (s, d = 0) => [tempel(s * ex, .02 + d, .125, .185, hitam, { dome: .035 }), tempel(s * ex - .045, .1 + d, .043, .052, putih, { lift: .055 }), tempel(s * ex + .05, -.055 + d, .02, .025, putih, { lift: .052 })];
  E("buka", ...k.flatMap(s => mata(s)));
  E("tutup", ...k.map(s => garis([[s * ex - .13, .0], [s * ex, -.05], [s * ex + .13, 0]], .02, hitam)));
  E("senang", ...k.map(s => garis([[s * ex - .15, -.04], [s * ex - .07, .07], [s * ex, .1], [s * ex + .07, .07], [s * ex + .15, -.04]], .03, hitam)));
  E("kaget", ...k.flatMap(s => [tempel(s * ex, .04, .205, .24, mat("#fff", { roughness: .3 }), { dome: .03 }), tempel(s * ex, .04, .06, .07, hitam, { lift: .045 })]));
  B("senyum", garis([[-.17, -.36], [-.08, -.42], [0, -.435], [.08, -.42], [.17, -.36]], .02, bibir));
  B("lebar", tempel(0, -.36, .23, .24, merah, { atas: .16 }), tempel(0, -.5, .13, .07, lidah, { lift: .02 }));
  B("bicara", tempel(0, -.4, .14, .13, merah, { atas: .7 }));
  B("kaget", tempel(0, -.46, .1, .16, merah));
  B("sedih", garis([[-.18, -.5], [-.09, -.42], [0, -.44], [.09, -.4], [.18, -.48]], .022, bibir));
  const br = (y, c, tb = .028) => k.map(s => garis([[s * (ex - .14), y - c], [s * ex, y + .05], [s * (ex + .15), y - .03]], o.alisTebal || tb, alis, .03));
  A("biasa", ...br(.33, 0)); A("naik", ...br(.44, .02)); A("sedih", ...k.map(s => garis([[s * (ex - .14), .45], [s * ex, .39], [s * (ex + .15), .28]], o.alisTebal || .028, alis, .03)));
  if (o.cewek) {   // bob pendek + poni + jepit bunga
    kep.add(M(bob(), rmb));
    const j = grup(); for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 + .3; j.add(M(bola(.1, 20), mat("#ff8fb0", { roughness: .4 }), [Math.cos(a) * .12, Math.sin(a) * .12, 0], [1, 1, .5])); }
    j.add(M(bola(.07, 16), mat("#ffd34d"), [0, 0, .04])); j.position.set(.8, .56, .74); j.rotation.set(-.3, .85, 0); j.scale.setScalar(1.15); kep.add(j);
  } else {        // koki: hachimaki, rambut samping, kumis
    kep.add(M(new THREE.SphereGeometry(1, 64, 40, 0, Math.PI * 2, 0, Math.PI * .5), rmb, [0, .16, -.1], [1.05, .96, 1.0]), M(bola(1, 40), rmb, [0, -.02, -.3], [1.05, .82, .76]));
    const kain = mat("#fffaf0", { roughness: .95 }); kep.add(M(new THREE.TorusGeometry(1, .11, 16, 80), kain, [0, .4, -.03], [.985, .9, 1.5], [Math.PI / 2 + .1, 0, 0]));
    for (const s of k) kep.add(M(bola(1, 24), kain, [.98 + (s > 0 ? .08 : 0), .4 + s * .1, .3], [.13, .07, .07], [0, .6, s * .7]));
    kep.add(tempel(0, .5, .13, .13, mat("#e2383b"), { lift: .15 }));
    for (const s of k) kep.add(M(bola(1, 24), alis, muka(s * .14, -.25, .02).toArray(), [.17, .075, .07], [0, s * .2, s * -.28]));
  }
  // badan
  const bdn = grup(), prof = [[0, -1.5], [.74, -1.5], [.8, -1.38], [.77, -1], [.66, -.45], [.5, -.1], [.3, .04], [0, .06]].map(([x, y]) => new THREE.Vector2(x, y));
  bdn.add(M(new THREE.LatheGeometry(new THREE.SplineCurve(prof.slice(1, 7)).getPoints(40), 48), baju, null, [1, 1, .82]), M(new THREE.CylinderGeometry(.24, .28, .4, 24), kulit, [0, .1, 0]));
  if (o.cewek) { bdn.add(M(new THREE.TorusGeometry(.33, .115, 16, 40), baju, [0, .03, 0], [1, 1, .9], [Math.PI / 2, 0, 0])); const tali = mat("#7b4a2e", { roughness: .5 }); for (const s of k) bdn.add(M(new THREE.TorusGeometry(.62, .07, 12, 40, Math.PI * .95), tali, [s * .42, -.62, .1], [.42, 1, 1.4], [0, Math.PI / 2, Math.PI * .02])); }
  else { const lp = mat("#fffaf0", { roughness: .9 }); bdn.add(M(kotak(.12, .8, .06, .03), lp, [-.15, -.27, .5], null, [-.38, 0, .42]), M(kotak(.12, .8, .06, .03), lp, [.15, -.27, .52], null, [-.38, 0, -.42]), M(new THREE.CylinderGeometry(.735, .82, .72, 48, 1, true, -1.05, 2.1), lp, [0, -1.12, .02], [1, 1, .84])); }
  const L = {};
  for (const s of k) {
    const bahu = grup(), siku = grup(), tgn = grup(); bahu.position.set(s * .56, -.27, 0); siku.position.y = -.56;
    bahu.add(M(new THREE.CapsuleGeometry(.2, .5, 10, 24), baju, [0, -.27, 0]), siku);
    siku.add(M(new THREE.CapsuleGeometry(.175, .34, 10, 24), baju, [0, -.2, 0]), M(new THREE.TorusGeometry(.15, .055, 12, 28), baju, [0, -.44, 0], null, [Math.PI / 2, 0, 0]), tgn);
    tgn.position.y = -.6; tgn.add(M(bola(.185, 28), kulit, null, [1, 1.05, .85])); const jmp = M(new THREE.CapsuleGeometry(.075, .1, 8, 16), kulit, [0, -.2, 0], null, [0, 0, .12]); tgn.add(jmp); jmp.visible = false;
    bdn.add(bahu); L[s] = { bahu, siku, tgn, jmp };
  }
  const kaki = {}; for (const s of k) { const g = grup(M(new THREE.CapsuleGeometry(.23, .5, 8, 20), mat(o.celana || "#3d4a6b", { roughness: .9 }), [0, -.3, 0]), M(bola(1, 28), mat("#fff6ec"), [0, -.74, .1], [.27, .19, .4])); g.position.set(s * .32, -1.42, 0); bdn.add(g); kaki[s] = g; }
  bdn.position.y = -.98; const akar = grup(kep, bdn);
  return { akar, kep, bdn, L, kaki,
    wajah(e, m, a = "biasa", t = 0) { if ((e === "buka") && (t % 2.7) < .11) e = "tutup"; for (const n in ev) ev[n].visible = n === e; for (const n in mv) mv[n].visible = n === m; for (const n in av) av[n].visible = n === a; },
    bicara(t) { const v = .12 + .98 * (window.MULUT?.[Math.round(t * 30)] ?? .6); mv.bicara.children.forEach(c => c.scale.set(1, v, 1)); },
    lengan(s, x, z, e, y = 0, ez = 0) { L[s].bahu.rotation.set(x, y, s * z); L[s].siku.rotation.set(e, 0, s * ez); } };
}

/* ---------- mangkuk ---------- */
function ramen() {
  const g = grup(), luar = kanvas(1024, 128, (x) => { x.fillStyle = "#c62f2f"; x.fillRect(0, 0, 1024, 128); x.strokeStyle = "#ffe9c4"; x.lineWidth = 9; for (let i = 0; i < 16; i++) { const a = i * 64 + 8; x.beginPath(); x.moveTo(a, 100); x.lineTo(a, 30); x.lineTo(a + 46, 30); x.lineTo(a + 46, 84); x.lineTo(a + 18, 84); x.lineTo(a + 18, 56); x.lineTo(a + 30, 56); x.stroke(); } });
  const p = [[.5, 0], [.55, .08], [.9, .26], [1.18, .58], [1.3, .92], [1.33, .97], [1.27, .98]].map(a => new THREE.Vector2(...a));
  g.add(M(new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(40), 72), mat("#23252f", { roughness: .22, clearcoat: 1, clearcoatRoughness: .1, side: THREE.DoubleSide })));
  luar.wrapS = THREE.RepeatWrapping; g.add(M(new THREE.CylinderGeometry(1.335, 1.265, .2, 72, 1, true), mat("#fff", { map: luar, roughness: .25, clearcoat: 1 }), [0, .84, 0]));
  const kuah = kanvas(512, 512, (x) => { const a = x.createRadialGradient(256, 256, 20, 256, 256, 256); a.addColorStop(0, "#d98a35"); a.addColorStop(1, "#a9571a"); x.fillStyle = a; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 70; i++) { x.fillStyle = "rgba(255,200,90,.4)"; x.strokeStyle = "rgba(255,225,140,.65)"; x.beginPath(); x.arc(acak() * 512, acak() * 512, 4 + acak() * 13, 0, 7); x.fill(); x.stroke(); } });
  g.add(M(new THREE.CircleGeometry(1.24, 64), mat("#fff", { map: kuah, roughness: .12, clearcoat: 1, clearcoatRoughness: .04 }), [0, .8, 0], null, [-Math.PI / 2, 0, 0]));
  const mie = mat("#ffd87a", { roughness: .4, clearcoat: .5 });
  for (let i = 0; i < 46; i++) { const a = acak() * 6.28, r = .12 + acak() * .62, q = []; for (let j = 0; j < 9; j++) { const b = a + j * .42, rr = r + Math.sin(j * 1.6 + i) * .09; q.push(new THREE.Vector3(Math.cos(b) * rr, .81 + .06 * Math.sin(j * 1.1 + i) + (.8 - r) * .1, Math.sin(b) * rr)); } g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 40, .034, 8), mie)); }
  const hijau = mat("#5fae3c"), hj2 = mat("#cdeaa0"); for (let i = 0; i < 26; i++) g.add(M(new THREE.TorusGeometry(.052, .02, 8, 16), acak() > .4 ? hijau : hj2, [-.42 + acak() * .55, .93 + acak() * .03, .42 + acak() * .42], null, [Math.PI / 2 + (acak() - .5), acak(), 0]));
  const nori = M(kotak(.75, .95, .03, .01), mat("#17301f", { roughness: .8 }), [-.62, 1.2, -.66], null, [-.18, .72, 0]);
  const telur = grup(M(bola(1, 32), mat("#fff4e2", { roughness: .35 }), null, [.28, .16, .34]), M(bola(1, 28), mat("#ff9d1f", { roughness: .18, clearcoat: 1 }), [0, .1, .02], [.165, .08, .175])); telur.position.set(.72, .92, .38); telur.rotation.set(.1, .5, -.12);
  const nar = kanvas(256, 256, (x) => { x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 256); x.strokeStyle = "#ff6f9d"; x.lineWidth = 20; x.lineCap = "round"; x.beginPath(); for (let i = 0; i < 90; i++) { const a = i * .14, r = 8 + i * .85; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.stroke(); });
  const naru = M(new THREE.CylinderGeometry(.25, .25, .07, 40), [mat("#fff"), mat("#fff", { map: nar }), mat("#fff")], [.05, .98, .78], null, [.18, 0, .08]);
  g.add(nori, telur, naru);
  const dt = kanvas(512, 512, (x) => { const a = x.createRadialGradient(256, 256, 30, 256, 256, 256); a.addColorStop(0, "#e5a184"); a.addColorStop(.75, "#d08463"); a.addColorStop(.93, "#8d4323"); a.addColorStop(1, "#6d2f16"); x.fillStyle = a; x.fillRect(0, 0, 512, 512); x.strokeStyle = "#ffe6d2"; x.lineCap = "round"; x.lineWidth = 24; x.beginPath(); for (let i = 0; i < 80; i++) { const b = i * .13, r = 24 + i * 2; x.lineTo(256 + Math.cos(b) * r, 256 + Math.sin(b) * r); } x.stroke(); x.lineWidth = 9; for (let i = 0; i < 9; i++) { const b = i * .8, r = 80 + i * 13; x.beginPath(); x.arc(256, 256, r, b, b + .55); x.stroke(); } });
  const daging = [[-.12, .98, -.12, .1], [.38, 1.05, -.3, -.12], [-.36, 1.08, .22, .2]].map(([x, y, z, r]) => { const c = M(new THREE.CylinderGeometry(.44, .44, .085, 48), [mat("#8d4323", { roughness: .35 }), mat("#fff", { map: dt, roughness: .3, clearcoat: .7 }), mat("#d08463")], [x, y, z], null, [r + .12, 0, r]); c.userData.y = y; g.add(c); return c; });
  const slot = grup(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; const m = M(new THREE.CapsuleGeometry(.024, .085, 4, 8), new THREE.MeshBasicMaterial({ color: "#fff" }), [Math.cos(a) * .47, 0, Math.sin(a) * .47], null, [Math.PI / 2, 0, a]); m.castShadow = false; slot.add(m); } slot.position.set(-.05, 1.08, -.05); g.add(slot);
  const jepit = grup(), sp = mat("#8a2f22", { roughness: .3, clearcoat: .8 }); for (const x of [-.05, .06]) jepit.add(M(new THREE.CylinderGeometry(.022, .035, 1.7, 12), sp, [x * 1.6, .55, .02], null, [0, 0, x * 1.3])); const c = daging[0].clone(); c.position.set(0, 1.32, .02); c.rotation.set(Math.PI / 2, 0, 0); c.scale.setScalar(.95); jepit.add(c);
  return { g, daging, slot, jepit };
}

/* ---------- kedai ---------- */
const kayuT = (a, b, w = 1024, h = 512) => kanvas(w, h, (x) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.strokeStyle = b; for (let i = 0; i < 70; i++) { x.globalAlpha = .08 + acak() * .22; x.lineWidth = 1 + acak() * 4; const y = acak() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + acak() * 26 - 13, w * .6, y + acak() * 26 - 13, w, y + acak() * 10 - 5); x.stroke(); } });
const tulis = (teks, w, h, bg, fg, px, vert = true) => kanvas(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `900 ${px}px ${FONT}`; const c = [...teks]; if (vert) c.forEach((k, i) => { x.save(); x.translate(w / 2, h / 2 + (i - (c.length - 1) / 2) * px * 1.03); if (k === "ー") x.rotate(Math.PI / 2); x.fillText(k, 0, 0); x.restore(); }); else x.fillText(teks, w / 2, h / 2); });

function kedai() {
  const depan = grup(), tamu = grup(), dapur = grup();
  const kayu = mat("#fff", { map: kayuT("#c98a4f", "#7d4620"), roughness: .5, clearcoat: .4 }), tua = mat("#fff", { map: kayuT("#7a4a2c", "#3d2010"), roughness: .7 }), krem = mat("#f6e3bd", { roughness: 1, clearcoat: 0 });
  depan.add(M(kotak(14, .28, 2.5, .1), kayu, [0, -.14, 0]));
  const sm = grup(M(new THREE.CylinderGeometry(.24, .2, .62, 28), mat("#5a3420"), [0, .31, 0])); for (let i = 0; i < 9; i++) sm.add(M(new THREE.CylinderGeometry(.022, .022, .85, 8), mat("#f0d3a0"), [Math.cos(i) * .11, .72, Math.sin(i * 1.7) * .11], null, [Math.sin(i) * .14, 0, Math.cos(i * 2) * .14])); sm.position.set(2.05, 0, .25);
  const kecap = grup(M(new THREE.CylinderGeometry(.17, .2, .42, 24), mat("#3b1a12", { roughness: .1, clearcoat: 1 }), [0, .21, 0]), M(new THREE.CylinderGeometry(.1, .15, .15, 20), mat("#d93636"), [0, .49, 0])); kecap.position.set(-2.1, 0, .35); depan.add(sm, kecap);
  // sisi tamu (belakang pemain, z negatif)
  const zt = -7; tamu.add(M(kotak(16, 5.4, .3), krem, [0, 3.4, zt]), M(kotak(16, 2.6, .4), tua, [0, -.4, zt + .05]), M(kotak(16, .22, .5), tua, [0, .95, zt + .1]), M(kotak(16, .4, .6), tua, [0, 5.3, zt + .1]));
  for (const x of [-4.4, -1.55, 1.55, 4.4]) tamu.add(M(kotak(.3, 8, .5), tua, [x, 2, zt + .1]));
  tamu.add(M(kotak(2.8, 5.6, .1), new THREE.MeshStandardMaterial({ color: "#bfe3ff", emissive: "#8fc7ff", emissiveIntensity: .55 }), [0, 1.1, zt + .16]));
  const nv = "ラーメン"; [...nv].forEach((h, i) => tamu.add(M(kotak(.68, 1.35, .05, .02), mat("#fff", { map: tulis(h, 200, 400, "#23407c", "#fff7e6", 150), roughness: .95 }), [-1.06 + i * .705, 3.55, zt + .42], null, [.06, 0, (i % 2 ? 1 : -1) * .02])));
  tamu.add(M(new THREE.CylinderGeometry(.05, .05, 3.2, 12), tua, [0, 4.24, zt + .45], null, [0, 0, Math.PI / 2]));
  ["醤油ラーメン", "味噌ラーメン", "塩ラーメン", "チャーハン", "ぎょうざ"].forEach((s, i) => { const x = [-3.95, -3.3, -2.65, -2.0, 2.05][i] + (i === 4 ? .1 : 0); tamu.add(M(kotak(.48, 2.0, .04, .01), mat("#fff", { map: tulis(s, 150, 640, i % 2 ? "#fff" : "#fff3c4", "#a3201f", Math.min(100, 590 / [...s].length)), roughness: .95 }), [x, 2.75, zt + .2], null, [0, 0, (i % 3 - 1) * .025])); });
  const poster = kanvas(400, 520, (x) => { x.fillStyle = "#f04a3a"; x.fillRect(0, 0, 400, 520); x.fillStyle = "#ffd34d"; x.beginPath(); x.arc(200, 290, 150, 0, 7); x.fill(); x.fillStyle = "#23252f"; x.beginPath(); x.arc(200, 290, 110, 0, Math.PI); x.fill(); x.fillStyle = "#ffe8a8"; x.fillRect(95, 262, 210, 30); x.fillStyle = "#fff"; x.font = `900 86px ${FONT}`; x.textAlign = "center"; x.fillText("旨い!", 200, 108); x.font = `900 60px ${FONT}`; x.fillText("八百円", 200, 490); }); tamu.add(M(kotak(1.45, 1.9, .05, .02), mat("#fff", { map: poster }), [3.35, 2.7, zt + .2]));
  // sisi dapur (belakang koki, z positif)
  const zd = 6; const ubin = kanvas(512, 512, (x) => { x.fillStyle = "#dfe9e6"; x.fillRect(0, 0, 512, 512); x.strokeStyle = "#a9bdb9"; x.lineWidth = 5; for (let i = 0; i <= 8; i++) { x.strokeRect(-5, i * 64, 522, 64); for (let j = 0; j < 5; j++) { x.beginPath(); x.moveTo(j * 128 + (i % 2) * 64, i * 64); x.lineTo(j * 128 + (i % 2) * 64, i * 64 + 64); x.stroke(); } } }); ubin.wrapS = ubin.wrapT = THREE.RepeatWrapping; ubin.repeat.set(5, 2.6);
  dapur.add(M(kotak(16, 8, .3), mat("#fff", { map: ubin, roughness: .3, clearcoat: .6 }), [0, 2, zd]), M(kotak(16, 1.6, 2, .08), mat("#aab4bb", { metalness: .75, roughness: .3 }), [0, -.7, zd - 1.2]));
  const baja = mat("#c7d0d6", { metalness: .85, roughness: .25 }); for (const [x, r, h] of [[2.3, .85, 1.4], [-2.6, .7, .95]]) dapur.add(M(new THREE.CylinderGeometry(r, r, h, 40), baja, [x, .1 + h / 2, zd - 1.3]), M(new THREE.TorusGeometry(r, .06, 12, 40), baja, [x, .1 + h, zd - 1.3], null, [Math.PI / 2, 0, 0]));
  for (const y of [2.55]) { dapur.add(M(kotak(9, .16, .9), tua, [0, y, zd - .55])); for (let i = 0; i < 9; i++) for (let j = 0; j < 2 + i % 2; j++) dapur.add(M(new THREE.CylinderGeometry(.36, .2, .25, 28), mat(["#c62f2f", "#fff6e6", "#23407c"][i % 3], { roughness: .25, clearcoat: 1 }), [-3.8 + i * .95, y + .22 + j * .14, zd - .55])); }
  for (let i = 0; i < 9; i++) dapur.add(M(kotak(1.02, 1.15, .05, .02), mat("#fff", { map: tulis("いらっしゃいませ!"[i], 220, 250, "#c22f2c", "#fff7e6", 150), roughness: .95 }), [4.3 - i * 1.075, 4.55, zd - 1.8], null, [0, Math.PI, 0]));
  dapur.add(M(kotak(12, .3, .3), tua, [0, 5.2, zd - 1.8]));
  // lampion & bohlam
  const lt = tulis("らーめん", 256, 512, "#ff4a35", "#2b0d08", 105); const lampion = (x, y, z, b) => { const g = grup(M(bola(1, 40), new THREE.MeshStandardMaterial({ map: lt, emissive: "#ff5a35", emissiveMap: lt, emissiveIntensity: .75, roughness: .8 }), null, [.55, .78, .55], [0, b ? Math.PI / 2 : -Math.PI / 2, 0]), M(new THREE.CylinderGeometry(.27, .27, .12, 28), mat("#1c1512"), [0, .75, 0]), M(new THREE.CylinderGeometry(.27, .27, .12, 28), mat("#1c1512"), [0, -.75, 0]), M(new THREE.CylinderGeometry(.02, .02, 3), mat("#1c1512"), [0, 2.3, 0])); g.position.set(x, y, z); g.userData.f = x; return g; };
  const lam = [lampion(-2.35, 4.55, -4.6), lampion(2.35, 4.55, -4.6)], lam2 = [lampion(-2.5, 4.0, 3.4, 1), lampion(2.5, 4.0, 3.4, 1)]; tamu.add(...lam); dapur.add(...lam2);
  return { depan, tamu, dapur, lampion: [...lam, ...lam2] };
}

/* ---------- panggung ---------- */
let R, S, kamera, me, koki, mk, kd, uap = [], kilau = [], ctx, tangkap;
export async function siap() {
  await Promise.all(["900 80px " + FONT, "800 80px " + FONT].map(f => document.fonts.load(f, "大丈夫です お願いします チャーシュー らーめん 旨い 円 醤油味噌塩 いっゃませ ぎょうざ ABC abc")));
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.autoClear = false;
  S = new THREE.Scene(); S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .42;
  kamera = new THREE.PerspectiveCamera(30, W / H, .1, 60);
  const h = new THREE.HemisphereLight("#fff3e0", "#b0714a", 1.0), a = new THREE.DirectionalLight("#ffe2b8", 2.5), rim = new THREE.DirectionalLight("#ff9f7a", 1.2); a.castShadow = true; a.shadow.mapSize.set(2048, 2048); a.shadow.bias = -.0006; a.shadow.normalBias = .025; a.shadow.radius = 5; Object.assign(a.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, far: 30 });
  S.add(h, a, a.target, rim, rim.target); S.userData = { a, rim };
  kd = kedai(); me = orang({ cewek: 1, kulit: "#eab084", rambut: "#33201c", baju: "#ff9db4", celana: "#4d648f" }); koki = orang({ kulit: "#e8b088", rambut: "#7b7672", alis: "#5d5855", alisTebal: .05, baju: "#27407a" }); mk = ramen();
  S.add(kd.depan, kd.tamu, kd.dapur, me.akar, koki.akar, mk.g); koki.akar.rotation.y = Math.PI; koki.akar.add(mk.jepit); mk.jepit.position.set(-.8, -1.0, 1.0); mk.jepit.scale.setScalar(.62);
  const ut = kanvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ut, transparent: true, depthWrite: false })); s.userData = { f: i / 14, x: acak() * 1.4 - .7, z: acak() * 1 - .5 }; uap.push(s); S.add(s); }
  const bt = kanvas(128, 128, (x) => { x.fillStyle = "#fff"; x.translate(64, 64); x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 11 : 60, b = i * Math.PI / 4; x.lineTo(Math.cos(b) * r, Math.sin(b) * r); } x.fill(); });
  for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, color: ["#ffd34d", "#ff8fb0", "#fff"][i % 3], transparent: true, depthWrite: false, depthTest: false })); s.userData = { a: acak() * 6.28, r: .8 + acak() * 1.6, h: acak() * 1.6 }; kilau.push(s); S.add(s); }
  S.traverse(o => { if (o.isMesh || o.isSprite) { let p = o, b = false; while (p) { if (p === kd.tamu || p === kd.dapur) b = true; p = p.parent; } o.layers.set(b ? 1 : 0); } if (o.isLight) o.layers.enableAll(); });
  const c = document.getElementById("k"); c.width = W; c.height = H; ctx = c.getContext("2d"); tangkap = document.createElement("canvas"); tangkap.width = W; tangkap.height = H;
}

/* gambar satu bidik: latar dikaburkan, tokoh tajam */
function bidik(sisi, pos, lihat, fov, y0 = 0, tinggi = H, blur = 7) {
  kd.tamu.visible = sisi !== "dapur"; kd.dapur.visible = sisi !== "tamu"; me.akar.visible = sisi !== "dapur"; koki.akar.visible = sisi !== "tamu";
  const { a, rim } = S.userData, z = sisi === "dapur" ? -1 : 1; a.position.set(-3.5 * z, 7.5, 6 * z); rim.position.set(4 * z, 4, -5 * z);
  kamera.fov = fov; kamera.aspect = W / tinggi; kamera.position.set(...pos); kamera.lookAt(...lihat); kamera.updateProjectionMatrix();
  R.setViewport(0, 0, W, tinggi); R.setScissor(0, 0, W, tinggi); R.setScissorTest(true);
  const salin = (f) => { ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, tinggi); ctx.clip(); ctx.filter = f; const e = f === "none" ? 0 : 16; ctx.drawImage(R.domElement, 0, H - tinggi, W, tinggi, -e, y0 - e, W + 2 * e, tinggi + 2 * e); ctx.restore(); };
  R.setClearColor("#5b3622", 1); kamera.layers.set(1); R.clear(); R.render(S, kamera); salin(`blur(${blur}px) saturate(1.05)`);
  R.setClearColor("#000", 0); kamera.layers.set(0); R.clear(); R.render(S, kamera); salin("none");
}

function hidup(o, t, x, y, z, f = 0) { const n = Math.sin(t * 2.6 + f); for (const s of [-1, 1]) o.L[s].jmp.visible = false; o.akar.position.set(x, y + n * .02, z); o.akar.rotation.x = 0; o.akar.rotation.z = 0; o.akar.scale.set(1, 1 + n * .006, 1); o.kep.rotation.set(0, 0, Math.sin(t * 1.7 + f) * .035); for (const s of [-1, 1]) { o.kaki[s].rotation.x = 0; o.lengan(s, -.5, .18, -.9); } }
const P = [0, 1.75, -2.1], K = [0, 1.8, 2.1];

export function gambar(t) {
  let n = urut[0]; for (const k of urut) if (t >= T[k] && k !== "habis") n = k;
  let u = t - T[n], asli = n;
  if (n === "ulang") { const p = kl(u / (T.benar - T.ulang)), b = mix(T.kosong + 2.0, T.tanya + 2, p); for (const k of urut) if (b >= T[k] && k !== "habis" && k !== "ulang") n = k; u = b - T[n]; t = b; }
  const L = T[urut[urut.indexOf(n) + 1]] - T[n], w = kl(u / L);
  hidup(me, t, ...P); hidup(koki, t, ...K, 1.3); me.wajah("buka", "senyum", "biasa", t); koki.wajah("buka", "senyum", "biasa", t + 1); koki.akar.rotation.y = Math.PI;
  mk.g.visible = false; mk.slot.visible = false; mk.daging.forEach(d => { d.visible = false; d.position.y = d.userData.y; }); mk.g.position.set(0, 0, .1); mk.g.scale.setScalar(.92); mk.g.rotation.set(0, 0, 0);
  kilau.forEach(s => s.visible = false); let uapY = 0; mk.jepit.visible = n === 'tanya'; mk.jepit.rotation.z = .1 + Math.sin(t * 5) * .05;
  for (const l of kd.lampion) l.rotation.z = Math.sin(t * 1.3 + l.userData.f) * .03;
  const kaget = (q) => { me.wajah("kaget", "kaget", "naik"); for (const s of [-1, 1]) me.lengan(s, -1.0, .32, -2.05, 0, -.42); me.akar.position.y += .16 * Math.sin(kl(q / .35) * Math.PI); me.akar.rotation.z = Math.sin(t * 34) * .012; };
  const sinar = (q, cx, cy, cz) => kilau.forEach((s, i) => { const { a, r, h } = s.userData, p = kl((q - i * .02) / 1.1); s.visible = p > 0 && p < 1; s.position.set(cx + Math.cos(a) * r * hal(p * 1.6), cy + h * p + .3, cz + Math.sin(a) * r * .6 * p); s.scale.setScalar(.34 * Math.sin(p * Math.PI)); s.material.rotation = p * 2; });
  if (n === "hook") {
    mk.g.visible = mk.slot.visible = true; uapY = 1; kaget(u); if (u > 3.5) { me.wajah("buka", "sedih", "sedih", 1); me.kep.rotation.x = .16; }
    const d = mix(8.8, 7.6, hal(w)); bidik("tamu", [Math.sin(u * .5) * .25, 3.5, d], [0, 1.02, -1.1], 32);
  } else if (n === "datang") {
    const p = hal(u / 1.5), j = u < 1.5 ? 1 : 0; me.akar.position.set(mix(-.5, 0, p), 1.75 + Math.abs(Math.sin(u * 9)) * .13 * j, mix(-5.7, -2.6, p)); me.akar.rotation.z = Math.sin(u * 9) * .06 * j; for (const s of [-1, 1]) me.kaki[s].rotation.x = Math.sin(u * 9) * .6 * s * j;
    if (u > 1.4) { me.wajah("senang", "lebar", "naik"); const q = pop((u - 1.4) / .4); for (const s of [-1, 1]) me.lengan(s, mix(-.5, -2.5, q), .55, -.5); me.akar.position.y += Math.abs(Math.sin((u - 1.4) * 7)) * .13; } else { me.wajah("buka", "lebar", "naik", 1); me.lengan(-1, -.4 + Math.sin(u * 9) * .5, .2, -.7); me.lengan(1, -.4 - Math.sin(u * 9) * .5, .2, -.7); }
    bidik("tamu", [mix(1.2, 0, p), 2.5, 7.4], [0, 1.7, -3], 32, 0, H, 4);
  } else if (n === "tanya" || (n === "maksud" && 0)) {
    const b = u > 1.28 && u < 2.95; koki.wajah("buka", b ? "bicara" : "senyum", b ? "naik" : "biasa", t); koki.bicara(t); koki.kep.rotation.z = Math.sin(u * 3) * .07; koki.lengan(-1, -1.35, .15, -.75 + Math.sin(u * 5) * .07); koki.lengan(1, -.55, .2, -.9);
    const d = mk.daging[0]; bidik("dapur", [Math.sin(u * .4) * -.4, 2.7, mix(-7.6, -6.9, hal(w))], [0, 1.62, 1.6], 32);
  } else if (n === "jawab") {
    const q = pop((u - .85) / .35), b = u > .03 && u < 1.86; me.wajah(b ? "buka" : "senang", b ? "bicara" : "lebar", "naik", 1); me.bicara(t); me.lengan(1, mix(-.5, -1.25, q), .25, mix(-.9, -1.45, q));  me.akar.position.y += .1 * Math.abs(Math.sin(kl((u - .85) / .5) * Math.PI)); me.kep.rotation.z = -.09 * q;
    bidik("tamu", [Math.sin(u * .5) * .3, 2.6, mix(7.2, 6.4, hal(w))], [0, 1.55, -1.6], 32);
  } else if (n === "maksud") {
    me.wajah("senang", "lebar", "naik"); me.lengan(1, -1.25, .25, -1.45);  me.kep.rotation.z = -.08 + Math.sin(u * 5) * .04; me.akar.position.y -= .1;
    bidik("tamu", [0, 2.4, 6.6], [0, 1.72, -1.6], 24, 0, H / 2);
    koki.wajah("tutup", "senyum", "sedih"); koki.kep.rotation.y = Math.sin(kl((u - 2.4) / 1.5) * 12.57) * .3; koki.lengan(1, -1.3, .1, -1.35 ); koki.L[1].bahu.rotation.z += Math.sin(kl((u - 2.4) / 1.5) * 18.85) * .22; koki.akar.position.y -= .1;
    bidik("dapur", [0, 2.4, -6.6], [0, 1.78, 1.6], 24, H / 2, H / 2);
  } else if (n === "kosong") {
    mk.g.visible = mk.slot.visible = true; uapY = 1; const m = u < 1.5; mk.g.position.x = mix(5, 0, pop(u / .45)); mk.slot.scale.setScalar(1 + Math.sin(u * 9) * .08);
    if (m) { me.wajah("buka", "lebar", "naik", 1); me.kep.rotation.x = .25; bidik("tamu", [0, 5.1, mix(4.5, 3.7, hal(u / 1.5))], [0, .75, .1], 34); }
    else { kaget(u - 1.5); mk.slot.visible = false; const z = 1 - Math.exp(-(u - 1.5) * 7); bidik("tamu", [0, 2.7, mix(8, 6.0, z)], [0, 1.4, -1.6], 32); }
  } else if (n === "benar") {
    const q = pop((u - .9) / .4), b = (u > .1 && u < .85) || (u > 1.08 && u < 2.4) || (u > 2.6 && u < 3.4) || (u > 3.55 && u < 4.55); me.wajah(b ? "buka" : "senang", b ? "bicara" : "lebar", "naik", 1); me.bicara(t); for (const s of [-1, 1]) me.lengan(s, mix(-.5, -1.05, q), .02, mix(-.9, -1.25, q), 0, -.62); const bk = Math.sin(kl((u - 1.15) / 1.4) * Math.PI) * .22; me.akar.rotation.x = bk; me.kep.rotation.x = bk * .5;
    bidik("tamu", [Math.sin(u * .5) * -.3, 2.6, mix(7.2, 6.4, hal(w))], [0, 1.55, -1.6], 32);
  } else if (n === "chashu" || n === "tutup") {
    const q = n === "tutup" ? 9 : u; mk.g.visible = true; uapY = 1; mk.daging.forEach((d, i) => { const p = kl((q - .15 - i * .28) / .55); d.visible = p > 0; d.position.y = d.userData.y + jatuh(p) * 3.2; }); mk.g.scale.y = .92 * (1 - .05 * Math.sin(kl((q - .5) / .7) * Math.PI * 3) * (q < 1.2)); sinar(q - .95, 0, 1, .1);
    me.wajah("senang", "lebar", "naik"); for (const s of [-1, 1]) me.lengan(s, -1.0, .32, -2.05, 0, -.42); me.akar.position.y += Math.abs(Math.sin(t * 6.5)) * .09;
    if (n === "chashu" && u < 1.5) bidik("tamu", [0, 4.9, mix(4.7, 4.1, hal(u / 1.5))], [0, .85, .1], 34); else { if (n === "tutup") { me.wajah("buka", (u > .05 && u < 1.85) || (u > 2.05 && u < 3.05) ? "bicara" : "senyum", "naik", t); me.bicara(t); me.kep.rotation.z = Math.sin(t * 2) * .1; } bidik("tamu", [Math.sin(t * .6) * .25, 3.4, 8.3], [0, 1.05, -1.1], 32); }
  }
  // uap digambar ulang sebagai lapisan 2D-nya kamera yang sama
  uap.forEach(s => { s.visible = false; });
  if (uapY && n !== "maksud") { const pl = uap.map(s => { const q = (t * .42 + s.userData.f) % 1; s.visible = true; s.position.set(s.userData.x * (1 + q * .4) + Math.sin(t * 1.5 + s.userData.f * 9) * .12 + mk.g.position.x, .9 + q * 2.0, .1 + s.userData.z); s.scale.setScalar(.7 + q * 1.3); s.material.opacity = .2 * Math.sin(q * Math.PI); return s; }); const sem = []; S.traverse(o => { if (o.isMesh && o.layers.mask === 1 && o.visible) { sem.push(o); o.visible = false; } }); kilau.forEach(s => { if (s.visible) { s.visible = false; sem.push(s); } }); R.clear(); R.shadowMap.autoUpdate = false; R.render(S, kamera); R.shadowMap.autoUpdate = true; ctx.drawImage(R.domElement, 0, 0); sem.forEach(o => o.visible = true); pl.forEach(s => s.visible = false); }
  if (asli === "ulang") { ctx.fillStyle = "rgba(20,30,70,.28)"; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { const y = (i * 431 + t * 2600) % H; ctx.drawImage(ctx.canvas, 0, y, W, 46, 34 * Math.sin(i * 3 + t * 40), y, W, 46); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(0, y, W, 5); } ctx.fillStyle = "rgba(0,0,0,.13)"; for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 3); }
  return { adegan: asli, u: asli === "ulang" ? 0 : u };
}
