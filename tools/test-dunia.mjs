// Tes Dunia: jalan ke pintu (ketuk), masuk ruangan, keluar kembali, arena, tombol aksi fitur.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-dunia.mjs   (B=<alamat>, BAGIAN=0/3 dst. untuk membagi)
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = process.env.B || "http://localhost:8765/";
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const links = fs.readdirSync("css").filter(f => f.endsWith(".css"));
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 900, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto(B + "bio.html");
await pg.evaluate(async ([css, links, B]) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
  window.__rt = []; window.route = (r) => window.__rt.push(r);
  const m = await import(B + "js/dunia.js"); window.__m = m;
  document.body.innerHTML = await m.renderDunia(); DN.mulai();
}, [css, links, B]);
const ok = (c, msg) => { if (!c) { console.error("GAGAL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };
const judul = () => pg.locator(".dn-bar b").innerText();
// ketuk titik peta; kalau di luar layar (peta lebar + kamera), ketuk ke arahnya berulang seperti pemain, lalu ketuk titiknya
const tap = async (x, y) => {
  const view = pg.locator("#dn-view");
  for (let i = 0; i < 40; i++) {
    const b = await pg.locator("#dn-stage").boundingBox();
    let tx = b.x + b.width * x / 100, ty = b.y + b.height * y / 100;
    if (!(await view.count())) { await pg.mouse.click(tx, ty); return; }
    const v = await view.boundingBox(), cx = v.x + v.width / 2, cy = v.y + v.height / 2, m = 30;
    const di = tx > v.x + m && tx < v.x + v.width - m && ty > v.y + m && ty < v.y + v.height - m;
    if (di) { await pg.mouse.click(tx, ty); return; }
    const k = Math.min((v.width / 2 - m) / Math.max(1, Math.abs(tx - cx)), (v.height / 2 - m) / Math.max(1, Math.abs(ty - cy)), 1);
    await pg.mouse.click(cx + (tx - cx) * k, cy + (ty - cy) * k);
    await pg.waitForTimeout(500);
  }
};
// semua pintu kota dimasuki lewat ketukan, lalu keluar lagi. BAGIAN=i/n membagi pintu ke n proses.
const S = await pg.evaluate(() => window.__m.SCENES), kota = S.kerajaan.nama;
const [bag, dari] = (process.env.BAGIAN || "0/1").split("/").map(Number);
const tunggu = (nama) => pg.waitForFunction(n => document.querySelector(".dn-bar b")?.textContent === n, nama, { timeout: 25000 }).then(() => true, () => false);
// sampai di pintu muncul tombol; tombol pintu membuka pertanyaan "Ya, ..." dulu
const tekan = async (t) => {
  await tap(t.x, t.y);
  const b = pg.locator(".dn-act button", { hasText: t.label.replace("⛵ ", "") }).first();   // tombol pintu lain bisa muncul di jalan
  if (!await b.waitFor({ timeout: 120000 }).then(() => true, () => false)) return false;
  await b.evaluate(e => e.click());
  if (t.aksi !== "route") await pg.evaluate(() => DN.yakin());
  return true;
};
ok(await judul() === kota, "mulai di " + kota);
for (const t of S.kerajaan.titik.filter((_, i) => i % dari === bag)) {
  await pg.evaluate(() => DN.pergi("kerajaan")); await pg.waitForTimeout(800);
  const muncul = await tekan(t);
  if (t.aksi === "route") {
    ok(muncul && (await pg.evaluate(() => window.__rt)).includes(t.route), t.label + " membuka " + t.route);
    await pg.evaluate(async () => { document.body.innerHTML = await window.__m.renderDunia(); DN.mulai(); });   // rute menghentikan peta
    continue;
  }
  if (!await tunggu(S[t.ke].nama)) { ok(false, "masuk " + t.label); continue; }
  ok(true, "masuk " + t.label);
  await pg.waitForTimeout(800);
  if (t.ke === "pelabuhan") ok(S.pelabuhan.titik.filter(z => z.route === "ssw").length === 16, "16 kapal berlabel bidang SSW");
  const pintu = S[t.ke].titik.find(z => z.ke === "kerajaan" || z.aksi === "keluar");
  await tekan(pintu);
  ok(await tunggu(kota), "keluar dari " + t.label);
}
ok(errs.length === 0, "tanpa error halaman " + errs.join("|"));
await br.close();
