/* =====================================================================
 * ARENA DUEL — adu cepat tebak arti kartu melawan bos & NPC.
 * Karakter pemain : sistem karakter SVG repo (renderCharacter), animasi CSS.
 * Lawan           : ./assets/dunia/{bos3d,npc3d}-*.webp   Latar: sendagi/arena.webp
 * Data soal       : ./data/kosakata-{n5..n1}.json (sudah ada)
 * Progres         : localStorage `shirose-duel:{uid}` ; hadiah awardXP sekali per lawan (kemenangan pertama)
 * Route           : #duel
 * ===================================================================== */
import { charSvg } from "./chibi.js";
import { Musik } from "./musik.js?v=20270101kr";
import { pasangKaki } from "./kaki.js?v=20261223c";
import { senjataFx, htmlSerang } from "./senjata-fx.js?v=20261223c";

const S = () => window.__SHIROSE_STATE || window.state || {};
const uid = () => S().user?.uid || "guest";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KEY = () => "shirose-duel:" + uid();
const prog = () => { try { return JSON.parse(localStorage.getItem(KEY())) || {}; } catch (e) { return {}; } };
const simpan = (p) => { try { localStorage.setItem(KEY(), JSON.stringify(p)); } catch (e) {} };

/* wait: jeda rata-rata lawan menjawab (ms); akurasi: peluang jawabannya benar; xp: hadiah kemenangan pertama; buka: bos yang harus dikalahkan dulu
 * (jalur slime → golem → oni → tengu → ryu → samurai, yokai lain terbuka sebagai cabang di tiap level) */
export const LAWAN = [
  { id: "slime", nama: "Raja Slime", jp: "スライム王", img: "bos3d-slime", bos: 1, lv: "n5", wait: 4600, akurasi: .6, xp: 30 },
  { id: "karakasa", nama: "Payung Karakasa", jp: "から傘お化け", img: "bos3d-karakasa", bos: 1, lv: "n5", wait: 4500, akurasi: .6, xp: 30, buka: "slime" },
  { id: "hitodama", nama: "Api Hitodama", jp: "人魂", img: "bos3d-hitodama", bos: 1, lv: "n5", wait: 4300, akurasi: .63, xp: 35, buka: "karakasa" },
  { id: "golem", nama: "Golem Lumut", jp: "ゴーレム", img: "bos3d-golem", bos: 1, lv: "n4", wait: 4000, akurasi: .68, xp: 40, buka: "slime" },
  { id: "kappa", nama: "Kappa Sungai", jp: "河童", img: "bos3d-kappa", bos: 1, lv: "n4", wait: 3900, akurasi: .69, xp: 40, buka: "golem" },
  { id: "nekomata", nama: "Nekomata", jp: "猫又", img: "bos3d-nekomata", bos: 1, lv: "n4", wait: 3700, akurasi: .71, xp: 45, buka: "kappa" },
  { id: "oni", nama: "Oni Merah", jp: "赤鬼", img: "bos3d-oni", bos: 1, lv: "n3", wait: 3500, akurasi: .75, xp: 50, buka: "golem" },
  { id: "daruma", nama: "Daruma Raksasa", jp: "だるま", img: "bos3d-daruma", bos: 1, lv: "n3", wait: 3400, akurasi: .76, xp: 50, buka: "oni" },
  { id: "kitsune", nama: "Rubah Ekor Sembilan", jp: "九尾の狐", img: "bos3d-kitsune", bos: 1, lv: "n3", wait: 3200, akurasi: .78, xp: 55, buka: "daruma" },
  { id: "tengu", nama: "Tengu", jp: "天狗", img: "bos3d-tengu", bos: 1, lv: "n2", wait: 3000, akurasi: .82, xp: 60, buka: "oni" },
  { id: "kumo", nama: "Laba-laba Tsuchigumo", jp: "土蜘蛛", img: "bos3d-kumo", bos: 1, lv: "n2", wait: 2800, akurasi: .84, xp: 65, buka: "tengu" },
  { id: "ryu", nama: "Naga Biru", jp: "龍", img: "bos3d-ryu", bos: 1, lv: "n1", wait: 2600, akurasi: .88, xp: 70, buka: "tengu" },
  { id: "gasha", nama: "Tengkorak Gashadokuro", jp: "がしゃどくろ", img: "bos3d-gasha", bos: 1, lv: "n1", wait: 2300, akurasi: .9, xp: 75, buka: "ryu" },
  { id: "samurai", nama: "Samurai Bayangan", jp: "影武者", img: "bos3d-samurai", bos: 1, lv: "n1", wait: 2000, akurasi: .94, xp: 80, buka: "ryu" },
  { id: "raja", nama: "Raja Tua", jp: "王様", img: "npc3d-raja", lv: "n5", wait: 5200, akurasi: .6 },
  { id: "penjahit", nama: "Penjahit", jp: "仕立て屋", img: "npc3d-penjahit", lv: "n5", wait: 5000, akurasi: .6 },
  { id: "pandai-besi", nama: "Pandai Besi", jp: "鍛冶屋", img: "npc3d-pandai-besi", lv: "n4", wait: 4600, akurasi: .65 },
  { id: "penjaga-buku", nama: "Penjaga Buku", jp: "司書", img: "npc3d-penjaga-buku", lv: "n3", wait: 4200, akurasi: .7 },
  { id: "penata-rias", nama: "Penata Rias", jp: "美容師", img: "npc3d-penata-rias", lv: "n4", wait: 4600, akurasi: .65 },
  { id: "guru", nama: "Guru", jp: "先生", img: "npc3d-guru", lv: "n2", wait: 3800, akurasi: .75 },
  { id: "juru-masak", nama: "Juru Masak", jp: "料理人", img: "npc3d-juru-masak", lv: "n3", wait: 4200, akurasi: .7 },
  { id: "pendeta", nama: "Pendeta", jp: "巫女", img: "npc3d-pendeta", lv: "n2", wait: 3800, akurasi: .75 },
];
const HP = 100, DMG = 20, BATAS = 9000;   // BATAS: waktu per kartu (ms)

const cache = {};
export async function vocab(l) {
  if (cache[l]) return cache[l];
  const r = await fetch(`./data/kosakata-${l}.json`);
  if (!r.ok) throw new Error("Data kosakata " + l.toUpperCase() + " belum tersedia");
  cache[l] = (await r.json()).filter(w => !w.pindah && w.kata && w.kana && w.arti && w.kata.length <= 6 && w.arti.length <= 40 && !/[\s、。]/.test(w.kata));
  return cache[l];
}

/** satu kartu: kata + 4 pilihan arti (unik). Diekspor untuk tes. */
export function buatKartu(v) {
  const w = v[Math.floor(Math.random() * v.length)];
  const lain = shuffle(v.filter(x => x.arti !== w.arti)).filter((x, i, a) => a.findIndex(y => y.arti === x.arti) === i).slice(0, 3);
  return { w, o: shuffle([w.arti, ...lain.map(x => x.arti)]) };
}

/* ------------------------------ tampilan ------------------------------ */
const root = () => document.getElementById("du-root");
let D = null;   // duel yang sedang jalan
const stop = () => { if (D) { clearTimeout(D.tAI); clearTimeout(D.tLim); D.selesai = true; D = null; } Musik.berhenti(); };

function avatar() {
  // versi chibi (kepala kecil, proporsi sama dengan lawan) dari sistem karakter repo
  try { return charSvg(S().siswa?.karakter || {}, "netral"); } catch (e) { return "🙂"; }
}

export async function renderDuel() {
  const p = prog().menang || {};
  // dari Kerajaan: "Tantang duel" pada NPC langsung memulai duel dengannya
  const langsung = window.__duelLawan; window.__duelLawan = null;
  if (langsung) setTimeout(() => window.DU && window.DU.mulai(langsung), 400);
  const syarat = (l) => l.buka && !p[l.buka] && !p[l.id] ? LAWAN.find(x => x.id === l.buka) : null;
  const kartu = (l) => {
    const bayar = window.akunTerkunci?.() && l.lv !== "n5";   // demo habis: hanya lawan N5
    const kunci = bayar || !!syarat(l);
    return `<button class="du-card ${kunci ? "kunci" : ""}" ${kunci ? "disabled" : `onclick="DU.mulai('${l.id}')"`}>
      <img src="./assets/dunia/${l.img}.webp" alt="" loading="lazy">
      <b>${esc(l.nama)}</b><span class="du-jp">${esc(l.jp)}</span>
      <span class="du-st">${bayar ? "🔒 " + l.lv.toUpperCase() + " · Tambah Kelas" : kunci ? "🔒 Kalahkan " + esc(syarat(l).nama) : (p[l.id] ? "✅ Menang · " : "") + l.lv.toUpperCase()}</span></button>`;
  };
  return `<div class="du-wrap" id="du-root">
    <div class="du-head"><div class="jp">決闘</div><h1>Arena Duel</h1>
    <p>Kata muncul, pilih artinya <b>lebih cepat</b> dari lawan. Yang benar duluan menyerang. Habiskan HP lawan! Hadiah XP &amp; koin untuk kemenangan pertama atas tiap lawan.</p></div>
    <h2 class="du-sub">Bos arena</h2><div class="du-list">${LAWAN.map(l => l.bos ? kartu(l) : "").join("")}</div>
    <h2 class="du-sub">Tantang warga kerajaan</h2><div class="du-list">${LAWAN.map(l => l.bos ? "" : kartu(l)).join("")}</div></div>`;
}

const DU = window.DU = {
  async menu() { stop(); Musik.tema("ruanggame"); const el = root(); if (el) el.outerHTML = await renderDuel(); },
  async mulai(id) {
    stop();
    const el = root(); if (!el) return;
    const l = (id === "__npc" && window.__duelNpc) || LAWAN.find(x => x.id === id); if (!l) return;
    if (window.akunTerkunci?.() && l.lv !== "n5") return window.openPricing?.(0);
    el.innerHTML = `<div class="du-msg">Memuat…</div>`;
    let v; try { v = await vocab(l.lv); } catch (e) { el.innerHTML = `<div class="du-msg">${esc(e.message)}</div><button class="btn" onclick="DU.menu()">Kembali</button>`; return; }
    Musik.tema(l.bos ? "bos" : "npc"); if (l.bos) Musik.sfx("bos");
    D = { l, v, hpP: HP, hpL: HP, no: 0, kunci: false, selesai: false };
    el.classList.add("du-penuh");   // duel memenuhi seluruh layar
    el.innerHTML = `<div class="du-stage" id="du-stage" style="background-image:url(./assets/dunia/sendagi/arena.webp)">
      <div class="du-hud"><div class="du-bar"><i id="du-hp-p"></i><span>Kamu</span></div><div class="du-bar l"><i id="du-hp-l"></i><span>${esc(l.nama)}</span></div></div>
      <div class="du-fighter p" id="du-p"><div class="du-av">${avatar()}</div></div>
      <div class="du-fighter l" id="du-l">${l.svg ? `<div class="du-av">${l.svg}</div>` : `<img src="./assets/dunia/${l.img}.webp" alt="">`}</div>
      <div class="du-fx" id="du-fx"></div>
    </div>
    <div class="du-card-q" id="du-q"></div>
    <div class="du-foot"><button class="btn" onclick="DU.menu()">Menyerah</button></div>`;
    // petarung 3D: keduanya serong ke kanan, CSS mencerminkan lawan; gambar 2D tampil sampai siap
    import("./sprite-3d.js?v=20270101kr").then(m => [["du-p", S().siswa?.karakter || {}], ["du-l", l.kar]].forEach(([w, k]) => k && m.petarung(k).then(c => document.querySelector(`#${w} .du-av`)?.replaceChildren(c)).catch(() => {}))).catch(() => {});
    setTimeout(() => DU.kartu(), 700);
  },
  kartu() {
    if (!D || D.selesai) return;
    D.k = buatKartu(D.v); D.kunci = false; D.no++; D.t0 = Date.now();
    const q = document.getElementById("du-q"); if (!q) return;
    q.innerHTML = `<div class="du-word">${esc(D.k.w.kata)}</div><div class="du-kana">${esc(D.k.w.kana)}</div>
      <div class="du-opts">${D.k.o.map((o, i) => `<button class="du-opt" onclick="DU.jawab(${i})">${esc(o)}</button>`).join("")}</div>`;
    // lawan "menjawab" setelah jeda acak; benar sesuai akurasinya
    const l = D.l, tunggu = l.wait * (.6 + Math.random() * .8);
    D.tAI = setTimeout(() => DU.lawanJawab(Math.random() < l.akurasi), tunggu);
    D.tLim = setTimeout(() => { if (D && !D.kunci && !D.selesai) DU.hasil(null, "waktu"); }, BATAS);
  },
  jawab(i) {
    if (!D || D.selesai || D.kunci || D.lock) return;
    const btn = document.querySelectorAll(".du-opt")[i];
    if (D.k.o[i] === D.k.w.arti) { btn?.classList.add("ok"); DU.hasil("p"); }
    else {   // salah: tombol terkunci, tidak bisa dipilih lagi pada kartu ini
      btn?.classList.add("no"); btn && (btn.disabled = true);
      D.salah = (D.salah || 0) + 1;
      if (D.salah >= 2) { D.salah = 0; D.lock = true; setTimeout(() => { if (D) D.lock = false; }, 900); }
    }
  },
  lawanJawab(benar) {
    if (!D || D.selesai || D.kunci) return;
    if (benar) { document.querySelectorAll(".du-opt").forEach((b, i) => D.k.o[i] === D.k.w.arti && b.classList.add("ok")); DU.hasil("l"); }
    else D.tAI = setTimeout(() => DU.lawanJawab(Math.random() < D.l.akurasi), D.l.wait * .5);   // salah: coba lagi lebih cepat
  },
  hasil(pemenang, alasan) {
    if (!D || D.kunci) return;
    D.kunci = true; D.salah = 0; clearTimeout(D.tAI); clearTimeout(D.tLim);
    document.querySelectorAll(".du-opt").forEach((b, i) => { b.disabled = true; D.k.o[i] === D.k.w.arti && b.classList.add("ok"); });
    if (!pemenang) { toast(alasan === "waktu" ? "Waktu habis!" : ""); return void setTimeout(() => DU.kartu(), 900); }
    const serang = pemenang === "p" ? "p" : "l";
    const cepat = Date.now() - D.t0 < 2500 && pemenang === "p";
    const dmg = DMG + (cepat ? 5 : 0);
    animSerang(serang, dmg);
    if (serang === "p") D.hpL = Math.max(0, D.hpL - dmg); else D.hpP = Math.max(0, D.hpP - dmg);
    setTimeout(() => {
      bar();
      if (D.hpL <= 0 || D.hpP <= 0) DU.akhir(D.hpL <= 0);
      else DU.kartu();
    }, 1100);
  },
  async akhir(menang) {
    if (!D) return;
    D.selesai = true; Musik.berhenti(); Musik.sfx(menang ? "menang" : "kalah"); const l = D.l;
    document.getElementById("du-p")?.classList.add(menang ? "menang" : "kalah");
    document.getElementById("du-l")?.classList.add(menang ? "kalah" : "menang");
    let hadiah = "";
    if (menang) {
      const p = prog(); p.menang = p.menang || {};
      if (!p.menang[l.id]) {
        p.menang[l.id] = 1; simpan(p);
        const xp = l.xp || 15, koin = Math.floor(xp / 2);
        try { if (window.awardXP) await window.awardXP(xp, koin); hadiah = `<p class="du-hadiah">🎁 +${xp} XP · +${koin} koin (kemenangan pertama)</p>`; } catch (e) {}
      } else hadiah = `<p class="du-hadiah">Sudah pernah menang — hadiah hanya untuk kemenangan pertama.</p>`;
    }
    setTimeout(() => {
      const q = document.getElementById("du-q"); if (!q) return;
      q.innerHTML = `<div class="du-end"><h2>${menang ? "Menang! 🎉" : "Kalah…"}</h2>${hadiah}
        <button class="btn" onclick="DU.mulai('${l.id}')">Ulangi</button> <button class="btn" onclick="DU.menu()">Pilih lawan</button></div>`;
    }, 900);
  },
};

function bar() {
  const a = document.getElementById("du-hp-p"), b = document.getElementById("du-hp-l");
  if (a) a.style.width = D.hpP + "%"; if (b) b.style.width = D.hpL + "%";
}
function toast(t) { const f = document.getElementById("du-fx"); if (f && t) { f.innerHTML = `<span class="du-pop">${esc(t)}</span>`; } }
function animSerang(siapa, dmg) {
  const pen = document.getElementById(siapa === "p" ? "du-p" : "du-l"), kor = document.getElementById(siapa === "p" ? "du-l" : "du-p"), fx = document.getElementById("du-fx");
  pen?.classList.remove("serang"); kor?.classList.remove("kena"); void pen?.offsetWidth;
  pen?.classList.add("serang");
  // pose menyerang sesuai senjata (tebas / tusuk / hantam / sihir…): ganti gambar karakter dengan versi "attack" dari weapon-anim, lalu kembalikan
  const av = pen?.querySelector(".du-av"), kar = siapa === "p" ? S().siswa?.karakter : D?.l?.kar;
  const bersenjata = kar?.equipped?.item_tangan && kar.equipped.item_tangan !== "none";
  const p3 = av?.querySelector(".dn-3d");
  if (p3) { p3.main([["angkat", 190], ["tebas", 190], ["ikut", 260]]); setTimeout(() => kor?.querySelector(".dn-3d")?.main([["kena", 420]]), 260); }
  else if (av && kar && !bersenjata) { pasangKaki(pen); av.classList.add("pukul"); setTimeout(() => av.classList.remove("pukul"), 700); }   // tanpa senjata: meninju (kedua lengan)
  else if (av && kar) { try { const asli = av.innerHTML, svg = charSvg({ ...kar, wstate: "attack" }, "netral"); if (svg) { av.innerHTML = svg; setTimeout(() => { if (av.isConnected) av.innerHTML = asli; }, 1500); } } catch (e) {} }
  const f =siapa === "p" ? senjataFx(S().siswa?.karakter?.equipped?.item_tangan) : { tipe: "kosong", w: "#fecaca", w2: "#ef4444", tier: 1 };
  Musik.serang(f.tipe, f.tier);
  setTimeout(() => { kor?.classList.add("kena"); Musik.kena(); if (fx) fx.innerHTML = htmlSerang(f, siapa === "p" ? "kanan" : "kiri") + `<span class="du-dmg ${siapa === "p" ? "kanan" : "kiri"}">-${dmg}</span>`; }, 260);
  setTimeout(() => { pen?.classList.remove("serang"); kor?.classList.remove("kena"); }, 900);
}

export const DUEL_ROUTES = { duel: () => renderDuel() };
