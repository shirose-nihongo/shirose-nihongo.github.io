/* KERJA · PANGGUNG 3D — perintahnya sama dengan panggung2D (kerja-panggung.js): karakter asli (karakter-3d.js + rangka), perabot dari bentuk dasar, barang = gambar emoji. */
import * as THREE from "./vendor/three.module.min.js";
import * as C from "./character.js?v=20270102a";
import { karakter3D, mutu } from "./karakter-3d.js?v=20270109f";
import { rangka } from "./karakter-rangka.js?v=20270102c";
import { DIAM } from "./kerja-panggung.js?v=20270102k";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const DX = (x) => (x - 50) * .1, DZ = (y) => (y - 55) * .072;
const licin = (t) => t * t * (3 - 2 * t);

export async function panggung3D(wadah, { tema, stasiun, pemain, kendaraan }) {
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });   // melempar bila GPU tidak sanggup: pemanggil kembali ke 2D
  r.outputColorSpace = THREE.SRGBColorSpace; r.domElement.style.cssText = "width:100%;height:100%;display:block"; wadah.append(r.domElement);
  const scene = new THREE.Scene(), kam = new THREE.PerspectiveCamera(32, 1, .1, 200);
  const warna = (s) => (String(s).match(/#[0-9a-f]{6}|#[0-9a-f]{3}/i) || ["#888888"])[0];
  scene.background = new THREE.Color(warna(tema.dinding));
  const surya = new THREE.DirectionalLight("#fff0dc", 2); surya.position.set(-3, 7, 6); scene.add(new THREE.HemisphereLight("#ffffff", "#b9a3a0", 1.9), surya);
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
  const balok = (w, h, d, c, x, y, z, induk = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); induk.add(m); return m; };
  const tabung = (a, b, h, c, x, y, z, induk = scene) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 24), mat(c)); m.position.set(x, y, z); induk.add(m); return m; };
  balok(18, .1, 16, warna(tema.lantai), 0, -.05, 3.4); balok(18, 6, .2, warna(tema.dinding), 0, 2.4, -4.6);
  const tekstur = new Map();
  const teksturDari = (teks, besar) => {
    const k = teks + besar; if (tekstur.has(k)) return tekstur.get(k);
    const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = besar ? 128 : 256; c.height = besar ? 128 : 64; x.textAlign = "center"; x.textBaseline = "middle";
    if (besar) { x.font = "96px system-ui,'Apple Color Emoji','Noto Color Emoji',sans-serif"; x.fillStyle = "#222"; x.fillText(teks, 64, 70); }
    else { x.fillStyle = "#ffffffee"; x.beginPath(); x.roundRect?.(4, 8, 248, 48, 14); x.fill(); x.fillStyle = "#1d2340"; x.font = "bold 28px system-ui,sans-serif"; x.fillText(teks, 128, 34, 236); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; tekstur.set(k, t); return t;
  };
  const stiker = (teks, ukuran = .6, besar = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: teksturDari(teks || " ", besar), transparent: true, depthTest: !besar ? false : true })); s.scale.set(ukuran, besar ? ukuran : ukuran / 4, 1); s.visible = !!teks; if (!besar) s.renderOrder = 5; return s; };
  const gantiStiker = (s, teks) => { s.visible = !!teks; if (teks) { s.material.map = teksturDari(teks, true); s.material.needsUpdate = true; } };

  const ST = new Map(), ORG = new Map(), tiap = new Set(); let hidup = true;
  for (const [id, gambar, nama, x, y, o = {}] of stasiun) {
    const g = new THREE.Group(); g.position.set(DX(x), 0, DZ(y)); scene.add(g); let tinggi = 1;
    const j = o.j || "konter";
    if (j === "meja") { tabung(.62, .62, .08, "#d9a066", 0, .86, 0, g); tabung(.07, .12, .84, "#7a5230", 0, .42, 0, g); tinggi = .9; }
    else if (j === "kompor") { balok(1.1, .9, .7, "#c9ced8", 0, .45, 0, g); tabung(.24, .24, .06, "#30343c", 0, .93, 0, g); tinggi = .96; }
    else if (j === "rak") { for (const h of [.2, .75, 1.3]) balok(1.15, .08, .45, "#b98656", 0, h, 0, g); for (const s of [-.55, .55]) balok(.08, 1.4, .45, "#8a5c36", s, .7, 0, g); tinggi = 1.34; }
    else if (j === "rumah") { balok(.9, .75, .6, "#f4ead8", 0, .38, 0, g); const a = new THREE.Mesh(new THREE.ConeGeometry(.75, .5, 4), mat(x % 20 > 10 ? "#c0503e" : "#3d6ea8")); a.position.y = 1; a.rotation.y = Math.PI / 4; g.add(a); balok(.16, .2, .08, "#d33a2c", .32, .36, .34, g); tinggi = 1.25; }
    else if (j === "pintu") { for (const s of [-.5, .5]) balok(.1, 1.9, .12, "#7a5230", s, .95, 0, g); balok(1.1, .12, .12, "#7a5230", 0, 1.9, 0, g); tinggi = .1; }
    else if (j === "lantai") tinggi = .05;
    else { balok(1.2, .9, .65, j === "mesin" ? "#8d98ab" : "#b98656", 0, .45, 0, g); balok(1.28, .07, .73, "#f0e6d8", 0, .93, 0, g); tinggi = .96; }
    const ik = stiker(gambar, .55); ik.position.set(j === "rumah" ? 0 : -.3, j === "pintu" ? 1.35 : j === "rumah" ? .5 : tinggi + .22, j === "rumah" ? .45 : 0); g.add(ik);
    const isi = stiker("", .6); isi.position.set(.25, tinggi + .3, .2); g.add(isi);
    const pl = stiker(nama, 1.5, false); pl.position.set(0, j === "pintu" ? 2.15 : j === "rumah" ? 1.5 : .45, j === "pintu" || j === "rumah" ? 0 : .5); g.add(pl);
    ST.set(id, { x, y, o, g, isi, tinggi });
  }
  const di = (s, siapa) => { const [dx, dy] = (siapa === "aku" ? s.o.aku : s.o.tamu) || (siapa === "aku" ? [0, 17] : [0, -9]); return { x: Math.max(6, Math.min(94, s.x + dx)), y: Math.max(4, Math.min(102, s.y + dy)) }; };

  /* ---------- orang ---------- */
  const buat = async (kar) => {
    const w = new THREE.Group(), o = { grup: w };
    if (typeof kar === "string") { const s = stiker(kar, 1.4); s.position.y = .9; w.add(s); return o; }
    let g; mutu(true); try { g = await karakter3D(C, { ...kar.equipped, item_tangan: "none", aura: "none" }, kar.skinTone || "light", { hairColor: kar.hairColor, body: kar.body, bentuk: kar.bentuk }); } finally { mutu(false); }
    const kulit = (C.SKIN_TONES[kar.skinTone] || C.SKIN_TONES.light).skin; g.children.filter(m => m.name === "aura").forEach(m => g.remove(m));
    o.R = rangka(g, kulit); g.scale.setScalar(.0052); w.add(g); o.dalam = g;
    const bayang = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: .18, depthWrite: false })); bayang.rotation.x = -Math.PI / 2; bayang.position.y = .012; w.add(bayang);
    return o;
  };
  const SIKAP = {   // [tangan kanan, tangan kiri, bungkuk]; null = santai di samping
    biasa: null, pegang: [[-34, 150, 84], [34, 150, 84], 0], nampan: [[-40, 160, 96], [40, 160, 96], 0], jangkau: [[-30, 190, 108], [58, 122, 8], .12], tuang: [[-26, 196, 100], [24, 150, 88], .08],
    aduk: [[-26, 158, 104], [30, 150, 90], .16], lap: [[-20, 128, 112], [40, 140, 70], .28], bungkuk: [[-18, 128, 62], [18, 128, 62], .42], pose: [[-62, 262, 40], [44, 196, 80], -.06], ajak: [[-96, 190, 56], [58, 122, 8], .1],
  };
  const pose = (o, nama) => { o.sikap = nama; if (!o.R) return; const s = SIKAP[nama] || [[-58, 122, 8], [58, 122, 8], 0]; o.R.lengan[0].ke(...s[0]); o.R.lengan[1].ke(...s[1]); o.tbk = s[2]; };

  /* ---------- gerak per bingkai ---------- */
  const gerak = (ms, f) => new Promise(ok => { let t = 0; const d = DIAM() ? 60 : ms; const h = (dt) => { t = Math.min(1, t + dt * 1000 / d); f(licin(t), t); if (t >= 1) { tiap.delete(h); ok(); } }; tiap.add(h); });
  const posDari = (nama) => { const o = ORG.get(nama); if (o) return o.grup.position.clone().add(V(0, 1.15, .45)); const s = ST.get(nama); return s ? s.g.position.clone().add(V(0, s.tinggi + .25, .1)) : V(0, .5, 3.5); };
  const partikel = (ikon, di0, n, naik, sebar = .35, ukuran = .28) => { for (let i = 0; i < n; i++) { const s = stiker(ikon, ukuran); s.position.copy(di0).add(V((Math.random() - .5) * sebar, Math.random() * .15, .2)); s.visible = false; scene.add(s); let t = -i * .1; const h = (dt) => { t += dt; if (t < 0) return; s.visible = true; s.position.y += naik * dt; s.material.opacity = 1 - t; if (t >= 1) { tiap.delete(h); s.removeFromParent(); s.material.dispose(); } }; tiap.add(h); } };

  const bawaan = stiker("", .65); scene.add(bawaan);
  const sepeda = kendaraan ? stiker(kendaraan, .9) : null; if (sepeda) scene.add(sepeda);
  const hujan = []; let jenisCuaca = "";

  const P = {
    mode: "3d", el: r.domElement,
    async orang(id, kar, st) {
      const o = await buat(kar); if (!hidup) return; P.hapusOrang(id);
      const s = ST.get(st) || { x: 50, y: 60, o: {} }, p = di(s, id); Object.assign(o, p, { bk: 0, tbk: 0 }); o.grup.position.set(DX(p.x), 0, DZ(p.y)); scene.add(o.grup); ORG.set(id, o);
    },
    hapusOrang(id) { const o = ORG.get(id); if (!o) return; o.grup.removeFromParent(); ORG.delete(id); },
    async jalan(id, st, ms = 620) {
      const o = ORG.get(id), s = ST.get(st) || (ORG.get(st) && { x: ORG.get(st).x, y: ORG.get(st).y, o: { aku: [-13, 8] } }); if (!o || !s) return;
      const p = di(s, id); if (Math.hypot(p.x - o.x, p.y - o.y) < 1) return;
      const a = o.grup.position.clone(), b = V(DX(p.x), 0, DZ(p.y)); o.x = p.x; o.y = p.y; o.grup.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      await gerak(ms, (k, t) => { o.grup.position.lerpVectors(a, b, k); o.R?.langkah?.(Math.sin(t * ms / 55) * .5); o.grup.position.y = Math.abs(Math.sin(t * ms / 90)) * .06; });
      o.R?.langkah?.(0); o.grup.position.y = 0; o.grup.rotation.y = 0;
    },
    sikap(s) { const o = ORG.get("aku"); if (o) pose(o, s); },
    bawa(ikon) { gantiStiker(bawaan, ikon); },
    async terbang(ikon, a, b) {
      const s = stiker(ikon, .6), p = posDari(a), q = posDari(b); scene.add(s);
      await gerak(480, (k) => { s.position.lerpVectors(p, q, k); s.position.y += Math.sin(k * Math.PI) * .8; }); s.removeFromParent(); s.material.dispose();
    },
    taruh(st, ikon) { const s = ST.get(st); if (s) gantiStiker(s.isi, ikon); },
    efek(nama, st) {
      if (nama === "kilat") { const k = document.createElement("div"); k.className = "kj-kilat"; wadah.append(k); setTimeout(() => k.remove(), 700); return; }
      const p = posDari(st);
      if (nama === "tetes") { for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), mat("#4fc3f7")); m.position.copy(p).add(V((Math.random() - .5) * .08, .9, 0)); m.visible = false; scene.add(m); let t = -i * .09; const h = (dt) => { t += dt; if (t < 0) return; m.visible = true; m.position.y -= 1.9 * dt; if (t >= .45) { tiap.delete(h); m.removeFromParent(); m.geometry.dispose(); } }; tiap.add(h); } return; }
      const [g, n] = { uap: ["♨️", 3], api: ["🔥", 2], hati: ["💗", 3], bintang: ["✨", 3], gelembung: ["🫧", 5], sinar: ["🔴", 1] }[nama] || ["✨", 2];
      partikel(g, p, n, .8);
    },
    getar(st) { const s = ST.get(st); if (!s) return; const x = DX(s.x); gerak(500, (k, t) => { s.g.position.x = x + (t < 1 ? Math.sin(t * 55) * .06 : 0); }); },
    async gosok(ikon, st) { const s = stiker(ikon, .5), p = posDari(st); scene.add(s); await gerak(880, (k, t) => { s.position.copy(p).add(V(Math.sin(t * 13) * .35, -.1, .25)); }); s.removeFromParent(); s.material.dispose(); },
    async lipat(st) { const s = ST.get(st)?.isi; if (!s) return; await gerak(900, (k, t) => { s.scale.set(.6 * (1 - Math.sin(Math.min(1, t * 2) * Math.PI) * .85), .6 * (1 - Math.sin(Math.max(0, t * 2 - 1) * Math.PI) * .45), 1); }); s.scale.set(.6, .6, 1); },
    async pakai(kar) { const o = ORG.get("aku"); if (!o) return; const p = { x: o.x, y: o.y }, baru = await buat(kar); P.efek("bintang", "aku"); o.grup.removeFromParent(); Object.assign(baru, p, { bk: 0, tbk: 0 }); baru.grup.position.set(DX(p.x), 0, DZ(p.y)); scene.add(baru.grup); ORG.set("aku", baru); P.efek("bintang", "aku"); },
    cuaca(c) {
      hujan.splice(0).forEach(m => m.removeFromParent()); jenisCuaca = c || "";
      scene.background.set(c === "subuh" ? "#3a3f6e" : c === "hujan" ? "#5b6b80" : c === "salju" ? "#a9bcd4" : warna(tema.dinding));
      if (c === "hujan" || c === "salju") for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(c === "salju" ? new THREE.SphereGeometry(.04, 6, 4) : new THREE.BoxGeometry(.015, .22, .015), new THREE.MeshBasicMaterial({ color: c === "salju" ? "#fff" : "#bfe6ff" })); m.position.set((Math.random() - .5) * 11, Math.random() * 4.5, (Math.random() - .5) * 7); scene.add(m); hujan.push(m); }
    },
    tutup() {
      if (!hidup) return; hidup = false; cancelAnimationFrame(raf); ro.disconnect();
      scene.traverse(o => { o.geometry?.dispose?.(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); tekstur.clear(); r.dispose(); r.forceContextLoss(); r.domElement.remove();
    },
  };

  /* kamera: seluruh lantai muat, di HP tegak maupun layar lebar */
  const ukur = () => {
    const w = wadah.clientWidth, h = wadah.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 1.6)); r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix();
    const t = Math.tan(kam.fov * Math.PI / 360), jauh = Math.max(6 / 2 / t, 11.2 / 2 / (t * kam.aspect)); kam.position.set(0, .6, .3).addScaledVector(V(0, .72, 1).normalize(), jauh); kam.lookAt(0, .6, .3);
  };
  const ro = new ResizeObserver(ukur); ro.observe(wadah); ukur();
  let lalu = performance.now(), raf = 0;
  const bingkai = (now) => {
    if (!hidup) return; if (!wadah.isConnected) return P.tutup(); raf = requestAnimationFrame(bingkai);
    const dt = Math.min(.05, (now - lalu) / 1000); if (dt < 1 / 40) return; lalu = now;
    for (const f of [...tiap]) f(dt);
    const me = ORG.get("aku");
    if (me) { bawaan.position.copy(me.grup.position).add(V(0, 1.0, .6)); sepeda?.position.copy(me.grup.position).add(V(0, .35, .55)); }
    for (const o of ORG.values()) if (o.dalam) { o.bk += ((o.tbk || 0) - o.bk) * Math.min(1, dt * 9); o.dalam.rotation.x = o.bk; if (o.sikap === "lap" || o.sikap === "aduk") o.dalam.rotation.z = Math.sin(now / 90) * .07; else o.dalam.rotation.z = o.sikap === "pose" ? Math.sin(now / 160) * .08 : 0; }
    for (const m of hujan) { m.position.y -= (jenisCuaca === "salju" ? .7 : 6) * dt; if (m.position.y < 0) m.position.y = 4.5; }
    r.render(scene, kam);
  };
  raf = requestAnimationFrame(bingkai);
  await P.orang("aku", pemain, null);
  return P;
}
