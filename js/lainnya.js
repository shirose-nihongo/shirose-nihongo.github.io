/* Lainnya — pintu ke fitur di luar pelajaran utama (kartu pertama di Pilih Level). Route: #lainnya */
const ITEM = [
  ["info-jepang", "日", "日本情報", "Info Jepang", "Kalkulator gaji, pajak, dan nenkin untuk hidup di Jepang."],
  ["dunia", "城", "王国", "Kerajaan Shirose", "Jalan-jalan di kerajaan: toko, akademi, kuil, istana, arena bos."],
  ["duel", "闘", "決闘", "Arena Duel", "Adu cepat tebak arti kata melawan bos dan warga kerajaan."],
  ["game", "遊", "ゲーム", "Ruang Game", "Mini game kosakata: Kilat Arti, Kartu Kembar, Tebak Bacaan."],
  ["cerita", "話", "物語", "Cerita & Berita", "Bacaan N5–N1, kata bisa diketuk."],
  ["peta", "旅", "旅行", "Peta Wisata", "Peta Jepang, tempat wisata, dan rencana perjalanan."],
  ["dialek", "方", "方言", "Dialek", "Kenali dialek Jepang di berbagai daerah."],
];
export const LAINNYA_ROUTES = {
  lainnya: () => `<div class="jlpt-pick"><div class="head"><div class="jp">その他</div><h1>Lainnya</h1>
    <button class="btn" onclick="route('home')">← Pilih Level</button></div>
    <div class="jlpt-grid">${ITEM.map(([r, k, lv, n, d]) => `
      <button class="jlpt-card kana" data-kanji="${k}" onclick="route('${r}')">
        <span class="lv">${lv}</span><span class="jpname">${n.replace(/&/g, "&amp;")}</span>
        <span class="desc">${d}</span><span class="st">Semua level</span></button>`).join("")}</div></div>`,
};
