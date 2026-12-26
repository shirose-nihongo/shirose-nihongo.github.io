/* DUNIA — kulkas di kamar pemain: bahan yang dibeli di Shirose Mart masuk ke sini, lalu dipakai waktu masak (js/dunia-rumah.js).
 * Disimpan di perangkat: localStorage "shirose-kulkas" = { idBahan: jumlah }. BAHAN[id] = [tulisan Jepang berfurigana, arti, ikon]. */
const K = "shirose-kulkas";
export const BAHAN = {
  beras: ["お米[こめ]", "Beras", "🍚"], telur: ["卵[たまご]", "Telur", "🥚"], salmon: ["鮭[さけ]", "Ikan salmon", "🐟"], nori: ["海苔[のり]", "Nori", "🟩"],
  tahu: ["豆腐[とうふ]", "Tahu", "⬜"], miso: ["味噌[みそ]", "Miso", "🟤"], negi: ["ねぎ", "Daun bawang", "🌿"], kecap: ["醤油[しょうゆ]", "Kecap asin", "🫙"],
  minyak: ["油[あぶら]", "Minyak goreng", "🫗"], ayam: ["鶏肉[とりにく]", "Daging ayam", "🍗"], kol: ["キャベツ", "Kol", "🥬"], wortel: ["にんじん", "Wortel", "🥕"],
  bawang: ["玉[たま]ねぎ", "Bawang bombai", "🧅"], kentang: ["じゃがいも", "Kentang", "🥔"], kari: ["カレールー", "Bumbu kari", "🍛"], udon: ["うどん", "Mi udon", "🍜"],
  roti: ["食[しょく]パン", "Roti tawar", "🍞"], susu: ["牛乳[ぎゅうにゅう]", "Susu", "🥛"], garam: ["塩[しお]", "Garam", "🧂"], gula: ["砂糖[さとう]", "Gula", "🍬"],
};
const baca = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
const tulis = (v) => { try { localStorage.setItem(K, JSON.stringify(v)); } catch { /* penyimpanan penuh atau diblokir: kulkas kosong saja */ } };
export const isi = () => baca();
export const punya = (id, n = 1) => (baca()[id] || 0) >= n;
export const tambah = (id, n = 1) => { if (!BAHAN[id]) return; const v = baca(); v[id] = (v[id] || 0) + n; tulis(v); };
/* pakai semua bahan sekaligus atau tidak sama sekali; kembalikan daftar yang kurang */
export const pakai = (ids) => { const v = baca(), kurang = ids.filter(id => !(v[id] > 0)); if (kurang.length) return kurang; ids.forEach(id => { v[id]--; if (!v[id]) delete v[id]; }); tulis(v); return []; };
