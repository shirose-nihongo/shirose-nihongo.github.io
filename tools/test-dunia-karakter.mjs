// Tes: avatar Dunia memakai charSvg (kepala proporsional) dan menampilkan baju/rambut/aksesori yang dipakai.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-dunia-karakter.mjs
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = "http://localhost:8765/";
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const links = fs.readdirSync("css").filter(f => f.endsWith(".css"));
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 900, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto(B + "bio.html");
const info = await pg.evaluate(async ([css, links, B]) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
  window.route = () => {};
  const ch = await import(B + "js/character.js");
  const pick = (o, skip) => Object.keys(o).find(k => k !== skip && k !== "none") || "none";
  const eq = { rambut: pick(ch.CATALOG.rambut), pakaian: pick(ch.CATALOG.pakaian, "seragam_default"), aksesori: pick(ch.CATALOG.aksesori), item_tangan: "none" };
  window.__SHIROSE_STATE = { siswa: { karakter: { equipped: eq, skinTone: "light", hairColor: "#3b2a1a" } } };
  const m = await import(B + "js/dunia.js");
  document.body.innerHTML = await m.renderDunia(); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); DN.tutupAwal();
  return eq;
}, [css, links, B]);
console.log("dipakai:", JSON.stringify(info));
await pg.waitForTimeout(800);
const svg = await pg.evaluate(() => document.querySelector("#dn-me svg")?.outerHTML.length || 0);
console.log(svg > 3000 ? "ok: avatar berisi baju/rambut (svg " + svg + " byte)" : "GAGAL: avatar kosong " + svg);
await pg.locator("#dn-me").screenshot({ path: "/tmp/dunia-karakter.png" });
await pg.screenshot({ path: "/tmp/dunia-karakter-full.png" });
console.log(errs.length ? "GAGAL error: " + errs.join("|") : "ok: tanpa error halaman");
await br.close();
