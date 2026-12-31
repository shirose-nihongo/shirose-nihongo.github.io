// Tes jalan: di tiap peta, mode atas (2D) dan 3D, semua titik dan tempat beraksi harus terjangkau dari titik muncul,
// dan mode 3D tidak boleh lebih sempit dari mode atas. Jalankan: python3 -m http.server 8765 lalu node tools/test-dunia-langkah.mjs
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/";
const br = await chromium.launch(), pg = await br.newPage(); await pg.goto(B + "bio.html");
const r = await pg.evaluate(async (B) => {
  const src = await (await fetch(B + "js/dunia.js")).text(), v = (f) => import(B + "js/" + src.match(new RegExp(f + "\\.js\\?v=\\w+"))[0]);
  const { SCENES } = await import(B + "js/dunia.js"), A = await v("dunia-aksi"), R = await v("dunia-rintangan"), { KATA } = await v("dunia-kata"), W = 200, H = 112, o = { peta: 0, titik: 0, gagal: [], sempit: [] };
  const jarak = (dx, dy) => Math.hypot(dx, dy * 1.5) / 3;
  for (const [id, sc] of Object.entries(SCENES)) {
    if (!R.GRID[id]) continue; o.peta++; const luas = [];
    for (const tiga of [false, true]) {
      const buka = new Uint8Array(W * H), px = (i) => [(i % W + .5) / W * 100, ((i / W | 0) + .5) / H * 100]; for (let i = 0; i < W * H; i++) { const [x, y] = px(i); buka[i] = !R.terhalang(id, x, y, tiga) && x > 2 && x < 98 && y > 3 && y < 99; }
      const m = R.bebas(id, ...sc.spawn), q = [(m.y / 100 * H | 0) * W + (m.x / 100 * W | 0)], sampai = new Uint8Array(W * H); sampai[q[0]] = 1;
      while (q.length) { const i = q.pop(); for (const j of [i - 1, i + 1, i - W, i + W]) if (j >= 0 && j < W * H && buka[j] && !sampai[j]) { sampai[j] = 1; q.push(j); } }
      const dekat = (x, y) => { let d = 99; for (let i = 0; i < W * H; i++) if (sampai[i]) { const [a, b] = px(i); d = Math.min(d, jarak(a - x, b - y)); } return d; };
      for (const t of sc.titik) { if (t.ky || t.lihat) continue; o.titik++; const d = dekat(t.x, t.y); if (d > 1.9) o.gagal.push(`${id} ${tiga ? "3D" : "2D"} titik ${t.label} ${d.toFixed(1)}`); }
      for (const a of A.daftarTempat(id, KATA, R.bebas)) { if (a.x == null) continue; o.titik++; const d = dekat(a.bx, a.by); if (d > 1.9) o.gagal.push(`${id} ${tiga ? "3D" : "2D"} aksi ${a.j} ${d.toFixed(1)}`); }
      luas.push(buka);
    }
    const n = luas[0].reduce((s, v, i) => s + (v && !luas[1][i] ? 1 : 0), 0); if (n > 60) o.sempit.push(`${id} ${n}`);
  }
  return o;
}, B);
const ok = (c, m) => { console.log((c ? "ok" : "GAGAL") + ": " + m); if (!c) process.exitCode = 1; };
ok(r.peta > 90, `${r.peta} peta punya kisi jalan`);
ok(!r.gagal.length, `${r.titik} titik dan tempat beraksi terjangkau di mode atas dan 3D ${r.gagal.join("; ")}`);
ok(!r.sempit.length, `mode 3D tidak lebih sempit dari mode atas ${r.sempit.join("; ")}`);
await br.close();
