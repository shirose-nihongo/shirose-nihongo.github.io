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
  document.body.innerHTML = await window.__m.renderDunia(); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); DN.tutupAwal();
}, [css, fs.readdirSync("css").filter(f => f.endsWith(".css")), B]);
const rute = await pg.evaluate(() => { const isi = (t) => [t.route, ...(t.menu || []).flatMap(isi)]; return Object.values(window.__m.SCENES).flatMap(s => s.titik.flatMap(isi)).filter(r => r && !r.startsWith("ssw-peta/")).map(r => r.split("/")[0]); });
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
await pg.evaluate(() => DN.tidur());
ok(await pg.locator("#dn-me.or-tidur").count() === 1 && await pg.locator(".dn-gelap").count() === 1, "tidur di kasur");
if (foto) { await pg.waitForTimeout(1300); await pg.screenshot({ path: `${foto}/ruang-tidur.png` }); }
ok(await pg.waitForFunction(() => /おはよう/.test(document.getElementById("dn-dlg")?.innerText), null, { timeout: 20000 }).then(() => true, () => false) && await pg.locator(".or-tidur,.dn-gelap").count() === 0, "bangun sendiri dan kembali ke tempat semula");
await pg.evaluate(() => DN.masakLangkah(0, 0));
const pilih = (teks) => pg.locator("#dn-dlg .btn", { hasText: teks }).evaluate(b => b.click());
await pilih("Mi"); ok(/ちがいます/.test(await pg.locator("#dn-mk").innerText()), "masak: bahan salah ditolak");
for (const b of ["Nasi", "Salmon", "Nori"]) { await pg.locator("#dn-dlg .btn", { hasText: b }).waitFor({ timeout: 15000 }); await pilih(b); }
ok(await pg.locator(".dn-jadi").waitFor({ timeout: 15000 }).then(() => true, () => false), "masak: tiga bahan benar, masakan jadi");
await pg.evaluate(() => DN.profil()); await pg.waitForTimeout(600);
ok(await pg.locator("#dn-dlg h3").innerText() === "Kamu" && await pg.locator(".dn-pf-a svg").count() === 1, "kartu profil: nama + karakter");
if (foto) { await pg.waitForFunction(() => document.getElementById("dn-me")?.__lembar, null, { timeout: 30000 }).catch(() => {}); await pg.evaluate(() => DN.profil()); await pg.screenshot({ path: `${foto}/ruang-profil.png` });
  await pg.setViewportSize({ width: 390, height: 844 }); await pg.waitForTimeout(800); await pg.screenshot({ path: `${foto}/ruang-profil-hp.png` }); }
// TV: lawan monster & bos, atau game lain (dibuka langsung). SSW dan pulaunya lewat halte bus; di sana penampilan pemain jadi KING SSW
await pg.evaluate(() => { DN.tutupDlg(); DN.kelas(window.__m.SCENES.kamar.titik.find(t => /^TV/.test(t.label))); });
ok(await pg.locator("#dn-dlg .btn:not(.ghost)").count() === 2 && !/SSW/.test(await pg.locator("#dn-dlg").innerText()), "TV: hanya lawan bos dan game");
await pg.evaluate(() => DN.buka(1));
ok(await pg.locator("#dn-dlg .btn", { hasText: "Shiritori" }).count() === 1 && await pg.locator("#dn-dlg .btn", { hasText: "Rain" }).count() === 1, "TV: daftar game");
const halte = await pg.evaluate(() => { const S = window.__m.SCENES, h = (id) => S[id].titik.find(t => t.label === "Halte bus")?.menu.map(m => m.ke) || []; return ["kerajaan", "sekolah", "ueno", "tokyotower", "haneda"].filter(id => !h(id).includes("pelabuhan") || !h("pelabuhan").includes(id)); });
ok(!halte.length, "semua halte ke pelabuhan SSW dan kembali " + halte.join());
await pg.evaluate(() => { DN.pergi("kerajaan"); const t = window.__m.SCENES.kerajaan.titik.find(t => t.label === "Halte bus"); DN.kelas(t); DN.buka(t.menu.findIndex(m => m.ke === "pelabuhan")); }); await pg.waitForTimeout(3000);
ok(/KING SSW/.test(await pg.locator("#nm-dn-me").innerText()) && await pg.locator(".dn-koin").count() === 20, "dunia King SSW: 20 kapal, pemain jadi KING SSW");
if (foto) { await pg.waitForFunction(() => document.getElementById("dn-me")?.__lembar, null, { timeout: 30000 }).catch(() => {}); await pg.waitForTimeout(3000); await pg.screenshot({ path: `${foto}/ruang-king.png` }); }
// loket sekolah membuka daftar harga yang sudah ada, di level yang dipilih
await pg.evaluate(() => { DN.pergi("aula"); window.openPricing = (i) => { window.__harga = i; }; DN.kelas(window.__m.SCENES.aula.titik.find(t => /^Loket/.test(t.label))); });
ok(await pg.locator("#dn-dlg .btn:not(.ghost)").count() === 5, "loket: N5 sampai N1"); await pg.evaluate(() => DN.buka(2));
ok(await pg.evaluate(() => window.__harga) === 0, "loket membuka harga JLPT");
ok(!errs.length, "tanpa error halaman " + errs.join("|"));
await br.close();
