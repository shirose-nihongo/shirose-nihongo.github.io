// node tools/test-bjt.mjs — cek data modul BJT dan coba halamannya di Chromium
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const root = new URL("..", import.meta.url);
const { VOCAB, SOAL } = new Function(readFileSync(new URL("bjt/data.js", root), "utf8") + ";return {VOCAB,SOAL}")();

const words = Object.values(VOCAB).flat().map(v => v[0]);
assert.equal(new Set(words).size, words.length, "kosakata dobel");
for (const list of Object.values(SOAL)) {
  assert.equal(list.length, 10);
  for (const s of list) assert.equal(new Set(s.o).size, 4, "opsi tidak unik: " + s.q);
}

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
const errors = [];
page.on("pageerror", e => errors.push(e.message));
await page.goto(new URL("bjt/index.html", root).href);
await page.click("[data-t=kartu]");
await page.click("#card");
assert.equal(await page.locator("#card small").count(), 2);
await page.click("#hafal");
assert.match(await page.textContent("#info"), /hafal 1/);
await page.click("[data-t=dokkai]");
await page.locator(".opt").first().click();
assert.match(await page.textContent("#skor"), /dari 1 dijawab/);
await page.click("[data-t=choukai]");
assert.equal(await page.locator("#pl option").count(), 9);
assert.match(await page.getAttribute("#yt", "src"), /videoseries\?list=PL/);
await page.setInputFiles("#file", { name: "01.mp3", mimeType: "audio/mpeg", buffer: Buffer.from("x") });
assert.equal(await page.locator("#track option").count(), 1);
assert.equal(await page.locator("#daftar tr").count(), 11);
assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "halaman melebar di HP");
assert.deepEqual(errors, []);
await browser.close();
console.log(`OK: ${words.length} kosakata, ${Object.values(SOAL).flat().length} soal`);
