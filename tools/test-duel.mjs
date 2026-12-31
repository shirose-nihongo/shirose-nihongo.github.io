// Tes Arena Duel: menu, menang (jawab benar), kalah (lawan super cepat), kemenangan pertama dicatat.
// Jalankan: python3 -m http.server 8765 (di root repo) lalu NODE_PATH=$(npm root -g) node tools/test-duel.mjs
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");   // require menghormati NODE_PATH, import tidak
const B = process.env.B || "http://localhost:8765/";
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const links = fs.readdirSync("css").filter(f => f.endsWith(".css"));
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 420, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto(B + "bio.html");
await pg.evaluate(async ([css, links, B]) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
  window.awardXP = async (x, k) => { window.__xp = (window.__xp || 0) + x; };
  const m = await import(B + "js/duel.js"); window.__m = m;
  document.body.innerHTML = await m.renderDuel();
}, [css, links, B]);
const ok = (c, msg) => { if (!c) { console.error("GAGAL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };
ok(await pg.locator(".du-card").count() === 22, "22 lawan di menu (14 monster + 8 warga)");
ok(await pg.locator(".du-card.kunci").count() === 13, "selain bos pertama, 13 bos terkunci");

// MENANG: jawab benar tiap kartu; lawan dibuat lambat
const v = await (await fetch(B + "data/kosakata-n5.json")).json();
await pg.evaluate(() => { const l = window.__m.LAWAN.find(x => x.id === "slime"); l.wait = 1e6; });
await pg.evaluate(() => DU.mulai("slime"));
await pg.waitForSelector(".du-opt");
await pg.screenshot({ path: "/tmp/duel-mulai.png" });
for (let i = 0; i < 12; i++) {
  await pg.waitForSelector(".du-opt:not([disabled]), .du-end", { timeout: 4000 }).catch(() => {});
  if (await pg.locator(".du-end").count()) break;
  const kata = await pg.locator(".du-word").innerText();
  const arti = v.find(w => w.kata === kata)?.arti;
  const idx = await pg.locator(".du-opt").evaluateAll((bs, a) => bs.findIndex(b => b.textContent === a), arti);
  if (idx >= 0) await pg.locator(".du-opt").nth(idx).click();
  await pg.waitForTimeout(1300);
}
await pg.waitForSelector(".du-end", { timeout: 4000 });
ok((await pg.locator(".du-end h2").innerText()).startsWith("Menang"), "menang setelah 5 kartu benar");
ok(await pg.evaluate(() => window.__xp) > 0, "XP kemenangan pertama diberikan");
await pg.screenshot({ path: process.env.TMPDIR ? process.env.TMPDIR + "/duel-menang.png" : "/tmp/duel-menang.png" });

// KALAH: lawan menjawab cepat dan selalu benar
await pg.evaluate(() => { const l = window.__m.LAWAN.find(x => x.id === "slime"); l.wait = 20; l.akurasi = 1; DU.mulai("slime"); });
await pg.waitForSelector(".du-end", { timeout: 15000 });
ok((await pg.locator(".du-end h2").innerText()).startsWith("Kalah"), "kalah kalau lawan lebih cepat");
ok(!(await pg.locator(".du-end .du-hadiah").count()), "tanpa hadiah saat kalah");
ok(errs.length === 0, "tanpa error halaman " + errs.join("|"));
await br.close();
