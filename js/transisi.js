/* Transisi kartu (kanji + zoom) untuk perpindahan halaman: JFT, JLPT, SSW, Kana, Kaiwa, dst. Dunia punya kartunya sendiri.
 * Paling awal tanpa kartu: halaman pertama sesudah masuk, dan pindah dari layar "Mau ke mana hari ini?" (pilih-tujuan.js menyetel __langsung). */
const KJ = {
  home: ["家", "Beranda"], "pilih-level": ["道", "Pilih Materi"], jft: ["試", "JFT Basic"], jlpt: ["級", "JLPT"], ssw: ["労", "SSW"], "ssw-peta": ["労", "SSW"],
  kana: ["仮名", "Kana"], kaiwa: ["話", "Kaiwa"], kanji: ["漢字", "Kanji"], profile: ["人", "Profil"], shop: ["店", "Toko"], misi: ["任", "Misi"],
  ujian: ["試", "Ujian"], duel: ["闘", "Duel"], sylabus: ["暦", "Silabus"], cerita: ["本", "Cerita"], peta: ["旅", "Wisata"], info: ["知", "Info Jepang"],
  game: ["遊", "Game"], quiz: ["問", "Kuis"], hafalan: ["覚", "Hafalan"], latihan: ["練", "Latihan"], login: ["入", "Masuk"],
};
const info = (p) => { const k = p.split("/")[0], v = KJ[k]; return v || ["学", k.replace(/-/g, " ").replace(/^./, c => c.toUpperCase())]; };
let timer = 0, cur = null;

export function pasangTransisi() {
  const asli = window.route; if (!asli || asli.__transisi) return;
  const baru = function (path, ...r) {
    const p = String(path || "home"), seg = p.split("/")[0];
    if (window._curPath && !/^login/.test(window._curPath) && !window.__langsung && !document.getElementById("tj-ov") && seg !== "dunia" && p !== window._curPath && !matchMedia("(prefers-reduced-motion: reduce)").matches) kartu(p);
    return asli.call(this, path, ...r);
  };
  baru.__transisi = true; window.route = baru;
}

function kartu(p) {
  clearTimeout(timer); cur && cur.remove();
  const [kj, nama] = info(p), d = document.createElement("div");
  d.className = "dn-muat tr-kartu"; d.setAttribute("aria-hidden", "true");
  d.innerHTML = `<div class="dn-kartu"><b>${kj}</b><h3>${nama.replace(/[<>&]/g, "")}</h3><span class="dn-garis"></span><i>${kj[0]}</i></div>`;
  document.body.appendChild(d); cur = d;
  timer = setTimeout(() => { d.classList.add("selesai"); setTimeout(() => { d.remove(); if (cur === d) cur = null; }, 800); }, 650);
}
