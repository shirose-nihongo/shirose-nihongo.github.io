// Semua tangga dan tanjakan (js/main-tangga.js) benar-benar bisa dinaiki dan dituruni: tinggi karakter naik anak demi anak, tidak menembus tangga dan pagarnya,
// jalur ketuk dan mode atas juga sampai ke atas; jembatan lengkung diinjak, bukan ditembus. Server: python3 -m http.server 8765. node tools/test-dunia-tangga.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2], css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8");
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; }, br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), pg = await br.newPage({ viewport: { width: 390, height: 780 } });
const galat = []; pg.on("pageerror", e => galat.push(e.message)); pg.on("console", m => m.type() === "error" && galat.push(m.text() + " " + (m.location().url || "")));
await pg.goto(B + "bio.html"); await pg.evaluate(() => { Date.prototype.getHours = () => 12; });
const TG = await pg.evaluate(async ([B, css]) => {
  localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); localStorage.setItem("shirose-dunia-grafik", "hemat"); localStorage.setItem("shirose-dunia-mode3d", "1"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {}; window.speakJP = () => {};
  const m = await import(B + "js/dunia.js"), src = await (await fetch(B + "js/dunia.js")).text(), jl = await (await fetch(B + "js/main-jalan.js")).text(), v = (s, f) => import(B + "js/" + s.match(new RegExp(f + "\\.js\\?v=\\w+"))[0]);
  document.body.innerHTML = await m.renderDunia(); window.__duniaScene = "rumah"; localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); DN.tutupAwal();
  const T = await v(jl, "main-tangga"); window.__t = { T, R: await v(src, "dunia-rintangan"), M: await v(jl, "main-mesin") };
  return Object.entries(T.TANGGA).flatMap(([peta, l]) => l.map((t, i) => ({ peta, i, ...t })));
}, [B, css]);
const buka = async (id) => { await pg.evaluate((id) => DN.pergi(id), id); await pg.waitForSelector(".dn-muat"); await pg.waitForSelector(".dn-muat", { state: "detached", timeout: 60000 }); await pg.waitForTimeout(400); await pg.evaluate(() => { DN.tutupDlg(); document.querySelectorAll(".dn-tawar").forEach(e => e.remove()); }); };
const potret = async (n) => { if (!G) return; await pg.waitForTimeout(1200); await pg.screenshot({ path: `${G}/${n}.png` }); };
let kini = "";
for (const t of TG) {
  if (kini !== t.peta) await buka(kini = t.peta);
  const n = `${t.peta} · ${t.nama}`, naik = await pg.evaluate((t) => {
    const { T, M } = window.__t, kaki = T.kakiTangga(t), atas = T.puncakTangga(t) - 3, p = (x, z) => M.kePersen(x, z);
    DN.uji3D(...p(t.x, kaki + 2.5)); DN.uji3Dlangkah(0, {}); const a = DN.uji3D(), jejak = [a.tanah];
    for (let i = 0; i < 400 && DN.uji3D().z > atas; i++) { DN.uji3Dlangkah(.02, { arah: Math.PI / 2 }); jejak.push(DN.uji3D().tanah); }
    const b = DN.uji3D(); return { a, b, jejak, dx: Math.abs(a.x - t.x), dz: Math.abs(a.z - kaki - 2.5) };
  }, t);
  ok(naik.dx < 1 && naik.dz < 1.5, `${n}: kaki tangga bisa didatangi`);
  const lonjak = naik.jejak.slice(1).map((y, i) => y - naik.jejak[i]), tingkat = new Set(naik.jejak.map(y => y.toFixed(2))).size;
  ok(naik.a.tanah < .3 && Math.abs(naik.b.tanah - t.tinggi) < .3, `${n}: naik dari ${naik.a.tanah.toFixed(2)} ke ${naik.b.tanah.toFixed(2)} (tinggi tebing ${t.tinggi})`);
  ok(Math.max(...lonjak) < t.tinggi / (t.anak || 10) + .1 && Math.min(...lonjak) > -.1 && tingkat >= (t.anak || 20), `${n}: satu anak tangga sekali langkah, ${tingkat} tingkat pijakan (lonjakan ${Math.min(...lonjak).toFixed(2)}..${Math.max(...lonjak).toFixed(2)})`);
  await potret(`${t.peta}-${t.i}-atas`);
  const badan = await pg.evaluate(() => DN.uji3D()); await pg.waitForTimeout(1500); const y = (await pg.evaluate(() => DN.uji3D())).y;
  ok(Math.abs(y - badan.tanah) < .4, `${n}: badan karakter ikut setinggi pijakan (${y.toFixed(2)})`);
  const turun = await pg.evaluate((t) => {
    const { T, M } = window.__t, kaki = T.kakiTangga(t), tengah = (t.z + kaki) / 2;
    for (let i = 0; i < 400 && DN.uji3D().z < tengah; i++) DN.uji3Dlangkah(.02, { arah: -Math.PI / 2 });
    /* di tengah tangga: ke kiri dan ke kanan tertahan pagar, tidak menembus atau jatuh */
    const samping = [Math.PI, 0].map(a => { for (let i = 0; i < 120; i++) DN.uji3Dlangkah(.02, { arah: a }); const u = DN.uji3D(); return { x: u.x, y: u.tanah }; });
    return { samping, tengah: T.tinggiTangga(t.peta, t.x, tengah) };
  }, t);
  ok(turun.samping.every(s => Math.abs(s.x - t.x) <= t.lebar / 2 + .05 && Math.abs(s.y - turun.tengah) < t.tinggi / 6), `${n}: pagar menahan di kiri dan kanan (${turun.samping.map(s => (s.x - t.x).toFixed(1) + "/" + s.y.toFixed(1)).join(", ")})`);
  await potret(`${t.peta}-${t.i}-tengah`);
  const akhir = await pg.evaluate((t) => {
    const { T, M, R } = window.__t, kaki = T.kakiTangga(t);
    for (let i = 0; i < 200 && Math.abs(DN.uji3D().x - t.x) > .4; i++) DN.uji3Dlangkah(.02, { arah: DN.uji3D().x > t.x ? Math.PI : 0 });
    for (let i = 0; i < 400 && DN.uji3D().z < kaki + 2; i++) DN.uji3Dlangkah(.02, { arah: -Math.PI / 2 });
    const y = DN.uji3D().tanah;
    /* ketuk: jalur otomatis dari kaki sampai ke atas, kedua mode; di mode atas karakter berjalan di atas gambar */
    const jalur = [true, false].map(tiga => {
      const titik = (z, h) => { const [x, y] = M.kePersen(t.x, z, tiga ? 0 : h); return { x, y }; }, dari = titik(kaki + 2.5, 0), ke = titik(T.puncakTangga(t) - 2, t.tinggi); R.pakai3D(tiga);
      const j = R.carijalan(t.peta, dari, ke) || [], u = j[j.length - 1] || dari; let p = dari, pjg = 0; for (const q of j) { pjg += Math.hypot(q.x - p.x, q.y - p.y); p = q; } R.pakai3D(true);
      return { sisa: Math.hypot(u.x - ke.x, u.y - ke.y), pjg, lurus: Math.hypot(ke.x - dari.x, ke.y - dari.y) };
    });
    return { y, jalur };
  }, t);
  ok(akhir.y < .3, `${n}: turun lagi sampai bawah (${akhir.y.toFixed(2)})`);
  akhir.jalur.forEach((j, i) => ok(j.sisa < 1.5 && j.pjg < j.lurus * 1.5 + 3, `${n}: jalur ketuk ${i ? "mode atas" : "mode 3D"} lewat tangga (sisa ${j.sisa.toFixed(1)}, panjang ${j.pjg.toFixed(0)}/${j.lurus.toFixed(0)})`));
}
/* jembatan lengkung: diseberangi lurus, pijakan naik di tengah dan tidak pernah jatuh ke air. [peta, nama, ujung selatan (x%, y%), panjang, naik] sesuai b.jembatan() di tools/dunia-kyoto */
const E = 33 * Math.PI / 180, dunia = (x, y) => { const cx = (x - 50) * 1.6, cy = (50 - y) * .9, t = -330 * Math.sin(E) / (cy * Math.cos(E) - 330 * Math.sin(E)); return [t * cx, -(-330 * Math.cos(E) + t * (cy * Math.sin(E) + 330 * Math.cos(E)))]; };
for (const [peta, nama, x, y, panjang, lengkung] of [["sudou", "Jembatan Benten", 55, 83, 37, 2.2], ["miyako", "Jembatan kota", 15, 92.5, 20.5, 2.2]]) {
  if (kini !== peta) await buka(kini = peta);
  const [X, Z] = dunia(x, y), r = await pg.evaluate(([X, Z, p]) => {
    const { M } = window.__t; DN.uji3D(...M.kePersen(X, Z + 3)); DN.uji3Dlangkah(0, {}); const jejak = [];
    for (let i = 0; i < 600 && DN.uji3D().z > Z - p - 1; i++) { DN.uji3Dlangkah(.02, { arah: Math.PI / 2 }); const u = DN.uji3D(); jejak.push([u.z, u.tanah]); }
    return jejak;
  }, [X, Z, panjang]);
  const akhir = r.at(-1)[0], puncak = Math.max(...r.map(a => a[1])), dasar = Math.min(...r.map(a => a[1]));
  ok(akhir < Z - panjang + 1.5 && puncak > lengkung * .85 && dasar > -.1, `${peta} · ${nama}: diseberangi (z ${akhir.toFixed(1)}), puncak ${puncak.toFixed(2)}, terendah ${dasar.toFixed(2)}`);
  await potret(`${peta}-jembatan`);
}
/* jembatan datar di atas jurang Ochanomizu: diseberangi dari barat ke timur tanpa turun ke dasar sungai */
for (const [peta, nama, y] of [["ochanomizu", "Hijiribashi", 58.3], ["ochanomizu", "Jembatan Ochanomizu", 92]]) {
  if (kini !== peta) await buka(kini = peta);
  const r = await pg.evaluate(([X, Z]) => {
    const { M } = window.__t; DN.uji3D(...M.kePersen(X, Z)); DN.uji3Dlangkah(0, {}); const j = [];
    for (let i = 0; i < 600 && DN.uji3D().x < 2; i++) { DN.uji3Dlangkah(.02, { arah: 0 }); j.push(DN.uji3D().tanah); }
    return { x: DN.uji3D().x, dasar: Math.min(...j) };
  }, dunia(15, y));
  ok(r.x > 0 && r.dasar > -.3, `${peta} · ${nama}: diseberangi (x ${r.x.toFixed(1)}), terendah ${r.dasar.toFixed(2)}`);
  await potret(`${peta}-${y | 0}`);
}
const g = galat.filter(e => !/miyako-kecil\.webp/.test(e));   /* gambar kecil peta kota memang belum ada di repo */
ok(!g.length, "tanpa galat konsol " + g.join("; "));
await br.close(); process.exit(gagal ? 1 : 0);
