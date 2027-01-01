/* Latihan bunpou: kalimat rumpang, rumus yang dipasang ke kata kerja, kalimat tanya, dan kosakata contoh.
 * Data: data/bunpou-latih-<lv>.json (dibuat tools/bunpou-latih/build.py), kunci = posisi pola di data/bunpou-<lv>.json.
 * Dipakai detail #bunpou, Hafalan pilihan ganda, dan Silabus Harian, jadi soalnya sama di semua tempat. */
const V = "20270101a";   // naikkan setiap data/bunpou-latih-*.json berubah
const DATA = {}, _janji = {};
export const LV_LATIH = ["n5", "n4", "n3", "n2", "n1", "ir0"];
const esc = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const polos = (t) => String(t || "").replace(/\[[^\]]*\]/g, "").replace(/[\s　]/g, "");
export const ruby = (t) => esc(t).replace(/([㐀-鿿々〆ヶ]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
const acak = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KOSONG = "（　　　）";

export async function muat(lv) {
  lv = String(lv || "").toLowerCase();
  if (!LV_LATIH.includes(lv)) return null;
  if (DATA[lv]) return DATA[lv];
  return (_janji[lv] ||= fetch(`./data/bunpou-latih-${lv}.json?v=${V}`).then(r => r.ok ? r.json() : null).then(d => (d ? (DATA[lv] = d) : (delete _janji[lv], null))).catch(() => { delete _janji[lv]; return null; }));
}
export const ada = (lv, i) => (DATA[String(lv).toLowerCase()] || {})[i] || null;

/* ---------- soal rumpang ---------- */
function jadiSoal(seb, jwb, ses, arti, salah, kamus) {
  const dua = seb.includes("＿＿"), bag = jwb.split("／");
  const q = ruby(seb).replace("＿＿", KOSONG) + KOSONG + ruby(ses);
  const isi = (a) => `<b class="rp-isi">${a}</b>`;
  const penuh = dua && bag.length === 2
    ? ruby(seb).replace("＿＿", isi(ruby(bag[0]))) + isi(ruby(bag[1])) + ruby(ses)
    : ruby(seb) + isi(ruby(jwb)) + ruby(ses);
  const baca = dua && bag.length === 2 ? seb.replace("＿＿", bag[0]) + bag[1] + ses : seb + jwb + ses;
  let benar = jwb, pil = [jwb, ...acak([...new Set(salah)].filter(x => x !== jwb)).slice(0, 3)];
  // Furigana yang cuma ada di sebagian pilihan membocorkan jawaban, jadi dibuang dari semuanya.
  const tanpaFuri = (x) => /[㐀-鿿](?![㐀-鿿々〆ヶ\[])/.test(x);
  if (pil.some(x => x.includes("[")) && pil.some(tanpaFuri)) { pil = [...new Set(pil.map(polos))]; benar = polos(jwb); }
  return { q, opts: acak(pil), benar, arti, penuh, baca, kamus: kamus || "" };
}
/** Semua soal rumpang satu pola: dulu polanya sendiri, lalu bentuk kata kerjanya. */
export function soalPola(lv, i) {
  const d = ada(lv, i);
  if (!d) return [];
  return [...(d.r || []).map(s => jadiSoal(...s)), ...(d.b || []).map(s => jadiSoal(...s))].filter(s => s.opts.length >= 3);
}
export const soalBunpou = (lv, i) => { const s = soalPola(lv, i); return s.length ? s[Math.floor(Math.random() * s.length)] : null; };

/* ---------- rumpang kosakata: kata dicari di contoh kalimatnya, termasuk yang sudah berubah bentuk ---------- */
const BARIS = { う: "わいうえお", く: "かきくけこ", ぐ: "がぎぐげご", す: "さしすせそ", つ: "たちつてと", ぬ: "なにぬねの", ぶ: "ばびぶべぼ", む: "まみむめも", る: "らりるれろ" };
const bersih = (k) => polos(String(k || "").replace(/[（(［\[][^）)］\]]*[）)］\]]/g, "").split(/[／/]/)[0]).replace(/[～〜]/g, "");
export function kelasKata(x) {
  const k = bersih(x.front || x.kata), p = [].concat(x.pos || []).join(" ");
  if (/KSい/.test(p)) return "i";
  if (/KK/.test(p) || (!p && /[うくぐすつぬぶむる]$/.test(k) && /[㐀-鿿]/.test(k))) return /する$/.test(k) ? "s" : "v";
  if (!p && /い$/.test(k) && /[㐀-鿿]/.test(k)) return "i";
  return "n";
}
function cariKata(hs, kata, kelas) {   // hs = kalimat tanpa furigana → [mulai, akhir] atau null
  let i = hs.indexOf(kata);
  if (i >= 0) return [i, i + kata.length];
  if (kelas === "n" || kata.length < 2) return null;
  const akhir = kata.slice(-1), pokok = kelas === "s" ? kata.slice(0, -2) : kata.slice(0, -1);
  if (!pokok || (pokok.length < 2 && !/[㐀-鿿]/.test(pokok))) return null;
  i = hs.indexOf(pokok);
  if (i < 0) return null;
  let j = i + pokok.length; const n = hs[j] || "";
  if (kelas === "s") { if (!/[しすさせ]/.test(n)) return null; j++; }
  else if (kelas === "i") { if (!/[いくかけさ]/.test(n)) return null; j += hs.slice(j, j + 2) === "かっ" ? 2 : 1; }
  else if ((BARIS[akhir] || "").includes(n) || /[っんい]/.test(n)) j++;
  else if (akhir !== "る" || !/[まてたなよられさずろ、。]/.test(n)) return null;
  return [i, j];
}
function potongRuby(jp, a, b) {   // potong kalimat ber-[furigana] menurut posisi huruf tanpa furigana
  const t = []; const re = /([㐀-鿿々〆ヶ]+)\[([^\]]+)\]|[^\s　]/g; let m, p = 0;
  while ((m = re.exec(jp))) { const s = m[1] || m[0]; t.push({ s, r: m[2] || "", a: p, b: p + s.length }); p += s.length; }
  const tulis = (x, y) => t.map(o => {
    if (o.b <= x || o.a >= y) return "";
    const s = o.s.slice(Math.max(0, x - o.a), y - o.a);
    return o.r && s === o.s ? `${s}[${o.r}]` : s;
  }).join("");
  return [tulis(0, a), tulis(a, b), tulis(b, p)];
}
/** it: {front/kata, contoh, ac, pos}; kolam: kata lain untuk pengecoh. null = tidak bisa dijadikan rumpang. */
export function soalKosakata(it, kolam) {
  const kata = bersih(it.front || it.kata), jp = it.contoh || "", arti = it.ac || it.arti_contoh || "";
  if (!kata || !jp || !arti || /[：:]/.test(jp)) return null;
  const kelas = kelasKata(it), hs = polos(jp), r = cariKata(hs, kata, kelas);
  if (!r || hs.length <= r[1] - r[0] + 2) return null;
  const [seb, isi, ses] = potongRuby(jp, r[0], r[1]);
  const artiKu = String(it.back || it.arti || "").toLowerCase(), ku = new Set(artiKu.split(/[;,/]/).map(s => s.trim()));
  const cocok = (x) => { const k = bersih(x.front || x.kata); return k && k !== kata && !hs.includes(k) && !String(x.back || x.arti || "").toLowerCase().split(/[;,/]/).some(s => ku.has(s.trim())); };
  const sama = [], lain = new Set();
  for (const x of acak(kolam)) { if (!cocok(x) || kelasKata(x) !== kelas) continue; const k = bersih(x.front || x.kata); if (!lain.has(k)) { lain.add(k); sama.push(k); } if (sama.length >= 3) break; }
  if (sama.length < 3) return null;
  const ubah = polos(isi) !== kata;
  return { q: ruby(seb) + KOSONG + ruby(ses), opts: acak([kata, ...sama]), benar: kata, arti, penuh: ruby(seb) + `<b class="rp-isi">${ruby(isi)}</b>` + ruby(ses), baca: seb + isi + ses, ubah };
}

/* ---------- tampilan di detail bunpou ---------- */
const NOTASI = [["KKます (buang ます)", "kata kerja bentuk ます, ます-nya dibuang: 書きます → 書き"], ["KKない (buang い)", "bentuk ない, い-nya dibuang: 書かない → 書かな"], ["KK potensial", "bentuk bisa: 書ける"], ["KK pasif", "bentuk di-: 書かれる"], ["KK biasa", "bentuk biasa: 書く / 書かない / 書いた / 書かなかった"],
  ["KKて", "kata kerja bentuk て: 書いて"], ["KKた", "bentuk lampau: 書いた"], ["KKない", "bentuk negatif: 書かない"], ["KKば", "bentuk ば (kalau): 書けば"], ["KKよう", "bentuk ajakan: 書こう"], ["KKる", "bentuk kamus: 書く"], ["KKます", "bentuk sopan: 書きます"],
  ["KSい", "kata sifat い: 高い"], ["KSな", "kata sifat な: 静か"], ["KS", "kata sifat"], ["KB", "kata benda: 本"], ["Kata tanya", "何・だれ・どこ・いつ・どう …"]];
/** Keterangan singkatan (KKて, KB, …) yang memang muncul di pola/rumus ini. */
export function notasiHtml(it) {
  let t = polos([it.pola, ...(Array.isArray(it.rumus) ? it.rumus : [])].join(" ｜ ")); const out = [];
  for (const [k, a] of NOTASI) { const c = k.replace(/\s/g, ""); if (t.includes(c)) { out.push(`<span class="bl-not"><b>${esc(k)}</b> ${esc(a)}</span>`); t = t.split(c).join(""); } }
  return out.length ? `<div class="bl-notasi">${out.join("")}</div>` : "";
}
const sek = (h, isi) => `<div class="bp-sec"><div class="bp-h">${h}</div>${isi}</div>`;
export function tabelHtml(lv, i) {
  const t = (ada(lv, i) || {}).t; if (!t) return "";
  return sek("Rumus dipasang ke kata kerja", t.map(([r, b]) => `<div class="bl-tabel"><div class="bl-rumus">${ruby(r)}</div><div class="bl-baris">${b.map(([a, c]) => `<div><span>${ruby(a)}</span><i>→</i><b>${ruby(c)}</b></div>`).join("")}</div></div>`).join(""));
}
export function tanyaHtml(lv, i) {
  const q = (ada(lv, i) || {}).q; if (!q) return "";
  return sek("Jadikan kalimat tanya", q.map(([a, b, c]) => `<div class="bl-tanya"><div>${ruby(a)}</div><div class="bl-jadi"><i>→</i> <b>${ruby(b)}</b> <button class="say-mini" title="Dengarkan" data-say="${esc(b)}" data-role="bunpou-contoh" onclick="SV.btn(this)">🔊</button></div><small>${esc(c)}</small></div>`).join(""));
}
export function kosakataHtml(lv, i) {
  const k = (ada(lv, i) || {}).k; if (!k) return "";
  return sek("Kosakata di contoh", `<div class="bl-kosa">${k.map(([w, r, a]) => `<div><b>${r && /[㐀-鿿]/.test(w) ? `<ruby>${esc(w)}<rt>${esc(r)}</rt></ruby>` : esc(w)}</b><span>${esc(a)}</span></div>`).join("")}</div>`);
}
/** Latihan langsung di detail: satu soal tampil, ketuk jawaban, lalu lanjut. */
let _L = null;
export function latihanHtml(lv, i) {
  const s = acak(soalPola(lv, i)); if (!s.length) return "";
  _L = { s, n: 0 };
  return sek("Latihan: isi kalimat rumpang", `<div id="bl-latih">${soalHtml()}</div>`);
}
function soalHtml(pilih) {
  const s = _L.s[_L.n], sudah = pilih !== undefined;
  return `<div class="rp-q">${sudah ? s.penuh : s.q}</div><div class="rp-arti">${esc(s.arti)}</div>${s.kamus ? `<div class="rp-ket">Pilih bentuk yang benar dari ${ruby(s.kamus)}</div>` : ""}
    <div class="bl-ops">${s.opts.map((o, j) => `<button class="opsi ${sudah ? (o === s.benar ? "opsi-ok" : j === pilih ? "opsi-bad" : "") : ""}" ${sudah ? "disabled" : ""} onclick="BL.jawab(${j})">${ruby(o).replace("／", " … ")}</button>`).join("")}</div>
    ${sudah ? `<div class="bl-hasil"><span>${s.opts[pilih] === s.benar ? "✓ Benar" : `✗ Jawabannya ${ruby(s.benar).replace("／", " … ")}`}</span> ${_L.s.length > 1 ? `<button class="btn sm" onclick="BL.lanjut()">${_L.n + 1 < _L.s.length ? "Soal berikutnya" : "Ulang dari awal"}</button>` : ""}</div>` : ""}`;
}
const pasang = (h) => { const e = document.getElementById("bl-latih"); if (e) e.innerHTML = h; };
export const jawab = (j) => { if (!_L) return; window.Musik?.sfx(_L.s[_L.n].opts[j] === _L.s[_L.n].benar ? "benar" : "salah"); pasang(soalHtml(j)); };
export const lanjut = () => { if (!_L) return; _L.n = (_L.n + 1) % _L.s.length; if (!_L.n) _L.s = acak(_L.s).map(s => ({ ...s, opts: acak(s.opts) })); pasang(soalHtml()); };
export const tampilJawab = (o) => ruby(o).replace("／", " … ");

if (typeof window !== "undefined") window.BL = { muat, ada, soalPola, soalBunpou, soalKosakata, notasiHtml, tabelHtml, tanyaHtml, kosakataHtml, latihanHtml, jawab, lanjut, tampilJawab, ruby };
