// Tes: setelah login (belum memilih level JLPT), rute Seputar Jepang / Kerajaan / Game / Duel TIDAK dilempar balik ke #pilih-level.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-login-route.mjs
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 420, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto((process.env.B || "http://localhost:8765/") + "index.html#home"); await pg.waitForTimeout(4000);
const ada = await pg.evaluate(() => typeof window.state === "object" || typeof window.__SHIROSE_STATE === "object");
console.log("state terbuka untuk tes:", ada);
if (!ada) { console.log("GAGAL: state tidak bisa diakses dari luar"); process.exitCode = 1; }
else {
  await pg.evaluate(() => { const s = window.__SHIROSE_STATE || window.state; s.user = { uid: "tes-uid", email: "tes@x.id" }; s.siswa = { nama: "Tes", aksesLevel: { n5: true }, langganan: { aktif: true } }; sessionStorage.clear(); });
  for (const r of ["lainnya", "info-jepang", "peta", "dialek", "cerita", "game", "duel", "dunia"]) {
    await pg.evaluate(x => window.route(x), r); await pg.waitForTimeout(1500);
    const h = await pg.evaluate(() => location.hash.slice(1));
    if (h === r) console.log("ok:", r, "terbuka setelah login"); else { console.error("GAGAL:", r, "dilempar ke", h); process.exitCode = 1; }
  }
}
// ganti baju: dari halaman Profil dan dari kartu profil di Dunia, dengan klik sungguhan
if (ada) for (const [dari, buka] of [["profile", null], ["dunia", "DN.profil()"]]) {
  await pg.evaluate(x => window.route(x), dari);
  if (buka) { await pg.waitForFunction(() => window.DN && document.getElementById("dn-me"), null, { timeout: 30000 }).catch(() => {}); await pg.evaluate(x => { (0, eval)(x); }, buka).catch(e => console.error(e.message)); }
  const t = pg.locator("button:visible", { hasText: "Ganti baju" }).last();
  await t.click({ timeout: 30000 }).catch(e => console.error("klik gagal:", e.message.split("\n")[0]));
  const jadi = await pg.waitForFunction(() => /Wardrobe/.test(document.getElementById("app").innerText) && document.querySelectorAll("#app .item-card").length > 3, null, { timeout: 30000 }).then(() => true, () => false);
  if (jadi) console.log("ok: ganti baju terbuka dari", dari); else { console.error("GAGAL: ganti baju dari", dari, "berakhir di", await pg.evaluate(() => location.hash)); process.exitCode = 1; }
}
console.log("errors:", errs.slice(0, 2));
await br.close();
