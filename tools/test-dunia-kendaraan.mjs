// Mobil, bus, dan pesawat bergerak di peta; mobil berhenti di depan pemain. Server: python3 -m http.server 8765. node tools/test-dunia-kendaraan.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8"), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
pg.on("pageerror", e => ok(false, e.message)); await pg.goto(B + "bio.html");
// logika tanpa peta: dijalankan dengan waktu buatan supaya cepat dan pasti
const h = await pg.evaluate(async ([B, css]) => {
  localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {};
  const kode = await (await fetch(B + "js/dunia.js")).text(), K = await import(B + "js/" + kode.match(/dunia-kendaraan\.js\?v=\w+/)[0]), o = {};
  const xy = (e) => { const m = new DOMMatrix(e.style.transform); return { x: m.e / 10 + parseFloat(e.style.width) / 2, y: m.f / 5.625, n: e.src.split("/").pop().split(".")[0], sembunyi: e.hidden }; };
  for (const id of ["kerajaan", "shibuya", "shinjuku", "haneda", "asakusa", "akihabara", "tokyotower"]) {   // sama dengan SIAP
    const st = document.createElement("div"); st.style.cssText = "position:relative;width:1000px;height:562.5px"; document.body.replaceChildren(st);
    const jalan = K.pasangKendaraan(st, id, false, false), e = [...st.querySelectorAll(".dn-knd")], r = o[id] = { n: e.length, salah: 0, gerak: 0, tabrak: 0, macet: 0 }; let lalu = null;
    for (let i = 0; i < 1800; i++) { jalan(1 / 30, []); const k = e.map(xy);
      if (lalu) k.forEach((a, q) => { const d = a.x - lalu[q].x; if (a.sembunyi || lalu[q].sembunyi || a.n !== lalu[q].n) return; if (Math.abs(d) > 1e-4) r.gerak++; if (/-w-/.test(a.n) ? d > .01 : d < -.01) r.salah++; });
      lalu = k; }
    // orang berdiri di tengah tiap jalur: kendaraan dari kejauhan harus berhenti sebelum menyentuhnya
    if (id !== "haneda") { const y = { kerajaan: 53, shibuya: 60, shinjuku: 69, asakusa: 96, akihabara: 96, tokyotower: 96, sekolah: 96 }[id]; let dekat = 99; const st2 = document.createElement("div"); st2.style.cssText = st.style.cssText; document.body.replaceChildren(st2);
      const j2 = K.pasangKendaraan(st2, id, false, false), orang = { x: 70, y }; for (let i = 0; i < 300; i++) j2(1 / 30, []); const awal = [...st2.querySelectorAll(".dn-knd")].map(e => xy(e).x);
      let tetap = 0; for (let i = 0; i < 900; i++) j2(1 / 30, [orang]); const a = [...st2.querySelectorAll(".dn-knd")].map(xy); for (let i = 0; i < 90; i++) j2(1 / 30, [orang]); const b = [...st2.querySelectorAll(".dn-knd")].map(xy);
      a.forEach((p, i) => { if (!p.sembunyi && Math.abs(p.x - b[i].x) < .01 && p.x < 70 && /-e-/.test(p.n)) { tetap++; dekat = Math.min(dekat, 70 - p.x); } }); r.berhenti = tetap; r.jarak = dekat; }
  }
  const gbr = [...new Set(Object.keys((await import(B + "js/dunia-kendaraan-gambar.js")).UKURAN))].flatMap(n => [n + "-siang", n + "-malam"]); o.hilang = []; for (const n of gbr) if (!(await fetch(`${B}assets/dunia/kendaraan/${n}.webp`, { method: "HEAD" })).ok) o.hilang.push(n);
  window.m = await import(B + "js/dunia.js"); return o;
}, [B, css]);
ok(!h.hilang.length, "semua gambar kendaraan ada " + h.hilang.join()); delete h.hilang;
for (const [id, r] of Object.entries(h)) { ok(r.n && r.gerak > 500 && !r.salah, `${id}: ${r.n} kendaraan bergerak searah lajurnya`); if (id !== "haneda") ok(r.berhenti > 0 && r.jarak > 2, `${id}: ${r.berhenti} berhenti di depan orang, jarak ${r.jarak.toFixed(1)}%`); }
for (const id of G ? Object.keys(h) : ["haneda"]) {
  await pg.evaluate(async (id) => { document.body.innerHTML = await m.renderDunia(); window.__duniaScene = id; DN.mulai(); }, id); await pg.waitForSelector(".dn-muat", { state: "detached", timeout: 60000 }); await pg.waitForTimeout(id === "haneda" ? 2500 : 600);
  ok(await pg.evaluate(() => [...document.querySelectorAll(".dn-knd")].some(e => e.naturalWidth && e.style.transform)), id + ": tampil di peta"); if (G) await pg.screenshot({ path: `${G}/lalin-${id}.png` });
}
await br.close(); process.exit(gagal ? 1 : 0);
