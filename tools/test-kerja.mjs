// Kerja sambilan: tiap pekerjaan dimainkan 3 shift (satu kedatangan satu shift) sampai sertifikat di layar 390px, 2D (dan 3D bila WebGL ada). Server: python3 -m http.server 8765.
// node tools/test-kerja.mjs [id,id,…] [folder gambar]
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/";
const pilihan = (process.argv[2] || "").split(",").filter(Boolean), G = process.argv[3];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const br = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

const buka = async (tiga, body) => {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: G ? "no-preference" : "reduce" });
  pg.on("pageerror", e => ok(false, e.message)); pg.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) ok(false, "console: " + m.text()); });
  await pg.goto(B + "bio.html");
  await pg.evaluate(async ([tiga, body]) => {
    localStorage.clear(); localStorage.setItem("shirose-kerja-3d", tiga ? "1" : "0"); window.speakJP = () => {};
    HTMLMediaElement.prototype.play = function () { setTimeout(() => this.onended?.(), 10); return Promise.resolve(); };
    const kode = await (await fetch("./js/kerja-daftar.js")).text(), hati = await (await fetch("./js/dunia-hati.js")).text();
    const v = (hati.match(/kerja-mesin\.js\?v=\w+/) || [])[0];
    window.mesin = await import("./js/" + v); window.daftar = await import("./js/" + hati.match(/kerja-daftar\.js\?v=\w+/)[0]);
    window.kar = { body, skinTone: "light", hairColor: "#3b2a20", equipped: { rambut: body === "female" ? "fh_bob_pendek" : "hr_kmid" } };
    window.upah = 0; window.pulang = 0;
    window.main = async (id) => { const l = window.daftar.lowongan(id), job = (await l.muat()).default; window.job = job; window.mesin.bukaKerja(job, { kar: window.kar, nama: "Budi", dompet: (u) => { window.upah += u; }, pulang: () => { window.pulang++; } }); };
  }, [tiga, body]);
  return pg;
};
/* satu ketukan yang benar; kembalikan jenis layar (untuk berhenti) */
const ketuk = (pg) => pg.evaluate(() => {
  const el = document.getElementById("kj"); if (!el) return "tutup";
  const p = el.querySelector(".kj-panel"), mode = el.dataset.langkah, q = (s) => p.querySelector(s);
  const n = q(".kj-nampan");
  if (n) { let sisa = +n.dataset.kembali - [...n.querySelectorAll("span")].reduce((a, s) => a + +s.textContent, 0); const u = [1000, 500, 100, 50, 10, 5, 1].find(v => v <= sisa); (u ? q(`[data-u="${u}"]`) : q("[data-serah]")).click(); return mode; }
  if (mode === "urut") { const b = [...p.querySelectorAll("[data-i]:not(:disabled)")].sort((a, b) => a.dataset.i - b.dataset.i)[0]; if (b) { b.click(); return mode; } }
  if (mode === "sertifikat") return mode;   // dicek dulu, "Pulang" ditekan sesudahnya
  if (mode === "awal") { const h = q("[data-h]:not(:disabled):not(.ok)"); if (h) { h.click(); return mode; } return "selesai"; }
  const k = q("[data-k]:not(:disabled):not(.ok)"); if (k) { k.click(); return mode; }
  const l = q(".kj-lanjut:not(:disabled)"); if (l) { l.click(); return mode; }
  return mode;
});

const LOW = await (async () => { const pg = await buka(false, "female"); const l = await pg.evaluate(() => daftar.LOWONGAN.map(x => x.id)); await pg.close(); return l; })();
for (const id of pilihan.length ? pilihan : LOW) {
  for (const tiga of [false, true]) {
    const label = id + (tiga ? " 3D" : " 2D"), pg = await buka(tiga, "female");
    await pg.evaluate((id) => main(id), id);
    if (tiga && !await pg.evaluate(() => mesin.bisa3D())) { console.log("lewati - " + label + " (tanpa WebGL)"); await pg.close(); continue; }
    let sesi = 1, mode = "", lama = "", diam = Date.now(), foto = 0, modePanggung = "", ganti = !tiga;
    for (let n = 0; n < 8000; n++) {
      mode = await ketuk(pg);
      if (mode === "selesai") break;
      if (mode === "tutup") {   // shift selesai → pulang; shift berikutnya harus berangkat (dibuka) lagi
        const [hari, pulang] = await pg.evaluate((id) => [mesin.baca()[id]?.hari || 0, window.pulang], id);
        if (hari !== sesi || pulang !== sesi || hari >= 3) break;
        sesi++; await pg.evaluate((id) => main(id), id); diam = Date.now(); continue;
      }
      if (mode === "sertifikat") break;
      if (!ganti && mode === "aksi") {   // sekali di tengah kerja: 3D → 2D → 3D, keadaan panggung harus ikut
        ganti = true; const rupa = () => pg.evaluate(() => document.querySelector(".kj-p2") ? "2d" : document.querySelector(".kj-panggung canvas") ? "3d" : "");
        await pg.click("#kj .kj-mode"); await pg.waitForFunction(() => document.querySelector(".kj-p2")); const a = await rupa();
        await pg.click("#kj .kj-mode"); await pg.waitForFunction(() => document.querySelector("#kj.kj-3d .kj-panggung canvas"), null, { timeout: 30000 }); ok(a === "2d" && await rupa() === "3d", label + ": ganti 3D ↔ 2D di tengah kerja");
      }
      const s = await pg.evaluate(() => { const e = document.getElementById("kj"); if (!e) return "tutup"; return e.dataset.langkah + "|" + e.querySelector(".kj-judul").textContent + "|" + e.querySelector(".kj-panel").innerHTML.length; });
      if (!modePanggung) modePanggung = await pg.evaluate(() => document.querySelector(".kj-p2") ? "2d" : document.querySelector(".kj-panggung canvas") ? "3d" : "");
      if (s !== lama) { lama = s; diam = Date.now(); if (G && /^(aksi|pilih|urut|ukur|gambar|kasir|antar)\|/.test(s) && foto < 8 && n % 9 === 0) await pg.screenshot({ path: `${G}/${id}-${tiga ? 3 : 2}d-${foto++}.png` }); }
      else if (Date.now() - diam > 20000) break;
      await pg.waitForTimeout(25);
    }
    const r = await pg.evaluate((id) => ({ s: mesin.baca()[id], upah, teks: document.querySelector("#kj .kj-panel")?.innerText.slice(0, 300), lebar: document.querySelector("#kj .kj-panel")?.scrollWidth <= 390 }), id);
    ok(modePanggung === (tiga ? "3d" : "2d"), label + ": panggung " + modePanggung);
    ok(mode === "sertifikat" && sesi === 3 && r.s?.hari === 3 && r.upah > 0, `${label}: 3 shift terpisah sampai sertifikat (berhenti di ${mode}${mode === "rapor" || mode === "sertifikat" ? "" : ": " + r.teks}) upah ${r.upah}`);
    ok(r.lebar, label + ": tidak melebar di 390px");
    ok(await pg.evaluate(() => { document.querySelector("#kj .kj-lanjut")?.click(); return new Promise(res => setTimeout(() => res(!document.getElementById("kj") && window.pulang === 3), 50)); }), label + ": sertifikat → pulang");
    if (G) await pg.screenshot({ path: `${G}/${id}-${tiga ? 3 : 2}d-akhir.png` });
    await pg.close();
  }
}
if (!pilihan.length || pilihan.includes("maid")) {
  const pg = await buka(false, "male"); await pg.evaluate(() => main("maid"));
  ok(await pg.evaluate(() => /hanya staf perempuan/.test(document.querySelector("#kj .kj-panel").textContent) && !document.querySelector("#kj [data-h]")), "maid: karakter cowok diberi tahu dengan sopan");
  await pg.close();
}
await br.close(); console.log(gagal ? gagal + " GAGAL" : "semua lulus"); process.exit(gagal ? 1 : 0);
