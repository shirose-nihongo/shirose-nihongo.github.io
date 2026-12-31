// Tes halaman Kamus di browser.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-kamus.mjs
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 390, height: 844 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
// tanpa internet: FB_DIR=<node_modules/firebase> melayani SDK Firebase dari berkas lokal
if (process.env.FB_DIR) await pg.route("**/firebasejs/**", r => r.fulfill({ path: process.env.FB_DIR + "/" + r.request().url().split("/").pop(), contentType: "text/javascript", headers: { "access-control-allow-origin": "*" } }));
const cek = (c, m) => { if (c) console.log("ok:", m); else { console.error("GAGAL:", m); process.exitCode = 1; } };
await pg.goto((process.env.B || "http://localhost:8765/") + "index.html#home"); await pg.waitForTimeout(4000);
await pg.evaluate(() => { const s = window.__SHIROSE_STATE || window.state; s.user = { uid: "tes-uid", email: "tes@x.id" }; s.siswa = { nama: "Tes", aksesLevel: { n5: true }, langganan: { aktif: true } }; sessionStorage.clear(); });
await pg.evaluate(() => window.route("pilih-level")); await pg.waitForTimeout(800);
cek(/Kamus/.test(await pg.locator(".jlpt-grid button").first().innerText()), "Kamus jadi kartu paling atas");
await pg.locator(".jlpt-grid button").first().click();
await pg.locator("#km-q").waitFor();
cek(await pg.evaluate(() => location.hash === "#kamus"), "kartu membuka #kamus tanpa dilempar ke pilih level");
for (const [q, harap] of [["たべました", "食べる"], ["bersih", "清潔"], ["benkyou", "勉強"]]) {
  await pg.fill("#km-q", q);
  cek(await pg.locator(".km-kata", { hasText: harap }).first().waitFor({ timeout: 15000 }).then(() => true, () => false), `"${q}" menemukan ${harap}`);
}
await pg.fill("#km-q", "食べる");
await pg.locator(".km-kata", { hasText: /^食べる$/ }).first().waitFor();
await pg.locator(".km-kepala").first().click();
cek(await pg.locator(".km-makna li").first().waitFor({ timeout: 15000 }).then(() => true, () => false), "rincian arti terbuka");
if (process.env.FOTO) await pg.screenshot({ path: process.env.FOTO });
await pg.fill("#km-q", "<img src=x onerror=window.__xss=1>"); await pg.waitForTimeout(800);
cek(!(await pg.evaluate(() => window.__xss)), "masukan HTML tidak dijalankan");
cek(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "tidak melebar di layar HP");
cek(!errs.length, "tanpa error halaman " + errs.slice(0, 2).join(" / "));
await br.close();
