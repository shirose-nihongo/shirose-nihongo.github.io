// Tes layar: di HP dan laptop, tiap tempat menutup layar penuh (tanpa pita kosong) dan gambarnya cukup rapat (tidak pecah).
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-dunia-layar.mjs [folder-screenshot]
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = process.env.B || "http://localhost:8765/", foto = process.argv[2];
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const links = fs.readdirSync("css").filter(f => f.endsWith(".css")), br = await chromium.launch();
const ok = (c, msg) => { if (!c) { console.error("GAGAL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };
const LAYAR = { hp: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, "hp-miring": { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, "layar-lebar": { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 } };
await Promise.all(Object.entries(LAYAR).filter(([n]) => !process.env.LAYAR || process.env.LAYAR.split(",").includes(n)).map(async ([nama, atur]) => {
  const pg = await br.newPage(atur);
  await pg.goto(B + "bio.html");
  await pg.evaluate(async ([css, links, B]) => {
    const s = document.createElement("style"); s.textContent = css; document.head.append(s);
    links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
    localStorage.setItem("shirose-dunia-grafik", "sedang"); window.route = () => {}; window.__m = await import(B + "js/dunia.js"); document.body.innerHTML = await window.__m.renderDunia(); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); DN.tutupAwal();
  }, [css, links, B]);
  await pg.waitForFunction(() => document.querySelector(".dn-judul-off"), null, { timeout: 40000 });
  await pg.waitForTimeout(900);   // judul selesai menghilang: ruang peta melebar
  const bolong = [], pecah = [];
  for (const id of await pg.evaluate(() => Object.keys(window.__m.SCENES).filter((id, i, a) => !/^(pulau|kelas)-/.test(id) || a.findIndex(z => z.slice(0, 5) === id.slice(0, 5)) === i))) {   // pulau dan kelas cukup satu wakil
    await pg.evaluate(id => { DN.pergi(id); document.getElementById("dn-root").classList.add("dn-judul-off"); }, id); await pg.waitForTimeout(300);
    const h = await pg.evaluate(async () => {
      const st = document.getElementById("dn-stage"), a = st.getBoundingClientRect(), im = new Image(); im.src = getComputedStyle(st).backgroundImage.slice(5, -2); await im.decode().catch(() => {});
      return { tutup: a.left <= 1 && a.top <= 1 && a.right >= innerWidth - 1 && a.bottom >= innerHeight - 1, r: [a.left, a.top, a.right, a.bottom].map(Math.round), rapat: im.naturalWidth / (st.offsetWidth * devicePixelRatio) };
    });
    if (!h.tutup) bolong.push(id + " " + h.r);
    if (/^sendagi/.test(await pg.evaluate(id => window.__m.SCENES[id].bg, id)) && h.rapat < (nama === "hp" ? .6 : 1)) pecah.push(`${id} ${h.rapat.toFixed(2)}`);
    if (foto && ["kerajaan", "sudou", "sekolah", "kamar"].includes(id)) { await pg.waitForTimeout(4000); await pg.screenshot({ path: `${foto}/layar-${nama}-${id}.png` }); }
  }
  ok(!bolong.length, `${nama}: semua tempat menutup layar penuh ${bolong.join("; ")}`);
  ok(!pecah.length, `${nama}: gambar cukup rapat ${pecah.join("; ")}`);
}));
await br.close();
