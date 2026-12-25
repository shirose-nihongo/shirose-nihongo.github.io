// Tes peta Kyoto: semua titik tersambung dari tempat muncul, tiap pintu bisa ditekan, dan karakter menoleh 8 arah.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-dunia-kyoto.mjs [folder-screenshot]
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = process.env.B || "http://localhost:8765/", foto = process.argv[2];
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [], hilang = []; pg.on("pageerror", e => errs.push(e.message));
pg.on("response", r => { if (r.status() === 404 && /dunia\/(kyoto|sendagi)|\/js\//.test(r.url())) hilang.push(r.url()); });
const ok = (c, msg) => { if (!c) { console.error("GAGAL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };
await pg.goto(B + "bio.html");
await pg.evaluate(async ([css, links, B]) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
  window.route = () => {};
  window.__m = await import(B + "js/dunia.js"); window.__r = await import(B + "js/dunia-rintangan.js?v=20261225c"); window.__a = await import(B + "js/arah.js?v=20261225a");
  document.body.innerHTML = await window.__m.renderDunia(); DN.mulai();
}, [css, fs.readdirSync("css").filter(f => f.endsWith(".css")), B]);
for (const id of ["kerajaan", "ueno", "sudou", "halaman", "kamar", "konbini", "klinik", "kafe", "desa", "pelabuhan", "sekolah"]) {
  const putus = await pg.evaluate((id) => {
    const { SCENES } = window.__m, { carijalan, bebas } = window.__r, sc = SCENES[id];
    const awal = [sc.spawn, ...Object.values(sc.spawnDari || {})].map(p => bebas(id, ...p)), out = [];
    for (const t of sc.titik) for (const a of awal) {   // harus sampai dalam jarak tombol aksi (R = 5,5; y dibobot 1,3)
      const e = carijalan(id, a, t).at(-1) || a, d = Math.hypot(e.x - t.x, (e.y - t.y) * 1.3);
      if (d > 4.5) out.push(`${t.label} dari ${a.x.toFixed()},${a.y.toFixed()} (sisa ${d.toFixed(1)})`);
    }
    return out;
  }, id);
  ok(!putus.length, `${id}: semua pintu terjangkau ${putus.join("; ")}`);
  if (foto) { await pg.evaluate(id => DN.pergi(id), id); await pg.waitForTimeout(5500); await pg.screenshot({ path: `${foto}/main-${id}.png` }); }
}
const musim = await pg.evaluate(() => [[0, 12], [2, 5], [3, 6], [6, 17], [9, 18], [11, 0]].map(([b, j]) => window.__m.suasana(new Date(2026, b, 10, j))).join());
ok(musim === "dingin,semi-malam,semi,panas,gugur-malam,dingin-malam", "musim & siang/malam mengikuti tanggal dan jam: " + musim);
for (const m of ["semi", "panas", "gugur", "dingin"]) for (const j of ["", "-malam"]) ok((await Promise.all(["kerajaan", "halaman", "ueno", "sudou", "sekolah"].map(n => fetch(`${B}assets/dunia/sendagi/${n}-${m}${j}.webp`, { method: "HEAD" })))).every(r => r.ok), `gambar ${m}${j} ada`);
const arah = await pg.evaluate(() => [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]].map(p => window.__a.indeksArah(...p)).join(""));
ok(arah === "01234567", "indeks 8 arah " + arah);
await pg.evaluate(() => DN.pergi("sekolah")); await pg.waitForTimeout(1500);
const lihat = () => pg.evaluate(() => { const s = document.querySelector("#dn-me svg"), t = q => { const e = s.querySelector(q); return e ? e.style.display !== "none" : null; }; return { mata: t('[data-slot="mata"]'), kepala: t('[data-arah="kepala"]'), flip: document.getElementById("dn-me").classList.contains("flip") }; });
// tahan tombol sampai arahnya benar (paling lama 8 detik, untuk mesin yang sedang sibuk)
const tahan = async (tombol, benar) => { await pg.keyboard.down(tombol); let v; for (let i = 0; i < 40 && !benar(v = await lihat()); i++) await pg.waitForTimeout(200); await pg.keyboard.up(tombol); return benar(v); };
ok(await tahan("ArrowUp", v => v.mata === false && v.kepala === true), "jalan ke atas: terlihat punggung");
ok(await tahan("ArrowDown", v => v.mata === true && v.kepala === false), "jalan ke bawah: terlihat muka");
ok(await tahan("ArrowLeft", v => v.flip && v.mata), "jalan ke kiri: menyamping ke kiri");
ok(!errs.length, "tanpa error halaman " + errs.join("|")); ok(!hilang.length, "tanpa berkas hilang " + hilang.join(" "));
await br.close();
