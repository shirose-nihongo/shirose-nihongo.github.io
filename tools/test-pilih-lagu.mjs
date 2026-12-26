// Tes menu pilih lagu di browser (HP & laptop). Jalankan: python3 -m http.server 8765 & node tools/test-pilih-lagu.mjs
import { createRequire } from "module";
import assert from "assert";
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
for (const [hp, width] of [[true, 390], [false, 1280]]) {
  const p = await (await b.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" })).newPage(), req = [];
  p.on("request", r => { const m = r.url().match(/musik\/([a-z0-9_]+)\.mp3/); if (m) req.push(m[1]); });
  const siap = () => p.waitForFunction(() => window.Musik && document.getElementById("musik-menu"), null, { timeout: 15000 });
  const buka = async () => { if (hp) { await p.click("#mset-btn"); await p.click('[data-t="__musik"]'); } else await p.click("#musik-btn"); };
  const minta = async (aksi, cek) => { const n = req.length; await aksi(); for (let i = 0; i < 50 && req.length === n; i++) await p.waitForTimeout(100); assert(req.length > n, "tidak ada lagu diminta"); assert(cek.includes(req.at(-1)), req.at(-1)); };
  const klik = (t) => () => p.click("#musik-menu >> text=" + t);
  await p.goto("http://localhost:8765/index.html#kana", { waitUntil: "domcontentloaded" }); await siap(); await buka();
  await minta(klik("Kereta ke Kota Kecil"), ["jelajah"]);
  await klik("Matikan")(); assert.equal(await p.evaluate(() => Musik.aktif()), false);
  await minta(klik("Malam yang Tenang"), ["belajar2"]);
  await minta(() => p.evaluate(() => Musik.tema("toko")), ["shop2"]);
  await minta(() => p.evaluate(() => Musik.tema("belajar")), ["belajar2"]);
  await p.reload({ waitUntil: "domcontentloaded" }); await siap(); await minta(buka, ["belajar2"]);
  await minta(klik("Bergantian"), ["belajar1", "belajar2", "belajar3"]);
}
await b.close(); console.log("✅ pilih lagu ok");
