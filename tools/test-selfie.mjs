// Selfie Dunia: tombol di semua tempat (latar khusus di tempat terkenal), foto 1080x1350 jadi di tiap spot, bagikan & simpan jalan.
// Jalankan: python3 -m http.server 8765 & node tools/test-selfie.mjs   (CONTOH=folder → foto contoh disimpan di situ)
import { createRequire } from "module"; import fs from "fs"; import assert from "assert";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/";
const br = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), galat = [];
pg.on("pageerror", e => galat.push(e.message));
await pg.goto(B + "bio.html");
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8");
const spot = await pg.evaluate(async ([B, css]) => {
  localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {}; window.toast = () => {};
  const kode = await (await fetch(B + "js/dunia.js")).text();
  const m = await import(B + "js/dunia.js"), F = await import(B + "js/" + kode.match(/dunia-selfie\.js\?v=\w+/)[0]);
  document.body.innerHTML = await m.renderDunia(); DN.mulai(); DN.tutupAwal();
  const C = await import(B + "js/character.js?v=20261208a"), d = document.createElement("div");   // baju apa pun: lengannya bisa dilepas untuk berpose
  for (const body of ["male", "female"]) for (const k of Object.keys(C.CATALOG.pakaian)) { d.innerHTML = C.renderCharacter({ pakaian: k }, "light", { body, selfie: true, wide: true }); if (!d.querySelector('[data-slot="item_tangan"]')) return ["TIDAK ADA lengan " + body + " " + k]; }
  return [...Object.keys(F.SPOT), "kerajaan", "kamar"].map(id => (m.SCENES[id] ? id : "TIDAK ADA " + id));   // kerajaan & kamar: latar potongan gambar peta
}, [B, css]);
assert(spot.length >= 4 && !spot.some(x => x.startsWith("TIDAK")), spot.join());
for (const [i, id] of spot.entries()) {
  await pg.evaluate(id => DN.pergi(id), id);
  await pg.waitForSelector(".dn-muat", { state: "detached", timeout: 30000 });
  await pg.click(".dn-selfie");
  await pg.waitForFunction(() => document.querySelector(".dn-foto:not(.proses) img")?.naturalWidth === 1080, null, { timeout: 40000 });
  assert.equal(await pg.evaluate(() => document.querySelector(".dn-foto img").naturalHeight), 1350);
  if (process.env.CONTOH) {
    const d = await pg.evaluate(() => { const g = document.querySelector(".dn-foto img"), c = document.createElement("canvas"); c.width = g.naturalWidth; c.height = g.naturalHeight; c.getContext("2d").drawImage(g, 0, 0); return c.toDataURL("image/jpeg", .92).split(",")[1]; });
    fs.writeFileSync(`${process.env.CONTOH}/${id}.jpg`, Buffer.from(d, "base64"));
    if (!i) await pg.screenshot({ path: `${process.env.CONTOH}/layar.png` });
  }
  console.log("ok - foto", id);
  if (!i) {
    const [unduh] = await Promise.all([pg.waitForEvent("download"), pg.click("text=Simpan")]); assert.equal(unduh.suggestedFilename(), "shirose-tokyotower.jpg");
    await pg.evaluate(() => { window.__bagi = null; navigator.canShare = () => true; navigator.share = async d => { window.__bagi = d.files[0].size + " " + d.text; }; });
    await pg.click("text=Bagikan ke IG"); assert(/^\d{4,} Selfie di Tokyo Tower/.test(await pg.evaluate(() => window.__bagi)));
    const lama = await pg.evaluate(() => document.querySelector(".dn-foto img").src); await pg.click("text=Ganti gaya");
    await pg.waitForFunction(u => (document.querySelector(".dn-foto:not(.proses) img")?.src || u) !== u, lama, { timeout: 40000 }); console.log("ok - simpan, bagikan, ganti gaya");
  }
  await pg.click(".dn-foto >> text=Tutup");
}
assert.deepEqual(galat, []); await br.close(); console.log("✅ selfie ok:", spot.length, "spot");
