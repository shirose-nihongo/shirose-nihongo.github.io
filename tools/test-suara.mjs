// Suara karakter Dunia: semua klip ada & bisa diputar, teks punya klip, ucapan sesuai tempat/orang, tombol mati dihormati. node tools/test-suara.mjs
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/";
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 390, height: 844 } });
pg.on("pageerror", e => ok(false, e.message)); await pg.goto(B + "bio.html");
const css = fs.readFileSync(new URL("../css/dunia.css", import.meta.url), "utf8");
const h = await pg.evaluate(async ([B, css]) => {
  localStorage.clear(); const s = document.createElement("style"); s.textContent = css; document.head.append(s); window.route = () => {};
  const klip = []; HTMLMediaElement.prototype.play = function () { klip.push(this.src.split("/").pop().replace(".mp3", "")); return Promise.resolve(); };
  const kode = await (await fetch(B + "js/dunia.js")).text(), v = (f) => B + "js/" + kode.match(new RegExp(f + "\\.js\\?v=\\w+"))[0];
  const m = await import(B + "js/dunia.js"), S = await import(v("dunia-suara")), K = await import(v("dunia-kalimat")), O = await import(v("dunia-obrol")), N = await import(v("dunia-npc"));
  const perlu = new Set(), label = new Set(); let kalimat = 0;
  const BELUM = ["akihabara", "asakusa"];   // belum direkam: hapus dari sini sesudah klipnya dibuat
  for (const [n, sc] of Object.entries(m.SCENES)) for (const t of sc.titik) if (t.kata && !BELUM.includes(n)) { label.add(t.label); for (const [jp] of t.kata) { kalimat++; perlu.add(S.kunci(jp)); } }
  for (let i = 0; i < 15; i++) for (const s of "cw") perlu.add(S.kunci(O.obrol("a", i)[0]) + "-" + s);
  for (const [id, , s] of K.UCAPAN) for (const x of s) perlu.add("u-" + id + (s === "cw" ? "-" + x : ""));
  const ctx = new OfflineAudioContext(1, 1, 32000), hilang = [], aneh = [];
  await Promise.all([...perlu].map(async id => { const r = await fetch(B + "assets/dunia/suara/" + id + ".mp3"); if (!r.ok) return hilang.push(id); const d = (await ctx.decodeAudioData(await r.arrayBuffer())).duration; if (d < .25 || d > 7) aneh.push(id + " " + d); }));
  document.body.innerHTML = await m.renderDunia(); DN.mulai();
  const lihat = (f) => { klip.length = 0; f(); return klip.join(); }, o = { kalimat, perlu: perlu.size, hilang, aneh, label: Object.keys(K.KATA_TAMBAH).filter(l => !label.has(l)) };
  o.diam = klip.length; const cewek = Object.keys(N.NPC).find(i => S.suaraNpc(i) === "w"), cowok = Object.keys(N.NPC).find(i => S.suaraNpc(i) === "c");
  o.konbini = lihat(() => DN.pergi("konbini")); o.keluar = lihat(() => DN.pergi("kerajaan")); o.bus = lihat(() => DN.pergi("ueno")); lihat(() => DN.pergi("halaman"));
  o.pulang = lihat(() => DN.pergi("kamar")); o.w = lihat(() => { DN.bicara(cewek); DN.ngobrol(cewek); }); o.c = lihat(() => { DN.bicara(cowok); DN.ngobrol(cowok); });
  const t = m.SCENES.konbini.titik.find(t => t.kata); o.info = lihat(() => DN.info(t)) === S.kunci(t.kata[0][0]); o.ulang = lihat(() => document.querySelector(".dn-spk").click()) === S.kunci(t.kata[0][0]);
  o.cadangan = await new Promise(r => { window.speakJP = r; setTimeout(r, 5000); DN.info(m.SCENES.akihabara.titik.find(t => t.kata)); }) === m.SCENES.akihabara.titik.find(t => t.kata).kata[0][0];
  DN.tutupDlg(); DN.menu(); DN.suara(); o.mati = lihat(() => { DN.info(t); DN.bicara(cewek); }); o.salam = [5, 10, 11, 17, 18, 2].map(S.salam).join(); return o;
}, [B, css]);
ok(!h.hilang.length, `${h.perlu} klip ada (${h.kalimat} kalimat tempat) ${h.hilang.join(" ")}`);
ok(!h.aneh.length, "panjang klip wajar 0,25-7 detik " + h.aneh.join(", "));
ok(!h.label.length, "semua kalimat tambahan punya tempat " + h.label.join());
ok(h.diam === 0, "tidak bersuara sebelum pemain menekan apa pun");
ok(h.konbini === "u-irasshaimase-w" && h.keluar === "u-arigatou", "masuk & keluar konbini");
ok(h.bus === "u-bus-ueno" && h.pulang === "u-tadaima-c", "bus & pulang ke kamar: " + h.bus + " " + h.pulang);
ok(h.w.split(",").length === 2 && h.w.split(",").every(k => k.endsWith("-w")) && h.c.split(",").every(k => k.endsWith("-c")), "warga cewek/cowok memakai suara masing-masing");
ok(h.info && h.ulang, "kalimat tempat berbunyi dan bisa diulang");
ok(h.cadangan, "kalimat tanpa rekaman dibacakan suara perangkat");
ok(h.mati === "", "suara dimatikan: hening");
ok(h.salam === "ohayou,ohayou,konnichiwa,konnichiwa,konbanwa,konbanwa", "salam menurut jam");
await br.close(); process.exit(gagal ? 1 : 0);
