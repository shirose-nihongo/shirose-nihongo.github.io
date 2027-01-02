// Gedung kota yang bisa dimasuki: pintu dari tiap kota, semua titik di dalamnya terjangkau, rak lengkap, dan pintu keluar kembali ke kota tempat masuk.
// Server: python3 -m http.server 8765. node tools/test-dunia-gedung.mjs [folder gambar]
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", G = process.argv[2];
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8"), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
pg.on("console", c => /^belum/.test(c.text()) && console.log(c.text())); pg.on("pageerror", e => ok(false, e.message)); await pg.goto(B + "bio.html");
const awal = await pg.evaluate(async ([B, css]) => {
  localStorage.clear(); localStorage.setItem("shirose-dunia-tujuan", "hidup"); localStorage.setItem("shirose-dunia-tiba-tawar", "1"); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {}; window.speakJP = () => {};
  const kode = await (await fetch(B + "js/dunia.js")).text(), v = (f) => B + "js/" + kode.match(new RegExp(f + "\\.js\\?v=\\w+"))[0];
  window.m = await import(B + "js/dunia.js"); window.r0 = await import(v("dunia-rintangan"));
  const { GEDUNG, BUKA, PINDAH } = await import(v("dunia-gedung")), { KATA } = await import(v("dunia-kata")), { labelId } = await import(v("dunia-label")), { RAK, TOKO } = await import(v("dunia-belanja")), o = { salah: [], pintu: [], gbr: [], id: Object.keys(GEDUNG).filter(id => m.SCENES[id]) }; o.semua = [...o.id, ...Object.keys(PINDAH)]; for (const id of Object.keys(PINDAH)) if (m.SCENES[id].bg !== "sendagi/" + PINDAH[id].bg) o.salah.push("belum pindah " + id); else if (m.SCENES[id].titik.length !== Object.keys(PINDAH[id].titik).length + 1) o.salah.push("titik " + id); console.log("belum dirender: " + Object.keys(GEDUNG).filter(id => !m.SCENES[id]).join(" "));
  for (const [kota, a] of Object.entries(BUKA)) for (const [l, ke] of Object.entries(a)) { if (!m.SCENES[ke]) continue; const t = m.SCENES[kota].titik.find(t => labelId(t.label) === l); if (t?.ke !== ke) o.salah.push(kota + ":" + l); else o.pintu.push([kota, t.label, ke]); }
  for (const id of o.id) { for (const j of ["siang", "malam"]) if (!(await fetch(`${B}assets/dunia/sendagi/${id}-${j}.webp`, { method: "HEAD" })).ok) o.gbr.push(id + "-" + j); if (!KATA[id]?.length) o.salah.push("kartu " + id); }
  for (const [id, t] of Object.entries(TOKO)) { if (!m.SCENES[id]) continue; const l = m.SCENES[id].titik.map(x => x.label); for (const r of [t.kasir, ...Object.keys(t.rak || {})]) if (!l.includes(r)) o.salah.push(id + " titik " + r); for (const r of [t.menu, ...Object.values(t.rak || {})]) if (r && !RAK[r]) o.salah.push("rak " + r); }
  return o;
}, [B, css]);
ok(!awal.salah.length, "pintu, kartu, dan rak lengkap " + awal.salah.join()); ok(!awal.gbr.length, "gambar siang & malam ada " + awal.gbr.join());
const masuk = (id, label) => pg.evaluate(async ([id, label]) => {
  document.body.innerHTML = await m.renderDunia(); window.__duniaScene = id; localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); if (!label) return;
  const t = m.SCENES[id].titik.find(t => t.label === label), p = r0.bebas(id, t.x, t.y);   // mulai lagi dalam keadaan berdiri di depan pintunya
  document.body.innerHTML = await m.renderDunia(); window.__duniaScene = id; Object.defineProperty(window, "__duniaPos", { configurable: true, get: () => ({ s: id, ...p }), set() {} }); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); delete window.__duniaPos;
}, [id, label]);
const ada = (id) => pg.waitForFunction((id) => document.getElementById("dn-stage")?.getAttribute("style")?.match(new RegExp("/" + m.SCENES[id].bg.split("/").pop() + "[-.]")), id, { timeout: 8000 }).then(() => true, () => false);
const tekan = async (label) => {
  const siap = await pg.waitForFunction((l) => document.getElementById("dn-act")?.dataset.k?.startsWith(l + "|"), label, { timeout: 8000 }).then(() => true, () => false);
  if (siap) await pg.evaluate(() => { DN.aksi(); DN.yakin(); }); return siap;
};
for (const id of awal.semua) {
  const r = await pg.evaluate((id) => { const s = m.SCENES[id], a = r0.bebas(id, ...s.spawn); return s.titik.filter(t => { const e = r0.carijalan(id, a, t).at(-1) || a; return Math.hypot(e.x - t.x, (e.y - t.y) * 1.3) > 4.5; }).map(t => t.label); }, id);
  ok(!r.length, id + ": semua titik terjangkau dari pintu " + r.join(", "));
  if (G) { await masuk(id); await pg.waitForSelector(".dn-muat", { state: "detached", timeout: 60000 }); await pg.waitForTimeout(1500); await pg.screenshot({ path: `${G}/gedung-${id}.png` }); }
}
for (const [kota, label, ke] of awal.pintu.filter((p, i, a) => a.findIndex(q => q[0] === p[0]) === i)) {
  await masuk(kota, label); ok(await tekan(label) && await ada(ke), `${kota} → ${ke}`);
  await pg.keyboard.down("ArrowDown"); const pintu = await tekan("Keluar"); await pg.keyboard.up("ArrowDown");
  ok(pintu && await ada(kota), `${ke} → kembali ke ${kota}`);
}
await br.close(); process.exit(gagal ? 1 : 0);
