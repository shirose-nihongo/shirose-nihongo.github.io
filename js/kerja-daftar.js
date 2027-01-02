/* KERJA · DAFTAR — lowongan kerja sambilan. Isi tiap pekerjaan dimuat saat dibuka. scene = peta tempat kerjanya di Dunia. */
export const LOWONGAN = [
  { id: "maid", ikon: "🎀", nama: "Maid Café", scene: "maid", bos: "hana", cewek: 1, muat: () => import("./kerja-maid.js?v=20270102kj") },
  { id: "kafe", ikon: "☕", nama: "Barista Kafe", scene: "kafe", bos: "barista", muat: () => import("./kerja-kafe.js?v=20270102kj") },
  { id: "konbini", ikon: "🏪", nama: "Shirose Mart", scene: "konbini", bos: "kasir", muat: () => import("./kerja-konbini.js?v=20270102kj") },
  { id: "ramen", ikon: "🍜", nama: "Kedai Ramen", scene: "ramen", bos: "gen", muat: () => import("./kerja-ramen.js?v=20270102kj") },
  { id: "koran", ikon: "🗞️", nama: "Loper Koran", scene: "kerajaan", bos: "haru", muat: () => import("./kerja-koran.js?v=20270102kj") },
  { id: "manga", ikon: "📚", nama: "Toko Manga", scene: "manga", bos: "lapakbuku", muat: () => import("./kerja-manga.js?v=20270102kj") },
  { id: "depato", ikon: "👔", nama: "Butik Depato", scene: "depato", bos: "penjahit", muat: () => import("./kerja-depato.js?v=20270102kj") },
  { id: "oleholeh", ikon: "🎁", nama: "Toko Oleh-oleh", scene: "oleholeh", bos: "serbaada", muat: () => import("./kerja-oleholeh.js?v=20270102kj") },
];
export const lowongan = (id) => LOWONGAN.find(l => l.id === id);
