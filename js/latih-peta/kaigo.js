/* PANTI KAIGO — contoh gedung bidang (docs/latih-aksi.md, "Gedung bidang"): lobi + ruang makan, satu pintu masuk, atap & tembok depan dibuka saat di dalam.
 * Tanpa import: semua alat datang dari mesin (js/main-latih.js). */
export const STASIUN = { lobi: [-6.5, 0], ruang_makan: [6.5, 0] };
export const NAMA = { lobi: "ロビー", ruang_makan: "食堂[しょくどう]" };

export async function bangun({ THREE, lantai, tembok, benda, papan, kotak, tabung, cat }) {
  const B = (w, h, d, c, x = 0, y = 0, z = 0) => kotak(w, h, d, cat(c, .75), x, y, z, 0, 0, 0, Math.min(.06, h / 3, d / 3));
  const grup = (...isi) => { const g = new THREE.Group(); g.add(...isi); return g; };
  const meja = () => grup(B(2.6, .14, 1.3, "#d9a86c", 0, 1.1), ...[-1.1, 1.1].flatMap(x => [-.5, .5].map(z => B(.14, 1.05, .14, "#8a5c36", x, .52, z))));
  const kursi = () => grup(B(.8, .12, .8, "#b98656", 0, .55), B(.8, .8, .12, "#b98656", 0, 1.05, -.34), ...[-.3, .3].flatMap(x => [-.3, .3].map(z => B(.1, .5, .1, "#6d4a2e", x, .25, z))));
  const sofa = () => grup(B(3, .5, 1.1, "#7aa88c", 0, .45), B(3, .9, .3, "#5f8f74", 0, .95, -.45), ...[-1.55, 1.55].map(x => B(.3, .8, 1.1, "#5f8f74", x, .65)));
  const tanaman = () => { const d = new THREE.Mesh(new THREE.SphereGeometry(.55, 14, 10), cat("#4d9a55", .8)); d.position.y = 1.15; return grup(tabung(.3, .4, .6, cat("#b5673f", .8), 0, .3, 0), d); };

  /* halaman dan lantai */
  lantai(-18, -9, 18, 13, "#9cc27a", -.04);
  lantai(-13, -6, 0, 6, "#e3c9a0"); lantai(0, -6, 13, 6, "#ecd9bd");
  lantai(-8.2, 6, -5.2, 13, "#c9c3b6");   // jalan masuk

  /* tembok: utara tinggi, lainnya setinggi pinggang; celah = pintu */
  tembok(-13, -6, 13, -6, { tinggi: 2.8 });
  tembok(-13, -6, -13, 6); tembok(13, -6, 13, 6);
  tembok(-13, 6, -8, 6); tembok(-5.4, 6, 13, 6);   // pintu masuk
  tembok(0, -6, 0, -1.3); tembok(0, 1.5, 0, 6);   // pintu ke ruang makan

  /* atap, tembok depan, dan kusen pintu: disembunyikan saat pemain di dalam */
  const depan = [[-13, -8], [-5.4, 13]].map(([a, b]) => benda(B(b - a, 2.4, .3, "#f3ead8"), (a + b) / 2, 6, 0, 0, 2.3));
  const atap = [benda(B(27, .3, 13, "#b5584a"), 0, 0, 0, 0, 3.65), benda(B(27.4, .25, 4, "#9c463a"), 0, 0, 0, 0, 3.9)];
  const kusen = [-8, -5.4].map(x => benda(B(.22, 3.4, .4, "#8a5c36"), x, 6, 0, 0, 1.7));
  const nama = papan("介護[かいご]施設[しせつ] さくら", -6.7, 6.25, 4.35, 4.4);

  /* papan nama ruangan */
  papan("ロビー", -10.2, -5.8, 2.15); papan("受付[うけつけ]", -3, -5.8, 2.15); papan("食堂[しょくどう]", 6.5, -5.8, 2.15);

  /* lobi: meja penerima, sofa, rak sepatu, tanaman */
  benda(grup(B(3, 1.2, .9, "#a5754a", 0, .6), B(3.2, .12, 1.05, "#e8d3ac", 0, 1.26)), -3, -4.6, 3.2, 1.1);
  benda(sofa(), -10.4, -4.8, 3.4, 1.2);
  benda(grup(B(.8, 1, 2.6, "#c8b08a", 0, .5), ...[-.8, 0, .8].map(z => B(.5, .14, .5, "#5d6b7a", .1, 1.08, z))), -12.4, 3.4, .8, 2.6);
  benda(tanaman(), -12.2, -5.1, .9, .9); benda(tanaman(), -1, 5.1, .9, .9);

  /* ruang makan: dua meja berkursi di tepi, lemari alat makan */
  for (const [x, z] of [[2.6, -4.4], [10.4, -4.4]]) { benda(meja(), x, z, 2.6, 1.3); for (const dx of [-.6, .6]) benda(kursi(), x + dx, z - 1, .8, .7); }
  benda(grup(B(.9, 2, 2.8, "#c8d0d8", 0, 1), B(.05, 1.8, .05, "#6b7280", -.48, 1)), 12.4, 2.8, .9, 2.8);
  benda(tanaman(), 12.2, 5.2, .9, .9);

  return { batas: [-18, -9, 18, 13], mulai: [-6.7, 10.5], tutup: [{ kotak: [-13, -6, 13, 6], objek: [...depan, ...kusen, ...atap, nama] }] };
}
