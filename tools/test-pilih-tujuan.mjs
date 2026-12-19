// Tes: modal "Mau ke mana hari ini?" tampil sebagai overlay penuh layar walau css/dunia.css tidak termuat, dan tiap pilihan membuka rutenya.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-pilih-tujuan.mjs
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = "http://localhost:8765/";
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 420, height: 800 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto(B + "bio.html");
await pg.evaluate(async (B) => {
  window.__rt = []; window.route = (r) => window.__rt.push(r);
  sessionStorage.clear();
  document.body.innerHTML = "<p style='height:1500px'>isi halaman panjang</p>";
  (await import(B + "js/pilih-tujuan.js")).tampilkanPilihan();
}, B);
const ok = (c, m) => { if (!c) { console.error("GAGAL:", m); process.exitCode = 1; } else console.log("ok:", m); };
const r = await pg.locator("#tj-ov").boundingBox();
ok(r && r.y === 0 && r.width === 420 && r.height === 800, "overlay menutupi layar penuh (" + JSON.stringify(r) + ")");
ok(await pg.locator(".tj-card").count() === 3, "3 pilihan");
for (let i = 0; i < 3; i++) { const c = await pg.locator(".tj-card").nth(i).boundingBox(); ok(c.width >= 380 && c.height >= 150, "kartu " + (i + 1) + " besar (" + Math.round(c.width) + "x" + Math.round(c.height) + ")"); }
await pg.screenshot({ path: "/tmp/pilih-tujuan.png" });
for (const [i, rute] of [[0, "home"], [1, "lainnya"], [2, "dunia"]]) {
  await pg.evaluate(async (B) => { document.getElementById("tj-ov")?.remove(); window.__rt = []; (await import(B + "js/pilih-tujuan.js")).tampilkanPilihan(true); }, B);
  await pg.locator(".tj-card").nth(i).click();
  ok((await pg.evaluate(() => window.__rt))[0] === rute, "pilihan " + (i + 1) + " -> " + rute);
}
ok(errs.length === 0, "tanpa error halaman " + errs.join("|"));
await br.close();
