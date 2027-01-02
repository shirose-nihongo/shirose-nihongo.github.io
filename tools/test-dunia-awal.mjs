// Layar awal: pilih tujuan → peta Tokyo nyambung → zoom ke tempat → zoom out → masuk. Server: python3 -m http.server 8765. node tools/test-dunia-awal.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8");
const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const [nama, viewport] of [["hp", { width: 390, height: 844 }], ["laptop", { width: 1280, height: 720 }]]) {
  const pg = await br.newPage({ viewport }), cek = (y, n) => ok(y, nama + ": " + n), foto = (n) => G && pg.screenshot({ path: `${G}/${nama}-${n}.png` });
  pg.on("pageerror", e => cek(false, e.message)); pg.setDefaultTimeout(60000); await pg.goto(B + "bio.html");
  await pg.evaluate(async ([B, css]) => {
    localStorage.clear(); localStorage.setItem("shirose-tokyo-main", "0"); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {};   // peta biasa; permainannya diuji test-dunia-tokyo.mjs
    const m = await import(B + "js/dunia.js"); document.body.innerHTML = await m.renderDunia(); DN.mulai();
  }, [B, css]);
  await pg.waitForSelector('#dn-awal [data-a="ganti"]'); cek(await pg.locator("#dn-awal [data-k]").count() === 0, "tidak ada pertanyaan di awal");
  await pg.click('#dn-awal [data-a="ganti"]'); await pg.waitForSelector("#dn-awal [data-k]"); await pg.waitForSelector(".dn-muat", { state: "detached" }); await pg.waitForSelector("#dn-awal .dna-pin"); await pg.waitForTimeout(4000); await foto("1pilih");
  cek(await pg.locator("#dn-awal [data-k]").count() === 4, "empat pilihan tujuan, peta di belakangnya");
  await pg.click('#dn-awal [data-k="kerja"]'); await pg.waitForTimeout(3000); await foto("2saran");
  cek(await pg.evaluate(() => localStorage.getItem("shirose-dunia-tujuan")) === "kerja", "tujuan disimpan");
  const semua = async () => { await pg.click('[data-a="semua"]'); await pg.waitForTimeout(1200); };
  await semua(); await foto("3semua");
  cek(await pg.locator(".dna-pin").count() === 24 && await pg.locator(".dna-peta>img").evaluate(i => i.naturalWidth > 0), "peta Tokyo nyambung dengan 24 pin");
  await pg.click('[data-t="pelabuhan"]'); await pg.waitForTimeout(1500); await foto("4zoom");
  cek((await pg.textContent(".dna-kotak")).includes("Pelabuhan"), "ketuk pin: mendekat, kartu tempat muncul");
  await semua(); cek(await pg.locator(".dna-kotak").count() === 0, "lihat semua menutup kartu");
  await pg.click('[data-l="jepang"]'); await pg.waitForTimeout(1000); await foto("5jepang"); cek(await pg.locator(".dna-pin").count() === 7, "lembar Jepang: 7 kota");
  await pg.click('[data-l="tokyo"]'); await pg.waitForTimeout(800); await pg.click('[data-t="harajuku"]'); await pg.waitForTimeout(1500); await foto("6harajuku");
  await pg.click(".dna-masuk"); await pg.waitForSelector(".dn-muat"); await foto("7muat");
  await pg.waitForSelector(".dn-muat", { state: "detached" });
  cek(/Harajuku|原宿/i.test(await pg.textContent(".dn-bar b")), "masuk ke tempat yang dipilih");
  /* halte & stasiun: peta yang sama, pemain ditandai, naik ke tujuan */
  for (const [dari, label, ke] of [["kerajaan", "Halte bus", "ueno"], ["otemachi", "Stasiun Tokyo 東京駅", "shibuya"], ["fuji", null, "nara"]]) {
    await pg.evaluate(async ([B, dari, label]) => { const { SCENES } = await import(B + "js/dunia.js"); DN.tutupDlg(); window.__duniaScene = null; DN.pergi(dari); window.__halte = SCENES[dari].titik.find(t => label ? t.label === label : /^(Halte|Stasiun)/.test(t.label)); }, [B, dari, label]);
    await pg.waitForSelector(".dn-muat"); if (dari === "kerajaan") { await pg.waitForTimeout(500); await foto("8kartu"); } await pg.waitForSelector(".dn-muat", { state: "detached" });
    await pg.evaluate(() => DN.kelas(window.__halte)); await pg.waitForSelector("#dn-awal .dna-pin.sini"); await pg.waitForTimeout(1500); await foto("9halte-" + dari);
    cek(await pg.locator("#dn-awal .dna-pin.sini").getAttribute("data-t") === dari && await pg.locator("#dn-awal [data-k], .dn-dlg-rute").count() === 0, "halte " + dari + ": peta yang sama, posisimu ditandai");
    await pg.evaluate((ke) => document.querySelector(`.dna-pin[data-t="${ke}"]`).click(), ke); await pg.waitForSelector(`.dna-masuk[data-ke="${ke}"]`); if (dari === "kerajaan") { await pg.waitForTimeout(900); await foto("9naik"); }
    await pg.click(`.dna-masuk[data-ke="${ke}"]`); await pg.waitForSelector(".dn-muat"); await pg.waitForSelector(".dn-muat", { state: "detached" });
    cek(await pg.evaluate(async ([B, ke]) => { const { SCENES } = await import(B + "js/dunia.js"); return document.querySelector(".dn-bar b").textContent === SCENES[ke].nama; }, [B, ke]), "naik dari " + dari + " sampai di " + ke);
  }
  /* akun gratis: hanya Sendagi, Haneda, dan pelabuhan + pulau SSW; yang lain membuka harga */
  const kunci = await pg.evaluate(async (B) => {
    const { SCENES } = await import(B + "js/dunia.js"), o = {}; let harga = 0; window.akunTerkunci = () => true; window.openPricing = () => harga++; window.toast = () => {};
    o.buka = ["kerajaan", "halaman", "kamar", "haneda", "bandara", "pelabuhan", ...Object.keys(SCENES).filter(k => k.startsWith("pulau-"))].filter(id => SCENES[id] && DN.berbayar(id)); o.tutup = ["sekolah", "aula", "kelas-n5", "shibuya", "harajuku", "fuji", "tokyotower", "taman1"].filter(id => !DN.berbayar(id));
    DN.pergi("shibuya"); o.harga = harga; o.di = document.querySelector(".dn-bar b").textContent; window.akunTerkunci = () => false; o.bayar = Object.keys(SCENES).filter(id => DN.berbayar(id)).length; return o;
  }, B);
  cek(!kunci.buka.length && !kunci.tutup.length && !kunci.bayar, "peta gratis dan berbayar benar " + JSON.stringify(kunci)); cek(kunci.harga === 1 && !/Shibuya/i.test(kunci.di), "peta terkunci membuka harga, pemain tetap di tempat");
  await pg.evaluate(() => { DN.tutupDlg(); DN.peta3d(); }); await pg.waitForSelector("#dn-awal .dna-pin"); await pg.click('[data-a="tutup"]');
  cek(await pg.locator("#dn-awal").count() === 0, "peta bisa dibuka lagi dan ditutup");
  await pg.evaluate(async () => { window.route = () => {}; window.__duniaScene = null; localStorage.setItem("shirose-dunia-tiba-selesai", "1"); const m = await import("/js/dunia.js"); document.body.innerHTML = await m.renderDunia(); DN.mulai(); });
  cek(await pg.locator("#dn-awal .dna-pin").count() === 24 && await pg.locator("#dn-stage, .dn-muat, [data-k]").count() === 0, "masuk lagi: langsung di peta, tidak memuat kamar");
  await pg.click('[data-a="tutup"]'); await pg.waitForSelector("#dn-stage"); await pg.waitForSelector(".dn-muat", { state: "detached" });
  cek(await pg.locator("#dn-awal").count() === 0, "tombol pulang membuka ruangan");
  await pg.close();
}
await br.close(); process.exit(gagal ? 1 : 0);
