// Tes: layar "Mau ke mana hari ini?" menutupi layar, memakai kartu .jlpt-card seperti daftar level, dan tiap pilihan membuka rutenya.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-pilih-tujuan.mjs
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = "http://localhost:8765/";
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1000, height: 800 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto(B + "bio.html");
await pg.evaluate(async ([B, css]) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  window.__rt = []; window.route = (r) => window.__rt.push(r);
  sessionStorage.clear();
  document.body.innerHTML = "<p style='height:1500px'>isi halaman panjang</p>";
  (await import(B + "js/pilih-tujuan.js")).tampilkanPilihan();
}, [B, css]);
const ok = (c, m) => { if (!c) { console.error("GAGAL:", m); process.exitCode = 1; } else console.log("ok:", m); };
const r = await pg.locator("#tj-ov").boundingBox();
ok(r && r.y === 0 && r.width === 1000 && r.height === 800, "layar menutupi seluruh viewport");
ok(await pg.locator("#tj-ov .jlpt-card").count() === 4, "4 kartu bergaya daftar level");
ok(await pg.waitForFunction(() => { const g = [...document.querySelectorAll("#tj-ov img.tj-gb")]; return g.length === 4 && g.every(i => i.complete && i.naturalWidth); }, null, { timeout: 15000 }).then(() => true, () => false), "tiap kartu punya cuplikan");
await pg.screenshot({ path: "/tmp/pilih-tujuan.png" });
for (const [i, rute] of [[0, "home"], [1, "lainnya"], [2, "dunia"], [3, "game"]]) {
  await pg.evaluate(async (B) => { document.getElementById("tj-ov")?.remove(); window.__rt = []; (await import(B + "js/pilih-tujuan.js")).tampilkanPilihan(true); }, B);
  await pg.locator("#tj-ov .jlpt-card").nth(i).click();
  ok((await pg.evaluate(() => window.__rt))[0] === rute, "kartu " + (i + 1) + " -> " + rute);
  ok(await pg.locator("#tj-ov").count() === 0, "layar tertutup setelah memilih");
}
ok(errs.length === 0, "tanpa error halaman " + errs.join("|"));
await br.close();
