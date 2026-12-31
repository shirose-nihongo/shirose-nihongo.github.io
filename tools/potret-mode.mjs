// Merekam cuplikan mode Dunia untuk pemilih mode (js/dunia-mode.js) dari gamenya sendiri. Server: python3 -m http.server 8765.
// node tools/potret-mode.mjs <folder bingkai> [mode...]   lalu: python3 tools/potret-mode.py <folder bingkai>   -> assets/pratinjau/mode-*.webp
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = "http://localhost:8765/", G = process.argv[2], pilih = process.argv.slice(3), css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8");
const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const mode of ["peta", "belakang", "mata", "atas", "sepeda", "immerse"]) {
  if (pilih.length && !pilih.includes(mode)) continue;
  const datar = mode === "peta" || mode === "immerse", pg = await br.newPage({ viewport: datar ? { width: 1280, height: 720 } : { width: 480, height: 270 } }); pg.on("pageerror", e => console.log(mode, e.message)); await pg.goto(B + "bio.html");
  await pg.addInitScript(() => {}); await pg.evaluate(async ([B, css, mode]) => {
    Date.prototype.getHours = () => 11; Date.prototype.getMonth = () => 3; localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "jalan"); localStorage.setItem("shirose-dunia-grafik", "tinggi");
    const s = document.createElement("style"); s.textContent = css + "#dn-root>:not(#dn-view,.dn-3d-w),.dn-ucap,.dn-tuju{visibility:hidden!important}"; document.head.append(s);
    window.route = window.toast = window.speakJP = () => {}; window.canAccess = () => true; window.__SHIROSE_STATE = { siswa: { karakter: { equipped: { rambut: "spiky", pakaian: "seragam_default", sepatu: "shoes_default" }, skinTone: "light", hairColor: "#3b2a1a" } } }; const m = await import(B + "js/dunia.js"); window.__duniaScene = "kerajaan"; document.body.innerHTML = await m.renderDunia(); await DN.mulai(); DN.tutupAwal?.();
  }, [B, css, mode]);
  await pg.waitForSelector("#dn-me"); await pg.waitForSelector(".dn-muat", { state: "detached", timeout: 60000 }); await pg.evaluate(() => { document.querySelector("#dn-awal")?.remove(); DN.tutupDlg(); DN.uji3D(33, 59); });
  if (mode !== "peta") await pg.evaluate((k) => DN.pakaiMode(k), mode);
  if (mode === "immerse") { await pg.waitForTimeout(1500); }
  else if (mode !== "peta") await pg.waitForTimeout(3500);
  const tahan = datar || mode === "atas" ? "d" : "w"; await pg.keyboard.down(tahan); fs.mkdirSync(`${G}/${mode}`, { recursive: true });
  for (let i = 0; i < 24; i++) {
    let clip; if (datar) { const c = mode === "immerse" ? [380 + i * 14, 330 + i * 3] : await pg.evaluate(() => { const r = document.getElementById("dn-me").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }), w = 520, h = 292.5; clip = { x: Math.min(1280 - w, Math.max(0, c[0] - w / 2)), y: Math.min(720 - h, Math.max(0, c[1] - h / 2)), width: w, height: h }; }
    await pg.screenshot({ path: `${G}/${mode}/${String(i).padStart(2, "0")}.png`, clip }); await pg.waitForTimeout(40); }
  await pg.keyboard.up(tahan); await pg.close(); console.log(mode, "ok");
}
await br.close();
