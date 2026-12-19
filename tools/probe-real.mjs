// Cek rute fitur baru di index.html ASLI (tanpa login). Jalankan: server di :8765 lalu NODE_PATH=$(npm root -g) node tools/probe-real.mjs
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 420, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto("http://localhost:8765/index.html#home"); pg.on("requestfailed", r => console.log("gagal:", r.url().slice(0, 100)));
await pg.waitForTimeout(4000); console.log("route?", await pg.evaluate(() => typeof window.route), errs.slice(0, 2));
for (const r of ["lainnya", "info-jepang", "peta", "dialek", "cerita", "game", "duel", "dunia"]) {
  await pg.evaluate(x => window.route(x), r); await pg.waitForTimeout(1500);
  const t = await pg.evaluate(() => (document.querySelector("#app, main, #view, body")?.innerText || "").slice(0, 70).replace(/\n/g, " | "));
  console.log(r, "→", t, "· hash", await pg.evaluate(() => location.hash));
}
console.log("errors:", errs.slice(0, 3));
await br.close();
