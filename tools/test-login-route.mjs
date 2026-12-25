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
// ganti baju hanya lewat lemari di kamar, tidak ada di kartu profil
if (ada) {
  const cek = (c, m) => { if (c) console.log("ok:", m); else { console.error("GAGAL:", m); process.exitCode = 1; } };
  await pg.evaluate(() => window.route("dunia"));
  await pg.waitForFunction(() => window.DN && document.getElementById("dn-me"), null, { timeout: 30000 });
  await pg.evaluate(() => { DN.pergi("kamar"); DN.profil(); });
  cek(!/Ganti baju/.test(await pg.locator("#dn-dlg").innerText()), "kartu profil tanpa tombol ganti baju");
  await pg.evaluate(() => DN.tutupDlg());
  const lemari = pg.locator(".dn-act button", { hasText: "Lemari" });
  for (let n = 0; n < 40 && !await lemari.count(); n++) {   // jalan ke lemari dengan mengetuk ke arahnya
    const [st, v] = [await pg.locator("#dn-stage").boundingBox(), await pg.locator("#dn-view").boundingBox()];
    const jepit = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
    await pg.mouse.click(jepit(st.x + st.width * .235, v.x + 30, v.x + v.width - 30), jepit(st.y + st.height * .601, v.y + 130, v.y + v.height - 130));
    await pg.waitForTimeout(700);
  }
  await lemari.first().evaluate(b => b.click()).catch(e => console.error(e.message.split("\n")[0]));
  cek(await pg.waitForFunction(() => /Wardrobe/.test(document.getElementById("app").innerText) && document.querySelectorAll("#app .item-card").length > 3, null, { timeout: 30000 }).then(() => true, () => false), "lemari di kamar membuka ganti baju");
}
console.log("errors:", errs.slice(0, 2));
await br.close();
