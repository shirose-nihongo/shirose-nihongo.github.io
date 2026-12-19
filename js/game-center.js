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
let G = null;   // permainan yang sedang jalan

const GAMES = {
  kilat: { judul: "Kilat Arti", jp: "意味ダッシュ", desk: "60 detik! Tebak arti kata secepat mungkin. Combo beruntun = bonus skor.", ikon: "⚡" },
  kartu: { judul: "Kartu Kembar", jp: "神経衰弱", desk: "Cocokkan kata Jepang dengan artinya. Semakin sedikit langkah, semakin tinggi skor.", ikon: "🃏" },
  baca: { judul: "Tebak Bacaan", jp: "読みクイズ", desk: "Lihat kanji, pilih cara bacanya yang benar. 10 soal, nyawa 3.", ikon: "📖" },
};

const cache = {};
async function vocab(l) {
  if (cache[l]) return cache[l];
  const r = await fetch(`./data/kosakata-${l}.json`);
  if (!r.ok) throw new Error("Data kosakata " + l.toUpperCase() + " belum tersedia");
  // hanya kata sederhana: ada arti, tidak terlalu panjang, bukan frasa
  cache[l] = (await r.json()).filter(w => w.kata && w.kana && w.arti && w.kata.length <= 6 && w.arti.length <= 40 && !/[\s、。]/.test(w.kata));
  return cache[l];
}
const best = (g) => LS.get(KEY(), {})[g + ":" + lvl] || 0;
function simpanBest(g, skor) {
  const d = LS.get(KEY(), {}); const k = g + ":" + lvl;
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
const root = () => document.getElementById("gc-root");
const lvBar = () => `<div class="gc-lv">${LV.map(l => `<button class="${l === lvl ? "on" : ""}" onclick="GC.lv('${l}')">${l.toUpperCase()}</button>`).join("")}</div>`;

/* ============================== hub ============================== */
export async function renderGameHub() {
  const kartu = Object.entries(GAMES).map(([id, g]) => `
    <button class="gc-card" onclick="GC.mulai('${id}')">
      <span class="gc-ik">${g.ikon}</span>
      <span class="gc-jp">${g.jp}</span>
      <b>${g.judul}</b>
      <span class="gc-ds">${g.desk}</span>
      <span class="gc-bs">Terbaik (${lvl.toUpperCase()}): <b>${best(id)}</b></span>
    </button>`).join("");
  return `<div class="gc-wrap" id="gc-root">
    <div class="gc-head"><div class="jp">ゲームの部屋</div><h1>Ruang Game</h1>
    <p>Main sambil mengulang kosakata. Pilih level, lalu pilih game. Hadiah XP &amp; koin diberikan untuk ${HADIAH_MAKS} permainan pertama tiap hari.</p></div>
    ${lvBar()}<div class="gc-cards">${kartu}</div></div>`;
}

/* ============================== kontrol ============================== */
const GC = window.GC = {
  lv(l) { lvl = l; LS.set("shirose-game-lv", l); this.hub(); },
  async hub() { stop(); const el = root(); if (el) el.outerHTML = await renderGameHub(); },
  async mulai(id) {
    stop();
    const el = root(); if (!el) return;
    el.innerHTML = `<div class="gc-msg">Memuat…</div>`;
    let v;
    try { v = await vocab(lvl); } catch (e) { el.innerHTML = `<div class="gc-msg">${esc(e.message)}</div><button class="btn" onclick="GC.hub()">Kembali</button>`; return; }
    if (v.length < 12) { el.innerHTML = `<div class="gc-msg">Kosakata level ini terlalu sedikit untuk game.</div><button class="btn" onclick="GC.hub()">Kembali</button>`; return; }
    G = { id, v, skor: 0, combo: 0, maks: 0, benar: 0, salah: 0 };
    ({ kilat: mulaiKilat, kartu: mulaiKartu, baca: mulaiBaca })[id]();
  },
  jawab(i) { G && G.jawab && G.jawab(i); },
  flip(i) { G && G.flip && G.flip(i); },
};
function stop() { if (G && G.timer) clearInterval(G.timer); G = null; }
const alive = () => G && root();

function opsi(benarVal, pool, ambil, n = 4) {
  const lain = shuffle(pool.filter(w => ambil(w) !== benarVal)).slice(0, n * 3);
  const set = [benarVal];
  for (const w of lain) { const x = ambil(w); if (!set.includes(x)) set.push(x); if (set.length === n) break; }
  return shuffle(set);
}
function layarSoal(judul, kepala, soal, sub, pilihan) {
  root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>${judul}</b>${kepala}</div>
    <div class="gc-q"><div class="gc-big jp">${esc(soal)}</div><div class="gc-sub">${esc(sub || "")}</div></div>
    <div class="gc-opts">${pilihan.map((p, i) => `<button onclick="GC.jawab(${i})">${esc(p)}</button>`).join("")}</div></div>`;
}
async function selesai(judul, skor, ringkas) {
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
  G.sisa = 60; let soal = null;
  const next = () => {
    const w = G.v[Math.floor(Math.random() * G.v.length)];
    const o = opsi(w.arti, G.v, x => x.arti);
    soal = { w, o };
    const kepala = `<span class="gc-t" id="gc-t">⏱ ${G.sisa}</span><span>Skor ${G.skor}</span><span>Combo ${G.combo}</span>`;
    layarSoal("Kilat Arti", kepala, w.kata, w.kana, o);
  };
  G.jawab = (i) => {
    if (!soal) return;
    const ok = soal.o[i] === soal.w.arti;
    if (ok) { G.benar++; G.combo++; G.maks = Math.max(G.maks, G.combo); G.skor += 10 + Math.min(G.combo - 1, 10) * 2; }
    else { G.salah++; G.combo = 0; G.skor = Math.max(0, G.skor - 5); }
    next();
  };
  G.timer = setInterval(() => {
    if (!alive()) return stop();
    G.sisa--; const t = document.getElementById("gc-t"); if (t) t.textContent = "⏱ " + G.sisa;
    if (G.sisa <= 0) { clearInterval(G.timer); selesai("Kilat Arti", G.skor, `Benar ${G.benar} · Salah ${G.salah} · Combo terbaik ${G.maks}`); }
  }, 1000);
  next();
}

/* ============================== 2. Kartu Kembar ============================== */
function mulaiKartu() {
  const pasang = shuffle(G.v).slice(0, 6);
  const kartu = shuffle(pasang.flatMap((w, n) => [{ n, t: w.kata, jp: true }, { n, t: w.arti.length > 22 ? w.arti.slice(0, 20) + "…" : w.arti }]));
  Object.assign(G, { kartu, buka: [], cocok: 0, langkah: 0, kunci: false, t0: Date.now() });
  const gambar = () => {
    root().innerHTML = `<div class="gc-play"><div class="gc-bar"><button class="gc-x" onclick="GC.hub()">✕</button><b>Kartu Kembar</b><span>Langkah ${G.langkah}</span><span>${G.cocok}/6</span></div>
      <div class="gc-grid">${G.kartu.map((k, i) => `<button class="gc-k ${k.up ? "up" : ""} ${k.ok ? "ok" : ""} ${k.jp ? "jp" : ""}" onclick="GC.flip(${i})">${k.up || k.ok ? esc(k.t) : "？"}</button>`).join("")}</div></div>`;
  };
  G.flip = (i) => {
    const k = G.kartu[i];
    if (G.kunci || k.up || k.ok) return;
    k.up = true; G.buka.push(i);
    if (G.buka.length === 2) {
      G.langkah++; const [a, b] = G.buka.map(x => G.kartu[x]);
      if (a.n === b.n) { a.ok = b.ok = true; a.up = b.up = false; G.cocok++; G.buka = []; gambar();
        if (G.cocok === 6) { const detik = Math.round((Date.now() - G.t0) / 1000); const skor = Math.max(0, 200 - (G.langkah - 6) * 8 - detik); /* 6 langkah = sempurna */ selesai("Kartu Kembar", skor, `${G.langkah} langkah · ${detik} detik`); }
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
    layarSoal("Tebak Bacaan", `<span>${"❤".repeat(G.nyawa)}</span><span>Skor ${G.skor}</span><span>${G.no + 1}/10</span>`, w.kata, w.arti, soal.o);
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
  game: () => renderGameHub(),
};
