// Penyaring kata "contoh" yang bukan kata kanji layak belajar: ateji, kalimat/frasa, peribahasa 4 kanji, terlalu panjang.
const YOJI = new Set(["右往左往", "一石二鳥", "前途洋々", "喜怒哀楽", "意気揚々", "犬猿の仲", "至れり尽くせり", "挙げ句の果て", "雲をつかむような"]);
const ATEJI = new Set(["土耳其", "天麩羅", "西班牙", "亜米利加", "羅馬字", "海鷂魚", "屹度", "勿論", "此処", "其処", "浮腫む", "草臥れる", "資源塵", "印度尼西亜", "馬来西亜", "濠太剌利", "伯剌西爾", "到頭", "沢山", "左様なら", "如何にも"]);
export const junk = (w) => {
  if (ATEJI.has(w)) return "ateji";
  if (YOJI.has(w)) return "peribahasa";
  if (/[。、,，]/.test(w)) return "kalimat";
  if (/[一-鿿][がをにのはで][一-鿿ぁ-ん]/.test(w) && w.length >= 4) return "frasa";
  if (w.length >= 7) return "panjang";
  return "";
};
