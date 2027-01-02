/* KERJA · PANGGUNG 3D — kerja di ruangan Dunia yang asli (assets/dunia/3d/r-<nama>) dengan panggung main-mesin.js: karakter asli, kamera adegan, benda 3D.
 * Perintahnya sama dengan panggung2D (kerja-panggung.js), ditambah adegan: sorot(orang) untuk yang bicara, gambar(tempat, garis) saus di omurice.
 * Letak tempat di ruangan: cfg.ruang = { nama, lorong (z jalur jalan), mulai, bos, titik: { id: { at, aku, tamu, duduk, hadap } } } dalam satuan ruangan berskala .24.
 * Di luar ruangan (antar koran): cfg.ruang = { peta: "sendagi", langkah: "kerajaan", mulai, bos, titik } dengan semua letak dalam persen peta Dunia;
 * titik boleh punya kotak (nama di kotak pos), meja, atau rambu; bila cfg.kendaraan ada, jarak jauh ditempuh naik sepeda. */
import { THREE, V, acak, buka3D, cat, dariPersen, jepit, kanvas, kePersen, kotak, peta, ruang, tabung } from "./main-mesin.js?v=20270102c";
import { LANGKAH } from "./dunia-langkah.js";
import { tingkat } from "./dunia-grafik.js?v=20270112b";
import { barang } from "./kerja-barang.js?v=20270102kj";
import { DIAM } from "./kerja-panggung.js?v=20270102kj";

const SK = .72, DUDUK_Y = .23;   // tinggi karakter & naiknya badan di kursi, sama dengan Mode 3D Dunia
const SIKAP = {   // [tangan kanan, tangan kiri, bungkuk]
  biasa: [[-52, 120, 14], [52, 120, 14], 0], pegang: [[-34, 150, 84], [34, 150, 84], 0], nampan: [[-38, 150, 92], [38, 150, 92], 0], jangkau: [[-26, 180, 104], [52, 122, 14], .14], tuang: [[-26, 196, 100], [24, 150, 88], .08],
  aduk: [[-26, 158, 104], [30, 150, 90], .2], lap: [[-20, 132, 110], [40, 140, 70], .3], bungkuk: [[-16, 128, 60], [16, 128, 60], .5], pose: [[-62, 262, 40], [12, 196, 80], -.05], ajak: [[-100, 190, 56], [52, 122, 14], .12], duduk: [[-34, 128, 66], [34, 128, 66], 0],
};
const EMOJI = { hati: ["💗", 4], bintang: ["✨", 3], sinar: ["🔴", 1] };

export function panggung3D(wadah, cfg) {
  return new Promise((siap, gagal) => {
    buka3D({ lapis: wadah, ikon: "", judul: "", nama: "Kerja di " + cfg.ruang.nama, kar: cfg.pemain, hemat: tingkat() === "hemat" },
      async (S) => { try { siap(await susun(S, wadah, cfg)); } catch (e) { gagal(e); throw e; } }, () => gagal(Error("ditutup"))).catch(gagal);
  });
}

async function susun(S, wadah, cfg) {
  const luar = !!cfg.ruang.peta, sc = S.scene, R = luar ? diPeta(cfg.ruang) : cfg.ruang, P3 = luar ? await peta(R.peta, { hemat: tingkat() === "hemat" }) : await ruang(R.nama, { skala: .24 });
  sc.background = new THREE.Color(luar ? "#a9d6f5" : "#33446e"); sc.add(P3.grup); if (!luar) P3.tutup.visible = false;
  S.langit.color.set("#fffaf2"); S.langit.groundColor.set("#e6d6c4"); S.langit.intensity = 2.3; S.surya.color.set("#fff0d8"); S.surya.intensity = 1.6; sc.environmentIntensity = .45; S.surya.position.set(-6, 18, 12);
  P3.grup.updateMatrixWorld(true);
  const sinar = new THREE.Raycaster(), atas = (x, z) => { if (luar) return P3.tinggi(x, z); sinar.set(V(x, 12, z), V(0, -1, 0)); const h = sinar.intersectObject(P3.grup.children[0], false)[0]; return h ? h.point.y : 0; };
  const dasar = (x, z) => (luar ? P3.tinggi(x, z) : 0), Z = luar ? 1.3 : 1;

  /* ---------- tempat ---------- */
  const ST = new Map();
  for (const [id, t] of Object.entries(R.titik)) {
    const y = t.tirai ? 0 : atas(...t.at); if (luar || t.tirai) hiasan(sc, t, y);
    const g = new THREE.Group(); g.position.set(t.at[0], y + (t.meja ? .92 : t.kotak ? 1.45 : .02), t.at[1]); sc.add(g); ST.set(id, { ...t, id, g, isi: [] });
  }
  const GESER = [[-.62, .05], [.28, -.35], [.34, .45]];

  /* ---------- kamera: adegan per kejadian ---------- */
  const lihat = (x, y, z, w, h, dongak = .72, segera) => S.bingkai([x, y + dasar(x, z), z], [.05, dongak, 1], w * Z, h * Z, segera);
  const keTempat = (st) => { const s = ST.get(st); if (!s) return; const a = s.aku || s.at, b = s.tamu || s.at; lihat((a[0] + b[0] + s.at[0]) / 3, 1.5, (a[1] + b[1] + s.at[1]) / 3, 6.4, 4.4, s.dongak); };

  /* ---------- orang ---------- */
  const ORG = new Map();
  const buat = async (kar, ringan) => { const o = await S.orang(kar, ringan); o.grup.scale.setScalar(SK); o.sk = { a: [...SIKAP.biasa[0]], b: [...SIKAP.biasa[1]], bk: 0 }; o.sikap = "biasa"; o.benih = Math.random() * 6; return o; };
  const taruhOrang = (o, p, hadap = 0) => { o.grup.position.set(p[0], dasar(p[0], p[1]), p[1]); o.grup.rotation.y = hadap; sc.add(o.grup); };
  const duduk = (o, s) => { o.duduk(); o.terduduk = true; o.sikap = "duduk"; o.grup.position.y = DUDUK_Y; o.grup.rotation.y = s.hadap ?? Math.PI / 2; };
  const berdiri = (o) => { if (!o.terduduk) return; o.R.duduk(0); o.alas.visible = true; o.terduduk = false; o.sikap = "biasa"; o.grup.position.y = 0; };

  /* ---------- benda ---------- */
  const benda = (ikon) => { const b = barang(ikon); b.scale.multiplyScalar(SK); b.userData.ikon = ikon; return b; };
  const buang = (b) => { b.removeFromParent(); };
  const bawaan = new THREE.Group(); let nampan = null;
  const bawa = (ikon) => {
    bawaan.clear(); nampan = null; if (!ikon) return;
    const b = barang(ikon); b.position.set(0, 1.5, .98);
    nampan = tabung(.6, .6, .05, cat("#cfd6df", .25, { metalness: .9 }), 0, 1.47, .98); nampan.visible = false; bawaan.add(b, nampan);
  };

  const posDari = (nama) => {
    const o = ORG.get(nama); if (o) return o.grup.position.clone().add(V(0, 1.15, .55));
    const s = ST.get(nama); return s ? s.g.position.clone().add(V(0, .15, 0)) : V(0, .2, 10);
  };
  const titikBerdiri = (id, st) => {
    const lain = ORG.get(st); if (lain) { const s = ST.get(lain.st); return { p: s?.aku || [lain.grup.position.x, lain.grup.position.z - 1.5], s: null }; }
    const s = ST.get(st); if (!s) return null;
    if (id === "aku") return { p: s.aku || [s.at[0], s.at[1] - 1.6], s };
    return { p: s.tamu || [s.at[0], s.at[1] + 1.6], s };
  };

  /* jalan lewat lorong di antara meja; ruang di belakang konter hanya dimasuki lewat ujungnya (konter.celah) */
  const K = R.konter, belakang = (x, z) => !!K && z < K.z && x > K.x[0] && x < K.x[1];
  const rute = (x0, z0, x1, z1) => {
    if (luar) return jalurPeta(R.langkah, [x0, z0], [x1, z1]);
    const L = R.lorong, a = belakang(x0, z0), b = belakang(x1, z1);
    if (a && b || !a && !b && Math.abs(x1 - x0) <= 2.5) return [[x0, z0], [x1, z1]];
    const pa = a ? K.celah : x0, pb = b ? K.celah : x1;
    return [[x0, z0], ...(a ? [[pa, z0]] : []), [pa, L], [pb, L], ...(b ? [[pb, z1]] : []), [x1, z1]];
  };

  /* ---------- sepeda (hanya di peta) ---------- */
  let sepeda = null, mob = null;
  if (luar && cfg.kendaraan) {
    const { sepedaKecil } = await import("./main-wahana.js?v=20270102c"); sepeda = await sepedaKecil(false);
    mob = new THREE.Group(); mob.add(sepeda.grup); const [px, pz] = R.mulai; mob.position.set(px + 1.6, dasar(px + 1.6, pz), pz); sc.add(mob);
  }
  const naik = (o) => { mob.position.copy(o.grup.position); mob.add(o.grup); sepeda.naik(o); o.naik = true; o.alas.visible = false; };
  const turun = (o) => {
    const p = mob.position.clone(); sc.add(o.grup); o.grup.scale.setScalar(SK); o.grup.position.copy(p); o.grup.rotation.set(0, 0, 0); o.R.jalan(0, 0); o.naik = false; o.alas.visible = true;
    mob.position.x += 1.15; mob.position.y = dasar(mob.position.x, mob.position.z); mob.rotation.y = 0;
  };

  /* ---------- gerak per bingkai ---------- */
  S.tiap((dt, t) => {
    const f = 1 - Math.exp(-dt * 10);
    for (const o of ORG.values()) {
      if (o.naik) continue;
      const p = SIKAP[o.sikap] || SIKAP.biasa, k = o.sk;
      for (let i = 0; i < 3; i++) { k.a[i] += (p[0][i] - k.a[i]) * f; k.b[i] += (p[1][i] - k.b[i]) * f; }
      k.bk += (p[2] - k.bk) * f;
      const u = o.sikap === "lap" || o.sikap === "aduk" ? t * 11 : 0, dx = u ? Math.cos(u) * 13 : 0, dz = u ? Math.sin(u) * 13 : 0;
      if (o.berjalan && o.sikap === "biasa") { const a = Math.sin(o.fase) * 30; o.kanan.ke(k.a[0], k.a[1], k.a[2] + a); o.kiri.ke(k.b[0], k.b[1], k.b[2] - a); }
      else { o.kanan.ke(k.a[0] + dx, k.a[1], k.a[2] + dz); o.kiri.ke(...k.b); }
      o.bungkuk(k.bk); o.kepala(Math.sin(t * 1.2 + o.benih) * .07, k.bk * .45 + (o.bicara > 0 ? Math.sin(t * 12) * .05 : 0)); o.bicara = Math.max(0, (o.bicara || 0) - dt);
    }
    const me = ORG.get("aku"); if (me && bawaan.parent !== me.grup) me.grup.add(bawaan);
    if (nampan) nampan.visible = me?.sikap === "nampan";
  });

  const emoji = (ikon, di, n, naik = 1.2) => { for (let i = 0; i < n; i++) { const b = barang(ikon); b.scale.setScalar(.55); b.position.copy(di).add(V(acak(-.4, .4), acak(0, .4), acak(-.1, .4))); b.visible = false; sc.add(b); let t = -i * .12; const h = S.tiap((dt) => { t += dt; if (t < 0) return; b.visible = true; b.position.y += naik * dt; if (t >= 1) { h(); buang(b); } }); } };
  const hujan = []; let cuaca = "";
  const rintik = new THREE.Group(); sc.add(rintik);   // hujan & salju mengikuti pemain di peta luar
  S.tiap((dt) => { const me = ORG.get("aku"); if (luar && me) { const p = me.naik ? mob.position : me.grup.position; rintik.position.set(p.x, p.y, p.z - 3); } for (const m of hujan) { m.position.y -= (cuaca === "salju" ? 1.4 : 11) * dt; if (m.position.y < 0) m.position.y = 7; } });

  const P = {
    mode: "3d", el: S.r.domElement, S,
    /** tinggi layar yang tertutup judul (atas) & panel kerja (bawah), supaya kamera membingkai di sisanya */
    tepi(a, b) { S.el.querySelector(".mn-atas").style.height = a + "px"; S.el.querySelector(".mn-bawah").style.height = b + "px"; },
    async orang(id, kar, st) {
      const me = id === "aku", o = await buat(kar, !me && tingkat() === "hemat"); if (!S.hidup()) return; P.hapusOrang(id);
      const t = titikBerdiri(id, st), p = t?.p || (me ? R.mulai : R.titik.pintu?.tamu) || [0, 3];
      o.st = st; taruhOrang(o, p); ORG.set(id, o); if (!me && t?.s?.duduk) duduk(o, t.s);
    },
    hapusOrang(id) { const o = ORG.get(id); if (!o) return; o.grup.removeFromParent(); ORG.delete(id); },
    async jalan(id, st, ms) {
      const o = ORG.get(id), t = titikBerdiri(id, st); if (!o || !t) return;
      o.st = ORG.get(st)?.st || st;
      const x0 = o.grup.position.x, z0 = o.grup.position.z, [x1, z1] = t.p, akhir = () => { if (id !== "aku" && t.s?.duduk) duduk(o, t.s); if (id === "aku") keTempat(o.st); };
      if (Math.hypot(x1 - x0, z1 - z0) < .3) { if (!o.terduduk) akhir(); else if (id === "aku") keTempat(o.st); return; }
      berdiri(o);
      const jalur = rute(x0, z0, x1, z1), panjang = jalur.slice(1).map((p, i) => Math.hypot(p[0] - jalur[i][0], p[1] - jalur[i][1])), total = panjang.reduce((a, b) => a + b, 0);
      const kayuh = !!mob && id === "aku" && total > 5, lama = DIAM() || ms < 100 ? 40 : jepit(total / (kayuh ? 16 : 8) * 1000, 350, kayuh ? 2600 : 1900); o.berjalan = true; o.fase = 0; if (kayuh) naik(o);
      await S.gerak(lama, (k) => {
        let s = k * total, i = 0; while (i < panjang.length - 1 && s > panjang[i]) s -= panjang[i++];
        const a = jalur[i], b = jalur[i + 1], q = panjang[i] ? jepit(s / panjang[i]) : 1, x = a[0] + (b[0] - a[0]) * q, z = a[1] + (b[1] - a[1]) * q;
        o.fase = k * total * (kayuh ? 2 : 3.2); const belok = panjang[i] > .05 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : null;
        if (kayuh) { mob.position.set(x, dasar(x, z), z); if (belok != null) mob.rotation.y = belok - Math.PI / 2; sepeda.kayuh(o, o.fase); }
        else { o.grup.position.set(x, dasar(x, z) + Math.abs(Math.sin(o.fase)) * .08, z); if (belok != null) o.grup.rotation.y = belok; o.R.langkah(Math.sin(o.fase) * .5); }
        lihat(x, 1.5, z, 6.4, 4.4, .72, kayuh);   // bersepeda: kamera menempel, tidak tertinggal
      });
      if (kayuh) turun(o); o.berjalan = false; o.R.langkah(0); o.grup.position.y = dasar(o.grup.position.x, o.grup.position.z); o.grup.rotation.y = id !== "aku" && t.s?.hadap != null ? t.s.hadap : 0;
      akhir();
    },
    sikap(s) { const o = ORG.get("aku"); if (o) o.sikap = s; },
    bawa,
    async terbang(ikon, a, b) { const m = benda(ikon), p = posDari(a), q = posDari(b); m.position.copy(p); sc.add(m); await S.gerak(DIAM() ? 40 : 550, (k) => { m.position.lerpVectors(p, q, k); m.position.y += Math.sin(k * Math.PI) * .9; }); buang(m); },
    taruh(st, ikon) {
      const s = ST.get(st); if (!s) return;
      if (!ikon) { s.isi.splice(0).forEach(buang); return; }
      if (s.isi.some(b => b.userData.ikon === ikon)) return;
      if (!s.duduk) s.isi.splice(0).forEach(buang); else if (s.isi.length >= 3) buang(s.isi.shift());
      const b = benda(ikon), [dx, dz] = s.duduk ? GESER[s.isi.length] : [0, 0]; b.position.x = dx; b.position.z = dz; s.g.add(b); s.isi.push(b);
    },
    efek(nama, st) {
      if (nama === "kilat") { const k = document.createElement("div"); k.className = "kj-kilat"; wadah.append(k); setTimeout(() => k.remove(), 700); return; }
      const p = posDari(st);
      if (nama === "uap") S.asap({ p, v: [0, .9, 0], lama: 1.4, dari: .12, ke: .7, keruh: .6, n: 5 });
      else if (nama === "api") S.asap({ p, v: [0, .7, 0], lama: .7, dari: .25, ke: .1, warna: "#ff8a2a", keruh: .9, n: 6, tambah: true });
      else if (nama === "gelembung") S.asap({ p, v: [0, .8, 0], lama: 1.1, dari: .08, ke: .2, warna: "#dff4ff", keruh: .85, sebar: .35, n: 10 });
      else if (nama === "tetes") for (let i = 0; i < 6; i++) S.nanti(i * 110, () => S.asap({ p: [p.x, p.y + .8, p.z], v: [0, -1.6, 0], lama: .45, dari: .1, ke: .06, warna: "#5bc0ee", keruh: 1, sebar: .02 }));
      else { const [g, n] = EMOJI[nama] || EMOJI.bintang; emoji(g, p.clone().add(V(0, ORG.has(st) ? 1.4 : .3, 0)), n); }
    },
    getar(st) { const s = ST.get(st); if (!s) return; let n = 0; S.gerak(500, (k) => { s.g.position.x = s.at[0] + (k < 1 ? Math.sin(n++ * 1.9) * .06 : 0); }); },
    async gosok(ikon, st) { const m = benda(ikon), p = posDari(st); sc.add(m); await S.gerak(DIAM() ? 40 : 1000, (k) => { m.position.copy(p).add(V(Math.sin(k * 14) * .42, .05, Math.cos(k * 14) * .18)); }); buang(m); },
    async lipat(st) { const l = ST.get(st)?.isi || []; await S.gerak(DIAM() ? 40 : 900, (k) => { for (const b of l) b.scale.set(SK * (1 - Math.sin(k * Math.PI) * .55), SK * (1 + Math.sin(k * Math.PI * 3) * .18), SK); }); for (const b of l) b.scale.setScalar(SK); },
    /** saus tomat digambar langsung di telur omurice; garis = path SVG (viewBox 0..200) */
    async gambar(st, garis) {
      await P.jalan("aku", st); const s = ST.get(st); if (!s) return;
      if (!s.isi.some(b => b.userData.saus)) { s.isi.splice(0).forEach(buang); P.taruh(st, "🍳"); }
      const k = s.isi.find(b => b.userData.saus)?.userData.saus; if (!k) return;
      const o = s.g.position; lihat(o.x, o.y + .3, o.z, 2.1, 1.9, 1.1);
      const botol = benda("🥫"); botol.rotation.z = 2.5; sc.add(botol); P.sikap("tuang");
      const x = k.x; x.lineCap = x.lineJoin = "round"; x.lineWidth = 17; x.strokeStyle = "#c22a1e";
      for (const d of garis.split(/(?=M)/)) {
        const jalur = document.createElementNS("http://www.w3.org/2000/svg", "path"); jalur.setAttribute("d", d); const pj = jalur.getTotalLength(); let lalu = null;
        await S.gerak(DIAM() ? 40 : Math.max(220, pj * 5), (q) => {
          const p = jalur.getPointAtLength(q * pj), u = (p.x - 28) * 384 / 144, v = (p.y - 30) * 384 / 144;
          x.beginPath(); x.moveTo(...(lalu || [u, v])); x.lineTo(u, v); x.stroke(); lalu = [u, v]; k.tex.needsUpdate = true;
          botol.position.set(o.x + (u / 384 - .5) * .84 * 1.2 * SK + .22, o.y + .75, o.z + (v / 384 - .5) * .84 * .85 * SK);
        });
      }
      buang(botol); P.sikap("biasa");
    },
    async pakai(kar) {
      const o = ORG.get("aku"); if (!o) return; const baru = await buat(kar, false); if (!S.hidup()) return;
      baru.st = o.st; taruhOrang(baru, [o.grup.position.x, o.grup.position.z]); o.grup.removeFromParent(); ORG.set("aku", baru);
      P.efek("bintang", "aku");
      await S.gerak(DIAM() ? 40 : 800, (k) => { baru.grup.rotation.y = k * Math.PI * 2; }); baru.grup.rotation.y = 0;
    },
    cuaca(c) {
      hujan.splice(0).forEach(buang); cuaca = c || ""; sc.background.set(c === "subuh" ? "#2b2f5c" : c === "hujan" ? "#5b6b80" : c === "salju" ? "#a9bcd4" : luar ? "#a9d6f5" : "#33446e");
      if (luar) { const gelap = c === "subuh"; S.langit.intensity = gelap ? 1.2 : 2.3; S.surya.intensity = gelap ? .5 : 1.6; S.langit.color.set(gelap ? "#8fa4e8" : "#fffaf2"); }
      if (c === "hujan" || c === "salju") { const mt = new THREE.MeshBasicMaterial({ color: c === "salju" ? "#fff" : "#bfe6ff" }), gm = c === "salju" ? new THREE.SphereGeometry(.07, 6, 4) : new THREE.BoxGeometry(.025, .45, .025); for (let i = 0; i < 120; i++) { const m = new THREE.Mesh(gm, mt); m.position.set(acak(-10, 10), acak(0, 7), acak(-7, 11)); rintik.add(m); hujan.push(m); } }
    },
    /** kamera mendekat ke yang sedang bicara */
    sorot(id) { const o = ORG.get(id); if (!o || o.naik) return; o.bicara = 1.6; const p = o.grup.position, y = p.y - dasar(p.x, p.z); lihat(p.x, 1.85 + y * .5, p.z, 3.5, 3.2, .22); },
    lebar() { lihat(R.mulai[0], 1.4, R.mulai[1] + 1.5, 9, 6, .55); },
    tutup() { S.tutup(); },
  };

  await P.orang("aku", cfg.pemain, null);
  if (cfg.bos) { await P.orang("bos", cfg.bos, null); ORG.get("bos")?.grup.position.set(R.bos[0], dasar(...R.bos), R.bos[1]); }
  S.bingkai([R.mulai[0], 1.4 + dasar(...R.mulai), R.mulai[1] + 1.5], [.05, .55, 1], 9, 6, 1.4); P.lebar();
  return P;
}

/* ---------- peta luar ---------- */
/** semua letak persen peta → satuan dunia 3D */
function diPeta(r) {
  const W = (p) => p && dariPersen(p[0], p[1]);
  return { ...r, mulai: W(r.mulai), bos: W(r.bos), titik: Object.fromEntries(Object.entries(r.titik).map(([id, t]) => [id, { ...t, at: W(t.at), aku: W(t.aku), tamu: W(t.tamu) }])) };
}
/** kotak pos bernama, meja lipat, atau rambu di sebuah titik */
function hiasan(sc, t, y) {
  const g = new THREE.Group(); g.position.set(t.at[0], y, t.at[1]); sc.add(g);
  const papan = (teks, latar, warna, tinggi, lebar) => {
    const tex = kanvas(256, 112, (x) => { x.fillStyle = latar; x.fillRect(0, 0, 256, 112); x.strokeStyle = warna; x.lineWidth = 8; x.strokeRect(4, 4, 248, 104); x.fillStyle = warna; x.font = "bold 62px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(teks, 128, 60, 236); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.tex })); sp.scale.set(lebar, lebar * 112 / 256, 1); sp.position.y = tinggi; g.add(sp);
  };
  if (t.kotak) { g.add(tabung(.07, .07, 1, cat("#6b4a32", .8), 0, .5, 0), kotak(.62, .44, .42, cat("#d33a2c", .45), 0, 1.2, 0), kotak(.34, .05, .03, cat("#2b2e3a", .6), 0, 1.28, .22)); papan(t.kotak, "#fffaf0", "#3a2a1a", 2.15, 1.25); }
  if (t.tirai) {   // kamar pas: dinding belakang, dua sisi, dan tirai yang tersibak
    const d = cat("#f4e4c8", .8), m = cat("#a8324e", .75);
    g.add(kotak(2.4, 3, .12, d, 0, 1.5, -.9), kotak(.12, 3, 1.8, d, -1.2, 1.5, 0), kotak(.12, 3, 1.8, d, 1.2, 1.5, 0), tabung(.04, .04, 2.4, cat("#cfd6df", .3, { metalness: .8 }), 0, 2.95, .9, 0, 0, Math.PI / 2), ...[-1.05, -.82, 1.05].map(x => tabung(.14, .18, 2.6, m, x, 1.55, .88)), kotak(1.8, .03, 1.4, cat("#c9a06a", .95), 0, .03, 0));
  }
  if (t.meja) g.add(kotak(1.9, .1, 1.1, cat("#b98656", .7), 0, .84, 0), ...[-.8, .8].flatMap(x => [-.4, .4].map(z => kotak(.1, .8, .1, cat("#8a5f38", .8), x, .4, z))));
  if (t.rambu) { g.add(tabung(.06, .06, 2, cat("#cfd6df", .3, { metalness: .8 }), 0, 1, 0)); papan(t.rambu, "#d33a2c", "#ffffff", 2.25, 1.35); }
}
/** jalur di peta lewat petak yang tidak terhalang (LANGKAH mode 3D): A* di kisi 100×56, lalu diluruskan */
function jalurPeta(id, a, b) {
  const W = 100, H = 56, halang = LANGKAH[id], bebas = (i, j) => i >= 0 && j >= 0 && i < W && j < H && !halang?.((i + .5) / W * 100, (j + .5) / H * 100, true);
  const petak = ([x, z]) => { const [px, py] = kePersen(x, z); return [jepit(Math.floor(px), 0, W - 1), jepit(Math.floor(py / 100 * H), 0, H - 1)]; };
  const [si, sj] = petak(a), [ti, tj] = petak(b), asal = new Map([[sj * W + si, -1]]), biaya = new Map([[sj * W + si, 0]]), buka = [[0, si, sj]];
  while (buka.length) {
    let m = 0; for (let n = 1; n < buka.length; n++) if (buka[n][0] < buka[m][0]) m = n;
    const [, i, j] = buka.splice(m, 1)[0]; if (i === ti && j === tj) break;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const u = i + di, v = j + dj, k = v * W + u; if (!bebas(u, v) && !(u === ti && v === tj) || di && dj && !(bebas(i + di, j) && bebas(i, j + dj))) continue;
      const c = biaya.get(j * W + i) + Math.hypot(di, dj); if (c >= (biaya.get(k) ?? Infinity)) continue;
      biaya.set(k, c); asal.set(k, j * W + i); buka.push([c + Math.hypot(ti - u, tj - v), u, v]);
    }
  }
  const sel = []; for (let k = asal.get(tj * W + ti); k != null && k !== -1; k = asal.get(k)) sel.unshift([k % W, Math.floor(k / W)]);
  const lurus = ([i0, j0], [i1, j1]) => { const n = Math.ceil(Math.hypot(i1 - i0, j1 - j0) * 2); for (let k = 1; k < n; k++) if (!bebas(Math.floor(i0 + .5 + (i1 - i0) * k / n), Math.floor(j0 + .5 + (j1 - j0) * k / n))) return false; return true; };
  const inti = []; let dari = [si, sj];
  for (let n = 1; n < sel.length; n++) if (!lurus(dari, sel[n])) { dari = sel[n - 1]; inti.push(dari); }
  return [a, ...inti.map(([i, j]) => dariPersen((i + .5) / W * 100, (j + .5) / H * 100)), b];
}
