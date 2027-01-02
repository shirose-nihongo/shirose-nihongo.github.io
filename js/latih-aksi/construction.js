/* LATIH AKSI · KONSTRUKSI — satu aksi fisik untuk tiap hari pelatihan (20 hari). Kontrak: docs/latih-aksi.md.
 * Isi (langkah, nama benda) datang dari data/latih-ssw/construction.json; berkas ini hanya benda 3D dan gerakannya. */
import { THREE, V, bola, campur, cat, donat, esc, furi, jepit, kanvas, kotak, kumpul, tabung, ucapkan } from "../main-mesin.js?v=20270116b";

const ja = (s) => `<span lang="ja">${furi(s)}</span>`;
const acak = (l) => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const C = { kuning: "#f4c430", jingga: "#f27b21", biru: "#2c5aa0", hijau: "#3a9d5d", merah: "#c0392b", abu: "#8a8f96", besi: "#c0c7ce", hitam: "#30343a", kayu: "#b9813f", tanah: "#8a6a45", beton: "#a8adb3", putih: "#f4f7fb" };
const B = (g, w, h, d, c, x, y, z) => { const m = kotak(w, h, d, cat(c, .7), x, y, z, 0, 0, 0, Math.min(.06, w / 4, h / 4, d / 4)); g.add(m); return m; };
const T = (g, r, h, c, x, y, z, rx = 0, rz = 0, r2 = r) => { const m = tabung(r2, r, h, cat(c, .6), x, y, z, rx, 0, rz, 20); g.add(m); return m; };
const S2 = (g, r, c, x, y, z) => { const m = bola(r, cat(c, .6), x, y, z); g.add(m); return m; };
const grup = (induk, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); induk.add(g); return g; };

/* papan tulisan melayang di atas benda */
function label(induk, jp, x, y, z, lebar = 1.5) {
  const k = kanvas(384, 128, (c) => {
    c.fillStyle = "#fff"; c.strokeStyle = "#1e5aa8"; c.lineWidth = 8; c.beginPath(); c.roundRect(4, 4, 376, 120, 30); c.fill(); c.stroke();
    const s = String(jp).replace(/\[[^\]]*\]/g, ""); c.fillStyle = "#10264a"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `800 ${Math.min(58, 350 / Math.max(1, s.length))}px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif`; c.fillText(s, 192, 68);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, transparent: true, depthWrite: false })); s.scale.set(lebar, lebar / 3, 1); s.position.set(x, y, z); induk.add(s); return s;
}

/* ============ peralatan bersama tiap aksi ============ */
function alat(ctx, a) {
  const { S, G, aku, bos } = ctx;
  const g = grup(ctx.benda?.parent ? ctx.benda : G);
  const awal = [aku, bos].map(o => [o, o.grup.position.clone(), o.grup.rotation.y]);
  const bersih = [];
  const diam = (o) => { o.kanan.ke(-52, 118, 14); o.kiri.ke(52, 118, 14); };
  const kata = (h) => S.kata(h);
  const suruh = (jp, id) => { ctx.dialog(jp, id); ctx.ucapBos(jp); };
  const info = (n, total, jp, id, cara) => kata(`${n}/${total} <b>${ja(jp)}</b><br><small>${esc(id)}${cara ? " · " + esc(cara) : ""}</small>`);
  const shot = (c, w, h, d = [0, .75, 1]) => S.bingkai([G.position.x + c[0], G.position.y + c[1], G.position.z + c[2]], d, w, h);

  /* ---------- sentuhan ---------- */
  const kanv = S.r.domElement; kanv.style.touchAction = "none";
  const sinar = new THREE.Raycaster();
  const ray = (e) => { const q = kanv.getBoundingClientRect(); sinar.setFromCamera(new THREE.Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), S.kam); return sinar; };
  /* titik sentuh pada bidang datar setinggi y (koordinat tempat kerja) */
  const diBidang = (e, y = 0) => { const p = new THREE.Vector3(); return ray(e).ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -(G.position.y + y)), p) ? p.sub(G.position) : null; };
  const layar = (v) => { const p = v.clone().add(G.position).project(S.kam), q = kanv.getBoundingClientRect(); return [q.left + (p.x + 1) / 2 * q.width, q.top + (1 - p.y) / 2 * q.height]; };
  function sentuh({ turun, geser, naik }) {
    let id = null, asal = null;
    const d = (e) => { if (id != null) return; id = e.pointerId; asal = [e.clientX, e.clientY]; e.preventDefault(); try { kanv.setPointerCapture(id); } catch (x) {} turun?.(e); };
    const m = (e) => { if (e.pointerId === id) geser?.(e, e.clientX - asal[0], e.clientY - asal[1]); };
    const u = (e) => { if (e.pointerId !== id) return; id = null; naik?.(e, e.clientX - asal[0], e.clientY - asal[1]); };
    const pasang = [["pointerdown", d], ["pointermove", m], ["pointerup", u], ["pointercancel", u]];
    pasang.forEach(([n, f]) => kanv.addEventListener(n, f));
    const lepas = () => pasang.forEach(([n, f]) => kanv.removeEventListener(n, f));
    bersih.push(lepas); S.lepas(lepas); return lepas;
  }
  /* ketuk salah satu benda 3D (atau tombol). isi: [[objek, id, labelTombol?, ket?]] */
  const ketuk = (isi, tombol = []) => new Promise(ok => {
    let sudah = false, lepas;
    const pilih = (id) => { if (sudah) return; sudah = true; lepas(); S.tombol(); ok(id); };
    lepas = sentuh({ turun: (e) => {
      let id = null, jarak = 1e9; for (const [o, i] of isi) { const h = o.visible && ray(e).intersectObject(o, true)[0]; if (h && h.distance < jarak) { jarak = h.distance; id = i; } }
      if (id == null) { let dk = 46; for (const [o, i] of isi) if (o.visible) { const [x, y] = layar(o.getWorldPosition(new THREE.Vector3()).sub(G.position)), d = Math.hypot(e.clientX - x, e.clientY - y); if (d < dk) { dk = d; id = i; } } }
      if (id != null) pilih(id);
    } });
    S.tombol(tombol.map(([id, n, k]) => [String(id), n, k, { turun: () => pilih(id) }]));
  });
  /* usap: arah "atas" | "bawah" | "kiri" | "kanan" (tombol panah juga bisa) */
  const usap = (arah = ["atas", "bawah", "kiri", "kanan"]) => new Promise(ok => {
    let sudah = false, lepas;
    const selesai = (x) => { if (sudah) return; sudah = true; lepas(); S.tombol(); ok(x); };
    lepas = sentuh({ geser: (e, dx, dy) => { if (Math.hypot(dx, dy) < 40) return; const x = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "kanan" : "kiri") : dy > 0 ? "bawah" : "atas"; if (arah.includes(x)) selesai(x); } });
    const P = { atas: "⬆️", bawah: "⬇️", kiri: "⬅️", kanan: "➡️" };
    S.tombol(arah.map(x => [x, P[x], "", { turun: () => selesai(x) }]));
  });
  /* tahan tombol: isi naik; lepas saat jarum di zona hijau. zona null = cukup tahan sampai penuh */
  const tahan = (nama, ket, { zona = null, detik = 1.4, tiap, meleset = "もう一度[いちど]" } = {}) => new Promise(ok => {
    let v = 0, tk = false, h;
    const beres = () => { h(); S.tombol(); S.ukur(); ok(); };
    S.tombol([["tahan", nama, ket, { utama: true, turun: () => { tk = true; }, naik: () => { tk = false; if (zona) { if (v >= zona[0] && v <= zona[1]) beres(); else { if (v > .05) ctx.keliru(); v = 0; tiap?.(0); } } } }]]);
    h = S.tiap((dt) => {
      if (tk) v = jepit(v + dt / detik); else if (!zona) v = jepit(v - dt);
      S.ukur(v, zona); tiap?.(v, dt, tk);
      if (v >= 1) { if (!zona) beres(); else { tk = false; v = 0; ctx.keliru(); tiap?.(0); } }
    });
  });
  /* ketuk tepat waktu: jarum bolak-balik, ketuk saat di zona hijau, sebanyak n kali */
  const irama = (nama, ket, n, kena, { zona = [.38, .62], laju = .8 } = {}) => new Promise(ok => {
    let t = 0, v = 0, ke = 0, h, kunci = false;
    S.tombol([["irama", nama, ket, { utama: true, turun: () => {
      if (kunci || ke >= n) return;
      if (v < zona[0] || v > zona[1]) { ctx.keliru(); kunci = true; S.nanti(500, () => { kunci = false; }); return; }
      ke++; S.sfx("pilih"); S.bunyi.don(.35); kena?.(ke); S.pop(`${ke}/${n}`);
      if (ke >= n) { h(); S.nanti(450, () => { S.tombol(); S.ukur(); ok(); }); }
    } }]]);
    h = S.tiap((dt) => { t += dt * laju; v = 1 - Math.abs((t % 2) - 1); S.ukur(null, zona, v); });
  });
  /* seret satu benda di bidang setinggi y; selesai saat dilepas dekat sasaran. daftar: [{o, tujuan, jari}] ; salah(o, e) opsional */
  const seret = (daftar, { y = null, meleset } = {}) => new Promise(ok => {
    let d = null, rumah = null, geser = null, lepas;
    lepas = sentuh({
      turun: (e) => {
        let dk = 70; d = null; for (const x of daftar) if (x.o.visible && !x.jadi) { const [px, py] = layar(x.o.position), j = Math.hypot(e.clientX - px, e.clientY - py); if (j < dk) { dk = j; d = x; } }
        if (d) { rumah = d.o.position.clone(); const p = diBidang(e, y ?? rumah.y); geser = p ? rumah.clone().sub(p) : null; S.sfx("pilih", .4); }
      },
      geser: (e) => { if (!d) return; const p = diBidang(e, y ?? rumah.y); if (p && geser) d.o.position.set(p.x + geser.x, rumah.y, p.z + geser.z); },
      naik: (e) => {
        if (!d) return; const x = d; d = null;
        const dekat = Math.hypot(x.o.position.x - x.tujuan.x, x.o.position.z - x.tujuan.z) < (x.jari ?? 1);
        if (dekat) { lepas(); x.jadi = true; x.o.position.copy(x.tujuan); S.bunyi.don(.25); ok(x); return; }
        meleset?.(x); x.o.position.copy(rumah);
      },
    });
  });
  /* putar jari melingkari titik (kunci pas, ハッカー, keran) */
  const putar = (titik, putaran, tiap) => new Promise(ok => {
    let s = null, total = 0, lepas;
    const sudut = (e) => { const [x, y] = layar(titik); return Math.atan2(e.clientY - y, e.clientX - x); };
    lepas = sentuh({ turun: (e) => { s = sudut(e); }, geser: (e) => {
      if (s == null) return; let b = sudut(e), d = Math.atan2(Math.sin(b - s), Math.cos(b - s)); s = b; if (d > 0) total += d;
      const v = jepit(total / (putaran * Math.PI * 2)); S.ukur(v); tiap?.(v); if (v >= 1) { s = null; lepas(); S.ukur(); S.tombol(); ok(); }
    }, naik: () => { s = null; } });
    S.ukur(0); S.tombol([["putar", "🔄", "Putar searah jarum jam (atau ketuk)", { turun: () => { total += 1.3; const v = jepit(total / (putaran * Math.PI * 2)); S.ukur(v); tiap?.(v); if (v >= 1) { lepas(); S.ukur(); S.tombol(); ok(); } } }]]);
  });
  /* pilih langkah berikutnya di antara yang tersisa: latihan urutan */
  const urutan = async (ke) => {
    const L = a.langkah, opsi = acak([ke, ...acak(L.map((_, i) => i).filter(i => i > ke)).slice(0, 2)]);
    if (opsi.length < 2) return;
    kata(`<b>${ja(a.judul)}</b><br><small>Langkah ${ke + 1}/${L.length}: apa dulu?</small>`);
    for (;;) {
      const j = await ctx.tekan(opsi.map(i => [String(i), ja(L[i][0]), esc(L[i][1])]));
      S.tombol(); if (+j === ke) { ucapkan(L[ke][0]); S.sfx("pilih"); return; }
      ctx.keliru();
    }
  };
  /* jalankan langkah satu per satu: aksi[i] adalah gerakan langkah ke-i */
  const alur = async (aksi, cara = [], pilih = true) => {
    for (let i = 0; i < a.langkah.length && S.hidup(); i++) {
      if (pilih) await urutan(i);
      const [jp, id] = a.langkah[i]; info(i + 1, a.langkah.length, jp, id, cara[i]); if (!pilih) ucapkan(jp);
      await aksi[i]?.(i, () => info(i + 1, a.langkah.length, jp, id, cara[i])); S.tombol(); S.ukur(); ctx.benar(); await S.tunggu(450);
    }
  };
  const pose = (o, [x, y, z]) => { o.kanan.ke(-x, y, z); o.kiri.ke(x, y, z); };
  const ayun = async (o = aku, ms = 260) => { o.kanan.ke(-22, 300, 40); await S.tunggu(ms / 2); o.kanan.ke(-22, 170, 85); await S.tunggu(ms / 2); };
  /* stik kemudi: beri ruang di bawah supaya teks tidak tertutup */
  const stik = () => { S.kemudi([]); S.el.querySelector(".mn-bawah").style.paddingBottom = "175px"; return S.stik; };
  const lepasStik = () => { S.el.querySelectorAll(".mn-stik,.mn-jempol").forEach(e => e.remove()); S.el.querySelector(".mn-bawah").style.paddingBottom = ""; S.stik = null; };
  const tempat = (o, x, z, ry) => { o.grup.position.set(x, 0, z); if (ry != null) o.grup.rotation.y = ry; };
  const selesai = async (jp = "お疲[つか]れ様[さま]でした。") => {
    shot([0, 1.8, 0], 7, 5, [0, .35, 1]); ctx.sorak(aku); kata(`<b>${ja(a.judul)}</b> ✔`); await ctx.lanjut(jp);
    bersih.forEach(f => f()); g.removeFromParent(); S.kata(); S.tombol(); S.ukur();
    for (const [o, p, ry] of awal) { o.grup.position.copy(p); o.grup.rotation.y = ry; o.grup.visible = true; o.bungkuk(0); diam(o); }
  };
  const mulai = async (jp, id, cara) => { suruh(jp || "順番[じゅんばん]にやってください。", id); if (cara) ctx.dialog(jp, `${id} (${cara})`); await ctx.lanjut(jp); S.tombol(); };
  return { g, diam, kata, suruh, info, shot, sentuh, ketuk, usap, tahan, irama, seret, putar, urutan, alur, pose, ayun, tempat, selesai, mulai, diBidang, layar, ray, stik, lepasStik, bersih };
}

/* benda kecil yang dipakai beberapa hari */
const kerucut = (g, x, z) => { const k = grup(g, x, 0, z); B(k, .5, .06, .5, C.hitam, 0, .03, 0); T(k, .2, .65, C.jingga, 0, .38, 0, 0, 0, .04); return k; };
const pekerja = (g, x, z, rompi = C.hijau) => { const p = grup(g, x, 0, z); T(p, .22, .8, C.hitam, 0, .45, 0); T(p, .34, .9, rompi, 0, 1.25, 0, 0, 0, .28); S2(p, .34, "#f1c7a0", 0, 2, 0); S2(p, .36, C.putih, 0, 2.18, 0).scale.y = .6; return p; };
function peralatan(g, jenis) {
  const a = grup(g);
  if (jenis === "palu") { B(a, .12, .9, .12, C.kayu, 0, .45, 0); B(a, .55, .26, .26, C.hitam, 0, .95, 0); }
  else if (jenis === "gergaji") { B(a, 1, .42, .04, C.besi, -.1, .55, 0); B(a, .32, .5, .14, C.kayu, .52, .55, 0); for (let i = 0; i < 8; i++) B(a, .07, .08, .04, C.besi, -.55 + i * .13, .3, 0); }
  else if (jenis === "kunci") { B(a, .18, 1, .1, C.besi, 0, .5, 0); donat(.2, .08, cat(C.besi, .4), 0, 1.1, 0, 0, 0, 0, 5).rotation.z = 1.9; a.add(donat(.2, .08, cat(C.besi, .4), 0, 1.1, 0, 0, 0, 2.2, 4.6)); }
  else if (jenis === "meteran") { B(a, .6, .55, .3, C.kuning, 0, .35, 0); T(a, .17, .33, C.hitam, 0, .35, 0, Math.PI / 2); B(a, .4, .1, .06, C.putih, .45, .12, 0); }
  else if (jenis === "sekop") { B(a, .1, 1.3, .1, C.kayu, 0, .95, 0); B(a, .45, .55, .06, C.abu, 0, .28, 0); }
  else B(a, .6, .4, .4, C.abu, 0, .2, 0);
  return a;
}

/* ================= 20 hari ================= */
export const AKSI = {
  /* H1 · apel pagi: tirukan senam, dengar, ambil posisi, cek APD, seru ご安全に */
  "3d-chourei": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const rekan = [pekerja(g, -3.2, 1.3), pekerja(g, 3.3, 1.2, C.biru)];
    K.tempat(bos, -.7, -2.4, 0); K.tempat(aku, 1.1, 1.4, Math.PI); K.shot([0, 1.6, -.2], 7.6, 6.2, [0, .6, 1]);
    await K.mulai("朝礼[ちょうれい]を始[はじ]めます。", "Apel pagi dimulai. Ikuti semua langkahnya.");
    const POSE = { atas: [34, 325, 30], bawah: [46, 95, 45], kiri: [115, 235, 10], kanan: [115, 235, 10] };
    await K.alur([
      async (_, ulang) => { for (let n = 0; n < 4; n++) { const arah = acak(["atas", "bawah", "kiri", "kanan"])[0]; ulang(); K.pose(bos, POSE[arah]); bos.grup.rotation.y = arah === "kiri" ? -.5 : arah === "kanan" ? .5 : 0; S.pop({ atas: "上[うえ]", bawah: "下[した]", kiri: "左[ひだり]", kanan: "右[みぎ]" }[arah].replace(/\[.*\]/, "")); ucapkan({ atas: "上[うえ]", bawah: "下[した]", kiri: "左[ひだり]", kanan: "右[みぎ]" }[arah]); for (;;) { const j = await K.usap(); K.pose(aku, POSE[j]); aku.grup.rotation.y = Math.PI + (j === "kiri" ? .5 : j === "kanan" ? -.5 : 0); if (j === arah) break; ctx.keliru(); } S.sfx("pilih"); await S.tunggu(350); K.diam(aku); K.diam(bos); aku.grup.rotation.y = Math.PI; bos.grup.rotation.y = 0; } },
      async () => { bos.kanan.ke(-22, 240, 62); ctx.ucapBos("足元[あしもと]に注意[ちゅうい]してください。"); await K.tahan("👂 聞[き]く".replace(/\[.*?\]/g, ""), "Tahan: dengarkan sampai selesai", { detik: 2.6, tiap: (v) => aku.bungkuk(Math.sin(v * Math.PI * 3) * .08) }); K.diam(bos); aku.bungkuk(0); },
      async () => { const titik = [[-2.4, -.4], [0, -.4], [2.4, -.4]].map(([x, z], i) => { const d = grup(g, x, .06, z); d.add(donat(.7, .09, cat(C.kuning, .5), 0, 0, 0)); label(d, ["①", "②", "③"][i], 0, .5, 0, .9); return d; }); const t = Math.random() * 3 | 0; ctx.ucapBos(`${["一番[いちばん]", "二番[にばん]", "三番[さんばん]"][t]}で作業[さぎょう]してください。`); ctx.dialog(`${["一番[いちばん]", "二番[にばん]", "三番[さんばん]"][t]}で作業[さぎょう]してください。`, "Ketuk posisi kerja yang disebut mandor."); for (;;) { if (await K.ketuk(titik.map((d, i) => [d, i])) === t) break; ctx.keliru(); } await ctx.jalan(aku, titik[t].position.x, -.4, 4); await ctx.hadap(aku, Math.PI); titik.forEach(d => d.removeFromParent()); },
      async () => { await ctx.hadap(aku, 0); K.shot([aku.grup.position.x, 1.9, -.4], 3.6, 4.4, [0, .15, 1]); const x = aku.grup.position.x; const titik = [["ヘルメット", 3.5, 0], ["あごひも", 2.35, .6], ["安全靴[あんぜんぐつ]", .25, .6]].map(([jp, y], i) => { const d = grup(g, x + (i === 1 ? .9 : -.9), y, .2); label(d, jp, 0, 0, 0, 1.15); return [d, i, jp]; }); for (let i = 0; i < 3; i++) { ctx.ucapBos(`${titik[i][2]}、よし！`); K.kata(`Periksa: ketuk <b>${ja(titik[i][2])}</b>`); for (;;) { if (await K.ketuk(titik.map(t => [t[0], t[1]])) === i) break; ctx.keliru(); } titik[i][0].visible = false; aku.kanan.ke(-14, [300, 245, 100][i], 70); if (i === 2) aku.bungkuk(.7); S.sfx("benar"); await S.tunggu(550); aku.bungkuk(0); K.diam(aku); } },
      async () => { K.shot([0, 1.8, 0], 7.6, 5.5, [0, .3, 1]); await K.tahan("📣 ご安全に！", "Tahan, lepas di zona hijau", { zona: [.62, .85], detik: 1.6, tiap: (v) => aku.bungkuk(-v * .12) }); aku.bungkuk(0); ucapkan("ご安全[あんぜん]に！"); S.pop("ご安全に！"); [aku, bos].forEach(o => o.kanan.ke(-34, 325, 30)); rekan.forEach(p => S.gerak(500, (t) => { p.position.y = Math.sin(t * Math.PI) * .5; })); await S.tunggu(900); K.diam(aku); K.diam(bos); },
    ], ["Tirukan gerakan: usap layar sesuai arah", "Dengarkan arahan", "Ambil posisimu", "Periksa dirimu", "Serukan dengan lantang"]);
    await K.selesai("ご安全[あんぜん]に！");
  },

  /* H2 · Career Up: naiki tangga level 1-4 dengan kartu warna yang benar */
  "3d-karier": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g, W = ["#f4f7fb", "#2f6fd6", "#b9c0c9", "#e8b52c"];
    const anak = [0, 1, 2, 3].map(i => { const x = -2.1 + i * 1.4, h = .35 + i * .45; B(g, 1.35, h, 1.6, C.beton, x, h / 2, -2); label(g, `レベル${i + 1}`, x, h + .25, -1.1, 1.1); return [x, h]; });
    const kartu = acak([0, 1, 2, 3]).map((i, n) => { const o = grup(g, -2.4 + n * 1.6, 0, .7); B(o, 1, .68, .1, W[i], 0, .65, 0).rotation.x = -.5; T(o, .08, .5, C.hitam, 0, .25, 0); return [o, i]; });
    K.tempat(bos, 3.8, -1.2, -.7); K.tempat(aku, -3.6, 1.2, 1.2); K.shot([0, 1.8, -.7], 8.4, 6.4);
    await K.mulai("カードを取[と]って、上[あ]がってください。", "Ambil kartu warna yang benar untuk tiap level, lalu naik.");
    let dipegang = null;
    for (let i = 0; i < a.langkah.length && S.hidup(); i++) {
      const [jp, id] = a.langkah[i]; ctx.ucapBos(`レベル${i + 1}は何色[なにいろ]ですか。`); K.kata(`<b>レベル${i + 1}</b> ${ja("は何色[なにいろ]ですか。")}<br><small>Ketuk kartu warnanya.</small>`);
      for (;;) { if (await K.ketuk(kartu.map(([o, k]) => [o, k])) === i) break; ctx.keliru(); }
      const o = kartu.find(k => k[1] === i)[0]; ucapkan(jp); K.info(i + 1, a.langkah.length, jp, id);
      await ctx.jalan(aku, o.position.x, o.position.z + .8, 5); aku.grup.rotation.y = Math.PI; aku.kanan.ke(-20, 200, 80); await S.tunggu(250);
      if (dipegang) dipegang.visible = false; o.visible = true; dipegang = o;
      const [x, h] = anak[i], d = aku.grup.position.clone();
      await ctx.hadap(aku, 0); await S.gerak(900, (t) => { aku.grup.position.set(campur(d.x, x, t), campur(d.y, h, t) + Math.sin(t * Math.PI) * .9, campur(d.z, -2, t)); o.position.set(aku.grup.position.x + .65, aku.grup.position.y + 1.1, aku.grup.position.z + .5); });
      K.diam(aku); ctx.benar(); await S.tunggu(500);
    }
    await K.selesai();
  },

  /* H3 · salam darurat + 墨出し: teriak 危ない saat beban di atas orang, lalu tandai, ukur, dirikan bekisting */
  "3d-abunai": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    T(g, .16, 6, C.kuning, -4.2, 3, -3); const lengan = grup(g, -4.2, 5.9, -3); B(lengan, 5.5, .22, .22, C.kuning, 2.5, 0, 0);
    const beban = grup(g, 0, 3.4, -2); B(beban, 1.5, .7, 1, C.kayu, 0, 0, 0); const tali = T(beban, .03, 2.4, C.hitam, 0, 1.4, 0);
    const bayang = donat(.9, .07, cat(C.merah, .6), 0, .08, -2); g.add(bayang);
    const orang = pekerja(g, 2, -2);
    K.tempat(bos, -3.6, 1.4, 1); K.tempat(aku, 2.8, 1.6, -2.6); K.shot([0, 2.2, -1.4], 8.4, 6.8);
    await K.mulai("吊[つ]り荷[に]の下[した]に人[ひと]が入[はい]ったら「危[あぶ]ない！」と叫[さけ]んでください。", "Kalau ada orang di bawah beban gantung, langsung teriakkan abunai!");
    for (let n = 0; n < 3 && S.hidup(); n++) {
      K.kata(`${n + 1}/3 <small>Awasi beban. Teriak hanya saat orang ada di bawahnya.</small>`);
      await new Promise(ok => {
        let t = Math.random() * 2, h, di = 0, dibawah = false;
        S.tombol([["teriak", "📢 危ない！", "teriak", { utama: true, turun: () => { if (!dibawah) { ctx.keliru(); return; } h(); ok(); } }]]);
        h = S.tiap((dt) => {
          t += dt * (.9 + n * .25); const x = Math.sin(t) * 3.2, ox = orang.position.x;
          beban.position.set(x, 3.4, -2); bayang.position.x = x; lengan.rotation.y = -Math.atan2(1, x + 4.2); di += dt;
          orang.position.x += jepit(([2, -1.6, .6][n] - ox), -1, 1) * dt;
          dibawah = Math.abs(x - ox) < .85;
        });
      });
      S.tombol(); ucapkan("危[あぶ]ない！"); S.pop("危ない！"); aku.kanan.ke(-34, 300, 60); const x0 = orang.position.x;
      await S.gerak(380, (t) => { orang.position.set(x0 + (beban.position.x > x0 ? -1.9 : 1.9) * t, Math.sin(t * Math.PI) * .6, -2 + t * 1.4); }); ctx.benar(); await S.tunggu(600); K.diam(aku); await S.gerak(400, (t) => { orang.position.z = -.6 - 1.4 * t; });
    }
    [beban, lengan, orang, bayang, tali].forEach(o => { o.visible = false; }); g.children[0].visible = false;
    const pasak = [[-2.4, -1], [2.4, -1]].map(([x, z]) => { const p = grup(g, x, 0, z); B(p, .2, .5, .2, C.kayu, 0, .25, 0); return p; });
    K.tempat(aku, -2.4, .4, Math.PI); K.shot([0, 1, -.8], 7.2, 5.2, [0, 1.1, 1]);
    const garis = B(g, 1, .04, .09, C.hitam, 0, .05, -1); garis.visible = false;
    await K.alur([
      async () => { for (;;) { const p = await new Promise(ok => { let mulai = false; const l = K.sentuh({ turun: (e) => { const q = K.diBidang(e); mulai = q && Math.hypot(q.x + 2.4, q.z + 1) < 1; }, geser: (e) => { if (!mulai) return; const q = K.diBidang(e); if (!q) return; const x = jepit(q.x, -2.4, 2.4); garis.visible = true; garis.scale.x = Math.max(.01, x + 2.4); garis.position.x = -2.4 + (x + 2.4) / 2; aku.grup.position.x = x; }, naik: (e) => { const q = K.diBidang(e); l(); ok(mulai && q && q.x > 1.8); } }); }); if (p) break; garis.visible = false; } garis.scale.x = 4.8; garis.position.x = 0; S.tombol(); },
      async () => { await ctx.jalan(aku, -2.4, .2, 5); const pita = B(g, 1, .06, .16, C.kuning, -2.4, .2, -.7); await K.tahan("📏 測る", "Tahan: tarik meteran", { detik: 2, tiap: (v) => { const p = Math.max(.01, v * 4.8); pita.scale.x = p; pita.position.x = -2.4 + p / 2; aku.grup.position.x = -2.4 + v * 4.8; } }); label(g, "4800 ミリ", 0, 1, -.7, 1.6); },
      async () => { const papan = [-1, 1].map((s) => { const p = grup(g, s * 1.3, .6, 1); B(p, 2.4, 1.2, .14, C.kayu, 0, 0, 0); return { o: p, tujuan: V(s * 1.2, .6, -1.15), jari: .9 }; }); for (let i = 0; i < 2; i++) { K.kata(`Seret papan bekisting ke garis (${i + 1}/2)`); await K.seret(papan); } },
    ], ["Seret dari pasak kiri ke pasak kanan", "Periksa ukuran", "Dirikan di atas garis"], false);
    await K.selesai();
  },

  /* H4 · perkakas tangan: tiap alat punya gerakannya sendiri */
  "3d-perkakas": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    B(g, 5.6, .18, 1.5, C.kayu, 0, 1, -2.2); for (const x of [-2.5, 2.5]) B(g, .18, 1, 1.2, C.hitam, x, .5, -2.2);
    const J = ["palu", "gergaji", "kunci", "meteran"], benda = J.map((j, i) => { const o = grup(g, -2.1 + i * 1.4, 0, .3); B(o, .9, .6, .7, C.biru, 0, .3, 0); peralatan(o, j).position.y = .6; label(o, a.langkah[i][2], 0, 2.15, 0, 1.2); return o; });
    K.tempat(bos, -3.9, -.6, .9); K.tempat(aku, 2.8, 1.5, -2.6); K.shot([0, 1.5, -1], 7.4, 6);
    await K.mulai("言[い]われた道具[どうぐ]を取[と]って、使[つか]ってください。", "Ambil alat yang diminta mandor, lalu pakai sendiri.");
    const urut = acak([0, 1, 2, 3]);
    for (let n = 0; n < 4 && S.hidup(); n++) {
      const i = urut[n], [jp, id, nama] = a.langkah[i]; K.shot([0, 1.5, -1], 7.4, 6);
      ctx.dialog(`${nama}を取[と]ってください。`, `Ambilkan alatnya (${n + 1}/4)`); ctx.ucapBos(`${nama}を取[と]ってください。`);
      for (;;) { if (await K.ketuk(benda.map((o, k) => [o, k])) === i) break; ctx.keliru(); }
      const o = benda[i]; await ctx.jalan(aku, o.position.x, o.position.z + .8, 5); o.visible = false; await ctx.jalan(aku, 0, -.9, 5); await ctx.hadap(aku, Math.PI);
      K.shot([0, 1.5, -2], 3.8, 3.6, [0, .8, 1]); const kerja = grup(g, 0, 1.09, -2.2); const t = peralatan(kerja, J[i]);
      K.info(n + 1, 4, jp, id, ["Ketuk saat jarum di hijau", "Usap kiri-kanan", "Putar melingkari baut", "Tarik ujung pita ke ujung papan"][i]);
      if (i === 0) {
        B(kerja, 1.6, .25, .8, C.kayu, 0, .12, 0); const paku = T(kerja, .06, .5, C.abu, 0, .5, 0); const kepala = T(kerja, .14, .07, C.abu, 0, .76, 0); t.position.set(.75, .55, 0);
        await K.irama("🔨 打つ", "pukul", 4, (k) => { paku.position.y = .5 - k * .11; kepala.position.y = .76 - k * .11; t.rotation.z = 1.1; K.ayun(aku); S.nanti(160, () => { t.rotation.z = 0; }); });
      } else if (i === 1) {
        const a1 = B(kerja, 1, .22, .7, C.kayu, -.5, .11, 0), a2 = B(kerja, 1, .22, .7, C.kayu, .5, .11, 0); t.position.set(0, -.05, 0); t.rotation.y = Math.PI / 2;
        let arah = "kiri"; for (let k = 0; k < 8; k++) { K.kata(`${ja(jp)} <small>${arah === "kiri" ? "⬅️ tarik" : "➡️ dorong"} ${k + 1}/8</small>`); await K.usap([arah]); t.position.z = arah === "kiri" ? -.35 : .35; t.position.y -= .03; aku.kanan.ke(-14, 180, arah === "kiri" ? 60 : 95); S.bunyi.desis(.16, 1800, .2); arah = arah === "kiri" ? "kanan" : "kiri"; } a1.position.x = -.65; a2.position.x = .65; a2.rotation.z = -.2;
      } else if (i === 2) {
        B(kerja, 1.2, .2, 1, C.abu, 0, .1, 0); T(kerja, .2, .25, C.besi, 0, .3, 0, 0, 0); t.rotation.x = -Math.PI / 2; t.position.set(0, .45, 1.1);
        const poros = grup(kerja, 0, .45, 0); poros.add(t); t.position.set(0, 0, 1.1);
        await K.putar(V(0, 1.55, -2.2), 2, (v) => { poros.rotation.y = -v * Math.PI * 2; aku.kanan.ke(-22 + Math.sin(v * 12) * 20, 180, 80); });
      } else {
        B(kerja, 3.2, .18, .6, C.kayu, 0, .09, 0); t.position.set(-1.9, 0, 0); const pita = B(kerja, 1, .03, .18, C.kuning, -1.5, .22, 0), ujung = grup(kerja, -1.4, .24, 0); B(ujung, .18, .18, .35, C.merah, 0, 0, 0); ujung.position.x = -1.4;
        await new Promise(ok => { let l; l = K.sentuh({ geser: (e) => { const q = K.diBidang(e, 1.3); if (!q) return; const x = jepit(q.x, -1.4, 1.6); ujung.position.x = x; pita.scale.x = Math.max(.01, x + 1.5); pita.position.x = -1.5 + pita.scale.x / 2; }, naik: () => { if (ujung.position.x > 1.35) { l(); ok(); } } }); S.tombol(); });
        K.kata(`<b>${ja("何[なん]ミリですか。")}</b> <small>3 m = ...?</small>`); for (;;) { if (await ctx.tekan(acak([["3000", "三千[さんぜん]ミリ"], ["300", "三百[さんびゃく]ミリ"], ["30000", "三万[さんまん]ミリ"]]).map(([k, s]) => [k, ja(s), ""])) === "3000") break; ctx.keliru(); }
      }
      S.tombol(); ctx.benar("よし！"); K.diam(aku); await S.tunggu(900); kerja.removeFromParent(); o.visible = true; await ctx.jalan(aku, 2.8, 1.5, 6);
    }
    await K.selesai();
  },

  /* H5 · APD: seret tiap alat pelindung ke badan sesuai urutan, lalu kancingkan tali dagu */
  "3d-apd": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const helmAsli = aku.grup.children.filter(m => m.isGroup && m.position.y > 2.9); helmAsli.forEach(m => { m.visible = false; });
    const rompi = aku.grup.children.filter(m => m.isMesh && Math.abs(m.position.y - 1.45) < .1); rompi.forEach(m => { m.visible = false; });
    K.tempat(aku, 0, 0, 0); K.tempat(bos, -3, -1, .7); K.shot([0, 1.8, 0], 5.4, 5.6, [0, .22, 1]);
    const buat = [
      () => { const o = new THREE.Group(); B(o, .9, .8, .22, C.biru, 0, 0, 0); for (const s of [-1, 1]) B(o, .24, .6, .2, C.biru, s * .58, .06, 0).rotation.z = s * .4; return [o, V(0, 1.45, .5)]; },
      () => { const o = new THREE.Group(); for (const s of [-1, 1]) B(o, .34, .24, .5, "#5a3d24", s * .24, 0, 0); return [o, V(0, .16, .25)]; },
      () => { const o = new THREE.Group(); for (const s of [-1, 1]) B(o, .11, 1, .1, C.jingga, s * .26, 0, 0); B(o, .8, .12, .12, C.jingga, 0, -.35, 0); B(o, .6, .1, .1, C.jingga, 0, .1, 0); donat(.09, .03, cat(C.besi, .4), 0, .1, .1, 0).rotation.x = 0; return [o, V(0, 1.4, .62)]; },
      () => { const o = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(.7, 24, 12, 0, 7, 0, 1.45), cat(C.kuning, .4)); o.add(m); T(o, .77, .06, C.kuning, 0, .08, .06); return [o, V(0, 3.05, 0)]; },
    ];
    const barang = buat.map((f, i) => { const [o, tujuan] = f(); g.add(o); const x = [-2.1, 2.1, -2.1, 2.1][i], y = [2.6, 2.6, .9, .9][i]; o.position.set(x, y, .4); label(o, a.langkah[i][2], 0, i === 3 ? .95 : .75, .1, 1.25); return { o, tujuan, jari: 1 }; });
    await K.mulai("保護具[ほごぐ]を順番[じゅんばん]に着[つ]けてください。", "Seret APD ke badanmu, berurutan.");
    for (let i = 0; i < barang.length && S.hidup(); i++) {
      const [jp, id] = a.langkah[i]; K.kata(`${i + 1}/${a.langkah.length} <small>Seret benda yang dipakai berikutnya ke badan.</small>`);
      await seretBidangTegak(K, ctx, barang, barang[i]);
      ucapkan(jp); K.info(i + 1, a.langkah.length, jp, id); barang[i].o.children.filter(c => c.isSprite).forEach(c => { c.visible = false; }); ctx.benar(); aku.kanan.ke(-14, [210, 120, 220, 300][i], 70); if (i === 1) aku.bungkuk(.6); await S.tunggu(700); aku.bungkuk(0); K.diam(aku);
    }
    K.shot([0, 2.6, 0], 3, 3, [0, .05, 1]);
    const tali = { o: grup(g, 1.2, 2.3, .75), tujuan: V(.05, 2.25, .75), jari: .5 }; S2(tali.o, .14, C.hitam, 0, 0, 0); B(tali.o, .6, .06, .05, C.hitam, .3, .02, 0);
    ctx.ucapBos("あごひもを締[し]めてください。"); K.kata(`「${ja("あごひもを締[し]めてください。")}」<br><small>Seret gesper tali dagu ke bawah dagu.</small>`);
    await seretBidangTegak(K, ctx, [tali], tali); S.sfx("benar"); S.pop("カチッ"); await S.tunggu(700);
    await K.selesai("保護具[ほごぐ]、よし！");
    helmAsli.forEach(m => { m.visible = true; }); rompi.forEach(m => { m.visible = true; });
  },

  /* H6 · KY + 指差呼称: temukan bahaya, datangi, tunjuk-sebut, bereskan */
  "3d-ky": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const bahaya = [
      () => { const o = grup(g, -2.8, 0, -2.4); T(o, .8, .06, "#14100c", 0, .04, 0); return [o, () => B(o, 1.8, .14, 1.8, C.kayu, 0, .12, 0)]; },
      () => { const o = grup(g, .1, 0, .2); for (let i = 0; i < 3; i++) T(o, .1, 2, C.besi, i * .25 - .2, .12, i * .18, 0, Math.PI / 2); return [o, () => S.gerak(600, (t) => { o.position.x = 4.4 * t; o.position.z = .2 - 3 * t; })]; },
      () => { const o = grup(g, 2.9, 0, -2.6); B(o, 1.4, .1, .1, C.hitam, 0, .1, 0); B(o, .1, .1, 1, C.hitam, .6, .1, .45); S2(o, .17, C.jingga, -.75, .15, 0); return [o, () => { kerucut(o, -1, .5); kerucut(o, 1, .9); }]; },
      () => { const o = grup(g, -.4, 2.5, -3.4); B(o, 1.4, .8, .9, C.kayu, 0, 0, 0); T(o, .03, 2.6, C.hitam, 0, 1.6, 0); return [o, () => { const c = donat(1.1, .07, cat(C.merah, .6), 0, -2.42, 0); o.add(c); for (const s of [-1.2, 1.2]) kerucut(o, s, .6).position.y = -2.5; }]; },
    ].map(f => f());
    K.tempat(bos, 4, 1.4, -1); K.tempat(aku, -1.5, 2.2, 3); K.shot([0, 1.2, -1.4], 9, 7);
    await K.mulai("危険[きけん]を見[み]つけて、指差[ゆびさ]し呼称[こしょう]をしてください。", "Cari semua bahaya. Datangi, tunjuk, sebut, lalu amankan.");
    const sisa = new Set([0, 1, 2, 3]);
    while (sisa.size && S.hidup()) {
      K.shot([0, 1.2, -1.4], 9, 7); K.kata(`<b>${ja("危険予知[きけんよち]")}</b> ${4 - sisa.size}/4<br><small>Ketuk sesuatu yang berbahaya di lapangan.</small>`);
      const i = await K.ketuk([...sisa].map(k => [bahaya[k][0], k]));
      const [jp, id, yosh] = a.langkah[i], o = bahaya[i][0]; S.sfx("pilih");
      const x = jepit(o.position.x + (o.position.x > 0 ? -1.3 : 1.3), -4, 4), z = o.position.z + 1.9;
      await ctx.jalan(aku, x, z, 4.5); await ctx.hadap(aku, Math.atan2(o.position.x - x, o.position.z - z));
      K.shot([(x + o.position.x) / 2, 1.4, o.position.z], 5.4, 5);
      K.kata(`<b>${ja(jp)}</b><br><small>${esc(id)} · Usap ke atas: tunjuk dengan jari</small>`); ucapkan(jp); await K.usap(["atas"]); aku.kanan.ke(-14, 230, 130);
      K.kata(`<b>${ja(jp)}</b><br><small>Tahan lalu lepas di hijau: sebut dengan jelas</small>`); await K.tahan(`👉 ${yosh.replace(/\[.*?\]/g, "")}`, "sebut", { zona: [.55, .85], detik: 1.4 });
      ucapkan(yosh); S.pop("よし！"); bahaya[i][1](); ctx.benar("よし！"); await S.tunggu(900); K.diam(aku); sisa.delete(i);
    }
    await K.selesai("ご安全[あんぜん]に！");
  },

  /* H7 · rapikan lokasi: dorong tiap limbah ke bak yang benar, lalu angkat dengan pinggang turun */
  "3d-bersih": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g, n = a.wadah.length;
    const bak = a.wadah.map(([jp, , warna], i) => { const x = (i - (n - 1) / 2) * 2.5, o = grup(g, x, 0, -3.1); B(o, 2, .1, 1.5, warna, 0, .05, 0); for (const s of [-1, 1]) { B(o, 2, .6, .1, warna, 0, .35, s * .75); B(o, .1, .6, 1.5, warna, s, .35, 0); } label(o, jp, 0, 1.25, -.5, 2); return o; });
    const posisi = acak(a.benda.map((_, i) => i));
    const sampah = a.benda.map(([, , k], i) => {
      const p = posisi[i], o = grup(g, (p % 3 - 1) * 2 + (p > 2 ? .6 : -.3), 0, -.8 + (p / 3 | 0) * 1.5);
      if (k === 0) B(o, .9, .3, .35, C.kayu, 0, .18, 0).rotation.y = .6; else if (k === 1) { T(o, .08, .9, "#7a4a32", 0, .12, 0, 0, Math.PI / 2); T(o, .08, .7, "#7a4a32", .1, .25, .1, 0, Math.PI / 2); } else { B(o, .55, .4, .5, C.beton, 0, .2, 0).rotation.y = .5; B(o, .3, .25, .3, C.beton, .35, .13, .2); }
      label(o, a.benda[i][0], 0, .85, 0, 1.3); return { o, tujuan: bak[k].position.clone().setY(.15), jari: 1.2, i };
    });
    K.tempat(bos, -4.2, .6, 1.2); K.tempat(aku, 4, .6, -1.9); K.shot([0, .6, -1], 8.6, 7, [0, 1.35, 1]);
    await K.mulai(a.jp, "Seret tiap limbah ke bak yang sesuai.");
    for (let i = 0; i < sampah.length && S.hidup(); i++) {
      K.kata(`${i}/${sampah.length} <small>Seret limbah ke baknya.</small>`);
      const x = await K.seret(sampah, { y: 0, meleset: (s) => { if (bak.some(b => Math.hypot(s.o.position.x - b.position.x, s.o.position.z - b.position.z) < 1.2)) ctx.keliru(); } });
      const [jp, id] = a.benda[x.i]; x.o.position.x += (Math.random() - .5); x.o.children.filter(c => c.isSprite).forEach(c => { c.visible = false; }); ucapkan(jp); K.kata(`<b>${ja(jp)}</b><br><small>${esc(id)}</small>`); aku.bungkuk(.4); await S.tunggu(350); aku.bungkuk(0); ctx.benar();
    }
    const balok = grup(g, 0, 0, .6); T(balok, .24, 2.2, C.kayu, 0, .25, 0, 0, Math.PI / 2);
    await ctx.jalan(aku, 0, 1.5, 5); await ctx.hadap(aku, Math.PI); K.shot([0, 1.4, .8], 5, 4.5, [1, .35, .5]);
    const ANGKAT = [["bawah", "腰[こし]を落[お]とす", "Turunkan pinggang"], ["atas", "持[も]ち上[あ]げる", "Angkat dengan kaki"]];
    for (const [arah, jp, id] of ANGKAT) {
      K.kata(`<b>${ja("木材[もくざい]")}</b>: ${ja(jp)}<br><small>${id} · usap ${arah}</small>`); await K.usap([arah]); ucapkan(jp);
      if (arah === "bawah") { aku.kanan.ke(-26, 105, 80); aku.kiri.ke(26, 105, 80); await S.gerak(600, (t) => { aku.grup.position.y = -.45 * t; aku.bungkuk(.15 * t); }); }
      else { aku.kanan.ke(-26, 168, 72); aku.kiri.ke(26, 168, 72); await S.gerak(800, (t) => { aku.grup.position.y = -.45 * (1 - t); aku.bungkuk(.15 * (1 - t)); balok.position.y = t; balok.position.z = .6 + t * .15; }); }
    }
    ctx.benar(); await S.tunggu(700);
    await K.selesai();
  },

  /* H8 · jembatan: turunkan bagian dengan derek pelan-pelan, lalu lewati */
  "3d-jembatan": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const air = B(g, 4, .06, 5, "#4aa3e0", 0, .04, -1.6); air.material = cat("#4aa3e0", .2, { transparent: true, opacity: .7 });
    for (const s of [-1, 1]) B(g, 2.2, .35, 3, C.tanah, s * 3.6, .18, -1.6);
    const kait = grup(g, 0, 5, -1.6); T(kait, .04, 5, C.hitam, 0, 2.5, 0); B(kait, .3, .3, .3, C.kuning, 0, 0, 0);
    K.tempat(bos, -4, 1.4, 1); K.tempat(aku, 3.8, 1.5, -2.3); K.shot([0, 1.8, -1.4], 9.2, 7, [0, .45, 1]);
    await K.mulai("ゆっくり下[さ]げてください。", "Turunkan tiap bagian pelan-pelan: lepas tombol tepat saat mendarat.");
    const turunkan = async (benda, y) => {
      kait.visible = true; const mulaiY = 4.4;
      await K.tahan("⬇️ 下げて", "Tahan, lepas saat bagian menyentuh dudukan (hijau)", { zona: [.8, .94], detik: 3, tiap: (v) => { const t = Math.min(1, v / .87); benda.position.y = campur(mulaiY, y, t); kait.position.y = benda.position.y + .6; } });
      await S.gerak(250, (t) => { benda.position.y = campur(benda.position.y, y, t); }); S.bunyi.don(.5); S.asap({ p: benda.getWorldPosition(new THREE.Vector3()), n: 6, sebar: 1.4, ke: 1, lama: .7 }); kait.visible = false;
    };
    await K.alur([
      async () => { for (const [i, x] of [-1.4, 1.4].entries()) { K.kata(`${ja(a.langkah[0][0])} <small>pilar ${i + 1}/2</small>`); const p = grup(g, x, 4.4, -1.6); B(p, .8, 1.6, 1.4, C.beton, 0, 0, 0); kait.position.x = x; await turunkan(p, .85); } },
      async () => { const d = grup(g, 0, 4.4, -1.6); B(d, 7.4, .3, 1.8, C.abu, 0, 0, 0); for (const s of [-.9, .9]) B(d, 7.4, .3, .1, C.merah, 0, .3, s); kait.position.x = 0; await turunkan(d, 1.8); },
      async () => { const m = grup(g, -3.2, 2, -1.6); B(m, 1.3, .5, .9, C.biru, 0, .45, 0); B(m, .6, .45, .85, C.putih, .2, .9, 0); for (const x of [-.4, .4]) for (const z of [-.45, .45]) T(m, .24, .18, C.hitam, x, .24, z, Math.PI / 2); await K.tahan("🚚 進む", "Tahan: jalankan truk menyeberang", { detik: 3, tiap: (v) => { m.position.x = -3.2 + v * 6.4; } }); S.pop("開通！"); },
    ], ["Bangun bagian bawah dulu", "Lalu badan jembatan", "Terakhir, buka untuk dilalui"]);
    await K.selesai();
  },

  /* H9 · mengukur: periksa alat, tarik benang, seimbangkan waterpas, jentik 墨つぼ */
  "3d-ukur": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const meja = grup(g, 0, 0, -1.4); B(meja, 5.4, .2, 2, C.beton, 0, .8, 0); for (const x of [-2.4, 2.4]) B(meja, .25, .8, 1.6, C.hitam, x, .4, 0);
    K.tempat(bos, -4, -.6, 1); K.tempat(aku, 3.9, 0, -1.6); K.shot([0, 1.2, -1.4], 7, 5.4, [0, 1.1, 1]);
    await K.mulai("測[はか]って、印[しるし]をつけてください。", "Periksa alat, ukur, beri tanda, lalu konfirmasi.");
    const ukur = grup(g, -2.2, .92, -1.4); peralatan(ukur, "meteran"); const pita = B(g, 1, .03, .14, C.kuning, -2, 1.03, -1.4); pita.visible = false;
    await K.alur([
      async () => { const titik = [[-2.2, 1.9], [-1.75, 1.15], [-2.65, 1.2]].map(([x, y], i) => { const d = grup(g, x, y, -1.1); d.add(donat(.22, .05, cat(C.merah, .5), 0, 0, 0, 0)); return [d, i]; }); const sisa = new Set([0, 1, 2]); while (sisa.size) { K.kata(`<small>Ketuk lingkaran merah: periksa meteran (${3 - sisa.size}/3)</small>`); const i = await K.ketuk([...sisa].map(k => titik[k])); sisa.delete(i); titik[i][0].visible = false; S.sfx("pilih"); ucapkan("よし！"); } },
      async () => { pita.visible = true; const u = grup(g, -1.7, 1.06, -1.4); B(u, .2, .2, .45, C.merah, 0, 0, 0); await new Promise(ok => { let l; l = K.sentuh({ geser: (e) => { const q = K.diBidang(e, 1.06); if (!q) return; u.position.x = jepit(q.x, -1.7, 2.2); const p = u.position.x + 2; pita.scale.x = p; pita.position.x = -2 + p / 2; }, naik: () => { if (u.position.x > 1.95) { l(); ok(); } } }); }); },
      async () => { for (const x of [-2, 2]) { K.kata(`<small>Ketuk titik untuk memberi tanda (${x < 0 ? 1 : 2}/2)</small>`); const d = grup(g, x, 1, -1.4); d.add(donat(.26, .06, cat(C.biru, .5), 0, 0, 0)); await K.ketuk([[d, 1]]); d.clear(); B(d, .07, .05, .7, C.hitam, 0, 0, 0); await K.ayun(); K.diam(aku); }
        K.kata(`<b>墨つぼ</b><br><small>Seret benang ke atas lalu lepas: garis tercetak</small>`); const benang = B(g, 4, .03, .03, C.hitam, 0, 1.05, -1.4); const pegang = grup(g, 0, 1.05, -1.4); S2(pegang, .18, C.jingga, 0, 0, 0);
        await new Promise(ok => { let y = 0, l; l = K.sentuh({ geser: (e, dx, dy) => { y = jepit(-dy / 120); pegang.position.y = benang.position.y = 1.05 + y * .9; }, naik: () => { const cukup = y > .5; pegang.position.y = benang.position.y = 1.05; if (cukup) { l(); ok(); } } }); });
        pegang.visible = false; S.bunyi.ka(); S.pop("パチン！"); benang.position.y = .93; benang.scale.set(1, 2, 3); },
      async () => { pita.visible = false; const w = grup(g, 0, 1.15, -1.4); B(w, 2, .3, .35, C.kuning, 0, 0, 0); B(w, .6, .12, .36, "#bdf2c0", 0, .07, .02); const gel = S2(w, .1, C.putih, .25, .1, .2); let miring = .16 * (Math.random() < .5 ? -1 : 1), atur = 0, diamnya = 0;
        K.shot([0, 1.3, -1.4], 3.4, 3, [0, .6, 1]); K.kata(`<b>水平器</b><br><small>Tahan tombol sampai gelembung di tengah, tahan sebentar</small>`);
        await new Promise(ok => { S.tombol([["ki", "⬅️ 左を上げる", "kiri naik", { turun: () => { atur = -1; }, naik: () => { atur = 0; } }], ["ka", "右を上げる ➡️", "kanan naik", { turun: () => { atur = 1; }, naik: () => { atur = 0; } }]]); const h = S.tiap((dt) => { miring = jepit(miring + atur * .12 * dt, -.25, .25); w.rotation.z = miring; gel.position.x = jepit(miring * 1.4, -.25, .25); if (!atur && Math.abs(miring) < .025) diamnya += dt; else diamnya = 0; S.ukur(jepit(diamnya / .8)); if (diamnya > .8) { h(); ok(); } }); });
        S.tombol(); S.ukur(); S.pop("水平、よし！"); ucapkan("水平[すいへい]、よし！"); await S.tunggu(700); },
    ], ["Ketuk bagian yang diperiksa", "Tarik ujung meteran ke ujung papan", "Tandai dua titik lalu jentik benang", "Pastikan datar dan bacakan"]);
    await K.selesai();
  },

  /* H10 · alat khusus: pilih alat untuk tiap lokasi kerja, panggul sendiri dengan stik */
  "3d-antar": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const pos = [[-3.6, -2.8], [0, -3.8], [3.6, -2.8]];
    const lok = a.wadah.map(([jp, , warna], i) => { const o = grup(g, pos[i][0], 0, pos[i][1]); T(o, 1.25, .06, warna, 0, .04, 0); label(o, jp, 0, 1.9, -.3, 2.1);
      if (i === 0) for (let x = -.7; x <= .7; x += .35) { B(o, .07, .07, 1.4, "#7a4a32", x, .2, 0); B(o, 1.6, .07, .07, "#7a4a32", 0, .28, x); } else if (i === 1) { T(o, .85, .6, C.tanah, 0, .35, 0, 0, 0, .15); peralatan(o, "sekop").position.set(.8, 0, .4); } else { B(o, 1.5, .5, 1.2, C.kayu, 0, .25, 0); B(o, 1.3, .1, 1, C.beton, 0, .5, 0); } return o; });
    K.tempat(bos, -4.4, .8, 1.3); K.tempat(aku, 0, 1.4, Math.PI); K.shot([0, .8, -1], 10, 8.4, [0, 1.25, 1]);
    await K.mulai(a.jp, "Bawa tiap alat ke lokasi pekerjaannya. Jalan dengan stik kiri.");
    const daftar = acak(a.benda).slice(0, 4);
    for (let n = 0; n < daftar.length && S.hidup(); n++) {
      const [jp, id, k] = daftar[n], barang = grup(g, 0, 0, 2.4); B(barang, .75, .55, .6, C.biru, 0, .28, 0); label(barang, jp, 0, 1, 0, 1.6);
      ctx.dialog(`${jp}を運[はこ]んでください。`, `Antar ${id} ke tempat kerjanya (${n + 1}/${daftar.length})`); ctx.ucapBos(`${jp}を運[はこ]んでください。`);
      await ctx.jalan(aku, 0, 1.6, 6); const st = K.stik(); aku.kanan.ke(-26, 168, 72); aku.kiri.ke(26, 168, 72);
      await new Promise(ok => { let di = -1, f = 0; const h = S.tiap((dt) => {
        const p = aku.grup.position, vx = jepit(st.x, -1, 1), vz = -jepit(st.y, -1, 1), v = Math.hypot(vx, vz);
        if (v > .15) { p.x = jepit(p.x + vx * 4.2 * dt, -5, 5); p.z = jepit(p.z + vz * 4.2 * dt, -4.4, 2.4); aku.grup.rotation.y = Math.atan2(vx, vz); f += dt * 12; aku.R.langkah(Math.sin(f) * .6); } else aku.R.langkah(0);
        barang.position.set(p.x + Math.sin(aku.grup.rotation.y) * .7, 1, p.z + Math.cos(aku.grup.rotation.y) * .7);
        const j = lok.findIndex(o => Math.hypot(o.position.x - p.x, o.position.z - p.z) < 1.35);
        if (j >= 0 && j !== di) { if (j === k) { h(); ok(); } else ctx.keliru(); } di = j;
      }); });
      K.lepasStik(); aku.R.langkah(0);
      barang.position.set(lok[k].position.x + (Math.random() - .5), 0, lok[k].position.z + .9); K.diam(aku); ucapkan(jp); K.kata(`<b>${ja(jp)}</b><br><small>${esc(id)}</small>`); ctx.benar(); await S.tunggu(800);
    }
    await K.selesai();
  },

  /* H11 · pekerjaan tanah: tandai, gali, fondasi, urug, padatkan */
  "3d-tanah": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const lubang = B(g, 2.4, .05, 2, "#2a1c10", 0, .03, -1.6); lubang.visible = false;
    const gundukan = grup(g, 3, 0, -1.6); T(gundukan, 1.1, .9, C.tanah, 0, .45, 0, 0, 0, .1); gundukan.scale.setScalar(.01);
    const sudut = [[-1.2, -2.6], [1.2, -2.6], [1.2, -.6], [-1.2, -.6]];
    const tangan = grup(g, -1.9, 0, -.8); peralatan(tangan, "sekop");
    K.tempat(bos, -3.8, -1, 1); K.tempat(aku, -2.9, .7, 2.4); K.shot([0, .8, -1.4], 7.2, 5.6, [0, 1.05, 1]);
    await K.mulai("掘削[くっさく]を始[はじ]めます。", "Gali, buat fondasi, lalu urug dan padatkan.");
    let dasar;
    await K.alur([
      async () => { for (let i = 0; i < 4; i++) { K.kata(`<small>Ketuk sudut galian (${i + 1}/4)</small>`); const d = grup(g, sudut[i][0], .08, sudut[i][1]); d.add(donat(.28, .07, cat(C.kuning, .5), 0, 0, 0)); await K.ketuk([[d, 1]]); d.clear(); B(d, .12, .6, .12, C.merah, 0, .3, 0); S.sfx("pilih"); } },
      async () => { lubang.visible = true; for (let i = 0; i < 4; i++) { K.kata(`<small>⬇️ tancapkan sekop (${i + 1}/4)</small>`); await K.usap(["bawah"]); tangan.position.set((i % 2 - .5), -.15, -1.5); aku.bungkuk(.6); aku.kanan.ke(-14, 110, 90); S.bunyi.don(.3); K.kata(`<small>⬆️ angkat dan buang tanahnya</small>`); await K.usap(["atas"]); aku.bungkuk(0); aku.kanan.ke(-14, 260, 60); S.asap({ p: ctx.G.position.clone().add(V(0, .4, -1.6)), n: 6, sebar: 1, ke: 1.2, lama: .6, warna: "#a8814f" }); await S.gerak(350, (t) => { tangan.position.set(campur(tangan.position.x, 2, t), Math.sin(t * Math.PI) * 1.4, -1.6); }); gundukan.scale.setScalar(.25 * (i + 1)); lubang.scale.y = 1 + i; K.diam(aku); } },
      async () => { dasar = B(g, 1.8, .3, 1.5, C.beton, 0, .05, -1.6); dasar.scale.y = .01; await K.tahan("🧱 打つ", "Tahan: tuang beton fondasi", { detik: 2.4, tiap: (v) => { dasar.scale.y = Math.max(.01, v); dasar.position.y = .02 + v * .14; } }); },
      async () => { const urug = B(g, 2.4, .2, 2, C.tanah, 0, .12, -1.6); urug.scale.x = .01; for (let i = 0; i < 4; i++) { K.kata(`<small>⬅️ dorong tanah kembali ke lubang (${i + 1}/4)</small>`); await K.usap(["kiri"]); aku.bungkuk(.4); S.bunyi.desis(.2, 400, .25); urug.scale.x = .25 * (i + 1); urug.position.x = 1.2 - .3 * (i + 1); gundukan.scale.setScalar(Math.max(.01, 1 - .25 * (i + 1))); await S.tunggu(250); aku.bungkuk(0); } dasar.visible = false; },
      async () => { const r = grup(g, 0, .25, -1.6); B(r, .8, .2, .8, C.merah, 0, .1, 0); B(r, .4, .8, .4, C.kuning, 0, .6, 0); T(r, .06, .7, C.hitam, 0, 1.2, .3, -.6); tangan.visible = false; await K.irama("⬇️ どん", "padatkan", 6, (k) => { r.position.x = (k % 3 - 1) * .7; r.position.z = -1.6 + (k % 2 - .5) * .7; S.gerak(260, (t) => { r.position.y = .25 + Math.sin(t * Math.PI) * .6; }); S.asap({ p: ctx.G.position.clone().add(V(r.position.x, .3, r.position.z)), n: 5, sebar: .9, ke: .6, lama: .5, warna: "#a8814f" }); }, { zona: [.4, .62], laju: 1 }); },
    ], ["Ketuk empat sudut", "Usap turun lalu naik", "Tuang sampai penuh", "Usap ke kiri", "Ketuk seirama"]);
    await K.selesai();
  },

  /* H12 · tiang pancang: jadi 合図者, beri isyarat ke operator, hentikan kalau ada orang mendekat */
  "3d-aizu": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const mesin = grup(g, -2.6, 0, -3); for (const z of [-.5, .5]) B(mesin, 2, .4, .35, C.hitam, 0, .2, z); B(mesin, 1.5, .8, 1.1, C.kuning, -.2, .85, 0); T(mesin, .12, 4.6, C.kuning, .8, 2.6, 0);
    const lengan = grup(g, -1.8, 4.8, -3); const balok = B(lengan, 1, .18, .18, C.kuning, .5, 0, 0);
    const tiang = grup(g, -1.6, 2.6, -3); T(tiang, .26, 2.6, C.abu, 0, 0, 0); const tali = B(g, .05, 1, .05, C.hitam, 0, 4, -3);
    const sasaran = grup(g, 2, .08, -3); sasaran.add(donat(.55, .08, cat(C.merah, .5), 0, 0, 0)); sasaran.visible = false;
    const taut = () => { const p = tiang.position; balok.scale.x = Math.max(.2, p.x + 1.8); balok.position.x = (p.x + 1.8) / 2; tali.scale.y = Math.max(.1, 4.8 - (p.y + 1.3)); tali.position.set(p.x, (4.8 + p.y + 1.3) / 2, -3); }; taut();
    K.tempat(bos, 4.4, .6, -1); K.tempat(aku, 1.8, .4, Math.PI); K.shot([0, 2, -2], 9, 7.4, [0, .5, 1]);
    await K.mulai("合図者[あいずしゃ]をしてください。", "Kamu pemberi isyarat. Operator hanya mengikuti isyaratmu.");
    await K.alur([
      async () => { K.kata(`<small>Ketuk tanah tempat tiang akan dipancang</small>`); const calon = [-.4, 2, 3.4].map((x, i) => { const d = grup(g, x, .08, -3); d.add(donat(.45, .1, cat(C.biru, .5), 0, 0, 0)); label(d, ["A", "B", "C"][i], 0, .7, .4, 1.1); return [d, i]; }); label(g, "位置：B", 2, 3.6, -3, 1.4); for (;;) { if (await K.ketuk(calon) === 1) break; ctx.keliru(); } calon.forEach(([d]) => d.removeFromParent()); g.children.filter(c => c.isSprite).forEach(c => { c.visible = false; }); sasaran.visible = true; },
      async () => { const titik = [[-2.6, .45, -2.3], [-1.8, 2.6, -2.9], [-1.6, 4.1, -2.7]].map(([x, y, z], i) => { const d = grup(g, x, y, z); d.add(donat(.35, .07, cat(C.merah, .5), 0, 0, 0, 0)); return [d, i]; }); const sisa = new Set([0, 1, 2]); while (sisa.size) { K.kata(`<small>Periksa mesin: ketuk lingkaran merah (${3 - sisa.size}/3)</small>`); const i = await K.ketuk([...sisa].map(k => titik[k])); sisa.delete(i); titik[i][0].visible = false; S.sfx("pilih"); ucapkan("よし！"); } },
      async () => { K.kata(`<b>${ja("合図[あいず]をする人[ひと]は何人[なんにん]ですか。")}</b><br><small>Berapa orang pemberi isyarat?</small>`); for (;;) { if (await ctx.tekan(acak([["1", "一人[ひとり]"], ["2", "二人[ふたり]"], ["0", "全員[ぜんいん]"]]).map(([k, s]) => [k, ja(s), ""])) === "1") break; ctx.keliru(); } S.tombol(); aku.kanan.ke(-34, 325, 30); S.pop("はい、私です！"); await S.tunggu(700); K.diam(aku); },
      async () => {
        const orang = pekerja(g, 4.6, -1.4, C.jingga); orang.visible = false; let arah = [0, 0], datang = 0, beku = false, sudah = false;
        const ISY = { ki: [-1, 0, [-115, 235, 10], "左[ひだり]へ"], ka: [1, 0, [22, 235, 90], "右[みぎ]へ"], tu: [0, -1, [-60, 110, 60], "下[さ]げて"], st: [0, 0, [-22, 300, 95], "ストップ！"] };
        const beri = (k) => { const [x, y, p, s] = ISY[k]; arah = [x, y]; aku.kanan.ke(...p); ucapkan(s); if (k === "st") { S.pop("ストップ！"); if (datang === 1) { datang = 2; beku = false; S.gerak(1200, (t) => { orang.position.x = 2.8 + 2.4 * t; }).then(() => { orang.visible = false; }); ctx.benar(); } } };
        const tmb = Object.entries(ISY).map(([id, v]) => [id, { ki: "⬅️ 左", ka: "右 ➡️", tu: "⬇️ 下げて", st: "✋ ストップ" }[id], "", { utama: id === "st", turun: () => beri(id) }]);
        S.tombol(tmb);
        await new Promise(ok => { const h = S.tiap((dt) => {
          const p = tiang.position;
          p.x = jepit(p.x + arah[0] * 1.2 * dt, -1.6, 4); if (Math.abs(p.x - 2) > .35 && p.y + arah[1] * dt < 2) arah[1] = 0; p.y = jepit(p.y + arah[1] * .8 * dt, 1.3, 2.6); taut();
          if (!datang && p.x > 0) { datang = 1; orang.visible = true; orang.position.set(5, 0, -1.6); S.sfx("salah"); K.kata(`<b>⚠️ ${ja("人[ひと]が近[ちか]づいています！")}</b><br><small>Ada orang mendekat! Beri isyarat stop.</small>`); }
          if (datang === 1) { orang.position.x = Math.max(2.8, orang.position.x - dt); if ((arah[0] || arah[1]) && orang.position.x < 3.2 && !beku) { beku = true; ctx.keliru(); arah = [0, 0]; } }
          if (!sudah && datang !== 1 && p.y <= 1.32 && Math.abs(p.x - 2) <= .35) { sudah = true; h(); ok(); }
        }); });
        S.tombol(); K.diam(aku); tali.visible = balok.visible = false; S.sfx("benar"); S.pop("オーライ！"); await S.tunggu(600);
        await K.irama("🔨 打つ", "pancang", 4, (k) => { S.gerak(220, (t) => { tiang.position.y = 1.3 - (k - 1 + t) * .42; }); S.asap({ p: ctx.G.position.clone().add(V(2, .3, -3)), n: 6, sebar: 1, ke: .8, lama: .6 }); });
      },
      async () => { const cor = T(g, .8, .5, C.beton, 2, .05, -3); cor.scale.y = .01; await K.tahan("🧱 打設", "Tahan: cor beton", { detik: 2.2, tiap: (v) => { cor.scale.y = Math.max(.01, v); cor.position.y = v * .25; } }); },
    ], ["Tentukan titik B", "Periksa mesin", "Satu orang saja", "Isyaratkan sampai tiang tepat di atas titik, turunkan, lalu pancang", "Cor sampai penuh"]);
    await K.selesai();
  },

  /* H13 · perancah: pasang tiap bagian di tempatnya sendiri, naik, kaitkan pengait */
  "3d-perancah": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g, X = [-1.6, 1.6], Z = [-2.9, -1.7], ZM = -2.3;
    const bagian = [
      X.flatMap(x => Z.map(z => (p) => { const o = grup(p, x, 0, z); B(o, .7, .08, .7, C.kayu, 0, .04, 0); B(o, .3, .16, .3, C.abu, 0, .16, 0); return o; })),
      X.flatMap(x => Z.map(z => (p) => { const o = grup(p, x, 1.9, z); T(o, .07, 3.4, C.besi, 0, 0, 0); return o; })),
      Z.map(z => (p) => { const o = grup(p, 0, 1.4, z); T(o, .06, 3.3, C.besi, 0, 0, 0, 0, Math.PI / 2); return o; }),
      [-1, 1].map(s => (p) => { const o = grup(p, 0, .8, s < 0 ? Z[0] : Z[1]); T(o, .05, 3.4, C.kuning, 0, 0, 0, 0, s * 1.22); return o; }),
      [-.8, .8].map(x => (p) => { const o = grup(p, x, 1.48, ZM); B(o, 1.55, .1, 1.15, C.abu, 0, 0, 0); return o; }),
      Z.map(z => (p) => { const o = grup(p, 0, 2.5, z); T(o, .05, 3.3, C.kuning, 0, 0, 0, 0, Math.PI / 2); return o; }),
      Z.map(z => (p) => { const o = grup(p, 0, 1.68, z + (z > ZM ? -.06 : .06)); B(o, 3.2, .26, .05, C.biru, 0, 0, 0); return o; }),
    ];
    K.tempat(bos, -4, .2, 1.2); K.tempat(aku, 3.4, 1, -2.2); K.shot([0, 1.9, -2], 6.6, 6.2, [.35, .55, 1]);
    const tumpuk = grup(g, 3.4, 0, -.6); for (let i = 0; i < 4; i++) T(tumpuk, .07, 1.8, C.besi, 0, .1 + i * .13, i % 2 * .1, 0, Math.PI / 2);
    await K.mulai(a.jp || "足場[あしば]を組[く]み立[た]ててください。", "Pilih bagian yang tepat, lalu ketuk bayangan kuningnya untuk memasang.");
    const ghost = new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: .45, depthWrite: false });
    for (let i = 0; i < a.langkah.length && S.hidup(); i++) {
      await K.urutan(i);
      const [jp, id] = a.langkah[i], hantu = (bagian[i] || []).map(f => { const o = f(g); o.traverse(m => { if (m.isMesh) { m.userData.asli = m.material; m.material = ghost; } }); return [o, f]; });
      K.info(i + 1, a.langkah.length, jp, id, "ketuk bayangan kuning");
      const sisa = new Set(hantu.keys());
      while (sisa.size && S.hidup()) {
        const j = await K.ketuk([...sisa].map(k => [hantu[k][0], k]), [["pasang", "🔧 取り付ける", "Pasang"]]);
        const k = j === "pasang" ? [...sisa][0] : j, o = hantu[k][0]; sisa.delete(k);
        o.traverse(m => { if (m.isMesh) { m.material = m.userData.asli; m.castShadow = true; } });
        const y = o.position.y; K.ayun(); S.bunyi.ka(); await S.gerak(260, (t) => { o.position.y = y + (1 - t) * .9; }); S.bunyi.don(.3);
      }
      K.diam(aku); ctx.benar(); await S.tunggu(350);
    }
    K.kata(`<small>⬆️ usap ke atas: naik ke lantai kerja lewat tangga</small>`);
    for (let y = -1; y < 1.5; y += .25) T(g, .04, .6, C.abu, 2, Math.max(.1, y + .2), ZM, Math.PI / 2);
    await ctx.jalan(aku, 2.4, ZM, 5); await ctx.hadap(aku, -Math.PI / 2);
    for (let n = 1; n <= 3; n++) { await K.usap(["atas"]); const d = aku.grup.position.y; aku.kanan.ke(-14, 300, 50); await S.gerak(420, (t) => { aku.grup.position.y = d + t * .52; if (n === 3) aku.grup.position.x = 2.4 - t * 1.6; }); aku.kanan.ke(-14, 160, 80); S.bunyi.ka(); }
    await ctx.hadap(aku, 0); K.shot([.8, 3.6, ZM], 4.6, 4.4, [.1, .25, 1]);
    const hook = { o: grup(g, 1.9, 3.1, Z[1] + .25), tujuan: V(.2, 2.5, Z[1] + .25), jari: .5 }; donat(.2, .055, cat(C.jingga, .4), 0, 0, 0, 0); hook.o.add(donat(.2, .055, cat(C.jingga, .4), 0, 0, 0, 0)); label(hook.o, "フック", 0, .45, 0, 1);
    const sas = donat(.28, .035, cat(C.merah, .5), .2, 2.5, Z[1] + .12, 0); g.add(sas);
    ctx.ucapBos("フックを手[て]すりにかけてください。"); K.kata(`「${ja("フックを手[て]すりにかけてください。")}」<br><small>Seret pengait ke lingkaran merah di pegangan.</small>`);
    await seretBidangTegak(K, ctx, [hook], hook); S.pop("フックよし！"); ucapkan("フックよし！"); ctx.benar(); aku.kanan.ke(-14, 230, 130); await S.tunggu(900);
    await K.selesai("フックよし！");
  },

  /* H14 · tulangan dan beton: taruh, ikat dengan ハッカー, bekisting, cor, getarkan */
  "3d-cor": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g, P = [-1.2, 0, 1.2], ZC = -1.6;
    B(g, 4, .06, 3, C.tanah, 0, .03, ZC);
    K.tempat(bos, -3.9, -.4, 1.2); K.tempat(aku, 3.4, .6, -2); K.shot([0, .5, ZC], 5.6, 5.4, [0, 1.35, 1]);
    await K.mulai(a.jp || "鉄筋[てっきん]を組[く]んでください。", "Kerjakan dari lantai kerja sampai beton padat.");
    const satu = async (obj, tujuan, jari = .8) => { const b = { o: obj, tujuan, jari }; await K.seret([b], { y: tujuan.y }); };
    let adukan;
    await K.alur([
      async () => { const c = B(g, 3.6, .12, 2.6, C.beton, 0, .1, ZC); c.scale.x = .01; await K.tahan("🧱 打つ", "Tahan: tuang lantai kerja", { detik: 2, tiap: (v) => { c.scale.x = Math.max(.01, v); c.position.x = -1.8 + v * 1.8; } }); },
      async () => { let n = 0; for (const x of [-1.2, 1.2]) for (const z of [-.6, .6]) { const d = donat(.22, .04, cat(C.kuning, .5), x, .18, ZC + z); g.add(d); const o = grup(g, 2.3, .26, ZC + 1); B(o, .24, .18, .24, C.putih, 0, 0, 0); K.kata(`<small>Seret ganjal ke lingkaran (${++n}/4)</small>`); await satu(o, V(x, .26, ZC + z), .55); d.visible = false; } },
      async () => { for (let i = 0; i < 3; i++) { const z = ZC + [-.6, 0, .6][i]; const bay = B(g, 3.2, .03, .08, C.kuning, 0, .4, z); const o = grup(g, 0, .4, ZC + 2); B(o, 3.2, .08, .08, "#7a4a32", 0, 0, 0); K.kata(`<small>Seret batang ke garis kuning (${i + 1}/3), jaraknya sama</small>`); await satu(o, V(0, .4, z), .25); bay.visible = false; } },
      async () => { for (let i = 0; i < 3; i++) { const x = P[i]; const bay = B(g, .08, .03, 2, C.kuning, x, .5, ZC); const o = grup(g, 2.4, .5, ZC); B(o, .08, .08, 2, "#8a5a3c", 0, 0, 0); K.kata(`<small>Seret batang silang ke garis (${i + 1}/3)</small>`); await satu(o, V(x, .5, ZC), .35); bay.visible = false; } },
      async () => { const titik = [[-1.2, -.6], [1.2, -.6], [0, 0], [-1.2, .6], [1.2, .6]]; for (let i = 0; i < titik.length; i++) { const [x, z] = titik[i], c = donat(.22, .04, cat(C.merah, .5), x, .58, ZC + z); g.add(c); K.kata(`<b>ハッカー</b> <small>putar melingkari lingkaran merah (${i + 1}/${titik.length})</small>`); await K.putar(V(x, .6, ZC + z), 1, (v) => { c.rotation.z = -v * 6; c.scale.setScalar(1 - v * .55); }); c.material = cat(C.hitam, .5); S.bunyi.ka(); } },
      async () => { for (const [i, [x, z, w, d]] of [[0, -1.35, 4, .14], [0, 1.35, 4, .14], [-2, 0, .14, 2.8], [2, 0, .14, 2.8]].entries()) { const bay = B(g, w, .03, d, C.kuning, x, .06, ZC + z); const o = grup(g, x * 1.15, .5, ZC + z * 1.6); B(o, w, .8, d, C.kayu, 0, 0, 0); K.kata(`<small>Seret papan bekisting ke sisinya (${i + 1}/4)</small>`); await satu(o, V(x, .5, ZC + z), .6); bay.visible = false; } },
      async () => { adukan = B(g, 3.85, .6, 2.55, C.beton, 0, .36, ZC); adukan.material = cat(C.beton, .35, { transparent: true, opacity: .93 }); adukan.scale.y = .01; const sel = []; for (const x of P) for (const z of [-.6, .6]) sel.push({ x, z: ZC + z, v: 0, o: B(g, 1.15, .04, 1.15, "#8d9298", x, .14, ZC + z) }); sel.forEach(s => { s.o.visible = false; });
        const selang = grup(g, 0, 1.4, ZC); T(selang, .18, 1.2, C.hitam, 0, .4, 0); K.kata(`<small>Gerakkan selang ke seluruh cetakan sampai rata</small>`);
        await new Promise(ok => { let tk = false, l; const l2 = K.sentuh({ turun: () => { tk = true; }, geser: (e) => { const q = K.diBidang(e, .7); if (q) selang.position.set(jepit(q.x, -1.8, 1.8), 1.4, jepit(q.z, ZC - 1.1, ZC + 1.1)); }, naik: () => { tk = false; } }); l = l2; S.tombol([["rata", "🧱 打設", "Tahan: tuang di posisi berikutnya", { turun: () => { const s = sel.reduce((m, s) => s.v < m.v ? s : m); selang.position.set(s.x, 1.4, s.z); tk = true; }, naik: () => { tk = false; } }]]); const h = S.tiap((dt) => { if (tk) { for (const s of sel) if (Math.hypot(selang.position.x - s.x, selang.position.z - s.z) < .8) { s.v = jepit(s.v + dt * 1.6); s.o.visible = s.v > .05; s.o.position.y = .14 + s.v * .52; } S.bunyi.desis(.05, 300, .1); } const total = sel.reduce((n, s) => n + s.v, 0) / sel.length; S.ukur(total); if (total > .98) { h(); l(); ok(); } }); });
        S.ukur(); S.tombol(); sel.forEach(s => { s.o.visible = false; }); selang.visible = false; adukan.scale.y = 1;
        const v = grup(g, 0, 1.5, ZC); T(v, .09, 1.2, C.abu, 0, 0, 0); T(v, .12, .35, C.hitam, 0, .7, 0);
        for (let i = 0; i < 4; i++) { const x = [-1.2, 1.2, 0, -.5][i], z = ZC + [-.5, .5, 0, .6][i], gel = grup(g, x, .7, z); for (const d of [-.14, .05, .18]) S2(gel, .07, C.putih, d, 0, d * .6); K.kata(`<b>バイブレータ</b> <small>ketuk gelembung udara (${i + 1}/4)</small>`); await K.ketuk([[gel, 1]]); v.position.set(x, 1.5, z); await K.tahan("📳 締固め", "Tahan: getarkan sampai gelembung hilang", { detik: 1.2, tiap: (n, dt, tk) => { v.position.y = 1.5 - n * .7; if (tk) { v.position.x = x + Math.sin(n * 90) * .04; S.bunyi.desis(.04, 140, .12); } gel.scale.setScalar(Math.max(.01, 1 - n)); } }); gel.visible = false; v.position.y = 1.5; } },
    ], ["Tuang lantai kerja", "Taruh empat ganjal", "Pasang arah pertama", "Pasang arah silang", "Ikat dengan gerakan memutar", "Pasang bekisting", "Tuang, lalu getarkan"]);
    await K.selesai();
  },

  /* H15 · rangka baja: cek tinggi, 玉掛け, dirikan tiang, kencangkan baut, las */
  "3d-baja": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g, ZC = -2.4;
    for (const x of [-1.5, 1.5]) B(g, 1.2, .5, 1.2, C.beton, x, .25, ZC);
    K.tempat(bos, -4, .4, 1.1); K.tempat(aku, 3.4, .8, -2.2); K.shot([0, 1.8, ZC + .4], 7, 6.4, [0, .5, 1]);
    await K.mulai("鉄骨[てっこつ]を建[た]てます。", "Dirikan tiang baja sampai dilas.");
    const tiang = grup(g, 0, .3, .2); B(tiang, .42, 3.2, .42, "#b0502f", 0, 0, 0); for (const y of [-1.6, 1.6]) B(tiang, .8, .12, .8, C.abu, 0, y, 0); tiang.rotation.z = Math.PI / 2;
    await K.alur([
      async () => { K.kata(`<small>Pondasi mana yang tingginya belum sama? Ketuk yang miring.</small>`); const p = [-1.5, 1.5].map((x, i) => { const o = grup(g, x, .62, ZC); B(o, 1.1, .12, 1.1, C.abu, 0, 0, 0); label(o, i ? "+15 mm" : "±0", 0, .8, 0, 1.1); return [o, i]; }); for (;;) { if (await K.ketuk(p) === 1) break; ctx.keliru(); } K.kata(`<small>Tahan: atur sampai ±0</small>`); await K.tahan("🔧 調整", "lepas di zona hijau", { zona: [.62, .78], detik: 2.2, tiap: (v) => { p[1][0].position.y = .62 - v * .06; } }); p.forEach(([o]) => { o.children.filter(c => c.isSprite).forEach(c => { c.visible = false; }); }); },
      async () => {
        const kait = grup(g, 0, 2.3, .2); donat(.15, .05, cat(C.kuning, .4), 0, 0, 0, 0); kait.add(donat(.2, .06, cat(C.kuning, .4), 0, 0, 0, 0)); T(kait, .03, 3, C.hitam, 0, 1.6, 0);
        const tali = [-1, 1].map(s => { const o = grup(g, s * 2.4, .6, 1.2); o.add(donat(.22, .055, cat(C.besi, .4), 0, 0, 0, 0)); label(o, "ワイヤー", 0, .4, 0, 1.1); return { o, tujuan: V(s * 1, .6, .2), jari: .7 }; });
        for (let i = 0; i < 2; i++) { K.kata(`<b>${ja("玉掛[たまか]け")}</b> <small>seret kait sling ke ujung tiang (${i + 1}/2)</small>`); await K.seret(tali, { y: .6 }); S.bunyi.ka(); }
        const garis = [-1, 1].map(s => { const m = B(g, .05, 2, .05, C.hitam, s * .5, 1.45, .2); m.rotation.z = s * .55; return m; });
        tali.forEach(t => { t.o.visible = false; }); K.kata(`「${ja("ゆっくり上[あ]げて！")}」<small> ketuk pelan, seirama</small>`); ucapkan("ゆっくり上[あ]げて！");
        await K.irama("⬆️ 上げて", "angkat sedikit", 4, (k) => { S.gerak(400, (t) => { const y = .3 + (k - 1 + t) * .45; tiang.position.y = y; kait.position.y = 2.3 + y - .3; garis.forEach(m => { m.position.y = 1.15 + y; }); }); }, { zona: [.4, .62], laju: .55 });
        await S.tunggu(300); garis.forEach(m => { m.visible = false; });
        await S.gerak(1600, (t) => { tiang.position.set(-1.5 * t, campur(2.1, 2.3, t), campur(.2, ZC, t)); tiang.rotation.z = Math.PI / 2 * (1 - t); kait.position.set(-1.5 * t, campur(4.1, 4.3, t), campur(.2, ZC, t)); }); kait.visible = false; S.bunyi.don(.6); },
      async () => { K.shot([-1.5, .9, ZC], 3, 2.8, [0, .8, 1]); const baut = [[-.28, .28], [.28, .28], [-.28, -.2], [.28, -.2]].map(([x, z]) => T(g, .11, .18, C.hitam, -1.5 + x, .84, ZC + z)); for (let i = 0; i < 4; i++) { baut[i].material = cat(C.merah, .5); K.kata(`<b>ボルト</b> ${i + 1}/4 <small>tahan, lepas di hijau</small>`); await K.tahan("🔩 締める", "kencangkan", { zona: [.68, .86], detik: 1.8, tiap: (v) => { baut[i].rotation.y = v * 14; baut[i].position.y = .9 - v * .08; } }); baut[i].material = cat(C.hijau, .5); S.bunyi.ka(); } },
      async () => { K.shot([-1.5, 1, ZC], 3, 2.8, [0, .35, 1]); const N = 12, ruas = Array.from({ length: N }, (_, i) => { const o = B(g, .06, .07, .06, C.kuning, -1.5 - .24 + i * .044, .79, ZC + .43); return o; }); let n = 0; const api = S2(g, .09, "#bff4ff", -1.74, .82, ZC + .47); api.visible = false;
        K.kata(`<b>${ja("溶接[ようせつ]")}</b> <small>seret pelan dari kiri ke kanan mengikuti garis</small>`);
        await new Promise(ok => { let l; const maju = () => { const r = ruas[n]; r.material = cat("#6b4a3a", .5); api.position.x = r.position.x; api.visible = true; S.asap({ p: r.getWorldPosition(new THREE.Vector3()), n: 2, sebar: .2, ke: .4, lama: .3, warna: "#fff2a8" }); S.bunyi.desis(.06, 3000, .15); n++; S.ukur(n / N); if (n >= N) { l(); ok(); } }; let x0 = 0, akhir = 0; l = K.sentuh({ turun: (e) => { x0 = e.clientX; }, geser: (e) => { if (e.clientX - x0 > 16 && performance.now() - akhir > 110 && n < N) { x0 = e.clientX; akhir = performance.now(); maju(); } }, naik: () => { api.visible = false; } }); S.tombol([["las", "✨ 溶接", "ketuk: satu titik las", { turun: () => { if (n < N) maju(); } }]]); });
        S.tombol(); S.ukur(); api.visible = false; },
    ], ["Samakan tinggi pondasi", "Pasang sling, angkat pelan", "Kencangkan empat baut", "Las sambungannya"]);
    await K.selesai();
  },

  /* H16 · finishing: ventilasi, matikan listrik, cat dinding dengan rol */
  "3d-cat": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const N = 8, M = 6, k = kanvas(512, 384, (x) => { x.fillStyle = "#cfc9bc"; x.fillRect(0, 0, 512, 384); });
    const dinding = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.3), new THREE.MeshLambertMaterial({ map: k.tex })); dinding.position.set(-.6, 2, -2.6); g.add(dinding); B(g, 4.6, .4, .3, C.beton, -.6, .2, -2.7);
    const jendela = grup(g, 2.8, 2.2, -2.6); B(jendela, 1.5, 1.7, .1, C.hitam, 0, 0, 0); B(jendela, 1.3, 1.5, .08, "#9fd0e8", 0, 0, .05); const daun = grup(jendela, -.33, 0, .14); B(daun, .68, 1.52, .06, C.besi, 0, 0, 0); const daun2 = grup(jendela, .33, 0, .1); B(daun2, .68, 1.52, .06, C.besi, 0, 0, 0);
    const panel = grup(g, -3.7, 1.9, -2.4); B(panel, .9, 1.2, .25, C.abu, 0, 0, 0); const tuas = B(panel, .18, .5, .2, C.merah, 0, .2, .18); const lampu = S2(panel, .12, "#ff3b30", .25, -.35, .16); label(panel, "電気", 0, .95, 0, 1); T(g, .1, 1.4, C.hitam, -3.7, .7, -2.45);
    K.tempat(bos, 4.2, .8, -.9); K.tempat(aku, -1.8, .6, Math.PI); K.shot([-.3, 1.8, -2], 8, 5.8, [0, .25, 1]);
    await K.mulai("塗装[とそう]を始[はじ]めます。", "Sebelum mengecat: ventilasi dan pastikan listrik padam.");
    await K.alur([
      async () => { K.kata(`<small>Usap ke kanan: buka jendela</small>`); await ctx.jalan(aku, 1.5, -1.5, 5); await ctx.hadap(aku, 2.4); aku.kanan.ke(-14, 240, 90); await K.usap(["kanan"]); await S.gerak(800, (t) => { daun.position.x = -.33 + .62 * t; }); S.asap({ p: ctx.G.position.clone().add(V(2.4, 2.2, -2.2)), n: 8, sebar: 1.2, ke: 1.5, lama: 1, warna: "#cfefff" }); K.diam(aku); },
      async () => { await ctx.jalan(aku, -3.3, -1.2, 5); await ctx.hadap(aku, -2.9); aku.kanan.ke(-14, 240, 90); K.kata(`<small>Usap ke bawah: turunkan tuas</small>`); await K.usap(["bawah"]); tuas.position.y = -.2; lampu.material = cat("#556", .6); S.bunyi.ka(); await S.tunggu(300); K.kata(`<small>Pastikan padam: ketuk lampu indikator</small>`); await K.ketuk([[panel, 1]]); S.pop("電気OFF、よし！"); ucapkan("電気[でんき]、よし！"); K.diam(aku); },
      async () => { await ctx.jalan(aku, -3.5, -.8, 5); await ctx.hadap(aku, 2.2); K.shot([-.6, 2, -2.6], 5.4, 4.4, [0, .05, 1]);
        const rol = grup(g, -.6, 1, -2.35); T(rol, .16, .8, C.biru, 0, 0, 0, 0, Math.PI / 2); B(rol, .06, .6, .06, C.hitam, .35, -.35, .12); const sel = new Set(); let lalu = null;
        const cat1 = (u, v) => { const x = k.x; x.fillStyle = "#6fa8dc"; x.beginPath(); x.roundRect(u * 512 - 44, v * 384 - 40, 88, 80, 20); x.fill(); k.tex.needsUpdate = true; for (let du = -.07; du <= .07; du += .035) for (let dv = -.08; dv <= .08; dv += .04) { const i = Math.floor((u + du) * N), j = Math.floor((v + dv) * M); if (i >= 0 && i < N && j >= 0 && j < M) sel.add(i + j * N); } };
        K.kata(`<b>ローラー</b> <small>seret di dinding sampai catnya rata (88%)</small>`);
        await new Promise(ok => { let l; let beres = false; const cek = () => { const v = sel.size / (N * M); S.ukur(v / .88); if (v >= .88 && !beres) { beres = true; l(); ok(); } }; const kena = (e) => { const h = K.ray(e).intersectObject(dinding)[0]; if (!h) { lalu = null; return; } const u = h.uv.x, v = 1 - h.uv.y; if (lalu) { const n = Math.ceil(Math.hypot(u - lalu[0], v - lalu[1]) / .05) || 1; for (let s = 1; s <= n; s++) cat1(campur(lalu[0], u, s / n), campur(lalu[1], v, s / n)); } else cat1(u, v); lalu = [u, v]; rol.position.set(-.6 + (u - .5) * 4.4, 2 + (.5 - v) * 3.3, -2.35); S.bunyi.desis(.03, 900, .05); cek(); };
          l = K.sentuh({ turun: (e) => { lalu = null; kena(e); }, geser: kena, naik: () => { lalu = null; } });
          let baris = 0; S.tombol([["rol", "🖌️ 塗る", "ketuk: satu lajur", { turun: () => { for (let s = 0; s <= 20; s++) cat1(s / 20, (baris % 5) / 5 + .1); rol.position.set(-.6, 2 + (.4 - (baris % 5) / 5) * 3.3, -2.35); baris++; cek(); } }]]); });
        S.ukur(); S.tombol(); k.x.fillStyle = "#6fa8dc"; k.x.fillRect(0, 0, 512, 384); k.tex.needsUpdate = true; },
    ], ["Buka jendela", "Matikan dan pastikan", "Gulirkan rol ke seluruh dinding"]);
    await K.selesai();
  },

  /* H17 · bau gas: padamkan api, peringatkan, menjauh, lapor */
  "3d-gas": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    const pipa = grup(g, -2.6, 0, -3); T(pipa, .18, 2.6, C.kuning, 0, .4, 0, 0, Math.PI / 2); B(pipa, .4, .4, .4, C.abu, .4, .4, 0);
    const kompor = grup(g, -.2, 0, -2.2); B(kompor, .8, .5, .8, C.hitam, 0, .25, 0); const api = grup(kompor, 0, .75, 0); T(api, .2, .5, C.jingga, 0, 0, 0, 0, 0, .02); T(api, .1, .3, C.kuning, 0, -.08, .1, 0, 0, .01);
    const rekan = [pekerja(g, 2, -2.8), pekerja(g, 3.6, -1, C.biru)];
    const kumpulT = grup(g, 3.8, 0, 2.2); kumpulT.add(donat(1, .1, cat(C.hijau, .5), 0, .08, 0)); label(kumpulT, "避難場所", 0, 2.2, -.4, 1.8);
    K.tempat(bos, -4.2, 1.8, 1.4); K.tempat(aku, -1, .2, Math.PI); K.shot([0, .8, -.6], 9.4, 8, [0, 1.15, 1]);
    let bau = true, t = 0; const h = S.tiap((dt) => { t += dt; api.scale.y = 1 + Math.sin(t * 17) * .2; if (bau && (t % .35) < dt) S.asap({ p: ctx.G.position.clone().add(V(-2.2, .7, -3)), n: 3, sebar: .8, ke: 1.2, lama: 1.2, warna: "#c8e063" }); });
    await K.mulai("ガスの臭[にお]いがします！", "Tercium bau gas! Lakukan dengan urutan yang benar.");
    await K.alur([
      async () => { K.kata(`<small>Ketuk sumber apinya, lalu matikan</small>`); await K.ketuk([[kompor, 1]]); await ctx.jalan(aku, -.2, -1, 6); await ctx.hadap(aku, Math.PI); K.kata(`<small>Putar kenop sampai api mati</small>`); await K.putar(V(-.2, .5, -1.8), .75, (v) => { api.scale.setScalar(Math.max(.01, 1 - v)); }); api.visible = false; },
      async () => { const sisa = new Set([0, 1]); while (sisa.size) { K.kata(`<small>Beri tahu orang sekitar: ketuk pekerja (${2 - sisa.size}/2)</small>`); const i = await K.ketuk([...sisa].map(n => [rekan[n], n])); const p = rekan[i]; await ctx.jalan(aku, p.position.x - .9, p.position.z + .7, 6.5); await ctx.hadap(aku, 2.2); aku.kanan.ke(-34, 325, 30); ucapkan("ガス漏[も]れです！離[はな]れてください！"); S.pop("ガス漏れです！"); await S.tunggu(900); K.diam(aku); const x = p.position.x, z = p.position.z; S.gerak(1600, (v) => { p.position.set(campur(x, 3.6 + i * .6, v), Math.abs(Math.sin(v * 12)) * .15, campur(z, 2.2, v)); }); sisa.delete(i); } },
      async () => { K.kata(`<small>Sekarang menjauh ke tempat evakuasi</small>`); await ctx.pergi(3, 2.4, "避難場所[ひなんばしょ]"); await ctx.hadap(aku, -2.2); },
      async () => { K.shot([1.4, 1.6, 1.6], 6, 5, [0, .35, 1]); K.tempat(bos, .4, 2, 1.4); aku.grup.rotation.y = -1.6; K.kata(`<b>${ja("職長[しょくちょう]に何[なん]と言[い]いますか。")}</b><br><small>Laporkan ke mandor.</small>`);
        for (;;) { const j = await ctx.tekan(acak([["b", "ガスの臭[にお]いがします。", "Tercium bau gas."], ["s", "お先[さき]に失礼[しつれい]します。", "Saya pulang duluan."], ["s2", "大丈夫[だいじょうぶ]です。", "Tidak apa-apa."]]).map(([id, jp, arti]) => [id, ja(jp), arti])); if (j === "b") break; ctx.keliru(); }
        S.tombol(); ucapkan("ガスの臭[にお]いがします。"); await ctx.bungkuk(aku, .25, 700); bos.kanan.ke(-22, 240, 62); ucapkan("分[わ]かりました。よく報告[ほうこく]しました。"); await S.tunggu(1200); K.diam(bos); },
    ], ["Matikan sumber api", "Peringatkan dua pekerja", "Berjalan ke tempat evakuasi", "Pilih laporan yang tepat"]);
    bau = false; h(); await K.selesai();
  },

  /* H18 · pembongkaran: putus utilitas, pasang pelindung, lepas interior, bongkar, angkut */
  "3d-bongkar": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g, ZC = -2.8;
    const rumah = grup(g, 0, 0, ZC); B(rumah, 3.6, .1, 1.6, C.beton, 0, .05, 0);
    const blok = []; for (let y = 0; y < 3; y++) for (let x = -1; x <= 1; x++) { const o = grup(rumah, x * 1.18, .45 + y * .75, 0); B(o, 1.16, .73, .3, "#d9c9a0", 0, 0, 0); blok.push(o); }
    const atap = grup(rumah, 0, 2.75, 0); for (const s of [-1, 1]) B(atap, 2.2, .18, 1.7, "#8a4a3a", s * .95, 0, 0).rotation.z = -s * .4;
    const dalam = [-1, 1].map(s => { const o = grup(g, s * .8, .8, ZC + .35); B(o, .8, 1.4, .1, C.kayu, 0, 0, 0); S2(o, .07, C.kuning, .25, 0, .1); return o; });
    const keran = [["ガス", C.kuning, -3.6], ["水道[すいどう]", C.biru, -2.5]].map(([jp, w, x]) => { const o = grup(g, x, .7, -1.2); o.add(donat(.35, .08, cat(w, .4), 0, 0, 0, 0)); T(g, .08, .7, C.abu, x, .35, -1.2); label(o, jp, 0, .65, 0, 1); return o; });
    const saklar = grup(g, 3, 1.1, -1.4); B(saklar, .7, .9, .2, C.abu, 0, 0, 0); const tuas = B(saklar, .15, .35, .18, C.merah, 0, .15, .14); label(saklar, "電気[でんき]", 0, .75, 0, 1);
    K.tempat(bos, -4, 1.6, 1.3); K.tempat(aku, 2.4, 1.2, -2.6); K.shot([0, 1.4, -1.8], 9, 7.2, [0, .6, 1]);
    await K.mulai("解体工事[かいたいこうじ]を始[はじ]めます。", "Jangan mulai membongkar sebelum listrik, gas, dan air dipastikan mati.");
    await K.alur([
      async () => { for (const [i, k] of keran.entries()) { K.kata(`<small>Putar keran ${i ? "air" : "gas"} sampai tertutup</small>`); await ctx.jalan(aku, k.position.x + .1, -.3, 6); await ctx.hadap(aku, Math.PI); await K.putar(k.position, 1, (v) => { k.rotation.z = -v * 6; }); S.sfx("pilih"); } await ctx.jalan(aku, 3, -.5, 7); await ctx.hadap(aku, Math.PI); K.kata(`<small>⬇️ turunkan saklar listrik</small>`); await K.usap(["bawah"]); tuas.position.y = -.15; S.bunyi.ka(); ucapkan("ライフライン、停止[ていし]よし！"); },
      async () => { for (const s of [-1, 1]) T(g, .06, 3.6, C.besi, s * 2.15, 1.8, ZC + .9); T(g, .06, 4.3, C.besi, 0, 3.5, ZC + .9, 0, Math.PI / 2); for (const [i, x] of [-1.43, 0, 1.43].entries()) { const s = B(g, 1.4, 3.3, .03, C.hijau, x, 3.4, ZC + .9); s.material = cat(C.hijau, .8, { transparent: true, opacity: .45 }); s.scale.y = .02; K.kata(`<b>${ja("養生[ようじょう]シート")}</b> <small>⬇️ bentangkan (${i + 1}/3)</small>`); await K.usap(["bawah"]); S.bunyi.desis(.4, 1200, .2); await S.gerak(450, (t) => { s.scale.y = Math.max(.02, t); s.position.y = 3.45 - t * 1.65; }); } await S.tunggu(500); g.children.filter(m => m.isMesh && m.material.opacity === .45).forEach(m => { m.position.y = 3.1; m.scale.y = .2; }); },
      async () => { for (let i = 0; i < 2; i++) { K.kata(`<small>Seret pintu/interior keluar dari bangunan (${i + 1}/2)</small>`); await K.seret(dalam.map((o, n) => ({ o, tujuan: V((n ? 1 : -1) * 2.4, .8, -.4), jari: 1.4, jadi: o.userData.keluar })), { y: .8 }).then(x => { x.o.userData.keluar = true; x.o.rotation.x = -1.4; x.o.position.y = .15; }); } },
      async () => { await ctx.jalan(aku, 0, -1, 6); await ctx.hadap(aku, Math.PI); atap.visible = true; const sisa = [6, 7, 8, 3, 4, 5, 0, 1, 2]; S.gerak(600, (t) => { atap.position.set(t * 3.6, 2.75 - t * 2.4, 0); atap.rotation.z = -t * .5; }).then(() => { atap.visible = false; });
        for (let baris = 0; baris < 3; baris++) { K.kata(`<small>Bongkar dari atas: lapis ${3 - baris}/3. Tahan, lepas di hijau.</small>`); await K.tahan("🔨 壊す", "ayun palu besar", { zona: [.6, .85], detik: 1.2, tiap: (v) => { aku.bungkuk(-v * .25); aku.kanan.ke(-14, 170 + v * 160, 60); } }); aku.bungkuk(.4); aku.kanan.ke(-14, 150, 95); S.bunyi.don(.8); for (const i of sisa.splice(0, 3)) { const o = blok[i], x = o.position.x; S.gerak(650, (t) => { o.position.set(x * (1 + t), campur(o.position.y, .2, t), t * (1 + Math.abs(x) * .3)); o.rotation.set(t * 1.4, t * x, 0); }); } S.asap({ p: ctx.G.position.clone().add(V(0, 1.4, ZC)), n: 14, sebar: 2.4, ke: 1.6, lama: 1.1 }); await S.tunggu(750); aku.bungkuk(0); K.diam(aku); } },
      async () => { const truk = grup(g, 3.2, 0, .6); B(truk, 2, .25, 1.3, C.biru, 0, .5, 0); for (const s of [-1, 1]) B(truk, 2, .5, .1, C.biru, 0, .85, s * .65); B(truk, .8, 1.1, 1.2, C.putih, 1.4, .9, 0); for (const x of [-.7, 1.4]) for (const z of [-.65, .65]) T(truk, .3, .2, C.hitam, x, .3, z, Math.PI / 2);
        const sisa = new Set(blok.keys()); while (sisa.size > 3) { K.kata(`<small>Ketuk puing untuk dimuat ke truk (${9 - sisa.size}/6)</small>`); const i = await K.ketuk([...sisa].map(n => { const o = blok[n]; if (o.parent !== g) { o.position.add(rumah.position); g.add(o); } return [o, n]; })); const o = blok[i], d = o.position.clone(); sisa.delete(i); await S.gerak(420, (t) => { o.position.set(campur(d.x, 3.2 + (i % 3 - 1) * .4, t), campur(d.y, 1 + (9 - sisa.size) * .08, t) + Math.sin(t * Math.PI) * 1.4, campur(d.z, .6, t)); o.scale.setScalar(1 - t * .5); }); S.bunyi.don(.3); } },
    ], ["Matikan gas, air, listrik", "Bentangkan pelindung", "Keluarkan isinya dulu", "Bongkar", "Muat puing ke truk"]);
    await K.selesai();
  },

  /* H19 · ujian: satu hari kerja penuh, termasuk mengantar semen dengan gerobak melewati kerucut */
  "3d-sehari": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g;
    K.tempat(bos, -3.4, -2, .7); K.tempat(aku, 0, 2, Math.PI); K.shot([0, 1, -.5], 9.4, 8, [0, 1.15, 1]);
    await K.mulai("今日[きょう]は一人[ひとり]で一日[いちにち]の仕事[しごと]をしてください。", "Ulangan: jalani satu hari penuh sendiri.");
    const lubang = T(g, .7, .05, "#14100c", 2.6, .04, -2.2), alatku = ["palu", "kunci", "sekop"].map((j, i) => { const o = grup(g, -1.6 + i * 1.6, 0, -3.4); B(o, .9, .5, .6, C.biru, 0, .25, 0); const t = peralatan(o, j); t.position.y = .5; return o; });
    await K.alur([
      async () => { await ctx.pergi(-2, -.8, "朝礼[ちょうれい]"); await ctx.hadap(aku, -2.2); await ctx.bungkuk(aku, .55, 800); ucapkan("おはようございます。"); S.pop("おはようございます！"); },
      async () => { K.kata(`<small>Ketuk bahaya di lokasi hari ini</small>`); await K.ketuk([[lubang, 1]]); aku.grup.rotation.y = Math.atan2(2.6 - aku.grup.position.x, -2.2 - aku.grup.position.z); await K.usap(["atas"]); aku.kanan.ke(-14, 230, 130); await K.tahan("👉 足元よし！", "lepas di hijau", { zona: [.55, .85] }); ucapkan("足元[あしもと]よし！"); B(g, 1.6, .14, 1.6, C.kayu, 2.6, .12, -2.2); K.diam(aku); },
      async () => { const t = Math.random() * 3 | 0, nama = ["金[かな]づち", "スパナ", "剣[けん]スコップ"][t]; ctx.ucapBos(`${nama}を点検[てんけん]してください。`); ctx.dialog(`${nama}を点検[てんけん]してください。`, "Ambil alat yang disebut lalu periksa."); for (;;) { if (await K.ketuk(alatku.map((o, i) => [o, i])) === t) break; ctx.keliru(); } const o = alatku[t]; await ctx.jalan(aku, o.position.x, -2.4, 6); await ctx.hadap(aku, Math.PI); K.shot([o.position.x, 1.2, -3], 3, 3, [0, .5, 1]); const alatnya = o.children.at(-1); K.kata(`<small>Putar untuk memeriksa semua sisi</small>`); await K.putar(V(o.position.x, 1.2, -3.4), 1, (v) => { alatnya.rotation.y = v * 6.3; }); S.pop("点検よし！"); K.shot([0, 1, -.5], 9.4, 8, [0, 1.15, 1]); },
      async () => {
        const gerobak = grup(g, -3.6, 0, 1.4); B(gerobak, .9, .4, 1.1, C.hijau, 0, .6, 0); B(gerobak, .7, .35, .8, "#d9c9a0", 0, .95, 0); T(gerobak, .28, .16, C.hitam, 0, .28, .55, 0, Math.PI / 2); for (const s of [-.35, .35]) B(gerobak, .06, .06, 1, C.hitam, s, .7, -.9);
        const kr = [[-1.6, .4], [.4, 2], [1.6, -.2]].map(([x, z]) => kerucut(g, x, z)); const tuj = grup(g, 4, .08, -.6); tuj.add(donat(.9, .1, cat(C.hijau, .5), 0, 0, 0)); label(tuj, "作業場所[さぎょうばしょ]", 0, 1.8, 0, 2);
        K.kata(`<b>${ja("セメントを運[はこ]んでください。")}</b><br><small>Dorong gerobak ke lingkaran hijau, jangan tabrak kerucut</small>`); ucapkan("セメントを運[はこ]んでください。");
        await ctx.jalan(aku, -3.6, .2, 6); aku.grup.rotation.y = 0; const st = K.stik(); aku.kanan.ke(-26, 150, 80); aku.kiri.ke(26, 150, 80);
        await new Promise(ok => { let f = 0, kena = 0, ry = 0; const h = S.tiap((dt) => {
          const vx = jepit(st.x, -1, 1), vz = -jepit(st.y, -1, 1), p = gerobak.position; kena -= dt;
          if (Math.hypot(vx, vz) > .15) { const e = Math.atan2(vx, vz) - ry; ry += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 6); const lx = p.x, lz = p.z; p.x = jepit(p.x + vx * 3 * dt, -4.8, 4.8); p.z = jepit(p.z + vz * 3 * dt, -1.6, 2.8); if (kr.some(k => Math.hypot(k.position.x - p.x, k.position.z - p.z) < .75)) { p.x = lx; p.z = lz; if (kena < 0) { ctx.keliru(); kena = 1.5; } } f += dt * 11; aku.R.langkah(Math.sin(f) * .6); } else aku.R.langkah(0);
          gerobak.rotation.y = ry; aku.grup.rotation.y = ry; aku.grup.position.set(p.x - Math.sin(ry) * 1.4, 0, p.z - Math.cos(ry) * 1.4);
          if (Math.hypot(p.x - 4, p.z + .6) < .9) { h(); ok(); }
        }); });
        K.lepasStik(); aku.R.langkah(0); K.diam(aku); kr.forEach(k => { k.visible = false; }); },
      async () => { const debu = [[-1, .6], [.8, 1.4], [1.6, .2], [-.2, -.6]].map(([x, z]) => { const o = grup(g, x, 0, z); for (let i = 0; i < 4; i++) B(o, .18, .1, .15, C.tanah, Math.cos(i * 2) * .25, .06, Math.sin(i * 2) * .25); return o; }); await ctx.jalan(aku, 0, 2.2, 6); const sapu = grup(g, 0, 0, 1.2); B(sapu, .07, 1.4, .07, C.kayu, 0, .9, 0); B(sapu, .8, .2, .2, C.kuning, 0, .15, 0); K.kata(`<small>Gosok tiap tumpukan kotoran sampai bersih</small>`);
        await new Promise(ok => { let l, tk = false; const sapukan = (x, z) => { sapu.position.set(x, 0, z); for (const d of debu) if (d.visible && Math.hypot(d.position.x - x, d.position.z - z) < .7) { d.scale.multiplyScalar(.9); S.bunyi.desis(.04, 1400, .08); if (d.scale.x < .3) { d.visible = false; S.sfx("pilih"); } } if (debu.every(d => !d.visible)) { l(); ok(); } }; const kena = (e) => { const q = K.diBidang(e); if (q && tk) sapukan(q.x, q.z); }; l = K.sentuh({ turun: (e) => { tk = true; kena(e); }, geser: kena, naik: () => { tk = false; } }); S.tombol([["sapu", "🧹 清掃", "sapu", { turun: () => { const d = debu.find(d => d.visible); if (d) for (let i = 0; i < 4 && d.visible; i++) sapukan(d.position.x, d.position.z); } }]]); });
        S.tombol(); sapu.visible = false; },
      async () => { await ctx.pergi(-2, -.8, "報告[ほうこく]"); await ctx.hadap(aku, -2.2); K.kata(`<b>${ja("職長[しょくちょう]に何[なん]と言[い]いますか。")}</b>`); for (;;) { const j = await ctx.tekan(acak([["b", "作業[さぎょう]が終[お]わりました。", "Pekerjaan sudah selesai."], ["s", "作業[さぎょう]を始[はじ]めます。", "Saya mulai bekerja."], ["s2", "行[い]ってきます。", "Saya berangkat."]]).map(([id, jp, arti]) => [id, ja(jp), arti])); if (j === "b") break; ctx.keliru(); } S.tombol(); ucapkan("作業[さぎょう]が終[お]わりました。"); await ctx.bungkuk(aku, .5, 800); },
    ], ["Berjalan ke mandor dan beri salam", "Temukan bahaya, tunjuk-sebut", "Ambil alat dan periksa", "Antar semen dengan gerobak", "Sapu sampai bersih", "Lapor ke mandor"]);
    await K.selesai();
  },

  /* H20 · ekskavator: periksa keliling, lalu kendalikan putar, lengan, dan bucket sendiri */
  "3d-ekskavator": async (ctx, a) => {
    const K = alat(ctx, a), { S, aku, bos } = ctx, g = K.g, ZC = -1.4;
    const eks = grup(g, 0, 0, ZC); for (const s of [-.75, .75]) B(eks, .45, .45, 2.4, C.hitam, s, .25, 0);
    const atas = grup(eks, 0, .5, 0); B(atas, 1.7, .55, 1.6, C.kuning, 0, .3, -.15); B(atas, .7, .9, .8, C.kuning, -.45, 1, .1); B(atas, .6, .6, .05, "#9fd0e8", -.45, 1.08, .52); B(atas, 1.6, .5, .5, C.hitam, 0, .35, -1.05);
    const boom = grup(atas, .45, .65, .5); B(boom, .24, .24, 2.1, C.kuning, 0, 0, 1.05); const stik = grup(boom, 0, 0, 2.1); B(stik, .18, 1.2, .18, C.kuning, 0, -.6, 0); const ember = grup(stik, 0, -1.2, 0); B(ember, .8, .1, .6, C.abu, 0, -.2, .1); B(ember, .8, .45, .1, C.abu, 0, 0, -.2); for (const s of [-.4, .4]) B(ember, .08, .4, .55, C.abu, s, -.02, .1);
    const muat = T(ember, .34, .3, C.tanah, 0, -.02, .08, 0, 0, .06); muat.visible = false;
    const R = 2.9, tumpuk = grup(g, -R, 0, ZC + .5); T(tumpuk, 1, .8, C.tanah, 0, .4, 0, 0, 0, .15);
    const truk = grup(g, R, 0, ZC + .5); B(truk, 1.5, .25, 2, C.biru, 0, .55, 0); for (const s of [-1, 1]) B(truk, .1, .5, 2, C.biru, s * .75, .9, 0); B(truk, 1.4, 1, .8, C.putih, 0, 1, -1.5); for (const x of [-.7, .7]) for (const z of [-1.5, .6]) T(truk, .3, .22, C.hitam, x, .3, z, 0, Math.PI / 2);
    const isiTruk = T(truk, .6, .5, C.tanah, 0, .9, .1, 0, 0, .1); isiTruk.scale.setScalar(.01);
    const periksa = [[1.5, .6], [.9, ZC + .6], [-.9, ZC - .3], [-3.4, 1.4]];
    K.tempat(bos, -3.8, 1.6, 2.4); K.tempat(aku, 2.6, 2, -2.6); K.shot([0, 1.2, -.4], 8.6, 7.4, [0, .9, 1]);
    await K.mulai(a.jp, "Periksa dulu, baru operasikan.");
    if (a.catatan) { ctx.dialog("資格[しかく]が必要[ひつよう]です。", a.catatan.replace(/\[[^\]]*\]/g, "")); await ctx.lanjut("資格[しかく]が必要[ひつよう]です。"); S.tombol(); }
    for (let i = 0; i < a.langkah.length && S.hidup(); i++) {
      const [jp, id] = a.langkah[i], [x, z] = periksa[i % periksa.length];
      K.kata(`${i + 1}/${a.langkah.length} <b>${ja(jp)}</b><br><small>${esc(id)} · ketuk lingkaran merah</small>`); ucapkan(jp);
      const d = grup(g, x, .1, z); d.add(donat(.5, .09, cat(C.merah, .5), 0, 0, 0)); await K.ketuk([[d, 1]]); d.removeFromParent();
      await ctx.jalan(aku, x, z + 1, 6); await ctx.hadap(aku, Math.atan2(0 - x, ZC - z - 1)); aku.kanan.ke(-14, 230, 130); await S.tunggu(350); ctx.benar("よし！"); K.diam(aku);
    }
    aku.grup.visible = false; K.shot([0, 1.4, -1], 8.8, 7.2, [0, .75, 1]);
    const orang = pekerja(g, 0, 3, C.jingga); orang.visible = false;
    let putar = 0, turun = 0, isi = false, n = 0, datang = 0, sabar = 0, awas = 0; const tk = {};
    const aba = () => { const s = isi ? 1.4 : -1.4; return datang === 1 ? ["止[と]まって！", "BERHENTI! Ada orang. Lepas semua tombol."] : Math.abs(putar - s) > .22 ? [putar < s ? "右[みぎ]へ旋回[せんかい]" : "左[ひだり]へ旋回[せんかい]", putar < s ? "putar ke kanan" : "putar ke kiri"] : turun < .85 ? ["下[さ]げて", "turunkan lengan"] : isi ? ["土[つち]を下[お]ろして", "tumpahkan tanah"] : ["掘[ほ]って", "keruk tanah"]; };
    let terakhir = ""; const beri = () => { const [jp, id] = aba(); if (jp === terakhir) return; terakhir = jp; K.kata(`👷 「${ja(jp)}」 <small>${esc(id)}</small><br><small>Muatan: ${n}/${a.kali || 3}</small>`); ucapkan(jp); };
    const tombol = (id, txt, ket) => [id, txt, ket, { turun: () => { tk[id] = true; }, naik: () => { tk[id] = false; } }];
    await new Promise(ok => {
      let h;
      S.tombol([tombol("ki", "↺ 左", "putar"), tombol("na", "⤒ 上げ", "lengan"), tombol("tu", "⤓ 下げ", "lengan"), tombol("ka", "右 ↻", "putar"), ["em", "🪣 バケット", "keruk / tumpah", { utama: true, turun: () => {
        const s = isi ? 1.4 : -1.4; if (datang === 1 || Math.abs(putar - s) > .22 || turun < .85) { ctx.keliru(); return; }
        if (!isi) { isi = true; muat.visible = true; S.bunyi.desis(.4, 500, .3); S.gerak(400, (t) => { ember.rotation.x = -t * .7; }); S.sfx("benar"); }
        else { isi = false; muat.visible = false; n++; S.gerak(400, (t) => { ember.rotation.x = -.7 + Math.sin(t * Math.PI) * 1.6 + t * .7; }); S.asap({ p: ctx.G.position.clone().add(V(R, 1.4, ZC + .5)), n: 10, sebar: 1.2, ke: .8, lama: .8, warna: "#a8814f" }); isiTruk.scale.setScalar(n / (a.kali || 3)); S.bunyi.don(.6); S.sfx("benar"); S.pop("オーライ！"); }
        terakhir = ""; if (n >= (a.kali || 3)) { h(); ok(); }
      } }]]);
      h = S.tiap((dt) => {
        const vp = (tk.ka ? 1 : 0) - (tk.ki ? 1 : 0), vt = (tk.tu ? 1 : 0) - (tk.na ? 1 : 0); awas -= dt;
        if (datang === 1) {
          orang.position.z = Math.max(1.2, orang.position.z - dt * .8); if (vp || vt) { if (awas < 0) { ctx.keliru(); awas = 1.2; } } else sabar += dt;
          if (sabar > 1.8) { datang = 2; S.gerak(1100, (t) => { orang.position.z = 1.2 + t * 3; }).then(() => { orang.visible = false; }); ctx.benar(); terakhir = ""; }
        } else { putar = jepit(putar + vp * .9 * dt, -1.6, 1.6); turun = jepit(turun + vt * .9 * dt); if (vp || vt) S.bunyi.desis(.03, 160, .05); }
        if (!datang && n === 1 && isi) { datang = 1; orang.visible = true; orang.position.set(0, 0, 3); S.sfx("salah"); terakhir = ""; for (const k in tk) tk[k] = false; }
        atas.rotation.y = putar; boom.rotation.x = -.55 + turun * .8; stik.rotation.x = .55 - turun * .8;
        beri();
      });
    });
    S.tombol(); aku.grup.visible = true; S.sfx("lulus"); await K.selesai("オーライ、終[お]わりです。");
  },
};

/* seret di bidang tegak menghadap kamera (untuk APD dan pengait); hanya `benar` yang boleh menempel */
function seretBidangTegak(K, ctx, daftar, benar) {
  const { S, G } = ctx;
  return new Promise(ok => {
    let d = null, rumah = null, lepas; const bidang = new THREE.Plane(), p = new THREE.Vector3(), geser = new THREE.Vector3();
    const titik = (e) => K.ray(e).ray.intersectPlane(bidang, p) ? p.clone().sub(G.position) : null;
    lepas = K.sentuh({
      turun: (e) => { let dk = 70; d = null; for (const x of daftar) if (!x.jadi) { const [px, py] = K.layar(x.o.position), j = Math.hypot(e.clientX - px, e.clientY - py); if (j < dk) { dk = j; d = x; } } if (!d) return; rumah = d.o.position.clone(); bidang.setFromNormalAndCoplanarPoint(S.kam.getWorldDirection(new THREE.Vector3()), d.o.getWorldPosition(new THREE.Vector3())); const q = titik(e); geser.copy(rumah).sub(q || rumah); },
      geser: (e) => { if (!d) return; const q = titik(e); if (q) d.o.position.copy(q.add(geser)); },
      naik: () => {
        if (!d) return; const x = d; d = null; const [ax, ay] = K.layar(x.o.position), [bx, by] = K.layar(x.tujuan), dekat = Math.hypot(ax - bx, ay - by) < 70;
        if (dekat && x === benar) { lepas(); x.jadi = true; x.o.position.copy(x.tujuan); S.bunyi.don(.25); ok(); return; }
        x.o.position.copy(rumah); if (dekat) ctx.keliru();
      },
    });
  });
}