// Duel: penyerang mengangkat senjata lalu menebas, yang diserang terpukul mundur, lalu kembali ke kuda-kuda. Server: python3 -m http.server 8765. node tools/test-duel-gerak.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = [...fs.readFileSync(new URL("../index.html", import.meta.url), "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n") + fs.readdirSync(new URL("../css/", import.meta.url)).filter(f => f.endsWith(".css")).map(f => fs.readFileSync(new URL("../css/" + f, import.meta.url), "utf8")).join("\n");
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1000, height: 700 } });
pg.on("pageerror", e => ok(false, e.message)); await pg.goto(B + "bio.html");
await pg.evaluate(async ([B, css]) => {
  localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {};
  const D = await import(B + "js/duel.js"), N = await import(B + "js/dunia-npc.js");
  window.__duelNpc = { ...N.lawanNpc("kaito"), id: "__npc" }; document.body.innerHTML = await D.renderDuel(); await DU.mulai("__npc");
}, [B, css]);
await pg.waitForFunction(() => document.querySelectorAll(".du-av .dn-3d[data-pose=siap]").length === 2, null, { timeout: 45000 }); ok(true, "dua petarung 3D siap dengan kuda-kuda");
const urut = async (serang, kena, siapa) => {
  await pg.waitForSelector(".du-opt:not([disabled])");
  const r = await pg.evaluate(([s, k, siapa]) => new Promise(selesai => { const a = document.querySelector(`#${s} .dn-3d`), b = document.querySelector(`#${k} .dn-3d`), o = { a: [], b: [] }, t0 = performance.now();
    DU.hasil(siapa); const j = setInterval(() => { for (const [n, c] of [["a", a], ["b", b]]) if (o[n].at(-1) !== c.dataset.pose) o[n].push(c.dataset.pose); if (performance.now() - t0 > 950) { clearInterval(j); selesai(o); } }, 15); }), [serang, kena, siapa]);
  ok(r.a.join() === "angkat,tebas,ikut,siap", `${serang} menyerang: ${r.a.join(" > ")}`); ok(r.b.join() === "siap,kena,siap", `${kena} diserang: ${r.b.join(" > ")}`);
};
await urut("du-p", "du-l", "p"); await urut("du-l", "du-p", "l");
if (G) { await pg.waitForSelector(".du-opt:not([disabled])"); await pg.evaluate(() => DU.hasil("l")); await pg.waitForTimeout(330); await pg.screenshot({ path: `${G}/duel-gerak.png` }); }
await br.close(); process.exit(gagal ? 1 : 0);
