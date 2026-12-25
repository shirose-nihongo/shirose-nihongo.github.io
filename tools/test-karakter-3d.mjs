// Tiap barang katalog harus bisa dijadikan 3D dan menambah/mengubah bentuk. Jalankan dengan server statis:
//   python3 -m http.server 8765 &   lalu   node tools/test-karakter-3d.mjs [bagian/jumlah]
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [b, n] = (process.argv[2] || "0/1").split("/").map(Number);
const br = await chromium.launch(), pg = await br.newPage();
await pg.goto("http://localhost:8765/bio.html");
const h = await pg.evaluate(async ([b, n]) => {
  const src = await (await fetch("/js/chibi.js")).text();
  const C = await import(new URL(src.match(/from "(\.\/character\.js[^"]*)"/)[1], location.origin + "/js/"));
  const T = await import("/js/karakter-3d.js"), gagal = [];
  const sidik = (g) => g.children.map(m => m.name + m.geometry.attributes.position.count).join() + g.children.map(m => { const d = m.material.map?.image, c = document.createElement("canvas"); c.width = 70; c.height = 62; const x = c.getContext("2d", { willReadFrequently: true }); if (d) x.drawImage(d, 0, 0, 70, 62); let s = 0; x.getImageData(0, 0, 70, 62).data.forEach((v, i) => { s = (s * 31 + v * (i % 97 + 1)) % 1e9; }); return s; }).join();
  const dasar = {};
  for (const body of ["male", "female"]) for (const p of [{}, { pakaian: "shirtless" }]) dasar[body + (p.pakaian || "")] = sidik(await T.karakter3D(C, p, "light", { body }));
  const semua = Object.entries(C.CATALOG).flatMap(([k, v]) => Object.keys(v).filter(i => i !== "none" && !/_default$/.test(i)).map(i => [k, i, v[i].g])).filter((_, i) => i % n === b);
  for (const [k, i, g] of semua) {
    const badan = /otot|tato/.test(k) ? { pakaian: "shirtless" } : {}, body = g === "f" ? "female" : "male";
    try { const r = await T.karakter3D(C, { ...badan, [k]: i }, "light", { body }); if (sidik(r) === dasar[body + (badan.pakaian || "")]) gagal.push(`${k}/${i}: tidak terlihat`); }
    catch (e) { gagal.push(`${k}/${i}: ${e.message || e.type || e}`); }
  }
  return [semua.length, gagal];
}, [b, n]);
console.log(`${h[0]} barang, ${h[1].length} gagal`); h[1].forEach(x => console.log(" ", x));
await br.close(); process.exit(h[1].length ? 1 : 0);
