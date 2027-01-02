// Mini game aksi & wahana Dunia (js/main-*.js), dimainkan dari dalam Dunia oleh "jari" acak sampai kotak hasilnya keluar, lalu ditutup: karakter harus normal lagi.
// (resep masak lanjut ke langkah berikutnya, jadi posenya tetap.) Server: python3 -m http.server 8765. Jalankan: node tools/test-dunia-main.mjs [jenis,jenis | bagian/jumlah] [folder gambar]     (HP: 390×844; L=1 → laptop 1280×720; MALAM=1)
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", [, , pilih = "", G] = process.argv, L = !!process.env.L, N = +process.env.N || 3, LAMA = +process.env.LAMA || 90;
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8"), kode = fs.readFileSync(new URL("../js/dunia.js", import.meta.url), "utf8"), v = (f) => "js/" + kode.match(new RegExp(f + "\\.js\\?v=\\w+"))[0];
const rumah = fs.readFileSync(new URL("../js/dunia-rumah.js", import.meta.url), "utf8"); let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"] });
const buka = async (scene, er) => {
  const pg = await br.newPage({ viewport: L ? { width: 1280, height: 720 } : { width: 390, height: 844 } }); pg.setDefaultTimeout(60000);
  pg.on("pageerror", e => er.push(e.message)); pg.on("console", m => (m.type() === "error" || /mini game:/.test(m.text())) && !/404|Failed to load/.test(m.text()) && er.push(m.text()));
  if (process.env.MALAM) await pg.addInitScript(() => { const h = Date.prototype.getHours; Date.prototype.getHours = function () { return 21; }; void h; });
  await pg.goto(B + "bio.html");
  await pg.evaluate(async ([B, css, id]) => {
    localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "jalan"); localStorage.setItem("shirose-dunia-grafik", "hemat"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {}; window.__SHIROSE_STATE = { siswa: { karakter: { equipped: { rambut: "spiky", pakaian: "seragam_default", sepatu: "shoes_default" }, skinTone: "light", hairColor: "#3b2a1a" } } };
    const m = await import(B + "js/dunia.js"); window.__duniaScene = id; document.body.innerHTML = await m.renderDunia(); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai();
  }, [B, css, scene]);
  await pg.waitForSelector("#dn-me"); await pg.waitForSelector(".dn-muat", { state: "detached" }); await pg.evaluate(() => document.querySelector("#dn-awal")?.remove());
  return pg;
};
/* jari: menekan tombol acak (kadang ditahan), mengetuk & menggeser layar, dan menyetir ke gerbang huruf */
const jari = () => {
  const r = document.getElementById("dn-main")?.__S?.r; if (r) { const g = r.render.bind(r); let n = 0; r.render = (...a) => { if (n++ % 15 === 0) g(...a); }; }   // GPU tiruan lambat: gambar tiap 15 langkah saja supaya permainannya berjalan pada kecepatan asli
  let urut = 0;
  const el = () => document.getElementById("dn-main"), acak = (l) => l[Math.floor(Math.random() * l.length)], P = (t, x, y) => new PointerEvent(t, { pointerId: 7, clientX: x, clientY: y, bubbles: true });
  const kali = async () => {
    for (;;) {
      const e = el(); if (!e) { await new Promise(r => setTimeout(r, 200)); continue; }
      if (!e.querySelector(".mn-hasil")) {
        const w = e.__S?.sedia; if (w?.titik?.length) { const { x, z } = w.titik[urut++ % w.titik.length]; w.pindah(x, z); } else if (w?.set && w.v() > .5 && w.q() < w.pjg * .8) w.set(w.pjg * .8);
        w?.ke?.(); w?.bantu?.(); const b = w?.pas && !w.pas() ? null : acak([...e.querySelectorAll(".mn-tombol button:not([disabled]),.mn-jempol button:first-child")]);
        if (b) { b.dispatchEvent(P("pointerdown", 0, 0)); await new Promise(r => setTimeout(r, acak([60, 200, 900]))); if (b.isConnected) b.dispatchEvent(P("pointerup", 0, 0)); }
        const c = e.querySelector("canvas"), k = c?.getBoundingClientRect(), gs = w?.gores?.(); if (gs) { gs.forEach(([x, y], i) => c.dispatchEvent(P(i ? "pointermove" : "pointerdown", x, y))); c.dispatchEvent(P("pointerup", ...gs.at(-1))); } else if (k) { let x = k.left + k.width * (.12 + Math.random() * .76), y = k.top + k.height * (.2 + Math.random() * .6); c.dispatchEvent(P("pointerdown", x, y)); for (let i = 0; i < 9; i++) { x += (Math.random() - .5) * 70; y += (Math.random() - .5) * 70; c.dispatchEvent(P("pointermove", x, y)); } c.dispatchEvent(P("pointerup", x, y)); }
      }
      await new Promise(r => setTimeout(r, 60));
    }
  }; kali(); kali();
};
const p0 = await buka("kamar", []);
const semua = await p0.evaluate(async ([a, d, r, k]) => { const A = await import(a), { SCENES } = await import(d), R = await import(r), { KATA } = await import(k), l = {}; for (const id of Object.keys(SCENES)) for (const s of A.daftarTempat(id, KATA, R.bebas)) { const j = s.j === "makan" ? "makan" + (s.m || "") : s.j === "doa" && s.tera ? "doa-tera" : s.j; l[j] ||= { id, i: s.i, x: s.bx, y: s.by }; } return l; }, [B + v("dunia-aksi"), B + "js/dunia.js", B + v("dunia-rintangan"), B + v("dunia-kata")]);
semua.masak = { id: "kamar" }; semua.tidur = { id: "kamar", tidur: 1 }; await p0.close();
const bagian = pilih.match(/^(\d+)\/(\d+)$/), antre = Object.keys(semua).filter((j, i) => bagian ? i % bagian[2] === bagian[1] - 1 : !pilih || pilih.split(",").includes(j)); console.log(antre.length, "dari", Object.keys(semua).length, "permainan");
const main = async () => {
  while (antre.length) {
    const j = antre.shift(), t = semua[j], er = []; let pg; const mulai = Date.now();
    try {
      pg = await buka(t.id, er);
      await pg.evaluate(async ([j, t, k]) => { if (t.tidur) DN.tidur(); else if (j === "masak") { const K = await import(k); Object.keys(K.BAHAN).forEach(b => K.tambah(b, 5)); DN.masakMulai(0); } else DN.aksiKu(t.i, true); }, [j, t, B + "js/" + rumah.match(/dunia-kulkas\.js\?v=\w+/)[0]]);
      const beda = { gowes: ".dn-tiga .dn-ak-b >> text=Turun, parkir di sini", foto: "text=Ganti gaya", pilah: "text=ゴミの" }[j]; if (beda) { await pg.waitForSelector(beda); ok(!er.length, j + ": terbuka (bukan mini game), tanpa galat " + er.join(" | ").slice(0, 400)); await pg.close(); continue; }
      await pg.waitForSelector("#dn-main canvas", { state: "attached" }); await pg.waitForSelector("#dn-main .mn-muat", { state: "detached" }); await pg.waitForTimeout(700); if (G) await pg.screenshot({ path: `${G}/${j}-1.png` });
      await pg.evaluate(jari); const foto = G && (async () => { await pg.waitForTimeout(7000); await pg.screenshot({ path: `${G}/${j}-2.png` }).catch(() => {}); })();
      const h = await pg.waitForFunction(() => document.querySelector(".mn-hasil") ? "hasil" : !document.getElementById("dn-main") ? "tutup" : 0, null, { timeout: LAMA * 1000 }).then(h => h.jsonValue()).catch(() => ""); await foto; if (G && h !== "tutup") await pg.screenshot({ path: `${G}/${j}-3.png` });
      ok(h === (j === "lampu" ? "tutup" : "hasil"), `${j}: bisa ditamatkan (${Math.round((Date.now() - mulai) / 1000)} dtk) ${h ? "" : await pg.evaluate(() => document.querySelector("#dn-main .mn-kata")?.textContent || "")}`);
      if (h === "hasil") await pg.click(".mn-hasil [data-s]"); await pg.waitForTimeout(500);
      const s = await pg.evaluate(() => [!!document.getElementById("dn-main"), [...document.getElementById("dn-me").classList].filter(c => c.startsWith("ak")).join()]); ok(!s[0] && (!s[1] || j === "masak"), j + ": layar tertutup, karakter normal lagi " + s);
      ok(!er.length, j + ": tanpa galat " + er.join(" | ").slice(0, 400));
    } catch (e) { ok(false, j + ": " + e.message.slice(0, 300) + er.join(" | ").slice(0, 300)); }
    await pg?.close();
  }
};
await Promise.all(Array.from({ length: N }, main)); await br.close(); process.exit(gagal ? 1 : 0);
