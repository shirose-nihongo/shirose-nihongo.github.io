// Tes ruangan Sendagi: rute tiap menu terdaftar, dialog benda, asap di tempat merokok, dan olahraga sampai hitungan 10.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-ruang.mjs [folder-screenshot]   (B=<alamat> untuk server lain)
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = process.env.B || "http://localhost:8765/", foto = process.argv[2], html = fs.readFileSync("index.html", "utf8");
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
const ok = (c, msg) => { if (!c) { console.error("GAGAL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };
await pg.goto(B + "bio.html");
await pg.evaluate(async ([css, links, B]) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
  window.route = (r) => { window.__rute = r; };
  window.__m = await import(B + "js/dunia.js");
  document.body.innerHTML = await window.__m.renderDunia(); DN.mulai();
}, [css, fs.readdirSync("css").filter(f => f.endsWith(".css")), B]);
const rute = await pg.evaluate(() => ["halaman", "kamar", "konbini"].flatMap(id => window.__m.SCENES[id].titik.flatMap(t => [t.route, ...(t.menu || []).map(m => m.route)])).filter(Boolean));
const asing = rute.filter(r => !new RegExp(`(["'\`]${r}["'\`]|[\\s{,]${r}\\s*[:(,])`).test(html));
ok(rute.length > 10 && !asing.length, `${rute.length} rute menu dikenal index.html ${asing}`);
await pg.evaluate(() => DN.pergi("halaman")); await pg.waitForTimeout(1200);
await pg.evaluate(() => DN.info(window.__m.SCENES.halaman.titik.find(t => t.asap)));
ok(await pg.locator(".dn-asap i").count() === 4 && await pg.locator("#dn-dlg .dn-jp").count() === 1, "tempat merokok: asap + kalimat Jepang");
const k1 = await pg.locator("#dn-dlg .dn-jp").innerText(); await pg.evaluate(() => DN.infoLagi());
ok(k1 !== await pg.locator("#dn-dlg .dn-jp").innerText(), "tombol kalimat lain mengganti kalimat");
await pg.evaluate(() => DN.tutupDlg());
ok(await pg.locator(".dn-asap").count() === 0, "asap hilang saat dialog ditutup");
await pg.evaluate(() => DN.pergi("kamar")); await pg.waitForTimeout(5500);
if (foto) await pg.screenshot({ path: `${foto}/ruang-kamar.png` });
await pg.evaluate(() => { DN.olahraga(); DN.gerak("push"); }); const muncul = (re) => pg.waitForFunction(r => new RegExp(r).test(document.getElementById("dn-or")?.innerText), re, { timeout: 25000 }).then(() => true, () => false);
ok(await muncul("ni\\)") && await pg.locator("#dn-me.or-push").count() === 1, "push up: berhitung sambil bergerak");
if (foto) await pg.screenshot({ path: `${foto}/ruang-push.png` });
ok(await muncul("dekimashita") && await pg.locator("#dn-me.or-push").count() === 0, "berhenti sendiri setelah 10 kali");
ok(!errs.length, "tanpa error halaman " + errs.join("|"));
await br.close();
