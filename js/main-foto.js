/* MAIN · FOTO — studio foto Dunia: karakter pemain benar-benar berdiri di peta 3D, lalu dipotret dengan kamera perspektif yang dibidikkan ke tempat ikoniknya.
 * Sudut kamera tiap tempat ada di js/dunia-sudut.js (dicari & diperiksa dengan tools/foto-sudut.mjs). Dipakai js/dunia-selfie.js. */
import { THREE, V, buka3D, jepit } from "./main-mesin.js?v=20270116a";
import { dunia } from "./main-wahana.js?v=20270116a";

const RAD = Math.PI / 180, RASIO = .8, SK = .72, MATA = 1.72, JAUH = 1.4;   // SK = ukuran pemain di peta 3D (sama dengan main-jalan.js); MATA = tinggi lensa dari tanah: sedikit di bawah mata karakter
/* gaya: selfie (HP di tangan sendiri) atau difotokan teman dari jauh (badan utuh, kaki menapak). sisi = tempat karakter di foto */
export const GAYA = [{ sisi: 1, miring: -.045 }, { sisi: -1, jauh: 1, pose: "sorak" }, { sisi: -1, miring: .05, pose: "pipi" }, { sisi: 1, jauh: 1, pose: "peace" }];

/** letak kamera & karakter. p = { x, z: kamera; tx, tz: sasaran; y0, y1: kaki & puncak sasaran; w: lebar sasaran }, lantai(x, z) = tinggi pijakan */
export function bidik(p, g, lantai, alas) {
  const D = Math.hypot(p.tx - p.x, p.tz - p.z) || 1, dx = (p.tx - p.x) / D, dz = (p.tz - p.z) / D, dasar = alas ?? p.alas ?? lantai(p.x, p.z), y = dasar + (g.jauh ? JAUH : MATA), atas = Math.atan((p.y1 - y) / D), lebar = (p.w || 4) / 2 / D;
  let t = 0, tunduk = 0, muat = false; const turun = g.jauh ? .36 : .6; for (let f = p.fov || 50; f <= 88; f += 2) { t = Math.tan(f / 2 * RAD); tunduk = Math.max(g.jauh ? 0 : Math.atan((p.rata ? .1 : .2) * t), atas - Math.atan(.84 * t)); if (tunduk <= Math.atan(turun * t) && lebar <= RASIO * t * .92) { muat = true; break; } }
  tunduk = Math.min(tunduk, Math.atan(turun * t));
  /* selfie: kepala mengisi ±40% lebar foto; difotokan: telapak kaki di dekat tepi bawah */
  const jarak = g.jauh ? jepit((y - dasar) / Math.tan(Math.atan(.84 * t) - tunduk), 2.2 / t, Math.max(3, D - 1.5)) : (p.rata ? 1.95 : 2.45) * SK / t, geser = g.sisi * (g.jauh ? .42 : .46) * RASIO * t, putar = g.sisi * Math.min(.22, Math.max(0, .94 - lebar / RASIO / t)) * RASIO * t;   // sasaran digeser ke sisi yang kosong
  const c = Math.cos(putar), s = Math.sin(putar), hx = dx * c - dz * s, hz = dz * c + dx * s, kx = p.x + (hx - hz * geser) * jarak, kz = p.z + (hz + hx * geser) * jarak;
  if (alas == null && p.alas == null) { const a = lantai(kx, kz); if (Math.abs(a - dasar) > .05) return bidik(p, g, lantai, a); }   // tanahnya miring: lensa ikut setinggi mata orangnya, bukan tanah di bawah kamera
  return { dasar, kam: [p.x, y, p.z], lihat: [p.x + hx * 10, y + Math.tan(tunduk) * 10, p.z + hz * 10], fov: Math.atan(t) * 2 / RAD, muat, orang: [kx, kz], hadap: Math.atan2(p.x - kx, p.z - kz), jarak };
}

function berpose(O, g, pegang) {
  const [A, B] = pegang > 0 ? [O.kiri, O.kanan] : [O.kanan, O.kiri], s = A.sisi, t = B.sisi;
  if (!g.jauh) {   // lengan pemegang HP menyodor ke arah lensa sampai keluar bingkai
    A.bentuk("genggam").ke(s * 150, 150, 205, [s, -1, 0]);
    if (g.pose === "pipi") B.bentuk("peace").ke(t * 86, 236, 66, [t, -1, 0]); else B.bentuk("peace").ke(t * 104, 226, 62, [t, -1, 0]);
    O.kepala(0, 0); return;
  }
  if (g.pose === "pelari") { A.bentuk("datar").ke(s * 62, 318, 6, [s, .2, 0]); B.bentuk("datar").ke(t * 62, 318, 6, [t, .2, 0]); O.R.pijak?.([[46, -46], [8, 6]]); return; }   // pose papan pelari Dotonbori: dua tangan ke atas, satu kaki terangkat
  if (g.pose === "sorak") { A.bentuk("datar").ke(s * 104, 292, 20, [s, -.4, 0]); B.bentuk("datar").ke(t * 104, 292, 20, [t, -.4, 0]); return; }
  A.bentuk("peace").ke(s * 100, 232, 52, [s, -1, 0]); B.bentuk("genggam").ke(t * 56, 120, 12);
}

/** ruangan dalam gedung: kamera dari sisi pintu melihat ke dinding belakang */
export function ruangan(T, pos) {
  const [x0, x1, z0, z1, h] = T.P.kotak, l = x1 - x0;
  return { x: jepit(x0 + l * pos.x / 100, x0 + l * .3, x1 - l * .3), z: z1 - .5, tx: (x0 + x1) / 2, tz: z0, y0: 0, y1: h * .62, w: l * .5, rata: 1 };
}

/** studio di dalam wadah (ikut tutup saat wadahnya dilepas). o = { peta, ruang, skala, laut, kar, malam, hemat } → { foto(pandang, gaya, lebar, tinggi) → canvas, S, P, lantai } */
export function studio(wadah, o) {
  return new Promise((ok, no) => {
    buka3D({ lapis: wadah, ikon: "📸", judul: "写真", nama: "Foto", kar: o.kar, hemat: o.hemat, malam: o.malam, rasio: 1 }, async (S) => {
      const gambar = S.r.render.bind(S.r); S.r.render = () => {};   // gelung gambar panggung tidak diperlukan: hanya dipotret saat diminta
      try {
        const D = await dunia(S, o.peta, o.ruang ? { ruang: 1, skala: o.skala } : { skala: o.skala || 1, ...(o.laut ? { luas: 1 } : {}) }), P = D.P, O = o.kar ? await S.orang(o.kar, false) : null, sinar = new THREE.Raycaster(), gedung = P.grup.children[0]; gedung.updateWorldMatrix(true, true);
        const lewat = []; for (const k of o.hemat ? [] : (o.teman || []).slice(0, 3)) { const t = await S.orang(k, true); t.grup.scale.setScalar(SK); t.grup.visible = false; S.scene.add(t.grup); lewat.push(t); }   // warga yang lewat di belakang
        if (O) { O.grup.scale.setScalar(SK); S.scene.add(O.grup); }
        /* mode 3D memakai bayangan bulat supaya HP adem; foto cuma digambar sekali, jadi bayangannya sungguhan */
        if (!o.hemat) {
          const c = S.surya, j = o.ruang ? Math.max(P.kotak[1] - P.kotak[0], P.kotak[3] - P.kotak[2]) * .62 : 34; S.r.shadowMap.enabled = true; S.r.shadowMap.type = THREE.PCFSoftShadowMap; S.r.shadowMap.autoUpdate = false; c.castShadow = true; c.shadow.mapSize.set(2048, 2048); c.shadow.bias = -.0006; c.shadow.normalBias = o.ruang ? .05 : .12;
          Object.assign(c.shadow.camera, { left: -j, right: j, top: j, bottom: -j, near: 1, far: o.ruang ? 120 : 190 }); c.shadow.camera.updateProjectionMatrix(); S.scene.traverse(x => { if (x.name === "blob") x.visible = false; });
          if (o.ruang) { const [x0, x1, z0, z1] = P.kotak, x = (x0 + x1) / 2, z = (z0 + z1) / 2; c.target.position.set(x, 0, z); c.position.set(x - 12, 46, z + 14); }
        }
        /* pijakan: tanah, atau trotoar / dek jembatan di atasnya */
        const lantai = (x, z) => { const t = P.tinggi(x, z); if (o.ruang) return t; sinar.set(V(x, t + 4, z), V(0, -1, 0)); sinar.far = 4; const k = sinar.intersectObject(gedung)[0]; return k && k.face && k.point.y < t + 3.2 ? Math.max(t, k.point.y) : t; };
        const kam = new THREE.PerspectiveCamera(60, RASIO, .15, 900), lampu = new THREE.PointLight(o.malam ? "#fff3df" : "#ffffff", 0, 14, 1.4); S.scene.add(lampu);
        /* warga ditaruh di jalan di belakang pemain, di sisi yang kosong; tempat yang terhalang atau beda tinggi dilewati */
        const sebar = (b, g, yo) => {
          const a = V(b.orang[0], yo + 1.2, b.orang[1]), dpn = V(b.orang[0] - b.kam[0], 0, b.orang[1] - b.kam[2]).normalize();
          const calon = [[11, -7.4, .7], [16, -3.2, 2.6], [12, 5.5, -1.9], [17, -3, 3.1], [9, -6, -.9], [20, -1, .3]];
          lewat.forEach((w, n) => {
            w.grup.visible = false;
            while (calon.length && !w.grup.visible) {
              const [m, l, h] = calon.shift(), x = a.x + dpn.x * m - dpn.z * l * g.sisi, z = a.z + dpn.z * m + dpn.x * l * g.sisi, y = lantai(x, z); if (Math.abs(y - yo) > .3 || y < (P.air ?? -99) + .1) continue;
              const k = V(x, y + 1.2, z), d = k.clone().sub(a), j = d.length(); sinar.set(a, d.normalize()); sinar.far = j + .8; if (sinar.intersectObject(gedung).length) continue;
              sinar.set(k, V(d.z, 0, -d.x)); sinar.far = .8; if (sinar.intersectObject(gedung).length) continue; sinar.set(k, V(-d.z, 0, d.x)); if (sinar.intersectObject(gedung).length) continue;
              w.grup.position.set(x, y, z); w.grup.rotation.y = h; w.R.jalan(n * 1.9 + .6, 1); w.grup.visible = true;
            }
          });
        };
        const foto = (p, g, L = 1080, T = 1350) => {
          if (p.air && g.jauh) g = GAYA[g.sisi > 0 ? 0 : 2];   // di depannya cuma air: badan utuh jadi berdiri di laut, pakai selfie saja
          const b = bidik(p, g, lantai), yo = b.dasar, dx = b.orang[0] - b.kam[0], dz = b.orang[1] - b.kam[2]; let j = b.jarak;
          if (o.ruang) for (const [s, t] of [[0, .5], [.34, .5], [-.34, .5], [0, 1.1], [.34, 1.1], [-.34, 1.1]]) { sinar.set(V(b.kam[0] + dz / b.jarak * s, yo + t, b.kam[2] - dx / b.jarak * s), V(dx, 0, dz).normalize()); sinar.far = b.jarak + .45; const k = sinar.intersectObject(gedung)[0]; if (k) j = Math.min(j, Math.max(1.5, k.distance - .45)); }   // ada meja atau pagar: berdiri di depannya, tidak menembus
          const isi = (j) => [[0, 0], [.35, 0], [-.35, 0], [0, .35], [0, -.35]].some(([a, c]) => { sinar.set(V(b.kam[0] + dx * j / b.jarak + a, yo + 1.9, b.kam[2] + dz * j / b.jarak + c), V(0, -1, 0)); sinar.far = 1.5; return sinar.intersectObject(gedung).length > 0; });
          if (o.ruang) while (j > 1.7 && isi(j)) j -= .25;
          b.orang = [b.kam[0] + dx * j / b.jarak, b.kam[2] + dz * j / b.jarak]; kam.fov = b.fov; kam.aspect = L / T; kam.position.set(...b.kam); kam.up.set(0, 1, 0); kam.lookAt(...b.lihat); kam.rotateZ(g.miring || 0); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
          O.grup.position.set(b.orang[0], yo, b.orang[1]); O.grup.rotation.y = b.hadap; O.R.langkah(0); berpose(O, g, g.sisi); if (!o.ruang) sebar(b, g, yo);
          lampu.position.copy(kam.position).add(V(0, .7, 0)); lampu.intensity = (o.malam ? 9 : 2.2) * (g.jauh ? 1.8 : 1);   // blitz HP: wajah tidak gelap
          S.kam.position.copy(kam.position); const f = O.grup.position; D.ikut(f); S.r.shadowMap.needsUpdate = true;
          S.r.setPixelRatio(1); S.r.setSize(L, T, false); gambar(S.scene, kam); const c = document.createElement("canvas"); c.width = L; c.height = T; c.getContext("2d").drawImage(S.r.domElement, 0, 0); return c;
        };
        ok({ foto, S, D, P, O, lantai, kam, gambar });
      } catch (e) { S.tutup(); no(e); }
    }, () => no(Error("studio ditutup"))).catch(no);
  });
}
