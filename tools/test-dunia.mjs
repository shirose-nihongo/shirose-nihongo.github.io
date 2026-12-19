// Tes Dunia: jalan ke pintu (ketuk), masuk ruangan, keluar kembali, arena, tombol aksi fitur.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-dunia.mjs
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = "http://localhost:8765/";
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const links = fs.readdirSync("css").filter(f => f.endsWith(".css"));
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 900, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto(B + "bio.html");
await pg.evaluate(async ([css, links, B]) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
  window.__rt = []; window.route = (r) => window.__rt.push(r);
  const m = await import(B + "js/dunia.js"); window.__m = m;
  document.body.innerHTML = await m.renderDunia(); DN.mulai();
}, [css, links, B]);
const ok = (c, msg) => { if (!c) { console.error("GAGAL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };
const judul = () => pg.locator(".dn-bar b").innerText();
const tap = async (x, y) => { const b = await pg.locator("#dn-stage").boundingBox(); await pg.mouse.click(b.x + b.width * x / 100, b.y + b.height * y / 100); };
ok(await judul() === "Kerajaan Shirose", "mulai di kerajaan");
await pg.screenshot({ path: "/tmp/dunia-kerajaan.png" });
// semua bangunan bisa dimasuki lewat ketukan di pintu
const S = await pg.evaluate(() => window.__m.SCENES);
for (const t of S.kerajaan.titik) {
  await pg.evaluate(() => DN.pergi("kerajaan"));
  await pg.waitForTimeout(800);
  await tap(t.x, t.y);
  await pg.waitForFunction(n => document.querySelector(".dn-bar b")?.textContent === n, S[t.ke].nama, { timeout: 9000 }).catch(() => {});
  ok(await judul() === S[t.ke].nama, "masuk " + t.label);
  if (t.ke === "istana") await pg.screenshot({ path: "/tmp/dunia-istana.png" });
  // keluar lewat pintu bawah
  await pg.waitForTimeout(800);
  await tap(50, 97);
  await pg.waitForFunction(() => document.querySelector(".dn-bar b")?.textContent === "Kerajaan Shirose", null, { timeout: 9000 }).catch(() => {});
  ok(await judul() === "Kerajaan Shirose", "keluar dari " + t.label + " kembali ke kerajaan");
}
// tombol aksi fitur di dalam toko buku
await pg.evaluate(() => DN.pergi("kerajaan")); await pg.waitForTimeout(800); await tap(84, 53);
await pg.waitForFunction(() => document.querySelector(".dn-bar b")?.textContent === "Toko Buku", null, { timeout: 9000 });
await pg.waitForTimeout(800); await tap(50, 38);
await pg.waitForSelector(".dn-act button", { timeout: 9000 });
await pg.locator(".dn-act button").first().click();
ok((await pg.evaluate(() => window.__rt)).includes("cerita"), "NPC buku membuka rute cerita");
ok(errs.length === 0, "tanpa error halaman " + errs.join("|"));
await br.close();
