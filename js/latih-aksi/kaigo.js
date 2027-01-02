/* LATIH · KAIGO — aksi praktik perawatan lansia (docs/latih-aksi.md). Benda 3D rakitan; kalimat tiap langkah dari data/latih-ssw/kaigo.json (a.langkah, urutan benar).
 * Isi tindakan mengikuti data/ssw/kaigo: hemiplegia KIRI (tangan/kaki kanan = sisi sehat, sisi +x karakter = sisi sakit). */
import { THREE, cat, donat, esc, furi, jepit, kanvas, kotak, kumpul, polos, tabung, ucapkan } from "../main-mesin.js?v=20270116b";

export const TEMPAT = { peta: "pulau-kaigo", x: 75, y: 30, helm: null, baju: "kemeja_putih" };

const ja = (s) => `<span lang="ja">${furi(s)}</span>`;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

/* ---------- benda ---------- */
const balok = (w, h, d, c, x = 0, y = 0, z = 0, r = .04) => kotak(w, h, d, cat(c, .75), x, y, z, 0, 0, 0, Math.min(r, w / 3, h / 3, d / 3));
const pipa = (r, h, c, x = 0, y = 0, z = 0, r2 = r) => tabung(r2, r, h, cat(c, .6), x, y, z, 0, 0, 0, 18);
const bulat = (r, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), cat(c, .6)); m.position.set(x, y, z); return m; };
const g3 = (...isi) => { const g = new THREE.Group(); for (const i of isi) g.add(i); return g; };
const taruhDi = (o, x, y, z) => { o.position.set(x, y, z); return o; };
/* tulisan melayang (emoji + kata Jepang) di atas benda */
function label(ikon, jp, skala = .9) {
  const k = kanvas(320, 190, (x) => {
    x.fillStyle = "#fff"; x.strokeStyle = "#1e5aa8"; x.lineWidth = 8; x.beginPath(); x.roundRect(6, 6, 308, 178, 34); x.fill(); x.stroke();
    x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#10264a"; x.font = "84px 'Apple Color Emoji','Noto Color Emoji',sans-serif"; x.fillText(ikon, 160, 70);
    const t = polos(jp); x.font = `800 ${Math.min(46, 280 / Math.max(1, t.length))}px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif`; x.fillText(t, 160, 145);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, transparent: true, depthWrite: false, depthTest: false }));
  s.scale.set(skala * 1.1, skala * .65, 1); s.renderOrder = 5; return s;
}
const kasur = () => g3(
  balok(5.2, .3, 2.2, "#8a5c36", 0, .35, 0), balok(5, .35, 2.05, "#f7f9fc", 0, .68, 0, .12), balok(.25, 1.5, 2.3, "#8a5c36", -2.65, .75, 0), balok(.2, .9, 2.3, "#8a5c36", 2.65, .5, 0),
  balok(1, .25, 1.4, "#cfe4ff", -1.95, .95, 0, .12), ...[-2.3, 2.3].flatMap(x => [-.9, .9].map(z => pipa(.08, .35, "#6b7280", x, .17, z))));
const BED = .87;   // tinggi permukaan kasur
function kursiRoda() {
  const g = new THREE.Group(), roda = [], depan = g3();
  for (const s of [-1, 1]) {
    const r = g3(donat(.55, .07, cat("#1f2430", .6), 0, 0, 0), pipa(.06, .14, "#c0c7ce")); r.children[0].rotation.set(0, PI / 2, 0); r.children[1].rotation.z = PI / 2;
    for (let i = 0; i < 4; i++) { const j = balok(.03, 1.05, .03, "#c0c7ce"); j.rotation.x = i * PI / 4; r.add(j); }
    taruhDi(r, s * .72, .6, -.15); roda.push(r); g.add(r);
    const k = g3(donat(.14, .05, cat("#1f2430", .6), 0, 0, 0)); k.children[0].rotation.set(0, PI / 2, 0); taruhDi(k, s * .55, .19, .75); depan.add(k);
    g.add(balok(.12, .09, .95, "#30343a", s * .64, .95, .05), balok(.08, .7, .08, "#c0c7ce", s * .64, .65, .45), balok(.08, 1.55, .08, "#c0c7ce", s * .56, 1.15, -.48), balok(.1, .1, .35, "#30343a", s * .56, 1.9, -.6), balok(.34, .06, .34, "#30343a", s * .28, .14, .98));
  }
  const rem = balok(.08, .4, .08, "#e23b3b", .84, .78, .35); rem.rotation.x = .5;
  g.add(balok(1.2, .1, .9, "#2c5aa0", 0, .45, .02), balok(1.15, .8, .1, "#2c5aa0", 0, 1.3, -.48), depan, rem);
  g.userData = { roda, depan, rem };
  return g;
}
const kursi = (c = "#b98656") => g3(balok(1.2, .12, 1, c, 0, .42, 0), balok(1.2, 1.2, .12, c, 0, 1.05, -.52), ...[-.5, .5].flatMap(x => [-.4, .4].map(z => pipa(.07, .42, "#6d4a2e", x, .2, z))));
const meja = () => g3(balok(2.8, .12, 1.5, "#d9a86c", 0, 1.15, 0), ...[-1.25, 1.25].flatMap(x => [-.6, .6].map(z => pipa(.07, 1.1, "#6d4a2e", x, .55, z))));
const mangkuk = (isi, r = .28) => g3(pipa(r * .6, .2, "#ffffff", 0, .1, 0, r), pipa(r * .85, .05, isi, 0, .2, 0));
const sendok = () => g3(balok(.7, .05, .07, "#c0c7ce", .28, 0, 0), taruhDi(bulat(.11, "#c0c7ce"), -.12, 0, 0));
const gelas = (isi = "#8fbf5a") => g3(pipa(.16, .36, "#e8f4ff", 0, .18, 0, .2), pipa(.15, .03, isi, 0, .36, 0));
const wastafel = () => g3(balok(1.8, 1.1, 1, "#e8eef5", 0, .55, 0), balok(1.4, .12, .75, "#9fd0e8", 0, 1.13, .05), pipa(.07, .6, "#c0c7ce", 0, 1.4, -.35), balok(.12, .1, .45, "#c0c7ce", 0, 1.68, -.15));
const kloset = () => g3(pipa(.32, .4, "#f4f7fb", 0, .2, .1, .45), donat(.4, .09, cat("#ffffff", .5), 0, .46, .1), balok(.9, .8, .35, "#f4f7fb", 0, .8, -.5));
const pintu = () => { const g = g3(), daun = g3(balok(1.6, 3.4, .1, "#a5754a", .8, 1.7, 0), bulat(.08, "#ffd23f", 1.35, 1.6, .1)); g.add(balok(.14, 3.6, .25, "#e8e2d6", -.07, 1.8, 0), balok(.14, 3.6, .25, "#e8e2d6", 1.67, 1.8, 0), daun); g.userData.daun = daun; return g; };
const bak = () => g3(balok(3, .15, 1.6, "#f4f7fb", 0, .08, 0), balok(3, .9, .14, "#f4f7fb", 0, .5, .8), balok(3, .9, .14, "#f4f7fb", 0, .5, -.8), balok(.14, .9, 1.6, "#f4f7fb", -1.5, .5, 0), balok(.14, .9, 1.6, "#f4f7fb", 1.5, .5, 0),
  taruhDi(new THREE.Mesh(new THREE.BoxGeometry(2.86, .04, 1.46), new THREE.MeshLambertMaterial({ color: "#6cc4f0", transparent: true, opacity: .7 })), 0, .72, 0));
const tirai = () => { const g = g3(); for (let i = 0; i < 8; i++) g.add(pipa(.16, 2.8, i % 2 ? "#9fd8c4" : "#b8e6d6", i * .28, 1.5, 0)); return g; };
const lemari = () => g3(balok(1.6, 2.4, .7, "#c8d0d8", 0, 1.2, 0), balok(.05, 2.2, .05, "#6b7280", 0, 1.2, .38), bulat(.06, "#6b7280", -.18, 1.3, .4), bulat(.06, "#6b7280", .18, 1.3, .4));
const map = (c = "#e8a33a") => g3(balok(.75, .08, .55, c), balok(.6, .02, .42, "#ffffff", 0, .05, 0));
const handuk = (c = "#fff3c4") => balok(.6, .14, .42, c, 0, 0, 0, .06);
const keranjang = (c) => g3(pipa(.45, .7, c, 0, .35, 0, .58), donat(.58, .05, cat("#6d4a2e", .7), 0, .7, 0));
const tongkat = () => g3(pipa(.05, 1.6, "#8a5c36", 0, .8, 0), balok(.38, .09, .09, "#30343a", .1, 1.62, 0), pipa(.08, .1, "#222222", 0, .05, 0));

/* ---------- panggung adegan ---------- */
function alat(ctx, a) {
  const { S, G, aku, bos } = ctx, asal = [aku, bos].map(o => ({ o, p: o.grup.position.clone(), r: o.grup.rotation.y }));
  if (!ctx.benda.parent) G.add(ctx.benda);
  const T = { S, G, a, aku, bos, ctx };
  T.ada = (o, x = 0, y = 0, z = 0) => { taruhDi(o, x, y, z); ctx.benda.add(o); return o; };
  /* tombol dengan furigana */
  T.tombol = (l) => S.tombol(l.map(([id, n, k, o]) => [id, furi(n), k, o]));
  /* kamera: titik tengah relatif tempat kerja, lebar & tinggi yang harus muat */
  T.kam = (x = 0, y = 1.6, z = -.4, w = 6, h = 4.6, d = [0, .45, 1]) => S.bingkai([G.position.x + x, G.position.y + y, G.position.z + z], d, w, h);
  T.posisi = (o, x, z, ry = 0) => { o.grup.position.set(x, 0, z); o.grup.rotation.set(0, ry, 0); };
  T.L = (i) => a.langkah[i];
  /* judul langkah ke-i (dari data) + petunjuk */
  T.langkah = (i, petunjuk = "", suara = true) => { const [jp, id] = a.langkah[i]; T.kepala = `<small>${i + 1}/${a.langkah.length}</small> <b>${ja(jp)}</b><br><small>${esc(id)}</small>`; T.bilang(petunjuk); if (suara) ucapkan(jp); };
  T.bilang = (petunjuk = "") => S.kata(`${T.kepala}${petunjuk ? `<br><small>👉 ${esc(petunjuk)}</small>` : ""}`);
  T.salah = (pesan) => { ctx.keliru(); if (pesan) T.bilang(pesan); };
  T.ok = (k) => { S.tombol(); S.ukur(); ctx.benar(k); return S.tunggu(550); };
  T.geser3 = (o, ke, ms = 600, lengkung = 0) => { const d = o.position.clone(); return S.gerak(ms, (t) => o.position.set(d.x + (ke[0] - d.x) * t, d.y + (ke[1] - d.y) * t + Math.sin(t * PI) * lengkung, d.z + (ke[2] - d.z) * t)); };
  /* ketuk benda yang tepat. l = [[objek, tombol, pesanBilaSalah]], benar = indeks */
  T.pilih = async (l, benar = 0) => {
    const urut = l.map((_, i) => i).sort(() => Math.random() - .5);
    for (;;) {
      const j = await ctx.pilih(l.map(([o], i) => [o, i]).filter(([o]) => o), urut.map(i => [i, l[i][1], ""])); S.tombol();
      if (+j === benar) return;
      T.salah(l[+j][2] || "Bukan itu. Pikirkan lagi.");
    }
  };
  /* tekan-tahan sampai penuh; tiap(v) dipanggil tiap bingkai */
  T.tahan = (tombol, ms = 1600, tiap) => new Promise(ok => {
    let v = 0, tekan = false;
    T.tombol([["tahan", tombol, "Tahan", { utama: true, turun: () => { tekan = true; }, naik: () => { tekan = false; } }]]);
    const h = S.tiap((dt) => { v = jepit(v + (tekan ? dt * 1000 / ms : 0)); S.ukur(v); tiap?.(v); if (v >= 1) { h(); S.tekan.tahan = false; S.tombol(); S.ukur(); ok(); } });
  });
  /* tahan lalu LEPAS saat jarum di daerah hijau (suhu, takaran, tinggi) */
  T.takar = (tombol, zona, tiap, pesan = ["Kurang.", "Terlalu banyak."]) => new Promise(ok => {
    let v = 0, tekan = false, dipakai = false;
    const h = S.tiap((dt) => { v = jepit(v + (tekan ? dt * .45 : 0)); S.ukur(v, zona); tiap?.(v); });
    T.tombol([["takar", tombol, "Tahan, lepas di daerah hijau", { utama: true, turun: () => { tekan = dipakai = true; }, naik: () => { tekan = false; if (!dipakai) return; dipakai = false; if (v >= zona[0] && v <= zona[1]) { h(); S.tombol(); S.ukur(); ok(v); } else { T.salah(v < zona[0] ? pesan[0] : pesan[1]); v = 0; } } }]]);
  });
  /* usap layar ke arah 3D "arah" (dua titik relatif G). Tombol arah juga tersedia. Tanpa arah: usap bebas */
  T.usap = (label, dari, ke, pesanBalik = "Arahnya terbalik.") => new Promise(ok => {
    const c = S.r.domElement; let v = 0, lalu = null, tekan = 0, tegur = 0;
    const arah = () => { if (!ke) return null; const p = S.layar(V(...dari).add(G.position)), q = S.layar(V(...ke).add(G.position)), n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / n, (q[1] - p[1]) / n]; };
    const tambah = (n) => { if (n < 0) { if (S.t > tegur) { tegur = S.t + 1.2; T.salah(pesanBalik); } return; } v = jepit(v + n); };
    const turun = (e) => { lalu = [e.clientX, e.clientY]; }, gerak = (e) => { if (!lalu) return; const dx = e.clientX - lalu[0], dy = e.clientY - lalu[1], d = Math.hypot(dx, dy); if (d < 6) return; lalu = [e.clientX, e.clientY]; const u = arah(); if (!u) return tambah(d / 900); const s = (dx * u[0] + dy * u[1]) / d; if (s > .5) tambah(d / 450); else if (s < -.6) tambah(-1); }, naik = () => { lalu = null; };
    const pasang = [["pointerdown", turun], ["pointermove", gerak], ["pointerup", naik], ["pointercancel", naik]];
    for (const [j, f] of pasang) c.addEventListener(j, f);
    c.style.touchAction = "none";
    const b = (id, n, s) => [id, n, "Tahan, atau usap layar", { utama: s > 0, turun: () => { tekan = s; }, naik: () => { tekan = 0; } }];
    T.tombol(ke ? [b("ya", label, 1), b("tidak", "↩ Sebaliknya", -1)] : [b("ya", label, 1)]);
    const h = S.tiap((dt) => { if (tekan) tambah(tekan * dt * .6); S.ukur(v); if (v >= 1) { h(); for (const [j, f] of pasang) c.removeEventListener(j, f); S.tombol(); S.ukur(); ok(); } });
    S.lepas(() => { for (const [j, f] of pasang) c.removeEventListener(j, f); });
  });
  /* ketuk seirama: tiap(fase 0..1) menggambar; ketukan dihitung bila di puncak (fase .35–.65) */
  T.irama = (tombol, kali, periode, tiap, pesan) => new Promise(ok => {
    let n = 0, t = 0, siklus = -1, terakhir = -1;
    const h = S.tiap((dt) => { t += dt; siklus = Math.floor(t / periode); const f = t / periode % 1; tiap?.(f); S.ukur(f, [.3, .7]); });
    T.tombol([["irama", tombol, `0/${kali}`, { utama: true, turun: () => {
      const f = t / periode % 1;
      if (f < .3 || f > .7 || siklus === terakhir) return T.salah(pesan);
      terakhir = siklus; n++; S.sfx("pilih", .5); const s = S.el.querySelector('[data-t="irama"] small'); if (s) s.textContent = `${n}/${kali}`;
      if (n >= kali) { h(); S.tombol(); S.ukur(); ok(); }
    } }]]);
  });
  /* orang tambahan: penghuni (rambut putih) atau rekan */
  T.orang = async (x, z, ry = 0, o2 = {}) => {
    const o = await S.orang({ skinTone: o2.kulit || "light", hairColor: o2.rambut || "#c9ccd1", body: o2.badan, equipped: { rambut: o2.model || "hr_kmid", pakaian: o2.baju || "hoodie_hijau", celana: "clc_bahan_hitam", sepatu: "shirose_sepatu" } }, true);
    o.grup.scale.setScalar(.95); o.kanan.ke(-52, 118, 14); o.kiri.ke(52, 118, 14); ctx.benda.add(o.grup); o.grup.position.set(x, 0, z); o.grup.rotation.y = ry; return o;
  };
  /* n = 1 duduk, 0 berdiri (alas kursi setinggi .45) */
  T.duduk = (o, n = 1) => { o.R.duduk(n); o.alas.visible = n === 0; o.grup.position.y = -.38 * n; };
  /* berbaring telentang di kasur: kepala ke kiri layar. Kembalian: poros untuk memiringkan badan */
  T.baring = (o, x, z, tinggi = BED) => { const p = T.ada(g3(), x + 2.1, tinggi + .35, z); p.add(o.grup); o.grup.position.set(0, 0, 0); o.grup.rotation.set(-PI / 2, 0, PI / 2); o.alas.visible = false; return p; };
  T.tangan = (o, sisi, x, y, z, ms = 350) => { const L = o[sisi], d = L.pos.clone(); return S.gerak(ms, (t) => L.ke(d.x + (x - d.x) * t, d.y + (y - d.y) * t, d.z + (z - d.z) * t)); };
  T.santai = (o) => Promise.all([T.tangan(o, "kanan", -52, 118, 14), T.tangan(o, "kiri", 52, 118, 14)]);
  T.jalan = (o, x, z, v = 3.6) => { o.grup.position.y = 0; return ctx.jalan(o, x, z, v); };
  T.pergi = async (x, z, jp) => { await ctx.pergi(x, z, jp); };
  T.bungkuk = async (o = aku) => { await S.gerak(900, (t) => o.bungkuk(Math.sin(t * PI) * .55)); o.bungkuk(0); };
  T.tutup = async () => {
    S.tombol(); S.ukur(); ctx.sorak(aku); T.bilang("よくできました！"); await ctx.lanjut();
    ctx.kosongkan();
    for (const { o, p, r } of asal) { o.grup.position.copy(p); o.grup.position.y = 0; o.grup.rotation.set(0, r, 0); o.bungkuk(0); o.kanan.ke(-52, 118, 14); o.kiri.ke(52, 118, 14); }
  };
  return T;
}

/* ---------- potongan aksi yang dipakai lagi pada hari ulangan ---------- */
async function ukurSuhu(T, o, x, z) {
  const termo = T.ada(g3(balok(.6, .12, .12, "#ffffff"), balok(.16, .13, .13, "#c0c7ce", -.34, 0, 0)), x, 1.5, z + 1);
  const kanan = T.ada(label("💪", "右[みぎ]わき", .8), x - .9, 2, z + .7), kiri = T.ada(label("⚠️", "左[ひだり]（まひ）", .8), x + .9, 2, z + .7);
  await T.pilih([[kanan, "右[みぎ]のわき"], [kiri, "左[ひだり]のわき", "Sisi kiri lumpuh. Ukur di sisi yang tidak lumpuh."]].map(([a, b, c]) => [a, ja(b), c]));
  await T.geser3(termo, [x - .35, 1.65, z + .35]); o.kanan.ke(-30, 150, 30);
  await T.tahan("🌡 わきを閉じる", 2000); T.S.bunyi.nada(1200, .25); kiri.removeFromParent(); kanan.removeFromParent(); termo.removeFromParent(); o.kanan.ke(-52, 118, 14);
}

/* ================= aksi per hari ================= */
export const AKSI = {
  /* H1: keliling panti, singkirkan bahaya, sapa sejajar mata, biarkan memilih baju */
  "3d-kenalan": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4, .4, 1); T.posisi(aku, 1.4, 1.4, -.4);
    T.ada(g3(pintu()), -5.2, 0, -2.6); T.ada(label("🚪", "玄関[げんかん]"), -4.4, 3.9, -2.6);
    T.ada(meja(), 0, 0, -3.6); T.ada(label("🍚", "食堂[しょくどう]"), 0, 2.4, -3.6);
    const bed = T.ada(kasur(), 4.6, 0, -2.4); bed.scale.setScalar(.6); T.ada(label("🛏", "居室[きょしつ]"), 4.6, 2.2, -2.4);
    const sato = await T.orang(3.4, -.4, -.3, { rambut: "#3b2a22", baju: "kaos_kuning" });
    T.kam(0, 1.4, -1, 10, 6, [0, .8, 1]);
    T.langkah(0, "Jalan ke staf di dekat ruang makan, lalu membungkuk."); await T.pergi(2.4, .2, "職員[しょくいん]にあいさつします"); aku.grup.rotation.y = .9; sato.grup.rotation.y = -1.1;
    await T.tahan("🙇 おはようございます", 1000, (v) => { aku.bungkuk(v * .55); }); ucapkan("おはようございます。"); aku.bungkuk(0); await T.bungkuk(sato); await T.ok();
    /* bahaya di lantai */
    const air = T.ada(pipa(.6, .02, "#6cc4f0"), -1.4, .05, .6), kabel = T.ada(g3(), 2, .06, 1.7), kursiAman = T.ada(kursi(), -3, 0, -1.6); for (let i = 0; i < 9; i++) kabel.add(balok(.3, .05, .06, "#1a1d22", i * .25 - 1, 0, Math.sin(i * 1.4) * .22));
    for (const [i, benda, jp, x, z] of [[1, air, "ぬれた床[ゆか]", -1.4, .6], [2, kabel, "コード", 2, 1.7]]) {
      T.kam(0, 1, 0, 8, 5.4, [0, 1.1, 1]); T.langkah(i, "Ketuk bahaya yang harus disingkirkan.");
      await T.pilih([[benda, ja(jp)], [kursiAman, ja("いす"), "Kursi yang rapi di tepi bukan bahaya. Lihat lantainya."]]);
      await T.pergi(x - 1, z + .2, "安全[あんぜん]を確認[かくにん]します"); aku.grup.rotation.y = PI / 2;
      aku.kanan.ke(-24, 110, 80); await T.usap(i === 1 ? "🧽 拭[ふ]く" : "🧹 片付[かたづ]ける"); const s0 = benda.scale.x; await S.gerak(350, (t) => benda.scale.setScalar(s0 * (1 - t) + .001)); benda.visible = false; aku.kanan.ke(-52, 118, 14); await T.ok();
    }
    /* penghuni di kursi */
    T.ada(kursi(), -.6, 0, -1.4); const yamada = await T.orang(-.6, -1.4, 0); T.duduk(yamada);
    T.kam(0, 1.6, -1, 6.5, 4.6);
    T.langkah(3, "Dekati Yamada-san, lalu turunkan badan sampai mata sejajar."); await T.pergi(1, -.4, "利用者[りようしゃ]さんのところへ行[い]きます"); aku.grup.rotation.y = -.9;
    await T.takar("🧎 腰[こし]を落[お]とす", [.55, .8], (v) => { aku.grup.position.y = -v * .9; }, ["Masih dari atas: mata belum sejajar.", "Terlalu rendah."]); ucapkan("はじめまして。よろしくお願[ねが]いします。"); await T.ok();
    const b1 = T.ada(g3(balok(.8, .9, .2, "#d65a6a"), label("👚", "赤[あか]", .6)), .5, 1.9, .2), b2 = T.ada(g3(balok(.8, .9, .2, "#4a78d6"), label("👕", "青[あお]", .6)), -1.7, 1.9, .2);
    b1.children[1].position.y = b2.children[1].position.y = .8;
    T.langkah(4, "Tanyakan, lalu TUNGGU Yamada-san memilih. Jangan memilihkan.");
    await new Promise(ok => {
      let tunggu = 0, tekan = false;
      T.tombol([["tunggu", "⏳ 待[ま]つ", "Tahan: menunggu dengan sabar", { utama: true, turun: () => { tekan = true; }, naik: () => { tekan = false; } }], ["pilih", "👕 これにしましょう", "Pilihkan baju", { turun: () => T.salah("Keputusan ada pada pengguna sendiri.") }]]);
      const h = S.tiap((dt, t) => { tunggu = jepit(tunggu + (tekan ? dt / 3 : 0)); S.ukur(tunggu); yamada.kepala(Math.sin(t * 2) * .35 * (1 - tunggu), 0); if (tunggu >= 1) { h(); S.tekan.tunggu = false; S.tombol(); S.ukur(); ok(); } });
    });
    await T.tangan(yamada, "kanan", -75, 190, 60); ucapkan("青[あお]いのがいいです。"); await T.geser3(b2, [-.6, 1.4, -.9], 700, .6); await T.ok(); await T.tutup();
  },

  /* H2: rahasia, privasi, tanpa pengekangan, dan panggil perawat untuk tindakan medis */
  "3d-rahasia": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -3.2, .8, .8); T.posisi(aku, 1.6, 1.2, -.4);
    const mj = T.ada(meja(), 0, 0, -1), berkas = T.ada(map(), -.4, 1.28, -.9), sampul = g3(balok(.75, .04, .55, "#e8a33a", .37, 0, 0)); sampul.position.set(-.37, .08, 0); sampul.rotation.z = 2.7; berkas.add(sampul);
    const hp = T.ada(g3(balok(.3, .06, .55, "#1a1d22"), label("📱", "SNS", .55)), .8, 1.25, -.8); hp.children[1].position.y = .6;
    const lem = T.ada(lemari(), -2.6, 0, -2.2);
    T.kam(-.6, 1.5, -1, 6.4, 4.6);
    T.langkah(0, "Catatan penghuni terbuka di meja. Ketuk untuk menutupnya."); await T.pilih([[berkas, ja("記録[きろく]")], [hp, ja("スマホ"), "Informasi pribadi tidak boleh difoto atau diunggah."]]);
    await S.gerak(400, (t) => { sampul.rotation.z = 2.7 * (1 - t); }); await T.ok();
    T.langkah(1, "Simpan catatan di tempat yang aman."); await T.pilih([[lem, ja("棚[たな]にしまう")], [hp, ja("写真[しゃしん]を撮[と]る"), "Jangan dipotret tanpa izin."], [mj, ja("机[つくえ]に置[お]く"), "Di meja, orang lain bisa membacanya."]]);
    await T.geser3(berkas, [-2.6, 1.5, -1.75], 700, .7); berkas.visible = false; await T.ok();
    /* privasi */
    const yamada = await T.orang(2.6, -2.2, 0); const tr = T.ada(tirai(), 4.6, 0, -1); tr.scale.x = .15;
    T.kam(2, 1.8, -1.4, 5.4, 4.6); T.langkah(2, "Yamada-san akan berganti baju. Tarik tirainya.");
    await T.tahan("🪟 カーテンを閉[し]める", 1400, (v) => { tr.scale.x = .15 + v * 1.4; tr.position.x = 4.6 - v * 3.2; }); await T.ok(); tr.visible = false;
    /* lepas pengekangan */
    T.ada(kursi(), 2.6, 0, -2.2); T.duduk(yamada);
    const sabuk = T.ada(g3(donat(.52, .09, cat("#a03c2c", .7), 0, 0, 0)), 2.6, 1.05, -2.15); sabuk.children[0].rotation.x = PI / 2;
    T.langkah(3, "Ada sabuk yang membuatnya tidak bisa bangkit (身体拘束). Apa yang kamu lakukan?"); await T.pilih([[sabuk, ja("ベルトを外[はず]して、そばで見守[みまも]る")], [null, ja("もっと強[つよ]く締[し]める"), "Itu pembatasan fisik: dilarang."], [null, ja("部屋[へや]に鍵[かぎ]をかける"), "Mengurung pengguna juga pembatasan fisik."]]);
    aku.grup.position.set(1.4, 0, -1.4); aku.grup.rotation.y = 1.9; aku.kanan.ke(-20, 130, 80); await T.tahan("✋ ほどく", 1500, (v) => { sabuk.children[0].scale.setScalar(1 + v * .5); }); sabuk.visible = false; aku.kanan.ke(-52, 118, 14); await T.ok();
    /* tindakan medis = perawat */
    const ns = await T.orang(-1.4, 1.6, 2.5, { rambut: "#2b1d16", baju: "kemeja_putih", badan: "female" }); T.ada(label("👩‍⚕️", "看護師[かんごし]", .8), -1.4, 4.9, 1.6);
    const obat = T.ada(g3(balok(.6, .4, .4, "#ffffff"), balok(.3, .1, .02, "#e23b3b", 0, 0, .22), balok(.1, .3, .02, "#e23b3b", 0, 0, .22)), .3, 1.42, -.9);
    T.kam(0, 1.6, -.4, 7, 5); T.langkah(4, "Yamada-san bertanya soal obat dan lukanya. Siapa yang menangani?"); await T.pilih([[ns.grup, ja("看護師[かんごし]さんに伝[つた]える")], [obat, ja("自分[じぶん]で処置[しょち]する"), "Staf perawat lansia pada prinsipnya tidak melakukan tindakan medis."]]);
    await T.pergi(-.3, 1.8, "看護師[かんごし]さんに伝[つた]えます"); aku.grup.rotation.y = -PI / 2; await T.bungkuk(); await T.ok(); await T.tutup();
  },

  /* H3: cuci tangan lengkap + sarung tangan */
  "3d-tangan": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -2.8, .6, .9); T.posisi(aku, 1.9, -.2, -.9);
    T.ada(wastafel(), 0, 0, -1.4);
    const cincin = T.ada(donat(.13, .04, cat("#ffd23f", .3), 0, 0, 0), -.55, 1.3, -1.1), jam = T.ada(g3(donat(.2, .06, cat("#30343a", .6), 0, 0, 0), bulat(.12, "#c0c7ce", 0, .2, 0)), .5, 1.35, -1.1), baki = T.ada(balok(.7, .08, .5, "#b98656"), 1.5, 1.15, -1);
    const sabun = T.ada(g3(pipa(.16, .45, "#ff9ecb", 0, .22, 0), pipa(.05, .18, "#ffffff", 0, .52, 0)), -.75, 1.15, -1.6);
    T.kam(0, 1.6, -1.1, 4, 3.4, [0, .7, 1]);
    T.langkah(0, "Ketuk cincin dan jam tangan untuk melepasnya.");
    for (const [o, n] of [[cincin, "指輪[ゆびわ]"], [jam, "腕時計[うでどけい]"]]) { await T.pilih([[o, ja(n)]]); await T.geser3(o, [1.5, 1.28, -1], 500, .5); S.sfx("pilih"); }
    await T.ok();
    const air = T.ada(pipa(.07, .45, "#6cc4f0"), 0, 1.4, -1.35); air.visible = false;
    T.langkah(1, "Nyalakan air, basahi, lalu ambil sabun."); await T.pilih([[null, ja("水[みず]を出[だ]す")]]); air.visible = true; await T.pilih([[sabun, ja("石[せっ]けん")], [baki, ja("指輪[ゆびわ]"), "Cincin sudah dilepas. Ambil sabunnya."]]);
    /* tangan besar dengan bagian yang sering terlewat */
    const tangan = T.ada(g3(), 0, 2.7, -.4), kulit = aku.kulit, jari = [];
    tangan.add(balok(1.1, 1, .35, kulit, 0, 0, 0, .16), balok(.75, .45, .32, kulit, 0, -.7, 0, .12));
    for (let i = 0; i < 4; i++) { const j = balok(.24, i === 0 || i === 3 ? .72 : .9, .3, kulit, -.42 + i * .28, .9, 0, .11); jari.push(j); tangan.add(j); }
    const jempol = balok(.28, .75, .3, kulit, -.75, .05, 0, .13); jempol.rotation.z = .8; tangan.add(jempol);
    const buih = (x, y) => { for (let i = 0; i < 7; i++) { const b = bulat(.07 + Math.random() * .06, "#ffffff", x + (Math.random() - .5) * .4, y + (Math.random() - .5) * .35, .24); tangan.add(b); } };
    T.kam(0, 2.6, -.4, 3, 3.6, [0, .05, 1]);
    for (const [jp, x, y] of [["手[て]の甲[こう]", 0, 0], ["指[ゆび]の間[あいだ]", 0, .55], ["親指[おやゆび]のつけ根[ね]", -.65, -.1], ["指先[ゆびさき]", .1, 1.3], ["手首[てくび]", 0, -.75]]) {
      const t = label("🫧", jp, .65); t.position.set(x + .8, y, .5); tangan.add(t);
      T.langkah(2, `Gosok: ${polos(jp)} — usap layar.`, false); await T.usap("🫧 こする"); buih(x, y); t.removeFromParent(); S.sfx("pilih");
    }
    await T.ok(); tangan.visible = false;
    T.kam(0, 1.6, -1.1, 4, 3.4, [0, .7, 1]);
    T.langkah(3, "Bilas sampai bersih, lalu keringkan."); const tisu = T.ada(balok(.4, .5, .25, "#ffffff"), -1.25, 1.5, -1.3), lap = T.ada(handuk("#9fd0e8"), .8, 1.9, -1.4);
    await T.tahan("🚿 流[なが]す", 1500); air.visible = false; await T.pilih([[tisu, ja("ペーパータオル")], [lap, ja("ぬれたタオル"), "Handuk basah bersama menyebarkan kuman. Pakai tisu."]]); await T.geser3(tisu, [0, 1.6, -.9]); await T.usap("🤲 拭[ふ]く"); tisu.visible = false; await T.ok();
    const sarung = T.ada(g3(balok(.4, .5, .2, "#7ec8f0"), label("🧤", "手袋[てぶくろ]", .55)), -.4, 1.5, -.9), celemek = T.ada(g3(balok(.5, .6, .06, "#f4f7fb"), label("🦺", "エプロン", .55)), .6, 1.5, -.9); sarung.children[1].position.y = celemek.children[1].position.y = .65;
    lap.visible = false; T.langkah(4, "Kenakan sarung tangan dan celemek sekali pakai."); await T.pilih([[sarung, ja("手袋[てぶくろ]")]]); sarung.visible = false; for (const s of ["kanan", "kiri"]) aku[s].tangan.add(bulat(15, "#7ec8f0"));
    await T.pilih([[celemek, ja("エプロン")]]); celemek.visible = false; const ap = balok(.62, .9, .06, "#f4f7fb", 0, 1.35, .42); aku.grup.add(ap); await T.ok();
    ap.removeFromParent(); for (const s of ["kanan", "kiri"]) aku[s].tangan.children.filter(c => c.isMesh).forEach(c => c.removeFromParent()); await T.tutup();
  },

  /* H4: tanda vital — suhu, napas, nadi, tekanan darah */
  "3d-vital": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -2.9, .2, 1); T.posisi(aku, 1.9, -.4, -1);
    T.ada(kursi(), 0, 0, -1.2); const y = await T.orang(0, -1.2); T.duduk(y);
    T.kam(0, 2, -.8, 4.6, 4.2, [0, .2, 1]);
    T.langkah(0, "Pilih ketiak yang benar, lalu tahan sampai bunyi."); await ukurSuhu(T, y, 0, -1.2); await T.ok();
    T.langkah(1, "Ketuk tepat saat dada naik.");
    const dada = T.ada(pipa(.46, .7, "#ffffff"), 0, 1.2, -1.15); dada.material = dada.material.clone(); dada.material.transparent = true; dada.material.opacity = .35;
    await T.irama("🫁 吸[す]った", 5, 2.4, (f) => { const s = 1 + Math.max(0, Math.sin(f * PI)) * .22; dada.scale.set(s, 1, s); y.kepala(0, -Math.max(0, Math.sin(f * PI)) * .08); }, "Hitung sekali tiap dada naik."); dada.visible = false; await T.ok();
    T.langkah(2, "Letakkan jari di pergelangan tangan (arteri radialis).");
    y.kanan.ke(-40, 150, 80); const pergelangan = T.ada(bulat(.14, "#ff6b8a"), -.38, 1.14, -.4), dahi = T.ada(bulat(.14, "#c0c7ce"), 0, 3.1, -.35), lutut = T.ada(bulat(.14, "#c0c7ce"), .35, .7, -.2);
    await T.pilih([[pergelangan, ja("手首[てくび]")], [dahi, ja("額[ひたい]"), "Denyut diukur di pergelangan tangan."], [lutut, ja("ひざ"), "Denyut diukur di pergelangan tangan."]]); dahi.visible = lutut.visible = false; aku.grup.position.set(1.4, 0, -.2); aku.kanan.ke(-10, 140, 85);
    await T.irama("💓 ドクン", 6, 1.1, (f) => pergelangan.scale.setScalar(1 + Math.max(0, Math.sin(f * PI)) * .9), "Ikuti iramanya: ketuk saat titik membesar."); pergelangan.visible = false; await T.ok();
    T.langkah(3, "Pasang manset, pompa, berhenti di daerah hijau."); const manset = T.ada(pipa(.19, .42, "#2c5aa0"), -1.4, 1.3, -.3), tensi = T.ada(g3(balok(.8, .55, .25, "#f4f7fb"), balok(.55, .32, .03, "#30343a", 0, 0, .14)), 1.1, 1.2, -.3);
    await T.pilih([[manset, ja("腕帯[わんたい]を巻[ま]く")], [tensi, ja("血圧計[けつあつけい]"), "Pasang mansetnya dulu."]]); await T.geser3(manset, [-.48, 1.55, -1]); manset.rotation.z = -.5;
    await T.takar("🎈 加圧[かあつ]する", [.65, .85], (v) => manset.scale.set(1 + v * .35, 1, 1 + v * .35), ["Pompaan kurang.", "Terlalu kencang, lengannya sakit."]); S.bunyi.desis(.1, 2000, 1); await T.ok(); await T.tutup();
  },

  /* H5: curiga dehidrasi */
  "3d-dehidrasi": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4, .6, 1); T.posisi(aku, 1.7, -.2, -1);
    T.ada(kursi(), 0, 0, -1.4); const y = await T.orang(0, -1.4); T.duduk(y); y.kepala(0, .12);
    const ns = await T.orang(-3, -2.4, .7, { rambut: "#2b1d16", baju: "kemeja_putih", badan: "female" }); T.ada(label("👩‍⚕️", "看護師[かんごし]", .8), -3, 4.9, -2.4);
    const termostat = T.ada(g3(balok(.8, 1, .15, "#f4f7fb"), label("🌡", "エアコン", .7), pipa(.06, 1.8, "#8a8f96", 0, -1.4, 0)), 2.9, 2.3, -2); termostat.children[1].position.y = .9;
    T.kam(0, 2.2, -1.2, 3.6, 3.4, [0, .15, 1]);
    T.langkah(0, "Periksa mulut dan kulitnya."); const mulut = T.ada(bulat(.13, "#ff6b8a"), 0, 2.15, -.7), lengan = T.ada(bulat(.15, "#ffb347"), -.55, 1.35, -1.1), sepatu = T.ada(bulat(.15, "#c0c7ce"), .2, .3, -.7);
    await T.pilih([[mulut, ja("口[くち]の中[なか]")], [sepatu, ja("くつ"), "Tanda kering terlihat di mulut dan kulit."]]); mulut.visible = false; S.kata(`👄 ${ja("口[くち]が乾[かわ]いています。")}`); await S.tunggu(900);
    T.bilang("Sekarang kulitnya."); await T.pilih([[lengan, ja("皮膚[ひふ]")], [sepatu, ja("くつ"), "Periksa kulit."]]); lengan.visible = sepatu.visible = false; S.kata(`✋ ${ja("皮膚[ひふ]も乾[かわ]いています。")}`); await S.tunggu(700); await T.ok();
    T.kam(-1, 1.6, -1.2, 7, 5); T.langkah(1, "Lapor ke perawat dulu."); await T.pergi(-2, -1.4, "看護師[かんごし]さんに報告[ほうこく]します"); aku.grup.rotation.y = -2; await T.bungkuk(); ucapkan("はい、水分[すいぶん]をお願[ねが]いします。"); await T.jalan(ns, -1.6, -2); await T.ok();
    const g = T.ada(gelas("#8fd0f5"), 1.4, 1.6, -.6);
    T.langkah(2, "Beri minum sedikit demi sedikit."); await T.jalan(aku, 1.2, -.7); aku.grup.rotation.y = -1.9; T.kam(0, 2, -1.1, 4, 3.6, [0, .2, 1]); await T.geser3(g, [.35, 2, -.7]); aku.kanan.ke(-10, 195, 85);
    for (let i = 0; i < 2; i++) { await T.takar("🥤 ひと口[くち]", [.25, .45], (v) => { g.rotation.z = v * 1.3; y.kepala(0, v * .1); }, ["Belum terminum.", "Terlalu banyak sekaligus, bisa tersedak."]); ucapkan("ゴックン"); await S.gerak(300, (t) => { g.rotation.z *= 1 - t; }); }
    g.visible = false; aku.kanan.ke(-52, 118, 14); await T.ok();
    T.kam(1.4, 2, -1.4, 5, 4); T.langkah(3, "Atur suhu ruangan supaya nyaman."); await T.jalan(aku, 2.4, -1.2); aku.grup.rotation.y = 2.4; aku.kanan.ke(-20, 240, 60);
    await T.takar("❄️ 温度[おんど]を調節[ちょうせつ]", [.45, .65], (v) => { S.langit.color.setRGB(1 - v * .25, 1 - v * .05, 1); }, ["Masih panas.", "Terlalu dingin."]); S.langit.color.set("#ffffff"); await T.ok(); await T.tutup();
  },

  /* H6: menyimak — hadapkan badan, sejajarkan mata, mengangguk, ulangi kata */
  "3d-menyimak": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -3.2, -1.4, 1.2); T.posisi(aku, 1.4, -1, .9);
    T.ada(kursi(), -.9, 0, -1); const y = await T.orang(-.9, -1, PI / 2); T.duduk(y); T.ada(kursi("#8a9bb0"), 1.4, 0, -1).rotation.y = -PI / 2;
    T.kam(0, 2, -1, 5.4, 4, [0, .25, 1]);
    T.langkah(0, "Putar badanmu sampai tepat menghadap Yamada-san.");
    await new Promise(ok => {
      let d = 0; T.tombol([["ki", "⟲ 左[ひだり]へ", "Tahan", { turun: () => { d = 1; }, naik: () => { d = 0; } }], ["ka", "右[みぎ]へ ⟳", "Tahan", { turun: () => { d = -1; }, naik: () => { d = 0; } }]]);
      let diam = 0; const h = S.tiap((dt) => { aku.grup.rotation.y += d * dt * 2; const s = Math.atan2(Math.sin(aku.grup.rotation.y + PI / 2), Math.cos(aku.grup.rotation.y + PI / 2)), pas = Math.abs(s) < .25; S.ukur(jepit(1 - Math.abs(s) / PI), [.9, 1]); diam = pas && !d ? diam + dt : 0; if (diam > .4) { h(); S.tombol(); S.ukur(); aku.grup.rotation.y = -PI / 2; ok(); } });
    }); await T.ok();
    T.langkah(1, "Samakan tinggi mata."); await T.takar("🪑 座[すわ]る", [.75, .95], (v) => { aku.R.duduk(v); aku.grup.position.y = -.38 * v; }, ["Masih lebih tinggi darinya.", "Pas-kan lagi."]); T.duduk(aku); await T.ok();
    T.langkah(2, "Mengangguk saat ia berhenti bicara (daerah hijau).");
    await T.irama("🙂 はい、はい", 4, 2.2, (f) => { const bicara = f < .3 || f > .7; y.kepala(bicara ? Math.sin(f * 40) * .08 : 0, bicara ? Math.sin(f * 60) * .07 : 0); aku.kepala(0, !bicara ? Math.sin(f * 18) * .16 : 0); }, "Jangan memotong saat ia masih bicara."); aku.kepala(0, 0); await T.ok();
    const k1 = T.ada(label("👵", "母[はは]", .9), -1.2, 3.9, -.6);
    T.langkah(3, "Ia berkata: 「母のことを思い出すんです。」 Ulangi katanya."); ucapkan("母[はは]のことを思[おも]い出[だ]すんです。");
    await T.pilih([[null, ja("お母[かあ]さんのことを思[おも]い出[だ]すんですね。")], [null, ja("そんなことより、ご飯[はん]にしましょう。"), "Itu mengabaikan ceritanya."], [null, ja("なぜですか。なぜですか。"), "Terus bertanya 'mengapa' membuat ia merasa disudutkan."]]);
    k1.visible = false; ucapkan("ええ、そうなんです。"); await T.ok(); T.duduk(aku, 0); await T.tutup();
  },

  /* H7: menyapa pengguna dengan gangguan penglihatan */
  "3d-sapa": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -3.6, -.4, 1); T.posisi(aku, 2.6, 1.8, -.6);
    T.ada(kursi(), 0, 0, -1.6); const y = await T.orang(0, -1.6); T.duduk(y);
    T.ada(balok(.75, .16, .1, "#1a1d22"), 0, 2.72, -.82);
    const titik = [[0, .6, "正面[しょうめん]"], [0, -3.4, "後[うし]ろ"], [2.4, -1.6, "横[よこ]"]].map(([x, z, n]) => { const g = T.ada(g3(donat(.55, .07, cat("#ffd23f", .5), 0, .06, 0), label("👣", n, .75)), x, 0, z); g.children[0].rotation.x = PI / 2; g.children[1].position.y = .65; return [g, n, x, z]; });
    T.kam(0, 1.2, -1.2, 7, 5.6, [0, .9, 1]);
    T.langkah(0, "Yamada-san sulit melihat. Dari mana kamu mendekat? Ketuk lingkaran.");
    await T.pilih(titik.map(([g, n], i) => [g, ja(n), i === 1 ? "Dari belakang ia terkejut." : "Lebih baik dari depan."])); for (const [g] of titik) g.visible = false; await T.pergi(0, .6, "正面[しょうめん]に立[た]ちます"); aku.grup.rotation.y = PI; await T.ok();
    T.kam(0, 2, -.6, 4.4, 4, [.9, .35, 1]);
    for (const [i, t, salah] of [[1, "「山田[やまだ]さん」", "「ねえ、ちょっと」"], [2, "「介護[かいご]の担当[たんとう]です。」と名前[なまえ]を言[い]う", "何[なに]も言[い]わない"], [3, "「今[いま]から食堂[しょくどう]へ行[い]きましょう。」", "黙[だま]って立[た]たせる"]]) {
      T.langkah(i, "Pilih yang kamu lakukan."); await T.pilih([[null, ja(t)], [null, ja(salah), "Sapa, sebut nama, lalu jelaskan sebelum menyentuh."], [y.grup, ja("手[て]を引[ひ]っ張[ぱ]る"), "Jangan menyentuh tiba-tiba."]]); ucapkan(t.replace("と名前[なまえ]を言[い]う", "")); await y.kepala(0, .12); await T.ok();
    }
    y.kepala(0, 0);
    T.langkah(4, "Tunggu ia mengangguk, baru ulurkan tanganmu."); let setuju = false;
    await new Promise(ok => {
      let t = 0; const h = S.tiap((dt) => { t += dt; if (t > 2.5) { setuju = true; y.kepala(0, Math.abs(Math.sin(t * 5)) * .2); } });
      T.tombol([["pegang", "🤝 手[て]を添[そ]える", "Sentuh tangannya", { utama: true, turun: () => { if (!setuju) return T.salah("Belum ada persetujuan. Tunggu."); h(); S.tombol(); ok(); } }]]);
    });
    ucapkan("はい、お願[ねが]いします。"); aku.grup.position.set(0, 0, .25); aku.kanan.ke(-14, 160, 88); y.kiri.ke(14, 150, 88); y.kepala(0, 0); await T.ok(); await T.tutup();
  },

  /* H8: amati, ukur, catat 5W1H, lapor */
  "3d-lapor": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4, 1.2, 1); T.posisi(aku, 1, .6, PI);
    T.ada(kasur(), 0, 0, -1.6); const s = await T.orang(0, 0); T.baring(s, -.3, -1.6).rotation.x = -1.2;
    const merah = T.ada(bulat(.13, "#e23b3b"), .55, 1.45, -1.05), tumit = T.ada(bulat(.13, "#f2c29b"), 1.95, 1.2, -1.3), pundak = T.ada(bulat(.13, "#f2c29b"), -.5, 1.6, -1.1);
    T.kam(0, 1.6, -1.2, 5.6, 4, [0, .6, 1]);
    T.kepala = `<b>${ja(a.judul)}</b>`; T.bilang("Amati punggung Sasaki-san. Ketuk bagian yang berbeda dari biasanya."); ucapkan("皮膚[ひふ]をよく見[み]てください。");
    await T.pilih([[merah, ja("腰[こし]")], [tumit, ja("かかと"), "Tumit normal. Cari yang memerah."], [pundak, ja("肩[かた]"), "Bahu normal. Cari yang memerah."]]); tumit.visible = pundak.visible = false;
    const penggaris = T.ada(balok(.1, .06, .1, "#ffd23f"), .55, 1.62, -.95);
    T.bilang("Ukur lebar kemerahannya."); await T.takar("📏 測[はか]る", [.4, .55], (v) => { penggaris.scale.x = .5 + v * 7; }, ["Belum selebar kemerahannya.", "Kepanjangan."]); penggaris.visible = false; await T.ok();
    const papan = T.ada(g3(balok(3.4, 2.2, .1, "#5a4632"), balok(3.2, 2, .04, "#fdfdf8", 0, 0, .07)), -.4, 3, -2.9), nama = ["いつ", "どこ", "何[なに]", "報告[ほうこく]"];
    const kartu = [2, 0, 3, 1].map((k, i) => { const c = T.ada(label(["🕗", "🚪", "🔴", "👩‍⚕️"][k], nama[k], .85), -1.8 + i * 1.15, 1.9, .3); c.userData.k = k; return c; });
    T.kam(0, 2.4, -1, 5.4, 5, [0, .2, 1]);
    for (let i = 0; i < 4; i++) {
      T.langkah(i, `Tempel kartu berikutnya ke buku catatan (5W1H). ${i + 1}/4`);
      const sisa = kartu.filter(c => c.userData.k >= i); await T.pilih(sisa.map(c => [c, ja(nama[c.userData.k]), "Urutkan: kapan, di mana, apa, lalu tindakan."]), sisa.findIndex(c => c.userData.k === i));
      const c = sisa.find(c => c.userData.k === i); await T.geser3(c, [-.4 + (i % 2 ? .75 : -.75), i < 2 ? 3.45 : 2.65, -2.7], 500, .4); S.sfx("pilih");
    }
    await T.ok();
    const ns = await T.orang(3.6, .6, -1.2, { rambut: "#2b1d16", baju: "kemeja_putih", badan: "female" }); T.kam(1, 1.8, -.4, 7.4, 5, [0, .5, 1]);
    T.bilang("Bawa catatan itu ke perawat."); await T.pergi(2.4, .7, "看護師[かんごし]さんに報告[ほうこく]します"); aku.grup.rotation.y = PI / 2; await T.bungkuk(); ucapkan("分[わ]かりました。すぐ見[み]に行[い]きます。"); papan.visible = false; await T.jalan(ns, 1.6, -.3); await T.ok(); await T.tutup();
  },

  /* H9a: berjalan dengan tongkat tiga gerakan, lalu naik-turun satu anak tangga */
  "3d-tongkat": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, .4, -3.2, .1); T.posisi(aku, 2.8, 1.6, PI / 2);
    const y = await T.orang(-2.2, -.6, PI / 2), st = T.ada(tongkat(), -2.1, 0, .1), anak = T.ada(balok(2.4, .35, 2.2, "#c8b89a"), 2.6, .17, -.6);
    const titik = [["患側[かんそく]の後[うし]ろ", -3.4, -1.2], ["健側[けんそく]の後[うし]ろ", -3.4, .6], ["前[まえ]", -.4, -.6]].map(([n, x, z]) => { const g = T.ada(g3(donat(.45, .07, cat("#ffd23f", .5), 0, .06, 0), label("👣", n, .75)), x, 0, z); g.children[0].rotation.x = PI / 2; g.children[1].position.y = .6; return [g, n, x, z]; });
    T.kam(-1, 1.4, -.4, 6.4, 4.8, [0, .6, 1]);
    T.langkah(0, "Sasaki-san lumpuh sisi kiri (sisi jauh dari kamera), tongkat di tangan kanan. Di mana kamu berdiri?");
    await T.pilih(titik.map(([g, n], i) => [g, ja(n), i === 1 ? "Yang perlu dijaga adalah sisi sakit." : "Staf berdiri di belakang sisi sakit."])); for (const [g] of titik) g.visible = false; await T.jalan(aku, -3.4, -1.2); aku.grup.rotation.y = PI / 2; aku.kanan.ke(-20, 140, 80); await T.ok();
    const kaki = [T.ada(balok(.45, .06, .25, "#e23b3b"), -2.1, .05, -1), T.ada(balok(.45, .06, .25, "#3a9d5d"), -2.1, .05, -.25)];
    const B = () => [[st, ja("杖[つえ]")], [kaki[0], ja("患側[かんそく]の足[あし]（左[ひだり]）")], [kaki[1], ja("健側[けんそく]の足[あし]（右[みぎ]）")]];
    const maju = async (i) => { if (i === 0) await T.geser3(st, [st.position.x + .65, st.position.y, st.position.z], 450, .35); else await T.geser3(kaki[i - 1], [kaki[i - 1].position.x + .65, .05, kaki[i - 1].position.z], 450, .25); if (i === 2) { const x = y.grup.position.x + .65; await Promise.all([T.jalan(y, x, -.6, 1.6), T.jalan(aku, x - 1.2, -1.2, 1.6)]); y.grup.rotation.y = aku.grup.rotation.y = PI / 2; } };
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { T.langkah(i + 1, `Langkah ${r + 1}/2 — beri aba-aba: ketuk yang maju.`, !r); await T.pilih(B().map((b, j) => [b[0], b[1], "Urutan 3 gerakan: tongkat → sisi sakit → sisi sehat."]), i); await maju(i); S.sfx("pilih"); }
    await T.ok(); anak.position.x = y.grup.position.x + 2;
    const x0 = y.grup.position.x;
    for (const [naik, i, salah] of [[true, 4, "Naik tangga: kaki SEHAT dulu."], [false, 5, "Turun tangga: kaki SAKIT dulu."]]) {
      const h0 = naik ? 0 : .35, h1 = naik ? .35 : 0, tujuan = naik ? x0 + 1.4 : x0 + 3.7;
      T.langkah(i, `Tongkat dulu, lalu kaki yang mana?`); await T.pilih([[st, ja("杖[つえ]"), ""]]); await T.geser3(st, [tujuan + .3, h1, .1], 500, .5);
      await T.pilih([[kaki[naik ? 1 : 0], ja(naik ? "健側[けんそく]の足[あし]（右[みぎ]）" : "患側[かんそく]の足[あし]（左[ひだり]）")], [kaki[naik ? 0 : 1], ja(naik ? "患側[かんそく]の足[あし]（左[ひだり]）" : "健側[けんそく]の足[あし]（右[みぎ]）"), salah]]);
      await Promise.all([T.geser3(y.grup, [tujuan, h1, -.6], 900, .3), T.geser3(aku.grup, [tujuan - 1.3, h0, -1.2], 900, .3), T.geser3(kaki[0], [tujuan, h1 + .05, -1], 700, .3), T.geser3(kaki[1], [tujuan, h1 + .05, -.25], 700, .3)]); T.kam(tujuan - .5, 1.4, -.4, 6, 4.8, [0, .6, 1]); await T.ok();
    }
    await T.tutup();
  },

  /* H9b: kursi roda — periksa rem, dorong sendiri, turunan mundur */
  "3d-dorong": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, .2, -3.4, 0);
    const kr = T.ada(kursiRoda(), -2.6, 0, -.6); kr.rotation.y = PI / 2;
    const y = await T.orang(0, 0); kr.add(y.grup); y.grup.position.set(0, 0, -.05); T.duduk(y);
    T.posisi(aku, -3.9, -.6, PI / 2);
    y.kiri.ke(86, 110, 10);   // tangan menggantung dekat roda
    T.kam(-2.4, 1.6, -.6, 5, 4.2, [0, .45, 1]);
    const kakiL = T.ada(g3(balok(.3, .16, .45, "#30343a")), -1.4, .1, .4), roda = kr.userData.roda[1];
    T.langkah(0, "Naikkan kakinya ke sandaran kaki."); await T.pilih([[kakiL, ja("足[あし]を乗[の]せる")], [kr.userData.rem, ja("ブレーキを外[はず]す"), "Jangan lepas rem dulu."]]); await T.geser3(kakiL, [-1.62, .24, -.32]); await T.ok();
    T.langkah(1, "Tangannya dekat roda. Pindahkan ke pangkuan."); const tg = T.ada(bulat(.17, "#ff6b8a"), -2.5, 1.15, .35);
    await T.pilih([[tg, ja("手[て]をひざに置[お]く")], [roda, ja("そのまま押[お]す"), "Jari bisa terjepit roda."]]); tg.visible = false; y.kiri.ke(20, 112, 60); await T.ok();
    T.langkah(2, "Sekarang lepas remnya."); await T.pilih([[kr.userData.rem, ja("ブレーキを外[はず]す")], [null, ja("声[こえ]をかけずに押[お]す"), "Lepas rem, beri tahu, baru bergerak."]]); await S.gerak(300, (t) => { kr.userData.rem.rotation.x = .5 - t; }); await T.ok();
    T.langkah(3, "Beri tahu sebelum bergerak."); await T.pilih([[null, ja("「動[うご]きます。」")], [null, ja("黙[だま]って進[すす]む"), "Selalu beri tahu sebelum bergerak."]]); ucapkan("動[うご]きます。"); await S.tunggu(600); await T.ok();
    /* dorong dengan stik: lorong lalu undakan */
    const undak = T.ada(balok(.7, .22, 3, "#c8b89a"), 1.4, .11, -.6), meta = T.ada(g3(donat(.7, .08, cat("#3a9d5d", .5), 0, .08, 0), label("🍚", "食堂[しょくどう]", .8)), 4.6, 0, -.6); meta.children[0].rotation.x = PI / 2; meta.children[1].position.y = 3.4;
    const maju = async (sampai) => {
      T.tombol([["maju", "▶ 押[お]す", "Tahan untuk mendorong", { utama: true, turun: () => { S.tekan.dorong = true; }, naik: () => { S.tekan.dorong = false; } }]]);
      await new Promise(ok => { const h = S.tiap((dt) => { if (!S.tekan.dorong) return; kr.position.x = Math.min(sampai, kr.position.x + dt * 1.5); aku.grup.position.x = kr.position.x - 1.3; for (const r of kr.userData.roda) r.rotation.x += dt * 2.7; aku.R.langkah(Math.sin(S.t * 8) * .4); T.kam(kr.position.x, 1.6, -.6, 5.6, 4.4, [0, .45, 1]); if (kr.position.x >= sampai) { h(); S.tekan.dorong = false; S.tombol(); aku.R.langkah(0); ok(); } }); });
    };
    kakiL.visible = false; T.kepala = `<b>${ja("食堂[しょくどう]へ行[い]きます")}</b>`; T.bilang("Dorong pelan menuju ruang makan."); await maju(.2);
    T.kepala = `<b>${ja("段差[だんさ]に上[あ]がります")}</b>`; T.bilang("Ada undakan. Apa dulu?"); ucapkan("段差[だんさ]があります。上[あ]がります。");
    const tuas = T.ada(balok(.5, .12, .12, "#e23b3b"), -.9, .35, .1);
    await T.pilih([[tuas, ja("踏[ふ]んで前輪[ぜんりん]を上[あ]げる")], [undak, ja("そのままぶつける"), "Penghuni bisa terlempar ke depan."]]); tuas.visible = false;
    await S.gerak(600, (t) => { kr.rotation.z = t * .2; }); await S.gerak(700, (t) => { kr.position.x = .2 + t * 1.2; kr.position.y = t * .22; aku.grup.position.x = kr.position.x - 1.3; }); await S.gerak(400, (t) => { kr.rotation.z = .2 * (1 - t); }); await T.ok();
    T.kepala = `<b>${ja("下[くだ]り坂[ざか]です")}</b>`; T.bilang("Turunan curam di depan. Bagaimana menghadapnya?"); ucapkan("下[くだ]り坂[ざか]です。");
    await T.pilih([[null, ja("後[うし]ろ向[む]きで下[お]りる")], [null, ja("前向[まえむ]きで速[はや]く下[お]りる"), "Penghuni bisa merosot ke depan. Turun mundur."]]);
    await S.gerak(900, (t) => { kr.rotation.y = PI / 2 + PI * t; aku.grup.position.set(kr.position.x - Math.cos(PI * t) * 1.3, .22 * (1 - t), -.6 + Math.sin(PI * t) * 1.4); }); aku.grup.rotation.y = -PI / 2;
    await T.tahan("◀ ゆっくり下[お]りる", 1800, (v) => { kr.position.x = 1.4 + v * 1.4; kr.position.y = .22 * (1 - v); aku.grup.position.x = kr.position.x + 1.3; aku.R.langkah(Math.sin(v * 20) * .3); }); aku.R.langkah(0);
    await T.ok(); T.kepala = `<b>${ja("着[つ]きました")}</b>`; T.bilang("Berhenti. Jangan lupa!"); await T.pilih([[kr.userData.rem, ja("ブレーキをかける")], [null, ja("すぐ離[はな]れる"), "Saat berhenti, rem selalu diaktifkan."]]); await S.gerak(300, (t) => { kr.userData.rem.rotation.x = -.5 + t; }); await T.ok(); await T.tutup();
  },

  /* H10a: mengubah posisi (体位変換) */
  "3d-miring": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -3.8, .6, 1); T.posisi(aku, .4, -3.1, 0);
    T.ada(kasur(), 0, 0, -1.4); const s = await T.orang(0, 0), poros = T.baring(s, 0, -1.4);
    T.kam(0, 1.5, -1.2, 5.6, 4, [0, .75, 1]);
    T.langkah(0, "Jelaskan dulu dan dapatkan persetujuan."); await T.pilih([[null, ja("「体[からだ]の向[む]きを変[か]えますね。いいですか。」")], [s.grup, ja("黙[だま]って転[ころ]がす"), "Jelaskan dan minta persetujuan dulu."]]); ucapkan("体[からだ]の向[む]きを変[か]えますね。"); await S.tunggu(800); await T.ok();
    const lutut = T.ada(bulat(.16, "#ffd23f"), 1.25, 1.45, -1.4), pinggang = T.ada(bulat(.16, "#ff6b8a"), .2, 1.5, -1.4), bantal = T.ada(g3(balok(.9, .35, .7, "#cfe4ff", 0, 0, 0, .15)), -1.6, 1.2, .5);
    T.langkah(1, "Tegakkan lututnya."); await T.pilih([[lutut, ja("ひざを立[た]てる")], [pinggang, ja("腰[こし]を引[ひ]く"), "Lutut dulu."]]); const paha = T.ada(g3(balok(.75, .3, .7, "#30343a", 0, 0, 0, .12)), 1.25, 1.15, -1.4); await S.gerak(500, (t) => { paha.position.y = 1.15 + t * .5; lutut.position.y = 1.45 + t * .55; }); await T.ok();
    T.langkah(2, "Miringkan. Sisi sakit (kiri) harus di ATAS."); lutut.visible = false;
    await T.pilih([[null, ja("患側[かんそく]（左[ひだり]）を上[うえ]にする")], [null, ja("患側[かんそく]（左[ひだり]）を下[した]にする"), "Sisi lumpuh tertindih. Sisi sakit di atas."]]);
    aku.kanan.ke(-26, 140, 85); aku.kiri.ke(26, 140, 85); await T.tahan("🔄 こちら側[がわ]へ", 1500, (v) => { poros.rotation.x = v * 1.1; paha.position.z = -1.4 + v * .45; aku.bungkuk(v * .3); }); aku.bungkuk(0); await T.ok();
    T.langkah(3, "Tarik pinggang ke belakang supaya stabil."); pinggang.position.set(.2, 1.6, -.9); await T.pilih([[pinggang, ja("腰[こし]を後[うし]ろに引[ひ]く")]]); await T.usap("⬆ 引[ひ]く", [.2, 1.4, -.9], [.2, 1.4, -2.6]); await T.geser3(poros, [poros.position.x, poros.position.y, poros.position.z - .25], 400); pinggang.visible = false; await T.ok();
    T.langkah(4, "Ganjal dengan bantal di depan dada dan di antara kaki."); const t1 = T.ada(bulat(.18, "#3a9d5d"), -.5, 1.4, -.7), t2 = T.ada(bulat(.18, "#3a9d5d"), 1.3, 1.4, -.9), t3 = T.ada(bulat(.18, "#c0c7ce"), -2.1, 1.9, -1.4);
    for (const [t, n, b] of [[t1, "胸[むね]の前[まえ]", bantal], [t2, "足[あし]の間[あいだ]", bantal.clone()]]) { T.bilang(`Bantal: ketuk ${polos(n)}`); await T.pilih([[t, ja(n)], [t3, ja("顔[かお]の上[うえ]"), "Bantal di wajah berbahaya."]]); if (!b.parent) T.ada(b, -1.6, 1.2, .5); await T.geser3(b, [t.position.x, 1.15, t.position.z], 500, .6); t.visible = false; S.sfx("pilih"); }
    t3.visible = false; aku.kanan.ke(-52, 118, 14); aku.kiri.ke(52, 118, 14); await T.ok(); await T.tutup();
  },

  /* H10b: kasur ke kursi roda */
  "3d-pindah": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4, 1, 1); T.posisi(aku, 2.4, 1.2, -1.8);
    const bed = T.ada(kasur(), -1.2, 0, -2.2); bed.scale.z = .8;
    const y = await T.orang(0, -1.5); T.duduk(y); y.grup.position.y = -.02;   // duduk di tepi kasur (端座位)
    const kr = T.ada(kursiRoda(), 3.4, 0, .8); kr.rotation.y = -.4;
    T.kam(0, 1.5, -1, 6.4, 4.8, [0, .55, 1]);
    T.langkah(0, "Jelaskan tujuan dan minta persetujuan."); await T.pilih([[null, ja("「車[くるま]いすに移[うつ]りましょう。いいですか。」")], [y.grup, ja("急[きゅう]に抱[かか]える"), "Jelaskan dulu."]]); ucapkan("車[くるま]いすに移[うつ]りましょう。いいですか。"); await S.tunggu(1200); await T.ok();
    const sisi = [["健側[けんそく]（右[みぎ]）", -1.5], ["患側[かんそく]（左[ひだり]）", 1.5]].map(([n, x]) => { const g = T.ada(g3(donat(.6, .08, cat("#ffd23f", .5), 0, .08, 0), label("♿", n, .8)), x, 0, -.9); g.children[0].rotation.x = PI / 2; g.children[1].position.y = .8; return [g, n, x]; });
    T.langkah(1, "Taruh kursi roda di sisi yang mana? Lalu kunci remnya."); await T.pilih(sisi.map(([g, n]) => [g, ja(n), "Kursi roda di sisi SEHAT."])); for (const [g] of sisi) g.visible = false;
    await Promise.all([T.geser3(kr, [-1.45, 0, -1.25], 800), S.gerak(800, (t) => { kr.rotation.y = -.4 + t * .9; })]); await T.pilih([[kr.userData.rem, ja("ブレーキをかける")], [null, ja("そのままにする"), "Tanpa rem, kursi bisa lari dan ia jatuh."]]); await S.gerak(300, (t) => { kr.userData.rem.rotation.x = .5 - t; }); await T.ok();
    const jauh = T.ada(bulat(.14, "#3a9d5d"), -2.2, 1.05, -1.4), dekat = T.ada(bulat(.14, "#c0c7ce"), -.8, 1.05, -.9);
    T.langkah(2, "Pegang sandaran lengan yang mana dengan tangan sehat?"); await T.pilih([[jauh, ja("遠[とお]い方[ほう]のひじ掛[か]け")], [dekat, ja("近[ちか]い方[ほう]のひじ掛[か]け"), "Yang JAUH, supaya badannya bisa berputar."]]); y.kanan.ke(-92, 150, 40); jauh.visible = dekat.visible = false; await T.ok();
    T.langkah(3, "Beri aba-aba: membungkuk, berdiri, berputar."); await T.jalan(aku, .6, -.4); aku.grup.rotation.y = -2.4; aku.kanan.ke(-14, 150, 88); aku.kiri.ke(14, 150, 88);
    await T.tahan("🙇 おじぎ", 900, (v) => { y.bungkuk(v * .5); }); ucapkan("いち、にの、さん。");
    await T.tahan("⬆ 立[た]ちます", 1100, (v) => { y.R.duduk(1 - v); y.grup.position.y = -.02 * (1 - v); y.bungkuk(.5 * (1 - v * .6)); });
    await T.tahan("↻ 回[まわ]ります", 1300, (v) => { y.grup.position.set(-1.45 * v, 0, -1.5 + .2 * v); y.grup.rotation.y = v * .5; aku.grup.position.x = .6 - v * .6; }); await T.ok();
    T.langkah(4, "Dudukkan sampai dalam, kaki ke sandaran kaki.");
    await T.tahan("🪑 ゆっくり座[すわ]る", 1300, (v) => { y.R.duduk(v); y.grup.position.y = -.38 * v; y.bungkuk(.2 * (1 - v)); }); y.alas.visible = false; y.kanan.ke(-52, 118, 14); aku.kanan.ke(-52, 118, 14); aku.kiri.ke(52, 118, 14);
    const kk = T.ada(balok(.9, .14, .35, "#30343a"), -.95, .1, -.3); await T.pilih([[kk, ja("足[あし]を足台[あしだい]に乗[の]せる")]]); await T.geser3(kk, [-1.0, .24, -.4]); await T.ok(); await T.tutup();
  },

  /* H11: posisi makan yang aman dan penjelasan posisi jam */
  "3d-posisimakan": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -3.6, -.6, 1.1); T.posisi(aku, 2.2, -1.2, -1);
    T.ada(kursi(), 0, 0, -2); const y = await T.orang(0, -2); T.duduk(y);
    T.ada(meja(), 0, 0, -.5);
    const nampan = T.ada(g3(balok(1.5, .06, .9, "#8a5c36"), taruhDi(mangkuk("#f4f0e0"), -.45, .02, .1), taruhDi(mangkuk("#c98a3a", .22), .25, .02, .15), taruhDi(mangkuk("#57a63a", .2), .1, .02, -.25), taruhDi(gelas(), .6, .02, -.1)), 2.8, 1.25, .6);
    T.kam(0, 1.8, -1, 5, 4.4, [.25, .45, 1]);
    T.langkah(0, "Periksa kondisinya dan jelaskan."); await T.pilih([[y.grup, ja("「お体[からだ]の調子[ちょうし]はいかがですか。」")], [nampan, ja("黙[だま]って配膳[はいぜん]する"), "Cek kondisi dan jelaskan dulu."]]); ucapkan("お体[からだ]の調子[ちょうし]はいかがですか。"); await S.tunggu(1300); await T.ok();
    const lap = T.ada(handuk(), 1.2, 1.28, -.6);
    T.langkah(1, "Lap tangannya sampai bersih."); await T.pilih([[lap, ja("おしぼり")]]); y.kanan.ke(-20, 140, 80); await T.geser3(lap, [-.2, 1.45, -1.25]); await T.usap("🧻 手[て]を拭[ふ]く"); lap.visible = false; y.kanan.ke(-40, 135, 60); await T.ok();
    T.langkah(2, "Atur posisi duduknya: dalam, sedikit condong, dagu turun.");
    await T.takar("🪑 深[ふか]く座[すわ]る", [.55, .85], (v) => { y.grup.position.z = -1.6 - v * .55; }, ["Masih di ujung kursi.", "Mentok sandaran."]); y.grup.position.z = -2;
    await T.takar("🙂 前[まえ]かがみ", [.3, .55], (v) => { y.bungkuk(v * .45); }, ["Masih tegak/bersandar.", "Terlalu membungkuk."]);
    await T.takar("⬇ あごを引[ひ]く", [.4, .65], (v) => { y.kepala(0, -.3 + v * .6); }, ["Dagu masih terangkat: risiko tersedak.", "Terlalu menunduk."]); await T.ok();
    T.langkah(3, "Letakkan di tempat yang terlihat."); await T.pilih([[nampan, ja("料理[りょうり]を見[み]える所[ところ]に置[お]く")]]); await T.geser3(nampan, [0, 1.25, -.45], 900, .8); await T.ok();
    /* posisi jam */
    T.kam(0, 1.3, -.5, 2.8, 2.8, [0, 1.6, 1]);
    const jam = [["12時[じ]", 0, -.95], ["3時[じ]", 1.05, -.45], ["6時[じ]", 0, .15], ["9時[じ]", -1.05, -.45]].map(([n, x, z]) => { const l = T.ada(label("🕐", n, .6), x, 1.55, z); return [l, n]; }), sumpit = T.ada(g3(balok(.8, .04, .04, "#8a5c36", 0, 0, 0), balok(.8, .04, .04, "#8a5c36", 0, 0, .1)), 1.7, 1.35, .2);
    T.langkah(4, "Untuk yang sulit melihat: taruh sumpit di posisi pukul 6, dilihat dari dia."); const urut = [0, 1, 2, 3];
    await T.pilih(urut.map(i => [jam[i][0], ja(jam[i][1]), "Pukul 6 = paling dekat dengan badannya."]), 0); await T.geser3(sumpit, [0, 1.35, -.95], 700, .5); ucapkan("おはしは6時[じ]の位置[いち]にあります。"); await S.tunggu(1500); await T.ok(); y.bungkuk(0); y.kepala(0, 0); await T.tutup();
  },

  /* H12: menyuapi */
  "3d-makan": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -3.8, -1.4, 1.2); T.posisi(aku, 2.4, .4, -1.6);
    T.ada(kursi(), 0, 0, -1.6); const y = await T.orang(0, -1.6); T.duduk(y);
    T.ada(meja(), 0, 0, -.2);
    const nasi = T.ada(mangkuk("#f4f0e0"), -.5, 1.22, -.3), lauk = T.ada(mangkuk("#c98a3a"), .35, 1.22, -.2), teh = T.ada(gelas(), .95, 1.22, -.35), sd = T.ada(sendok(), -.9, 1.5, .1);
    T.kam(0, 2, -.8, 4.4, 4, [.2, .35, 1]);
    T.langkah(0, "Kamu berdiri. Duduklah di sisi sehatnya dulu."); await T.tahan("🪑 座[すわ]る", 900, (v) => { aku.R.duduk(v); aku.grup.position.set(2.4 - v * 1, -.38 * v, .4 - v * 1.4); }); T.ada(kursi("#8a9bb0"), -1.45, 0, -.9).rotation.y = .9; aku.grup.position.set(-1.45, -.38, -.9); aku.grup.rotation.y = 1.2;
    T.bilang("Mulai dari yang mana?"); await T.pilih([[teh, ja("お茶[ちゃ]")], [nasi, ja("ご飯[はん]"), "Basahi mulut dulu dengan teh atau kuah."], [lauk, ja("おかず"), "Basahi mulut dulu."]]); await T.geser3(teh, [0, 2.1, -.9]); teh.rotation.z = .5; ucapkan("お茶[ちゃ]です。"); await S.tunggu(900); teh.rotation.z = 0; await T.geser3(teh, [.95, 1.22, -.35]); await T.ok();
    const ka = T.ada(bulat(.13, "#3a9d5d"), -.25, 2.18, -.72), ki = T.ada(bulat(.13, "#e23b3b"), .25, 2.18, -.72), isi = bulat(.08, "#f4f0e0", -.12, .07, 0); isi.visible = false; sd.add(isi); ka.visible = ki.visible = false;
    for (let n = 0; n < 2; n++) {
      T.langkah(1, `Suapan ${n + 1}/2: ambil sedikit saja.`, !n); await T.pilih([[nasi, ja("ご飯[はん]")], [lauk, ja("おかず")]].map(b => b), n); const m = n ? lauk : nasi;
      await T.geser3(sd, [m.position.x, 1.5, m.position.z]); await T.takar("🥄 すくう", [.25, .45], (v) => { isi.visible = v > .1; isi.scale.setScalar(.3 + v * 2); }, ["Belum ada isinya.", "Terlalu banyak, bisa tersedak."]);
      T.langkah(2, "Ke sudut mulut sisi yang mana?", !n); ka.visible = ki.visible = true; await T.pilih([[ka, ja("健側[けんそく]の口角[こうかく]")], [ki, ja("患側[かんそく]の口角[こうかく]"), "Suapi dari sisi SEHAT."]]); ka.visible = ki.visible = false; await T.geser3(sd, [-.22, 2.18, -.72], 700);
      T.bilang("Tarik sendoknya mendatar."); await T.usap("↔ 水平[すいへい]に抜[ぬ]く", [-.22, 2.18, -.72], [-1.6, 2.18, -.72], "Jangan arah itu. Tarik mendatar ke luar."); isi.visible = false; await T.geser3(sd, [-.9, 2.18, -.5], 300);
      T.langkah(3, "Ia sedang mengunyah. Tunggu sampai menelan.", false);
      await new Promise(ok => {
        let t = 0, w = 0, tekan = false; const h = S.tiap((dt) => { t += dt; w = jepit(w + (tekan ? dt / 2.5 : 0)); S.ukur(w); y.kepala(0, w < 1 ? Math.sin(t * 9) * .07 : 0); if (w >= 1) { h(); S.tekan.tunggu = false; S.tombol(); S.ukur(); ok(); } });
        T.tombol([["tunggu", "⏳ 待[ま]つ", "Tahan sampai ditelan", { utama: true, turun: () => { tekan = true; }, naik: () => { tekan = false; } }], ["bicara", "💬 おいしいですか", "Ajak bicara", { turun: () => T.salah("Jangan mengajak bicara saat ia mengunyah.") }], ["lagi", "🥄 次[つぎ]のひと口[くち]", "Suapi lagi", { turun: () => T.salah("Belum ditelan!") }]]);
      });
      ucapkan("ゴックン"); await T.ok();
    }
    T.langkah(4, "Pastikan tidak ada sisa di mulut, lalu apa?"); await T.pilih([[y.grup, ja("口[くち]の中[なか]を確認[かくにん]して、30分[ぷん]ほど座[すわ]ってもらう")], [null, ja("すぐ横[よこ]になってもらう"), "Langsung berbaring bisa menyebabkan pneumonia aspirasi."]]); await T.ok(); T.duduk(aku, 0); await T.tutup();
  },

  /* H13: bantuan ke toilet dengan menjaga martabat */
  "3d-toilet": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4.4, 1.4, 1.1); T.posisi(aku, 2.6, 1, -1.8);
    T.ada(kloset(), 0, 0, -2.4); T.ada(balok(5, 3.6, .15, "#dfe6ee"), .2, 1.8, -3.25);
    const relKa = T.ada(g3(pipa(.08, 1.6, "#3a9d5d", 0, 0, 0)), -1.2, 1.4, -2.1), relKi = T.ada(g3(pipa(.08, 1.6, "#c0c7ce", 0, 0, 0)), 1.2, 1.4, -2.1); relKa.children[0].rotation.x = relKi.children[0].rotation.x = PI / 2;
    const y = await T.orang(0, -1.4);
    T.kam(0, 1.7, -1.6, 5.4, 4.6, [0, .3, 1]);
    T.langkah(0, "Tangan sehat (kanan) memegang pegangan yang mana?"); await T.pilih([[relKa, ja("右[みぎ]の手[て]すり")], [relKi, ja("左[ひだり]の手[て]すり"), "Tangan kiri lumpuh. Pakai sisi sehat."]]); y.kanan.ke(-95, 140, -40);
    T.bilang("Kamu berdiri di sisi mana?"); await T.pilih([[null, ja("患側[かんそく]（左[ひだり]）")], [null, ja("健側[けんそく]（右[みぎ]）"), "Staf menjaga sisi SAKIT."]]); await T.jalan(aku, 1, -1.5); aku.grup.rotation.y = -1.6; aku.kanan.ke(-20, 140, 80); await T.ok();
    const cel = T.ada(pipa(.43, .35, "#6b7280"), 0, .95, -1.4);
    T.langkah(1, "Bantu turunkan celananya."); await T.tahan("⬇ ズボンを下[さ]げる", 1300, (v) => { cel.position.y = .95 - v * .6; }); await T.ok();
    T.langkah(2, "Dudukkan, lalu beri privasi."); await T.tahan("🪑 座[すわ]ってもらう", 1200, (v) => { y.R.duduk(v); y.grup.position.set(0, -.38 * v, -1.4 - v * .9); cel.position.z = -1.4 - v * .6; }); y.alas.visible = false; y.kanan.ke(-52, 118, 14); aku.kanan.ke(-52, 118, 14);
    const dr = T.ada(pintu(), 1, 0, -.6), daun = dr.userData.daun; dr.scale.x = 1.5; dr.position.x = -1.3; daun.rotation.y = -1.8;
    T.bilang("Kamu menunggu di mana?"); await T.pilih([[dr, ja("外[そと]に出[で]て、ドアを閉[し]める")], [y.grup, ja("中[なか]でずっと見[み]る"), "Melanggar privasi. Tunggu di luar."]]);
    await T.jalan(aku, 2.6, .6); await S.gerak(800, (t) => { daun.rotation.y = -1.8 * (1 - t); }); S.bunyi.don(.3); await T.ok();
    T.langkah(3, "Tunggu isyarat. Jangan masuk sebelum bel berbunyi."); const bel = T.ada(label("🔔", "呼[よ]び出[だ]し"), -.1, 4, -.6); bel.visible = false;
    await new Promise(ok => {
      let siap = false; const j = S.nanti(4200, () => { siap = true; bel.visible = true; S.bunyi.nada(1300, .5); S.nanti(250, () => S.bunyi.nada(1000, .5)); });
      T.tombol([["masuk", "🚪 失礼[しつれい]します", "Buka pintu", { utama: true, turun: () => { if (!siap) return T.salah("Belum ada isyarat. Tunggu."); S.tombol(); ok(); } }]]);
    });
    bel.visible = false; ucapkan("失礼[しつれい]します。"); await S.gerak(800, (t) => { daun.rotation.y = -1.8 * t; }); dr.visible = false; await T.jalan(aku, 1.2, -1.6); aku.grup.rotation.y = -1.6; await T.ok();
    T.langkah(4, "Bantu bersihkan dan rapikan."); const ts = T.ada(handuk("#ffffff"), 1.6, 1.4, -1);
    await T.pilih([[ts, ja("手袋[てぶくろ]をして拭[ふ]く")], [null, ja("素手[すで]で拭[ふ]く"), "Ekskreta berisiko infeksi: pakai sarung tangan."]]); await T.geser3(ts, [0, .9, -1.6]); await T.usap("🧻 前[まえ]から後[うし]ろへ", [0, .9, -1.2], [0, .9, -3]); ts.visible = false;
    await T.tahan("⬆ ズボンを上[あ]げる", 1300, (v) => { y.R.duduk(1 - v); y.grup.position.set(0, -.38 * (1 - v), -2.3 + v * .9); cel.position.set(0, .35 + v * .6, -2 + v * .6); }); y.alas.visible = true; await T.ok(); await T.tutup();
  },

  /* H14a: ganti atasan sambil duduk — 脱健着患 */
  "3d-baju": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -3.6, -.4, 1.1); T.posisi(aku, 1.9, -1.2, -1.1);
    T.ada(kursi(), 0, 0, -1.6); const y = await T.orang(0, -1.6, 0, { baju: "kemeja_putih" }); T.duduk(y); y.kanan.ke(-78, 140, 20); y.kiri.ke(78, 140, 20);
    /* baju luar: badan + dua lengan yang bisa dilepas */
    const baju = (warna) => { const badan = pipa(.62, 1.05, warna, 0, 1.45, 0, .52), l = [-1, 1].map(s => { const L = s < 0 ? y.kanan : y.kiri, d = V(L.bahu.x, L.bahu.y, 0).multiplyScalar(.01), k = L.pos.clone().multiplyScalar(.01), v = k.clone().sub(d), g = g3(pipa(.27, v.length() * .95, warna, 0, v.length() * .45, 0, .33)); g.position.copy(d); g.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); g.userData.asal = g.position.clone(); y.grup.add(g); return g; }); y.grup.add(badan); return { badan, l }; };
    const lama = baju("#d65a6a");
    const tanda = [T.ada(label("💪", "右[みぎ]そで", .7), -1.25, 2.1, -1.2), T.ada(label("⚠️", "左[ひだり]そで", .7), 1.25, 2.1, -1.2)];
    T.kam(0, 2, -1.2, 4.4, 4, [0, .25, 1]);
    const lepas = (g) => S.gerak(700, (t) => { g.scale.setScalar(1 - t * .9); g.position.y = g.userData.asal.y - t; }).then(() => { g.visible = false; });
    T.langkah(0, "Pastikan duduknya stabil. Jaga sisi sakit."); await T.tahan("🤚 患側[かんそく]を支[ささ]える", 900); await T.ok();
    for (const [i, s, salah] of [[1, 0, "Lepas dari sisi SEHAT dulu."], [2, 1, ""]]) { T.langkah(i, "Lengan yang mana?"); await T.pilih([[tanda[0], ja("右[みぎ]（健側[けんそく]）"), salah || "Sisi kanan sudah."], [tanda[1], ja("左[ひだり]（患側[かんそく]）"), salah]], s); await T.usap("👕 脱[ぬ]ぐ"); await lepas(lama.l[s]); await T.ok(); }
    lama.badan.visible = false;
    const baru = baju("#4a78d6"); for (const g of baru.l) g.visible = false; baru.badan.visible = false;
    for (const [i, s, salah] of [[3, 1, "Pakai dari sisi SAKIT dulu."], [4, 0, ""]]) { T.langkah(i, "Masukkan lengan yang mana?"); await T.pilih([[tanda[0], ja("右[みぎ]（健側[けんそく]）"), salah], [tanda[1], ja("左[ひだり]（患側[かんそく]）"), salah || "Sisi kiri sudah."]], s); await T.usap("👕 通[とお]す"); baru.badan.visible = true; const g = baru.l[s]; g.visible = true; await S.gerak(600, (t) => { g.scale.set(1, .1 + t * .9, 1); }); await T.ok(); }
    for (const t of tanda) t.visible = false; await T.tutup();
  },

  /* H14b: perawatan mulut dan gigi palsu */
  "3d-mulut": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -3.4, -.6, 1.1); T.posisi(aku, 1.8, -.8, -1.1);
    T.ada(kursi(), -.6, 0, -1.6); const y = await T.orang(-.6, -1.6); T.duduk(y);
    const gl = T.ada(gelas("#8fd0f5"), .8, 1.3, -.4), sikat = T.ada(g3(balok(.75, .07, .07, "#3a9d5d", .2, 0, 0), balok(.22, .14, .1, "#ffffff", -.28, .06, 0)), 1.3, 1.3, -.4); T.ada(meja(), .6, 0, -.3);
    T.kam(-.3, 2.1, -1, 3.6, 3.6, [0, .15, 1]);
    T.langkah(0, "Sebelum menyikat, apa dulu?"); await T.pilih([[gl, ja("うがいをする")], [sikat, ja("すぐ磨[みが]く"), "Berkumur dulu."]]); await T.geser3(gl, [-.6, 2.1, -.85]); await S.gerak(900, (t) => y.kepala(Math.sin(t * 20) * .1, -.05)); await T.geser3(gl, [.8, 1.3, -.4]); await T.ok();
    T.langkah(1, "Atur dagunya: jangan terangkat."); await T.takar("⬇ あごを引[ひ]く", [.5, .75], (v) => y.kepala(0, -.3 + v * .55), ["Dagu terangkat: risiko aspirasi.", "Terlalu menunduk."]); await T.ok();
    /* rahang besar */
    const gigi = T.ada(g3(balok(2.6, 1.2, .3, "#c4606a", 0, 0, -.2, .3)), -.6, 2.6, .6), noda = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const g = balok(.3, .45, .2, "#fffdf2", -.99 + i * .33, r ? -.26 : .26, .05, .07); gigi.add(g); if (i > 3) { const n = bulat(.1, "#d9a83a", g.position.x, g.position.y, .17); gigi.add(n); noda.push(n); } }
    T.kam(-.6, 2.6, .6, 3, 2.4, [0, 0, 1]);
    T.langkah(2, "Gosok satu per satu. Sisa makanan sering ada di sisi sakit (kiri-nya, kanan layar).");
    T.bilang("Pegang sikat seperti apa?"); await T.pilih([[null, ja("えんぴつのように持[も]つ")], [null, ja("グーで強[つよ]く握[にぎ]る"), "Sikat dipegang seperti pensil."]]);
    sikat.position.set(-.6, 2.6, 1); T.bilang("Usap layar untuk menggosok."); for (let k = 0; k < 4; k++) { await T.usap("🪥 磨[みが]く"); for (const n of noda.filter((_, i) => i % 4 === k % 4 || i >= noda.length)) n.visible = false; sikat.position.x = -.5 + k * .35; S.sfx("pilih"); } for (const n of noda) n.visible = false; await T.ok(); gigi.visible = false; sikat.visible = false; y.kepala(0, 0);
    const palsu = T.ada(g3(donat(.28, .09, cat("#c4606a", .7), 0, 0, 0), donat(.28, .05, cat("#fffdf2", .5), 0, .08, 0)), -.2, 1.4, -.2), wadah = T.ada(g3(pipa(.4, .45, "#cfe4ff", 0, .22, 0), pipa(.37, .03, "#6cc4f0", 0, .46, 0)), 1.5, 1.22, -.2), tisu = T.ada(balok(.6, .1, .5, "#ffffff"), .6, 1.25, .1);
    T.kam(.4, 1.6, -.3, 3.4, 3, [0, .8, 1]);
    T.langkah(3, "Gigi palsu dilepas: sikat di bawah air mengalir."); await T.usap("🪥 流水[りゅうすい]で磨[みが]く"); await T.ok();
    T.langkah(4, "Simpan di mana?"); await T.pilih([[wadah, ja("水[みず]の入[はい]った容器[ようき]")], [tisu, ja("ティッシュの上[うえ]"), "Kalau kering, gigi palsu bisa retak."]]); await T.geser3(palsu, [1.5, 1.65, -.2], 700, .6); await T.ok(); await T.tutup();
  },

  /* H15: mandi berendam */
  "3d-mandi": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4.2, .6, 1); T.posisi(aku, 2.4, -.2, -1.1);
    const kolam = T.ada(bak(), .2, 0, -2.4), bangku = T.ada(kursi("#f4f7fb"), 0, 0, -.6), y = await T.orang(0, -.6); T.duduk(y);
    const k1 = T.ada(g3(balok(.9, .6, .12, "#f4f7fb"), label("👕", "脱衣室[だついしつ]", .8)), -2.6, 2.4, -2.6), k2 = T.ada(g3(balok(.9, .6, .12, "#f4f7fb"), label("🛁", "浴室[よくしつ]", .8)), 2.6, 2.4, -2.6); k1.children[1].position.y = k2.children[1].position.y = .8;
    T.kam(0, 1.7, -1.4, 6.4, 4.8, [0, .45, 1]);
    T.langkah(0, "Kurangi beda suhu ruang ganti dan kamar mandi (cegah heat shock)."); await T.takar("🔥 脱衣室[だついしつ]を暖[あたた]める", [.6, .8], (v) => S.langit.color.setRGB(1, 1 - v * .12, 1 - v * .25), ["Ruang ganti masih jauh lebih dingin.", "Terlalu panas."]); S.langit.color.set("#ffffff"); await T.ok();
    const termo = T.ada(g3(balok(.16, .8, .1, "#ffffff"), bulat(.14, "#e23b3b", 0, -.45, 0)), 1.9, 1.3, -1.8);
    T.langkah(1, "Siapa yang memeriksa air lebih dulu?"); await T.pilih([[aku.grup, ja("まず自分[じぶん]の手[て]で確[たし]かめる")], [y.grup, ja("利用者[りようしゃ]さんに先[さき]に触[さわ]ってもらう"), "Staf mengecek dulu dengan tangannya."]]); await T.jalan(aku, 1.7, -1.6); aku.grup.rotation.y = -2.2; aku.kanan.ke(-20, 110, 90); await T.tahan("✋ 湯[ゆ]に手[て]を入[い]れる", 1200, (v) => aku.bungkuk(v * .4)); aku.bungkuk(0); aku.kanan.ke(-52, 118, 14); ucapkan("ちょうどいいです。"); termo.visible = false; await T.ok();
    const gayung = T.ada(g3(pipa(.22, .25, "#ffd23f", 0, 0, 0, .28), balok(.4, .06, .06, "#ffd23f", .42, .1, 0)), -1.6, 1.4, -.2);
    const t = [["右[みぎ]の指先[ゆびさき]", -.6, 1.05, -.2], ["左[ひだり]の指先[ゆびさき]", .6, 1.05, -.2], ["胸[むね]", 0, 1.6, -.15]].map(([n, x, yy, z]) => [T.ada(bulat(.13, "#3a9d5d"), x, yy, z), n]);
    T.langkah(2, "Siram mulai dari mana?"); T.kam(0, 1.7, -.8, 4.4, 4, [0, .3, 1]);
    await T.pilih(t.map(([o, n]) => [o, ja(n), "Dari ujung jari, sisi SEHAT (kanan)."]), 0); for (const [o] of t) o.visible = false;
    await T.geser3(gayung, [-.75, 1.5, -.2]); const air = T.ada(pipa(.08, .5, "#6cc4f0"), -.75, 1.15, -.2); await T.usap("🚿 心臓[しんぞう]の方[ほう]へかける", [-.75, 1.1, -.2], [0, 1.9, -.2], "Dari ujung ke arah jantung."); air.visible = false; gayung.visible = false; await T.ok();
    T.langkah(3, "Masuk bak dari sisi mana? Topang sisi sakit."); await T.pilih([[null, ja("健側[けんそく]（右[みぎ]）の足[あし]から")], [null, ja("患側[かんそく]（左[ひだり]）の足[あし]から"), "Masuk dari sisi SEHAT."]]); bangku.visible = false; T.duduk(y, 0); await T.jalan(aku, 1.9, -1.4); aku.grup.rotation.y = -2; aku.kanan.ke(-14, 140, 88);
    await T.tahan("🛁 ゆっくり入[はい]る", 1800, (v) => { y.grup.position.set(0, -v * .5 + Math.sin(v * PI) * .6, -.6 - v * 1.8); y.R.duduk(v); }); y.alas.visible = false; S.asap({ p: ctx.G.position.clone().add(V(0, 1.2, -2.4)), n: 14, sebar: 1.6, ke: 1, lama: 2 }); await T.ok();
    T.langkah(4, "Keluarkan pelan-pelan: tekanan darah bisa turun saat bangkit.");
    await new Promise(ok => {
      let v = 0, tekan = false, laju = 0; T.tombol([["angkat", "⬆ ゆっくり立[た]つ", "Ketuk-ketuk pelan, jangan ditahan terus", { utama: true, turun: () => { tekan = true; laju = .09; }, naik: () => { tekan = false; } }]]);
      let lama = 0; const h = S.tiap((dt) => { lama = tekan ? lama + dt : 0; if (laju) { v = jepit(v + laju); laju = 0; } if (lama > .7) { lama = 0; v = Math.max(0, v - .3); T.salah("Terlalu cepat, ia bisa pusing. Pelan-pelan."); } S.ukur(v); y.grup.position.set(0, -.5 * (1 - v) + Math.sin(v * PI) * .6, -2.4 + v * 1.8); y.R.duduk(1 - v); if (v >= 1) { h(); S.tombol(); S.ukur(); ok(); } });
    });
    kolam.visible = true; aku.kanan.ke(-52, 118, 14); bangku.visible = true; T.duduk(y); await T.ok();
    const hd = T.ada(handuk(), 1.4, 1.6, -.4), gl = T.ada(gelas("#8fd0f5"), 2, 1.6, -.4);
    T.kepala = `<b>${ja("入浴[にゅうよく]の後[あと]")}</b>`; T.bilang("Setelah mandi: segera keringkan, lalu beri minum."); await T.pilih([[hd, ja("押[お]さえて拭[ふ]く")]]); await T.geser3(hd, [0, 1.6, 0]); await T.tahan("🧻 押[お]さえる", 1200, (v) => { hd.position.y = 1.6 - Math.abs(Math.sin(v * 16)) * .3; }); hd.visible = false; await T.pilih([[gl, ja("水分[すいぶん]をとる")]]); await T.geser3(gl, [0, 2.1, .1]); await T.ok(); await T.tutup();
  },

  /* H16: mandi seka berurutan */
  "3d-seka": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4, .8, 1); T.posisi(aku, .2, -3.2, 0);
    T.ada(kasur(), 0, 0, -1.4); const s = await T.orang(0, 0), poros = T.baring(s, 0, -1.4);
    const selimut = T.ada(balok(2.3, .12, 1.7, "#ffe9a8"), 1.1, 1.75, -1.4), kain = T.ada(handuk("#9fd0e8"), 2.4, 1.2, .2);
    const bsk = T.ada(g3(pipa(.4, .35, "#f4f7fb", 0, .17, 0, .52), pipa(.48, .03, "#6cc4f0", 0, .34, 0)), 2.9, 0, .3);
    T.kam(0, 1.6, -1.2, 5.6, 3.8, [0, 1.2, 1]);
    T.kepala = `<b>${ja(a.judul)}</b>`; T.bilang("Siapkan air yang LEBIH PANAS daripada air mandi."); await T.takar("♨️ お湯[ゆ]を用意[ようい]する", [.65, .85], (v) => S.asap({ p: ctx.G.position.clone().add(V(2.9, .5, .3)), n: v > .3 && Math.random() < .1 ? 1 : 0, ke: .5 }), ["Kurang panas: kain cepat dingin di kulit.", "Terlalu panas."]); await T.ok();
    const titik = [["顔[かお]", -1.75, 1.85, -1.4], ["腕[うで]", -.65, 1.7, -.75], ["胸[むね]とおなか", -.1, 1.9, -1.4], ["背中[せなか]", -.3, 1.5, -2.25], ["足[あし]", 1.65, 1.9, -1.4], ["陰部[いんぶ]", .65, 1.95, -1.4]].map(([n, x, y, z]) => [T.ada(bulat(.15, "#ff6b8a"), x, y, z), n, x, y, z]);
    for (let i = 0; i < titik.length; i++) {
      const [o, n, x, y, z] = titik[i]; T.langkah(i, "Bagian mana berikutnya? Ketuk tubuhnya.");
      const sisa = titik.slice(i); await T.pilih(sisa.map(([o, n]) => [o, ja(n), "Urutan: wajah → lengan → dada/perut → punggung → kaki → area genital."]), 0); selimut.visible = i < 4 || i === 5;
      if (i === 3) await S.gerak(500, (t) => { poros.rotation.x = t * 1; });
      await T.geser3(kain, [x, y + .15, z], 500, .4);
      if (i === 1 || i === 4) { const [dx, hx] = i === 1 ? [.3, -1.1] : [2.1, .6]; T.bilang("Seka dari ujung ke arah jantung."); await T.usap("🧽 心臓[しんぞう]の方[ほう]へ", [dx, y, z], [hx, y, z], "Dari ujung ke arah jantung, bukan sebaliknya."); }
      else await T.usap(i === 5 ? "🧽 前[まえ]から後[うし]ろへ" : "🧽 拭[ふ]く");
      o.visible = false; if (i === 3) await S.gerak(500, (t) => { poros.rotation.x = 1 - t; });
      T.bilang("Segera keringkan."); await T.tahan("🧻 乾[かわ]かす", 500); S.sfx("pilih");
    }
    selimut.visible = true; bsk.visible = kain.visible = false; await T.ok(); await T.tutup();
  },

  /* H17: pekerjaan rumah tangga — memasak, merapikan, mencuci */
  "3d-rumah": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4, 1, 1); T.posisi(aku, 2.8, .6, -1.4);
    T.ada(kursi(), -2.2, 0, -2); const y = await T.orang(-2.2, -2, .4); T.duduk(y);
    T.ada(meja(), .4, 0, -1.4);
    const kartu = T.ada(label("🚫🦐", "えびアレルギー", 1), -2.2, 4, -2);
    const m1 = T.ada(g3(mangkuk("#f08050", .42), label("🍤", "えびの料理[りょうり]", .8)), -.4, 1.22, -1.3), m2 = T.ada(g3(mangkuk("#d9b36a", .42), label("🍲", "野菜[やさい]の煮物[にもの]", .8)), 1.2, 1.22, -1.3); m1.children[1].position.y = m2.children[1].position.y = .8;
    T.kam(0, 1.9, -1.4, 6, 4.6, [0, .4, 1]);
    T.langkah(0, "Yamada-san alergi udang. Pilih menunya."); await T.pilih([[m2, ja("野菜[やさい]の煮物[にもの]")], [m1, ja("えびの料理[りょうり]"), "Perhatikan alergi!"]]); m1.visible = false; m2.children[1].visible = false; m2.visible = false; kartu.visible = false; await T.ok();
    const papan = T.ada(balok(1.5, .1, .9, "#e7c48a"), 0, 1.27, -1.2), wortel = T.ada(pipa(.04, 1, "#f08030", 0, 0, 0, .18), 1.5, 1.45, -1.2), panci = T.ada(pipa(.38, .45, "#8a8f96", 0, .22, 0), 1.2, 1.22, -1.6); wortel.rotation.z = PI / 2;
    T.langkah(1, "Siapkan bahannya."); await T.pilih([[wortel, ja("にんじん")]]); await T.geser3(wortel, [0, 1.45, -1.2]); await T.ok();
    T.langkah(2, "Iris, lalu masak."); await T.irama("🔪 切[き]る", 4, 1, (f) => { wortel.position.y = 1.45 + Math.max(0, Math.sin(f * PI)) * .15; }, "Iris seirama, jangan buru-buru."); wortel.visible = false; papan.visible = false; await T.tahan("🔥 煮[に]る", 2000, (v) => { if (Math.random() < .15) S.asap({ p: ctx.G.position.clone().add(V(1.2, 1.9, -1.6)), ke: .6 }); }); await T.ok();
    T.langkah(3, "Tata di mangkuk, lalu sajikan."); m2.visible = true; m2.position.set(.2, 1.22, -1.2); await T.tahan("🥣 盛[も]り付[つ]ける", 900, (v) => { m2.scale.setScalar(.4 + v * .6); }); await T.pilih([[y.grup, ja("山田[やまだ]さんに出[だ]す")]]); await T.geser3(m2, [-1.8, 1.4, -1.5], 900, .7); await T.ok();
    /* beres-beres: minta izin sebelum membuang */
    const koran = T.ada(g3(balok(.9, .18, .65, "#cfc8b0"), label("📰", "古[ふる]い手紙[てがみ]", .8)), .4, 1.35, -1.2), sampah = T.ada(g3(keranjang("#8a8f96"), label("🗑", "ごみ", .7)), 2.6, 0, -1); koran.children[1].position.y = .65; sampah.children[1].position.y = 1.2; panci.visible = false;
    T.langkah(4, "Saat beres-beres ada surat lama. Apa yang kamu lakukan?"); await T.pilih([[y.grup, ja("「これは捨[す]ててもいいですか。」と聞[き]く")], [sampah, ja("すぐ捨[す]てる"), "Barang yang tampak tak perlu bisa penting baginya. Tanya dulu."]]); ucapkan("これは捨[す]ててもいいですか。"); await S.tunggu(1200); ucapkan("だめです。大事[だいじ]な手紙[てがみ]です。"); S.kata(`👵 ${ja("だめです。大事[だいじ]な手紙[てがみ]です。")}`); await S.tunggu(1500); await T.geser3(koran, [-1.5, 1.35, -1.6], 700, .5); await T.ok(); sampah.visible = koran.visible = m2.visible = false;
    /* cucian */
    const biasa = T.ada(g3(keranjang("#d9b36a"), label("👕", "ふつう", .7)), -.4, 0, -.2), pisah = T.ada(g3(keranjang("#e23b3b"), label("🧪", "別[べつ]に洗[あら]う", .7)), 1.6, 0, -.2); biasa.children[1].position.y = pisah.children[1].position.y = 1.3;
    for (const [nama, warna, k] of [["タオル", "#9fd0e8", 0], ["血[ち]の付[つ]いた服[ふく]", "#a03c2c", 1]]) {
      const kain = T.ada(g3(balok(.75, .3, .55, warna, 0, 0, 0, .12), label("🧺", nama, .8)), .6, 2.2, -.6); kain.children[1].position.y = .65;
      T.langkah(5, `Cucian: ${polos(nama)}. Masuk keranjang mana?`, !k); await T.pilih([[biasa, ja("ふつうの洗濯[せんたく]")], [pisah, ja("別[べつ]に洗[あら]う"), ""]].map(([o, n], i) => [o, n, k ? "Terkena darah: cuci terpisah." : "Yang ini bisa dicuci biasa."]), k); await T.geser3(kain, [k ? 1.6 : -.4, .7, -.2], 600, 1); kain.visible = false; await T.ok();
    }
    await T.tutup();
  },

  /* H18: hampir jatuh */
  "3d-darurat": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -4.2, 1.4, 1); T.posisi(aku, 2.2, .4, -1.4);
    const kr = T.ada(kursiRoda(), -1.1, 0, -1.4); kr.rotation.y = .3; const y = await T.orang(.4, -1.2);
    T.kam(0, 1.7, -1.2, 5.6, 4.6, [0, .35, 1]);
    T.kepala = `<b>${ja("あぶない！")}</b>`; T.bilang("Sasaki-san goyah saat mau duduk: kursi rodanya bergeser! Cepat topang.");
    ucapkan("あぶない！"); let miring = 0, kena = false; const h = S.tiap((dt) => { if (!kena) { miring = Math.min(.5, miring + dt * .12); y.grup.rotation.z = -miring; kr.position.x -= dt * .06; } });
    await T.pilih([[y.grup, ja("体[からだ]を支[ささ]える")], [kr, ja("車[くるま]いすを追[お]いかける"), "Orangnya dulu!"]]); kena = true; h(); await T.jalan(aku, 1.3, -1.2, 9); aku.grup.rotation.y = -1.6; aku.kanan.ke(-14, 160, 88); aku.kiri.ke(14, 160, 88);
    await T.tahan("🤲 支[ささ]える", 1200, (v) => { y.grup.rotation.z = -miring * (1 - v); }); await T.ok();
    const kr0 = kr.position.clone(); await T.geser3(kr, [.4, 0, -1.9], 600); T.bilang(""); await T.tahan("🪑 座[すわ]ってもらう", 1100, (v) => { y.R.duduk(v); y.grup.position.set(.4, -.38 * v, -1.2 - v * .65); }); y.alas.visible = false; aku.kanan.ke(-52, 118, 14); aku.kiri.ke(52, 118, 14);
    T.langkah(0, "Pastikan ia aman: tanyakan keadaannya."); await T.pilih([[y.grup, ja("「おけがはありませんか。痛[いた]いところは？」")], [null, ja("黙[だま]って立[た]ち去[さ]る"), "Pastikan keselamatannya dulu."]]); ucapkan("おけがはありませんか。"); await S.tunggu(1300); await T.ok();
    const bel = T.ada(g3(balok(.4, .6, .15, "#f4f7fb"), bulat(.16, "#e23b3b", 0, 0, .1), label("🔔", "ナースコール", .8), pipa(.06, 1.6, "#8a8f96", 0, -1.1, 0)), 2.6, 1.9, -1.8); bel.children[2].position.y = .85;
    T.langkah(1, "Panggil perawat dan jelaskan."); await T.pilih([[bel, ja("看護師[かんごし]さんを呼[よ]ぶ")], [null, ja("だまっておく"), "Kejadian nyaris celaka harus dilaporkan."]]); S.bunyi.nada(1300, .4);
    const ns = await T.orang(5, .6, -1.4, { rambut: "#2b1d16", baju: "kemeja_putih", badan: "female" }); await T.jalan(ns, 2, -.4, 5); ns.grup.rotation.y = -1.9;
    await T.pilih([[null, ja("「移[うつ]る時[とき]に転[ころ]びそうになりました。」")], [null, ja("「何[なに]もありませんでした。」"), "Laporkan fakta apa adanya."]]); ucapkan("移[うつ]る時[とき]に転[ころ]びそうになりました。"); await S.tunggu(1500); await T.ok();
    T.langkah(2, "Cari penyebabnya, lalu catat."); await T.jalan(aku, 1.7, -1.6); aku.grup.rotation.y = -1.6; const roda = kr.userData.roda[1];
    await T.pilih([[kr.userData.rem, ja("ブレーキがかかっていない")], [roda, ja("いすの色[いろ]"), "Periksa alat bantunya: remnya."]]); await S.gerak(300, (t) => { kr.userData.rem.rotation.x = .5 - t; });
    const buku = T.ada(map("#4a78d6"), 1.2, 1.9, -.4); buku.rotation.x = 1; await T.tahan("✍️ 時間[じかん]と原因[げんいん]を書[か]く", 1600); await T.ok();
    T.langkah(3, "Bagikan ke semua staf."); await T.pergi(-2.8, .6, "全職員[ぜんしょくいん]に共有[きょうゆう]します"); aku.grup.rotation.y = -1.9; await T.bungkuk(); await T.ok(); await T.tutup();
  },

  /* H19: satu pagi bersama Sasaki-san (jalan antar pos) */
  "3d-pagi": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, 5.2, 1.4, -1); T.posisi(aku, 1, 1.8, PI);
    const bed = T.ada(kasur(), -3.4, 0, -2.6); bed.scale.setScalar(.75);
    const y = await T.orang(-2.6, -1.9); T.duduk(y); y.grup.position.y = -.05;
    const tr = T.ada(tirai(), -5.6, 0, -3.6), meja2 = T.ada(meja(), 3, 0, -2.4); T.ada(mangkuk("#f4f0e0"), 2.6, 1.22, -2.3); const sd = T.ada(sendok(), 3.3, 1.35, -2.1), sikat = T.ada(g3(balok(.7, .08, .08, "#3a9d5d"), balok(.2, .16, .1, "#ffffff", -.3, .08, 0)), 4, 1.3, -2.3);
    T.kam(-1.6, 1.7, -1.6, 6.4, 5, [0, .5, 1]);
    T.langkah(0, "Pergi ke kasurnya, buka tirai, sapa, lalu ukur suhunya."); await T.pergi(-1.2, -1, "佐々木[ささき]さんのところへ行[い]きます"); aku.grup.rotation.y = -1.8;
    await T.tahan("🌅 カーテンを開[あ]ける", 900, (v) => { tr.scale.x = 1 - v * .8; }); ucapkan("おはようございます。"); await T.bungkuk(); await ukurSuhu(T, y, -2.6, -1.9); await T.ok();
    const b1 = T.ada(g3(balok(.7, .8, .15, "#d65a6a"), label("👚", "赤[あか]", .6)), -4, 2.4, -.8), b2 = T.ada(g3(balok(.7, .8, .15, "#57a63a"), label("👕", "緑[みどり]", .6)), -1.4, 2.4, -2.2); b1.children[1].position.y = b2.children[1].position.y = .75;
    T.langkah(1, "Ia menunjuk baju hijau. Berikan pilihannya."); y.kiri.ke(80, 200, 50); await T.pilih([[b2, ja("緑[みどり]の服[ふく]")], [b1, ja("赤[あか]の服[ふく]"), "Ikuti pilihan pengguna."]]); y.kiri.ke(52, 118, 14); await T.geser3(b2, [-2.6, 1.5, -1.2]); await T.usap("👕 着替[きが]えを手伝[てつだ]う"); b1.visible = b2.visible = false; await T.ok();
    const kr = T.ada(kursiRoda(), -.6, 0, -.6); kr.rotation.y = -.8;
    T.langkah(2, "Siapkan kursi roda, pindahkan, dorong ke ruang makan."); await T.geser3(kr, [-3.7, 0, -1.3], 700); await T.pilih([[kr.userData.rem, ja("ブレーキをかける")], [null, ja("すぐ立[た]たせる"), "Rem dulu."]]);
    await T.tahan("🙇 いち、に、さん", 1400, (v) => { y.bungkuk(Math.sin(v * PI) * .5); y.grup.position.set(-2.6 - v * 1.1, -.05 - v * .33 + Math.sin(v * PI) * .4, -1.9 + v * .55); }); y.bungkuk(0); kr.add(y.grup); y.grup.position.set(0, -.38, -.05); y.grup.rotation.y = 0;
    kr.rotation.y = PI / 2; await T.jalan(aku, kr.position.x - 1.3, kr.position.z); aku.grup.rotation.y = PI / 2;
    await T.tahan("▶ 食堂[しょくどう]へ押[お]す", 2600, (v) => { kr.position.set(-3.7 + v * 5.6, 0, -1.3 - v * .9); aku.grup.position.set(kr.position.x - 1.3, 0, kr.position.z); aku.R.langkah(Math.sin(v * 30) * .4); T.kam(-1.6 + v * 3.8, 1.7, -1.6, 6, 5, [0, .5, 1]); }); aku.R.langkah(0); await T.ok();
    T.langkah(3, "Bantu sarapan dari sisi sehat."); aku.grup.position.set(.6, 0, -1.4); aku.grup.rotation.y = 1.2; kr.rotation.y = .3; meja2.visible = true;
    await T.pilih([[sd, ja("健側[けんそく]から少[すこ]しずつ")], [null, ja("立[た]ったまま急[いそ]いで"), "Duduk sejajar, ikuti kecepatannya."]]);
    for (let i = 0; i < 2; i++) { await T.geser3(sd, [2, 2, -1.9], 600, .4); await T.tahan("⏳ 飲[の]み込[こ]むまで待[ま]つ", 1100, () => y.kepala(0, Math.sin(S.t * 9) * .06)); await T.geser3(sd, [3.3, 1.35, -2.1], 400); } y.kepala(0, 0); await T.ok();
    T.langkah(4, "Tutup dengan perawatan mulut."); await T.pilih([[sikat, ja("歯[は]ブラシ")], [meja2, ja("ベッドで寝[ね]る"), "Setelah makan: bersihkan mulut dan tetap duduk sekitar 30 menit."]]); await T.geser3(sikat, [2, 2.1, -1.8]); await T.usap("🪥 磨[みが]く"); sikat.visible = false; await T.ok(); await T.tutup();
  },

  /* H20: satu shift penuh — lima pos, urutan dan keputusan sendiri */
  "3d-shift": async (ctx, a) => {
    const T = alat(ctx, a), { S, aku, bos } = T;
    T.posisi(bos, -5, 1.6, 1); T.posisi(aku, 0, 1.6, PI);
    const ns = await T.orang(-3.6, -2, .6, { rambut: "#2b1d16", baju: "kemeja_putih", badan: "female" });
    const papan = T.ada(g3(balok(2, 1.4, .1, "#1f7a4d"), label("📋", "申[もう]し送[おく]り", 1)), -5, 2.4, -2.6);
    const bed = T.ada(kasur(), -1.4, 0, -3.6); bed.scale.setScalar(.55); const y = await T.orang(-1.2, -3); T.duduk(y); y.grup.position.y = -.15;
    T.ada(meja(), 2, 0, -3.2).scale.setScalar(.75); const mk = T.ada(mangkuk("#f4f0e0", .35), 2, .92, -3.1), wc = T.ada(kloset(), 3.8, 0, -2.6), bk = T.ada(bak(), 4.6, 0, 0); bk.scale.setScalar(.7); bk.rotation.y = PI / 2;
    const s2 = await T.orang(3.6, .4, -1.2, { rambut: "#e3e3e3", baju: "kaos_kuning" }); T.duduk(s2); T.ada(kursi(), 3.6, 0, .4).rotation.y = -1.2;
    const buku = T.ada(g3(meja(), taruhDi(map("#4a78d6"), 0, 1.28, 0)), -3.6, 0, .8); buku.scale.setScalar(.6);
    const pos = async (i, x, z, petunjuk, cx, cz) => { T.kam(0, 1.4, -1.2, 10, 6, [0, .8, 1]); T.langkah(i, petunjuk); await T.pergi(x, z, T.L(i)[0]); T.kam(cx, 1.7, cz, 5.4, 4.4, [0, .45, 1]); };
    await pos(0, -2.8, -1.2, "Dengarkan serah terima dari shift malam.", -3.2, -1.6); aku.grup.rotation.y = -2.4;
    S.kata(`👩‍⚕️ ${ja("佐々木[ささき]さんは朝[あさ]から水分[すいぶん]が少[すく]ないです。")}`); ucapkan("佐々木[ささき]さんは朝[あさ]から水分[すいぶん]が少[すく]ないです。"); await ctx.lanjut("佐々木[ささき]さんは朝[あさ]から水分[すいぶん]が少[すく]ないです。");
    T.bilang("Apa yang harus diperhatikan hari ini?"); await T.pilih([[papan, ja("水分[すいぶん]をこまめにすすめる")], [null, ja("水分[すいぶん]を控[ひか]える"), "Ia kurang minum: risiko dehidrasi."]]); await T.ok();
    await pos(1, 0, -2.2, "Bantu Yamada-san bangun dan berganti baju.", -.8, -2.6); aku.grup.rotation.y = -2.2;
    const br = T.ada(label("👕", "自分[じぶん]で選[えら]ぶ", .9), -.2, 2.6, -2.2); await T.pilih([[br, ja("服[ふく]を選[えら]んでもらう")], [bed, ja("寝[ね]たまま着[き]せる"), "Biarkan ia memilih dan duduk stabil."]]); br.visible = false; await T.usap("👕 患側[かんそく]のそでを先[さき]に通[とお]す"); await T.ok();
    await pos(2, 2, -1.6, "Makan lalu toilet.", 2.6, -2.4); aku.grup.rotation.y = PI;
    await T.pilih([[mk, ja("食事[しょくじ]：座[すわ]って、少[すこ]しずつ")], [wc, ja("食事中[しょくじちゅう]にトイレ掃除[そうじ]"), "Saat ini waktunya makan."]]); await T.irama("🥄 ひと口[くち]", 3, 2, (f) => { mk.position.y = .92 + Math.max(0, Math.sin(f * PI)) * .7; }, "Ikuti kecepatan makannya."); mk.position.y = .92;
    await T.pilih([[wc, ja("トイレでは外[そと]で待[ま]つ")], [mk, ja("ドアを開[あ]けたまま"), "Jaga privasi dan martabat."]]); await T.ok();
    await pos(3, 2.6, .8, "Sebelum mandi, periksa kondisi Sasaki-san.", 3.4, -.2); aku.grup.rotation.y = 1.9; const kr = T.ada(label("🌡", "体温[たいおん]", .8), 3.6, 3.9, .4);
    await T.pilih([[kr, ja("体温[たいおん]と体調[たいちょう]を確認[かくにん]する")], [bk, ja("すぐ入浴[にゅうよく]する"), "Periksa kondisi dan minta persetujuan dulu."]]); await T.tahan("🌡 測[はか]る", 1500); kr.visible = false;
    S.kata(`🌡 ${ja("熱[ねつ]があります。")}`); ucapkan("熱[ねつ]があります。"); await S.tunggu(1200); T.bilang("Ia demam! Apa keputusanmu?");
    await T.pilih([[ns.grup, ja("入浴[にゅうよく]はやめて、看護師[かんごし]に報告[ほうこく]する")], [bk, ja("熱[ねつ]いお湯[ゆ]に入[い]れる"), "Kondisi tidak baik: jangan dipaksakan, laporkan."]]); await T.ok();
    await pos(4, -2.6, 1.2, "Tulis catatan, lalu serah terima.", -3.4, -.2); aku.grup.rotation.y = -1.6;
    await T.pilih([[buku, ja("時間[じかん]と事実[じじつ]を書[か]く")], [null, ja("思[おも]い出[だ]したら書[か]く"), "Catat saat ingatan masih kuat."]]); await T.tahan("✍️ 書[か]く", 1600);
    await T.jalan(ns, -3.4, -.6); ns.grup.rotation.y = 0; aku.grup.rotation.y = 3.1; await T.pilih([[ns.grup, ja("「佐々木[ささき]さんは熱[ねつ]があり、入浴[にゅうよく]を中止[ちゅうし]しました。」")], [null, ja("「特[とく]に何[なに]もありません。」"), "Fakta penting harus diserahterimakan."]]); ucapkan("佐々木[ささき]さんは熱[ねつ]があり、入浴[にゅうよく]を中止[ちゅうし]しました。"); await S.tunggu(2000); await T.ok(); await T.tutup();
  },
};
