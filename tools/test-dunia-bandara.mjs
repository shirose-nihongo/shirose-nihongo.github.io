// Baru tiba di Haneda: kelima langkah dimainkan sampai kamar di Sendagi. Server: python3 -m http.server 8765. node tools/test-dunia-bandara.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8"), br = await chromium.launch();
await Promise.all([["hp", { width: 390, height: 844 }], ["laptop", { width: 1280, height: 720 }]].map(async ([nama, viewport]) => {
  const pg = await br.newPage({ viewport }), cek = (y, n) => ok(y, nama + ": " + n), foto = (n) => G && pg.screenshot({ path: `${G}/${nama}-${n}.png` });
  pg.on("pageerror", e => cek(false, e.message)); await pg.goto(B + "bio.html"); pg.setDefaultTimeout(20000);
  await pg.evaluate(async ([B, css]) => {
    localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {}; window.klip = [];
    HTMLMediaElement.prototype.play = function () { klip.push(this.src.split("/").pop().replace(/\.mp3.*/, "")); setTimeout(() => this.onended?.(), 30); return Promise.resolve(); };
    window.m = await import(B + "js/dunia.js"); document.body.innerHTML = await m.renderDunia(); DN.mulai(); DN.tutupAwal();
  }, [B, css]);
  const siap = () => pg.waitForSelector(".dn-muat", { state: "detached", timeout: 60000 }), isi = () => pg.textContent("#dn-dlg"), tekan = (s) => pg.locator(s).first().click({ force: true });
  const jawab = async (t) => { await pg.locator(`#dn-dlg [data-t^="${t}"]`).click(); await pg.waitForFunction(t => !document.querySelector(`#dn-dlg [data-t^="${t}"]`), t); };
  await siap(); cek(await pg.isVisible(".dn-tawar"), "pemain baru ditawari mulai dari bandara"); await foto("tawar");
  await tekan(".dn-tawar .btn"); await siap(); cek((await pg.textContent(".dn-misi")).includes("1/5"), "petunjuk langkah pertama"); await foto("lobi");
  await pg.evaluate(() => DN.bandara(3)); cek((await isi()).includes("Selesaikan dulu"), "langkah berikutnya belum bisa dilewati");
  // jalan kaki ke tiap titik lewat tombol petunjuk
  const datang = async () => { await pg.evaluate(() => DN.keLangkah()); await pg.waitForFunction(() => document.querySelector("#dn-act .btn, #dn-act button"), null, { timeout: 25000 }); };
  const pindai = async (mau) => {
    await tekan(`.dn-qr3 button:not([data-n^="${mau}"])`); cek((await isi()).includes("違"), "kode QR salah ditolak");
    await tekan(`.dn-qr3 [data-n^="${mau}"]`);
    await pg.evaluate(() => new Promise(r => { const t = setInterval(() => { if (Math.abs(parseFloat(document.querySelector(".dn-pindai span").style.left) - 50) < 12) { clearInterval(t); document.querySelector("#dn-dlg .btn").click(); r(); } }, 5); }));
    await pg.waitForSelector(".dn-pindai", { state: "detached" });
  };
  await datang(); await pg.evaluate(() => DN.bandara(0)); await foto("qr"); await pindai("入国審査"); cek((await isi()).includes("QR diterima"), "QR imigrasi diterima");
  await pg.evaluate(() => DN.tutupDlg()); await datang(); await pg.evaluate(() => DN.bandara(1));
  await jawab("はい、どうぞ。"); await tekan('#dn-dlg [data-b="0"]'); cek((await isi()).includes("もう一度"), "jawaban keliru: petugas bertanya lagi"); await foto("imigrasi");
  await jawab("働くために"); await jawab("五年"); await foto("jari");
  await pg.dispatchEvent(".dn-jari", "pointerdown"); await pg.waitForSelector(".dn-krt"); cek((await isi()).includes("在留"), "sidik jari ditahan sampai penuh → kartu izin tinggal"); await foto("kartu");
  await pg.evaluate(() => DN.tutupDlg()); await datang(); await pg.evaluate(() => DN.bandara(2)); await foto("bagasi");
  const mau = await pg.evaluate(() => { const t = document.getElementById("dn-dlg").textContent, w = { 青: "biru", 赤: "merah", 黄: "kuning", 緑: "hijau" }; return Object.entries(w).find(([k]) => t.includes(k))[1] + (/大/.test(t) ? 1 : 0); });
  await pg.evaluate(k => [...document.querySelectorAll(".dn-bgs button")].find(b => b.dataset.k !== k).click(), mau); cek((await isi()).includes("他"), "koper orang lain ditolak");
  await pg.evaluate(k => document.querySelector(`.dn-bgs [data-k="${k}"]`).click(), mau); cek((await isi()).includes("Ketemu"), "koper yang benar ditemukan dari petunjuknya");
  await pg.evaluate(() => DN.tutupDlg()); await datang(); await pg.evaluate(() => DN.bandara(3)); await pindai("税関"); await jawab("いいえ、ありません。"); await foto("koper");
  await tekan('.dn-isi [data-x="0"]'); await tekan('.dn-isi [data-x="1"]'); await tekan("#dn-dlg .btn"); cek((await isi()).includes("ようこそ"), "bea cukai lolos");
  await pg.evaluate(() => DN.tutupDlg()); await datang(); await foto("penjemput"); await pg.evaluate(() => DN.bandara(4));
  await jawab("はじめまして"); await jawab("ありがとう"); await jawab("はい、お願いします");
  for (let i = 0; i < 3; i++) {
    await pg.waitForSelector(".dn-naik .btn:enabled"); await pg.waitForTimeout(2500);
    const k = await pg.evaluate(() => { const m = document.querySelector(".dn-naik-p img").getBoundingClientRect(); return { x: (m.left + m.width / 2) / innerWidth, y: m.top / innerHeight, b: document.querySelector(".dn-naik .dn-dlg").getBoundingClientRect().bottom / innerHeight, w: m.width, muat: document.querySelector(".dn-naik-p img").naturalWidth }; });
    cek(k.muat && k.x > .3 && k.x < .7 && k.y > k.b && k.y < .95, `mobil tampak di layar, perjalanan ${i + 1}: ` + JSON.stringify(k)); await foto("naik" + i); await pg.evaluate(() => document.querySelector(".dn-naik .btn").click());
    await pg.waitForFunction(() => !document.querySelector(".dn-naik .btn:disabled"));
  }
  await siap(); await pg.waitForSelector("#dn-dlg"); await foto("kamar");
  for (const t of ["お世話", "はい、わかりました", "ありがとう", "はい、お願いします"]) await jawab(t);
  cek((await isi()).includes("ただいま") && (await pg.textContent(".dn-bar b")) === "Kamar kamu", "sampai di kamar Sendagi"); await foto("tiba");
  await tekan('#dn-dlg [data-i="0"]'); await jawab("はい、気をつけます"); cek((await isi()).includes("✓"), "keliling kamar: benda yang sudah dijelaskan diberi tanda");
  await tekan("#dn-dlg [data-lanjut]"); await foto("tujuan"); await tekan(`#dn-dlg [onclick="DN.tujuanPilih('kerja')"]`);
  cek(await pg.evaluate(() => localStorage.getItem("shirose-dunia-tujuan")) === "kerja", "tujuan pemain disimpan");
  await tekan(`#dn-dlg [onclick="DN.tujuanKe('kerja')"]`); await siap(); cek((await pg.textContent(".dn-bar b")) === "Dunia King SSW", "tujuan kerja SSW: diantar ke pelabuhan");
  await pg.evaluate(() => { DN.tutupDlg(); DN.pergi("bandara"); }); await siap(); cek((await pg.textContent(".dn-misi")).includes("1/5"), "bisa diulang dari awal");
  await pg.close();
}));
await br.close(); process.exit(gagal ? 1 : 0);
