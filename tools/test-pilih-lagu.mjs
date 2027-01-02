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
// Dunia: lagu selalu otomatis menurut tempat (juga untuk pemain yang dulu menyimpan gaya sendiri), tanpa pilihan lagu di menunya
{
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" })).newPage(), req = [];
  p.on("request", r => { const m = r.url().match(/musik\/([a-z0-9_]+)\.mp3/); if (m) req.push(m[1]); });
  await p.goto("http://localhost:8765/bio.html");
  await p.evaluate(async () => {
    localStorage.setItem("shirose-musik", JSON.stringify({ aktif: true, vol: .5, gaya: "koto", lagu: "belajar2", v: 2 })); window.route = () => {}; location.hash = "dunia";
    const m = await import("/js/dunia.js"); document.body.innerHTML = await m.renderDunia(); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); DN.tutupAwal();
  });
  await p.mouse.click(200, 400);
  for (const [id, lagu] of [["akihabara", ["akihabara"]], ["asakusa", ["asakusa", "asakusa_malam"]], ["shibuya", ["shibuya"]], ["haneda", ["haneda", "kota_malam"]], ["konbini", ["konbini"]], ["kerajaan", ["sendagi_siang", "sendagi_malam"]]]) {
    const n = req.length; await p.evaluate(id => DN.pergi(id), id);
    for (let i = 0; i < 100 && req.length === n; i++) await p.waitForTimeout(100);
    assert(req.length > n && lagu.includes(req.at(-1)), `${id}: ${req.slice(n)}`);
  }
  await p.evaluate(() => { document.getElementById("dn-set") || DN.menu(); });
  const isi = await p.evaluate(() => [...document.querySelectorAll("#dn-set .dn-mus")].at(-1).innerText);
  assert(/Musik/.test(isi) && /otomatis mengikuti tempat/.test(isi) && !/Koto|Seruling|Zen|Festival|Hujan/.test(isi), isi);
  assert.equal(await p.evaluate(() => [...document.querySelectorAll("#dn-set .dn-mus")].at(-1).querySelectorAll("button").length), 1);
}
await b.close(); console.log("✅ pilih lagu ok");
