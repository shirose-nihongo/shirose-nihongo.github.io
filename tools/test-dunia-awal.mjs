// Layar awal: pilih tujuan → peta 3D → zoom ke tempat → zoom out → masuk. Server: python3 -m http.server 8765. node tools/test-dunia-awal.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8");
const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const [nama, viewport] of [["hp", { width: 390, height: 844 }], ["laptop", { width: 1280, height: 720 }]]) {
  const pg = await br.newPage({ viewport }), cek = (y, n) => ok(y, nama + ": " + n), foto = (n) => G && pg.screenshot({ path: `${G}/${nama}-${n}.png` });
  pg.on("pageerror", e => cek(false, e.message)); pg.setDefaultTimeout(60000); await pg.goto(B + "bio.html");
  await pg.evaluate(async ([B, css]) => {
    localStorage.clear(); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {};
    const m = await import(B + "js/dunia.js"); document.body.innerHTML = await m.renderDunia(); DN.mulai();
  }, [B, css]);
  await pg.waitForSelector("#dn-awal [data-k]"); await pg.waitForSelector(".dn-muat", { state: "detached" }); await pg.waitForSelector("#dn-awal canvas"); await pg.waitForTimeout(4000); await foto("1pilih");
  cek(await pg.locator("#dn-awal [data-k]").count() === 4, "empat pilihan tujuan, peta di belakangnya");
  await pg.click('#dn-awal [data-k="kerja"]'); await pg.waitForTimeout(3000); await foto("2saran");
  cek(await pg.evaluate(() => localStorage.getItem("shirose-dunia-tujuan")) === "kerja", "tujuan disimpan");
  const kartu = () => pg.evaluate(() => document.getElementById("dn-awal").__kartu());
  const ketuk = async (id) => { const [, x, y] = (await kartu()).find(k => k[0] === id); await pg.mouse.click(x, y); };
  await ketuk("pelabuhan"); await pg.waitForTimeout(4000); await foto("3zoom");
  cek((await pg.textContent(".dna-kotak")).includes("Pelabuhan"), "ketuk kartu: mendekat, isi tempat muncul");
  await pg.click('[data-a="semua"]'); await pg.waitForTimeout(3000); await foto("4semua"); cek(await pg.locator(".dna-kotak").count() === 0 && (await kartu()).length === 27, "lihat semua: 27 kartu Tokyo");
  await pg.click('[data-l="jepang"]'); await pg.waitForTimeout(3000); await foto("5jepang"); cek((await kartu()).length === 7, "lembar Jepang: 7 kota");
  await pg.click('[data-l="tokyo"]'); await pg.waitForTimeout(2000); await ketuk("harajuku"); await pg.waitForTimeout(4000); await foto("6harajuku");
  await pg.click(".dna-masuk"); await pg.waitForSelector("#dn-awal", { state: "detached" }); await pg.waitForSelector(".dn-muat", { state: "detached" });
  cek(/Harajuku|原宿/i.test(await pg.textContent(".dn-bar b")), "masuk ke tempat yang dipilih");
  await pg.evaluate(() => { DN.tutupDlg(); DN.peta3d(); }); await pg.waitForSelector("#dn-awal canvas"); await pg.click('[data-a="tutup"]');
  cek(await pg.locator("#dn-awal").count() === 0, "peta bisa dibuka lagi dan ditutup");
  await pg.close();
}
await br.close(); process.exit(gagal ? 1 : 0);
