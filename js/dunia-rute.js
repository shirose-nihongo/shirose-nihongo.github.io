/* DUNIA — peta rute kereta & bus: semua tempat di satu peta skematis, ketuk titiknya untuk pergi ke sana.
 * Jalur Yamanote (30 stasiun, melingkar), jalur Chiyoda (Sendagi–Otemachi), dan jalur keluar kota.
 * Titik yang petanya belum ada tetap digambar (abu-abu) supaya bentuk jalurnya utuh. */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Yamanote searah jarum jam dari Tokyo; [nama, kanji, id peta (kosong = belum ada petanya)] */
const YAMANOTE = [["Tokyo", "東京", "otemachi"], ["Kanda", "神田"], ["Akihabara", "秋葉原", "akihabara"], ["Okachimachi", "御徒町", "ameyoko"], ["Ueno", "上野", "ueno"], ["Uguisudani", "鶯谷"], ["Nippori", "日暮里"], ["Nishi-Nippori", "西日暮里"], ["Tabata", "田端"], ["Komagome", "駒込"], ["Sugamo", "巣鴨"], ["Ōtsuka", "大塚"], ["Ikebukuro", "池袋", "ikebukuro"], ["Mejiro", "目白"], ["Takadanobaba", "高田馬場"], ["Shin-Ōkubo", "新大久保"], ["Shinjuku", "新宿", "shinjuku"], ["Yoyogi", "代々木"], ["Harajuku", "原宿", "harajuku"], ["Shibuya", "渋谷", "shibuya"], ["Ebisu", "恵比寿"], ["Meguro", "目黒"], ["Gotanda", "五反田"], ["Ōsaki", "大崎"], ["Shinagawa", "品川"], ["Takanawa Gateway", "高輪ゲートウェイ"], ["Tamachi", "田町"], ["Hamamatsuchō", "浜松町", "tokyotower"], ["Shinbashi", "新橋"], ["Yūrakuchō", "有楽町"]];
const CX = 175, CY = 150, RX = 112, RY = 92;
const posY = (i) => { const a = i * Math.PI * 2 / YAMANOTE.length; return [CX + RX * Math.cos(a), CY - RY * Math.sin(a)]; };   // Tokyo di timur, berputar ke utara

/* jalur lain: warna, label, titik [x, y, nama, kanji, id] (x,y null = pakai posisi stasiun Yamanote bernama itu) */
const JALUR = [
  ["#00a37a", "Chiyoda", [[null, null, "Nishi-Nippori"], [214, 92, "Sendagi · Shirose", "千駄木", "kerajaan", "k"], [218, 110, "Nezu", "根津", "nezu", "k"], [224, 126, "Yushima", "湯島", "yushima", "k"], [240, 140, "Shin-Ochanomizu", "新御茶ノ水", "ochanomizu", "b"], [null, null, "Tokyo"]]],
  ["#e8771a", "Bus Shirose", [[214, 92, "", "", ""], [176, 112, "Sudou Kōen", "須藤公園", "sudou", "k"], [148, 130, "Sekolah Shirose", "白山", "sekolah", "k"]]],
  ["#f39700", "Ginza · Tobu", [[null, null, "Ueno"], [318, 82, "Asakusa", "浅草", "asakusa"], [362, 70, "Skytree", "押上", "skytree", "a"]]],
  ["#c9252f", "Keiyō", [[null, null, "Tokyo"], [352, 150, "Maihama · Taman", "舞浜", "taman1", "a"]]],
  ["#9b59b6", "Hibiya", [[null, null, "Tokyo"], [318, 196, "Tsukiji", "築地", "tsukiji"]]],
  ["#1a6fb8", "Yurikamome", [[null, null, "Shinbashi"], [310, 236, "Odaiba", "お台場", "odaiba"], [370, 250, "Pelabuhan SSW", "港", "pelabuhan", "b"]]],
  ["#00a0de", "Monorail", [[null, null, "Hamamatsuchō"], [268, 288, "Haneda", "羽田", "haneda"]]],
  ["#0067c0", "Yokosuka", [[null, null, "Shinagawa"], [150, 276, "Yokohama", "横浜", "yokohama"], [96, 300, "Kamakura", "鎌倉", "kamakura", "k"]]],
];
/* luar kota: shinkansen & bus jauh dari Tokyo, digambar di baris paling bawah */
const JAUH = [["Fuji · Kawaguchiko", "富士山", "fuji"], ["Kyoto · Fushimi Inari", "伏見稲荷", "fushimi"], ["Kyoto · Kinkakuji", "金閣寺", "kinkakuji"], ["Nara", "奈良", "nara"], ["Osaka · Dōtonbori", "道頓堀", "dotonbori"], ["Osaka · Istana", "大阪城", "osakajo"], ["Hiroshima · Miyajima", "宮島", "miyajima"]];

/* letak tulisan khusus untuk stasiun yang tulisannya bertabrakan dengan tetangga atau garis: [geser x, geser y, anchor] */
const LETAK = { Uguisudani: [-6, 11, "end"], "Ōtsuka": [-8, 3, "end"], Shibuya: [-9, 4, "end"], Ebisu: [0, 13, "middle"], Shinagawa: [7, 14, "start"], "Takanawa Gateway": [-7, -2, "end"],
  Tokyo: [8, -7, "start"], "Yūrakuchō": [-8, 3, "end"], Shinbashi: [-8, 3, "end"], "Hamamatsuchō": [-9, 3, "end"] };

function titikY(nama) { const i = YAMANOTE.findIndex(s => s[0] === nama); return posY(i); }

/** HTML peta rute. ada(id) = petanya sudah ada; kini = id peta tempat pemain sekarang */
export function petaRute(ada, kini) {
  const dot = (x, y, nama, kanji, id, kiri, lbl) => {   // lbl = [x, y, anchor] untuk letak tulisan selain di samping titik
    if (!nama) return "";
    const bisa = id && ada(id), di = id && id === kini, cls = di ? "di" : bisa ? "ada" : "kosong";
    const [lx, ly, an] = lbl || [x + (kiri ? -8 : 8), y + 3, kiri ? "end" : "start"];
    const teks = `<text x="${lx}" y="${ly}" text-anchor="${an}" class="dn-rt-t ${cls}">${esc(nama)}</text>`;
    const isi = `<circle cx="${x}" cy="${y}" r="${bisa || di ? 5 : 3.2}" class="dn-rt-d ${cls}"/>${teks}`;
    return bisa && !di ? `<g class="dn-rt-g" role="button" tabindex="0" aria-label="Pergi ke ${esc(nama)} ${esc(kanji)}" onclick="DN.naik('${id}')" onkeydown="if(event.key==='Enter')DN.naik('${id}')"><circle cx="${x}" cy="${y}" r="13" fill="transparent"/>${isi}</g>` : isi;
  };
  let s = `<ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="none" stroke="#8cc63f" stroke-width="5"/>`;
  for (const [warna, , tt] of JALUR) {
    const p = tt.map(([x, y, n]) => x == null ? titikY(n) : [x, y]);
    s += `<polyline points="${p.map(q => q.join(",")).join(" ")}" fill="none" stroke="${warna}" stroke-width="3.5" stroke-linejoin="round"${warna === "#e8771a" ? ' stroke-dasharray="5 3"' : ""}/>`;
  }
  YAMANOTE.forEach(([n, k, id], i) => { const [x, y] = posY(i), atas = y < CY - 62, bawah = y > CY + 62, sel = i % 2 ? 10 : 0; s += dot(x, y, n, k, id, x < CX - 4, LETAK[n] ? [x + LETAK[n][0], y + LETAK[n][1], LETAK[n][2]] : atas ? [x, y - 8 - sel, "middle"] : bawah ? [x, y + 13 + sel, "middle"] : null); });
  for (const [, , tt] of JALUR) for (const [x, y, n, k, id, l] of tt) if (x != null) s += dot(x, y, n, k, id, l === "k", l === "a" ? [x, y - 9, "middle"] : l === "b" ? [x, y + 14, "middle"] : null);
  /* shinkansen */
  const [tx, ty] = titikY("Shinagawa"), y0 = 336;
  s += `<polyline points="${tx},${ty} ${tx},${y0}" fill="none" stroke="#1d3f8a" stroke-width="3.5" stroke-dasharray="7 3"/><line x1="24" y1="${y0}" x2="392" y2="${y0}" stroke="#1d3f8a" stroke-width="3.5" stroke-dasharray="7 3"/>`;
  s += `<text x="${tx + 8}" y="${y0 - 8}" class="dn-rt-l">Shinkansen &amp; bus jauh</text>`;
  JAUH.forEach(([n, k, id], i) => { const x = 34 + i * (340 / (JAUH.length - 1)), ujung = i === JAUH.length - 1; s += dot(x, y0, n, k, id, false, [ujung ? x + 6 : x, y0 + 15 + (i % 2) * 10, ujung ? "end" : "middle"]); });
  s += `<text x="${CX - 30}" y="${CY + 30}" text-anchor="middle" class="dn-rt-l">山手線</text><text x="${CX - 30}" y="${CY + 42}" text-anchor="middle" class="dn-rt-s">Yamanote (melingkar)</text>`;
  /* bus kota Shirose: di luar jalur asli, berhenti di semua tempat. Daftar tombol terpisah dari peta jalur */
  const semua = [...new Map([...JALUR.flatMap(j => j[2].map(t => [t[4], t[2]])), ...YAMANOTE.map(y => [y[2], y[0]]), ...JAUH.map(j => [j[2], j[0]])]
    .filter(([id]) => id && ada(id)).map(([id, n]) => [id, id === "otemachi" ? "Tokyo · Otemachi" : id === "ameyoko" ? "Ameyoko · Okachimachi" : n])).entries()];
  const bus = semua.map(([id, n]) => id === kini ? `<span class="dn-rt-c di">${esc(n)}</span>` : `<button type="button" class="dn-rt-c" onclick="DN.naik('${id}')">${esc(n)}</button>`).join("");
  const legenda = JALUR.map(([w, l]) => `<span><i style="background:${w}"></i>${esc(l)}</span>`).join("");
  return `<div class="dn-rute"><svg viewBox="0 30 404 336" role="img" aria-label="Peta rute kereta dan bus">${s}</svg>
    <p class="dn-rt-leg"><span><i style="background:#8cc63f"></i>Yamanote</span>${legenda}</p>
    <p class="dn-rt-ket"><b class="ada">●</b> ketuk untuk pergi · <b class="di">●</b> kamu di sini · <b class="kosong">●</b> belum ada petanya</p>
    <div class="dn-rt-semua"><b>🚌 Bus kota Shirose · berhenti di semua tempat</b><div>${bus}</div></div></div>`;
}

/** semua id peta yang ada di peta rute: menu kendaraan yang tujuannya semua di sini diganti peta rute */
export const ID_RUTE = new Set([...YAMANOTE.map(s => s[2]), ...JALUR.flatMap(j => j[2].map(t => t[4])), ...JAUH.map(j => j[2])].filter(Boolean));

/* tes kecil: semua id peta di peta rute unik, dan titik Yamanote ada 30 */
export const _uji = () => {
  const ids = [...YAMANOTE.map(s => s[2]), ...JALUR.flatMap(j => j[2].map(t => t[4])), ...JAUH.map(j => j[2])].filter(Boolean);
  return YAMANOTE.length === 30 && new Set(ids).size === ids.length;
};
