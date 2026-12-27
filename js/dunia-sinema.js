/* DUNIA — cutscene di dalam ruangan aslinya: gambar ruangan yang sama dengan permainan (plus potongan benda depan), karakter 3D pemain & petugas
 * dari sprite-3d.js yang berjalan dan menoleh, kamera yang mendekat ke tempat kejadian, sisipan close-up (paspor, HP, papan aturan), teks Jepang bersuara.
 * Dipakai dulu untuk Bandara Haneda (dunia-bandara.js): kode QR Visit Japan Web, imigrasi, bea cukai.
 * putar(id, opsi) → Promise<boolean>: false = tidak diputar (dimatikan pemain / gagal), supaya pemanggil langsung lanjut ke permainan biasa. */
import { ambil } from "./sprite-3d.js?v=20261233d";
import { indeksArah } from "./arah.js?v=20261225b";
import { furi } from "./dunia-label.js?v=20261234a";
import * as Suara from "./dunia-suara.js?v=20261233d";

const KUNCI = "shirose-dunia-adegan";   // "0" = pemain mematikan semua cutscene
export const aktif = () => localStorage.getItem(KUNCI) !== "0";
const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const URUT = [1, 0, 2, 0], TEMPO = 125;   // urutan langkah kaki di lembar sprite (sama dengan sprite-3d.js)

/* petugas: rupa sama formatnya dengan kar NPC di dunia-npc.js */
const PETUGAS = {
  imigrasi: { nama: "Petugas imigrasi", suara: "c", kar: { skinTone: "light", hairColor: "#20202a", equipped: { rambut: "hr_kslick", pakaian: "o_jas_navy" } } },
  zeikan: { nama: "Petugas bea cukai", suara: "w", kar: { skinTone: "light", hairColor: "#2b1d16", body: "female", equipped: { rambut: "fh_ponytail", pakaian: "o_jas_navy" } } },
};

/* ===== sisipan close-up (HTML) ===== */
const hp = (qr, judul, aktif) => `<div class="sn-hp"><div class="sn-hp-l"><b>Visit Japan Web</b><div class="sn-tab"><span class="${aktif === 0 ? "on" : ""}" lang="ja">${furi("入国審査[にゅうこくしんさ]")}</span><span class="${aktif === 1 ? "on" : ""}" lang="ja">${furi("税関[ぜいかん]")}</span></div><div class="sn-qr">${qr}</div><small>${judul}</small></div></div>`;
const paspor = (cap) => `<div class="sn-paspor${cap ? " buka" : ""}"><div class="sn-sampul"><b>PASPOR</b><i>🦅</i><small>REPUBLIK INDONESIA</small></div><div class="sn-hal"><small>Halaman visa</small>${cap ? `<span class="sn-cap" lang="ja">上陸許可<br><small>LANDING PERMISSION<br>HANEDA</small></span>` : ""}</div></div>`;
const jari = `<div class="sn-alat"><div class="sn-jari"><i>👆</i><i>👆</i></div><small lang="ja">${furi("指紋[しもん]")} · sidik jari</small></div>`;
const foto = `<div class="sn-alat"><div class="sn-kamera">📷</div><small lang="ja">${furi("顔写真[かおじゃしん]")} · foto wajah</small></div>`;
const kartu = (nama) => `<div class="sn-krt"><b lang="ja">${furi("在留[ざいりゅう]カード")}</b><small>contoh</small><span>${nama}</span><i>👤</i></div>`;
const aturan = (n) => `<div class="sn-aturan"><b lang="ja">${furi("持[も]ち込[こ]みのルール")} · Aturan membawa barang</b><ul>${ATURAN.map((a, i) => `<li class="${i < n ? "on" : ""}${i === n - 1 ? " kini" : ""}"><i>${a[0]}</i><span><b lang="ja">${furi(a[1])}</b>${a[2]}</span></li>`).join("")}</ul></div>`;
/* bea cukai Jepang (customs.go.jp, 7105 & panduan penumpang, dicek 27 Des 2026); vape: aturan cairan nikotin tidak tercantum di halaman bea cukai */
export const ATURAN = [
  ["🚬", "たばこは200本[ほん]まで", "Rokok 200 batang, atau rokok dipanaskan 10 bungkus. Lebih dari itu kena pajak."],
  ["🍶", "お酒[さけ]は3本[ほん]まで", "Alkohol 3 botol (@760 ml). Umur di bawah 20 tahun: tidak ada jatah sama sekali."],
  ["🥩", "肉[にく]は持[も]ち込[こ]めません", "Daging dan olahannya (rendang, abon, sosis, dendeng) harus lewat karantina. Paling aman jangan dibawa."],
  ["🍎", "果物[くだもの]・野菜[やさい]は検査[けんさ]", "Buah, sayur, dan beras wajib diperiksa karantina tumbuhan dulu."],
  ["💊", "一部[いちぶ]の薬[くすり]はだめ", "Beberapa obat flu dilarang, contohnya Vicks inhaler dan Sudafed."],
  ["🌿", "大麻[たいま]・麻薬[まやく]は絶対[ぜったい]だめ", "Ganja dan narkoba dilarang keras, termasuk vape dan permen ganja."],
  ["💨", "電子[でんし]たばこに注意[ちゅうい]", "Cairan vape bernikotin diatur ketat di Jepang. Cek aturan resminya dulu atau jangan dibawa."],
];

/* mangkuk ramen close-up: isi 0..1 (1 = penuh), sumpit mengangkat mi bila makan */
const ramen = (nama, isi, makan) => `<div class="sn-ramen${makan ? " makan" : ""}"><svg viewBox="0 0 240 190" aria-hidden="true">
  <g class="sn-uap" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"><path d="M90 60c-10-14 10-22 0-38"/><path d="M122 56c-10-14 10-22 0-38"/><path d="M154 60c-10-14 10-22 0-38"/></g>
  <ellipse cx="120" cy="96" rx="104" ry="30" fill="#f6f1e6" stroke="#161b36" stroke-width="4"/>
  ${isi > 0 ? `<ellipse cx="120" cy="98" rx="${92 * (.55 + .45 * isi)}" ry="${24 * (.55 + .45 * isi)}" fill="#c9833f"/>
  ${isi > .4 ? `<path d="M66 98c18-8 36 8 54 0s36-8 54 0" fill="none" stroke="#f2d98a" stroke-width="7"/><path d="M72 106c18-8 36 8 54 0s30-6 44 0" fill="none" stroke="#f2d98a" stroke-width="7"/>
  <ellipse cx="160" cy="92" rx="16" ry="11" fill="#fff"/><circle cx="160" cy="92" r="7" fill="#f0a020"/><rect x="70" y="76" width="22" height="26" rx="2" fill="#1f3322" transform="rotate(-14 81 89)"/>
  <circle cx="120" cy="88" r="11" fill="#fff" stroke="#e85d8a" stroke-width="3"/><g fill="#5fa33a"><circle cx="100" cy="104" r="4"/><circle cx="138" cy="106" r="4"/><circle cx="128" cy="100" r="3"/></g>` : ""}` : ""}
  <path d="M16 96c0 50 46 84 104 84s104-34 104-84" fill="#f6f1e6" stroke="#161b36" stroke-width="4"/><path d="M28 118h184" stroke="#b3262a" stroke-width="6"/>
  <g class="sn-sumpit"><path d="M150 20l-30 82M164 22l-34 80" stroke="#c9a26a" stroke-width="6" stroke-linecap="round"/>${makan ? `<path d="M122 98c-4 20 6 30 0 50M128 98c4 20-4 30 2 48M134 100c-2 16 6 26 2 44" stroke="#f2d98a" stroke-width="5" fill="none"/>` : ""}</g>
</svg><b lang="ja">${furi(nama)}</b></div>`;

/* ===== naskah: kamera [detik, x%, y%, zoom], aktor { jalur: [detik, x%, y%, arah?] }, baris [detik, siapa, jp|null, romaji, arti], sisipan [mulai, selesai, html] ===== */
const kamu = (t, jp, r, a) => [t, "Kamu", jp, r, a];
const narasi = (t, a) => [t, "", null, "", a];
const menu = (o) => o.isi?.find(n => /ラーメン|麺/.test(n)) || "ラーメン";
export const ADEGAN = {
  /* Kedai Ramen: sesudah bayar shokken ke Juragan Gani (dunia-belanja.js) */
  ramen: {
    kamera: [[0, 44, 52, 1.6], [2.8, 50.5, 42, 3], [20.5, 50.5, 42, 3.2]],
    aktor: { kamu: { jalur: [[0, 36, 62], [2.6, 50, 50.5], [2.8, 50, 50.5, 4]] }, npc: { jalur: [[0, 50.3, 35.6, 0]] } },   // Gani di lorong dapur di belakang konter, pemain di antara bangku
    benda: [[6.6, 15, 50, 42.6, 2.2, "🍜"], [15, 20.5, 50, 42.6, 2.2, "🥣"]],   // mangkuk di konter depan pemain: [mulai, selesai, x%, y%, lebar%, isi]
    naskah: (o) => [
      [.4, "npc", "いらっしゃいませ！食券[しょっけん]をお預[あず]かりします。", "Irasshaimase! Shokken o o-azukari shimasu.", "Selamat datang! Tiket makannya saya terima."],
      narasi(3.4, "Di kedai ramen Jepang, tiket dari mesin 食券 diserahkan ke koki. Air minum biasanya ambil sendiri."),
      [6.4, "npc", `お待[ま]たせしました。${menu(o)}です。`, "Omatase shimashita.", "Maaf menunggu, ini ramennya."],
      kamu(9.4, "いただきます。", "Itadakimasu.", "Selamat makan."),
      kamu(11.6, "ズルズル… おいしい！", "Zuruzuru… oishii!", "Enak! Di Jepang, menyeruput mi itu biasa, tanda makanannya enak."),
      kamu(15, "ごちそうさまでした。", "Gochisōsama deshita.", "Terima kasih atas makanannya."),
      [17.4, "npc", "ありがとうございました！またお越[こ]しくださいませ。", "Arigatō gozaimashita! Mata okoshi kudasaimase.", "Terima kasih! Silakan datang lagi."],
    ],
    sisipan: [[6.4, 11.4, (o) => ramen(menu(o), 1, false)], [11.4, 15, (o) => ramen(menu(o), .5, true)], [15, 17.4, (o) => ramen(menu(o), 0, false)]],
    lama: 20.5,
  },
  qr: {
    kamera: [[0, 50, 50, 1], [2.6, 78, 58, 1.9], [5, 80.5, 58, 2.8], [16, 80.5, 58, 3]],
    aktor: { kamu: { jalur: [[0, 52, 86], [3.2, 80.5, 65.5], [3.4, 80.5, 65.5, 4]] } },
    naskah: [
      narasi(.2, "Kamu baru mendarat di Bandara Haneda. Sebelum imigrasi, siapkan kode QR dari Visit Japan Web."),
      narasi(3.6, "Visit Japan Web diisi sebelum berangkat. Hasilnya dua kode QR: satu untuk imigrasi, satu untuk bea cukai."),
      [8.2, "Mesin", "ＱＲコードをかざしてください。", "QR kōdo o kazashite kudasai.", "Silakan dekatkan kode QR."],
      [12, "Mesin", "確認[かくにん]できました。", "Kakunin dekimashita.", "Sudah dikonfirmasi."],
    ],
    sisipan: [[3.6, 8, (o) => hp(o.qr(3), "Simpan screenshot-nya, sinyal di bandara bisa lemah.", 0)], [8, 14.5, (o) => hp(o.qr(3), "Dipindai…", 0) + `<div class="sn-pindai"></div>`]],
    lama: 15,
  },
  imigrasi: {
    kamera: [[0, 30, 46, 1.6], [2.8, 24, 38, 3.2], [24, 24, 38, 3.4]],
    aktor: {
      kamu: { jalur: [[0, 31, 52], [2.6, 22.5, 43.6], [2.8, 22.5, 43.6, 3]] },
      imigrasi: { jalur: [[0, 26.2, 42.4, 7]] },
    },
    naskah: [
      [.4, "imigrasi", "次[つぎ]の方[かた]、どうぞ。", "Tsugi no kata, dōzo.", "Berikutnya, silakan."],
      [3.0, "imigrasi", "パスポートをお願[ねが]いします。", "Pasupōto o onegai shimasu.", "Paspornya, tolong."],
      kamu(5.4, "はい、どうぞ。", "Hai, dōzo.", "Ya, silakan."),
      [7.4, "imigrasi", "日本[にほん]に来[き]た目的[もくてき]は何[なん]ですか？", "Nihon ni kita mokuteki wa nan desu ka?", "Apa tujuan datang ke Jepang?"],
      kamu(10.2, "働[はたら]くために来[き]ました。", "Hataraku tame ni kimashita.", "Saya datang untuk bekerja."),
      [12.6, "imigrasi", "両手[りょうて]の人差[ひとさ]し指[ゆび]をここに置[お]いてください。", "Ryōte no hitosashiyubi o koko ni oite kudasai.", "Taruh kedua jari telunjuk di sini."],
      [15.8, "imigrasi", "カメラを見[み]てください。", "Kamera o mite kudasai.", "Lihat ke kamera."],
      [18.4, "imigrasi", "はい、けっこうです。在留[ざいりゅう]カードです。ようこそ日本[にほん]へ。", "Hai, kekkō desu. Zairyū kādo desu. Yōkoso Nihon e.", "Baik, sudah. Ini kartu izin tinggal. Selamat datang di Jepang."],
    ],
    sisipan: [[5.2, 12.4, () => paspor(false)], [12.6, 15.6, () => jari], [15.8, 18.2, () => foto], [18.4, 23.5, (o) => paspor(true) + kartu(o.nama)]],
    lama: 24,
  },
  zeikan: {
    kamera: [[0, 70, 52, 1.6], [2.6, 85, 42, 3], [36, 85, 42, 3.1]],
    aktor: {
      kamu: { jalur: [[0, 72, 47], [2.4, 82.5, 46.4], [2.6, 82.5, 46.4, 2]] },
      zeikan: { jalur: [[0, 88.4, 45.4, 6]] },
    },
    naskah: [
      [.4, "zeikan", "こんにちは。税関[ぜいかん]のＱＲコードをお願[ねが]いします。", "Konnichiwa. Zeikan no QR kōdo o onegai shimasu.", "Halo. Kode QR bea cukainya, tolong."],
      kamu(3.6, "はい、これです。", "Hai, kore desu.", "Ya, ini."),
      [6, "zeikan", "日本[にほん]に持[も]ち込[こ]めない物[もの]があります。説明[せつめい]しますね。", "Nihon ni mochikomenai mono ga arimasu. Setsumei shimasu ne.", "Ada barang yang tidak boleh dibawa ke Jepang. Saya jelaskan, ya."],
      ...ATURAN.map((a, i) => [9 + i * 3.4, "zeikan", a[1], "", a[2]]),
      [33, "zeikan", "申告[しんこく]するものはありませんね。どうぞ。", "Shinkoku suru mono wa arimasen ne. Dōzo.", "Tidak ada yang perlu dilaporkan, ya. Silakan."],
    ],
    sisipan: [[3.4, 6, (o) => hp(o.qr(8), "Kode bea cukai, bukan kode imigrasi.", 1)], ...ATURAN.map((_, i) => [9 + i * 3.4, i === ATURAN.length - 1 ? 32.8 : 9 + (i + 1) * 3.4, () => aturan(i + 1)])],
    lama: 36,
  },
};

/* pemeran: "kamu" = pemain, "npc" = NPC ruangan dari opsi.npc { nama, kar, suara }, lainnya = PETUGAS */
const pemeran = (n, o) => n === "kamu" || n === "Kamu" ? { nama: "Kamu", kar: o.kar || {}, suara: o.suara } : n === "npc" ? o.npc || {} : PETUGAS[n] || { nama: n };
function suaraBaris([, s, jp], o) {
  if (!jp || !Suara.aktif()) return;
  const polos = jp.replace(/\[[^\]]+\]/g, "");
  Suara.putar(Suara.kunci(polos) + "-" + (pemeran(s, o).suara || "w"), polos);   // belum direkam: dibacakan suara perangkat
}
/* titik pada jalur pada detik t → [x, y, bergerak, arah] */
function posisi(jalur, t) {
  let i = jalur.findIndex(p => p[0] > t); if (i < 0) i = jalur.length; const a = jalur[Math.max(0, i - 1)], b = jalur[i];
  if (!b || t <= a[0]) return [a[1], a[2], false, a[3]];
  const u = (t - a[0]) / (b[0] - a[0]), x = a[1] + (b[1] - a[1]) * u, y = a[2] + (b[2] - a[2]) * u, gerak = b[1] !== a[1] || b[2] !== a[2];
  return [x, y, gerak, gerak ? indeksArah(b[1] - a[1], (b[2] - a[2]) * 756 / 1344) : a[3]];
}
/* kamera pada detik t: [x%, y%, zoom], halus di antara titik kunci */
function kamera(k, t) {
  let i = k.findIndex(p => p[0] > t); if (i < 0) return k.at(-1).slice(1); if (i === 0) return k[0].slice(1);
  const a = k[i - 1], b = k[i], u = ease((t - a[0]) / (b[0] - a[0]));
  return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * u);
}
export const _uji = { posisi, kamera };

/** opsi: { bg: url gambar ruangan, occ: html potongan benda depan, kar: karakter pemain, suara, nama, qr: (benih) => svg } */
export async function putar(id, opsi = {}) {
  const A = ADEGAN[id]; if (!A || !aktif()) return false;
  const el = document.createElement("div"); el.className = "dn-adegan sn"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Cutscene");
  el.innerHTML = `<div class="sn-stage" style="--peta:url('${opsi.bg}');background-image:var(--peta)">${opsi.occ || ""}</div><div class="dn-adg-pita atas"></div><div class="dn-adg-pita bawah"></div>
    <div class="sn-sisip" aria-hidden="true"></div><div class="dn-adg-teks" aria-live="polite"></div><p class="dn-adg-muat">Menyiapkan adegan…</p>
    <div class="dn-adg-tombol"><button class="btn ghost" data-a="mati">Matikan cutscene</button><button class="btn" data-a="lewat">Lewati ⏭</button></div>`;
  document.body.append(el);
  let selesai; const habis = new Promise(res => { selesai = res; });
  el.addEventListener("click", (e) => { const a = e.target.closest("button")?.dataset.a; if (a === "mati") localStorage.setItem(KUNCI, "0"); if (a) selesai(); });
  const esc = (e) => { if (e.key === "Escape") selesai(); }; addEventListener("keydown", esc);
  const stage = el.querySelector(".sn-stage"), sisip = el.querySelector(".sn-sisip"), teks = el.querySelector(".dn-adg-teks");

  // aktor: lembar sprite 3D 8 arah x 3 langkah, digambar ke kanvas tiap frame
  let aktor;
  try {
    aktor = await Promise.all(Object.entries(A.aktor).map(async ([n, a]) => {
      const lembar = await ambil(pemeran(n, opsi).kar || {}, .62, true), c = document.createElement("canvas"), d = document.createElement("div");
      c.width = lembar.w; c.height = lembar.h; d.className = "sn-aktor"; d.append(c); stage.append(d);
      return { ...a, d, x: c.getContext("2d"), lembar, akhir: "" };
    }));
  } catch (e) { aktor = null; }
  el.querySelector(".dn-adg-muat")?.remove();
  if (!aktor) { el.remove(); removeEventListener("keydown", esc); return false; }
  const benda = (A.benda || []).map(([a, b, x, y, w, isi]) => { const d = document.createElement("span"); d.className = "sn-benda"; d.textContent = isi; d.style.cssText = `left:${x}%;top:${y}%;z-index:${Math.round(y * 10) + 2}`; stage.append(d); return { a, b, w, d }; });

  const naskah = typeof A.naskah === "function" ? A.naskah(opsi) : A.naskah, t0 = performance.now(); let baris = -1, sisipKini = -1, jalan = true;
  const bingkai = () => {
    if (!jalan) return;
    const t = (performance.now() - t0) / 1000; if (t >= A.lama) { selesai(); return; }
    // kamera: panggung menutupi layar, digeser & diperbesar ke titik fokus tanpa memperlihatkan tepinya
    const W = el.clientWidth, H = el.clientHeight, sw = Math.max(W, H * 1344 / 756), sh = sw * 756 / 1344, [fx, fy, z] = kamera(A.kamera, t);
    const tx = Math.min(0, Math.max(W - sw * z, W / 2 - fx / 100 * sw * z)), ty = Math.min(0, Math.max(H - sh * z, H / 2 - fy / 100 * sh * z));
    Object.assign(stage.style, { width: sw + "px", height: sh + "px", transform: `translate(${tx}px,${ty}px) scale(${z})` });
    for (const b of benda) { b.d.hidden = t < b.a || t >= b.b; b.d.style.fontSize = b.w / 100 * sw + "px"; }
    for (const a of aktor) {
      const [x, y, gerak, arah = 0] = posisi(a.jalur, t), lk = gerak ? URUT[Math.floor(t * 1000 / TEMPO) % 4] : 0, kunci = arah + "/" + lk;
      a.d.style.cssText = `left:${x}%;top:${y}%;z-index:${Math.round(y * 10) + 1}`;   // z-index = y x 10, sama dengan benda depan
      if (kunci !== a.akhir) { a.akhir = kunci; const { k, w, h } = a.lembar; a.x.clearRect(0, 0, w, h); a.x.drawImage(k, arah * w, lk * h, w, h, 0, 0, w, h); }
    }
    const n = naskah.findLastIndex(b => t >= b[0]);
    if (n !== baris) { baris = n; const b = naskah[n]; if (b) { teks.innerHTML = `${b[1] ? `<b>${pemeran(b[1], opsi).nama}</b>` : ""}${b[2] ? `<p class="dn-jp" lang="ja">${furi(b[2])}</p>` : ""}${b[3] ? `<small>${b[3]}</small>` : ""}<p>${b[4]}</p>`; suaraBaris(b, opsi); } }
    const s = A.sisipan.findIndex(([a, b]) => t >= a && t < b);
    if (s !== sisipKini) { sisipKini = s; sisip.innerHTML = s < 0 ? "" : `<div class="sn-kartu">${A.sisipan[s][2](opsi)}</div>`; }
    el.style.setProperty("--gelap", t > A.lama - .6 ? (t - A.lama + .6) / .6 : t < .4 ? 1 - t / .4 : 0);
    requestAnimationFrame(bingkai);
  };
  requestAnimationFrame(bingkai);
  await habis;
  jalan = false; removeEventListener("keydown", esc); el.remove();
  return true;
}
