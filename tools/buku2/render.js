// Render book.html -> PDF (Chromium, 6x9 in). Pakai: NODE_PATH=$(npm root -g) node tools/buku2/render.js [--shots 3,10,40]
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const dir = path.join(__dirname, "out");
  const shots = (process.argv.find(a => a.startsWith("--shots=")) || "").replace("--shots=", "").split(",").filter(Boolean).map(Number);
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  const p = await b.newPage({ viewport: { width: 576, height: 864 }, deviceScaleFactor: 1 });
  p.on("pageerror", e => console.log("PAGEERR", e.message));
  p.on("console", m => { if (m.type() === "error") console.log("CONSOLE", m.text()); });
  await p.goto("file://" + dir + "/book.html");
  await p.waitForFunction(() => window.__done, null, { timeout: 120000 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => window.__done);
  console.log("pages", info.pages);
  const over = await p.evaluate(() => [...document.querySelectorAll(".page")].map((pg, i) => { const b = pg.querySelector(".body"); return b && b.scrollHeight > b.clientHeight + 1 ? i : null; }).filter(x => x !== null));
  console.log("overflow pages:", over.join(",") || "none");
  for (const n of shots) {
    const el = (await p.$$(".page"))[n];
    if (el) await el.screenshot({ path: path.join(dir, `shot-${n}.png`) });
  }
  await p.pdf({ path: path.join(dir, "Bunpou-JFT-Buku2.pdf"), width: "6in", height: "9in", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await b.close();
})();
