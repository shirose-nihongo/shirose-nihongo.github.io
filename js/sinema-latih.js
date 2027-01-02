/* SINEMA LATIH — adegan "cerita" pelatihan SSW (js/latih-ssw.js) sebagai cutscene 3D di lapangan pulau bidangnya.
 * Memakai panggung & peta 3D yang sudah ada (main-mesin.js, main-wahana.js). Adegan pembuka: kamera turun ke pulau, pemain mendatangi pelatih.
 * Adegan penutup: pelatih menilai, pemain membungkuk. Tanpa WebGL, atau kalau ditutup/dilewati, kartu teks pelatihan di belakangnya yang dipakai. */
import { V, bisa3D, buka3D, campur, dariPersen, licin, jepit, furi, esc, ucapkan } from "./main-mesin.js?v=20270102c";
import { dunia } from "./main-wahana.js?v=20270102c";

/* pelatih tiap bidang: [kulit, warna rambut, model rambut, pakaian, topi]; bidang lain memakai "lain" */
const PELATIH = {
  "building-cleaning": ["medium", "#2a2a2a", "short", "o2_kaos_ungu", "ac_topi_biru"],
  kaigo: ["light", "#2b1d16", "fh_ponytail", "o2_kaos_kuning"],
  "food-service": ["light", "#2a2a2a", "formal", "o2_kemeja_putih", "ac2_topi_koki"],
  accommodation: ["light", "#1d1d22", "hr_kslick", "kemeja_navy"],
  livestock: ["tan", "#3b2a22", "messy", "o_kemeja_kotak", "ac2_topi_jerami"],
  fishery: ["tan", "#8a8f9b", "short", "o2_jaket_olahraga", "acc_bandana_kepala"],
  forestry: ["tan", "#2a2a2a", "spiky", "o_jaket_denim", "ac2_topi_hijau"],
  "wood-industry": ["medium", "#5a4636", "medium", "o_kemeja_kotak", "ac_topi_biru"],
  lain: ["medium", "#2a2a2a", "short", "o2_jaket_olahraga"],
};
const karPelatih = (slug) => { const [skinTone, hairColor, rambut, pakaian, aksesori = "none"] = PELATIH[slug] || PELATIH.lain; return { skinTone, hairColor, ...(rambut.startsWith("fh_") ? { body: "female" } : {}), equipped: { rambut, pakaian, aksesori, sepatu: "shoes_default" } }; };

/* titik "Pelatihan 研修" di peta pulau (persen), ukuran karakter di peta, dan jarak berdiri */
const TITIK = { x: 50, y: 70 }, SK = .62;

/** buat pemutar cutscene untuk satu pulau. opsi: { pulau: id scene "pulau-…", kar: karakter pemain, hemat } */
export const sinema = ({ pulau, kar, hemat }) => async (adegan, { slug, kotak, pembuka, lanjut }) => {
  if (!bisa3D()) return;
  try { speechSynthesis.cancel(); } catch (e) {}
  kotak.style.visibility = "hidden";   // kartu pelatihan tetap ada di belakang: dipakai lagi kalau cutscene ditutup
  const pulang = () => { kotak.style.visibility = ""; };
  try {
    await buka3D({ ikon: "🎬", judul: "研修[けんしゅう]", nama: pembuka ? "Pelatihan dimulai" : "Penutup hari ini", kar, hemat }, (S) => main(S, { pulau, slug, adegan, pembuka, lanjut }), pulang);
  } catch (e) { pulang(); }
};

async function main(S, { pulau, slug, adegan, pembuka, lanjut }) {
  const D = await dunia(S, pulau, { luas: true }), [x, z] = dariPersen(TITIK.x, TITIK.y), y = D.P.tinggi(x, z);
  const pemain = await S.orang(), pelatih = await S.orang(karPelatih(slug));
  if (!S.hidup()) return;
  const pusat = V(x, y, z), T = 1.35;   // T = jarak pelatih dan pemain dari titik latihan
  D.ikut(pusat);
  for (const o of [pemain, pelatih]) { o.grup.scale.setScalar(SK); o.kanan.ke(-52, 118, 14); o.kiri.ke(52, 118, 14); S.scene.add(o.grup); }
  pelatih.grup.position.set(x, y, z - T);
  const dariZ = z + (pembuka ? 7 : T);
  pemain.grup.position.set(x, y, dariZ); pemain.grup.rotation.y = Math.PI;

  /* kamera: [lama, u → [posisi, sasaran]] relatif terhadap titik latihan */
  const SOROT = {
    turun: [2.6, (u) => [[campur(-18, 1.2, u), campur(18, 4, u), campur(28, 12.5, u)], [0, campur(2, 1.8, u), campur(-6, -T / 2, u)]]],
    bahu: [2.4, (u) => [[campur(1.2, 1, u), campur(4, 3.5, u), campur(12.5, 6.4, u)], [0, 1.8, -T / 2]]],
    putar: [3, (u) => { const a = campur(1.5, .65, u); return [[Math.sin(a) * 8, campur(4.2, 3, u), Math.cos(a) * 8], [0, 1.9, 0]]; }],
    dekat: [3, (u) => [[campur(1.4, .9, u), 2.5, -T + campur(4.2, 3.7, u)], [0, 1.95, -T]]],
    naik: [2.4, (u) => [[campur(3, 8, u), campur(2.8, 9, u), campur(6, 14, u)], [0, campur(1.8, 1, u), -1]]],
  };
  const pos = V(), arah = V(); let sorot = SOROT[pembuka ? "turun" : "putar"], t = 0, jalan = 0, bungkuk = -1;
  const pakai = (n) => { sorot = SOROT[n]; t = 0; };
  S.kamBebas(() => {
    const [p, s] = sorot[1](licin(jepit(t / sorot[0]))), tegak = S.W < S.H;
    pos.set(...p).add(pusat); arah.set(...s).add(pusat); S.kam.fov = tegak ? 46 : 34; S.kam.position.copy(pos); S.kam.lookAt(arah);
    S.kam.setViewOffset(S.W, S.H, 0, Math.round(S.H * .1), S.W, S.H);   // subjek naik, teks di bawah
  });
  S.tiap((dt) => {
    t += dt;
    if (jalan > 0) {   // pemain berjalan mendekat
      const o = pemain.grup.position; o.z = Math.max(z + T, o.z - dt * 2.6); jalan += dt * 9; pemain.R.langkah(Math.sin(jalan) * .55);
      if (o.z <= z + T) { jalan = 0; pemain.R.langkah(0); }
    }
    if (bungkuk >= 0) { bungkuk += dt; const b = Math.sin(jepit(bungkuk / 1.4) * Math.PI); pemain.bungkuk(b * .55); pelatih.bungkuk(b * .18); if (bungkuk > 1.4) bungkuk = -1; }
  });

  const nama = adegan.siapa || "指導員[しどういん]";
  const bicara = () => { S.kata(`<b lang="ja">${furi(esc(nama))}</b><br><span lang="ja">「${furi(esc(adegan.jp))}」</span><br><small>${esc(adegan.id)}</small>`); ucapkan(adegan.jp); };
  let selesai = false;
  const lewati = () => { selesai = true; S.tutup(); };
  S.tombol([["lewat", "Lewati ⏭", "teks saja", { turun: () => S.nanti(0, lewati) }]]);

  /* urutan adegan */
  if (pembuka) {
    await S.tunggu(2600); jalan = .01; pakai("bahu"); await S.tunggu(2400);
  } else await S.tunggu(900);
  if (!S.hidup() || selesai) return;
  pakai("dekat"); bicara();
  await S.tunggu(900);
  S.tombol([
    ["ulang", "🔊 Ulangi", "もう一度", { turun: bicara }],
    ["lanjut", "Lanjut →", "はい！", { utama: true, turun: async () => {
      if (selesai) return; selesai = true; S.tombol(); bungkuk = 0; if (!pembuka) pakai("naik"); S.sfx("benar");
      await S.tunggu(pembuka ? 1500 : 2200); S.tutup(); lanjut();
    } }],
  ]);
}
