/* Seputar Jepang — kumpulan fitur tentang Jepang (dibuka dari pilihan tujuan). Route: #lainnya */
const ITEM = [
  ["info-jepang", "日", "日本情報", "Info Jepang", "Kalkulator gaji, pajak, dan nenkin untuk hidup di Jepang."],
  ["peta", "旅", "旅行", "Peta Wisata", "Peta Jepang, tempat wisata, dan rencana perjalanan."],
  ["dialek", "方", "方言", "Dialek", "Kenali dialek Jepang di berbagai daerah."],
  ["cerita", "話", "物語", "Cerita & Berita", "Bacaan N5–N1, kata bisa diketuk."],
];
export const LAINNYA_ROUTES = {
  lainnya: () => `<div class="jlpt-pick"><div class="head"><div class="jp">日本</div><h1>Seputar Jepang</h1>
    <button class="btn" onclick="route('home')">← Beranda</button> <button class="btn ghost" onclick="import('./js/pilih-tujuan.js').then(m => m.tampilkanPilihan(true))">🧭 Tujuan</button></div>
    <div class="jlpt-grid">${ITEM.map(([r, k, lv, n, d]) => `
      <button class="jlpt-card kana" data-kanji="${k}" onclick="route('${r}')">
        <span class="lv">${lv}</span><span class="jpname">${n.replace(/&/g, "&amp;")}</span>
        <span class="desc">${d}</span><span class="st">Semua level</span></button>`).join("")}</div></div>`,
};
