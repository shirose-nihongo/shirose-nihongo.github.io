/* MAIN · JALAN — mode 3D Dunia: peta yang sama dilihat dari belakang karakter (atau dari matanya, atau dari atas).
 * Posisi pemain, warga, tombol, dan dialog tetap milik dunia.js (W.pos dalam persen gambar); modul ini hanya menggambar dan menggerakkan W.pos.
 * Arah a: 0 = ke kanan peta (+x), PI/2 = ke atas peta (-z). */
import { THREE, V, bidang, buka3D, campur, dariPersen, jepit, kanvas, kePersen, kumpul, model } from "./main-mesin.js?v=20270107c";
import { dunia } from "./main-wahana.js?v=20270107c";
import { JP, labelId } from "./dunia-label.js?v=20261231c";

const SK = .62, U = Math.PI * 2, LARI = 7.5, GOWES = 13;
const beda = (a, b) => { const d = (a - b) % U; return d > Math.PI ? d - U : d < -Math.PI ? d + U : d; };
const SUDUT = ["belakang", "mata", "atas"], K_SUDUT = "shirose-dunia-sudut";

/* papan nama di atas pintu: tulisan Jepang besar, artinya kecil di bawah */
function papanPintu(label) {
  const id = labelId(label), jp = (JP[id] || String(label).match(/\s([\u3040-\u30ff\u4e00-\u9fff々]+)$/u)?.[1] || "").replace(/\[[^\]]*\]/g, "");
  const k = kanvas(512, 200, (x) => {
    x.font = "800 74px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; const a = jp ? x.measureText(jp).width : 0; x.font = "700 40px 'Zen Kaku Gothic New',sans-serif"; const b = x.measureText(id).width, w = Math.min(504, Math.max(a, b) + 56);
    x.fillStyle = "rgba(15,27,61,.9)"; x.strokeStyle = "#ffd23f"; x.lineWidth = 6; x.beginPath(); x.roundRect(256 - w / 2, 20, w, 160, 30); x.fill(); x.stroke(); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    if (jp) { x.font = "800 74px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; x.fillText(jp, 256, 78, 480); } x.font = `700 ${jp ? 38 : 52}px 'Zen Kaku Gothic New',sans-serif`; x.fillText(id, 256, jp ? 142 : 100, 480);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, depthWrite: false, toneMapped: false })); s.scale.set(4.6, 1.8, 1); return s;
}

/* benda padat untuk kamera: kotak-kotak .5 satuan dari segitiga modelnya. Kabel dan tiang tipis dilewati supaya kamera tidak tersentak.
 * Kembalian bebas(a, arah, jauh) = jarak yang bisa ditempuh kamera dari a sebelum mengenai tembok */
function padat(P) {
  const m = P.grup.children[0], g = m.geometry, p = g.attributes.position, ix = g.index.array, s = m.scale.x, N = 340, T = 44, isi = new Uint8Array(N * N * T), A = V(), B = V(), C = V(), e1 = V(), e2 = V(), q = V();
  const no = (x, y, z) => { const i = Math.floor(x * 2 + N / 2), j = Math.floor(y * 2 + 4), k = Math.floor(z * 2 + N / 2); return i < 0 || k < 0 || j < 0 || i >= N || k >= N || j >= T ? -1 : (k * N + i) * T + j; };
  for (let i = 0; i < ix.length; i += 3) {
    A.fromBufferAttribute(p, ix[i]).multiplyScalar(s); B.fromBufferAttribute(p, ix[i + 1]).multiplyScalar(s); C.fromBufferAttribute(p, ix[i + 2]).multiplyScalar(s); if (Math.min(A.y, B.y, C.y) > 18) continue;
    e1.subVectors(B, A); e2.subVectors(C, A); const pj = Math.max(e1.length(), e2.length(), B.distanceTo(C)), luas = q.crossVectors(e1, e2).length(); if (luas / (pj || 1) < .16) continue;
    const n = Math.min(400, Math.ceil(pj / .4)); for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) { const k = no(A.x + (e1.x * u + e2.x * w) / n, A.y + (e1.y * u + e2.y * w) / n, A.z + (e1.z * u + e2.z * w) / n); if (k >= 0) isi[k] = 1; }
  }
  return (a, d, jauh) => { for (let t = .5; t < jauh + .4; t += .25) { const k = no(a.x + d.x * t, a.y + d.y * t, a.z + d.z * t); if (k >= 0 && isi[k]) return Math.max(.9, t - .55); } return jauh; };
}

/* warga: lembar potret 8 arah x 3 langkah yang sama dengan mode atas, dipasang di papan tegak yang selalu menghadap kamera */
const URUT = [1, 0, 2, 0], bayangT = () => kanvas(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(10,18,45,.5)"); g.addColorStop(1, "rgba(10,18,45,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }).tex;
function papanWarga(L, malam, bayang) {
  const c = document.createElement("canvas"); c.width = L.k.width; c.height = L.k.height; c.getContext("2d").drawImage(L.k, 0, 0);
  const t = new THREE.CanvasTexture(c), nx = Math.round(L.k.width / L.w), ny = Math.round(L.k.height / L.h); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.repeat.set(1 / nx, 1 / ny);
  const m = bidang(7 * SK, 6.6 * SK * 1.08, new THREE.MeshBasicMaterial({ map: t, alphaTest: .45, toneMapped: false, color: malam ? "#c3cbea" : "#ffffff", side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = false; m.position.y = 2.7 * SK * 1.08;
  const b = bidang(2.1, 1.5, new THREE.MeshBasicMaterial({ map: bayang, transparent: true, depthWrite: false }), 0, .06, 0, -Math.PI / 2), g = kumpul(m, b); b.castShadow = false; b.renderOrder = 1;
  return { g, m, pose(arah, langkah) { t.offset.set((arah % nx) / nx, 1 - (langkah + 1) / ny); } };
}

/**
 * o = { wadah, W, sc, peta, kar, hemat, malam, terhalang(x, y), warga() → [{ id, n, x, y }], pintu: titik bertanda, ketuk(x, y), bicara(n), tutup() }
 * Kembalian (sesudah siap digambar): { langkah(dt, keys) → true kalau pemain bergerak, sudut(), sepeda(), tutup() }
 */
export async function bukaJalan(o) {
  let siap, gagal; const janji = new Promise((a, b) => { siap = a; gagal = b; }); janji.catch(() => {});
  const S = await buka3D({ lapis: o.wadah, ikon: "", judul: "", nama: "Mode 3D", kar: o.kar, hemat: o.hemat, malam: o.malam, rasio: 1.5 }, async (S) => { try { siap(await susun(S, o)); } catch (e) { gagal(e); throw e; } }, () => { gagal(Error("ditutup")); o.tutup?.(); });
  const J = await janji; J.tutup = S.tutup; return J;
}

async function susun(S, o) {
  const { W } = o, D = await dunia(S, o.peta, {}), P = D.P, O = await S.orang(), bebas = padat(P), pemain = new THREE.Group(), badan = new THREE.Group();
  O.grup.scale.setScalar(SK); badan.add(O.grup); pemain.add(badan); S.scene.add(pemain);
  const santai = (t = 0) => { O.kanan.ke(-61, 121 + Math.abs(t) * 5, 8 - t * 34); O.kiri.ke(61, 121 + Math.abs(t) * 5, 8 + t * 34); }; santai();
  const stik = S.kemudi([]); let sudut = localStorage.getItem(K_SUDUT) || "belakang"; if (!SUDUT.includes(sudut)) sudut = "belakang";
  let h = Math.PI / 2, yaw = Math.PI / 2, dongak = .3, jauh = 8.2, tinggiAtas = 46, bebasGeser = 0, kaki = 0, ayun = 0, laju = 0, miring = 0, awal = true, sepeda = null, naik = false;
  /* malam: lampu hangat yang ikut pemain, dan langit yang lebih terang supaya jalan tetap kelihatan */
  const lampu = new THREE.PointLight("#ffd9a0", S.info.malam ? 60 : 0, 26, 1.5); S.scene.add(lampu); if (S.info.malam) { S.langit.intensity = 2.5; S.langit.color.set("#a9b8f0"); S.langit.groundColor.set("#5d5f86"); S.surya.intensity = 1.5; S.r.toneMappingExposure = 1.25; }
  const kini = V(), tanah = (x, z) => P.tinggi(x, z) + .02;

  /* pintu & tempat beraksi: petak kuning di tanah + papan nama */
  const petak = new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: .8, depthWrite: false, toneMapped: false }), tanda = o.pintu.map(t => { const [x, z] = dariPersen(t.x, t.y), p = bidang(1.7, 1.2, petak, x, tanah(x, z) + .07, z, -Math.PI / 2), s = papanPintu(t.nama || t.label); p.castShadow = p.receiveShadow = false; s.position.set(x, tanah(x, z) + 4.3, z); S.scene.add(p, s); return { t, s, x, z }; });

  /* warga: papan bergambar */
  const by = bayangT(), warga = new Map(), WT = new THREE.Group(); S.scene.add(WT);
  const letakWarga = (dt, t) => {
    const ada = new Set();
    for (const w of o.warga()) {
      const k = w.id; ada.add(k); let q = warga.get(k);
      if (!q) { const L = document.getElementById(w.id)?.__lembar; if (!L) continue; const [x, z] = dariPersen(w.x, w.y); q = { ...papanWarga(L, S.info.malam, by), n: w.n, x, z, h: Math.random() * U, gerak: 0 }; warga.set(k, q); WT.add(q.g); }
      const [x, z] = dariPersen(w.x, w.y), dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz); q.x = x; q.z = z;
      if (d > .002 && d < 3) { q.h += beda(Math.atan2(dx, dz), q.h) * Math.min(1, dt * 8); q.gerak = .15; } else q.gerak -= dt;   // h = putaran badan: 0 menghadap +z
      if (W.dialog === w.n) q.h += beda(Math.atan2(kini.x - x, kini.z - z), q.h) * Math.min(1, dt * 6);
      const cx = S.kam.position.x - x, cz = S.kam.position.z - z, dk = Math.hypot(cx, cz); q.g.visible = dk < 90 && dk > 1.6; if (!q.g.visible) continue;
      const f = Math.atan2(cx, cz); q.g.position.set(x, tanah(x, z), z); q.m.rotation.y = f; q.pose((Math.round(beda(q.h, f) / (Math.PI / 4)) + 8) % 8, q.gerak > 0 ? URUT[Math.floor(t * 8) % 4] : 0);
    }
    for (const [k, q] of warga) if (!ada.has(k)) { WT.remove(q.g); q.m.material.map.dispose(); q.m.material.dispose(); warga.delete(k); }
  };

  /* sentuhan: geser = memutar pandangan, cubit / roda = jarak kamera, ketuk = jalan ke situ atau menyapa warga */
  const c = S.r.domElement, jari = new Map(); let cubit = 0, gerak = 0, mulai = 0;
  const zum = (k) => { if (sudut === "atas") tinggiAtas = jepit(tinggiAtas * k, 26, 95); else jauh = jepit(jauh * k, 4.5, 16); };
  c.onpointerdown = (e) => { try { c.setPointerCapture(e.pointerId); } catch (x) {} jari.set(e.pointerId, [e.clientX, e.clientY]); cubit = 0; if (jari.size === 1) { gerak = 0; mulai = performance.now(); } else gerak = 99; };
  c.onpointermove = (e) => {
    const l = jari.get(e.pointerId); if (!l) return; const dx = e.clientX - l[0], dy = e.clientY - l[1]; l[0] = e.clientX; l[1] = e.clientY; gerak += Math.hypot(dx, dy);
    if (jari.size > 1) { const [a, b] = [...jari.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cubit) zum(cubit / d); cubit = d; return; }
    if (gerak < 8 || sudut === "atas") return; yaw -= dx * .0062; dongak = jepit(dongak + dy * .0045, sudut === "mata" ? -.6 : .06, sudut === "mata" ? .7 : 1.15); bebasGeser = 1.6;
  };
  const lepas = (e, ketuk) => { const l = jari.get(e.pointerId); jari.delete(e.pointerId); if (ketuk && l && gerak < 8 && performance.now() - mulai < 450) sentuh(e); };
  c.onpointerup = (e) => lepas(e, true); c.onpointercancel = (e) => lepas(e, false); c.onwheel = (e) => zum(e.deltaY > 0 ? 1.1 : .91);
  function sentuh(e) {
    if (W.dialog === "aksi" || lawan()) return; const s = S.sinar(e), bk = c.getBoundingClientRect(); let dekat = null, jd = 44;
    for (const q of warga.values()) { if (!q.g.visible) continue; const v = V(q.x, q.g.position.y + 1.5, q.z); if (v.distanceTo(S.kam.position) > 45 || V().subVectors(v, S.kam.position).dot(s.direction) < 0) continue; const [a, b] = S.layar(v), d = Math.hypot(a - e.clientX + bk.left, b - e.clientY + bk.top); if (d < jd) { jd = d; dekat = q; } }
    if (dekat) { const [a, b] = kePersen(dekat.x, dekat.z); if (Math.hypot(dekat.x - kini.x, dekat.z - kini.z) < 7) o.bicara(dekat.n); else o.ketuk(a, b + 1.5); return; }
    const pp = tanda.map(q => ({ q, r: s.distanceToPoint(q.s.position), d: q.s.position.distanceTo(S.kam.position) })).filter(k => k.r < 1.3 && k.d < 60).sort((a, b) => a.d - b.d)[0]; if (pp) { o.ketuk(pp.q.t.x, pp.q.t.y); return; }
    const p = V(); for (let d = 1; d < 140; d += .4) { s.at(d, p); if (p.y <= tanah(p.x, p.z)) { o.ketuk(...kePersen(p.x, p.z)); return; } }
  }

  const boleh = (x, z) => { const [a, b] = kePersen(x, z); return a > 2 && a < 98 && b > 4 && b < 98 && !o.terhalang(a, b); };
  const letak = () => { const [x, z] = dariPersen(W.pos.x, W.pos.y); kini.set(x, tanah(x, z), z); };
  /** satu langkah pemain, dipanggil loop dunia.js */
  const langkah = (dt, keys) => {
    letak(); const mx = naik ? GOWES : LARI; let sx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), sy = (keys.up ? 1 : 0) - (keys.down ? 1 : 0), n = Math.hypot(sx, sy); if (n > 1) { sx /= n; sy /= n; } if (!n) { sx = stik.x; sy = stik.y; }
    n = Math.min(1, Math.hypot(sx, sy)); const henti = W.dialog === "aksi" || !!lawan(); if (henti || n < .12) n = 0; bebasGeser -= dt; let jalan = false;
    if (n) {
      W.jalur = null; const arah = (sudut === "atas" ? Math.PI / 2 : yaw) + Math.atan2(-sx, sy); h += beda(arah, h) * Math.min(1, dt * (naik ? 5 : 11)); laju = campur(laju, mx * n, Math.min(1, dt * (naik ? 2.2 : 9)));
      if (bebasGeser < 0 && sudut !== "atas") yaw += beda(arah, yaw) * Math.min(1, dt * (sy < -.35 ? 0 : sudut === "mata" ? 1.5 : 1.1));   // kamera pelan-pelan ikut ke belakang karakter; mundur = kamera diam
      const dx = Math.cos(h) * laju * dt, dz = -Math.sin(h) * laju * dt, x = kini.x, z = kini.z, a = boleh(x + dx, z + dz), b = !a && boleh(x + dx, z), d = !a && !b && boleh(x, z + dz);
      if (a || b || d) { const [p, q] = kePersen(x + (a || b ? dx : 0), z + (a || d ? dz : 0)); W.pos.x = p; W.pos.y = q; jalan = true; if (!a) laju *= .9; } else laju = 0;
    } else if (W.jalur?.length && !henti) {   // ketukan: ikuti jalur yang sama dengan mode atas
      const p = W.jalur[0], vx = p.x - W.pos.x, vy = p.y - W.pos.y, m = Math.hypot(vx, vy); laju = campur(laju, mx, Math.min(1, dt * 6));
      const [ux, uz] = m ? dariPersen(W.pos.x + vx / m * .1, W.pos.y + vy / m * .1) : [kini.x, kini.z], per = Math.hypot(ux - kini.x, uz - kini.z) * 10 || 1, s = laju * dt / per;   // per = satuan dunia per persen ke arah itu
      if (m <= s) { W.pos.x = p.x; W.pos.y = p.y; W.jalur.shift(); if (!W.jalur.length) { W.jalur = null; W.tiba = true; } } else { W.pos.x += vx / m * s; W.pos.y += vy / m * s; }
      if (m) { const arah = Math.atan2(-(uz - kini.z), ux - kini.x); h += beda(arah, h) * Math.min(1, dt * 9); if (bebasGeser < 0 && sudut !== "atas") yaw += beda(arah, yaw) * Math.min(1, dt * 1.4); } jalan = true;
    } else laju = campur(laju, 0, Math.min(1, dt * 12));
    letak(); return jalan;
  };

  /* arah pandang yang paling lega, dimulai dari yang diinginkan */
  const arahLega = (dari, a0, e, j, l) => { let k = a0, m = -1; const d = V(); for (const x of l) { const a = a0 + x; d.set(-Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); const b = bebas(dari, d, j); if (b > m + .6) { m = b; k = a; } if (m >= j * .8) break; } return k; }, LEGA = [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1];
  let ngobrol = null, sisi = 0, pendek = 99;
  const lawan = () => { for (const q of warga.values()) if (q.n === W.dialog) return q; return null; }, mata = V(), tj = V(), lh = V(), cx = V(), cl = V();
  S.tiap((dt, t) => {
    letak(); const q = lawan(); if (q) h += beda(Math.atan2(-(q.z - kini.z), q.x - kini.x), h) * Math.min(1, dt * 6);
    pemain.position.set(kini.x, campur(pemain.position.y, kini.y, awal ? 1 : Math.min(1, dt * 12)), kini.z);
    if (naik) { badan.rotation.y = h; O.grup.rotation.y = Math.PI / 2; const b = beda(h, miring); miring = h; badan.rotation.x = campur(badan.rotation.x, jepit(-b / Math.max(dt, .001) * .05, -.25, .25), Math.min(1, dt * 6)); if (laju > .4) { kaki += dt * laju; O.R.duduk([.72 + Math.sin(kaki * 1.3) * .28, .72 - Math.sin(kaki * 1.3) * .28], false); } }
    else {
      badan.rotation.set(0, h, 0); O.grup.rotation.y = Math.PI / 2; const a = jepit(laju / LARI) * .72; if (a > .04) { kaki += dt * (3.5 + laju); ayun = Math.sin(kaki) * a; O.R.langkah(ayun); santai(ayun); O.grup.position.y = Math.abs(Math.cos(kaki)) * .07 * a; } else if (ayun) { ayun = 0; O.R.langkah(0); santai(0); O.grup.position.y = 0; }
    }
    letakWarga(dt, t); for (const k of tanda) { const d = k.s.position.distanceTo(S.kam.position); k.s.visible = sudut === "atas" ? d < 75 : d < 42; k.s.material.opacity = sudut === "atas" ? 1 : jepit((42 - d) / 8); const b = jepit(d / 24, .4, sudut === "atas" ? 1.7 : 1.15); k.s.scale.set(4.6 * b, 1.8 * b, 1); } petak.opacity = .62 + Math.sin(t * 3) * .18; lampu.position.set(kini.x + Math.cos(yaw) * -1.5, pemain.position.y + 5, kini.z + Math.sin(yaw) * 1.5 + 1); D.ikut(pemain.position);
  });
  S.kamBebas((dt) => {
    const pot = S.W < S.H, q = lawan(), y = pemain.position.y; O.pov(false);
    if (sudut === "atas") { S.kam.fov = 32; const j = tinggiAtas * (pot ? 1.15 : 1); tj.set(kini.x, y + j * .5446, kini.z + j * .8387); lh.set(kini.x, y + 1.2, kini.z); }
    else if (sudut === "mata" && !q) { S.kam.fov = pot ? 72 : 60; O.pov(true); mata.set(kini.x + Math.cos(yaw) * .25, y + (naik ? 2.75 : 2.45) + Math.abs(ayun) * .06, kini.z - Math.sin(yaw) * .25); S.kam.position.copy(mata); const e = dongak - .3; S.kam.lookAt(mata.x + Math.cos(yaw) * Math.cos(e), mata.y - Math.sin(e), mata.z - Math.sin(yaw) * Math.cos(e)); awal = true; S.kam.updateProjectionMatrix(); return; }
    else {
      S.kam.fov = pot ? 56 : 46; let a = yaw, e = dongak, j = jauh * (pot ? 1.1 : 1); lh.set(kini.x, y + 2, kini.z);
      if (q) { const r = Math.hypot(q.x - kini.x, q.z - kini.z); e = .18; j = Math.max(pot ? 7.5 : 6, r * (pot ? 1.9 : 1.1) + 2.5); lh.set((q.x + kini.x) / 2, y + (pot ? -.6 : .6), (q.z + kini.z) / 2); if (ngobrol !== q) { ngobrol = q; const k = Math.atan2(-(q.z - kini.z), q.x - kini.x); lh.y += 1; sisi = arahLega(lh, k + .8, e, j, [0, -1.6, .5, -2.1, 1, -2.6, -.5, 1.6]); lh.y -= 1; } a = sisi; } else ngobrol = null;   // mengobrol: keduanya terlihat dari samping
      tj.set(lh.x - Math.cos(a) * Math.cos(e) * j, lh.y + Math.sin(e) * j, lh.z + Math.sin(a) * Math.cos(e) * j);
      const dr = tj.clone().sub(lh).normalize(), bs = bebas(lh, dr, j); if (bs < j) tj.copy(lh).addScaledVector(dr, bs); pendek = campur(pendek, bs, awal || bs < pendek ? 1 : 1 - Math.exp(-dt * 3)); if (pendek < j) tj.copy(lh).addScaledVector(dr, pendek);   // tembok di belakang: kamera langsung maju, mundurnya pelan
      tj.y = Math.max(tj.y, tanah(tj.x, tj.z) + .5);
    }
    if (awal) { cx.copy(tj); cl.copy(lh); } else { cx.lerp(tj, 1 - Math.exp(-dt * 7)); cl.lerp(lh, 1 - Math.exp(-dt * 12)); } awal = false; S.kam.position.copy(cx); S.kam.lookAt(cl); S.kam.updateProjectionMatrix(); O.pov(sudut === "belakang" && !q && cx.distanceTo(cl) < 1.7);
  });
  letak(); yaw = h = arahLega(kini.clone().setY(kini.y + 2), Math.PI / 2, dongak, jauh, LEGA); let memuat = false;
  return {
    langkah, S, sudut: () => sudut, naik: () => naik, info: () => ({ x: kini.x, z: kini.z, h, yaw, warga: warga.size }),
    gantiSudut() { sudut = SUDUT[(SUDUT.indexOf(sudut) + 1) % 3]; localStorage.setItem(K_SUDUT, sudut); dongak = .3; yaw = sudut === "belakang" ? arahLega(kini.clone().setY(kini.y + 2), h, dongak, jauh, LEGA) : h; awal = true; return sudut; },
    async sepeda() {
      if (memuat) return naik; if (!sepeda) { memuat = true; try { sepeda = await model("sepeda", S.info.malam); badan.add(sepeda); } finally { memuat = false; } }
      naik = !naik; sepeda.visible = naik; miring = h; badan.rotation.set(0, h, 0);
      if (naik) { const x = -.75, y = 1.98 - .92 * SK + .5; O.R.duduk([.72, .72]); O.grup.position.set(x, y, 0); const hx = [(.95 - x) / SK * 100, (2.62 - y) / SK * 100, .5 / SK * 100]; O.kanan.ke(-hx[2], hx[1], hx[0]); O.kiri.ke(hx[2], hx[1], hx[0]); }
      else { O.grup.position.set(0, 0, 0); O.R.duduk(0); O.R.langkah(0); santai(); ayun = 0; }
      return naik;
    },
  };
}
