/* =====================================================================
 * JFT-Basic (A2) — Kurikulum Shirose 50 bab (satu jalur: bab 1–25 A1, bab 26–50 A2).
 * Ujian gaya CBT Shirose (intro paket → timer → nomor soal → kunci setelah kumpul).
 *  - 10 blok bab (1–5, 6–10, … 46–50) × 3 paket (kotoba + kanji + bunpou dari bab itu).
 *  - Tes per bab, per 5 bab, dan bab 1–50 (Kotoba/Kanji/Bunpou/Hyougen/Full) + Simulasi Penuh format JFT-Basic (5 paket, paket 5 = ulangan paket 1).
 * Kunci level internal tetap "ir0" (dipakai akses, XP, dan riwayat); tampilannya "JFT-Basic · 50 Bab".
 * Skor 10–250 pada simulasi adalah ESTIMASI latihan (bukan skor resmi Japan Foundation).
 * Data: ./data/{kosakata,kanji,bunpou}-ir0.json, ./data/jft/tema.json, ./data/jft/bank.json
 * Materi (tema, penjelasan, contoh kalimat, urutan kanji) disusun oleh Shirose Nihongo — lihat docs/kurikulum-50.
 * TRYOUT (模擬試験): paket tetap orisinal di data/jft/tryout.json (50 soal · 60 menit · 4 bagian). Latihan: soal isian dari data/jft/isi.json. Kunci & pembahasan baru tampil setelah dikumpulkan; istilahnya bisa diketuk (jft-istilah.js).
 * Route: #jft, #jft-ujian, #jft-tryout, #jft-paket/{b0p0|sim0|try0}, #jft-tes, #jft-hasil
 * ===================================================================== */
import { adegan, tebakAdegan } from "./jft-adegan.js?v=20261201a";
import { tautkanIstilah } from "./jft-istilah.js?v=20261212i";
const S = () => window.__SHIROSE_STATE || window.state || {};
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rb = (s) => esc(s).replace(/([一-鿿々]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>").replace(/\[([^\]]+)\]/g, "");
const nl = (s) => esc(s).replace(/\n/g, "<br>");
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const uid = () => S().user?.uid || "guest";
/* "50": kurikulum 50 bab — riwayat lama (3 level) sengaja tidak dibawa. */
const HIS_KEY = () => `shirose-jft-hasil50:${uid()}`;
const BEST_KEY = () => `shirose-jft-best50:${uid()}`;
const REV_KEY = (t) => `shirose-jft-rev50:${uid()}:${t}`;
const SESI_KEY = () => `shirose-jft-sesi50:${uid()}`;

const LV = { ir0: { nama: "JFT-Basic", jp: "学習", ke: "A2" } };
const N_BAB = 50;
const BLOK = Array.from({ length: 10 }, (_, i) => [i * 5 + 1, i * 5 + 5]);
const SEK = {
  vocab:     { nama: "Script & Vocabulary", jp: "文字・語彙", n: 12 },
  conv:      { nama: "Conversation & Expression", jp: "会話・表現", n: 14 },
  listening: { nama: "Listening Comprehension", jp: "聴解", n: 12 },
  reading:   { nama: "Reading Comprehension", jp: "読解", n: 12 },
  kotoba:    { nama: "Kotoba", jp: "語彙", n: 8 },
  choukai:   { nama: "Choukai", jp: "聴解", n: 5 },
  kanji:     { nama: "Kanji", jp: "漢字", n: 6 },
  bunpou:    { nama: "Bunpou", jp: "文法", n: 6 },
  hyougen:   { nama: "Hyougen", jp: "表現", n: 3 },
};
const URUT = ["vocab", "conv", "listening", "reading"];

/* ---------- acak berbenih (paket tetap sama tiap dibuka) ---------- */
let rng = Math.random;
function setSeed(str) { let h = 1779033703 ^ String(str).length; for (const c of String(str)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); } let a = h >>> 0; rng = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const unseed = () => { rng = Math.random; };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const hasKanji = (s) => /[一-鿿]/.test(s);
const pendek = (a) => { let t = String(a).replace(/^\d+\.\s*/, "").split(/[;；(（]/)[0].trim(); if (!t) t = String(a).replace(/[（(][^()（）]*[)）]/g, "").split(/[;；]/)[0].trim() || String(a);   // arti yang diawali kurung: "(angin) bertiup"
  if (t.length > 40) t = t.slice(0, 40) + "…"; return t; };
function penjelasanHtml(x) {
  const p = x.penjelasan; if (!p) return "";
  return `<div class="jft-jelas" style="margin-top:8px;text-align:left">${(p.opsi || []).map((o, i) => `<div style="margin-top:6px"><b>${i === x.a ? "✅" : "✖"} ${"ABCD"[i]}. ${rb(o.teks)}</b><br><small>Arti: ${esc(o.arti)}${o.pakai ? `<br>Pemakaian: ${esc(o.pakai)}` : ""}<br>${esc(o.kenapa)}</small></div>`).join("")}${p.terjemahan ? `<div style="margin-top:8px"><b>Terjemahan:</b> ${nl(p.terjemahan)}</div>` : ""}</div>`;
}
function withOpts(q, opts, ans, extra) { const idx = shuffle(opts.map((o, i) => i)); return { ...extra, q, o: idx.map(i => opts[i]), a: idx.indexOf(ans) }; }

/* ---------- data ---------- */
const _cache = {};
const DATA_V = "20261215a";   // naikkan setiap data/jft/*.json berubah, supaya cache browser/CDN tidak menyajikan soal lama
async function dat(url) { if (!_cache[url]) { try { _cache[url] = await (await fetch(url + (url.includes("?") ? "&" : "?") + "v=" + DATA_V)).json(); } catch (e) { _cache[url] = []; } } return _cache[url]; }
const bank = () => dat("./data/jft/bank.json");
const tryoutD = async () => { const d = await dat("./data/jft/tryout.json"); return d && d.paket ? d : { paket: [] }; };
/* Daftar paket tanpa soal (data/jft/tryout-index.json, dibuat tools/build-tryout-index.mjs) — hub & daftar Tryout tidak perlu
   mengunduh tryout.json 6 MB. Kalau indeks gagal dimuat, jatuh ke tryout.json lengkap. */
const tryoutIdx = async () => { const d = await dat("./data/jft/tryout-index.json"); return d && Array.isArray(d.paket) && d.paket.length ? d : tryoutD(); };
/* Satu paket (data/jft/tryout/p{i}.json, dibangun dari tryout.json) — diunduh hanya saat ujian paket itu dimulai.
   File tidak ada / gagal → jatuh ke tryout.json lengkap. */
const paketD = async (i) => { const d = await dat(`./data/jft/tryout/p${i}.json`); return d && Array.isArray(d.soal) ? d : (await tryoutD()).paket[i]; };
/* Paket hyougen (hyo-*) untuk tes per bab: ±160 KB, bukan 6 MB. Urutan sama dengan tryout.json. */
const hyoD = async () => { const ix = (await tryoutIdx()).paket.map((p, i) => String(p.id).startsWith("hyo-") ? i : -1).filter(i => i >= 0); return (await Promise.all(ix.map(paketD))).filter(Boolean); };
const isiD = async () => { const d = await dat("./data/jft/isi.json"); return d && !Array.isArray(d) ? d : {}; };
/* soal isian: normalisasi (spasi, huruf lebar, kapital) lalu cocok ke kunci / alternatif */
const normIsi = (t) => String(t ?? "").normalize("NFKC").replace(/[\s　]+/g, "").toLowerCase();
const adaJawab = (q, u) => q.tipe === "isi" ? normIsi(u) !== "" : u != null;
const bener = (q, u) => q.tipe === "isi" ? (normIsi(u) !== "" && [q.a, ...(q.alt || [])].some(k => normIsi(k) === normIsi(u))) : u === q.a;
const tampilKunci = (q) => q.tipe === "isi" ? esc(q.a) : `${"ABCD"[q.a]}. ${fmtOpt(q.o[q.a])}`;
const tampilJwb = (q, u) => !adaJawab(q, u) ? "—" : q.tipe === "isi" ? esc(u) : `${"ABCD"[u]}. ${fmtOpt(q.o[u])}`;
/* foto kosakata untuk soal Renshuu (peta kata → file di data/jft/gambar/) */
const fotoD = async () => { const m = await dat("./data/jft/gambar_kata.json"); return Array.isArray(m) ? {} : m; };
const denganFoto = (q, F, w) => F[w.kata] ? { ...q, emo: "", img: `data/jft/gambar/${F[w.kata]}.webp` } : q;
const gambarD = async () => { const g = await dat("./data/jft/gambar.json"); return Array.isArray(g) ? { w: {}, k: {} } : g; };
const choukaiPool = async (pk) => { const d = await dat(`./choukai/paket/n5-p${pk}.json`); return (d && d.sections && d.sections[0] && d.sections[0].items) || []; };
const CK_PK = { ir0: 901, sim: 904 };
/* Choukai latihan: tiga kumpulan lama (901–903) digabung berurutan lalu dibagi ke 10 blok × 3 paket. */
let _ckGab = null;
const choukaiBab = async () => _ckGab || (_ckGab = (async () => { const a = [...await choukaiPool(901), ...await choukaiPool(902), ...await choukaiPool(903)]; return a.map((it, i) => ({ ...it, blok: Math.floor(i * BLOK.length / a.length), p: i % 3 })); })());
const ADA_EMO = (o) => /^[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u.test(o);
const SOLO_EMO = (o) => !/[\u3040-\u30ff\u4e00-\u9fffA-Za-z]/.test(o);
const emoPic = (e) => `pic:${e}`;
const KT = [["食","🍽️"],["飲","🥤"],["買","🛍️"],["行","🚶"],["電車","🚃"],["駅","🚉"],["電話","📞"],["会社","🏢"],["仕事","💼"],["学校","🏫"],["勉強","📖"],["病院","🏥"],["薬","💊"],["雨","🌧️"],["天気","⛅"],["時間","⏰"],["お金","💴"],["円","💴"],["家","🏠"],["部屋","🛏️"],["料理","🍳"],["旅行","🧳"],["写真","📷"],["音楽","🎵"],["スポーツ","⚽"],["映画","🎬"],["友","🧑‍🤝‍🧑"],["家族","👪"],["誕生日","🎂"],["バス","🚌"],["車","🚗"],["自転車","🚲"],["店","🏪"],["レストラン","🍴"],["荷物","📦"],["手紙","✉️"],["メール","📧"],["パソコン","💻"],["本","📚"],["花","🌸"],["山","⛰️"],["海","🌊"],["犬","🐶"],["猫","🐱"]];
function sceneEmoji(text, G, def) {
  const t = String(text || "").replace(/\[[^\]]*\]/g, "");
  const ks = Object.keys((G && G.w) || {}).filter(k => k.length > 1 && t.includes(k)).sort((a, b) => b.length - a.length);
  if (ks.length) return G.w[ks[0]];
  for (const [k, e] of KT) if (t.includes(k)) return e;
  return def;
}
function ckSoal(it, sec, G) {
  const dlg = it.script.filter(l => l.s !== "N").map(l => l.t).join("\n");
  const q = it.qs[0];
  return { sec, q: q.q, o: it.opts, a: q.ans, n: it.exp, audio: it.audio, say: [it.set + q.q, ...it.dialog.map(l => (l.s.startsWith("M") ? "男：" : "女：") + l.t), q.q].join("\n"), cid: it.id, emo: (G ? sceneEmoji(it.set + it.dialog.map(l => l.t).join(""), G, "🎧") : "🎧") };
}
const kosOf = (l) => dat(`./data/kosakata-${l}.json`);
const kanjiOf = (l) => dat(`./data/kanji-${l}.json`);
const bunOf = (l) => dat(`./data/bunpou-${l}.json`);
const katabersih = (w) => w.kata && w.kana && w.arti && w.kata.length <= 8 && !/[～〜（）()／]/.test(w.kata) && !w.kana.includes("／") && !/(です|ます|ました|ません|ですか|ください)$/.test(w.kata) && !/[。、]/.test(w.kata);

const polos = (t) => String(t ?? "").replace(/\[[^\]]*\]/g, "");
/** ambil n jawaban salah yang teksnya beda dari kunci dan beda satu sama lain */
function pengecoh(pool, kunci, f, n = 3) {
  const out = [], ada = new Set([String(kunci)]);
  for (const x of shuffle(pool)) { const t = f(x); if (!t || ada.has(String(t))) continue; ada.add(String(t)); out.push(t); if (out.length === n) break; }
  return out;
}
function soalPolaArti(b, semua) {
  return withOpts(b.pola, [b.arti, ...pengecoh(semua.filter(x => x.pola !== b.pola), b.arti, x => x.arti)], 0, { sec: "bunpou", pre: "Arti / fungsi pola ini…", n: `${polos(b.pola)} = ${b.arti}. ${b.penjelasan}` });
}

/* ---------- pembuat soal: tes per bab & full (kotoba / kanji / bunpou / hyougen / full) ----------
 * kode u{bab}-{jenis} (bab 0 = full bab 1–50) dan r{blok}-{jenis} (blok 0..9 = bab 1–5, …, 46–50). Jenis: k kotoba, j kanji, b bunpou, h hyougen, f full. */
const TES_JENIS = { k: ["kotoba"], j: ["kanji"], b: ["bunpou"], h: ["hyougen"], c: ["choukai"], d: ["reading"], f: ["kotoba", "kanji", "bunpou", "hyougen"] };
const TES_NAMA = { k: "Kotoba", j: "Kanji", b: "Bunpou", h: "Hyougen", c: "Choukai", d: "Dokkai", f: "Full" };
const JENIS_BAB = ["k", "j", "b", "h", "f"];                    // tes satu bab
const JENIS_BLOK = ["k", "j", "b", "h", "c", "d", "f"];          // tes per 5 bab (Choukai & Dokkai belum punya label per bab)
/* Test Full per kategori: 3 paket tetap, ±12 soal per bagian seperti format JFT-Basic, 15 menit (60 menit : 4 bagian). */
const PENUH = { k: "Kotoba", j: "Kanji", b: "Bunpou", h: "Hyougen" };
const N_PENUH = 12, MENIT_PENUH = 15;
/* cakupan "bab": angka 1–50 = satu bab, 0 = bab 1–50, "r0".."r9" = blok 5 bab */
const satuBab = (c) => typeof c === "number" && c > 0;
const rentangTes = (c) => satuBab(c) ? [c, c] : c === 0 ? [1, N_BAB] : BLOK[+String(c)[1]];
const labelTes = (c) => { const [a, b] = rentangTes(c); return a === b ? `Bab ${a}` : `Bab ${a}–${b}`; };
const diCakupan = (arr, c) => { const [a, b] = rentangTes(c); return arr.filter(x => x.bab >= a && x.bab <= b); };
const JUMLAH = {   // [satu bab, blok 5 bab, bab 1–50]
  satu: { kotoba: [15, 20, 30], kanji: [15, 20, 25], bunpou: [12, 20, 30], hyougen: [3, 18, 18] },
  full: { kotoba: [8, 12, 15], kanji: [6, 10, 10], bunpou: [6, 10, 15], hyougen: [3, 6, 10] },
};
const jumlahTes = (c, jenis, sek) => JUMLAH[jenis === "f" ? "full" : "satu"][sek][satuBab(c) ? 0 : c === 0 ? 2 : 1];
/** ambil n item bergiliran antar kelompok (merata per bab / per tipe soal) */
function giliran(kelompok, n) {
  const g = kelompok.map(a => shuffle(a)).filter(a => a.length), out = [];
  while (out.length < n && g.some(a => a.length)) for (const a of g) if (a.length && out.length < n) out.push(a.shift());
  return out;
}
const perBab = (arr) => Object.values(arr.reduce((m, x) => ((m[x.bab] = m[x.bab] || []).push(x), m), {}));
async function tesKotoba(lv, bab, n) {
  const semua = (await kosOf(lv)).filter(katabersih);
  const dlm = diCakupan(semua, bab);
  const kata = giliran(satuBab(bab) ? [dlm] : shuffle(perBab(dlm)), n);
  const F = await fotoD();
  const salah = (w, kunci, f, syarat = () => true) => { let s = pengecoh(dlm.filter(x => x.kata !== w.kata && x.kana !== w.kana && pendek(x.arti) !== pendek(w.arti) && syarat(x)), kunci, f); if (s.length < 3) s = pengecoh(semua.filter(x => x.kana !== w.kana && pendek(x.arti) !== pendek(w.arti) && syarat(x)), kunci, f); return s; };
  return kata.map((w, i) => denganFoto((() => {
    const cat = { sec: "kotoba", bab: w.bab, n: `${w.kata}（${w.kana}）= ${pendek(w.arti)}` };
    const t = i % 3;
    if (t === 1) return withOpts(`Bahasa Jepangnya “${pendek(w.arti)}” adalah…`, [w.kata, ...salah(w, w.kata, x => x.kata)], 0, cat);
    if (t === 2 && hasKanji(w.kata)) return withOpts(`「${w.kata}」 cara bacanya…`, [w.kana, ...salah(w, w.kana, x => x.kana, x => hasKanji(x.kata))], 0, cat);
    return withOpts(`「${w.kata}」 artinya…`, [pendek(w.arti), ...salah(w, pendek(w.arti), x => pendek(x.arti))], 0, cat);
  })(), F, w));
}
async function tesKanji(lv, bab, n) {
  const semua = await kanjiOf(lv), G = await gambarD();
  const dlm = diCakupan(semua, bab);
  const longgar = !satuBab(bab) && dlm.length >= n * 1.5;   // kanji cukup banyak: tiap jenis soal bisa pakai kanji berbeda
  const pilihK = !longgar ? dlm : giliran(shuffle(perBab(dlm)), n);
  const arti = [], baca = [], tulis = [], pernah = new Set();
  pilihK.forEach(k => {
    // kurikulum 50 bab: kartu kanji = kata berkanji (新しい, 学生, …) — yang diuji arti & bacaan katanya, bukan on/kun
    const info = k.kata ? `${k.k}（${k.kana}）= ${pendek(k.a)}` : `${k.k}: ${pendek(k.a)} (On: ${k.on || "-"}; Kun: ${k.kun || "-"})`;
    const beda = semua.filter(x => x.k !== k.k && pendek(x.a) !== pendek(k.a));
    const label = k.kata ? "" : "Kanji ";
    arti.push(withOpts(`${label}「${k.k}」 artinya…`, [pendek(k.a), ...pengecoh(beda, pendek(k.a), x => pendek(x.a))], 0, { sec: "kanji", bab: k.bab, emo: G.k[k.k] || "", n: info }));
    if (!pernah.has("a:" + pendek(k.a))) pernah.add("a:" + pendek(k.a)), tulis.push(withOpts(k.kata ? `Tulisan kanji untuk “${pendek(k.a)}” adalah…` : `Kanji yang artinya “${pendek(k.a)}” adalah…`, [k.k, ...pengecoh(beda, k.k, x => x.k)], 0, { sec: "kanji", bab: k.bab, n: info }));
    if (k.kata) {
      if (k.kana && !pernah.has(k.k)) {
        pernah.add(k.k);
        const lain = semua.filter(x => x.kana && x.kana !== k.kana);
        baca.push(withOpts(`「${k.k}」 cara bacanya…`, [k.kana, ...pengecoh(lain, k.kana, y => y.kana)], 0, { sec: "kanji", bab: k.bab, n: info }));
      }
      return;
    }
    (k.c || []).filter(c => c.c && c.r && hasKanji(c.c) && !pernah.has(c.c)).slice(0, longgar ? 1 : 3).forEach(c => {
      pernah.add(c.c); const r = c.r.replace(/\s/g, "");
      const lain = semua.flatMap(x => x.c || []).filter(y => y.r && y.c !== c.c);
      baca.push(withOpts(`「${c.c}」 cara bacanya…`, [r, ...pengecoh(lain, r, y => y.r.replace(/\s/g, ""))], 0, { sec: "kanji", bab: k.bab, n: `${c.c} = ${c.r} (${pendek(c.a)})` }));
    });
  });
  // soal "artinya" dan "kanji yang artinya" untuk kanji yang sama saling membocorkan: untuk tes besar pakai kanji berbeda
  if (longgar) return giliran([arti.filter((_, i) => i % 2 === 0), baca, tulis.filter((_, i) => i % 2 === 1)], n);
  return giliran([baca, arti, tulis], n);
}
async function tesBunpou(lv, bab, n) {
  const semua = await bunOf(lv);
  const dlm = diCakupan(semua, bab);
  const longgar = !satuBab(bab) && dlm.length >= n * 1.5;
  const pilihB = !longgar ? dlm : giliran(shuffle(perBab(dlm)), n);
  const kalimat = (b, c, a) => withOpts(c, [a, ...pengecoh(semua.filter(x => x !== b), a, x => x.arti_contoh)], 0, { sec: "bunpou", bab: b.bab, pre: "Arti kalimat ini…", n: `${polos(c)} = ${a} (pola ${polos(b.pola)}: ${b.arti})` });
  const A = [], B = [], C = [];
  pilihB.forEach(b => {
    if (b.contoh && b.arti_contoh) A.push(kalimat(b, b.contoh, b.arti_contoh));
    B.push({ ...soalPolaArti(b, semua), bab: b.bab });
    (b.contoh_lain || []).forEach(x => { const c = x.jp || x.contoh, a = x.id || x.arti || x.arti_contoh; if (c && a) C.push(kalimat(b, c, a)); });
  });
  if (longgar) return giliran([A.filter((_, i) => i % 2 === 0), B.filter((_, i) => i % 2 === 1)], n);
  return giliran([A, B, C], n);
}
/* Soal hyougen lama berlabel 3 level × bab 1–18; dipetakan ke bab 1–25 / 26–38 / 39–50. */
const PETA_HYO = { ir0: [0, 25], ir1: [25, 13], ir2: [38, 12] };
const babHyougen = (q) => { const m = PETA_HYO[q.lv]; if (!m || !q.bab) return null; return { ...q, lv: "ir0", bab: m[0] + Math.max(1, Math.ceil(q.bab * m[1] / 18)) }; };
async function tesHyougen(lv, bab, n) {
  const qs = (await hyoD()).flatMap(p => p.soal || []).map(babHyougen).filter(Boolean);
  let dlm = diCakupan(qs, bab);
  if (satuBab(bab) && dlm.length < n) dlm = diCakupan(qs, "r" + Math.floor((bab - 1) / 5));   // soal hyougen belum ada di tiap bab: pakai blok 5 bab-nya
  return giliran(satuBab(bab) ? [dlm] : shuffle(perBab(dlm)), n).map(q => {
    const urut = shuffle(q.o.map((_, i) => i));
    return { ...q, sec: "hyougen", o: urut.map(i => q.o[i]), a: urut.indexOf(q.a), penjelasan: q.penjelasan ? { ...q.penjelasan, opsi: urut.map(i => q.penjelasan.opsi[i]) } : null };
  });
}
async function tesChoukai(lv, bab) {
  const G = await gambarD();
  const blok = +String(bab)[1];
  return (await choukaiBab()).filter(it => it.blok === blok).map(it => ckSoal(it, "choukai", G));
}
/* Bacaan di bank belum berlabel bab: semua kumpulan digabung lalu dibagi rata ke 10 blok. */
const bacaanBab = async () => Object.values((await bank()).bab || {}).flat(2);
async function tesDokkai(lv, bab) {
  const teks = await bacaanBab();
  const b = +String(bab)[1], nb = BLOK.length;
  return teks.slice(Math.floor(b * teks.length / nb), Math.floor((b + 1) * teks.length / nb))
    .flatMap((t, pid) => t.qs.map(x => ({ sec: "reading", pid, fl: t.fl, q: x.q, o: x.o.slice(), a: x.a, n: x.n })));
}
const _penuhCache = {};
/** Full 1–3 satu kategori: satu kumpulan berbenih dari bab 1–50, dibuang yang kembar, lalu dipotong tiga. */
export async function paketPenuh(lv, jenis, ke) {
  const kunci = `${lv}|${jenis}`;
  if (!_penuhCache[kunci]) {
    const sek = TES_JENIS[jenis][0];
    const buat = { kotoba: tesKotoba, kanji: tesKanji, bunpou: tesBunpou, hyougen: tesHyougen };
    await Promise.all([kosOf(lv), kanjiOf(lv), bunOf(lv), gambarD(), hyoD(), fotoD()]);
    setSeed(`penuh|${kunci}`);
    const semua = await buat[sek](lv, 0, N_PENUH * 3 + (sek === "hyougen" ? 12 : 8));
    unseed();
    const ada = new Set();
    _penuhCache[kunci] = semua.filter(q => { const k = `${q.pre || ""}|${q.q}|${q.o[q.a]}`; if (ada.has(k)) return false; ada.add(k); return true; });
  }
  return _penuhCache[kunci].slice((ke - 1) * N_PENUH, ke * N_PENUH).map(x => ({ ...x }));
}
const _tesCache = {};
export async function paketTes(lv, bab, jenis) {
  const kunci = `${lv}|${typeof bab === "number" ? "u" + bab : bab}|${jenis}`;
  if (jenis === "c" || jenis === "d") return satuBab(bab) || bab === 0 ? [] : (jenis === "c" ? tesChoukai : tesDokkai)(lv, bab);
  if (!_tesCache[kunci]) {
    const buat = { kotoba: tesKotoba, kanji: tesKanji, bunpou: tesBunpou, hyougen: tesHyougen };
    await Promise.all([kosOf(lv), kanjiOf(lv), bunOf(lv), gambarD(), hyoD(), fotoD()]);   // muat dulu supaya acakan berbenih tidak terputus
    const out = [];
    for (const sek of TES_JENIS[jenis]) { setSeed(`${kunci}|${sek}`); out.push(...await buat[sek](lv, bab, jumlahTes(bab, jenis, sek))); }
    unseed(); _tesCache[kunci] = out;
  }
  return _tesCache[kunci].map(x => ({ ...x }));
}
const menitTes = (n) => Math.max(5, Math.ceil(n * 0.8 / 5) * 5);

/* ---------- pembuat soal: paket bab ---------- */
async function paketBab(lv, blok, p) {
  const [lo, hi] = BLOK[blok];
  const semua = (await kosOf(lv)).filter(katabersih);
  const dlm = (x) => x.bab >= lo && x.bab <= hi;
  setSeed(`${lv}|${blok}|pool`);
  const kosPool = shuffle(semua.filter(dlm)).filter((_, i) => i % 3 === p);
  const kjAll = (await kanjiOf(lv));
  const kjPool = shuffle(kjAll.filter(dlm)).filter((_, i) => i % 3 === p);
  const bnAll = await bunOf(lv);
  const bnPool = bnAll.filter(dlm).filter((_, i) => i % 3 === p);
  setSeed(`${lv}|${blok}|${p}|soal`);
  const out = [];
  // kotoba (8): 4 arti, 2 baca, 2 tulis-kanji
  const kosKj = kosPool.filter(w => hasKanji(w.kata)), kosAll = semua.filter(w => hasKanji(w.kata));
  const dipakai = new Set();
  const ambil = (arr) => { const w = arr.find(x => !dipakai.has(x.kata)); if (w) dipakai.add(w.kata); return w; };
  const G = await gambarD(), F = await fotoD();
  const adaG = (w) => G.w[w.kata] || G.w[w.kata.replace(/^お/, "")];
  const gAll = semua.filter(adaG);
  const gPool = kosPool.filter(adaG);
  const foto = (q, w) => denganFoto(q, F, w);
  const tipeKos = ["gA", "gB", "gA", "gB", "gA", "gB", "gA", "kanji"];
  tipeKos.forEach(t => {
    if (t === "gA" || t === "gB") {
      const w = ambil(gPool.length ? gPool : gAll.filter(x => !dipakai.has(x.kata)).slice(0, 40)) || ambil(gAll); if (!w) return;
      const e = adaG(w);
      const lain = pick(gAll.filter(x => adaG(x) !== e), 3);
      if (t === "gA") out.push(denganFoto(withOpts("Gambar ini disebut apa dalam bahasa Jepang?", [w.kata, ...lain.map(x => x.kata)], 0, { sec: "kotoba", emo: e, n: `${e} = ${w.kata}（${w.kana}）${pendek(w.arti)}` }), F, w));
      else out.push(withOpts(`「${w.kata}」 yang mana?`, [emoPic(e), ...lain.map(x => emoPic(adaG(x)))], 0, { sec: "kotoba", n: `${w.kata}（${w.kana}）= ${e} ${pendek(w.arti)}` }));
      return;
    }
    if (t === "arti") { const w = ambil(kosPool); if (!w) return; const salah = pick(semua.filter(x => pendek(x.arti) !== pendek(w.arti)), 3); out.push(foto(withOpts(`「${w.kata}」 artinya…`, [pendek(w.arti), ...salah.map(x => pendek(x.arti))], 0, { sec: "kotoba", n: `${w.kata}（${w.kana}）= ${pendek(w.arti)}` }), w)); }
    else if (t === "baca") { const w = ambil(kosKj) || ambil(kosPool); if (!w) return; const base = kosAll.length > 6 ? kosAll : semua; const salah = pick(base.filter(x => x.kana !== w.kana), 3); out.push(foto(withOpts(`「${w.kata}」 cara bacanya…`, [w.kana, ...salah.map(x => x.kana)], 0, { sec: "kotoba", n: `${w.kata} dibaca ${w.kana} (${pendek(w.arti)})` }), w)); }
    else { const w = ambil(kosKj) || ambil(kosPool); if (!w) return; const base = kosAll.length > 6 ? kosAll : semua; const salah = pick(base.filter(x => x.kata !== w.kata), 3); out.push(foto(withOpts(`「${w.kana}」 ditulis dengan…`, [w.kata, ...salah.map(x => x.kata)], 0, { sec: "kotoba", n: `${w.kana} = ${w.kata} (${pendek(w.arti)})` }), w)); }
  });
  // kanji (6): arti & baca kata gabungan
  const kjG = kjAll.filter(x => G.k[x.k]);
  kjPool.slice(0, 6).forEach((k, i) => {
    const c = k.kata ? { k: k.k, r: k.kana, a: k.a } : (k.c || []).find(x => x.k && x.r && hasKanji(x.k));
    if (i % 3 === 0 && (G.k[k.k] || kjG.length > 4)) {
      const kk = G.k[k.k] ? k : kjG[Math.floor(rng() * kjG.length)]; const e = G.k[kk.k];
      const lain = pick(kjG.filter(x => G.k[x.k] !== e), 3);
      out.push(withOpts(`${kk.kata ? "" : "Kanji "}「${kk.k}」 — gambar yang mana?`, [emoPic(e), ...lain.map(x => emoPic(G.k[x.k]))], 0, { sec: "kanji", n: `${kk.k} = ${e} ${pendek(kk.a)}` }));
    } else if (i % 2 === 1 && c) {
      const salah = pick([...new Set(kjAll.flatMap(x => x.kata ? (x.kana ? [x.kana] : []) : (x.c || []).filter(y => y.r).map(y => y.r)))].filter(r => r !== c.r), 3);
      out.push(withOpts(`「${c.k}」 cara bacanya…`, [c.r.replace(/\s/g, ""), ...salah], 0, { sec: "kanji", emo: G.k[k.k] || sceneEmoji(c.k, G, "🈶"), n: `${c.k} = ${c.r} (${pendek(c.a)})` }));
    } else {
      const salah = pick(kjAll.filter(x => pendek(x.a) !== pendek(k.a)), 3);
      out.push(withOpts(`${k.kata ? "" : "Kanji "}「${k.k}」 artinya…`, [pendek(k.a), ...salah.map(x => pendek(x.a))], 0, { sec: "kanji", emo: G.k[k.k] || "🈶", n: k.kata ? `${k.k}（${k.kana}）= ${pendek(k.a)}` : `${k.k}: ${pendek(k.a)} (On: ${k.on || "-"}; Kun: ${k.kun || "-"})` }));
    }
  });
  // bunpou (6): contoh → arti / pola → arti
  bnPool.slice(0, 6).forEach((b, i) => {
    if (!b.contoh) return;
    if (i % 2 === 0) {
      const salah = pick(bnAll.filter(x => x.arti_contoh && x.arti_contoh !== b.arti_contoh), 3);
      out.push(withOpts(b.contoh, [b.arti_contoh, ...salah.map(x => x.arti_contoh)], 0, { sec: "bunpou", emo: sceneEmoji(b.contoh, G, "💬"), pre: "Arti kalimat ini…", n: `${b.contoh.replace(/\[[^\]]*\]/g, "")} = ${b.arti_contoh} (pola ${b.pola.replace(/\[[^\]]*\]/g, "")})` }));
    } else {
      out.push(soalPolaArti(b, bnAll));
    }
  });
  // choukai (3): dibacakan VOICEVOX (mp3 dibuat otomatis dari choukai/paket/n5-p90x.json)
  const ck = (await choukaiBab()).filter(it => it.blok === blok && it.p === p);
  ck.forEach(it => out.push(ckSoal(it, "choukai", G)));
  const L = await bacaanBab();
  if (L.length) { const i0 = Math.floor((blok * 3 + p) * L.length / (BLOK.length * 3)); [L[i0 % L.length], L[(i0 + 1) % L.length]].forEach(x => x.qs.forEach(q => out.push({ sec: "reading", fl: x.fl, q: q.q, o: q.o, a: q.a, n: q.n }))); }
  unseed();
  return out;
}

/* ---------- pembuat soal: simulasi JFT ---------- */
async function vocabSim(n, lvls) {
  const kos = (await Promise.all(lvls.map(kosOf))).flat().filter(katabersih);
  const kj = kos.filter(w => hasKanji(w.kata));
  const out = []; const used = new Set();
  const ambil = (arr) => { for (let t = 0; t < 60; t++) { const w = arr[Math.floor(rng() * arr.length)]; if (!used.has(w.kata)) { used.add(w.kata); return w; } } return arr[0]; };
  const G = await gambarD(); const adaG = (w) => G.w[w.kata] || G.w[w.kata.replace(/^お/, "")]; const gAll = kos.filter(adaG);
  const tipe = ["arti", "baca", "gambar", "kanji", "gambar2", "baca"];
  for (let i = 0; i < n; i++) {
    const j = tipe[i % 6];
    if (j === "gambar" || j === "gambar2") {
      const w = ambil(gAll); const e = adaG(w); const lain = pick(gAll.filter(x => adaG(x) !== e), 3);
      if (j === "gambar") out.push(withOpts("Gambar ini disebut apa dalam bahasa Jepang?", [w.kata, ...lain.map(x => x.kata)], 0, { sec: "vocab", emo: e, n: `${e} = ${w.kata}（${w.kana}）` }));
      else out.push(withOpts(`「${w.kata}」 yang mana?`, [emoPic(e), ...lain.map(x => emoPic(adaG(x)))], 0, { sec: "vocab", n: `${w.kata} = ${e}` }));
      continue;
    }
    if (j === "arti") { const w = ambil(kos); const salah = pick(kos.filter(x => pendek(x.arti) !== pendek(w.arti)), 3); out.push(withOpts(`「${w.kata}」 artinya…`, [pendek(w.arti), ...salah.map(x => pendek(x.arti))], 0, { sec: "vocab", n: `${w.kata}（${w.kana}）= ${pendek(w.arti)}` })); }
    else if (j === "baca") { const w = ambil(kj); const salah = pick(kj.filter(x => x.kana !== w.kana), 3); out.push(withOpts(`「${w.kata}」 cara bacanya…`, [w.kana, ...salah.map(x => x.kana)], 0, { sec: "vocab", n: `${w.kata} dibaca ${w.kana}` })); }
    else { const w = ambil(kj); const salah = pick(kj.filter(x => x.kata !== w.kata), 3); out.push(withOpts(`「${w.kana}」 ditulis dengan kanji…`, [w.kata, ...salah.map(x => x.kata)], 0, { sec: "vocab", n: `${w.kana} = ${w.kata}` })); }
  }
  return shuffle(out);
}
async function soalSek(sek, n, lvls) {
  const b = await bank();
  if (sek === "vocab") return vocabSim(n, lvls || ["ir0"]);
  if (sek === "conv") return pick(b.conv, n).map(x => withOpts(x.q, x.o, x.a, { sec: "conv", n: x.n }));
  if (sek === "listening") { const G2 = await gambarD(); return pick(await choukaiPool(CK_PK.sim), n).map(it => ckSoal(it, "listening", G2)); }
  const out = []; pick(b.read, Math.ceil(n / 2)).forEach((t, ti) => t.qs.forEach(x => out.push(withOpts(x.q, x.o, x.a, { sec: "reading", fl: t.fl, pid: ti, n: x.n }))));
  return out.slice(0, n);
}
async function paketSim(p) {
  setSeed(`sim|${p === 4 ? 0 : p}`);   // paket 5 = ulangan paket 1 (klon)
  const qs = [];
  for (const s of URUT) (await soalSek(s, SEK[s].n)).forEach(q => qs.push(q));
  unseed();
  return qs;
}

/* ---------- skor (estimasi) ---------- */
// JFT asli memakai skala 10–250 hasil equating (IRT). Di sini dipakai pemetaan linear bertahap:
// 0%→10, 50%→145, 70%→200, 100%→250. Persen yang dimasukkan sudah berbobot (Dokkai & Choukai 2x).
export function skalaJft(pct) {
  const p = Math.max(0, Math.min(1, pct));
  const seg = [[0, 10], [0.5, 145], [0.7, 200], [1, 250]];
  for (let i = 1; i < seg.length; i++) if (p <= seg[i][0]) { const [x0, y0] = seg[i - 1], [x1, y1] = seg[i]; return Math.round(y0 + (y1 - y0) * (p - x0) / (x1 - x0)); }
  return 250;
}
export function bandJft(s) {
  // Rentang resmi Japan Foundation (berlaku sejak Agustus 2026): 145–174 A1 · 175–199 A2.1 · 200–250 A2.2 (A2) · <145 tidak ditampilkan (*)
  if (s >= 200) return { k: "A2.2", t: "Estimasi level latihan: A2.2 (A2) — skor latihan 200–250", c: "#22c55e" };
  if (s >= 175) return { k: "A2.1", t: "Estimasi level latihan: A2.1 — skor latihan 175–199", c: "#eab308" };
  if (s >= 145) return { k: "A1", t: "Estimasi level latihan: A1 — skor latihan 145–174", c: "#f97316" };
  return { k: "*", t: "Di bawah 145 — di ujian resmi level tidak ditampilkan (*)", c: "#ef4444" };
}
const gradeBab = (pct) => pct >= 0.8 ? { t: "Bagus sekali — siap lanjut", c: "#22c55e" } : pct >= 0.7 ? { t: "Lulus (≥ 70%)", c: "#84cc16" } : pct >= 0.5 ? { t: "Belum lulus — ulangi materi lalu coba lagi", c: "#f97316" } : { t: "Perlu belajar lagi sebelum mencoba ulang", c: "#ef4444" };

/* ---------- suara (listening) ---------- */
let _voices = [];
const _loadVoices = () => { try { _voices = (speechSynthesis.getVoices() || []).filter(v => /^ja/i.test(v.lang)); } catch (e) {} };
try { _loadVoices(); speechSynthesis.onvoiceschanged = _loadVoices; } catch (e) {}
function bicara(teks, onend) {
  if (!("speechSynthesis" in window)) { onend && onend(false); return; }
  speechSynthesis.cancel(); _loadVoices();
  const baris = String(teks).split(/\n/).map(s => s.trim()).filter(Boolean);
  const q = baris.map(b => { const m = /^(男|女)：(.*)$/.exec(b); return m ? { who: m[1], t: m[2] } : { who: "", t: b.replace(/^（[^）]*）/, "") }; });
  q.forEach((x, i) => {
    const u = new SpeechSynthesisUtterance(x.t.replace(/[「」]/g, ""));
    u.lang = "ja-JP"; u.rate = 0.88; u.pitch = x.who === "男" ? 0.75 : x.who === "女" ? 1.3 : 1;
    if (_voices[0]) u.voice = _voices[0];
    if (i === q.length - 1) u.onend = () => onend && onend(true);
    speechSynthesis.speak(u);
  });
}

/* ---------- sesi ujian ---------- */
let J = null, _tick = null;
const _srcLbl = {};   // sumber suara terakhir per nomor soal (label di tombol putar)
const setSrc = (idx, t) => { _srcLbl[idx] = t; const e = $("jft-src"); if (e) e.textContent = t; };
const simpanSesi = () => { if (J && J.mode !== "latihan" && !J.selesai) LS.set(SESI_KEY(), J); };
/* Sesi tersimpan: dijeda (waktu berhenti) / berjalan (waktu terus jalan walau keluar) / kadaluarsa (waktu habis saat ditinggal → dikumpulkan saat dibuka lagi, jawaban tidak hilang). */
function pulihSesi() {
  const s = LS.get(SESI_KEY(), null);
  if (s && !s.selesai && s.qs && s.qs.length) { s.kadaluarsa = !s.paused && !!s.endAt && s.endAt <= Date.now(); return s; }
  LS.del(SESI_KEY()); return null;
}
const labelSesi = (s) => s.paused ? `dijeda · sisa ${mmss(s.sisaJeda || 0)}` : s.kadaluarsa ? "waktu habis · kumpulkan & lihat hasil" : `sisa ${mmss(Math.max(0, Math.round((s.endAt - Date.now()) / 1000)))} · waktu berjalan`;
const keDaftar = () => /^(try|sim)/.test(J && J.kode) ? "jft-tryout" : "jft-ujian";
/** layar saat ujian dijeda: soal disembunyikan, waktu berhenti */
function renderJeda() {
  return `<div class="jft-wrap"><div class="panel jft-jeda">
    <div class="jft-jeda-ic">⏸</div><h2>Ujian dijeda</h2><p class="jft-sub">${esc(J.judul)}</p>
    <div class="jft-jeda-t">${mmss(J.sisaJeda || 0)}</div>
    <p class="jft-sub">Waktu berhenti. Soal disembunyikan sampai kamu melanjutkan.</p>
    <div class="jft-aksi"><button class="btn" onclick="JFT.lanjutJeda()">▶ Lanjutkan ujian</button> <button class="btn ghost" onclick="route('${keDaftar()}')">↩ Keluar (tetap dijeda)</button></div>
  </div></div>`;
}
const rentang = (sek) => { const idx = []; J.qs.forEach((q, i) => { if (q.sec === sek) idx.push(i); }); return idx; };
const grup = (sek) => J.flat ? J.qs.map((_, i) => i) : rentang(sek);
const sisaDetik = () => Math.max(0, Math.round((J.endAt - Date.now()) / 1000));
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function parseKode(kode) {
  const f = /^f([1-3])-([kjbh])$/.exec(kode || ""); if (f) return { jenis: "penuh", ke: +f[1], j: f[2] };
  const m = /^b([0-9])p([0-2])$/.exec(kode || ""); if (m) return { jenis: "bab", blok: +m[1], p: +m[2] };
  const s = /^sim([0-4])$/.exec(kode || ""); if (s) return { jenis: "sim", p: +s[1] };
  const t = /^try([0-9]+)$/.exec(kode || ""); if (t) return { jenis: "try", p: +t[1] };
  const u = /^u([0-9]|[1-4][0-9]|50)-([kjbhf])$/.exec(kode || ""); if (u) return { jenis: "tes", bab: +u[1], j: u[2] };
  const r = /^r([0-9])-([kjbhcdf])$/.exec(kode || ""); if (r) return { jenis: "tes", bab: "r" + r[1], j: r[2] };
  return null;
}
const judulKode = (lv, k) => k.jenis === "penuh" ? `${LV[lv].nama} · ${PENUH[k.j]} Full ${k.ke}` : k.jenis === "tes" ? `${LV[lv].nama} · Tes ${TES_NAMA[k.j]} · ${labelTes(k.bab)}` : k.jenis === "try" ? `Tryout JFT-Basic · Paket ${k.p + 1}` : k.jenis === "bab" ? `${LV[lv].nama} · Bab ${BLOK[k.blok][0]}–${BLOK[k.blok][1]} · Paket ${k.p + 1}` : `Simulasi JFT-Basic · Paket ${k.p + 1}${k.p === 4 ? " (ulangan Paket 1)" : ""}`;

/* ---------- daftar tryout: satu standar JFT-Basic, tanpa level ---------- */
const diTryout = (k) => k.jenis === "try" || k.jenis === "sim";
const nSim = 5;
const STANDAR = (p) => /^ft(\d+)$/.test(p.id) && (!!p.standar || +p.id.slice(2) >= 36);   // ditandai standar di data, atau FT36 dst
/** { standar, lama, latihan }: [{kode, nama, ket, audioKurang}] */
function daftarTryout(T) {
  const out = { standar: [], lama: [], latihan: [] };
  T.paket.forEach((p, i) => {
    const x = { kode: `try${i}`, ket: p.judul.replace(/^(Paket|Full Test) \d+ · /, ""), audioKurang: p.audioKurang != null ? !!p.audioKurang : (p.soal || []).some(q => q.sec === "listening" && !q.audio) };
    const g = p.latihan ? "latihan" : STANDAR(p) ? "standar" : "lama";
    const ft = /^ft(\d+)$/.exec(p.id);
    x.nama = g === "latihan" ? `Hyougen ${out.latihan.length + 1}` : ft ? `Full Test ${+ft[1]}` : p.id === "sulit01" ? "Tes Sulit" : `Paket Awal ${i + 1}`;
    out[g].push(x);
  });
  // Simulasi acak 1–5 tidak ditampilkan lagi (diganti Full Test 41–45); rute sim{n} lama tetap bisa dibuka.
  out.lama.sort((a, b) => urutLama(b) - urutLama(a));   // yang paling baru dulu
  return out;
}
const urutLama = (x) => { const m = /^Full Test (\d+)$/.exec(x.nama); return m ? +m[1] : x.nama === "Tes Sulit" ? 100 : x.kode.startsWith("sim") ? -10 - +x.kode.slice(3) : -+x.kode.slice(3); };
async function namaPaket(k) {
  const L = daftarTryout(await tryoutIdx()), kode = (k.jenis === "sim" ? "sim" : "try") + k.p;
  const x = [...L.standar, ...L.lama, ...L.latihan].find(y => y.kode === kode);
  return { nama: x ? x.nama : `Paket ${k.p + 1}`, ket: x ? x.ket : "" };
}

/** Akun demo: hanya paket b0p0 & b0p1 (Bab 1–6, Paket 1–2) yang terbuka. */
const demoOk = (kode) => !(window.DEMO && window.DEMO.on()) || kode === "b0p0" || kode === "b0p1";
/* Tiap percobaan: urutan soal (di dalam bagiannya) dan urutan pilihan diacak. Soal yang satu bacaan tetap berurutan. */
export function acakSesi(qs) {
  const acak = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bagian = new Map();
  qs.forEach((q, i) => {
    const g = bagian.get(q.sec) || bagian.set(q.sec, new Map()).get(q.sec);
    const k = q.fl || q.p ? JSON.stringify([q.pid ?? "", q.fl || "", q.p || ""]) : "#" + i;
    (g.get(k) || g.set(k, []).get(k)).push(q);
  });
  return [...bagian.values()].flatMap(g => acak([...g.values()]).flatMap(acak)).map(q => {
    if ((q.tipe && q.tipe !== "mc") || !(q.o?.length > 1) || !Number.isInteger(q.a)) return q;
    const u = acak(q.o.map((_, i) => i)), P = q.penjelasan;
    return { ...q, o: u.map(i => q.o[i]), a: u.indexOf(q.a), penjelasan: P?.opsi?.length === q.o.length ? { ...P, opsi: u.map(i => P.opsi[i]) } : P };
  });
}
async function mulaiPaket(kode, menit) {
  if (!demoOk(kode)) { window.DEMO.lockToast(); return false; }
  const k = parseKode(kode); const lv = k && diTryout(k) ? "tryout" : S().level;
  if (!k || (!diTryout(k) && !LV[lv])) return false;
  let qs, daftar, flat, mode, judulT;
  if (k.jenis === "try") { const pk = await paketD(k.p); if (!pk) return false; qs = pk.soal.map(x => ({ ...x })); daftar = pk.latihan ? ["conv"] : URUT; flat = !!pk.latihan; mode = pk.latihan ? "latihan" : "sim"; menit = pk.menit || 60; judulT = `Tryout JFT-Basic · ${pk.judul}`; }
  else if (k.jenis === "penuh") { qs = await paketPenuh(lv, k.j, k.ke); if (!qs.length) return false; daftar = TES_JENIS[k.j]; flat = true; mode = "bab"; menit = MENIT_PENUH; }
  else if (k.jenis === "tes") { qs = await paketTes(lv, k.bab, k.j); if (!qs.length) return false; daftar = TES_JENIS[k.j].filter(s => qs.some(q => q.sec === s)); flat = true; mode = "bab"; menit = menit || menitTes(qs.length); }
  else if (k.jenis === "bab") { qs = await paketBab(lv, k.blok, k.p); daftar = ["kotoba", "kanji", "bunpou", "choukai", "reading"]; flat = true; mode = "bab"; menit = menit || 25; }
  else { qs = await paketSim(k.p); daftar = URUT; flat = false; mode = "sim"; menit = 60; }
  qs = acakSesi(qs);
  if (diTryout(k)) judulT = `Tryout JFT-Basic · ${(await namaPaket(k)).nama}`;
  J = { mode, kode, lv, judul: judulT || judulKode(lv, k), daftar, flat, qs, ans: {}, plays: {}, idx: 0, mulai: Date.now(), endAt: Date.now() + menit * 60000, menit, selesai: false, konfirm: false };
  simpanSesi(); return true;
}
async function mulaiLatihan(sek) {
  if (!demoOk("latihan")) { window.DEMO.lockToast(); return; }
  setSeed("x" + Math.random()); unseed();
  let qs = await soalSek(sek, SEK[sek].n, [S().level && LV[S().level] ? S().level : "ir0"]);
  const isi = pick(((await isiD())[sek]) || [], 4).map(x => ({ ...x }));
  if (isi.length) qs = [...qs.slice(0, Math.max(0, qs.length - isi.length)), ...isi];
  J = { mode: "latihan", kode: "latihan-" + sek, lv: S().level, judul: "Latihan " + SEK[sek].nama, daftar: [sek], flat: false, qs, ans: {}, plays: {}, idx: 0, mulai: Date.now(), endAt: 0, menit: 0, selesai: false, konfirm: false };
}

function startTick() {
  clearInterval(_tick);
  if (!J || !J.endAt || J.paused) return;
  _tick = setInterval(() => {
    if (!J || J.selesai) { clearInterval(_tick); return; }
    const el = $("jft-timer"); const s = sisaDetik();
    if (el) { el.textContent = mmss(s); el.classList.toggle("warn", s <= 300); }
    if (s <= 0) { clearInterval(_tick); selesaiSesi(); }
  }, 1000);
}
function draw() { const app = $("app"); if (app) { app.innerHTML = renderSoal(); window.scrollTo(0, 0); try { if (J && !J.selesai && window.Chibi) { if (/^(try|sim)\d/.test(J.kode)) window.Chibi.unmount(); else window.Chibi.mount(J.mode === "latihan" ? "belajar" : "ujian"); } } catch (e) {} } }

const fmtOpt = (o) => {
  if (String(o).startsWith("pic:")) return `<span class="jft-emo big">${esc(o.slice(4))}</span>`;
  if (ADA_EMO(o) && SOLO_EMO(o)) return `<span class="jft-emo big">${esc(o)}</span>`;
  const m = /^((?:[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D])+(?:×\d+)?(?:\s+(?:[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D])+(?:×\d+)?)*)\s*(.*)$/u.exec(o);
  if (m && m[2]) return `<span class="jft-emo">${esc(m[1])}</span> ${rb(m[2])}`;
  if (m) return `<span class="jft-emo big">${esc(m[1])}</span>`;
  return rb(o);
};
const isPicOpts = (arr) => arr.every(o => String(o).startsWith("pic:") || (ADA_EMO(o) && SOLO_EMO(o)));
/* Dokkai v2: dokumen dunia nyata (poster, tabel, email, chat, label, teks). Skema: {k, c, h, big, sub, hdr, p, lines, th, rows, box, note}. */
function renderDoc(f) {
  const t = (s) => rb(s).replace(/\n/g, "<br>");
  const tabel = f.th || (f.rows && f.rows.length)
    ? `<div class="dk-tw"><table class="dk-tb">${f.th ? `<thead><tr>${f.th.map(x => `<th>${rb(x)}</th>`).join("")}</tr></thead>` : ""}<tbody>${(f.rows || []).map(r => `<tr>${r.map(x => `<td>${rb(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
  const bagian = [
    f.h ? `<div class="dk-h">${t(f.h)}</div>` : "",
    f.big ? `<div class="dk-big">${t(f.big)}</div>` : "",
    f.sub ? `<div class="dk-sub">${t(f.sub)}</div>` : "",
    f.hdr ? `<div class="dk-hdr">${f.hdr.map(([k, v]) => `<div><b>${rb(k)}</b><span>${rb(v)}</span></div>`).join("")}</div>` : "",
    f.p ? `<div class="dk-p">${t(f.p)}</div>` : "",
    f.lines ? `<div class="dk-chat">${f.lines.map(([n, x]) => `<div><b>${rb(n)}</b><span>：</span><span>${rb(x)}</span></div>`).join("")}</div>` : "",
    tabel,
    f.box ? `<div class="dk-box"><b>${rb(f.box[0])}</b><div>${t(f.box[1])}</div></div>` : "",
    f.note ? `<div class="dk-note">${t(f.note)}</div>` : "",
  ].join("");
  return `<div class="jft-doc dk-${esc(f.k)} c-${esc(f.c || "blue")}">${bagian}</div>`;
}
function renderFlyer(f) {
  if (f && f.k) return renderDoc(f);
  const rows = (f.r || []).map(([k, v]) => `<div class="fl-row"><span class="k">${rb(k)}</span><span class="v">${rb(v)}</span></div>`).join("");
  return `<div class="jft-flyer t-${esc(f.t || "notice")}"><div class="fl-head"><span class="fl-emo">${f.e || ""}</span><div><div class="fl-title">${rb(f.j)}</div>${f.s ? `<div class="fl-sub">${rb(f.s)}</div>` : ""}</div></div><div class="fl-body">${rows}</div>${f.f ? `<div class="fl-foot">${rb(f.f)}</div>` : ""}</div>`;
}
// Layar ujian gaya CBT (hijau-putih, nomor di kiri) untuk semua Tryout. Tampilan latihan Shirose, bukan layar resmi.
const CBT_PETUNJUK = {
  vocab: "Baca soal, lalu pilih satu jawaban yang paling tepat.",
  conv: "Pilih kata atau ungkapan yang paling tepat untuk melengkapi percakapan.",
  listening: "Putar audio, dengarkan baik-baik, lalu pilih satu jawaban.",
  reading: "Baca teks atau pengumumannya, cari informasi yang ditanyakan, lalu pilih jawaban.",
};
function renderCbt(v) {
  const bagian = J.flat ? "" : `<div class="cbt-bagian">${J.daftar.map((s, i) => { const k = J.daftar.indexOf(v.sek); return `<span class="${i === k ? "aktif" : i < k ? "lewat" : ""}">${SEK[s].nama}</span>`; }).join("")}</div>`;
  return `
  <div class="cbt">
    <div class="cbt-head"><div><b>${esc(J.judul)}</b><small>Latihan Shirose Nihongo · bukan ujian resmi</small></div>
      ${v.timed ? `<div class="cbt-waktu">Sisa waktu <span class="jft-timer" id="jft-timer">${mmss(sisaDetik())}</span><button class="cbt-jeda" onclick="JFT.jeda()">⏸ Jeda</button></div>` : `<button class="btn" onclick="JFT.minta()">Selesai</button>`}</div>
    ${bagian}
    <div class="cbt-isi">
      <div class="cbt-no jft-nomor">${v.nomor}</div>
      <div class="cbt-utama">
        <div class="cbt-petunjuk"><b>${v.judulSek}</b> — ${CBT_PETUNJUK[v.sek] || "Pilih satu jawaban yang paling tepat."} <i>Soal ${v.posSek + 1}/${v.idxSek.length}</i></div>
        <div class="cbt-soal jft-q ${v.dua ? "dua" : ""}">${v.dua ? `<div class="cbt-kiri">${v.badan}</div><div class="cbt-kanan">${v.tanya}</div>` : v.badan + v.tanya}</div>
        ${v.peringatan}${v.nav}
      </div>
    </div>
  </div>`;
}
// Gambar soal: choukai selalu bergambar situasi; percakapan & kosakata memakai q.g bila ada.
const gambarSoal = (q) => q.img ? `<img class="jft-foto" src="./${esc(q.img)}" alt="Ilustrasi situasi" decoding="async">` : q.sec === "listening" || q.sec === "choukai" ? adegan(q.g || tebakAdegan(q.say), q.say, "Ilustrasi situasi percakapan", "dengar")
  : q.g ? adegan(q.g, q.q, q.pre, q.sec === "vocab" ? "lihat" : "") : "";
function renderSoal() {
  if (J.paused) return renderJeda();
  const q = J.qs[J.idx]; const sek = q.sec; const sim = J.mode === "sim"; const timed = !!J.endAt;
  const idxSek = grup(sek); const posSek = idxSek.indexOf(J.idx);
  const dengar = sek === "listening" || sek === "choukai";
  const terkunciMaju = sim && sek === "listening";
  const main = (J.plays[J.idx] || 0); const maxPlay = sim ? 2 : 99;
  const nomor = idxSek.map((gi, k) => `<button class="no ${adaJawab(J.qs[gi], J.ans[gi]) ? "terjawab" : ""} ${gi === J.idx ? "aktif" : ""}" ${terkunciMaju ? "disabled" : ""} onclick="JFT.ke(${gi})">${k + 1}</button>`).join("");
  const teks = q.fl ? renderFlyer(q.fl) : q.p ? `<div class="jft-passage">${nl(q.p)}</div>` : "";
  const audio = dengar ? `<div class="jft-audio">
      <button class="btn" id="jft-play" ${main >= maxPlay ? "disabled" : ""} onclick="JFT.play()">▶ Putar audio ${sim ? `(${main}/${maxPlay})` : ""}</button>
      <span id="jft-src" class="jft-hint" style="margin-left:8px">${_srcLbl[J.idx] || ""}</span>
      <div class="jft-hint">${sim ? "Audio hanya bisa diputar 2 kali. Soal tidak bisa kembali." : "Latihan: audio bisa diputar berulang."} Teks audio tidak ditampilkan saat ujian.</div></div>` : "";
  const isi = q.tipe === "isi";
  const picO = !isi && isPicOpts(q.o);
  const opsiMc = isi ? "" : q.o.map((o, i) => `<button class="jft-opt ${J.ans[J.idx] === i ? "on" : ""} ${picO ? "pic" : ""}" onclick="JFT.jawab(${i})"><b>${"ABCD"[i]}</b> ${fmtOpt(o)}</button>`).join("");
  const opsi = isi ? `<div class="jft-isi"><input type="text" id="jft-isi" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ketik jawabanmu di sini" value="${esc(J.ans[J.idx] ?? "")}" oninput="JFT.isi(this.value)"></div>` : opsiMc;
  const adaNext = posSek < idxSek.length - 1;
  const bagianAkhir = J.flat || J.daftar.indexOf(sek) === J.daftar.length - 1;
  const nav = `<div class="jft-nav">
      ${(!terkunciMaju && posSek > 0) ? `<button class="btn ghost" onclick="JFT.ke(${idxSek[posSek - 1]})">← Sebelumnya</button>` : "<span></span>"}
      ${adaNext && !(J.konfirm && !timed) ? `<button class="btn" onclick="JFT.ke(${idxSek[posSek + 1]})">Berikutnya →</button>` :
        (J.konfirm ? `<button class="btn danger" onclick="JFT.lanjutBagian()">${bagianAkhir ? "Ya, kumpulkan" : "Ya, lanjut (tidak bisa kembali)"}</button>`
          : `<button class="btn" onclick="JFT.minta()">${bagianAkhir ? "Selesai & kumpulkan ✓" : "Selesai bagian ini ▶"}</button>`)}
    </div>`;
  const belum = idxSek.filter(gi => !adaJawab(J.qs[gi], J.ans[gi])).length;
  const peringatan = J.konfirm ? `<div class="jft-warn">${belum ? `Masih ${belum} soal belum dijawab. ` : "Semua soal terjawab. "}${bagianAkhir ? "Ujian akan dikumpulkan." : "Setelah lanjut, bagian ini tidak bisa dibuka lagi."} <button class="btn ghost" onclick="JFT.batalKonfirm()">Batal</button></div>` : "";
  const judulSek = `${SEK[sek].jp} · ${SEK[sek].nama}`;
  const badan = `${teks}${audio}${gambarSoal(q)}${q.pre ? `<div class="jft-pre">${esc(q.pre)}</div>` : ""}${q.emo && !dengar ? `<div class="jft-bigemo">${q.emo}</div>` : ""}`;
  const tanya = `<div class="jft-qtext">${rb(q.q).replace(/\n/g, "<br>")}</div><div class="jft-opts ${picO ? "pics" : ""}">${opsi}</div>`;
  if (/^(try|sim)\d/.test(J.kode)) return renderCbt({ sek, judulSek, timed, nomor, badan, tanya, dua: !!(q.fl || q.p), posSek, idxSek, peringatan, nav });
  return `
  <div class="jft-wrap">
    <div class="jft-crumb">${esc(J.judul)}</div>
    <div class="jft-top">
      <div><div class="jft-sec">${judulSek}</div><div class="jft-sub">${J.flat ? `Soal ${J.idx + 1}/${J.qs.length}` : `Soal ${posSek + 1}/${idxSek.length} · total ${J.idx + 1}/${J.qs.length}`}</div></div>
      ${timed ? `<div class="jft-timerbox"><div class="jft-timer" id="jft-timer">${mmss(sisaDetik())}</div><button class="btn ghost sm" onclick="JFT.jeda()">⏸ Jeda</button></div>` : `<button class="btn ghost" onclick="JFT.minta()">Selesai</button>`}
    </div>
    <div class="jft-nomor">${nomor}</div>
    <div class="panel jft-q">${badan}${tanya}</div>
    ${peringatan}${nav}
  </div>`;
}

function selesaiSesi() {
  clearInterval(_tick); try { speechSynthesis.cancel(); } catch (e) {}
  J.selesai = true; try { window.Chibi && window.Chibi.unmount(); } catch (e) {}
  const per = {};
  J.daftar.forEach(s => { const gi = rentang(s); per[s] = { benar: gi.filter(i => bener(J.qs[i], J.ans[i])).length, total: gi.length }; });
  const benar = Object.values(per).reduce((a, x) => a + x.benar, 0), total = J.qs.length;
  // Bobot nilai: Dokkai (reading) & Choukai (listening) 2x lebih besar daripada Kotoba/Bunpou/Ekspresi.
  const BOBOT = { reading: 2, listening: 2 };
  let wB = 0, wT = 0; Object.keys(per).forEach(k => { const w = BOBOT[k] || 1; wB += w * (per[k].total ? per[k].benar / per[k].total : 0) * per[k].total; wT += w * per[k].total; });
  const pct = wT ? wB / wT : 0;
  const rec = { t: Date.now(), kur: 50, mode: J.mode, kode: J.kode, lv: J.lv, judul: J.judul, per, benar, total, pct, skor: J.mode === "sim" ? skalaJft(pct) : null, detik: Math.max(0, Math.round((Date.now() - J.mulai - (J.jedaTotal || 0)) / 1000)) };
  rec.review = J.qs.map((q, i) => ({ sec: q.sec, tipe: q.tipe || "mc", alt: q.alt || [], ref: q.ref || "", q: q.q, o: q.o || [], a: q.a, u: J.ans[i] ?? null, n: q.n || "", p: q.p || "", fl: q.fl || null, emo: q.emo || "", say: q.say || "", pre: q.pre || "", g: q.g || "", img: q.img || "", penjelasan: q.penjelasan || null }));
  if (J.mode !== "latihan") {
    const his = LS.get(HIS_KEY(), []); his.unshift({ ...rec, review: undefined }); LS.set(HIS_KEY(), his.slice(0, 40));
    // Simpan kunci & pembahasan 30 ujian terakhir supaya bisa dibuka lagi dari Riwayat. Kalau memori HP penuh,
    // pembahasan yang paling lama dibuang satu per satu (nilainya tetap ada) sampai yang baru muat.
    his.slice(30, 40).forEach(h => LS.del(REV_KEY(h.t)));
    const simpanRev = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    let urut = his.slice(1, 30).reverse();
    while (!simpanRev(REV_KEY(rec.t), rec.review) && urut.length) { const o = urut.shift(); LS.del(REV_KEY(o.t)); }
    const best = LS.get(BEST_KEY(), {}); const bk = `${J.lv}:${J.kode}`; if (!best[bk] && pct >= 0.6 && window.awardKoin) { try { window.awardKoin(J.mode === "sim" ? 100 : 30, "jft " + bk); } catch (e) {} }
    if (!best[bk] || pct > best[bk].pct) best[bk] = { pct, skor: rec.skor, t: rec.t }; LS.set(BEST_KEY(), best);
  }
  if (J.mode !== "latihan" && _FB && _FB.simpanHasilJft && S().user && !S().user.isAnonymous) { _FB.simpanHasilJft(rec).catch(e => console.warn("simpan hasil JFT:", e && e.message)); sinkronLama(); }
  LS.set(HIS_KEY() + ":last", rec);
  LS.del(SESI_KEY());
  route("jft-hasil");
}

/* ---------- aksi publik ---------- */
window.JFT = {
  async mulai(kode, menit) {
    const ada = pulihSesi();
    if (ada && !window.confirm(`Masih ada ujian yang belum selesai:\n${ada.judul} (${labelSesi(ada)})\n\nMemulai ujian baru akan menghapus yang lama. Lanjutkan?`)) return;
    $("app").innerHTML = '<div class="loading">Menyiapkan soal…</div>'; if (!(await mulaiPaket(kode, menit))) { toastP("Paket tidak ditemukan"); return route("jft-ujian"); } window._routeStack = [/^(try|sim)/.test(kode) ? "jft-tryout" : "jft-ujian"]; window._curPath = "jft-tes"; history.replaceState(null, "", "#jft-tes"); startTick(); draw(); },
  async latihan(sek) { $("app").innerHTML = '<div class="loading">Menyiapkan soal…</div>'; await mulaiLatihan(sek); window._curPath = "jft-tes"; history.replaceState(null, "", "#jft-tes"); draw(); },
  lanjutSesi() {
    const s = pulihSesi(); if (!s) return; J = s;
    window._curPath = "jft-tes"; history.replaceState(null, "", "#jft-tes");
    if (J.kadaluarsa) { toastP("Waktu ujian sudah habis, jawabanmu dikumpulkan"); return selesaiSesi(); }
    startTick(); draw();
  },
  /** Jeda: waktu berhenti & soal disembunyikan. keluar=true → dipanggil dari dialog konfirmasi (tidak menggambar ulang). */
  jeda(keluar) {
    if (!J || J.selesai || !J.endAt || J.mode === "latihan" || J.paused) return;
    J.sisaJeda = sisaDetik(); J.jedaAt = Date.now(); J.paused = true; clearInterval(_tick);
    try { speechSynthesis.cancel(); } catch (e) {}
    simpanSesi(); if (!keluar) draw();
  },
  lanjutJeda() {
    if (!J || !J.paused) return;
    J.jedaTotal = (J.jedaTotal || 0) + (Date.now() - (J.jedaAt || Date.now())); J.endAt = Date.now() + (J.sisaJeda || 0) * 1000;
    J.paused = false; delete J.sisaJeda; delete J.jedaAt; simpanSesi(); startTick(); draw();
  },
  /** Info untuk dialog "Keluar?" (index.html _exitActive). null = boleh keluar tanpa tanya (selesai / dijeda). */
  exitInfo() {
    if (!J || J.selesai || J.paused) return null;
    const info = { title: "Keluar dari ujian?", pos: J.idx + 1, total: J.qs.length };
    if (J.endAt && J.mode !== "latihan") {
      info.note = `Waktu TETAP BERJALAN (sisa ${mmss(sisaDetik())}) walau kamu keluar. Kamu bisa kembali lewat tombol "Lanjutkan" sebelum waktu habis. Mau menghentikan waktu? Pilih "Jeda & keluar".`;
      info.jeda = () => window.JFT.jeda(true); info.stayLabel = "Lanjut mengerjakan"; info.exitLabel = "Keluar (waktu jalan)";
    } else { info.note = "Latihan ini akan berhenti kalau kamu keluar."; info.stayLabel = "Lanjut latihan"; }
    return info;
  },
  jawab(i) { J.ans[J.idx] = i; J.konfirm = false; simpanSesi(); draw(); },
  isi(v) { J.ans[J.idx] = v; J.konfirm = false; simpanSesi(); const b = document.querySelector(".jft-cekbar .btn"); if (b) b.disabled = !adaJawab(J.qs[J.idx], v); const no = document.querySelector(".jft-nomor .no.aktif"); if (no) no.classList.toggle("terjawab", adaJawab(J.qs[J.idx], v)); },
  ke(i) { J.idx = i; J.konfirm = false; simpanSesi(); draw(); },
  play() {
    const sim = J.mode === "sim"; const n = (J.plays[J.idx] || 0);
    if (sim && n >= 2) return; J.plays[J.idx] = n + 1; simpanSesi();
    const b = $("jft-play"); if (b) { b.disabled = true; b.textContent = "🔊 Memutar…"; }
    const q = J.qs[J.idx];
    const selesai = (ok) => { if (!J || J.selesai) return; draw(); if (ok === false) toastP("Audio tidak bisa diputar di perangkat ini"); };
    const idx = J.idx;
    const cadangan = () => { setSrc(idx, "🤖 suara browser (cadangan, bukan VOICEVOX)"); bicara(q.say, selesai); };
    if (q.audio) {
      try { try { speechSynthesis.cancel(); } catch (e) {} const a = new Audio("./" + q.audio); window.__jftAudio = a; a.onplaying = () => setSrc(idx, "🎙️ VOICEVOX"); a.onended = () => selesai(true); a.onerror = cadangan; const pr = a.play(); if (pr && pr.catch) pr.catch(cadangan); } catch (e) { cadangan(); }
    } else cadangan();
  },
  minta() { J.konfirm = true; draw(); },
  batalKonfirm() { J.konfirm = false; draw(); },
  lanjutBagian() {
    if (J.flat) return selesaiSesi();
    const k = J.daftar.indexOf(J.qs[J.idx].sec);
    if (k >= J.daftar.length - 1) return selesaiSesi();
    try { speechSynthesis.cancel(); } catch (e) {}
    J.konfirm = false; J.idx = rentang(J.daftar[k + 1])[0]; simpanSesi(); draw();
  },
  async keUjian(lv) { if (S().level !== lv) await window.pilihLevel(lv); route("jft-ujian"); },
  ulangi(kode) { route("jft-paket/" + kode); },   // buka halaman paket (ada tombol Mulai), bukan langsung mengulang
  hapusRiwayat() { LS.del(HIS_KEY()); LS.del(BEST_KEY()); route("jft-ujian"); },
  tampilReview() { const el = $("jft-review"); if (el) { el.hidden = false; tautkanIstilah(el).catch(e => console.warn("istilah:", e && e.message)); } },
  pilihBab(n, btn) { LS.set("shirose-jft-bab50:" + S().level, n); document.querySelectorAll(".jft-babpilih button").forEach(b => b.classList.remove("on")); btn.classList.add("on"); const el = $("jft-babtes"); if (el) el.innerHTML = window.__jftTombolBab(n); },
  waktu(m, btn) { document.querySelectorAll(".jft-wk button").forEach(b => b.classList.remove("on")); btn.classList.add("on"); window.__jftMenit = m; },
  waktuCustom() { const v = parseInt(prompt("Durasi (menit, 5–90):", "25"), 10); if (v >= 5 && v <= 90) { window.__jftMenit = v; document.querySelectorAll(".jft-wk button").forEach(b => b.classList.remove("on")); document.getElementById("jft-wk-c").classList.add("on"); document.getElementById("jft-wk-c").textContent = `★ ${v} menit`; } },
  mulaiDariIntro(kode) { window.JFT.mulai(kode, window.__jftMenit || 25); },
};
const toastP = (m) => (window.toast ? window.toast(m) : console.log(m));

/* ---------- halaman ---------- */
const bestOf = (lv, kode) => (LS.get(BEST_KEY(), {}))[`${lv}:${kode}`];
function lencana(lv, kode, sim) { const b = bestOf(lv, kode); if (!b) return ""; return `<small class="jft-done">✓ ${sim ? b.skor : Math.round(b.pct * 100) + "%"}</small>`; }

async function renderHub() {
  const st = S();
  if (!st.user) { setTimeout(() => route("login"), 0); return '<div class="loading">Memuat…</div>'; }
  const cnt = {};
  const jml = (await tryoutIdx()).jumlah || {};   // jumlah dari indeks (tools/build-tryout-index.mjs) — tidak mengunduh data materi
  for (const l of Object.keys(LV)) cnt[l] = Array.isArray(jml[l]) ? jml[l] : [(await kosOf(l)).length, (await kanjiOf(l)).length, (await bunOf(l)).length];
  const info = {
    ir0: "Satu jalur 50 bab: bab 1–25 (A1) salam, keluarga, belanja, makan, jadwal; bab 26–50 (A2) kerja, kesehatan, aturan, informasi publik, hidup di Jepang.",
  };
  const kartu = Object.keys(LV).map(l => `
    <div class="jlpt-card jft ${st.level === l ? "current" : ""}" data-kanji="${LV[l].jp}" role="button" tabindex="0" onclick="pilihLevel('${l}')">
      <span class="lv">${LV[l].jp}</span><span class="jpname">${LV[l].nama}</span>
      <span class="desc">${info[l]}<br><small>${cnt[l][0]} kosakata · ${cnt[l][1]} kanji · ${cnt[l][2]} bunpou</small></span>
      <span class="st">${window.canAccessLevel && !window.canAccessLevel(l) ? "🔒 Dikunci guru" : st.level === l ? "✓ Sedang dipelajari" : "Buka materi →"}</span>
      <button class="btn jft-ujbtn" onclick="event.stopPropagation();JFT.keUjian('${l}')">📝 Ujian ${LV[l].ke}</button>
    </div>`).join("");
  return `
  <div class="jlpt-pick">
    <div class="head"><div class="jp">JFT-Basic</div><h1>JFT-Basic A2</h1>
      <p>Kurikulum Shirose 50 bab untuk JFT-Basic: belajar kosakata, kanji, bunpou &amp; hafalan bab demi bab — atau langsung masuk ke ujian CBT.</p></div>
    <div class="jlpt-grid">${kartu}
      <div class="jlpt-card jft jft-tryoutcard" data-kanji="試" role="button" tabindex="0" onclick="route('jft-tryout')">
        <span class="lv">TRYOUT</span><span class="jpname">模擬試験</span>
        <span class="desc">Simulasi ujian penuh JFT-Basic: 50 soal · 60 menit · 4 bagian, tanpa kembali ke bagian sebelumnya.<br><small>${(await tryoutIdx()).paket.filter(p => !p.latihan).length} paket orisinal</small></span>
        <span class="st">Mulai tryout →</span>
      </div></div>
    <div class="foot"><small style="color:var(--gray-dim)">Skor di sini hanya perkiraan latihan, bukan skor resmi JFT-Basic.</small></div>
  </div>`;
}

function panelTes(lv, DM) {
  if (DM) return { bab: "", full: "" };   // akun demo: hanya paket b0p0 & b0p1
  const bab = Math.min(N_BAB, Math.max(1, +LS.get("shirose-jft-bab50:" + lv, 1) || 1));
  const tombol = (b) => JENIS_BAB.map(j => `<button class="jft-pk" data-tes="${j}" onclick="route('jft-paket/u${b}-${j}')"><b>${TES_NAMA[j]}</b>${lencana(lv, `u${b}-${j}`)}</button>`).join("");
  window.__jftTombolBab = tombol;
  const tombolBlok = (n) => JENIS_BLOK.map(j => `<button class="jft-pk" data-tes="${j}" onclick="route('jft-paket/r${n}-${j}')"><b>${TES_NAMA[j]}</b>${(window.__jftCatatan || {})[`r${n}-${j}`] || ""}${lencana(lv, `r${n}-${j}`)}</button>`).join("");
  window.__jftTombolBlok = tombolBlok;
  return { bab: `<div class="panel jft-blok" id="jft-tes-bab"><h3>📚 Tes per Bab</h3><div class="jft-sub">Pilih bab, lalu pilih jenis tes.</div>
      <div class="jft-wk jft-babpilih">${Array.from({ length: N_BAB }, (_, i) => `<button class="${i + 1 === bab ? "on" : ""}" onclick="JFT.pilihBab(${i + 1},this)">Bab ${i + 1}</button>`).join("")}</div>
      <div class="jft-paket" id="jft-babtes">${tombol(bab)}</div></div>`, full: `
    <div class="panel jft-blok" id="jft-penuh"><h3>🎯 Test Full</h3><div class="jft-sub">Soal tetap dari seluruh bab ${LV[lv].nama} · ${N_PENUH} soal · ${MENIT_PENUH} menit. Tanpa pengaturan.</div>
      ${Object.entries(PENUH).map(([j, nama]) => `<div style="margin-top:10px"><b>${nama}</b><div class="jft-paket">${[1, 2, 3].map(n => `<button class="jft-pk" onclick="route('jft-paket/f${n}-${j}')"><b>Full ${n}</b>${lencana(lv, `f${n}-${j}`)}</button>`).join("")}</div></div>`).join("")}
    </div>` };
}
/** catatan di tombol Choukai/Dokkai: audio atau soal yang belum ada */
async function catatanBlok(lv) {
  const out = {};
  for (let b = 0; b < BLOK.length; b++) {
    const c = await paketTes(lv, `r${b}`, "c"), d = await paketTes(lv, `r${b}`, "d");
    out[`r${b}-c`] = !c.length ? "<small>soal belum ada</small>" : c.some(q => !q.audio) ? "<small>audio belum</small>" : "";
    out[`r${b}-d`] = d.length ? "" : "<small>soal belum ada</small>";
  }
  return out;
}
async function renderUjian() {
  const st = S();
  if (!st.user) { setTimeout(() => route("login"), 0); return '<div class="loading">Memuat…</div>'; }
  const lv = st.level;
  if (!LV[lv]) return `<div class="panel"><h2>📝 Ujian JFT-Basic</h2><p style="color:var(--gray)">Pilih level dulu:</p><div class="jft-latihan">${Object.keys(LV).map(l => `<button class="btn" onclick="JFT.keUjian('${l}')">${LV[l].jp} ${LV[l].nama}</button>`).join("")}</div></div>`;
  const sesi = pulihSesi();
  const DM = !!(window.DEMO && window.DEMO.on());
  const lama = (b) => [0, 1, 2].map(p => (DM && !demoOk(`b${b}p${p}`))
    ? `<button class="jft-pk demo-lock" onclick="DEMO.lockToast()"><b>Paket ${p + 1}</b><small>🔒 Demo</small></button>`
    : `<button class="jft-pk" onclick="route('jft-paket/b${b}p${p}')"><b>Paket ${p + 1}</b>${lencana(lv, `b${b}p${p}`)}</button>`).join("");
  if (!DM) window.__jftCatatan = await catatanBlok(lv);
  const panel6 = () => BLOK.map((r, b) => `
    <div class="panel jft-blok" data-blok="${b}"><h3>Bab ${r[0]}–${r[1]}</h3>
      ${DM ? "" : `<div class="jft-sub">Soal dari bab ${r[0]}–${r[1]}.</div><div class="jft-paket">${window.__jftTombolBlok(b)}</div>`}
      <details style="margin-top:12px" ${DM ? "open" : ""}><summary style="cursor:pointer">Paket campuran (ada Choukai &amp; Dokkai)</summary><div class="jft-paket">${lama(b)}</div></details>
    </div>`).join("");
  const atas = panelTes(lv, DM);   // juga menyiapkan tombol blok
  const his = LS.get(HIS_KEY(), []).filter(h => h.lv === lv).slice(0, 6);
  const riw = his.length ? `<div class="panel" style="margin-top:12px"><h3>Riwayat terakhir</h3>${his.map(h => `<div class="jft-his"><span>${new Date(h.t).toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span><b>${h.skor ?? Math.round(h.pct * 100) + "%"}</b><small>${esc(h.judul)}</small></div>`).join("")}<button class="btn ghost" style="margin-top:8px" onclick="if(confirm('Hapus riwayat ujian?'))JFT.hapusRiwayat()">Hapus riwayat</button></div>` : "";
  return `
  <div class="jft-wrap">
    <div class="jft-crumb">JFT-Basic › ${LV[lv].nama}</div>
    <h2 style="margin:4px 0 12px">📝 Ujian ${LV[lv].jp} · ${LV[lv].nama}</h2>
    ${DM ? window.DEMO.note(2, 14, "paket ujian") : ""}
    ${sesi ? `<div class="panel"><button class="btn" onclick="JFT.lanjutSesi()">▶ Lanjutkan ujian: ${esc(sesi.judul)} (${labelSesi(sesi)})</button></div>` : ""}
    ${atas.bab}
    <h3 style="margin:16px 0 6px">📦 Tes per 5 Bab</h3>
    ${panel6()}
    ${atas.full}
    <div class="panel jft-blok"><h3>🏁 Tryout</h3><div class="jft-sub">Simulasi penuh standar JFT-Basic: 50 soal · 60 menit · 4 bagian.</div><button class="btn" onclick="route('jft-tryout')">Buka Tryout →</button></div>
    <div class="panel" style="margin-top:12px"><h3>Latihan cepat per bagian JFT</h3><div class="jft-latihan">${URUT.map(s => `<button class="btn ghost" onclick="JFT.latihan('${s}')">${SEK[s].jp} ${SEK[s].nama.split(" ")[0]} (${SEK[s].n})</button>`).join("")}</div></div>
    ${riw}
  </div>`;
}

async function renderTryout() {
  const st = S();
  if (!st.user) { setTimeout(() => route("login"), 0); return '<div class="loading">Memuat…</div>'; }
  const T = await tryoutIdx(); const sesi = pulihSesi();
  const his = LS.get(HIS_KEY(), []).filter(h => h.lv === "tryout").slice(0, 8);
  const tombol = (x) => (demoOk(x.kode) ? `<button class="jft-pk" onclick="route('jft-paket/${x.kode}')"><b>${x.nama}</b><small>${esc(x.ket)}</small>${x.audioKurang ? "<small>⚠ audio belum</small>" : ""}${lencana("tryout", x.kode, true)}</button>`
    : `<button class="jft-pk demo-lock" onclick="DEMO.lockToast()"><b>${x.nama}</b><small>🔒 Demo</small></button>`);
  const L = daftarTryout(T);
  const badan = `<div class="panel jft-simcard"><h3>Standar JFT-Basic</h3>
      <div class="jft-sub"><b>50 soal · 60 menit · 4 bagian</b>: 文字と語彙 → 会話と表現 → 聴解 → 読解. Soal ditulis full bahasa Jepang.</div>
      <div class="jft-paket">${L.standar.map(tombol).join("") || "<small>Segera hadir</small>"}</div></div>
    <details class="panel" style="margin-top:12px"><summary style="cursor:pointer"><b>Paket lama (${L.lama.length})</b> — belum disesuaikan ke standar baru</summary><div class="jft-paket">${L.lama.map(tombol).join("")}</div></details>`;
  return `
  <div class="jft-wrap">
    <div class="jft-crumb">JFT-Basic › Tryout</div>
    <h2 style="margin:4px 0 12px">🏁 TRYOUT — 模擬試験</h2>
    ${sesi && sesi.lv === "tryout" ? `<div class="panel"><button class="btn" onclick="JFT.lanjutSesi()">▶ Lanjutkan: ${esc(sesi.judul)} (${labelSesi(sesi)})</button></div>` : ""}
    ${badan}
    <div class="panel"><h3>Aturan tryout</h3><ul class="jft-ul">
      <li>Dalam satu bagian kamu boleh meninjau dan mengubah jawaban. Setelah pindah ke bagian berikutnya, bagian sebelumnya <b>terkunci</b>.</li>
      <li>Bagian Listening: audio hanya dua kali putar dan tidak bisa kembali ke soal sebelumnya.</li>
      <li>Timer 60 menit terus berjalan walau halaman ditutup. Waktu habis = otomatis dikumpulkan.</li>
      <li>Bobot nilai: Dokkai &amp; Choukai 2x lebih besar daripada Kotoba, Kanji, Bunpou, dan Ekspresi.</li><li>Hasil: skor estimasi, benar/salah per bagian, kunci, pembahasan, dan rekomendasi belajar.</li></ul>
      <div class="jft-hint">Suara: VOICEVOX:青山龍星・玄野武宏・麒ヶ島宗麟・もち子(cv 明日葉よもぎ)・後鬼・九州そら</div>
      <div class="jft-note">⚠ Soal dibuat orisinal oleh Shirose Nihongo untuk latihan. Skor adalah <b>estimasi</b>, bukan sertifikasi atau skor resmi JFT-Basic dari Japan Foundation.</div></div>
    ${his.length ? `<div class="panel" style="margin-top:12px"><h3>Riwayat tryout</h3>${his.map(h => `<div class="jft-his"><span>${new Date(h.t).toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span><b>${h.skor ?? Math.round(h.pct * 100) + "%"}</b><small>${esc(h.judul)}</small></div>`).join("")}</div>` : ""}
    <div style="margin-top:12px"><button class="btn ghost" onclick="route('jft')">← Kembali ke JFT-Basic</button></div>
  </div>`;
}

async function renderPaket(params) {
  const st = S(); const kode = (params || [])[0]; const k = parseKode(kode); const lv = k && diTryout(k) ? "tryout" : st.level;
  if (!st.user || !k || (!diTryout(k) && !LV[lv])) { setTimeout(() => route(k && diTryout(k) ? "jft-tryout" : "jft-ujian"), 0); return '<div class="loading">Memuat…</div>'; }
  if (k.jenis === "try" && !(await tryoutIdx()).paket[k.p]) { setTimeout(() => route("jft-tryout"), 0); return '<div class="loading">Memuat…</div>'; }
  if (!demoOk(kode)) return window.DEMO.lockedPanel("Paket JFT terkunci (Demo)", "jft-ujian", "Akun Demo hanya membuka 2 paket ujian JFT (Bab 1–6, Paket 1 & 2).");
  const qTes = k.jenis === "tes" ? await paketTes(lv, k.bab, k.j) : null;
  if (qTes && !qTes.length) return `<div class="jft-wrap"><div class="panel"><h3>Belum ada soal</h3><div class="jft-sub">${labelTes(k.bab)} belum punya data ${TES_NAMA[k.j]}.</div><button class="btn" onclick="route('jft-ujian')">← Daftar ujian</button></div></div>`;
  const qPenuh = k.jenis === "penuh" ? await paketPenuh(lv, k.j, k.ke) : null;
  const np = diTryout(k) ? await namaPaket(k) : null;
  const rekom = qTes ? menitTes(qTes.length) : 25;
  window.__jftMenit = qPenuh ? MENIT_PENUH : rekom;
  let isi = "";
  if (qPenuh) isi = `<li>${PENUH[k.j]} dari seluruh bab</li><li>Total <b>${qPenuh.length} soal</b></li>`;
  else if (qTes) isi = TES_JENIS[k.j].map(s => `<li>${SEK[s].jp} ${SEK[s].nama} (${qTes.filter(q => q.sec === s).length})</li>`).join("") + `<li>Total <b>${qTes.length} soal</b> · ${labelTes(k.bab).toLowerCase()}</li>`;
  else if (k.jenis === "bab") isi = `<li>語彙 Kotoba (8)</li><li>漢字 Kanji (6)</li><li>文法 Bunpou (6)</li><li>聴解 Choukai (5) — suara VOICEVOX</li><li>読解 Dokkai (4) — panflet</li><li>Total <b>29 soal</b> dari bab ${BLOK[k.blok][0]}–${BLOK[k.blok][1]}</li>`;
  else isi = URUT.map(s => `<li>${SEK[s].jp} ${SEK[s].nama} (${SEK[s].n})</li>`).join("") + "<li>Total <b>50 soal</b></li>";
  const pkL = k.jenis === "try" ? (await tryoutIdx()).paket[k.p] : null; const latihanPk = !!(pkL && pkL.latihan);
  if (latihanPk) isi = `<li>会話・表現 Ungkapan dalam percakapan</li><li>3 pilihan jawaban</li><li>Total <b>${pkL.n != null ? pkL.n : (pkL.soal || []).length} soal</b></li>`;
  const namaLv = lv === "tryout" ? "Tryout" : LV[lv].nama;
  const bebas = k.jenis === "bab" || k.jenis === "tes";
  const waktu = bebas ? `<h3>⏱ Pengaturan waktu</h3><div class="jft-sub">Rekomendasi: <b>${rekom} menit</b>. Kamu boleh memilih sendiri.</div>
      <div class="jft-wk">${(rekom === 25 ? [15, 20, 25, 30] : [...new Set([Math.max(5, rekom - 5), rekom, rekom + 5, rekom + 10])]).map(m => `<button class="${m === rekom ? "on" : ""}" onclick="JFT.waktu(${m},this)">${m} menit${m === rekom ? " ★" : ""}</button>`).join("")}<button id="jft-wk-c" onclick="JFT.waktuCustom()">Custom</button></div>`
    : `<h3>⏱ Waktu</h3><div class="jft-sub">${qPenuh ? `${MENIT_PENUH} menit (tetap).` : "60 menit (tetap, seperti ujian asli)."}</div>`;
  const aturan = bebas || qPenuh ? `<li>Soal bebas dibuka ulang sebelum dikumpulkan.</li>` : `<li>Dalam satu bagian soal bebas dibuka ulang; bagian yang sudah selesai terkunci.</li><li>Listening: audio 2× putar, tidak bisa kembali ke soal sebelumnya.</li><li>Skor dihitung estimasi skala 10–250 (lulus A2 ≥ 200).</li>`;
  // Hasil sebelumnya untuk paket ini: tampil dulu, bisa direview sebelum mengulang.
  const lalu = LS.get(HIS_KEY(), []).filter(h => h.kode === kode);
  const h0 = lalu[0];
  const lastBox = h0 ? `<div class="panel" style="margin-bottom:12px;border:1px solid var(--gold,#f5b942);"><h3>📌 Hasil ujian sebelumnya</h3>
      <div style="font-size:30px;font-weight:800;">${h0.skor ?? Math.round(h0.pct * 100) + "%"} <span style="font-size:13px;font-weight:600;color:var(--gray);">${h0.benar}/${h0.total} benar · ${new Date(h0.t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span></div>
      ${lalu.length > 1 ? `<div class="jft-sub">Percobaan lain: ${lalu.slice(1, 5).map(x => `<a style="cursor:pointer;text-decoration:underline" onclick="route('jft-hasil/${x.t}')">${x.skor ?? Math.round(x.pct * 100) + "%"}</a>`).join(" · ")}</div>` : ""}
      <div class="jft-aksi" style="margin-top:8px"><button class="btn" onclick="route('jft-hasil/${h0.t}')">📖 Lihat hasil &amp; review</button> <button class="btn ghost" onclick="route('jft-riwayat')">📊 Semua riwayat</button></div>
      <div class="jft-sub">Mau coba lagi? Tekan <b>Mulai</b> di bawah. Nilai lama tetap tersimpan.</div></div>` : "";
  const panelWaktu = latihanPk ? `<h3>📝 Mode latihan</h3><ul class="jft-ul"><li>Kunci &amp; pembahasan baru muncul setelah semua soal dikumpulkan.</li><li>Nilai latihan tidak masuk riwayat ujian.</li></ul>`
    : `${waktu}<ul class="jft-ul"><li>Timer tetap berjalan walau halaman di-refresh atau ditutup.</li><li>Jawaban tersimpan otomatis di perangkat ini.</li><li>Jika waktu habis, ujian dikumpulkan otomatis.</li><li>Kunci jawaban tampil setelah ujian dikumpulkan.</li>${aturan}</ul>`;
  return `
  <div class="jft-wrap">
    <div class="jft-crumb">JFT-Basic › ${namaLv} › ${np ? np.nama : k.jenis === "penuh" ? `Test Full › ${PENUH[k.j]} ${k.ke}` : k.jenis === "tes" ? `${labelTes(k.bab)} › ${TES_NAMA[k.j]}` : `Bab ${BLOK[k.blok][0]}–${BLOK[k.blok][1]}`}</div>
    <h2 style="margin:4px 0 12px">${esc(np ? `Tryout JFT-Basic · ${np.nama} — ${np.ket}` : judulKode(lv, k))}</h2>
    ${lastBox}
    <div class="jft-grid2">
      <div class="panel"><h3>Isi paket</h3><ul class="jft-ul">${isi}</ul></div>
      <div class="panel">${panelWaktu}
        <button class="btn jft-go" onclick="JFT.mulaiDariIntro('${kode}')">▶ ${latihanPk ? "Mulai latihan" : h0 ? "Mulai ujian ulang" : "Mulai Ujian"}</button></div>
    </div>
  </div>`;
}

function renderTes() {
  if (J && !J.selesai) { startTick(); return renderSoal(); }
  const s = pulihSesi();
  if (s) {
    J = s;
    if (J.kadaluarsa) { setTimeout(() => { toastP("Waktu ujian sudah habis, jawabanmu dikumpulkan"); selesaiSesi(); }, 0); return '<div class="loading">Mengumpulkan jawaban…</div>'; }
    startTick(); return renderSoal();
  }
  setTimeout(() => route("jft-ujian"), 0); return '<div class="loading">Memuat…</div>';
}

const SARAN = {
  vocab: ["文字・語彙", "Ulangi Kotoba dan Kanji tiap bab (menu materi JFT), lalu kerjakan Latihan cepat 文字・語彙."],
  conv: ["会話・表現", "Pelajari ulang Bunpou & ungkapan sehari-hari lewat Slide Bunpou, lalu Latihan cepat 会話・表現."],
  listening: ["聴解", "Perbanyak mendengar: Latihan cepat 聴解, dengarkan audio Kotoba, dan tirukan (shadowing) dialognya."],
  reading: ["読解", "Biasakan membaca pengumuman, jadwal, dan pesan pendek; cari kata kunci (tanggal, jam, tempat, harga) lebih dulu."],
};
function rekomendasi(r) {
  const lemah = Object.entries(r.per).filter(([s, x]) => x.total && x.benar / x.total < 0.7).sort((a, b) => a[1].benar / a[1].total - b[1].benar / b[1].total);
  if (!lemah.length) return `<div class="jft-note" style="border-color:#22c55e">🎯 <b>Rekomendasi belajar:</b> semua bagian ≥ 70%. Coba paket tryout lain untuk menjaga kestabilan skor.</div>`;
  return `<div class="jft-note"><b>🎯 Rekomendasi belajar</b><ul class="jft-ul">${lemah.map(([s, x]) => `<li><b>${SARAN[s][0]}</b> (${Math.round(100 * x.benar / x.total)}%): ${SARAN[s][1]}</li>`).join("")}</ul></div>`;
}
function renderRiwayat() {
  const his = LS.get(HIS_KEY(), []);
  const nilai = (h) => h.skor ?? Math.round(h.pct * 100) + "%";
  const rata = his.length ? Math.round(his.reduce((a, h) => a + (h.pct || 0), 0) / his.length * 100) : 0;
  const terbaik = his.length ? Math.max(...his.map(h => Math.round((h.pct || 0) * 100))) : 0;
  const rows = his.map(h => `<div class="jft-his" style="cursor:pointer" onclick="route('jft-hasil/${h.t}')"><span>${new Date(h.t).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit" })}</span><b>${nilai(h)}</b><small>${esc(h.judul)} · ${h.benar}/${h.total}${LS.get(REV_KEY(h.t), null) ? " · 📋" : ""}</small></div>`).join("");
  return `<div class="jft-wrap"><div class="panel"><h2>📊 Riwayat ujian JFT</h2>
    ${his.length ? `<div class="jft-sub">${his.length} ujian · rata-rata ${rata}% · terbaik ${terbaik}%</div><div class="jft-sub">Ketuk satu ujian untuk melihat nilainya lagi. Tanda 📋 = kunci &amp; pembahasan masih bisa dibuka.</div>${rows}`
      : `<div class="jft-sub">Belum ada riwayat. Kerjakan ujian atau tryout dulu.</div>`}
    <div class="jft-aksi" style="margin-top:12px"><button class="btn ghost" onclick="route('jft-ujian')">↩ Daftar ujian</button> <button class="btn ghost" onclick="route('jft-tryout')">Tryout</button></div>
  </div></div>`;
}
function renderHasil(params) {
  const t = (params || [])[0];
  let r = t ? (LS.get(HIS_KEY(), []).find(h => String(h.t) === String(t)) || null) : LS.get(HIS_KEY() + ":last", null);
  if (r && t) r = { ...r, review: LS.get(REV_KEY(r.t), null) };
  if (!r) { setTimeout(() => route("jft-ujian"), 0); return '<div class="loading">Memuat…</div>'; }
  const sim = r.mode === "sim"; const b = sim ? bandJft(r.skor) : gradeBab(r.pct);
  const bars = Object.entries(r.per).map(([s, x]) => { const p = x.total ? Math.round(100 * x.benar / x.total) : 0; return `<div class="jft-bar"><div class="l">${SEK[s].jp} ${SEK[s].nama}</div><div class="t"><i style="width:${p}%"></i></div><div class="v">${x.benar}/${x.total} · ${p}%</div></div>`; }).join("");
  const rv = (r.review || []).map((x, i) => {
    const ok = bener(x, x.u);
    return `<div class="jft-rv ${ok ? "ok" : "ng"}"><div class="h">${i + 1}. ${ok ? "✅" : "❌"} <small>${SEK[x.sec].jp}</small></div>
      ${x.fl ? renderFlyer(x.fl) : x.p ? `<div class="jft-passage">${nl(x.p)}</div>` : ""}${x.say ? `<div class="jft-passage">🎧 ${nl(x.say)}</div>` : ""}${x.emo ? `<div class="jft-bigemo">${x.emo}</div>` : ""}
      ${gambarSoal(x)}${x.pre ? `<div class="jft-pre">${esc(x.pre)}</div>` : ""}<div class="q">${rb(x.q)}</div>
      <div class="a">Jawabanmu: ${tampilJwb(x, x.u)}${ok ? "" : `<br>Benar: <b>${tampilKunci(x)}</b>`}</div>
      ${x.n ? `<div class="n">💡 ${esc(x.n)}</div>` : ""}${penjelasanHtml(x)}${x.ref ? `<div class="n">📚 Referensi: ${esc(x.ref)}</div>` : ""}</div>`;
  }).join("");
  return `
  <div class="jft-wrap">
    <div class="panel jft-hasil">
      <div class="jp">${esc(r.judul)}</div>
      ${sim ? `<div class="jft-sub" style="margin-bottom:2px">Estimasi skor latihan (simulasi) — bukan skor resmi</div><div class="skor" style="color:${b.c}">${r.skor < 145 ? `${r.skor}<small> / 250 *</small>` : `${r.skor}<small> / 250</small>`}</div>
        <div class="band" style="background:${b.c}22;border-color:${b.c};color:${b.c}">${b.k} — ${b.t}</div>
        <div class="jft-skala"><i style="left:${Math.min(100, (r.skor - 10) / 2.4)}%"></i><span style="left:${(145 - 10) / 2.4}%">145</span><span style="left:${(175 - 10) / 2.4}%">175</span><span style="left:${(200 - 10) / 2.4}%">200</span></div>`
      : `<div class="skor" style="color:${b.c}">${Math.round(r.pct * 100)}<small>%</small></div><div class="band" style="background:${b.c}22;border-color:${b.c};color:${b.c}">${b.t}</div>`}
      <div class="jft-sub">Benar ${r.benar} dari ${r.total} soal · ${Math.floor(r.detik / 60)} menit ${r.detik % 60} detik</div>
      <table class="jft-ringkas"><tbody>
        <tr><td>Total soal</td><td>${r.total}</td></tr><tr><td>Benar</td><td>${r.benar}</td></tr><tr><td>Salah / kosong</td><td>${r.total - r.benar}</td></tr><tr><td>Akurasi</td><td>${Math.round(r.pct * 100)}%</td></tr>
        ${sim ? `<tr><td>Estimasi skor latihan</td><td>${r.skor} <small>(simulasi)</small></td></tr><tr><td>Estimasi level latihan</td><td>${b.k === "*" ? "* (di bawah 145)" : b.k}</td></tr>` : ""}</tbody></table>
      <div class="jft-bars">${bars}</div>
      ${sim ? `<div class="jft-note">⚠ Ini <b>estimasi latihan internal</b> Shirose Nihongo: persentase benar dipetakan secara linear ke skala 10–250 (0%→10, 50%→145, 70%→200, 100%→250). Skor JFT-Basic resmi dihitung Japan Foundation/Prometric dengan metode equating (bobot tiap soal berbeda), jadi angka ini <b>bukan</b> skor atau sertifikasi resmi. Rentang resmi: 145–174 A1 · 175–199 A2.1 · 200–250 A2.2 (A2) · di bawah 145 tidak ditampilkan (*).</div>` : ""}
      ${sim ? rekomendasi(r) : ""}
      <div class="jft-sub" style="margin-top:14px"><b>Selanjutnya?</b> Pilih salah satu:</div>
      <div class="jft-aksi">
        ${r.review ? `<button class="btn" onclick="JFT.tampilReview();this.remove()">📋 Lihat kunci &amp; pembahasan</button>` : `<span class="jft-sub">Pembahasan ujian lama tidak tersimpan, hanya nilainya.</span>`}
        ${r.kode && (r.mode !== "latihan" || /^try/.test(r.kode)) ? `<button class="btn gold" onclick="JFT.ulangi('${esc(r.kode)}')">🔄 Ulangi ujian sekali lagi</button>` : ""}
        ${sim ? `<button class="btn gold" data-d='${esc(JSON.stringify({ nama: window.__SHIROSE_STATE?.siswa?.nama || "", judul: r.judul, hasil: `Estimasi ${r.skor} / 250`, sub: `Level latihan ${b.k === "*" ? "di bawah 145" : b.k} · benar ${r.benar}/${r.total}`, warna: b.c }))}' onclick="import('./js/sertifikat.js').then(m=>m.unduh(JSON.parse(this.dataset.d)))">🎓 Sertifikat simulasi</button>` : ""}
        <button class="btn ghost" onclick="route('jft-riwayat')">📊 Riwayat nilai sebelumnya</button>
        <button class="btn ghost" onclick="route('${r.lv === "tryout" ? "jft-tryout" : "jft-ujian"}')">↩ ${r.lv === "tryout" ? "Daftar tryout" : "Daftar ujian"}</button>
      </div>
    </div>
    <div id="jft-review" hidden><div class="jft-sub" style="margin:8px 0">💡 Ketuk kata bergaris titik-titik untuk melihat rangkumannya.</div>${rv}</div>
  </div>`;
}

export const JFT_ROUTES = {
  jft: () => renderHub(),
  "jft-ujian": () => renderUjian(),
  "jft-tryout": () => renderTryout(),
  "jft-paket": (p) => renderPaket(p),
  "jft-tes": () => renderTes(),
  "jft-hasil": (p) => renderHasil(p),
  "jft-riwayat": () => renderRiwayat(),
};
let _FB = null;
// Kirim riwayat JFT lama (tersimpan di HP) ke Firestore sekali saja, supaya guru bisa melihat nilainya.
function sinkronLama() {
  try {
    if (!_FB || !_FB.simpanHasilJft || !S().user || S().user.isAnonymous) return false;
    const fk = "shirose-jft-synced50:" + uid(); if (LS.get(fk, false)) return true;
    const his = LS.get(HIS_KEY(), []);
    Promise.all(his.map(h => _FB.simpanHasilJft(h).catch(() => {}))).then(() => LS.set(fk, true));
    return true;
  } catch (e) { return false; }
}
export function initJft(fb, loadMateri) {
  window.__loadMateri = loadMateri; _FB = fb;
  [6000, 25000, 60000].forEach(ms => setTimeout(sinkronLama, ms));
}
