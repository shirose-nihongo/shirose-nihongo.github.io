// Tes Dunia: jalan ke pintu (ketuk), masuk ruangan, keluar kembali, arena, tombol aksi fitur.
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/test-dunia.mjs   (B=<alamat>, BAGIAN=0/3 dst. untuk membagi)
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = process.env.B || "http://localhost:8765/";
const css = [...fs.readFileSync("index.html", "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
const links = fs.readdirSync("css").filter(f => f.endsWith(".css"));
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 900, height: 900 } });
const errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.goto(B + "bio.html");
await pg.evaluate(async ([css, links, B]) => {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  links.forEach(f => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = B + "css/" + f; document.head.append(l); });
  window.__rt = []; window.route = (r) => window.__rt.push(r);
  const m = await import(B + "js/dunia.js"); window.__m = m;
  document.body.innerHTML = await m.renderDunia(); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); DN.tutupAwal();
}, [css, links, B]);
const ok = (c, msg) => { if (!c) { console.error("GAGAL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };
const judul = () => pg.locator(".dn-bar b").innerText();
const S = await pg.evaluate(() => window.__m.SCENES), kota = S.kerajaan.nama;
const [bag, dari] = (process.env.BAGIAN || "0/1").split("/").map(Number);   // BAGIAN=i/n membagi pintu ke n proses
const tunggu = (nama) => pg.waitForFunction(n => document.querySelector(".dn-bar b")?.textContent === n, nama, { timeout: 25000 }).then(() => true, () => false);
const jepit = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
// jalan ke titik dengan mengetuk ke arahnya (kamera ikut) sampai tombolnya muncul, lalu tekan; pintu bertanya "Ya, ..." dulu
const tekan = async (t) => {
  const b = pg.locator(".dn-act button", { hasText: (t.tombol || t.label).replace("⛵ ", "") }).first(), akhir = Date.now() + 120000;
  while (Date.now() < akhir) {
    if (await b.count()) { await b.evaluate(e => e.click()); if (/masuk|keluar/.test(t.aksi)) await pg.evaluate(() => DN.yakin()); return true; }
    const [st, v] = [await pg.locator("#dn-stage").boundingBox(), await pg.locator("#dn-view").boundingBox()];
    const x = jepit(st.x + st.width * t.x / 100, v.x + 25, v.x + v.width - 25), y = jepit(st.y + st.height * t.y / 100, v.y + 90, v.y + v.height - 25);
    await pg.locator("#dn-stage").evaluate((e, [x, y]) => e.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y })), [x, y]);
    await b.waitFor({ timeout: 2500 }).catch(() => {});
  }
  return false;
};
ok(await judul() === kota, "mulai di " + kota);
for (const t of S.kerajaan.titik.filter((_, i) => i % dari === bag)) {
  await pg.evaluate(() => DN.pergi("kerajaan")); await pg.waitForTimeout(800);
  if (t.aksi === "info" && !t.npc) {   // di peta luar tempat tanpa isi tidak bertombol: kartunya lewat titik merah / ketukan benda
    ok(await pg.evaluate(async ([B, l]) => { const v = (await (await fetch(B + "js/dunia.js")).text()).match(/dunia-kata\.js\?v=\w+/)[0], { KATA } = await import(B + "js/" + v); DN.kata(KATA.kerajaan.findIndex(b => b.ke === l)); await new Promise(r => setTimeout(r, 400)); const ada = !!document.querySelector(".dn-kt"); DN.tutupDlg(); return ada && ![...document.querySelectorAll(".dn-act button")].some(b => b.textContent.includes(l)); }, [B, t.label]), t.label + " tanpa tombol, kartu kosakata ada");
    continue;
  }
  const muncul = await tekan(t);
  if (t.menu) {   // halte: peta tujuan terbuka, tiap tujuan benar-benar bisa didatangi
    for (const m of t.menu) {
      await pg.evaluate(() => { document.querySelector("#dn-awal")?.remove(); DN.tutupDlg(); DN.pergi("kerajaan"); });
      const pin = await pg.evaluate(([l, ke]) => { DN.kelas(window.__m.SCENES.kerajaan.titik.find(z => z.label === l)); const p = document.querySelector(`#dn-awal .dna-pin[data-t="${ke}"]`); p?.click(); const b = document.querySelector(`.dna-masuk[data-ke="${ke}"]`); b?.click(); return !!b; }, [t.label, m.ke]);
      ok(muncul && pin && await tunggu(S[m.ke].nama), t.label + " ke " + S[m.ke].nama);
    }
    continue;
  }
  if (t.aksi === "route") {
    ok(muncul && (await pg.evaluate(() => window.__rt)).includes(t.route), t.label + " membuka " + t.route);
    await pg.evaluate(async () => { document.body.innerHTML = await window.__m.renderDunia(); localStorage.setItem("shirose-dunia-cerita", '{"a":13,"s":1,"l":[]}'); DN.mulai(); DN.tutupAwal(); });   // rute menghentikan peta
    continue;
  }
  if (!t.ke) { ok(muncul && await pg.locator("#dn-dlg").count() > 0, t.label + " membuka kartu"); continue; }   // bukan pintu: info / menu di tempat
  if (!await tunggu(S[t.ke].nama)) { ok(false, "masuk " + t.label); continue; }
  ok(true, "masuk " + t.label);
  await pg.waitForTimeout(800);
  const pintu = S[t.ke].titik.find(z => z.ke === "kerajaan" || z.aksi === "keluar");
  await tekan(pintu);
  ok(await tunggu(kota), "keluar dari " + t.label);
}
ok(S.pelabuhan.titik.filter(z => z.ikon).length === 20, "20 kapal SSW di dunia King SSW");
ok(errs.length === 0, "tanpa error halaman " + errs.join("|"));
await br.close();
