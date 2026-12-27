// node tools/test-bjt.mjs — cek data modul BJT dan coba halamannya di Chromium
import assert from "node:assert";
import { readFileSync, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { extname } from "node:path";

const root = new URL("..", import.meta.url);
const baca = f => readFileSync(new URL(f, root), "utf8");
const { VOCAB, SOAL, PAKET } = new Function(baca("bjt/data.js") + baca("bjt/paket.js") + ";return {VOCAB,SOAL,PAKET}")();
const words = Object.values(VOCAB).flat().map(v => v[0]);
assert.equal(new Set(words).size, words.length, "kosakata dobel");
for (const list of [SOAL, ...Object.values(PAKET)].flatMap(Object.values)) {
  assert.equal(list.length, 10);
  for (const s of list) assert.equal(new Set(s.o).size, 4, "opsi tidak unik: " + s.q);
}

const TIPE = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css" };
const server = createServer((req, res) => {
  const p = fileURLToPath(new URL("." + decodeURIComponent(new URL(req.url, "http://x").pathname), root));
  const f = existsSync(p) && statSync(p).isDirectory() ? p + "/index.html" : p;
  if (!existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TIPE[extname(f)] || "application/octet-stream" }).end(readFileSync(f));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
const errors = [];
page.on("pageerror", e => errors.push(e.message));
page.on("dialog", d => d.accept());
const lebar = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "halaman melebar di HP");

await page.goto(base + "/bjt/");
await page.waitForSelector("#isi option", { state: "attached" });
const materi = await page.locator("#isi option").allTextContents();
assert.ok(materi.includes("Semua bunpou (22)"), "bunpou tidak lengkap: " + materi[2]);
await lebar();

await page.click("[data-t=silabus]");
assert.equal(await page.locator("#hari .box").count(), 12);
await page.locator("#hari input").first().check();
assert.match(await page.textContent("#progres"), /1\/12/);
await lebar();

await page.click("[data-t=ujian]");
await page.click("#daftarPaket button >> nth=1");
assert.equal(await page.locator("#nomor button").count(), 30);
await page.locator("#lembar .opt").first().click();
await page.click("#kumpul");
assert.match(await page.textContent("#nilai"), /Nilai: \d+\/30/);
await page.click("#nomor button >> nth=29");
assert.equal(await page.locator("#lembar .opt.ok").count(), 1);
await lebar();

await page.click("[data-t=choukai]");
await page.click("#jawab .row >> nth=0 >> button >> nth=2");
await page.fill("#kunci", "31");
assert.match(await page.textContent("#hasilDengar"), /Benar 1\/2/);
assert.equal(await page.locator("#pl option").count(), 9);
await page.setInputFiles("#file", { name: "01.mp3", mimeType: "audio/mpeg", buffer: Buffer.from("x") });
assert.equal(await page.locator("#track option").count(), 1);
assert.deepEqual(errors, []);

// serah terima ke mesin hafalan situs utama (tanpa login)
await page.click("[data-t=kartu]");
await page.click("#mulai");
await page.waitForSelector("#flash-card", { timeout: 30000 });
assert.match(await page.textContent("#flash-card .no-pill"), /BJT · KOTOBA/);
await page.click("#flash-card");
await page.click(".flash-btn.ingat");
await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem("shirose-srs-ssw-bjt") || "{}")).length === 1);
if (process.env.FOTO) await page.screenshot({ path: process.env.FOTO });

await browser.close();
server.close();
console.log(`OK: ${words.length} kosakata, ${[SOAL, ...Object.values(PAKET)].flatMap(Object.values).flat().length} soal`);
