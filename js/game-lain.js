/* Game tambahan Ruang Game: Rain, Shiritori, Susun Kalimat, Lawan Kata, Persamaan Kata, Dengar, Partikel, Transitif⇔Intransitif, Ulangi yang Salah.
 * Soal Susun Kalimat & Partikel dibuat dari kalimat contoh di data/kosakata-*.json; lawan kata, persamaan kata, dan pasangan kata kerja ada di bawah.
 * Tiap starter menerima C (alat dari game-center.js). Bersama itu G = permainan yang sedang jalan. */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* [kata, arti, lawan, arti lawan] */
const LAWAN = [
  ["大きい", "besar", "小さい", "kecil"], ["長い", "panjang", "短い", "pendek"], ["新しい", "baru", "古い", "lama"], ["多い", "banyak", "少ない", "sedikit"],
  ["暑い", "panas (cuaca)", "寒い", "dingin (cuaca)"], ["重い", "berat", "軽い", "ringan"], ["強い", "kuat", "弱い", "lemah"], ["明るい", "terang", "暗い", "gelap"],
  ["広い", "luas", "狭い", "sempit"], ["厚い", "tebal", "薄い", "tipis"], ["太い", "tebal (benda bulat)", "細い", "kurus / ramping"], ["近い", "dekat", "遠い", "jauh"],
  ["易しい", "mudah", "難しい", "sulit"], ["速い", "cepat", "遅い", "lambat"], ["高い", "tinggi", "低い", "rendah"], ["白い", "putih", "黒い", "hitam"],
  ["熱い", "panas (benda)", "冷たい", "dingin (benda)"], ["嬉しい", "senang", "悲しい", "sedih"], ["忙しい", "sibuk", "暇", "senggang"], ["汚い", "kotor", "きれい", "bersih / indah"],
  ["上", "atas", "下", "bawah"], ["右", "kanan", "左", "kiri"], ["前", "depan", "後ろ", "belakang"], ["中", "dalam", "外", "luar"],
  ["入る", "masuk", "出る", "keluar"], ["開ける", "membuka", "閉める", "menutup"], ["買う", "membeli", "売る", "menjual"], ["勝つ", "menang", "負ける", "kalah"],
  ["来る", "datang", "行く", "pergi"], ["起きる", "bangun", "寝る", "tidur"], ["始まる", "mulai", "終わる", "selesai"], ["好き", "suka", "嫌い", "tidak suka"],
  ["上手", "pandai", "下手", "kurang pandai"], ["便利", "praktis", "不便", "tidak praktis"], ["元気", "sehat / bersemangat", "病気", "sakit"], ["静か", "tenang", "賑やか", "ramai"],
  ["簡単", "sederhana", "複雑", "rumit"], ["朝", "pagi", "夜", "malam"], ["夏", "musim panas", "冬", "musim dingin"], ["昨日", "kemarin", "明日", "besok"],
  ["貸す", "meminjamkan", "借りる", "meminjam"], ["教える", "mengajar", "習う", "belajar (dari guru)"], ["立つ", "berdiri", "座る", "duduk"], ["乗る", "naik (kendaraan)", "降りる", "turun"],
  ["泣く", "menangis", "笑う", "tertawa"], ["賛成", "setuju", "反対", "menentang"], ["成功", "berhasil", "失敗", "gagal"], ["質問", "pertanyaan", "答え", "jawaban"],
  ["安全", "aman", "危険", "berbahaya"], ["必要", "perlu", "不要", "tidak perlu"], ["増える", "bertambah", "減る", "berkurang"], ["入口", "pintu masuk", "出口", "pintu keluar"],
];
/* [kata, arti, kata sepadan, arti] */
const SINONIM = [
  ["少し", "sedikit", "ちょっと", "sedikit / sebentar"], ["とても", "sangat", "非常に", "sangat (formal)"], ["たぶん", "mungkin", "おそらく", "barangkali"],
  ["大切", "penting / berharga", "重要", "penting"], ["準備", "persiapan", "用意", "persiapan"], ["怖い", "menakutkan", "恐ろしい", "mengerikan"],
  ["勉強", "belajar", "学習", "pembelajaran"], ["返事", "balasan", "返答", "jawaban"], ["戻る", "kembali", "帰る", "pulang / kembali"],
  ["頑張る", "berusaha keras", "努力する", "berupaya"], ["危ない", "berbahaya", "危険", "bahaya"], ["凄い", "hebat", "素晴らしい", "luar biasa"],
  ["間違い", "kesalahan", "誤り", "kekeliruan"], ["最初", "pertama", "初め", "awal"], ["最後", "terakhir", "終わり", "akhir"],
  ["昨夜", "semalam", "昨晩", "semalam"], ["家", "rumah", "うち", "rumah"], ["洋服", "pakaian barat", "服", "pakaian"],
  ["相談", "konsultasi", "話し合い", "pembicaraan bersama"], ["一緒に", "bersama", "共に", "bersama-sama"], ["すぐ", "segera", "直ちに", "seketika"],
];
/* [kata kerja transitif, arti, kata kerja intransitif, arti] */
const TRANS = [
  ["開ける", "membuka (sesuatu)", "開く", "terbuka"], ["閉める", "menutup (sesuatu)", "閉まる", "tertutup"], ["付ける", "menyalakan / memasang", "付く", "menyala / terpasang"],
  ["消す", "mematikan", "消える", "padam / hilang"], ["始める", "memulai (sesuatu)", "始まる", "dimulai"], ["止める", "menghentikan", "止まる", "berhenti"],
  ["出す", "mengeluarkan", "出る", "keluar"], ["入れる", "memasukkan", "入る", "masuk"], ["落とす", "menjatuhkan", "落ちる", "jatuh"],
  ["壊す", "merusak", "壊れる", "rusak"], ["割る", "memecahkan", "割れる", "pecah"], ["切る", "memotong", "切れる", "terputus / putus"],
  ["集める", "mengumpulkan", "集まる", "berkumpul"], ["変える", "mengubah", "変わる", "berubah"], ["直す", "memperbaiki", "直る", "pulih / diperbaiki"],
  ["起こす", "membangunkan", "起きる", "bangun / terjadi"], ["並べる", "menata berjajar", "並ぶ", "berjajar / antre"], ["続ける", "melanjutkan", "続く", "berlanjut"],
  ["決める", "memutuskan", "決まる", "ditetapkan"], ["汚す", "mengotori", "汚れる", "menjadi kotor"], ["増やす", "menambah", "増える", "bertambah"],
  ["減らす", "mengurangi", "減る", "berkurang"], ["上げる", "menaikkan", "上がる", "naik"], ["下げる", "menurunkan", "下がる", "turun"],
  ["動かす", "menggerakkan", "動く", "bergerak"], ["倒す", "merobohkan", "倒れる", "roboh"], ["育てる", "membesarkan", "育つ", "tumbuh"],
  ["伝える", "menyampaikan", "伝わる", "tersampaikan"], ["見つける", "menemukan", "見つかる", "ditemukan"], ["沸かす", "mendidihkan", "沸く", "mendidih"],
];

const rand = (a) => a[Math.floor(Math.random() * a.length)];
const bersih = (s) => String(s || "").replace(/\[[^\]]*\]/g, "").replace(/\s+/g, "");
/* "電車[でんしゃ]は…" → [{c, r, n}] sejajar dengan bersih(); r = bacaan di huruf pertama deretan kanji, n = panjang deretan */
function parseF(contoh) {
  const t = String(contoh || "").replace(/\s+/g, ""), out = [], re = /([\u4e00-\u9fff々]+)\[([^\]]+)\]|([^\[])/g; let m;
  while ((m = re.exec(t))) { if (m[1]) [...m[1]].forEach((c, k) => out.push({ c, r: k ? "" : m[2], n: k ? 0 : m[1].length })); else out.push({ c: m[3], r: "", n: 0 }); }
  return out.map(x => x.c).join("") === bersih(contoh) ? out : null;
}
const ruby = (F, a, b, on) => { let h = ""; for (let i = a; i < b; i++) { const x = F[i]; if (on && x.r && i + x.n <= b) { h += `<ruby>${esc(F.slice(i, i + x.n).map(y => y.c).join(""))}<rt>${esc(x.r)}</rt></ruby>`; i += x.n - 1; } else h += esc(x.c); } return h; };
const PART = "はがをにでともへの";

/* ---------- kuis pilihan ganda dari pasangan data ---------- */
function kuisPasangan(C, judul, data, tanya, arah) {
  const G = C.G(); let soal = null; G.nyawa = 3; G.no = 0; const TOT = 12;
  const next = () => {
    if (G.no >= TOT || G.nyawa <= 0) return C.selesai(judul, G.skor, `Benar ${G.benar} dari ${G.no} soal`);
    const p = rand(data), kebalik = Math.random() < .5, [a, aa, b, bb] = p;
    const q = kebalik ? [b, bb, a, aa] : [a, aa, b, bb];
    const salah = C.shuffle(data.flatMap(x => [x[0], x[2]])).filter(x => x !== q[0] && x !== q[2]).slice(0, 3);
    soal = { q, o: C.shuffle([q[2], ...salah]) };
    C.layarSoal(judul, `<span>${"❤".repeat(G.nyawa)}</span><span>Skor ${G.skor}</span><span>${G.no + 1}/${TOT}</span>`, C.rb(q[0]), tanya(q, kebalik), soal.o);
  };
  G.jawab = (i) => {
    if (!soal) return;
    if (soal.o[i] === soal.q[2]) { G.benar++; G.combo++; G.skor += 10 + Math.min(G.combo - 1, 5) * 3; }
    else { G.nyawa--; G.combo = 0; }
    G.no++; next();
  };
  next();
}
export const lawan = (C) => kuisPasangan(C, "Lawan Kata", LAWAN, (q) => `${C.subArti(q[1] + " · ")}pilih lawan katanya (対義語)`);
export const sinonim = (C) => kuisPasangan(C, "Persamaan Kata", SINONIM, (q) => `${C.subArti(q[1] + " · ")}pilih kata yang artinya mirip (類義語)`);
export const trans = (C) => {
  const G = C.G(); let soal = null; G.nyawa = 3; G.no = 0; const TOT = 12;
  const next = () => {
    if (G.no >= TOT || G.nyawa <= 0) return C.selesai("Transitif ⇔ Intransitif", G.skor, `Benar ${G.benar} dari ${G.no} soal`);
    const p = rand(TRANS), tr = Math.random() < .5;   // tr: tampilkan kata kerja transitif, jawab pasangan intransitifnya
    const [soalK, soalA, jawab] = tr ? [p[0], p[1], p[2]] : [p[2], p[3], p[0]];
    const salah = C.shuffle(TRANS.map(x => tr ? x[2] : x[0])).filter(x => x !== jawab).slice(0, 3);
    soal = { jawab, o: C.shuffle([jawab, ...salah]) };
    C.layarSoal("Transitif ⇔ Intransitif", `<span>${"❤".repeat(G.nyawa)}</span><span>Skor ${G.skor}</span><span>${G.no + 1}/${TOT}</span>`, C.rb(soalK), `${C.subArti(soalA + " · ")}${tr ? "他動詞 → pilih 自動詞-nya" : "自動詞 → pilih 他動詞-nya"}`, soal.o);
  };
  G.jawab = (i) => {
    if (!soal) return;
    if (soal.o[i] === soal.jawab) { G.benar++; G.combo++; G.skor += 10 + Math.min(G.combo - 1, 5) * 3; } else { G.nyawa--; G.combo = 0; }
    G.no++; next();
  };
  next();
};

/* ---------- Dengar ---------- */
export const dengar = (C) => {
  const G = C.G(); let soal = null; G.nyawa = 3; G.no = 0; const TOT = 10;
  if (!window.speechSynthesis) { C.root().innerHTML = `<div class="gc-msg">Perangkat ini tidak mendukung suara bahasa Jepang.</div><button class="btn" onclick="GC.hub()">Kembali</button>`; return; }
  const ucap = () => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(soal.w.kana); u.lang = "ja-JP"; u.rate = .85; speechSynthesis.speak(u); } catch (e) {} };
  const next = () => {
    if (G.no >= TOT || G.nyawa <= 0) return C.selesai("Dengar", G.skor, `Benar ${G.benar} dari ${G.no} soal`);
    const w = rand(G.v); soal = { w, o: C.opsi(w.arti, G.v, x => x.arti) };
    C.root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>Dengar</b>${C.optMini()}<span>${"❤".repeat(G.nyawa)}</span><span>Skor ${G.skor}</span><span>${G.no + 1}/${TOT}</span></div>
      <div class="gc-q"><button class="btn" id="gc-putar" onclick="GC.aksi('putar')" style="font-size:2rem;padding:16px 28px">🔊</button><div class="gc-sub">Dengarkan, lalu pilih artinya</div></div>
      <div class="gc-opts">${soal.o.map((p, i) => `<button onclick="GC.jawab(${i})">${esc(p)}</button>`).join("")}</div></div>`;
    setTimeout(ucap, 250);
    C.qt(15, () => G.jawab(-1));
  };
  G.aksi = (n) => { if (n === "putar") ucap(); };
  G.jawab = (i) => {
    if (!soal) return;
    if (soal.o[i] === soal.w.arti) { G.benar++; G.combo++; G.skor += 12 + Math.min(G.combo - 1, 5) * 3; } else { G.nyawa--; G.combo = 0; C.catat(soal.w); }
    G.no++; next();
  };
  next();
};

/* ---------- Partikel ---------- */
const BUKAN = { は: "がも", が: "はを", を: "がは", に: "へで", で: "にへ", と: "もや", も: "はが", へ: "にで", の: "をが" };
export const partikel = (C) => {
  const G = C.G(); let soal = null; G.nyawa = 3; G.no = 0; const TOT = 10;
  const bank = [];
  for (const w of G.v) {
    const s = bersih(w.contoh); if (s.length < 6 || s.length > 28) continue;
    const pos = [...s].map((c, i) => (PART.includes(c) && i > 0 && /[\u4e00-\u9fff\u30a0-\u30ff]/.test(s[i - 1]) && i < s.length - 1) ? i : -1).filter(i => i >= 0);
    if (pos.length) bank.push({ s, pos, arti: w.arti_contoh, F: parseF(w.contoh) });
  }
  if (bank.length < 10) { C.root().innerHTML = `<div class="gc-msg">Kalimat contoh level ini kurang untuk game ini. Coba level lain.</div><button class="btn" onclick="GC.hub()">Kembali</button>`; return; }
  const next = () => {
    if (G.no >= TOT || G.nyawa <= 0) return C.selesai("Partikel", G.skor, `Benar ${G.benar} dari ${G.no} soal`);
    const b = rand(bank), i = rand(b.pos), jawab = b.s[i];
    const pool = [...PART].filter(c => c !== jawab && !(BUKAN[jawab] || "").includes(c));
    soal = { jawab, o: C.shuffle([jawab, ...C.shuffle(pool).slice(0, 3)]) };
    C.layarSoal("Partikel", `<span>${"❤".repeat(G.nyawa)}</span><span>Skor ${G.skor}</span><span>${G.no + 1}/${TOT}</span>`, { html: b.F ? ruby(b.F, 0, i, C.furi()) + "（　）" + ruby(b.F, i + 1, b.s.length, C.furi()) : esc(b.s.slice(0, i) + "（　）" + b.s.slice(i + 1)) }, C.arti() ? (b.arti || "Isi partikel yang tepat") : "Isi partikel yang tepat", soal.o);
  };
  G.jawab = (i) => {
    if (!soal) return;
    if (soal.o[i] === soal.jawab) { G.benar++; G.combo++; G.skor += 10 + Math.min(G.combo - 1, 5) * 3; } else { G.nyawa--; G.combo = 0; }
    G.no++; next();
  };
  next();
};

/* ---------- Susun Kalimat ---------- */
function potong(s) {   // kalimat → potongan (setelah partikel / koma)
  const out = []; let cur = "";
  [...s.replace(/[。！？!?]$/, "")].forEach((c, i, a) => {
    cur += c;
    if ((c === "は" || c === "が") && cur.length >= 2 && i < a.length - 1 && !PART.includes(a[i + 1]) && a[i + 1] !== "、") { out.push(cur.slice(0, -1), c); cur = ""; return; }   // は・が jadi kepingan sendiri, tidak menempel ke kata
    if (c === "、" || (PART.includes(c) && cur.length >= 2 && !/^(この|その|あの|どの)$/.test(cur) && i < a.length - 1 && !PART.includes(a[i + 1]) && !(c === "で" && "すしき".includes(a[i + 1])))) { out.push(cur); cur = ""; }
  });
  if (cur) out.push(cur);
  return out;
}
export const susun = (C) => {
  const G = C.G(); G.no = 0; const TOT = 8;
  const bank = G.v.map(w => ({ s: bersih(w.contoh), arti: w.arti_contoh, F: parseF(w.contoh) })).filter(x => x.s.length >= 8 && x.s.length <= 30).map(x => ({ ...x, p: potong(x.s) })).filter(x => x.p.length >= 3 && x.p.length <= 7 && x.p.every(c => c.length <= 12));
  if (bank.length < 10) { C.root().innerHTML = `<div class="gc-msg">Kalimat contoh level ini kurang untuk game ini. Coba level lain.</div><button class="btn" onclick="GC.hub()">Kembali</button>`; return; }
  let soal = null;
  const gambar = (info) => {
    const sisa = soal.bank.map((t, i) => soal.pakai.includes(i) ? "" : `<button onclick="GC.aksi('ambil',${i})">${soal.h[i]}</button>`).join("");
    C.root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>Susun Kalimat</b>${C.optMini()}<span>Skor ${G.skor}</span><span>${G.no + 1}/${TOT}</span></div>
      <div class="gc-q"><div class="gc-sub">${C.arti() ? esc(soal.arti || "") : ""}</div><div class="gc-susun jp" onclick="GC.aksi('lepas')">${soal.pakai.map(i => soal.h[i]).join("") || "<span class='gc-sub'>Ketuk potongan di bawah sesuai urutan</span>"}</div>${info ? `<div class="gc-salah">${info}</div>` : ""}</div>
      <div class="gc-opts gc-chip">${sisa}</div><div class="gc-btns"><button class="btn ghost" onclick="GC.aksi('lepas')">↩ Hapus terakhir</button></div></div>`;
    C.qtbar();
  };
  const baru = () => {
    if (G.no >= TOT) return C.selesai("Susun Kalimat", G.skor, `Benar ${G.benar} dari ${G.no} kalimat`);
    const b = rand(bank); let off = 0;
    const item = b.p.map(t => { const o = { t, h: b.F ? ruby(b.F, off, off + t.length, C.furi()) : esc(t) }; off += t.length; return o; });
    let acak = C.shuffle(item); if (acak.map(x => x.t).join("") === b.p.join("") && b.p.length > 1) acak = acak.reverse();
    soal = { ...b, bank: acak.map(x => x.t), h: acak.map(x => x.h), pakai: [] }; gambar();
    C.qt(45, () => { G.combo = 0; G.no++; soal.beku = true; gambar("⏰ Waktu habis. Jawaban: " + soal.p.join(" ")); const g = G; setTimeout(() => { if (G === g && C.alive()) baru(); }, 2000); });
  };
  G.aksi = (n, i) => {
    if (!soal || soal.beku) return;
    window.Musik?.sfx("pilih"); if (n === "ambil") soal.pakai.push(i); else if (n === "lepas") soal.pakai.pop();
    if (soal.pakai.length === soal.bank.length) {
      const jadi = soal.pakai.map(k => soal.bank[k]).join("");
      if (jadi === soal.s.replace(/[。！？!?]$/, "")) { G.benar++; G.combo++; G.skor += 15 + Math.min(G.combo - 1, 5) * 3; G.no++; window.Musik?.sfx("benar"); return baru(); }
      G.combo = 0; soal.pakai = []; window.Musik?.sfx("salah"); return gambar("Belum tepat, coba lagi. Jawaban: " + soal.p.join(" "));
    }
    gambar();
  };
  baru();
};

/* ---------- Rain ---------- */
export const rain = (C) => {
  const G = C.G(); Object.assign(G, { nyawa: 3, item: [], seq: 0, tgt: 0, tSpawn: 0 }); let rendah = null;
  C.root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>Rain</b>${C.optMini()}<span id="gc-ny"></span><span id="gc-sk"></span></div><div class="gc-rain" id="gc-rain"></div><div class="gc-opts" id="gc-ro"></div></div>`;
  const hud = () => { const a = document.getElementById("gc-ny"), b = document.getElementById("gc-sk"); if (a) a.textContent = "❤".repeat(Math.max(0, G.nyawa)); if (b) b.textContent = "Skor " + G.skor; };
  const opsiBawah = () => {
    const l = [...G.item].sort((a, b) => b.y - a.y)[0];
    if ((l && l.id) === (rendah && rendah.id)) return;
    rendah = l; const o = document.getElementById("gc-ro"); if (!o) return;
    if (!l) { o.innerHTML = ""; return; }
    l.o = l.o || C.opsi(l.w.arti, G.v, x => x.arti);
    o.innerHTML = l.o.map((p, i) => `<button onclick="GC.jawab(${i})">${esc(p)}</button>`).join("");
  };
  G.jawab = (i) => {
    const l = rendah; if (!l) return;
    if (l.o[i] === l.w.arti) { G.benar++; G.combo++; G.skor += 10 + Math.min(G.combo - 1, 8) * 2; l.el.remove(); G.item = G.item.filter(x => x !== l); }
    else { G.salah++; G.combo = 0; G.nyawa--; C.catat(l.w); }
    rendah = null; hud(); opsiBawah();
    if (G.nyawa <= 0) fin();
  };
  const fin = () => { clearInterval(G.timer); C.selesai("Rain", G.skor, `Benar ${G.benar} · Meleset ${G.salah}`); };
  G.timer = setInterval(() => {
    if (!C.alive()) return C.stop();
    const area = document.getElementById("gc-rain"); if (!area) return;
    G.tSpawn -= 50; if (G.tSpawn <= 0 && G.item.length < 5) {
      G.tSpawn = Math.max(1500, 3200 - G.benar * 60) * C.wk();
      const w = rand(G.v), el = document.createElement("div"); el.className = "gc-jatuh jp"; el.innerHTML = C.rbStr(w.kata, w.kana); el.style.left = (6 + Math.random() * 68) + "%";
      area.appendChild(el); G.item.push({ id: ++G.seq, w, y: -8, el });
    }
    const v = (.5 + Math.min(G.benar, 30) * .02) / C.wk();   // % per tick
    for (const it of [...G.item]) {
      it.y += v; it.el.style.top = it.y + "%";
      if (it.y >= 92) { it.el.remove(); G.item = G.item.filter(x => x !== it); G.nyawa--; G.combo = 0; C.catat(it.w); rendah = null; hud(); if (G.nyawa <= 0) return fin(); }
    }
    opsiBawah();
  }, 50);
  hud();
};

/* ---------- Shiritori ---------- */
export const shiritori = async (C) => {
  const G = C.G(); const m = await import("./dunia-obrol.js?v=20261233d");
  G.S = m.mulaiShiri(C.lvl()); G.pesan = "";
  const gambar = () => {
    const S = G.S;
    const log = S.log.map(l => `<div class="gc-sr ${l.dari}"><b>${l.dari === "npc" ? "Komputer" : "Kamu"}</b> ${esc(l.k)} <small>${esc(m.arti(l.k))}</small></div>`).join("");
    const bawah = S.tamat
      ? `<p><b>${S.hasil === "menang" ? "🎉 Kamu menang!" : "😵 Kamu kalah."}</b> ${esc(S.alasan)}</p>`
      : `<p>Sambung dengan 「<b>${esc(S.perlu)}</b>」 (${S.skor}/${S.target}) ${G.pesan ? `<span class="gc-salah">${esc(G.pesan)}</span>` : ""}</p>
         <div class="gc-sr-in"><input id="gc-sr-i" type="text" autocomplete="off" autocapitalize="off" placeholder="hiragana / romaji" onkeydown="if(event.key==='Enter')GC.aksi('kirim')"><button class="btn" onclick="GC.aksi('kirim')">Kirim</button></div>
         <button class="btn ghost" onclick="GC.aksi('petunjuk')">💡 Petunjuk</button>`;
    C.root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>Shiritori</b><span>Skor ${S.skor}</span></div>
      <div class="gc-sub" style="margin:8px 0">Sambung huruf terakhir. Tidak boleh berakhiran 「ん」 dan tidak boleh mengulang.</div><div class="gc-sr-log" id="gc-sr-log">${log}</div>${bawah}</div>`;
    const lg = document.getElementById("gc-sr-log"); if (lg) lg.scrollTop = lg.scrollHeight;
    const i = document.getElementById("gc-sr-i"); if (i) i.focus({ preventScroll: true });
    if (!S.tamat) { if (G.lenLog !== S.log.length) { G.lenLog = S.log.length; C.qt(25, () => { if (S.tamat) return; S.tamat = true; S.hasil = "kalah"; S.alasan = "Waktu habis ⏰"; gambar(); }); } else C.qtbar(); }
    if (S.tamat) { const skor = S.skor * 15 + (S.hasil === "menang" ? 40 : 0); setTimeout(() => { if (C.alive() && G.S === S) C.selesai("Shiritori", skor, S.alasan); }, 1800); }
  };
  G.aksi = (n) => {
    if (n === "kirim") { const i = document.getElementById("gc-sr-i"); if (!i) return; G.pesan = m.jawabShiri(G.S, i.value) || ""; window.Musik?.sfx(G.pesan ? "salah" : "benar"); gambar(); }
    else if (n === "petunjuk") { const k = m.petunjuk(G.S); G.pesan = k ? `Petunjuk: ${k} (${m.arti(k)})` : "Tidak ada petunjuk, kamu bisa menang!"; gambar(); }
  };
  gambar();
};

/* ---------- Ulangi yang Salah ---------- */
export const ulang = (C) => {
  const G = C.G(); const daftar = C.salahList();
  if (daftar.length < 1) { C.root().innerHTML = `<div class="gc-msg">Belum ada kata yang salah. Main game lain dulu, kata yang kamu salahkan akan muncul di sini. 👍</div><button class="btn" onclick="GC.hub()">Kembali</button>`; C.stop(); return; }
  let soal = null; G.no = 0; const TOT = Math.min(10, daftar.length);
  const bank = C.shuffle(daftar).slice(0, TOT);
  const next = () => {
    if (G.no >= TOT) return C.selesai("Ulangi yang Salah", G.skor, `Benar ${G.benar} dari ${G.no} kata (${C.salahList().length} kata masih tersimpan)`);
    const w = bank[G.no]; soal = { w, o: C.opsi(w.arti, [...G.v, ...daftar], x => x.arti) };
    C.layarSoal("Ulangi yang Salah", `<span>Skor ${G.skor}</span><span>${G.no + 1}/${TOT}</span>`, { html: C.rbStr(w.kata, w.kana) }, "", soal.o);
  };
  G.jawab = (i) => {
    if (!soal) return;
    if (soal.o[i] === soal.w.arti) { G.benar++; G.skor += 10; C.lupakan(soal.w); } else { G.salah++; }
    G.no++; next();
  };
  next();
};
