/* =====================================================================
 * GAME CENTER — mini game kosakata (berdiri sendiri, tanpa level lock)
 * Data   : ./data/kosakata-{n5..n1}.json (sudah ada) — tidak ada data baru.
 * Skor   : localStorage `shirose-game:{uid}` (terbaik per game+level).
 * Hadiah : window.awardXP (dompet tunggal), maksimal HADIAH_MAKS permainan berhadiah per hari.
 * Route  : #game (hub); tiap game berjalan di dalam halaman hub (tanpa rute sendiri)
 * ===================================================================== */
const S = () => window.__SHIROSE_STATE || window.state || {};
const uid = () => S().user?.uid || "guest";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LV = ["n5", "n4", "n3", "n2", "n1"];
const HADIAH_MAKS = 5;   // shortcut: batas harian di sisi klien (bisa diakali lewat DevTools), pindah ke server bila ada papan peringkat global
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
const KEY = () => "shirose-game:" + uid();
const hari = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);   // WIB (UTC+7)
let lvl = LS.get("shirose-game-lv", "n5");
/* materi: JLPT (level N5-N1), JFT (kosakata Basic) atau SSW (satu bidang kerja). Kunci sumber dipakai untuk data & skor terbaik. */
let mat = LS.get("shirose-game-materi", "jlpt"), bid = LS.get("shirose-game-bidang", "building-cleaning");
const BIDANG = [["building-cleaning", "🧹 Kebersihan Gedung"], ["kaigo", "🤝 Kaigo"], ["kaigo-jp", "🤝 Kaigo (JP)"], ["food-manufacturing", "🍞 Manufaktur Makanan"], ["food-service", "🍜 Restoran"], ["food-service-jp", "🍜 Restoran (JP)"], ["agriculture", "🌾 Pertanian"], ["construction", "🏗️ Konstruksi"], ["construction-bangunan", "🏢 Bangunan"], ["construction-lifeline", "🔧 Lifeline"], ["accommodation", "🏨 Akomodasi"], ["livestock", "🐄 Peternakan"], ["fishery", "🐟 Perikanan"], ["auto-maintenance", "🔧 Perawatan Mobil"], ["jaim-machine-metal", "⚙️ Mesin & Logam"], ["jaim-elec-electronic", "🔌 Elektrik"], ["jaim-metal-surface", "🧪 Permukaan Logam"], ["wood-industry", "🪵 Industri Kayu"], ["auto-transport", "🚚 Transportasi Mobil"], ["forestry", "🌲 Kehutanan"], ["linen-supply", "🧺 Linen"], ["railway-track", "🛤️ Kereta: Rel"], ["railway-electrical", "⚡ Kereta: Listrik"], ["railway-vehicle", "🚆 Kereta: Manufaktur"], ["shipbuilding", "🚢 Perkapalan"], ["logistics", "📦 Logistik"], ["recycling", "♻️ Daur Ulang"], ["aviation-gh", "🛫 Ground Handling"], ["aviation-am", "✈️ Aircraft Maintenance"]];
const sumber = () => mat === "jft" ? "ir0" : mat === "ssw" ? "ssw-" + bid : lvl;
const namaSumber = () => mat === "jft" ? "JFT" : mat === "ssw" ? (BIDANG.find(b => b[0] === bid) || [0, bid])[1].replace(/^\S+\s/, "") : lvl.toUpperCase();
let SSWK = null;   // ssw-core (akses bidang dari guru), dimuat sekali
const bidangBuka = (slug) => { try { return !SSWK || SSWK.sswAllowed(slug); } catch (e) { return true; } };
let G = null;   // permainan yang sedang jalan

import * as LAIN from "./game-lain.js?v=20261233d";
const GAMES = {
  rain: { judul: "Rain", jp: "言葉の雨", desk: "Kata jatuh dari atas, jawab arti yang paling bawah sebelum menyentuh tanah", ikon: "🌧️", warna: "#3b82f6" },
  kilat: { judul: "Speed Round", jp: "意味ダッシュ", desk: "60 detik, jawab sebanyak mungkin (salah = -3 detik)", ikon: "⚡", warna: "#f59e0b" },
  kartu: { judul: "Memory Match", jp: "神経衰弱", desk: "Pasangkan kata dan artinya, 90 detik", ikon: "🃏", warna: "#8b5cf6" },
  shiri: { judul: "Shiritori", jp: "しりとり", desk: "Sambung kata dari kana terakhir (akhiran ん = kalah)", ikon: "🔗", warna: "#10b981" },
  susun: { judul: "Susun Kalimat", jp: "文づくり", desk: "Ketuk potongan kata sesuai urutan yang benar", ikon: "🧩", warna: "#ef4444" },
  lawan: { judul: "Lawan Kata", jp: "対義語", desk: "Pilih lawan kata (対義語)", ikon: "↔️", warna: "#ec4899" },
  sinonim: { judul: "Persamaan Kata", jp: "類義語", desk: "Pilih kata yang artinya mirip (類義語)", ikon: "🤝", warna: "#14b8a6" },
  dengar: { judul: "Dengar", jp: "聴き取り", desk: "Dengarkan suaranya, pilih jawabannya", ikon: "🎧", warna: "#f97316" },
  partikel: { judul: "Partikel", jp: "助詞", desk: "Isi kalimat dengan partikel yang tepat", ikon: "は", warna: "#06b6d4" },
  trans: { judul: "Transitif ⇔ Intransitif", jp: "自動詞・他動詞", desk: "Pilih pasangan kata kerja 自動詞/他動詞", ikon: "⇄", warna: "#a855f7" },
  ulang: { judul: "Ulangi yang Salah", jp: "復習", desk: "Latih ulang kata yang pernah kamu salah", ikon: "🔁", warna: "#22c55e" },
  yt: { judul: "YouTube", jp: "動画で学ぶ", desk: "Belajar dari video dengan subtitle yang bisa diketuk (JLPT, JFT, SSW). Segera hadir.", ikon: "▶️", segera: true },
  baca: { judul: "Tebak Bacaan", jp: "読みクイズ", desk: "Lihat kanji, pilih cara bacanya yang benar. 10 soal, nyawa 3.", ikon: "📖", warna: "#eab308" },
};

const cache = {};
async function vocab(l) {
  if (cache[l]) return cache[l];
  const ssw = l.startsWith("ssw-");
  const r = await fetch(ssw ? `./data/ssw/${l.slice(4)}/vocab.json` : `./data/kosakata-${l}.json`);
  if (!r.ok) throw new Error("Data kosakata " + l.toUpperCase() + " belum tersedia");
  let d = await r.json(); if (d && d.items) d = d.items;
  d = d.filter(w => !w.pindah);
  // hanya kata sederhana: ada arti, tidak terlalu panjang, bukan frasa
  const mk = ssw ? 8 : 6;
  cache[l] = (d || []).filter(w => !w.pindah && w.kata && w.kana && w.arti && w.kata.length <= mk && w.arti.length <= 40 && !/[\s、。]/.test(w.kata));
  return cache[l];
}
const best = (g) => LS.get(KEY(), {})[g + ":" + sumber()] || 0;
function simpanBest(g, skor) {
  const d = LS.get(KEY(), {}); const k = g + ":" + sumber();
  if (skor > (d[k] || 0)) { d[k] = skor; LS.set(KEY(), d); return true; }
  return false;
}
async function hadiah(skor) {
  const d = LS.get(KEY() + ":hadiah", { t: "", n: 0 });
  if (d.t !== hari()) { d.t = hari(); d.n = 0; }
  if (d.n >= HADIAH_MAKS || skor < 30) { LS.set(KEY() + ":hadiah", d); return null; }
  d.n++; LS.set(KEY() + ":hadiah", d);
  const xp = Math.min(40, 5 + Math.floor(skor / 15)), koin = Math.floor(xp / 2);
  try { if (window.awardXP) await window.awardXP(xp, koin); } catch (e) {}
  return { xp, koin, sisa: HADIAH_MAKS - d.n };
}
const OPT = { furi: LS.get("shirose-game-furi", true), arti: LS.get("shirose-game-arti", true) };
OPT.waktu = LS.get("shirose-game-waktu", "normal");
const WK = { santai: 1.7, normal: 1, cepat: 0.65, tanpa: 0 };
const mWaktu = () => WK[OPT.waktu] || 1.7;   // game berhitung mundur / Rain: "tanpa batas" dianggap santai
const musikAktif = () => LS.get("shirose-musik", {}).aktif !== false;
const musik = (id) => import("./musik.js?v=20261229gb1").then(m => { if (id !== undefined) m.Musik.tema(id); return m.Musik; }).catch(() => null);
const ADA_KANJI = /[\u4e00-\u9fff]/;
const rbStr = (kata, kana) => (OPT.furi && kana && kana !== kata && ADA_KANJI.test(kata)) ? `<ruby>${esc(kata)}<rt>${esc(kana)}</rt></ruby>` : esc(kata);
const optMini = () => `<span class="gc-om"><button class="${OPT.furi ? "on" : ""}" data-k="furi" onclick="GC.optIn('furi')" title="Furigana">あ</button><button class="${OPT.arti ? "on" : ""}" data-k="arti" onclick="GC.optIn('arti')" title="Arti">ID</button><button class="${musikAktif() ? "on" : ""}" data-k="musik" onclick="GC.optIn('musik')" title="Musik">♪</button></span>`;
const KANA = new Map();   // kata → kana (diisi saat game mulai), dipakai game yang datanya tidak membawa bacaan
const root = () => document.getElementById("gc-root");
const opsiBar = () => `<div class="gc-lv gc-opt"><button class="${OPT.furi ? "on" : ""}" onclick="GC.opt('furi')">あ Furigana ${OPT.furi ? "ON" : "OFF"}</button><button class="${OPT.arti ? "on" : ""}" onclick="GC.opt('arti')">🇮🇩 Arti ${OPT.arti ? "ON" : "OFF"}</button><button class="${musikAktif() ? "on" : ""}" onclick="GC.opt('musik')">🎵 Musik ${musikAktif() ? "ON" : "OFF"}</button></div>`;
const WAKTU = [["santai", "🐢 Santai"], ["normal", "⏱ Normal"], ["cepat", "⚡ Cepat"], ["tanpa", "∞ Tanpa batas"]];
const waktuBar = () => `<div class="gc-lv gc-opt gc-wk"><small>Waktu per soal:</small>${WAKTU.map(([k, n]) => `<button class="${OPT.waktu === k ? "on" : ""}" onclick="GC.setWaktu('${k}')">${n}</button>`).join("")}</div>`;
const bidangSaya = () => BIDANG.filter(([k]) => bidangBuka(k));
const MATERI = [["jlpt", "JLPT"], ["jft", "JFT"], ["ssw", "SSW"]];
const hanyaN5 = () => !!window.akunTerkunci?.();   // demo habis / belum berlangganan: hanya N5
const materiBar = () => hanyaN5() ? "" : `<div class="gc-lv gc-mat"><small>Pilih materi:</small>${MATERI.filter(([k]) => k !== "ssw" || bidangSaya().length).map(([k, n]) => `<button class="${k === mat ? "on" : ""}" onclick="GC.setMateri('${k}')">${n}</button>`).join("")}</div>`;
const bidangBar = () => `<div class="gc-lv gc-bid">${bidangSaya().map(([k, n]) => `<button class="${k === bid ? "on" : ""}" onclick="GC.setBidang('${k}')">${n}</button>`).join("")}</div>`;
const tingkatBar = () => mat === "jlpt" ? lvBar() : mat === "ssw" ? bidangBar() : `<p class="gc-sub" style="text-align:center;margin:0 0 10px">Kosakata JFT-Basic (A1–A2)</p>`;
const lvBar = () => `<div class="gc-lv">${LV.map(l => `<button class="${l === lvl ? "on" : ""}" onclick="GC.lv('${l}')">${hanyaN5() && l !== "n5" ? "🔒" : ""}${l.toUpperCase()}</button>`).join("")}</div>`;

/* ============================== hub ============================== */
export async function renderGameHub() {
  if (!SSWK) { try { SSWK = await import("./ssw-core.js?v=20270101c"); await SSWK.loadKelasAkses(); } catch (e) {} }
  if (mat === "ssw" && !bidangBuka(bid)) { const b0 = bidangSaya()[0]; if (b0) bid = b0[0]; else mat = "jlpt"; }   // pilihan lama yang belum/tidak lagi terbuka
  if (hanyaN5()) { mat = "jlpt"; lvl = "n5"; }
  musik("ruanggame");
  const kartu = Object.entries(GAMES).map(([id, g]) => `
    <div class="gc-row">
      <button class="gc-main" onclick="GC.mulai('${id}')">
        <span class="gc-ik">${g.ikon}</span>
        <span class="gc-tx"><b>${g.judul}</b><span class="gc-jp">${g.jp}</span><span class="gc-ds">${g.desk}</span></span>
        <span class="gc-go">›</span>
      </button>
      ${g.segera ? `<span class="gc-segera">Segera</span>` : `<button class="gc-skorbtn" onclick="GC.skor('${id}')">🏆 Skor</button>`}
    </div>`).join("");
  return `<div class="gc-wrap" id="gc-root">
    <div class="gc-head"><div class="jp">ゲームの部屋</div><h1>Ruang Game</h1>
    <p>Main sambil mengulang kosakata. Atur furigana &amp; arti di bawah (berlaku untuk semua game). Atur waktu per soal sebelum main. Hadiah XP &amp; koin diberikan untuk ${HADIAH_MAKS} permainan pertama tiap hari.</p></div>
    ${materiBar()}${tingkatBar()}${opsiBar()}${waktuBar()}<div class="gc-list">${kartu}</div></div>`;
}

/* ============================== kontrol ============================== */
const GC = window.GC = {
  setMateri(m) { mat = m; LS.set("shirose-game-materi", m); this.hub(); },
  setBidang(b) { if (!bidangBuka(b)) { if (window.toast) window.toast("🔒 Bidang ini belum dibuka guru untuk akunmu"); return; } bid = b; LS.set("shirose-game-bidang", b); this.hub(); },
  setWaktu(w) { OPT.waktu = w; LS.set("shirose-game-waktu", w); this.hub(); },
  optIn(k) { if (k === "musik") { musik().then(M => { if (!M) return; M.setAktif(!M.aktif()); if (window.__musikSync) window.__musikSync(); document.querySelectorAll(".gc-om [data-k=musik]").forEach(b => b.classList.toggle("on", M.aktif())); }); return; } OPT[k] = !OPT[k]; LS.set("shirose-game-" + k, OPT[k]); document.querySelectorAll(`.gc-om [data-k=${k}]`).forEach(b => b.classList.toggle("on", OPT[k])); },
  opt(k) { if (k === "musik") { musik().then(M => { if (M) M.setAktif(!M.aktif()); this.hub(); }); return; } OPT[k] = !OPT[k]; LS.set("shirose-game-" + k, OPT[k]); this.hub(); },
  lv(l) { if (hanyaN5() && l !== "n5") return window.openPricing?.(0); lvl = l; LS.set("shirose-game-lv", l); this.hub(); },
  async hub() { stop(); const el = root(); if (el) el.outerHTML = await renderGameHub(); },
  async mulai(id) {
    stop();
    const el = root(); if (!el) return;
    if (id === "yt" && hanyaN5()) return window.openPricing?.(0);
    if (id === "yt") return GC.yt();
    el.innerHTML = `<div class="gc-msg">Memuat…</div>`;
    let v;
    if (mat === "ssw" && !bidangBuka(bid)) { el.innerHTML = `<div class="gc-msg">🔒 Bidang ${esc(namaSumber())} belum dibuka guru untuk akunmu. Pilih bidang lain.</div><button class="btn" onclick="GC.hub()">Kembali</button>`; return; }
    try { v = await vocab(sumber()); } catch (e) { el.innerHTML = `<div class="gc-msg">${esc(e.message)}</div><button class="btn" onclick="GC.hub()">Kembali</button>`; return; }
    if (v.length < 12) { el.innerHTML = `<div class="gc-msg">Kosakata level ini terlalu sedikit untuk game.</div><button class="btn" onclick="GC.hub()">Kembali</button>`; return; }
    if (OPT.furi && KANA.size === 0) { try { for (const l of LV) for (const w of await vocab(l)) if (!KANA.has(w.kata)) KANA.set(w.kata, w.kana); } catch (e) {} }
    for (const w of v) if (!KANA.has(w.kata)) KANA.set(w.kata, w.kana);
    G = { id, v, skor: 0, combo: 0, maks: 0, benar: 0, salah: 0, noQT: id === "kilat" || id === "rain" || id === "kartu", qdetik: ({ lawan: 10, sinonim: 12, partikel: 15, trans: 12, dengar: 12, baca: 12, ulang: 12 })[id] || 12 };
    musik(id === "dengar" ? null : id === "rain" || id === "kilat" ? "maingame" : "mikir");
    ({ kilat: mulaiKilat, kartu: mulaiKartu, baca: mulaiBaca, rain: () => LAIN.rain(C), shiri: () => LAIN.shiritori(C), susun: () => LAIN.susun(C), lawan: () => LAIN.lawan(C), sinonim: () => LAIN.sinonim(C), dengar: () => LAIN.dengar(C), partikel: () => LAIN.partikel(C), trans: () => LAIN.trans(C), ulang: () => LAIN.ulang(C) })[id]();
  },
  jawab(i) {
    if (!G || !G.jawab) return; const g = G, b = g.benar; g.jawab(i);
    if (!g.tamat) window.Musik?.sfx(g.benar === b ? "salah" : g.combo && g.combo % 5 === 0 ? "combo" : "benar");
  },
  flip(i) { G && G.flip && G.flip(i); },
  aksi(n, i) { G && G.aksi && G.aksi(n, i); },
  /* YouTube belajar: daftar video per bidang + subtitle yang bisa diketuk (js/youtube-belajar.js) */
  async yt(bidang = "jlpt") {
    const el = root(); if (!el) return;
    const M = await import("./youtube-belajar.js?v=20261223c"); GC._yt = { M, bidang, daftar: await M.daftar(bidang) };
    const tab = [["jlpt", "JLPT"], ["jft", "JFT"], ["ssw", "SSW"]];
    const isi = GC._yt.daftar.map((v, i) => `<div class="gc-vid"><button class="gc-vp" onclick="GC.ytPutar(${i})"><span>▶️</span><b>${esc(v.judul)}</b><small>${esc((v.level || "").toUpperCase())}${v.sub || v.subTeks ? " · subtitle" : ""}</small></button>${v.bawaan ? "" : `<button class="gc-x" title="Hapus" onclick="GC.ytHapus('${esc(v.id)}')">🗑</button>`}</div>`).join("");
    el.innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>YouTube</b></div>
      <div class="gc-lv" style="margin-top:12px">${tab.map(([k, n]) => `<button class="${k === bidang ? "on" : ""}" onclick="GC.yt('${k}')">${n}</button>`).join("")}</div>
      ${isi || `<div class="gc-msg">🎬 Belum ada video untuk ${bidang.toUpperCase()}.<br>Tambahkan video pertamamu di bawah.</div>`}
      <div class="gc-btns"><button class="btn" onclick="GC.ytForm()">➕ Tambah video</button></div></div>`;
  },
  ytPutar(i) { const y = GC._yt; musik().then(M => M && M.berhenti()); if (y) y.M.putar(root(), y.daftar[i], () => GC.yt(y.bidang)); },
  ytHapus(id) { const y = GC._yt; if (y && confirm("Hapus video ini dari daftarmu?")) { y.M.hapusSaya(id); GC.yt(y.bidang); } },
  ytForm() {
    const y = GC._yt; if (!y) return;
    root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.yt('${y.bidang}')">✕</button><b>Tambah video (${y.bidang.toUpperCase()})</b></div>
      <div class="yt-form"><label>Link YouTube<input id="yt-u" placeholder="https://www.youtube.com/watch?v=..."></label>
      <label>Judul<input id="yt-j" placeholder="mis. Percakapan di restoran"></label>
      <label>Level (opsional)<input id="yt-l" placeholder="n5 / n4 / ..."></label>
      <label>Subtitle Jepang<textarea id="yt-s" rows="8" placeholder="Tempel SRT, atau tulis per baris:&#10;0:05 いらっしゃいませ | Selamat datang&#10;0:08 二人です | Berdua"></textarea></label>
      <div id="yt-e" class="gc-salah"></div><div class="gc-btns"><button class="btn" onclick="GC.ytSimpan()">Simpan</button></div></div></div>`;
  },
  ytSimpan() {
    const y = GC._yt, g = (id) => document.getElementById(id).value.trim(), e = document.getElementById("yt-e");
    const id = y.M.ambilId(g("yt-u")); if (!id) { e.textContent = "Link YouTube tidak dikenali."; return; }
    if (!g("yt-j")) { e.textContent = "Isi judulnya dulu."; return; }
    y.M.simpanSaya({ id, judul: g("yt-j"), level: g("yt-l").toLowerCase(), bidang: y.bidang, subTeks: g("yt-s") });
    GC.yt(y.bidang);
  },  skor(id) {   // skor terbaik per level untuk game ini
    const g = GAMES[id], d = LS.get(KEY(), {});
    document.getElementById("gc-pop")?.remove();
    const baris = [...LV, "ir0", ...Object.keys(d).filter(k => k.startsWith(id + ":ssw-")).map(k => k.slice(id.length + 1))].map(l => `<div class="gc-pr"><b>${l === "ir0" ? "JFT" : l.startsWith("ssw-") ? "SSW " + l.slice(4) : l.toUpperCase()}</b><span>${d[id + ":" + l] || 0}</span></div>`).join("");
    document.body.insertAdjacentHTML("beforeend", `<div class="gc-pop" id="gc-pop" onclick="if(event.target===this)this.remove()"><div class="gc-pb"><h3>🏆 ${g.judul}</h3><p class="gc-sub">Skor terbaikmu per level</p>${baris}<button class="btn" onclick="document.getElementById('gc-pop').remove()">Tutup</button></div></div>`);
  },
};
/* alat untuk game-lain.js */
const SALAH = () => KEY() + ":salah";
const C = {
  wk: mWaktu, optMini, qt, qtbar, rb: (k, n) => ({ html: rbStr(k, n || KANA.get(k)) }), rbStr: (k, n) => rbStr(k, n || KANA.get(k)), furi: () => OPT.furi, arti: () => OPT.arti, subArti: (t) => OPT.arti ? t : "", G: () => G, root, alive: () => alive(), stop: () => stop(), shuffle, opsi, layarSoal, selesai, lvl: () => mat === "jlpt" ? lvl : "n5",
  catat(w) { const l = LS.get(SALAH(), []).filter(x => x.kata !== w.kata); l.unshift({ kata: w.kata, kana: w.kana, arti: w.arti }); LS.set(SALAH(), l.slice(0, 60)); },
  lupakan(w) { LS.set(SALAH(), LS.get(SALAH(), []).filter(x => x.kata !== w.kata)); },
  salahList: () => LS.get(SALAH(), []),
};
function stop() { if (G && G.timer) clearInterval(G.timer); if (G && G.qtimer) clearTimeout(G.qtimer); G = null; }
/* batas waktu tiap soal: bar menyusut; habis = dianggap salah */
function qtbar() {
  if (!G || !G.qdl) return;
  const play = root() && root().querySelector(".gc-play"); if (!play) return;
  let bar = play.querySelector(".gc-qt"); if (!bar) { play.insertAdjacentHTML("afterbegin", '<div class="gc-qt"><i></i></div>'); bar = play.querySelector(".gc-qt"); }
  const sisa = Math.max(0, G.qdl - Date.now()), el = bar.firstChild;
  el.style.transition = "none"; el.style.width = (sisa / G.qtot * 100) + "%"; void el.offsetWidth; el.style.transition = `width ${sisa / 1000}s linear`; el.style.width = "0%";
}
function qt(detik, habis) {
  if (!G) return; clearTimeout(G.qtimer);
  const m = WK[OPT.waktu]; if (!m) { G.qdl = 0; const b0 = root() && root().querySelector(".gc-qt"); if (b0) b0.remove(); return; }   // tanpa batas waktu
  detik = Math.max(4, Math.round(detik * m));
  G.qtot = detik * 1000; G.qdl = Date.now() + G.qtot; qtbar();
  const g = G; G.qtimer = setTimeout(() => { if (G === g && root()) { window.Musik?.sfx("salah"); habis(); } }, G.qtot);
}
const alive = () => G && root();

function opsi(benarVal, pool, ambil, n = 4) {
  const lain = shuffle(pool.filter(w => ambil(w) !== benarVal)).slice(0, n * 3);
  const set = [benarVal];
  for (const w of lain) { const x = ambil(w); if (!set.includes(x)) set.push(x); if (set.length === n) break; }
  return shuffle(set);
}
function layarSoal(judul, kepala, soal, sub, pilihan) {
  root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>${judul}</b>${optMini()}${kepala}</div>
    <div class="gc-q"><div class="gc-big jp">${soal && soal.html ? soal.html : esc(soal)}</div><div class="gc-sub">${esc(sub || "")}</div></div>
    <div class="gc-opts">${pilihan.map((p, i) => `<button onclick="GC.jawab(${i})">${esc(p)}</button>`).join("")}</div></div>`;
  if (G && !G.noQT) qt(G.qdetik || 12, () => G.jawab && G.jawab(-1));
}
async function selesai(judul, skor, ringkas) {
  if (G) { clearTimeout(G.qtimer); G.tamat = true; }
  window.Musik?.sfx(skor >= 30 ? "menang" : "kalah");
  musik("ruanggame");
  const baru = simpanBest(G.id, skor);
  const h = await hadiah(skor);
  const id = G.id;
  stop();
  root().innerHTML = `<div class="gc-end"><div class="jp gc-jpbig">おつかれさま！</div><h2>${judul}</h2>
    <div class="gc-skor">${skor}</div>${baru ? `<div class="gc-baru">🏆 Rekor baru!</div>` : `<div class="gc-sub">Terbaik: ${best(id)}</div>`}
    <p>${ringkas}</p>
    <p class="gc-sub">${h ? `+${h.xp} XP · +${h.koin} koin (sisa hadiah hari ini: ${h.sisa})` : "Tidak ada hadiah (batas harian tercapai atau skor di bawah 30)."}</p>
    <div class="gc-btns"><button class="btn" onclick="GC.mulai('${id}')">Main lagi</button><button class="btn ghost" onclick="GC.hub()">Menu game</button></div></div>`;
}

/* ============================== 1. Kilat Arti ============================== */
function mulaiKilat() {
  G.sisa = Math.round(60 * mWaktu()); let soal = null;
  const next = () => {
    const w = G.v[Math.floor(Math.random() * G.v.length)];
    const o = opsi(w.arti, G.v, x => x.arti);
    soal = { w, o };
    const kepala = `<span class="gc-t" id="gc-t">⏱ ${G.sisa}</span><span>Skor ${G.skor}</span><span>Combo ${G.combo}</span>`;
    layarSoal("Speed Round", kepala, { html: rbStr(w.kata, w.kana) }, "", o);
  };
  G.jawab = (i) => {
    if (!soal) return;
    const ok = soal.o[i] === soal.w.arti;
    if (ok) { G.benar++; G.combo++; G.maks = Math.max(G.maks, G.combo); G.skor += 10 + Math.min(G.combo - 1, 10) * 2; }
    else { G.salah++; G.combo = 0; G.skor = Math.max(0, G.skor - 5); G.sisa = Math.max(0, G.sisa - 3); C.catat(soal.w); }
    if (G.sisa <= 0) { clearInterval(G.timer); return selesai("Speed Round", G.skor, `Benar ${G.benar} · Salah ${G.salah} · Combo terbaik ${G.maks}`); }
    next();
  };
  G.timer = setInterval(() => {
    if (!alive()) return stop();
    G.sisa--; const t = document.getElementById("gc-t"); if (t) t.textContent = "⏱ " + G.sisa;
    if (G.sisa <= 0) { clearInterval(G.timer); selesai("Speed Round", G.skor, `Benar ${G.benar} · Salah ${G.salah} · Combo terbaik ${G.maks}`); }
  }, 1000);
  next();
}

/* ============================== 2. Kartu Kembar ============================== */
function mulaiKartu() {
  const pasang = shuffle(G.v).slice(0, 6);
  const kartu = shuffle(pasang.flatMap((w, n) => [{ n, t: w.kata, h: rbStr(w.kata, w.kana), jp: true }, { n, t: w.arti.length > 22 ? w.arti.slice(0, 20) + "…" : w.arti }]));
  Object.assign(G, { kartu, buka: [], cocok: 0, langkah: 0, kunci: false, t0: Date.now(), sisa: Math.round(90 * mWaktu()) });
  G.timer = setInterval(() => {
    if (!alive()) return stop();
    G.sisa--; const t = document.getElementById("gc-t"); if (t) t.textContent = "⏱ " + G.sisa;
    if (G.sisa <= 0) { clearInterval(G.timer); selesai("Memory Match", G.cocok * 20, `Waktu habis · ${G.cocok}/6 pasang · ${G.langkah} langkah`); }
  }, 1000);
  const gambar = () => {
    root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>Memory Match</b>${optMini()}<span class="gc-t" id="gc-t">⏱ ${G.sisa}</span><span>Langkah ${G.langkah}</span><span>${G.cocok}/6</span></div>
      <div class="gc-grid">${G.kartu.map((k, i) => `<button class="gc-k ${k.up ? "up" : ""} ${k.ok ? "ok" : ""} ${k.jp ? "jp" : ""}" onclick="GC.flip(${i})">${k.up || k.ok ? (k.h || esc(k.t)) : "？"}</button>`).join("")}</div></div>`;
  };
  G.flip = (i) => {
    const k = G.kartu[i];
    if (G.kunci || k.up || k.ok) return;
    k.up = true; G.buka.push(i); window.Musik?.sfx("balik");
    if (G.buka.length === 2) {
      G.langkah++; const [a, b] = G.buka.map(x => G.kartu[x]);
      if (a.n === b.n) { a.ok = b.ok = true; a.up = b.up = false; G.cocok++; G.buka = []; window.Musik?.sfx("benar"); gambar();
        if (G.cocok === 6) { const detik = Math.round((Date.now() - G.t0) / 1000); const skor = Math.max(0, 200 - (G.langkah - 6) * 8 - detik); /* 6 langkah = sempurna */ clearInterval(G.timer); selesai("Memory Match", skor + G.sisa, `${G.langkah} langkah · ${detik} detik`); }
        return; }
      G.kunci = true; gambar();
      setTimeout(() => { if (!alive()) return; a.up = b.up = false; G.buka = []; G.kunci = false; gambar(); }, 800);
      return;
    }
    gambar();
  };
  gambar();
}

/* ============================== 3. Tebak Bacaan ============================== */
function mulaiBaca() {
  const pool = G.v.filter(w => /[\u4e00-\u9fff]/.test(w.kata) && w.kata !== w.kana);
  if (pool.length < 12) { root().innerHTML = `<div class="gc-msg">Kata berkanji di level ini terlalu sedikit.</div><button class="btn" onclick="GC.hub()">Kembali</button>`; stop(); return; }
  Object.assign(G, { nyawa: 3, no: 0, bank: shuffle(pool).slice(0, 10) });
  let soal = null;
  const next = () => {
    if (G.no >= 10 || G.nyawa <= 0) return selesai("Tebak Bacaan", G.skor, `Benar ${G.benar} dari ${G.no} soal`);
    const w = G.bank[G.no];
    soal = { w, o: opsi(w.kana, pool, x => x.kana) };
    layarSoal("Tebak Bacaan", `<span>${"❤".repeat(G.nyawa)}</span><span>Skor ${G.skor}</span><span>${G.no + 1}/10</span>`, w.kata, OPT.arti ? w.arti : "", soal.o);
  };
  G.jawab = (i) => {
    if (!soal) return;
    if (soal.o[i] === soal.w.kana) { G.benar++; G.combo++; G.skor += 10 + Math.min(G.combo - 1, 5) * 3; }
    else { G.nyawa--; G.combo = 0; }
    G.no++; next();
  };
  next();
}

export const GAME_ROUTES = {
  game: async ([id] = []) => {   // #game/rain langsung memulai permainannya (dipakai TV di Dunia)
    const h = await renderGameHub();
    if (GAMES[id]) setTimeout(() => GC.mulai(id), 0);
    return h;
  },
};
