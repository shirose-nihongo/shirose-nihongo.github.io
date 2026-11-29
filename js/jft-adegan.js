/* Gambar kejadian untuk soal 表現: SVG buatan sendiri (tempat + 2 orang + benda kejadian).
 * g = "tempat benda [bos|tua|wanita]"; dialog dipakai untuk menentukan siapa yang kalimatnya kosong (tanda ？). */
const R = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const P = (d, f, s = "", w = 0) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ""}/>`;
const jendela = (x, y, langit = "#22d3ee") => R(x, y, 56, 46, "#f6f4fa", 3) + R(x + 4, y + 4, 48, 38, langit) + R(x + 26, y + 4, 4, 38, "#f6f4fa");
const pintu = (x) => R(x, 52, 44, 98, "#8a5a3c", 3) + C(x + 36, 104, 3, "#ffd700");
const pohon = (x) => R(x + 11, 112, 8, 38, "#7a4a2c") + C(x + 15, 100, 22, "#10b981") + C(x + 2, 112, 13, "#0e9f6e") + C(x + 29, 112, 13, "#0e9f6e");
const gedung = (x, y, f) => R(x, y, 46, 150 - y, f) + [0, 1, 2].map(i => R(x + 8, y + 10 + i * 20, 10, 11, "#ffd700") + R(x + 28, y + 10 + i * 20, 10, 11, "#ffd700")).join("");
const ruang = (dinding, lantai) => R(0, 0, 360, 190, dinding) + R(0, 150, 360, 40, lantai);
const TEMPAT = {
  rumah: () => ruang("#3a4080", "#8a5a3c") + jendela(16, 26) + R(290, 38, 52, 34, "#ffd700", 3) + R(295, 43, 42, 24, "#2a3270"),
  genkan: () => ruang("#2a3270", "#b9bfd9") + pintu(10) + R(286, 130, 62, 20, "#8a5a3c", 3) + R(292, 123, 22, 8, "#ef4444", 4) + R(320, 123, 22, 8, "#22d3ee", 4),
  kantor: () => ruang("#2a3270", "#4a5080") + jendela(16, 22) + R(284, 20, 62, 44, "#f6f4fa", 3) + R(291, 28, 40, 4, "#ef6a9a") + R(291, 38, 48, 4, "#7a80a0") + R(291, 48, 30, 4, "#7a80a0") + R(150, 128, 60, 8, "#8a5a3c", 2) + R(156, 136, 6, 24, "#8a5a3c") + R(198, 136, 6, 24, "#8a5a3c") + R(166, 108, 28, 20, "#161b36", 2),
  kelas: () => ruang("#3a4080", "#6b4a34") + R(100, 18, 160, 70, "#8a5a3c", 4) + R(105, 23, 150, 60, "#0f5c45") + R(118, 36, 70, 4, "#f6f4fa") + R(118, 50, 110, 4, "#f6f4fa") + R(118, 64, 52, 4, "#f6f4fa"),
  makan: () => ruang("#5b2a45", "#6b4a34") + [30, 180, 330].map(x => R(x - 1, 0, 2, 24, "#161b36") + P(`M${x - 18} 40q18-26 36 0z`, "#ffd700")).join("") + R(136, 124, 88, 9, "#c8864a", 3) + R(176, 133, 8, 28, "#8a5a3c") + C(158, 121, 6, "#f6f4fa") + C(202, 121, 6, "#f6f4fa"),
  toko: () => ruang("#31407a", "#b9bfd9") + [8, 292].map(x => [40, 78, 116].map(y => R(x, y + 18, 60, 5, "#8a5a3c") + R(x + 5, y, 14, 18, "#ef6a9a", 2) + R(x + 23, y + 4, 14, 14, "#ffd700", 2) + R(x + 41, y - 2, 14, 20, "#22d3ee", 2)).join("")).join(""),
  loket: () => ruang("#2a3270", "#4a5080") + R(110, 120, 140, 34, "#8a5a3c", 4) + R(104, 114, 152, 10, "#c8864a", 3) + R(136, 14, 88, 22, "#ffd700", 4) + R(150, 22, 60, 6, "#161b36"),
  klinik: () => ruang("#2f6f86", "#b9bfd9") + R(20, 24, 42, 42, "#fff", 6) + R(36, 31, 10, 28, "#ef4444") + R(27, 40, 28, 10, "#ef4444") + R(282, 120, 66, 16, "#f6f4fa", 4) + R(290, 136, 6, 20, "#7a80a0") + R(334, 136, 6, 20, "#7a80a0"),
  jalan: () => R(0, 0, 360, 190, "#38bdf8") + gedung(4, 40, "#3a4080") + gedung(52, 68, "#5b4a9a") + gedung(262, 62, "#2a3270") + gedung(310, 34, "#3a4080") + R(0, 150, 360, 40, "#4b5563") + [20, 90, 160, 230, 300].map(x => R(x, 170, 36, 5, "#f6f4fa")).join(""),
  malam: () => R(0, 0, 360, 190, "#0d1024") + C(318, 30, 15, "#ffd700") + C(311, 25, 13, "#0d1024") + [[40, 20], [110, 34], [220, 18], [270, 48]].map(([x, y]) => C(x, y, 2, "#fff")).join("") + gedung(6, 68, "#2a3270") + gedung(308, 74, "#2a3270") + R(0, 150, 360, 40, "#374151"),
  taman: () => R(0, 0, 360, 190, "#38bdf8") + C(322, 30, 17, "#ffd700") + R(0, 148, 360, 42, "#22a06b") + pohon(6) + pohon(322),
  festival: () => R(0, 0, 360, 190, "#1f2650") + P("M0 18Q90 52 180 22T360 18", "none", "#f6f4fa", 2) + [34, 90, 146, 212, 268, 324].map((x, i) => R(x - 9, 32 + (i % 2) * 6, 18, 22, i % 2 ? "#ffd700" : "#ef4444", 8)).join("") + R(0, 150, 360, 40, "#6b4a34") + R(8, 96, 54, 54, "#c8325a") + P("M2 100l33-24 33 24z", "#ffd700") + R(300, 96, 54, 54, "#2563eb") + P("M294 100l33-24 33 24z", "#f6f4fa"),
  stasiun: () => ruang("#31407a", "#6b7280") + R(8, 44, 112, 82, "#f6f4fa", 12) + R(8, 96, 112, 12, "#10b981") + [20, 54, 88].map(x => R(x, 56, 24, 28, "#22d3ee", 3)).join("") + C(32, 132, 8, "#161b36") + C(96, 132, 8, "#161b36") + R(0, 150, 360, 6, "#ffd700") + R(276, 22, 72, 24, "#161b36", 3) + R(284, 31, 56, 6, "#f59e0b"),
  bus: () => R(0, 0, 360, 190, "#38bdf8") + R(0, 150, 360, 40, "#4b5563") + R(8, 52, 124, 86, "#f59e0b", 10) + [18, 55, 92].map(x => R(x, 62, 30, 30, "#e0f7ff", 3)).join("") + C(34, 140, 12, "#161b36") + C(106, 140, 12, "#161b36") + R(330, 60, 6, 90, "#b9bfd9") + C(333, 56, 16, "#2563eb"),
  telepon: () => R(0, 0, 180, 190, "#2a3270") + R(180, 0, 180, 190, "#5b2a45") + R(0, 150, 360, 40, "#4a5080") + P("M180 0l-12 62h22l-16 70 8 58", "none", "#ffd700", 4),
  pabrik: () => ruang("#33456f", "#6b7280") + jendela(16, 18) + jendela(88, 18) + R(0, 128, 118, 12, "#9aa3b5", 3) + [8, 46, 84].map(x => R(x, 104, 26, 24, "#c8864a", 3)).join("") + [14, 58, 102].map(x => C(x, 145, 6, "#161b36")).join("") + R(282, 54, 70, 96, "#4a5080", 6) + R(292, 66, 50, 24, "#22d3ee", 3) + C(304, 108, 7, "#ef4444") + C(328, 108, 7, "#10b981") + R(0, 168, 360, 6, "#ffd700"),
  bencana: () => ruang("#4a3040", "#6b4a34") + P("M60 0l-14 34 18 22-12 40M312 0l12 40-20 26 14 30", "none", "#f59e0b", 4) + P("M12 70l14-10M12 90l14-10M348 70l-14-10M348 90l-14-10", "none", "#f6f4fa", 3) + R(142, 118, 76, 10, "#c8864a", 3) + R(148, 128, 7, 32, "#8a5a3c") + R(205, 128, 7, 32, "#8a5a3c"),
};
const BAJU = { A: "#ef6a9a", B: "#22d3ee" };
function orang(x, kind, hadap, warna, tanya) {
  const perempuan = kind === "wanita", rambut = kind === "tua" ? "#c9ced9" : perempuan ? "#5a3620" : "#1b1b24";
  const baju = kind === "staf" ? "#10b981" : kind === "dok" ? "#ffffff" : kind === "bos" ? "#394155" : warna;
  let s = "";
  if (perempuan) s += R(x - 27, 62, 54, 54, rambut, 24);
  s += P(`M${x - 30} 160q0-52 30-52t30 52z`, baju) + R(x - 20, 158, 15, 22, "#161b36", 5) + R(x + 5, 158, 15, 22, "#161b36", 5);
  if (kind === "staf") s += R(x - 15, 128, 30, 32, "#f6f4fa", 4) + P(`M${x - 22} 62q22-18 44 0z`, "#10b981");
  if (kind === "dok") s += P(`M${x - 8} 112l8 14 8-14`, "none", "#7a80a0", 3) + C(x + 10, 134, 5, "#7a80a0");
  if (kind === "bos") s += P(`M${x - 8} 110l8 10 8-10z`, "#fff") + P(`M${x - 4} 120h8l3 24-7 8-7-8z`, "#ef4444");
  s += C(x, 84, 25, "#f2c29b") + P(`M${x - 26} 84q-2-30 26-30t26 30q-10-4-14-16q-14 14-38 16z`, rambut);
  const d = hadap * 4;
  s += C(x - 8 + d, 86, 2.8, "#1b1b24") + C(x + 8 + d, 86, 2.8, "#1b1b24");
  s += tanya ? C(x + d, 98, 4, "#8a2f3c") : P(`M${x - 7 + d} 96q7 7 14 0`, "none", "#8a2f3c", 2.5);
  if (kind === "tua") s += P(`M${x - 15 + d} 86h30`, "none", "#475569", 1.5);
  return s;
}
const balon = (x, ekor, isi, f, w) => P(`M${x - 26} 8h52a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-${26 - ekor * 8}l${ekor * 8 - 6} 12-6-12h-${26 + ekor * 8}a10 10 0 0 1-10-10v-20a10 10 0 0 1 10-10z`, f) + `<text x="${x}" y="38" text-anchor="middle" font-size="${w}" font-weight="900" fill="#161b36">${isi}</text>`;
/** label pembicara → jenis tokoh */
const jenis = (label, extra, i) => /店員|係|駅員/.test(label) ? "staf" : /医者/.test(label) ? "dok" : /奥さん/.test(label) ? "wanita" : i === 1 && extra ? extra : i === 1 ? "wanita" : "pria";
// mode: "" = percakapan dengan tanda ？ · "dengar" = situasi choukai (dua orang bicara) · "lihat" = gambar situasi untuk kosakata
export function adegan(g, dialog, alt, mode = "") {
  if (!g) return "";
  const [tempat, benda = "", extra] = String(g).split(" ");
  const baris = String(dialog || "").split("\n").map(l => { const m = /^([^「（]{1,6})「/.exec(l); return { who: m ? m[1] : "", kosong: /（　*\s*）/.test(l) }; });
  const siapa = [...new Set(baris.map(b => b.who).filter(Boolean))];
  const k = baris.find(b => b.kosong); const iKosong = Math.max(0, siapa.indexOf(k ? k.who : ""));
  const X = [112, 248];
  const suara = [...String(dialog || "").matchAll(/^(男|女)：/gm)].map(m => m[1] === "男" ? "pria" : "wanita");
  const orangDengar = [suara[0] || "wanita", suara.find((v, i) => i > 0) && suara.length > 1 ? suara[1] : "pria"];
  if (extra) orangDengar[1] = extra;
  const tokoh = [0, 1].map(i => orang(X[i], mode === "dengar" ? orangDengar[i] : jenis(siapa[i] || "", extra, i), i ? -1 : 1, BAJU[i ? "B" : "A"], !mode && i === iKosong)).join("");
  const bendaSvg = `<rect x="146" y="58" width="68" height="40" rx="20" fill="#ffffff" stroke="#ffd700" stroke-width="3"/><text x="180" y="86" text-anchor="middle" font-size="25">${benda}</text>`;
  const balonSemua = mode === "lihat" ? "" : mode === "dengar" ? balon(X[0], 1, "…", "#ffffff", 24) + balon(X[1], -1, "…", "#ffffff", 24)
    : balon(X[iKosong], iKosong ? -1 : 1, "？", "#ffd700", 28) + balon(X[1 - iKosong], iKosong ? 1 : -1, "…", "#ffffff", 24);
  return `<svg class="jft-adegan" viewBox="0 0 360 190" role="img" aria-label="${String(alt || "Ilustrasi situasi").replace(/[&<>"]/g, " ")}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;max-width:520px;height:auto;margin:0 auto 12px;border-radius:14px;border:2px solid #3a4080">${(TEMPAT[tempat] || TEMPAT.jalan)()}${tokoh}${balonSemua}${bendaSvg}</svg>`;
}

// Gambar situasi choukai yang tidak punya q.g: ditebak dari kalimat pengantar + isi naskah. Hanya latar & orang,
// benda di tengah memakai benda umum tempat itu supaya jawaban tidak bocor.
const TEBAK = [
  [/電話/, "telepon 📞"], [/病院|クリニック|医者|薬局|お薬|熱が/, "klinik 🩺"], [/駅|電車|ホーム|改札/, "stasiun 🚉"], [/バス/, "bus 🚌"],
  [/レストラン|食堂|カフェ|注文|喫茶/, "makan 🍽️"], [/パン屋|パンの店|スーパー|コンビニ|店員|お店|の店|買い物|デパート|売り場|いくら/, "toko 🛒"],
  [/受付|窓口|市役所|郵便局|銀行|図書館|ホテル/, "loket 📋"], [/会社|仕事|会議|職場|事務所|部長|課長|店長|工場|研修/, "kantor 💼"],
  [/学校|教室|先生|授業|クラス/, "kelas 📚"], [/公園/, "taman 🌳"], [/祭り|花火/, "festival 🎆"], [/地震|火事|台風|避難/, "bencana ⚠️"],
  [/道|行き方|交差点/, "jalan 🗺️"], [/家|部屋|アパート|台所|引っ越し|ごみ/, "rumah 🏠"],
];
export function tebakAdegan(say) {
  const [pengantar = "", ...isi] = String(say || "").split("\n");
  for (const t of [pengantar, isi.join("")]) for (const [r, g] of TEBAK) if (r.test(t)) return g;
  return "jalan 💬";
}
