// HP, misi bercerita, tetangga yang ingat, kerja, keluarga, buku harian, suara, simpan ke akun. Server: python3 -m http.server 8765. node tools/test-dunia-hati.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8");
const br = await chromium.launch();
for (const [nama, viewport] of [["hp", { width: 390, height: 844 }], ["laptop", { width: 1280, height: 720 }]]) {
  const pg = await br.newPage({ viewport }); pg.on("pageerror", e => ok(false, nama + " " + e.message)); await pg.goto(B + "bio.html");
  await pg.evaluate(async ([B, css]) => {
    localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {}; window.speakJP = () => {};
    HTMLMediaElement.prototype.play = function () { setTimeout(() => this.onended?.(), 30); return Promise.resolve(); };
    window.SpeechRecognition = class { abort() {} start() { setTimeout(() => this.onresult({ results: [[{ transcript: window.dengar }]] }), 30); } };
    const kode = await (await fetch(B + "js/dunia.js")).text(), v = (f) => B + "js/" + kode.match(new RegExp(f + "\\.js\\?v=\\w+"))[0];
    window.m = await import(B + "js/dunia.js"); window.h = await import(v("dunia-hati"));
    document.body.innerHTML = await m.renderDunia(); await localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); DN.tutupAwal();
  }, [B, css]);
  const muat = () => pg.waitForSelector(".dn-muat", { state: "detached", timeout: 60000 });
  await muat();
  const teks = () => pg.evaluate(() => document.getElementById("dn-dlg")?.textContent || "");

  if (nama === "hp") {
    const d = await pg.evaluate(async () => {
      const s = h.baca(); h.catatKe(s, "tidur"); const sebelum = h.progres(s).map(p => p.ada).join();   // sebelum cerita ditonton tidak dihitung
      h.mulaiMisi(s); const belum = h.catatKe(s, "sapa"), akhir = h.catatKe(s, "tidur"), tunggu = s.misi, tamat = h.tamatMisi(s);
      let server = null, rusak = false; const fb = { uid: () => "a", muat: async () => { if (rusak) throw new Error("putus"); return server; }, simpan: async (x) => { server = x; } };
      localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); localStorage.setItem("shirose-dunia-tujuan", "kerja"); const r1 = await h.sinkron(fb);
      localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); const r2 = await h.sinkron(fb), balik = localStorage.getItem("shirose-dunia-tujuan");
      rusak = true; localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); const r3 = await h.sinkron(fb).catch(() => "gagal"), aman = server.isi["shirose-dunia-tujuan"];
      rusak = false; await h.sinkron(fb); const lain = { uid: () => "b", muat: async () => null, simpan: async (x) => { window.bocor = x; } }; const r4 = await h.sinkron(lain);
      const sisa = localStorage.getItem("shirose-dunia-tujuan"); localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup");
      return { sebelum, belum, akhir: akhir?.id, tunggu, tamat: tamat?.id, misi: s.misi, jumlah: h.MISI.length, rapi: h.MISI.every(m => m.buka.length && m.tutup.length && m.tugas.length && m.hadiah > 0), r1, r2, balik, r3, aman, r4, sisa, bocor: window.bocor || null,
        c: [h.cocok([["はい、三円です。", "はい、さんえんです。"], ["あちらです。", "あちらです。"]], ["はい さんえんです"]), h.cocok([["あちらです。", "あちらです。"]], ["おはよう"])] };
    });
    ok(d.sebelum === "0,0" && d.belum === null && d.akhir === "haneda", "tugas misi dihitung sesudah cerita pembuka, lengkap hanya bila semua selesai");
    ok(d.tunggu === 0 && d.tamat === "haneda" && d.misi === 1, "misi tamat sesudah cerita penutup ditonton");
    ok(d.jumlah >= 14 && d.rapi, "misi bercerita: " + d.jumlah);
    ok(d.r1 === "kirim" && d.r2 === "ambil" && d.balik === "kerja", "progres naik ke akun dan turun lagi di perangkat baru");
    ok(d.r3 === "gagal" && d.aman === "kerja", "server gagal dibaca: data akun tidak ditimpa");
    ok(d.sisa === null && d.bocor === null, "ganti akun: progres akun lama tidak ikut");
    ok(d.c[0] === 0 && d.c[1] === -1, "pencocokan suara " + d.c);
  }

  ok(await pg.isVisible(".dn-hp"), nama + ": tombol HP ada");
  ok(await pg.evaluate(() => /^(dingin|semi|panas|gugur)$/.test(document.getElementById("dn-root").dataset.musim)), nama + ": warna ikut musim");
  await pg.click(".dn-hp"); ok((await teks()).includes("Misi 1/") && await pg.isVisible("#dn-dlg .dn-cerita"), "HP menampilkan misi"); if (G) await pg.screenshot({ path: `${G}/hp-${nama}.png` });
  const sapa = await pg.evaluate(() => { DN.tutupDlg(); DN.bicara("kasir"); const a = document.querySelector(".dn-akrab")?.textContent; DN.tutupDlg(); DN.bicara("kasir"); return [a, h.baca().hit.sapa, h.baca().akrab.kasir.n]; });
  ok(sapa[0]?.includes("Baru kenal") && sapa[1] === 1 && sapa[2] === 1, "sapa dihitung sekali sehari, keakraban tampil");

  // ngobrol: balon kata, kamera mendekat, berhadapan
  await pg.evaluate(() => { DN.tutupDlg(); const w = document.querySelector(".dn-warga[data-n]"); window.__n = w.dataset.n; DN.bicara(w.dataset.n); DN.ngobrol(w.dataset.n); });
  await pg.waitForTimeout(1400);
  const z = await pg.evaluate(() => { const st = document.getElementById("dn-stage"), a = st.querySelector(`.dn-warga[data-n="${__n}"]`).getBoundingClientRect(), b = document.getElementById("dn-me").getBoundingClientRect(); return { balon: !!document.querySelector(".dn-ngobrol"), zoom: /scale/.test(st.style.transform), tampak: getComputedStyle(document.getElementById("dn-me")).visibility, jarak: Math.abs(a.x - b.x), lebar: innerWidth, tinggi: Math.round(a.height), atas: Math.min(a.top, b.top) }; });
  ok(z.balon && z.zoom && z.tampak === "visible" && z.jarak < z.lebar * .6 && z.tinggi > 70 && z.atas > 0, nama + ": ngobrol pakai balon, kamera mendekat " + JSON.stringify(z));
  if (G) await pg.screenshot({ path: `${G}/ngobrol-${nama}.png` });
  ok(await pg.evaluate(() => { DN.tutupDlg(); return !document.querySelector(".dn-hadap") && !/scale/.test(document.getElementById("dn-stage").style.transform); }), nama + ": selesai ngobrol kamera kembali");
  if (G) for (const [f, x] of [["telepon", "telepon"], ["chat", "chat"], ["beranda", "hp"]]) { await pg.evaluate((x) => DN[x](), x); await pg.waitForTimeout(700); await pg.screenshot({ path: `${G}/${f}-${nama}.png` }); }

  await pg.evaluate(() => { DN.tutupDlg(); DN.kerja(); }); await pg.waitForSelector("text=Shift 1/5", { timeout: 60000 });
  ok(/konbini|Konbini|Mart/.test(await pg.locator(".dn-bar b").textContent()), nama + ": kerja membawa ke konbini");
  if (G) await pg.screenshot({ path: `${G}/shift-${nama}.png` });
  for (let n = 1; n <= 5; n++) {
    await pg.waitForSelector(`text=Shift ${n}/5`); const benar = await pg.evaluate(() => h.SHIFT.find(q => document.querySelector("#dn-dlg .dn-jp").textContent.includes(q[1]) || document.querySelector("#dn-dlg .dn-arti").textContent === q[1])[2]);
    if (n === 1) { await pg.evaluate((b) => { window.dengar = b.replace(/\[[^\]]*\]/g, ""); }, benar); await pg.click(".dn-mik"); }
    else await pg.evaluate((b) => { const p = b.replace(/\[[^\]]*\]/g, ""); [...document.querySelectorAll("#dn-dlg .dn-jwb .btn")].find(x => { const c = x.cloneNode(true); c.querySelectorAll("rt").forEach(r => r.remove()); return c.textContent.trim() === p; }).click(); }, benar);
    await pg.waitForSelector("text=⭕");
  }
  await pg.waitForSelector("text=Uang shift"); const k = await pg.evaluate(() => [JSON.parse(localStorage["shirose-dunia-dompet"]).yen, h.baca().hit.kerja]);
  ok(k[0] === 11000 && k[1] === 1, "shift 5/5 (jawaban pertama lewat suara) dibayar " + k);

  const u = await pg.evaluate(() => { DN.telepon(); document.querySelector("#dn-dlg .dn-jwb .btn").click(); DN.kirimUang(3000); DN.chat(); document.querySelector("#dn-dlg .dn-jwb .btn").click(); const s = h.baca(); return [s.hit.telepon, s.kirim, s.hit.chat, JSON.parse(localStorage["shirose-dunia-dompet"]).yen]; });
  ok(u.join() === "1,3000,1,8000", "telepon, kirim uang, chat " + u);
  await pg.evaluate(() => { DN.tutupDlg(); for (let i = 0; i < 6; i++) { DN.kata(i); DN.tutupDlg(); } DN.harian(); });
  ok((await teks()).includes("6 kata"), "buku harian mencatat kata"); if (G) await pg.screenshot({ path: `${G}/harian-${nama}.png` });
  await pg.evaluate(() => DN.tes());
  for (let n = 1; n <= 5; n++) {
    await pg.waitForSelector(`text=📝 ${n}/5`);
    await pg.evaluate(() => { const c = document.querySelector("#dn-dlg .dn-jp").cloneNode(true); c.querySelectorAll("rt").forEach(r => r.remove()); const x = Object.entries(h.baca().kata).find(([k]) => k === c.textContent)[1].arti; [...document.querySelectorAll("#dn-dlg .dn-jwb .btn")].find(b => b.textContent === x).click(); });
  }
  await pg.waitForSelector("text=Lulus"); ok(await pg.evaluate(() => h.baca().hit.ujian === 1), "tes kecil lulus 5/5");
  ok(await pg.evaluate(() => { DN.kejadian(0); document.querySelector("#dn-dlg .dn-jwb .btn").click(); return JSON.parse(localStorage["shirose-dunia-dompet"]).yen === 7500; }), "kejadian hujan: beli payung ¥500");
  // misi bercerita utuh: cutscene pembuka → tugas → cutscene penutup + hadiah
  const tonton = async () => {
    await pg.click("#dn-dlg .dn-cerita"); await pg.waitForSelector("#kj .kj-lanjut", { timeout: 60000 });
    const melebar = await pg.evaluate(() => document.querySelector("#kj .kj-panel").scrollWidth > innerWidth);
    for (let n = 0; n < 12 && await pg.$("#kj .kj-lanjut"); n++) { await pg.evaluate(() => document.querySelector("#kj .kj-lanjut")?.click()); await pg.waitForTimeout(150); }
    await pg.waitForSelector("#kj", { state: "detached" }); return !melebar;
  };
  await pg.evaluate(() => { localStorage.removeItem("shirose-dunia-hati"); DN.tutupDlg(); DN.hp(); });
  const a = await tonton(); ok(a && await pg.evaluate(() => h.baca().mulai === 1), nama + ": cerita pembuka diputar sampai habis");
  ok((await teks()).includes("Tidur di kamarmu"), nama + ": daftar tugas tampil"); if (G) await pg.screenshot({ path: `${G}/misi-${nama}.png` });
  const uang = await pg.evaluate(() => DN.dompet());
  await pg.evaluate(() => { DN.tutupDlg(); DN.catat("sapa"); DN.catat("tidur"); DN.hp(); });
  await tonton(); ok(await pg.evaluate((u) => h.baca().misi === 1 && DN.dompet() === u + 3000, uang), nama + ": cerita penutup memberi hadiah");
  ok((await teks()).includes("Misi 2/"), nama + ": lanjut ke misi berikutnya");
  // misi urusan: tombol "Pergi" membuka urusan kantor kelurahan; selesai → tugas tercentang
  await tonton(); await pg.click("#dn-dlg .dn-pergi"); await pg.waitForFunction(() => /Kantor kelurahan/.test(document.querySelector("#dn-dlg")?.textContent || ""));
  for (let n = 0; n < 90 && !await pg.evaluate(() => h.tuntas(h.baca())); n++) {
    await pg.evaluate(() => { const d = document.querySelector("#dn-dlg"); if (!d) return; const pgl = d.querySelector("#dn-kota-pgl");
      if (pgl) { const ku = d.querySelector(".dn-dapat ~ p b")?.textContent; if (ku && pgl.textContent.includes(ku)) d.querySelector("#dn-kota-pgl ~ .btn").click(); } else d.querySelector('.dn-jwb .btn[data-i="0"]:not([disabled])')?.click(); });
    await pg.waitForTimeout(600);
  }
  ok(await pg.evaluate(() => h.tuntas(h.baca())), nama + ": urusan di dunia menuntaskan tugas misi");
  // lamar di HP → menunggu → ditelepon → interview (gagal, lalu lulus) → baru bisa kerja
  const kerja = () => pg.evaluate(() => JSON.parse(localStorage["shirose-kerja"] || "{}").kafe);
  await pg.evaluate(() => { localStorage.removeItem("shirose-kerja"); DN.tutupDlg(); DN.lowongan(); });
  ok((await teks()).includes("menyeduh kopi") && !(await teks()).includes("Shift harian"), nama + ": daftar lowongan menjelaskan kerjaannya, shift harian belum ada");
  if (G) await pg.screenshot({ path: `${G}/lowongan-${nama}.png` });
  await pg.evaluate(() => DN.lamar("kafe")); if (G) await pg.screenshot({ path: `${G}/lamar-${nama}.png` });
  await pg.click("#dn-dlg >> text=Daftar / lamar");
  const r = await kerja(); ok(r.panggil - r.lamar >= 120000 && r.panggil - r.lamar <= 180000 && !r.diterima && (await teks()).includes("Lamaran terkirim"), nama + ": lamaran tersimpan, telepon 2-3 menit lagi");
  await pg.evaluate(() => { DN.interview("kafe"); }); ok(!await pg.$(".dn-ngobrol"), nama + ": belum ditelepon, interview tidak bisa dipanggil");
  await pg.evaluate(() => { DN.tutupDlg(); const s = JSON.parse(localStorage["shirose-kerja"]); s.kafe.panggil = Date.now() - 1; localStorage["shirose-kerja"] = JSON.stringify(s); });
  await pg.waitForSelector("#dn-dlg >> text=panggilan interview", { timeout: 15000 });
  ok((await pg.textContent(".dn-hp:not(.dn-lowong)")).includes("🔔"), nama + ": telepon masuk, HP bertanda"); await pg.waitForTimeout(700); if (G) await pg.screenshot({ path: `${G}/panggilan-${nama}.png` });
  await pg.click("#dn-dlg >> text=berangkat"); await muat(); await pg.waitForSelector(".dn-ngobrol .dn-jwb");
  const polos = (x) => x.replace(/\[[^\]]*\]/g, "");
  const jalani = async (benar, foto) => {
    const B5 = ["失礼[しつれい]します。", "と申[もう]します", "日本語[にほんご]を使[つか]って", "三日[みっか]", "大好[だいす]き"].map(polos);
    for (let n = 1; n <= 5; n++) {
      await pg.waitForSelector(`text=Pertanyaan ${n}/5`);
      if (foto && n === 3) { await pg.waitForTimeout(1200); await pg.screenshot({ path: foto }); }
      await pg.evaluate(([kunci, benar]) => { const b = [...document.querySelectorAll(".dn-ngobrol .dn-jwb .btn:not(.dn-mik)")].find(x => { const c = x.cloneNode(true); c.querySelectorAll("rt").forEach(r => r.remove()); return c.textContent.includes(kunci) === benar; }); b.click(); }, [B5[n - 1], benar]);
    }
    await pg.waitForSelector(benar ? "text=Lulus, kamu diterima" : "text=Belum lulus");
  };
  await jalani(false); ok(!(await kerja()).diterima, nama + ": interview gagal tidak diterima");
  await pg.click("#dn-dlg >> text=Coba interview lagi"); await jalani(true, G && `${G}/interview-${nama}.png`);
  ok((await kerja()).diterima === 1, nama + ": lulus interview = diterima"); if (G) await pg.screenshot({ path: `${G}/lulus-${nama}.png` });
  await pg.click("#dn-dlg >> text=Mulai shift pertama"); await pg.waitForSelector('#kj [data-h="1"]', { timeout: 60000 });
  await pg.click("#kj .kj-x");
  await pg.evaluate(() => { localStorage["shirose-kerja"] = JSON.stringify({ ramen: { hari: 1, bintang: { 1: 3 } } }); DN.lamar("ramen"); });
  await pg.waitForSelector('#kj [data-h="2"]:not([disabled])', { timeout: 60000 }); ok(true, nama + ": pemain lama langsung bisa kerja tanpa interview");
  await pg.click("#kj .kj-x");
  await pg.close();
}
await br.close(); console.log(gagal ? `GAGAL ${gagal}` : "SEMUA LOLOS"); process.exit(gagal ? 1 : 0);
