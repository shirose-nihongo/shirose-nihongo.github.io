// Sudut kamera foto & selfie Dunia: untuk tiap tempat ikonik (DAFTAR) dicari posisi kamera yang membuat tempat itu paling jelas terlihat dan karakternya tidak terhalang,
// lalu ditulis ke js/dunia-sudut.js. Server: python3 -m http.server 8765. Jalankan: node tools/foto-sudut.mjs [peta,peta | semua]      LIHAT=folder → contoh foto saja, tanpa mencari (GAYA=0,1 · MALAM=1) · CONTOH=folder → cari sekaligus beri contoh fotonya
import { createRequire } from "module"; import fs from "fs";
import { DAFTAR } from "./foto-tempat.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", LIHAT = process.env.LIHAT, F = new URL("../js/dunia-sudut.js", import.meta.url);
const ada = fs.existsSync(F) ? (await import(F)).SUDUT : {}, pilih = (process.argv[2] || "semua") === "semua" ? Object.keys(DAFTAR) : process.argv[2].split(",");
const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const kerja = async (id) => {
  const pg = await br.newPage({ viewport: { width: 400, height: 500 } }); pg.setDefaultTimeout(110000); pg.on("pageerror", e => console.log("GALAT", id, e.message)); pg.on("console", m => m.type() === "error" && !/404|Failed to load/.test(m.text()) && console.log("GALAT", id, m.text()));
  await pg.addInitScript(() => { Date.prototype.getMonth = () => 3; }); await pg.goto(B + "bio.html");
  const hasil = await pg.evaluate(async ([B, id, D, lama, gaya, malam, contoh]) => {
    window.route = () => {}; const kode = await (await fetch(B + "js/dunia.js")).text(), u = (await (await fetch(B + "js/dunia-selfie.js")).text()).match(/main-foto\.js\?v=\w+/)[0], F = await import(B + "js/" + u), M = await import(B + "js/main-mesin.js" + u.slice(12)), m = await import(B + "js/dunia.js"), { THREE } = M, MX = 3.25;
    document.body.innerHTML = '<div id="w" style="position:fixed;inset:0"></div>'; const kar = { equipped: { rambut: "spiky", pakaian: "seragam_default", sepatu: "shoes_default" }, skinTone: "light", hairColor: "black", body: "male" };
    const T = await F.studio(document.getElementById("w"), { peta: DN.peta3Dnama()[id], laut: /^(pelabuhan|pulau)/.test(id), kar, malam, teman: lama || contoh ? [{ ...kar, equipped: { rambut: "bob", pakaian: "gaun_biru", sepatu: "shoes_default" }, body: "female", hairColor: "brown" }, { ...kar, equipped: { rambut: "default", pakaian: "jaket", sepatu: "shoes_default" } }, kar] : [] });
    const potret = (l) => l.flatMap(p => gaya.map(i => [p.nama, i, T.foto({ ...p }, F.GAYA[i].jauh && p.pose ? { ...F.GAYA[i], pose: p.pose } : F.GAYA[i], 432, 540).toDataURL("image/jpeg", .9).split(",")[1]]));
    if (lama) return { foto: potret(lama) };
    /* tiap titik digambar sebagai posisi dunianya: piksel yang jatuh di dalam kotak sasaran = bagian yang terlihat */
    const bahan = new THREE.ShaderMaterial({ side: 2, vertexShader: "varying vec3 w; void main(){ vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p; w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }", fragmentShader: "varying vec3 w; void main(){ gl_FragColor=vec4(w,1.); }" }), w = 48, h = 60, rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType }), px = new Float32Array(w * h * 4), { S, kam } = T, sc = S.scene;
    T.O.grup.visible = false; const tutup = sc.children.filter(c => c !== T.P.grup && c.visible); tutup.forEach(c => { c.visible = false; });
    const gm = T.P.grup.children[0], p = gm.geometry.attributes.position, sk = gm.scale.x, out = [];
    const lihat = (c, g) => { const b = F.bidik(c, g, T.lantai); kam.fov = b.fov; kam.aspect = .8; kam.position.set(...b.kam); kam.lookAt(...b.lihat); kam.updateProjectionMatrix(); kam.updateMatrixWorld(); sc.overrideMaterial = bahan; S.r.setRenderTarget(rt); S.r.setClearColor(0, 0); S.r.clear(); T.gambar(sc, kam); S.r.readRenderTargetPixels(rt, 0, 0, w, h, px); S.r.setRenderTarget(null); sc.overrideMaterial = null; return b; };
    for (const t of D) {
      const [X, Z] = t.g ? [t.g[0], -t.g[1]] : t.m ? [(t.m[0] - 245) / MX, 66 - (t.m[1] - 23) / 4.3] : M.dariPersen(t.b[0], t.b[1], 0), W2 = t.w / 2, dp = t.d || 10, zA = t.c ? Z - dp / 2 : Z - dp, zB = t.c ? Z + dp / 2 : Z + 1, y0 = Math.max(0, T.P.tinggi(X, Z)), dalam = (z) => z >= zA && z <= zB; let y1 = t.h; if (!y1) { y1 = 0; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * sk, z = p.getZ(i) * sk, y = p.getY(i) * sk; if (Math.abs(x - X) < W2 && dalam(z) && y > y1) y1 = y; } } else y1 += y0;
      const tz = t.c ? Z : Z - Math.min(1, dp / 2), pp = t.g || t.m ? M.kePersen(X, Z) : t.b, s = { nama: t.n, jp: t.j, px: t.p?.[0] ?? pp[0], py: t.p?.[1] ?? pp[1], tx: X, tz, y0, y1, w: t.w, ...(t.pose ? { pose: t.pose } : {}), ...(t.alas != null ? { alas: t.alas } : {}) }, D0 = Math.max((y1 - y0) / .95, t.w / .85, 3) + 1; let baik = [-99];
      const calon = []; if (t.k) for (const k of Array.isArray(t.k[0]) ? t.k : [t.k]) { const [x, z] = M.dariPersen(k[0], k[1], 0); calon.push([x, z, 0]); } else for (const a of t.a || [0, 12, -12, 25, -25, 38, -38, 52, -52, 66, -66]) for (const f of [.8, 1, 1.25, 1.6, 2.1, 2.8]) { const d = Math.max(5.2, D0 * f); calon.push([X + Math.sin(a * Math.PI / 180) * d, tz + Math.cos(a * Math.PI / 180) * d, a]); }
      for (const [x, z, a] of calon) {
        { const [u, v] = M.kePersen(x, z); if (u < -1 || u > 101 || v > 102 || v < 2) continue; } const b = lihat({ ...s, x, z }, F.GAYA[0]), jrT = Math.hypot(X - x, tz - z) - dp / 2 - 1.5; let n = 0, tiang = 0, atas = 0, puncak = 0, ganggu = 0, dekat = 0;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4; if (!px[k + 3]) continue; const vx = px[k], vy = px[k + 1], vz = px[k + 2], jr = Math.hypot(vx - b.kam[0], vz - b.kam[2]), orang = i / w > .52 && j / h < .6; if (jr < b.jarak + 1 && vy > b.kam[1] - 1.9) orang ? ganggu++ : dekat++; if (orang) continue; if (jr < jrT && vy > b.kam[1] + .6 && Math.abs(vx - X) > W2 * 1.1 + 0 || jr < jrT - 2 && vy > b.kam[1] + .6) tiang++; if (Math.abs(vx - X) <= W2 + .3 && dalam(vz) && vy > y0 + .25 && vy <= y1 + .3) { n++; if (vy > (y0 + y1) / 2) atas++; if (vy > y1 - (y1 - y0) * .22) puncak++; } }
        const tot = w * h, lk = T.lantai(x, z), basah = ([x, z]) => { if (t.alas != null) return false; const a = T.P.tinggi(x, z), l = T.lantai(x, z); return a < -.25 && l < .35; }, lo = T.lantai(...b.orang);
        /* foto badan utuh dari tempat yang sama: orangnya di tanah kering dan tidak ada yang menghalangi */
        const bj = lihat({ ...s, x, z }, F.GAYA[1]); let halang = 0; for (let j = 0; j < h * .62; j++) for (let i = 2; i < w * .46; i++) { const k = (j * w + i) * 4; if (px[k + 3] && Math.hypot(px[k] - bj.kam[0], px[k + 2] - bj.kam[2]) < bj.jarak + .5 && px[k + 1] > bj.dasar + .35) halang++; }
        const skor = (basah(b.orang) ? -1.6 : 0) + (basah(bj.orang) ? -1.2 : 0) - halang / tot * 9 - tiang / tot * 5 + Math.min(.3, n / tot) / .3 + Math.min(.15, atas / tot) / .15 - (puncak ? 0 : .7) - (b.muat ? 0 : .8) - ganggu / tot * 14 - dekat / tot * 5 - Math.abs(a) * .004 - (Math.abs(lk - lo) > .9 ? .5 : 0);
        if (skor > baik[0]) baik = [skor, x, z, n / tot, basah(bj.orang)];
      }
      const bl = (v) => Math.round(v * 100) / 100; out.push({ ...Object.fromEntries(Object.entries(s).map(([k, v]) => [k, typeof v === "number" ? bl(v) : v])), x: bl(baik[1]), z: bl(baik[2]), ...(baik[4] || t.sempit ? { air: 1 } : {}), skor: bl(baik[0]), isi: bl(baik[3]) });
    }
    if (!contoh) return { out };
    tutup.forEach(c => { c.visible = true; }); T.O.grup.visible = true; return { out, foto: potret(out) };
  }, [B, id, DAFTAR[id], LIHAT ? ada[id] || [] : null, (process.env.GAYA || "0").split(",").map(Number), !!process.env.MALAM, !!process.env.CONTOH]).catch(e => { console.log("GAGAL", id, e.message.slice(0, 300)); return null; });
  await pg.close(); if (!hasil) return;
  const G = LIHAT || process.env.CONTOH; if (G) { hasil.foto.forEach(([n, i, d], k) => fs.writeFileSync(`${G}/${id}-${String(k).padStart(2, 0)}-${i}-${n.replace(/\W+/g, "_")}.jpg`, Buffer.from(d, "base64"))); } if (LIHAT) return;
  for (const h of hasil.out) console.log(id, h.nama, "skor", h.skor, "isi", h.isi); ada[id] = hasil.out.map(({ skor, isi, ...s }) => s);
};
const antre = [...pilih]; await Promise.all([0, 1, 2].map(async () => { while (antre.length) await kerja(antre.shift()); })); await br.close();
if (!LIHAT) fs.writeFileSync(F, `/* DUNIA · SUDUT — posisi kamera foto & selfie tiap tempat ikonik. Dibuat tools/foto-sudut.mjs dari tools/foto-tempat.mjs, jangan disunting tangan.
 * px, py = letaknya di peta (persen); x, z = kamera; tx, tz, y0, y1, w = sasaran (satuan dunia 3D) */
export const SUDUT = {
${Object.keys(DAFTAR).filter(k => ada[k]).map(k => `  ${JSON.stringify(k)}: [\n${ada[k].map(s => "    " + JSON.stringify(s)).join(",\n")}]`).join(",\n")}
};
`);
