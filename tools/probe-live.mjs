// Cek rute di situs LIVE (tanpa login). Jalankan: NODE_PATH=$(npm root -g) node tools/probe-live.mjs [https://shirosenihongo.com]
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const U = process.argv[2] || "https://shirosenihongo.com";
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 420, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
pg.on("requestfailed", r => console.log("gagal:", r.url().slice(0, 110), r.failure()?.errorText));
pg.on("console", m => { if (m.type() === "error") console.log("console error:", m.text().slice(0, 160)); });
await pg.goto(U + "/index.html#home", { waitUntil: "load" });
await pg.waitForTimeout(5000);
console.log("route?", await pg.evaluate(() => typeof window.route), errs.slice(0, 2));
for (const r of ["lainnya", "game", "duel", "dunia"]) {
  await pg.evaluate(x => window.route(x), r); await pg.waitForTimeout(3000);
  const t = await pg.evaluate(() => (document.querySelector("#app, main, #view, body")?.innerText || "").slice(0, 90).replace(/\n/g, " | "));
  console.log(r, "→", t, "· hash", await pg.evaluate(() => location.hash));
}
await pg.evaluate(() => window.route("dunia")); await pg.waitForTimeout(3000);
console.log("dunia: stage", await pg.locator("#dn-stage").count(), "view", await pg.locator("#dn-view").count());
await pg.screenshot({ path: "/tmp/live-dunia.png" });
console.log("errors:", errs.slice(0, 3));
await br.close();
