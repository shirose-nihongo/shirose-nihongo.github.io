/* DUNIA — peta rute: peta Jepang besar yang bisa digeser. Tiap tempat punya ikon + nama dan berjauhan supaya tidak bertumpuk.
 * Kiri: pulau-pulau Jepang dengan tempat di luar Tokyo (Fuji, Kyoto, Nara, Osaka, Miyajima). Kanan: Tokyo & sekitarnya diperbesar.
 * Ketuk kartu tempat untuk naik ke sana (DN.naik). Di bawah peta: bus kota Shirose, daftar semua tempat. */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const LEBAR = 2020, TINGGI = 1250;
/* proyeksi sederhana untuk peta Jepang (sisi kiri kanvas) */
const K = 52, X0 = 129, Y0 = 45.7, DX = 20, DY = 120;
const titikJp = (lat, lon) => [DX + (lon - X0) * K, DY + (Y0 - lat) * K];
const PULAU = [
  [[41.4, 140.1], [42.0, 140.6], [42.5, 140.4], [43.2, 140.4], [43.3, 141.3], [44.2, 141.6], [45.4, 141.7], [45.5, 142.0], [44.6, 142.8], [44.1, 144.3], [43.9, 145.3], [43.3, 145.8], [43.0, 144.8], [42.9, 143.6], [42.0, 143.3], [42.3, 142.4], [42.6, 141.6], [42.3, 140.9], [41.8, 141.1], [41.5, 140.8]],
  [[41.5, 140.9], [41.2, 141.4], [40.5, 141.6], [39.6, 142.0], [38.9, 141.6], [38.3, 141.1], [37.8, 141.0], [36.9, 140.8], [36.0, 140.6], [35.7, 140.9], [35.1, 140.4], [34.9, 139.9], [35.3, 139.7], [35.1, 139.2], [34.6, 138.9], [34.6, 138.2], [34.7, 137.3], [34.6, 136.8], [34.3, 136.9], [33.5, 135.8], [33.5, 135.3], [34.3, 135.1], [34.6, 135.2], [34.7, 134.5], [34.4, 133.4], [34.4, 132.4], [34.0, 131.5], [33.95, 131.0], [34.4, 130.9], [34.9, 131.7], [35.5, 132.6], [35.6, 133.3], [35.5, 134.3], [35.7, 135.2], [35.6, 135.9], [36.3, 136.1], [37.0, 136.7], [37.5, 137.3], [37.0, 137.0], [36.8, 137.3], [37.1, 138.2], [37.9, 139.0], [38.5, 139.5], [39.5, 140.0], [40.4, 139.9], [41.2, 140.2]],
  [[34.2, 132.9], [34.4, 133.6], [34.3, 134.6], [33.9, 134.7], [33.3, 134.2], [32.7, 133.0], [33.0, 132.5], [33.5, 132.4]],
  [[33.9, 130.9], [33.6, 130.4], [33.5, 129.8], [33.0, 129.6], [32.6, 129.7], [32.2, 130.1], [31.4, 130.2], [31.0, 130.7], [31.4, 131.4], [32.0, 131.5], [32.9, 131.9], [33.6, 131.7]],
];

/* tempat di luar Tokyo: [id, nama, ikon, lat, lon, letak kartu x, y] — kartu diberi garis ke titik aslinya */
const LUAR = [
  ["fuji", "Gunung Fuji · Kawaguchiko", "🗻", 35.36, 138.73, 600, 700],
  ["kinkakuji", "Kyoto · Kinkakuji", "🍂", 35.04, 135.73, 250, 360],
  ["fushimi", "Kyoto · Fushimi Inari", "🦊", 34.97, 135.77, 455, 455],
  ["nara", "Nara", "🦌", 34.68, 135.84, 370, 830],
  ["osakajo", "Osaka · Istana", "🏯", 34.69, 135.53, 150, 470],
  ["dotonbori", "Osaka · Dōtonbori", "🦀", 34.67, 135.50, 215, 760],
  ["miyajima", "Hiroshima · Miyajima", "⛩️", 34.30, 132.32, 30, 640],
];
/* Tokyo & sekitarnya diperbesar (kotak kanan): [id, nama, ikon, x, y] — disusun mengikuti arah aslinya, tapi direnggangkan */
const TX = 960, TY = 40;
const TOKYO = [
  ["ikebukuro", "Ikebukuro", "🦉", 90, 150], ["sekolah", "Sekolah Shirose", "🏫", 250, 250], ["sudou", "Sudou Kōen", "🌳", 330, 120],
  ["kerajaan", "Sendagi · rumahmu", "🏠", 470, 190], ["nezu", "Nezu", "⛩️", 500, 300], ["ueno", "Ueno", "🌸", 680, 230],
  ["asakusa", "Asakusa", "🏮", 790, 150], ["skytree", "Skytree", "🌆", 800, 300], ["yushima", "Yushima", "🎓", 450, 410],
  ["ameyoko", "Ameyoko", "🛍️", 650, 360], ["akihabara", "Akihabara", "🎮", 660, 480], ["ochanomizu", "Shin-Ochanomizu", "🎸", 420, 510],
  ["shinjuku", "Shinjuku", "🌃", 80, 420], ["harajuku", "Harajuku", "🎀", 100, 560], ["shibuya", "Shibuya", "🚦", 140, 690],
  ["otemachi", "Tokyo · Otemachi", "🚉", 560, 610], ["tokyotower", "Tokyo Tower", "🗼", 360, 720], ["tsukiji", "Tsukiji", "🍣", 650, 730],
  ["taman1", "Maihama · Taman Shirose", "🎢", 790, 600], ["odaiba", "Odaiba", "🎡", 610, 850], ["pelabuhan", "Pelabuhan SSW", "⛵", 790, 920],
  ["haneda", "Bandara Haneda", "✈️", 470, 1000], ["yokohama", "Yokohama", "⚓", 220, 1010], ["kamakura", "Kamakura", "🌊", 60, 1085],
];
const SEMUA = [...TOKYO.map(([id, n, i]) => [id, n, i]), ...LUAR.map(([id, n, i]) => [id, n, i])];

const kartu = (id, n, ikon, x, y, ada, kini) => {
  if (!ada(id)) return "";
  const di = id === kini, isi = `<span class="dn-jp-i" aria-hidden="true">${ikon}</span><span class="dn-jp-n">${esc(n)}</span>`;
  return di ? `<span class="dn-jp-k di" style="left:${x}px;top:${y}px">${isi}<small>kamu di sini</small></span>`
    : `<button type="button" class="dn-jp-k" style="left:${x}px;top:${y}px" onclick="DN.naik('${id}')" aria-label="Pergi ke ${esc(n)}">${isi}</button>`;
};

/** HTML peta rute. ada(id) = petanya sudah ada; kini = id peta tempat pemain sekarang */
export function petaRute(ada, kini) {
  const jalur = (p) => p.map(([la, lo]) => titikJp(la, lo).map(v => v.toFixed(1)).join(",")).join(" ");
  const [tkx, tky] = titikJp(35.68, 139.7);
  let svg = PULAU.map(p => `<polygon points="${jalur(p)}" class="dn-jp-darat"/>`).join("");
  svg += `<path d="M${tkx} ${tky} L${TX - 20} ${TY + 28} M${tkx} ${tky} L${TX - 20} ${TINGGI - 48}" class="dn-jp-zoom"/><circle cx="${tkx}" cy="${tky}" r="9" class="dn-jp-tk"/>`;
  svg += `<text x="${tkx - 14}" y="${tky + 30}" class="dn-jp-lbl" text-anchor="end">東京</text>`;
  for (const [id, , , la, lo, kx, ky] of LUAR) {
    if (!ada(id)) continue;
    const [x, y] = titikJp(la, lo);
    svg += `<path d="M${tkx} ${tky} Q${(tkx + x) / 2} ${Math.max(tky, y) + 60} ${x} ${y}" class="dn-jp-shin"/><line x1="${x}" y1="${y}" x2="${kx + 20}" y2="${ky + 20}" class="dn-jp-garis"/><circle cx="${x}" cy="${y}" r="5" class="dn-jp-t"/>`;
  }
  svg += `<rect x="${TX - 20}" y="${TY}" width="${LEBAR - TX}" height="${TINGGI - TY - 20}" rx="28" class="dn-jp-kotak"/><text x="${TX + 10}" y="${TY + 40}" class="dn-jp-judul">東京 · Tokyo dan sekitarnya</text>`;
  svg += `<text x="40" y="70" class="dn-jp-judul">日本 · Jepang</text><text x="40" y="100" class="dn-jp-sub">Garis putus-putus: Shinkansen dan bus jauh dari Tokyo</text>`;
  const kartuLuar = LUAR.map(([id, n, ikon, , , x, y]) => kartu(id, n, ikon, x, y, ada, kini)).join("");
  const kartuTokyo = TOKYO.map(([id, n, ikon, x, y]) => kartu(id, n, ikon, TX + x, TY + 40 + y, ada, kini)).join("");
  const bus = SEMUA.filter(([id]) => ada(id)).map(([id, n]) => id === kini ? `<span class="dn-rt-c di">${esc(n)}</span>` : `<button type="button" class="dn-rt-c" onclick="DN.naik('${id}')">${esc(n)}</button>`).join("");
  return `<div class="dn-jp" id="dn-jp" tabindex="0" aria-label="Peta Jepang, geser untuk melihat semua tempat"><div class="dn-jp-isi" style="width:${LEBAR}px;height:${TINGGI}px">
    <svg viewBox="0 0 ${LEBAR} ${TINGGI}" width="${LEBAR}" height="${TINGGI}" aria-hidden="true">${svg}</svg>${kartuLuar}${kartuTokyo}</div></div>
    <p class="dn-rt-ket">Geser peta untuk melihat semua tempat, lalu ketuk tempat tujuanmu.</p>
    <div class="dn-rt-semua"><b>🚌 Bus kota Shirose · berhenti di semua tempat</b><div>${bus}</div></div>`;
}

/** sesudah peta dipasang: bisa digeser dengan mouse (sentuh & roda sudah bawaan), dan langsung menengok ke tempat pemain */
export function pasangGeser(kini) {
  const el = document.getElementById("dn-jp"); if (!el) return;
  const t = TOKYO.find(r => r[0] === kini), l = LUAR.find(r => r[0] === kini);
  const [x, y] = t ? [TX + t[3], TY + 40 + t[4]] : l ? [l[5], l[6]] : [TX + 470, TY + 230];
  el.scrollLeft = x - el.clientWidth / 2 + 80; el.scrollTop = y - el.clientHeight / 2;
  let tarik = null, geser = false;
  el.onpointerdown = (e) => { if (e.pointerType !== "mouse") return; tarik = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop }; geser = false; };
  el.onpointermove = (e) => { if (!tarik) return; const dx = e.clientX - tarik.x, dy = e.clientY - tarik.y; if (!geser && Math.hypot(dx, dy) < 6) return; geser = true; el.classList.add("tarik"); el.scrollLeft = tarik.l - dx; el.scrollTop = tarik.t - dy; };
  const lepas = () => { tarik = null; el.classList.remove("tarik"); };
  el.onpointerup = el.onpointerleave = lepas;
  el.addEventListener("click", (e) => { if (geser) { e.stopPropagation(); e.preventDefault(); geser = false; } }, true);   // ujung geseran bukan ketukan
}

/** semua id peta di peta rute: menu kendaraan yang tujuannya semua di sini diganti peta rute */
export const ID_RUTE = new Set(SEMUA.map(s => s[0]));

/* tes kecil: id unik, dan kartu tidak saling menimpa (kartu ±190×52 px) */
export const _uji = () => {
  const ids = SEMUA.map(s => s[0]);
  const kotak = [...LUAR.map(r => [r[5], r[6]]), ...TOKYO.map(r => [TX + r[3], TY + 40 + r[4]])];
  const tabrak = kotak.some(([x, y], i) => kotak.some(([u, v], j) => j > i && Math.abs(x - u) < 190 && Math.abs(y - v) < 56));
  return new Set(ids).size === ids.length && !tabrak && kotak.every(([x, y]) => x >= 0 && x + 190 <= LEBAR && y >= 0 && y + 52 <= TINGGI);
};
