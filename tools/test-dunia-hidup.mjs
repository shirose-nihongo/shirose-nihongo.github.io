// Mode Immerse, obrolan tiap NPC, dan belanja di konbini/kafe. Server: python3 -m http.server 8765. node tools/test-dunia-hidup.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
// jawab pertanyaan kasir (kartu poin, hangatkan, kantong, sumpit, cara bayar, struk) sampai `sampai` muncul
async function kasir(pg, sampai) {
  for (let n = 0; n < 30 && !await pg.locator(sampai).count(); n++) {
    const b = pg.locator("#dn-dlg .dn-jwb .btn");
    if (await b.count()) { const suka = b.filter({ hasText: /袋はいりません|持ち帰り|現金/ }); await (await suka.count() ? suka : b).first().evaluate(e => e.click()); }
    await pg.waitForTimeout(700);
  }
}
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = ["../css/dunia.css"].map(f => fs.readFileSync(new URL(f, import.meta.url), "utf8")).join("\n");
const br = await chromium.launch();
for (const [nama, viewport] of [["hp", { width: 390, height: 844 }], ["laptop", { width: 1280, height: 720 }]]) {
  const pg = await br.newPage({ viewport }); pg.on("pageerror", e => ok(false, nama + " " + e.message)); await pg.goto(B + "bio.html");
  await pg.evaluate(async ([B, css]) => {
    localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {}; window.klip = []; window.dibaca = []; window.speakJP = (t) => dibaca.push(t);
    HTMLMediaElement.prototype.play = function () { klip.push(this.src.split("/").pop().replace(/\.mp3.*/, "")); setTimeout(() => this.onended?.(), 30); return Promise.resolve(); };
    const kode = await (await fetch(B + "js/dunia.js")).text(), v = (f) => B + "js/" + kode.match(new RegExp(f + "\\.js\\?v=\\w+"))[0];
    window.m = await import(B + "js/dunia.js"); window.bl = await import(v("dunia-belanja")); window.hd = await import(v("dunia-hidup")); window.np = await import(v("dunia-npc")); window.su = await import(v("dunia-suara"));
    window.ck = await import(B + "js/" + (await (await fetch(v("dunia-hidup"))).text()).match(/dunia-cakap\.js\?v=\w+/)[0]);
    document.body.innerHTML = await m.renderDunia(); DN.mulai(); DN.tutupAwal();
  }, [B, css]);
  await pg.waitForSelector(".dn-muat", { state: "detached", timeout: 60000 });
  if (nama === "hp") {
    const d = await pg.evaluate(async () => {
      const polos = (s) => s.replace(/\[[^\]]*\]/g, ""), perlu = new Set(), n = Object.keys(np.NPC).filter(i => !ck.CAKAP[i]), buka = Object.values(ck.CAKAP).flatMap(t => t.map(x => x[0]));
      for (const [id, t] of Object.entries(ck.CAKAP)) t.forEach((x, i) => { perlu.add(`n-${id}-${i}`); x[2].forEach((j, q) => { perlu.add(`n-${id}-${i}${"ab"[q]}`); for (const s of "cw") perlu.add(su.kunci(polos(j[0])) + "-" + s); }); });
      for (const a of Object.values(ck.SUASANA)) for (const [j] of a) for (const s of "cw") perlu.add(su.kunci(polos(j)) + "-" + s);
      const hilang = []; for (const id of perlu) if (!(await fetch("assets/dunia/suara/" + id + ".mp3", { method: "HEAD" })).ok) hilang.push(id);
      return { n, kembar: buka.length - new Set(buka).size, perlu: perlu.size, hilang, yomi: [160, 300, 620, 808, 1000, 3480, 10004].map(bl.yomi).join(), pecah: bl.pecah(1384).join() };
    });
    ok(!d.n.length, "semua NPC punya bahan obrolan sendiri " + d.n.join()); ok(!d.kembar, "tidak ada topik yang sama antar NPC");
    ok(!d.hilang.length, `${d.perlu} klip obrolan ada, hilang ${d.hilang.length}: ${d.hilang.slice(0, 5).join(" ")}`);
    ok(d.yomi === "ひゃくろくじゅうえん,さんびゃくえん,ろっぴゃくにじゅうえん,はっぴゃくはちえん,せんえん,さんぜんよんひゃくはちじゅうえん,いちまんよえん", "bacaan jumlah yen: " + d.yomi);
    ok(d.pecah === "1000,100,100,100,50,10,10,10,1,1,1,1", "pecahan kembalian");
  }
  // tombol Immerse tepat di bawah peta kecil dan tidak menutupi apa pun
  await pg.waitForFunction(() => document.querySelector(".dn-judul-off")); await pg.waitForTimeout(600);
  const letak = await pg.evaluate(() => { const k = (s) => document.querySelector(s).getBoundingClientRect(), p = k(".dn-mini-peta"), i = k(".dn-imr button"); return [i.top - p.bottom, i.height, i.left - p.left]; });
  ok(letak[0] >= 0 && letak[0] < 24 && letak[1] >= 40, `${nama}: tombol Immerse di bawah peta (${letak.map(Math.round)})`);
  await pg.click(".dn-imr button"); ok(await pg.evaluate(() => hd.immerse() && document.querySelector(".dn-imr button").getAttribute("aria-pressed") === "true"), nama + ": Immerse menyala");
  // Immerse = lihat-lihat: kamera menjauh, karakter diam, geser peta, tidak ada yang bicara sendiri
  const diam = await pg.evaluate(async () => {
    const st = document.getElementById("dn-stage"), me = document.getElementById("dn-me"), dulu = me.style.left + me.style.top, lebar = st.offsetWidth, t = st.style.transform, b = st.getBoundingClientRect();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" })); await new Promise(r => setTimeout(r, 900)); document.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowLeft" }));
    await new Promise(r => setTimeout(r, 3500));
    return { jalan: me.style.left + me.style.top !== dulu, geser: st.style.transform !== t, lebar, balon: !!document.querySelector(".dn-ucap"), tombol: getComputedStyle(document.getElementById("dn-act")).display, titik: document.querySelectorAll(".dn-kt-t").length, papanInfo: [...document.querySelectorAll(".dn-lb")].filter(e => /八百屋|寿司|銭湯/.test(e.textContent)).length, mini: document.querySelectorAll("#dn-mini-peta u").length, nama: [...document.querySelectorAll("#dn-stage .dn-lb")].filter(e => e.offsetParent && !e.classList.contains("dekat")).length };
  });
  ok(!diam.jalan && diam.geser === (nama === "hp") && !diam.balon && diam.tombol === "none", `${nama}: Immerse: karakter diam, pandangan bergeser, sunyi ${JSON.stringify(diam)}`);
  ok(!diam.mini && !diam.nama, `${nama}: peta bersih dari titik dan nama ${diam.mini}/${diam.nama}`);
  ok(diam.titik > 0 && !diam.papanInfo, `${nama}: tempat tanpa isi hanya titik merah ${diam.titik}/${diam.papanInfo}`);
  if (G) await pg.screenshot({ path: `${G}/immerse-${nama}.png` });
  ok(await pg.evaluate(() => { document.querySelector(".dn-warga").classList.add("x-uji"); const w = document.querySelector(".x-uji"), k = w.getBoundingClientRect(); document.getElementById("dn-stage").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: k.x + k.width / 2, clientY: k.y + k.height / 2 })); const d = !!document.getElementById("dn-dlg"); DN.tutupDlg(); return d; }), nama + ": Immerse: ketuk orang = ngobrol");
  await pg.click(".dn-imr button");   // mati: sapaan orang di dekat kita ada di mode biasa
  await pg.evaluate(() => { const w = document.querySelector(".dn-warga"), s = document.getElementById("dn-stage").getBoundingClientRect(); window.__w = w.dataset.n; DN.pergi("konbini"); });
  await pg.waitForSelector(".dn-muat", { state: "detached", timeout: 60000 }); await pg.evaluate(() => { klip.length = 0; });
  let balon = false;   // samperin warga sampai ada yang menyapa (mereka berjalan acak)
  for (let n = 0; n < 16 && !balon; n++) {
    await pg.evaluate(() => { const b = document.querySelector(".dn-warga")?.getBoundingClientRect(); if (b) document.getElementById("dn-stage").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: b.x + b.width / 2, clientY: b.bottom })); });
    await pg.evaluate(() => { if (document.getElementById("dn-dlg")) DN.tutupDlg(); });   // ketukan bisa kena benda: tutup supaya warga bisa bicara
    balon = await pg.waitForSelector(".dn-ucap", { timeout: 2500 }).then(() => true, () => false);
  } ok(balon, nama + ": orang di sekitar bicara duluan");
  if (balon) { ok(await pg.evaluate(() => /^(n-|\w+-(c[23]?|w)$)/.test(klip.at(-1))), nama + ": balon bersuara"); if (G) await pg.screenshot({ path: `${G}/balon-${nama}.png` }); await pg.evaluate(() => document.querySelector(".dn-ucap-j").click()); }
  else await pg.evaluate(() => DN.bicara("kasir"));
  await pg.waitForSelector("#dn-dlg-isi .btn"); if (G) await pg.screenshot({ path: `${G}/obrolan-${nama}.png` });
  await pg.evaluate(() => { DN.tutupDlg(); DN.immerse(); });
  ok(await pg.evaluate(() => { DN.tutupDlg(); DN.bicara("kasir"); DN.jawab("kasir", 0, 1); return document.querySelector(".dn-aku") && document.querySelector(".dn-jp rt") && !!document.querySelector("details.dn-arti"); }), nama + ": jawaban ditanggapi, arti tersembunyi");
  // belanja penuh: rak → kasir → hangatkan → kantong → bayar → kembalian
  await pg.evaluate(() => { DN.tutupDlg(); DN.rak("onigiri"); }); await pg.click('.dn-brg:nth-child(4) > button'); await pg.click('.dn-brg:nth-child(8) > button'); if (G) await pg.screenshot({ path: `${G}/rak-${nama}.png` });
  await pg.evaluate(() => { DN.bayarToko(); }); await pg.click("text=お願いします。"); await kasir(pg, ".dn-uang button");
  const teks = await pg.evaluate(() => dibaca.at(-1)); ok(teks === "ごうけいで、ななひゃくななじゅうさんえんです。", nama + ": total disebutkan: " + teks);
  ok(await pg.evaluate(() => document.querySelector(".dn-rak-k .btn").disabled), nama + ": belum bisa bayar kalau kurang"); await pg.click(".u1000"); if (G) await pg.screenshot({ path: `${G}/bayar-${nama}.png` }); await pg.click("text=これでお願いします"); await kasir(pg, "text=¥227");
  const st = await pg.evaluate(() => [document.querySelector("#dn-dlg").textContent.includes("¥227"), JSON.parse(localStorage["shirose-dunia-dompet"]).yen, DN.dipegang()]); ok(st.join() === "true,9227,0", nama + ": kembalian, dompet, tangan kosong: " + st);
  await pg.evaluate(() => DN.tutupDlg()); ok(await pg.evaluate(() => { DN.rak("majalah"); for (let i = 0; i < 12; i++) DN.ambil("majalah", 1); DN.bayarToko(); return document.querySelector("#dn-dlg").textContent.includes("Kembalikan sebagian"); }), nama + ": uang kurang ditolak");
  await pg.evaluate(() => { for (let i = 0; i < 12; i++) DN.taruh("majalah", 1); DN.tutupDlg(); DN.pergi("kafe"); DN.menuToko(); }); await pg.click(".dn-brg > button"); await pg.click("#dn-dlg .dn-rak-k .btn"); ok(await pg.locator("#dn-dlg .dn-jwb .btn", { hasText: /店内.*食/ }).first().waitFor().then(() => true), nama + ": kafe bertanya makan di sini / dibawa");
  // benda diketuk saat Immerse = langsung kartu kosakatanya
  ok(await pg.evaluate(() => { DN.tutupDlg(); DN.pergi("kamar"); DN.ketuk(0); return !!document.querySelector(".dn-kt"); }), nama + ": Immerse: benda diketuk = kartu kosakata");
  if (G) await pg.screenshot({ path: `${G}/benda-${nama}.png` });
  await pg.close();
}
await br.close(); process.exit(gagal ? 1 : 0);
