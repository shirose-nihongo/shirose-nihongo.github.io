// Tes benda yang bisa diketuk (js/dunia-kata.js): datanya lengkap, tiap benda terpilih saat diketuk, kamera mendekat, dan kartunya tidak menutupi benda.
// LAYAR=hp,laptop dan TEMPAT=desa,kafe membatasi yang diuji (untuk membagi ke beberapa proses).
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-dunia-kata.mjs [folder-screenshot]
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = process.env.B || "http://localhost:8765/", foto = process.argv[2];
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const V = fs.readFileSync("js/dunia.js", "utf8").match(/dunia-kata\.js\?v=\w+/)[0];   // modul yang sama dengan yang dipakai peta
const links = fs.readdirSync("css").filter(f => f.endsWith(".css")), br = await chromium.launch();
const ok = (c, msg) => { if (!c) { console.error("GAGAL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };
const LAYAR = { hp: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, "hp-miring": { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 1440, height: 900 } } };
await Promise.all(Object.entries(LAYAR).filter(([n]) => !process.env.LAYAR || process.env.LAYAR.split(",").includes(n)).map(async ([nama, atur], no) => {
  const pg = await br.newPage(atur), errs = []; pg.on("console", m => /^BELUM/.test(m.text()) && console.log(m.text())); pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(B + "bio.html");
  await pg.evaluate(async ([css, links, B, V]) => {
    document.head.insertAdjacentHTML("beforeend", '<meta name="viewport" content="width=device-width,initial-scale=1">');
    const s = document.createElement("style"); s.textContent = css; document.head.append(s);
    links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
    localStorage.setItem("shirose-dunia-grafik", "sedang"); window.route = () => {}; window.speakJP = (t) => { window.__suara = t; };
    window.__m = await import(B + "js/dunia.js"); window.__k = await import(B + "js/" + V);
    window.__duniaScene = "kamar"; document.body.innerHTML = await window.__m.renderDunia(); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai();
  }, [css, links, B, V]);
  await pg.waitForFunction(() => document.querySelector(".dn-judul-off") && !document.querySelector(".dn-muat"), null, { timeout: 40000 });
  await pg.waitForTimeout(900);
  if (!no) {
    const salah = await pg.evaluate(() => {
      const out = [], { KATA, kataDi, kana } = window.__k, { SCENES } = window.__m;
      for (const [id, a] of Object.entries(KATA)) {
        if (!SCENES[id]) { console.log("BELUM ADA PETANYA: " + id + " (" + a.length + " benda menunggu)"); continue; }
        a.forEach((b, i) => {
          const n = id + "/" + b.jp;
          if (![b.jp, b.baca, b.arti, b.apa, b.contoh[0], b.contoh[2], ...(b.kata || []).flat()].every(v => typeof v === "string" && v.trim()) || b.contoh.length !== 3) out.push(n + ": data kurang");
          if (!b.contoh[1] && /[\u4e00-\u9fff\[\]]/.test(kana(b.contoh[0]))) out.push(n + ": contoh tanpa romaji harus berfurigana");
          if ((b.kata || []).some(([k]) => /[\u4e00-\u9fff\[\]]/.test(kana(k)))) out.push(n + ": kata terkait tanpa furigana");
          if (/[^a-zāīūēō' -]/i.test(b.baca)) out.push(n + ": romaji " + b.baca);
          if (/[\u4e00-\u9fff\[\]]/.test(kana(b.jp))) out.push(n + ": kanji tanpa furigana");
          if (b.k.some(([l, t, w, h]) => l < 0 || t < 0 || w <= 0 || h <= 0 || l + w > 100 || t + h > 100)) out.push(n + ": kotak di luar gambar");
          if (b.ke && !SCENES[id].titik.some(t => t.label === b.ke)) out.push(n + ": titik tidak ada: " + b.ke);
          let kena = !!b.ke;   // punya papan nama, atau ada bagian yang tidak tertutup benda lain
          for (const [l, t, w, h] of b.k) for (let p = 1; p < 20; p++) for (let q = 1; q < 20; q++) kena ||= kataDi(id, l + w * p / 20, t + h * q / 20)?.[0] === i;
          if (!kena) out.push(n + ": tidak bisa diketuk");
        });
      }
      return out;
    });
    ok(!salah.length, "data semua benda lengkap dan bisa diketuk " + salah.join("; "));
  }
  // tiap benda di tiap layar: terlihat utuh dan tidak tertutup kartunya
  for (const id of ["kerajaan", "miyako", "desa", "konbini", "klinik", "kafe", "sekolah", "halaman", "aula", "pelabuhan", "pulau-kaigo", "arena", "baju", "kelas-n5", "ueno", "sudou", "haneda", "tokyotower", "shibuya", "shinjuku", "kamar"].filter(id => !process.env.TEMPAT || id === "kamar" || process.env.TEMPAT.split(",").includes(id))) {   // kamar terakhir: tes ketuk di bawah memakai kamar
    if (!await pg.evaluate(id => !!window.__m.SCENES[id], id)) continue;
    await pg.evaluate(id => DN.pergi(id), id); await pg.waitForFunction(() => document.querySelector(".dn-muat.selesai") || !document.querySelector(".dn-muat"), null, { timeout: 30000 }); await pg.waitForTimeout(900);
    if (foto && id !== "kamar") { await pg.screenshot({ path: `${foto}/peta-${nama}-${id}.png` }); await pg.evaluate(() => DN.kata(1)); await pg.waitForTimeout(700); await pg.screenshot({ path: `${foto}/zoom-${nama}-${id}.png` }); await pg.evaluate(() => DN.tutupDlg()); }
  const buruk = await pg.evaluate(async (id) => {
    const out = [], a = window.__k.KATA[id]; document.head.insertAdjacentHTML("beforeend", "<style id=cepat>*{transition:none!important;animation:none!important}</style>");
    for (let i = 0; i < a.length; i++) {
      DN.kata(i); await new Promise(requestAnimationFrame);
      const s = document.querySelector(".dn-sorot").getBoundingClientRect(), k = document.getElementById("dn-dlg"), c = k.getBoundingClientRect();
      if (s.left < -1 || s.top < -1 || s.right > innerWidth + 1 || s.bottom > innerHeight + 1) out.push(a[i].jp + ": keluar layar");
      if (s.right > c.left && s.left < c.right && s.bottom > c.top && s.top < c.bottom) out.push(a[i].jp + ": tertutup kartu");
      if (c.top < 0 || c.bottom > innerHeight || k.scrollWidth > k.clientWidth + 1) out.push(a[i].jp + ": kartu tidak muat");
    }
    DN.tutupDlg(); document.getElementById("cepat").remove(); return out;
  }, id);
  ok(!buruk.length, `${nama} ${id}: semua benda terlihat di samping kartunya ${buruk.join("; ")}`);
  }
  await pg.waitForTimeout(700);
  if (foto) await pg.screenshot({ path: `${foto}/kata-${nama}.png` });
  // ketuk sungguhan: benda, suara, benda berikutnya, tutup, papan nama, jalan
  const judul = () => pg.evaluate(() => document.querySelector(".dn-kt h3")?.textContent || "");
  const [jp, x, y] = await pg.evaluate(() => {   // benda pertama yang sedang terlihat di layar dan tidak tertutup panel
    const r = document.getElementById("dn-stage").getBoundingClientRect();
    for (const n of ["みかん", "ヨガマット", "靴箱[くつばこ]"]) {
      const b = window.__k.KATA.kamar.find(b => b.jp === n).k[0], x = r.left + (b[0] + b[2] * .5) * r.width / 100, y = r.top + (b[1] + b[3] * .5) * r.height / 100;
      if (document.elementFromPoint(x, y)?.id === "dn-stage") return [n, x, y];
    }
    return ["", 0, 0];
  });
  await pg.mouse.click(x, y); await pg.waitForTimeout(300);
  ok(!await judul(), `${nama}: ketuk ${jp} dari jauh = jalan, kartu tidak terbuka`);
  await pg.waitForFunction(() => document.getElementById("dn-tuju").hidden, null, { timeout: 20000 }); await pg.waitForTimeout(200);
  const lagi = await pg.evaluate((jp) => { const r = document.getElementById("dn-stage").getBoundingClientRect(), b = window.__k.KATA.kamar.find(b => b.jp === jp).k[0]; return [r.left + (b[0] + b[2] / 2) * r.width / 100, r.top + (b[1] + b[3] / 2) * r.height / 100]; }, jp);
  const awal = await pg.evaluate(() => document.getElementById("dn-stage").style.transform);
  await pg.evaluate(([x, y]) => document.getElementById("dn-stage").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y })), lagi); await pg.waitForTimeout(800);
  ok(jp && await judul() && await pg.evaluate(() => +document.getElementById("dn-stage").style.transform.match(/scale\(([\d.]+)/)?.[1] > 1), `${nama}: ketuk ${jp} = kamera mendekat, kartu ${await judul()}`);
  if (foto) await pg.screenshot({ path: `${foto}/kata-${nama}-zoom.png` });
  await pg.click(".dn-kt-k .dn-kt-s"); ok(await pg.evaluate(() => /^[\u3040-\u30ff]+$/.test(window.__suara)), `${nama}: suara dibaca dari kana`);
  const dulu = await judul(); await pg.click(".dn-kt-n button:last-child"); ok(await judul() !== dulu, `${nama}: tombol benda berikutnya`);
  const sebelum = await judul(), kb = await pg.locator("#dn-dlg").boundingBox();
  await pg.mouse.move(kb.x + kb.width * .7, kb.y + 60); await pg.mouse.down(); await pg.mouse.move(kb.x + kb.width * .2, kb.y + 64, { steps: 4 }); await pg.mouse.up();
  ok(await judul() && await judul() !== sebelum, `${nama}: kartu digeser = benda berikutnya`);
  await pg.keyboard.press("ArrowLeft"); ok(await judul() === sebelum, `${nama}: panah kiri = benda sebelumnya`);
  await pg.click(".dn-kt-x"); await pg.waitForFunction((a) => document.getElementById("dn-stage").style.transform === a && !document.querySelector(".dn-fokus-gerak"), awal, { timeout: 5000 }).catch(() => {});
  ok(await pg.evaluate((a) => document.getElementById("dn-stage").style.transform === a && !document.querySelector(".dn-fokus,.dn-fokus-gerak,.dn-sorot,#dn-dlg"), awal), `${nama}: ditutup = kamera kembali`);
  await pg.evaluate(() => DN.ketuk(window.__k.KATA.kamar.findIndex(b => b.jp.startsWith("時計")))); ok(/^時計/.test(await judul()), `${nama}: benda yang tidak bisa didatangi terbuka dari jauh`);
  await pg.click(".dn-kt-x"); await pg.click(".dn-belajar"); ok(await judul(), `${nama}: tombol 📖 langsung membuka kartu`);
  await pg.evaluate(() => DN.kata(window.__k.KATA.kamar.findIndex(b => b.ke === "Buku jadwal")));
  ok(/^予定帳/.test(await judul()), `${nama}: papan nama membuka kartu`);
  await pg.click(".dn-kt-j"); await pg.waitForFunction(() => /Buku jadwal/.test(document.getElementById("dn-act").textContent), null, { timeout: 20000 }).catch(() => {});
  ok(await pg.evaluate(() => /Buku jadwal/.test(document.getElementById("dn-act").textContent) && !document.getElementById("dn-dlg")), `${nama}: jalan ke bendanya`);
  await pg.evaluate(() => DN.kata(0)); await pg.keyboard.down("ArrowDown"); await pg.waitForTimeout(400); await pg.keyboard.up("ArrowDown");
  ok(!await judul(), `${nama}: mulai berjalan = kartu tertutup`);
  ok(!errs.length, `${nama}: tanpa error halaman ${errs.join("|")}`);
}));
await br.close();
