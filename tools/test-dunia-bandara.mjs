// Kedatangan: dari dalam pesawat sampai pilihan tujuan (13 adegan), lalu lewati / ulang. Server: python3 -m http.server 8765. node tools/test-dunia-bandara.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8");
const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 } }), foto = async (n) => { if (G) { await pg.waitForTimeout(350); await pg.screenshot({ path: `${G}/${n}.png` }); } };
pg.on("pageerror", e => ok(false, "error halaman: " + e.message));
pg.on("console", m => { if (m.type() === "warning" && /kedatangan/.test(m.text())) ok(false, m.text()); });
pg.setDefaultTimeout(60000);
const buka = async (bersih) => {
  await pg.goto(B + "bio.html");
  await pg.evaluate(async ([B, css, bersih]) => {
    if (bersih) localStorage.clear(); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {};
    HTMLMediaElement.prototype.play = function () { setTimeout(() => this.onended?.(), 30); return Promise.resolve(); };
    window.m = await import(B + "js/dunia.js"); document.body.innerHTML = await m.renderDunia(); DN.mulai();
  }, [B, css, bersih]);
};
const simpanan = () => pg.evaluate(() => JSON.parse(localStorage.getItem("shirose-dunia-cerita")));
const adegan = (n) => pg.waitForSelector(`.tb[data-n="${n}"] .tb-panel :is(.tb-jp, .tb-tugas, .tb-catat) >> nth=0`);
const lanjut = () => pg.locator(".tb [data-lanjut]:enabled").click();
const ketuk = async (k) => { await pg.waitForSelector(`.tb-panggung [data-k="${k}"].tb-sentuh`); await pg.locator(`.tb-panggung [data-k="${k}"]`).dispatchEvent("click"); };
const jawab = async (t) => { const b = pg.locator(`.tb .tb-btn[data-j^="${t}"]:enabled`); await b.click(); await b.waitFor({ state: "detached" }).catch(() => {}); };
const ukuran = async (n) => { const l = await pg.evaluate(() => document.documentElement.scrollWidth); if (l > 390) ok(false, `${n}: halaman melebar ${l}px`); };

await buka(true);
/* 1. pesawat */
await adegan(1); ok(await pg.locator(".tb-kata button").count() >= 3, "adegan 1: dialog + kosakata, pemain baru langsung di pesawat"); await foto("01a-kabin"); await ukuran("kabin");
await lanjut(); await ketuk("sabuk"); await foto("01b-sabuk"); await ketuk("jendela"); await lanjut(); await foto("01c-aturan"); await lanjut(); await ketuk("tas"); await lanjut();
/* 2. lorong */
await adegan(2); await foto("02a-garbarata"); await lanjut();
for (const [i, benar] of ["kiri", "kanan", "kiri"].entries()) {
  await pg.waitForSelector('.tb-panggung [data-k="kiri"].tb-sentuh');
  if (!i) { await foto("02b-papan"); await pg.locator('.tb-panggung [data-k="kanan"]').dispatchEvent("click"); ok((await pg.textContent(".tb-salah")).includes("Bukan"), "adegan 2: papan salah ditolak"); }
  await pg.locator(`.tb-panggung [data-k="${benar}"]`).dispatchEvent("click"); await pg.waitForTimeout(900);
}
await lanjut();
/* 3. imigrasi */
await adegan(3); await foto("03a-antre"); await ketuk("garis"); await lanjut(); await foto("03b-loket");
await pg.locator('.tb-qr [data-n="税関"]').click(); await pg.locator('.tb-qr [data-n="入国審査"]').click(); await foto("03c-pindai");
await pg.evaluate(() => new Promise(r => { const t = setInterval(() => { if (Math.abs(parseFloat(document.querySelector(".tb-pindai span").style.left) - 50) < 12) { clearInterval(t); document.querySelector("[data-kazasu]").click(); r(); } }, 5); }));
await jawab("はい、どうぞ"); await pg.waitForSelector(".tb-jari"); await foto("03d-jari"); await pg.dispatchEvent(".tb-jari", "pointerdown"); await ketuk("kamera");
await jawab("働"); await jawab("五年"); await lanjut();
/* 4. kartu */
await adegan(4); await foto("04a-mesin"); await ketuk("mesin"); await pg.waitForSelector("[data-kolom]"); await foto("04b-kartu");
ok((await pg.textContent(".tb-krt")).includes("みほん"), "adegan 4: kartu contoh diberi tanda みほん");
for (let i = 0; i < 4; i++) await pg.click(`[data-kolom="${i}"]`);
await foto("04c-arti"); await lanjut(); await lanjut();
/* 5. bagasi */
await adegan(5); await foto("05a-ban");
const mau = await pg.evaluate(() => { const t = document.querySelector(".tb-panel .tb-spk").dataset.jp; return `${t.includes("青") ? "青" : "赤"}-${t.includes("大") ? 1 : 0}-${t.includes("リボン") ? "リボン" : "シール"}`; });
await pg.locator(`.tb-koper:not([data-ciri="${mau}"])`).first().dispatchEvent("click"); ok((await pg.textContent(".tb-salah")).includes("Itu bagasi"), "adegan 5: koper orang lain ditolak");
await pg.locator(`.tb-koper[data-ciri="${mau}"]`).dispatchEvent("click"); await pg.waitForSelector(".tb [data-lanjut]"); await foto("05b-troli"); await lanjut();
/* 6. bea cukai */
await adegan(6); await foto("06a-cukai"); await jawab("いいえ"); await ketuk("tas"); await pg.click('.tb-isian [data-x="0"] >> nth=0'); await foto("06b-isi"); await pg.click('.tb-isian [data-x="1"]'); await lanjut(); await lanjut();
/* 7. dijemput */
await adegan(7); await foto("07a-jemput"); await ketuk("nisa"); await foto("07b-nisa"); await jawab("はじめまして"); await jawab("ありがとう"); await lanjut();
/* 8. mobil */
await adegan(8); ok((await simpanan()).a === 8, "kemajuan tersimpan");
for (let i = 0; i < 5; i++) { if (!i) await ketuk("sabuk"); await pg.waitForSelector(`.tb-tugas:has-text("${i ? `${i + 1}/5` : "✓"}")`); await foto("08-mobil" + (i + 1)); await lanjut(); }
/* 9. Sendagi */
const coach = (n) => pg.waitForSelector(`.tb-coach header:has-text("${n}/13")`);
await coach(9); await pg.waitForSelector('[data-ok="turun"]'); await foto("09a-turun"); await pg.click('[data-ok="turun"]');
await pg.waitForSelector('[data-ok="masuk"]'); await foto("09b-rumah"); await pg.click('[data-ok="masuk"]');
const kamar = async (t) => { await pg.locator(`#dn-dlg [data-t^="${t}"]`).click(); await pg.waitForFunction(t => !document.querySelector(`#dn-dlg [data-t^="${t}"]`), t); };
await pg.waitForSelector("#dn-dlg [data-t]"); await foto("09c-kamar");
await pg.evaluate(() => DN.tutupDlg()); await pg.click('.tb-coach [data-ok="buka"]'); ok(await pg.isVisible("#dn-dlg [data-t]"), "adegan 9: kotak yang tertutup bisa dibuka lagi");
for (const t of ["お世話", "はい、わかりました", "ありがとう"]) await kamar(t);
await pg.click('#dn-dlg [data-i="1"]'); await kamar("はい、わかりました"); await foto("09d-tur"); await pg.click("#dn-dlg [data-lanjut]");
/* 10. tombol */
await coach(10);
for (const [i, sel] of ["jalan", "#dn-act button", ".dn-belajar", "#dn-imr button", "#dn-imr .dn-tg", ".dn-hp", ".dn-selfie", "#dn-mini"].entries()) {
  await pg.waitForSelector(`.tb-coach small:has-text("(${i + 1}/8)")`); await pg.waitForTimeout(250); await foto("10-" + (i + 1));
  if (sel === "jalan") { await pg.keyboard.down("ArrowLeft"); await pg.waitForTimeout(700); await pg.keyboard.up("ArrowLeft"); }
  else await pg.locator(sel).first().click();   // tanpa force: tombolnya harus benar-benar bisa ditekan, tidak tertutup kartu
  await pg.waitForSelector('[data-ok="lanjut"]'); await foto(`10-${i + 1}b`); await pg.click('[data-ok="lanjut"]');
}
/* 11. tempat */
await pg.waitForSelector('.tb-peta:has-text("11/13")'); await pg.waitForTimeout(1300); await foto("11a-kota"); await pg.click(".tb-peta .tb-panel .tb-btn");
for (let i = 0; i < 9; i++) { await pg.waitForSelector(`.tb-peta .tb-tugas small:has-text("(${i + 1}/9)")`); await pg.waitForTimeout(1200); await foto("11-" + (i + 1)); await pg.click(".tb-peta .tb-panel .tb-btn"); }
await pg.waitForSelector('.tb-peta .tb-btn:has-text("pindah")'); await pg.click(".tb-peta .tb-panel .tb-btn");
/* 12. pindah tempat */
await pg.waitForSelector(".tb-peta [data-k]"); await foto("12a-pilih"); await pg.click('.tb-peta [data-k="sudou"]');
await pg.waitForSelector('.tb-coach [data-ok="pulang"]'); await foto("12b-sampai"); ok((await pg.textContent(".dn-bar b")).includes("Sudou"), "adegan 12: benar-benar sampai di Sudou");
await pg.click('[data-ok="pulang"]');
/* 13. tujuan */
await coach(13); await pg.waitForSelector(`#dn-dlg [onclick="DN.tujuanPilih('kerja')"]`); await foto("13a-tujuan");
ok(await pg.locator(`#dn-dlg [onclick^="DN.tujuanPilih"]`).count() === 4, "empat pilihan tujuan di akhir");
await pg.click(`#dn-dlg [onclick="DN.tujuanPilih('kerja')"]`); await foto("13b-jawab");
const s = await simpanan(); ok(s.s === 1 && s.l.length === 13, "cerita tamat, 13 adegan tercatat " + JSON.stringify(s));
await pg.click(`#dn-dlg [onclick="DN.tujuanKe('kerja')"]`); await foto("13c-komik"); await pg.click("#km-x"); await pg.waitForFunction(() => document.querySelector(".dn-bar b")?.textContent === "Dunia King SSW"); ok(true, "Lewati cutscene tetap mengantar ke pelabuhan");
/* buku kosakata & ulang satu adegan */
await pg.waitForSelector(".dn-muat", { state: "detached" }); await pg.evaluate(() => DN.menu()); await pg.click('button:has-text("Kosakata kedatangan")'); await foto("14-buku");
ok(await pg.locator(".tb-buku h4").count() === 13, "buku kosakata memuat 13 adegan"); await pg.click('.tb-buku [data-u="5"]'); await adegan(5); await pg.click(".tb [data-lewat]"); await pg.waitForSelector(".tb", { state: "detached" });
ok((await simpanan()).s === 1, "mengulang satu adegan tidak mengulang cerita");
/* muat ulang: tidak mengulang cerita, tidak bertanya tujuan di awal */
await buka(false); await pg.waitForSelector("#dn-awal .dna-pin");
ok(await pg.locator(".tb, #dn-awal [data-k]").count() === 0, "masuk lagi: langsung peta, tanpa cerita dan tanpa pertanyaan");
/* pemain baru menekan Lewati di tiap adegan, dan kemajuan dipulihkan setelah muat ulang */
await buka(true); await adegan(1); await pg.click(".tb [data-lewat]"); await adegan(2); await pg.click(".tb [data-lewat]"); await adegan(3);
await buka(false); await adegan(3); ok(true, "muat ulang melanjutkan di adegan 3");
for (let n = 4; n <= 8; n++) { await pg.click(".tb [data-lewat]"); await adegan(n); }
await pg.click(".tb [data-lewat]"); await coach(9);
for (let n = 10; n <= 13; n++) { await pg.click(":is(.tb-coach, .tb-peta) [data-lewat]"); await pg.waitForSelector(`:is(.tb-coach header, .tb-peta .tb-atas):has-text("${n}/13")`); await pg.waitForTimeout(600); }
await pg.click(".tb-coach [data-lewat]"); await pg.waitForTimeout(500);
ok((await simpanan()).s === 1 && await pg.locator(".tb, .tb-coach, #dn-dlg").count() === 0, "Lewati semua adegan: tamat, layar bersih");
/* pemain lama (sudah pernah memilih tujuan): tetap melihat cerita, bisa melewati semuanya, romaji bisa dimatikan */
await pg.evaluate(() => { localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "kerja"); localStorage.setItem("shirose-dunia-tiba-tawar", "1"); });
await buka(false); await adegan(1); await pg.waitForSelector(".tb .tb-semua");
ok(await pg.isVisible(".tb-panel .tb-roma") && (await pg.textContent(".tb-panel .tb-roma")).startsWith("Mamonaku"), "pemain lama melihat cerita, ada romaji");
await pg.click(".tb [data-roma]"); ok(!await pg.isVisible(".tb-panel .tb-roma"), "romaji bisa dimatikan"); await pg.click(".tb [data-roma]"); await foto("15-lama");
await pg.click(".tb .tb-semua"); await pg.waitForSelector(".tb", { state: "detached" }); await pg.waitForSelector("#dn-stage");
ok((await simpanan()).s === 1 && await pg.locator(".tb, .tb-coach").count() === 0, "lewati semua: tamat");
await buka(true); await adegan(1); ok(await pg.locator(".tb .tb-semua").count() === 0, "pemain baru tidak punya tombol lewati semua");
await br.close(); process.exit(gagal ? 1 : 0);
