/* DUNIA — "hati": tetangga yang ingat pemain, bab cerita, telepon keluarga, kerja & gaji, buku harian + ulang kata,
 * jawab pakai suara, dan kejadian tak terduga. Progres disimpan ke akun (siswa/{uid}/dunia/main). Tes: tools/test-dunia-hati.mjs */
import { review } from "./fsrs.js";
import { furi } from "./dunia-label.js?v=20270102c";
import { kana } from "./dunia-kata.js?v=20270113b";
import * as Suara from "./dunia-suara.js?v=20270102a";
import { NPC } from "./dunia-npc.js?v=20270102a";
import { SHIFT } from "./kerja-shift.js?v=20270116b";
import { LOWONGAN, lowongan, statusKerja, TUNGGU } from "./kerja-daftar.js?v=20270116b";
import { ingatMisi, MISI } from "./kerja-misi.js?v=20270116b";
export { MISI, SHIFT };

const K = "shirose-dunia-hati", KS = "shirose-dunia-sinkron";
/* yang ikut pindah HP; pengaturan perangkat (suara, grafik, immerse) sengaja tidak */
export const SIMPAN = [K, "shirose-dunia-dompet", "shirose-dunia-kota", "shirose-dunia-tiba", "shirose-dunia-tiba-tawar", "shirose-dunia-cerita", "shirose-dunia-tujuan", "shirose-kulkas", "shirose-kerja"];
const hari = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const polos = (s) => s.replace(/\[[^\]]*\]/g, "");
const acak = (a) => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const yen = (n) => "¥" + n.toLocaleString("ja-JP");

/* ---------- simpan ke akun ---------- */
const potret = () => Object.fromEntries(SIMPAN.map(k => [k, localStorage.getItem(k)]).filter(([, v]) => v !== null));
/** samakan perangkat dengan akun. fb = { uid(), muat(), simpan(obj) }. muat() melempar bila gagal: jangan menimpa server. */
export async function sinkron(fb) {
  const uid = fb?.uid?.(); if (!uid) return "tamu";
  let tanda = {}; try { tanda = JSON.parse(localStorage.getItem(KS)) || {}; } catch (e) {}
  const server = await fb.muat();
  if (tanda.uid && tanda.uid !== uid) { SIMPAN.forEach(k => localStorage.removeItem(k)); tanda = {}; }   // HP dipakai akun lain
  if (server && server.t > (tanda.t || 0)) {   // shortcut: yang terbaru menang seutuhnya; gabung per bidang bila dua HP sering dipakai bergantian
    SIMPAN.forEach(k => server.isi[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, server.isi[k]));
    localStorage.setItem(KS, JSON.stringify({ uid, t: server.t, isi: JSON.stringify(potret()) }));
    return "ambil";
  }
  localStorage.setItem(KS, JSON.stringify({ ...tanda, uid }));
  return kirim(fb);
}
export async function kirim(fb) {
  const uid = fb?.uid?.(); let tanda = {}; try { tanda = JSON.parse(localStorage.getItem(KS)) || {}; } catch (e) {}
  if (!uid || tanda.uid !== uid) return "lewati";
  const p = potret(), isi = JSON.stringify(p); if (isi === (tanda.isi || "{}")) return "sama";
  const t = Date.now(); await fb.simpan({ isi: p, t });
  localStorage.setItem(KS, JSON.stringify({ uid, t, isi }));
  return "kirim";
}

/* ---------- keadaan ---------- */
export const baca = () => {
  let s = null; try { s = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  return { akrab: {}, hit: {}, awal: {}, misi: 0, mulai: 0, kata: {}, log: {}, upah: 0, giliran: 0, ...s };
};
const tulis = (s) => { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} return s; };

/* ---------- misi bercerita (isinya: kerja-misi.js) ---------- */
/** tugas misi yang sedang berjalan: dihitung sejak cerita pembukanya ditonton */
export const progres = (s) => (MISI[s.misi]?.tugas || []).map(([e, n, teks, aksi]) => ({ teks, n, aksi, ada: !s.mulai ? 0 : Math.max(0, Math.min(n, e === "akrab" ? Object.values(s.akrab).filter(a => a.n >= 7).length : (s.hit[e] || 0) - (s.awal[e] || 0))) }));
export const tuntas = (s) => !!MISI[s.misi] && !!s.mulai && progres(s).every(p => p.ada >= p.n);
/** catat kejadian; kembalikan misi yang tugasnya baru saja lengkap (kalau ada) */
export function catatKe(s, e, hariIni = hari()) {
  const sudah = tuntas(s);
  s.hit[e] = (s.hit[e] || 0) + 1;
  if (s.log.hari !== hariIni) s.log = { hari: hariIni, ada: [], kata: [] };
  if (!s.log.ada.includes(e)) s.log.ada.push(e);
  return !sudah && tuntas(s) ? MISI[s.misi] : null;
}
export const mulaiMisi = (s) => { s.mulai = 1; s.awal = { ...s.hit }; return s; };
/** cerita penutup sudah ditonton: misi berikutnya; kembalikan misi yang tamat */
export const tamatMisi = (s) => { if (!tuntas(s)) return null; const m = MISI[s.misi]; s.misi++; s.mulai = 0; return m; };

/* ---------- tetangga yang ingat ---------- */
export const tingkat = (n) => n >= 7 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0;
export const NAMA_TINGKAT = ["Baru kenal", "Kenalan", "Tetangga akrab", "Teman dekat"];
const SAPA = [
  [["はじめまして。どうぞよろしくお願[ねが]いします。", "Salam kenal. Mohon bantuannya."]],
  [["あ、また会[あ]いましたね。", "Eh, kita ketemu lagi."]],
  [["こんにちは。お元気[げんき]ですか。", "Halo. Apa kabar?"], ["いつもありがとうございます。", "Terima kasih selalu, ya."]],
  [["あ、元気[げんき]？会[あ]えてうれしい！", "Eh, sehat? Senang ketemu!"], ["ねえ、今度[こんど]いっしょにご飯[はん]を食[た]べよう。", "Eh, kapan-kapan makan bareng, yuk."]],
];
/* menyinggung apa yang dikerjakan pemain hari ini */
const INGAT = { kerja: ["アルバイト、おつかれさま。", "Capek ya habis kerja."], masak: ["料理[りょうり]をしたんですか。いいですね。", "Tadi masak? Enak, ya."], belanja: ["買[か]い物[もの]しましたか。", "Habis belanja?"], telepon: ["ご家族[かぞく]は元気[げんき]ですか。", "Keluargamu sehat?"], gaji: ["給料日[きゅうりょうび]ですね。おめでとう！", "Hari gajian, ya. Selamat!"] };

/* ---------- kerja shift di konbini (kalimatnya: kerja-shift.js) ---------- */
export const GAJI = { kotor: 18000, sewa: 6000, listrik: 1500 }, PER_GAJI = 3, UPAH = 200;   // uang saku per jawaban benar; gaji besar cair tiap 3 shift

/* ---------- HP: keluarga & teman ---------- */
const IBU = [
  [(s) => !s.hit.kerja, "Nak, sudah sampai dan bisa tidur? Jangan lupa makan ya.", ["Sudah, Bu. Kamarnya enak.", "Masih canggung, tapi aman."], "Alhamdulillah. Pelan-pelan saja. Ibu doakan dari sini."],
  [(s) => !s.hit.gaji, "Kerjanya gimana? Orang Jepangnya galak tidak?", ["Capek, tapi mereka sabar.", "Bahasanya cepat sekali, Bu."], "Wajar. Yang penting kamu berani bertanya. もう一度お願いします, itu kan katamu?"],
  [(s) => !s.hit.kirim, "Katanya sudah gajian? Simpan buat kamu dulu, ya.", ["Aku mau kirim sedikit, Bu.", "Iya, Bu. Aku atur dulu."], "Kamu ini... Ibu bangga. Tapi kamu juga harus makan enak."],
  [() => true, "Rumah sepi. Adikmu tanya kapan kamu video call.", ["Minggu depan, janji.", "Aku juga kangen rumah."], "Kami di sini baik-baik. Kamu jaga kesehatan. Ibu sayang kamu."],
];
const TEMAN = [
  ["ねえ、仕事[しごと]はどう？", "Eh, kerjaannya gimana?", [["大変[たいへん]だけど、楽[たの]しいよ。", "いいね！私[わたし]もがんばる。"], ["ちょっと疲[つか]れた。", "無理[むり]しないでね。"]]],
  ["週末[しゅうまつ]、ひま？", "Akhir pekan senggang?", [["うん、ひまだよ。", "じゃあ、公園[こうえん]に行[い]こう！"], ["ごめん、仕事[しごと]なんだ。", "そっか。また今度[こんど]ね。"]]],
  ["ホームシックになってない？", "Nggak kangen rumah?", [["ちょっとね。", "私[わたし]も。今度[こんど]、いっしょに料理[りょうり]しよう。"], ["大丈夫[だいじょうぶ]だよ。", "よかった！"]]],
];

/* ---------- kejadian tak terduga ---------- */
export const ACARA = { "1-1": ["明[あ]けましておめでとうございます！", "Selamat tahun baru!"], "2-3": ["節分[せつぶん]です。豆[まめ]をまきましょう。", "Hari Setsubun: ayo tebar kacang."], "4-1": ["お花見[はなみ]に行[い]きませんか。", "Mau ikut hanami?"], "7-7": ["七夕[たなばた]です。願[ねが]いごとを書[か]いてください。", "Tanabata: tulis permohonanmu."], "8-15": ["お盆[ぼん]の祭[まつ]りですよ。", "Festival Obon!"], "12-31": ["年越[としこ]しそばを食[た]べましょう。", "Ayo makan soba malam tahun baru."] };
const KEJADIAN = [
  ["雨[あめ]", "急[きゅう]に雨[あめ]が降[ふ]ってきました。傘[かさ]がありません。", "Tiba-tiba hujan, kamu tidak bawa payung.", [["傘[かさ]を買[か]います。", -500, "Beli payung di konbini. Kering, tapi ¥500 melayang."], ["走[はし]って帰[かえ]ります。", 0, "Basah kuyup. Tetanggamu meminjamkan handuk sambil tertawa."]]],
  ["地震[じしん]", "地震[じしん]の訓練[くんれん]です。どうしますか。", "Latihan gempa. Apa yang kamu lakukan?", [["机[つくえ]の下[した]に入[はい]ります。", 0, "Betul. Lindungi kepala dulu, baru keluar."], ["すぐ外[そと]へ走[はし]ります。", 0, "Jangan! Benda jatuh berbahaya. Masuk ke bawah meja dulu."]]],
  ["落[お]とし物[もの]", "道[みち]に財布[さいふ]が落[お]ちています。", "Ada dompet jatuh di jalan.", [["交番[こうばん]に届[とど]けます。", 500, "Polisi berterima kasih. Pemiliknya menitipkan ¥500."], ["そのままにします。", 0, "Kamu berlalu. Semoga pemiliknya kembali."]]],
  ["おすそ分[わ]け", "作[つく]りすぎたので、どうぞ。", "Tetangga membagi masakan.", [["ありがとうございます。いただきます。", 0, "Hangat di perut, hangat di hati."], ["いいんですか。うれしいです。", 0, "「もちろん」 katanya. Kamu mulai merasa punya tempat di sini."]]],
];

export function pasangHati(DN, { root, W, esc, nama, KATA, fb, halangan = () => false, tampil = () => {}, musim = () => "dingin", kar = () => null }) {
  let kini = null, dengar = null, shift = null, soal = null;
  const dompet = (u) => DN.dompet ? DN.dompet(u) : 0;
  const kotak = (html, kelas = "") => { const el = root(); if (!el) return null; DN.tutupDlg(); W().dialog = "hati"; W().jalur = null; el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-hati ${kelas}" id="dn-dlg" role="dialog">${html}</div>`); return document.getElementById("dn-dlg"); };
  const tutup = `<button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button>`;
  const balik = `<button class="btn ghost" onclick="DN.hp()">‹ Kembali</button>`;
  /* layar di dalam badan HP */
  const ponsel = (isi) => kotak(`<div class="dn-layar"><div class="dn-status"><span>${new Date().toTimeString().slice(0, 5)}</span><i></i><span>📶 🔋</span></div><div class="dn-isi-hp">${isi}</div><button type="button" class="dn-beranda" aria-label="Tutup HP" onclick="DN.tutupDlg()"></button></div>`, "dn-ponsel");
  const muka = (g) => `<img class="dn-muka" src="./assets/dunia/npc3d-${g}.webp" alt="">`;
  const app = (ikon, nm, fn) => `<button type="button" class="dn-app" onclick="DN.${fn}()"><span><img src="./assets/dunia/ikon/${ikon}.webp" alt=""></span>${nm}</button>`;

  /* ngobrol: pemain berdiri berhadapan dengan lawan bicaranya, kamera mendekat ke keduanya */
  function hadapan(id) {
    const st = document.getElementById("dn-stage"), me = document.getElementById("dn-me"), w = W(); if (!st || !me) return;
    const di = (e) => ({ x: parseFloat(e.style.left), y: parseFloat(e.style.top), w: e.offsetWidth / st.offsetWidth * 100, h: e.offsetHeight / st.offsetHeight * 100 });
    const lawan = [...st.querySelectorAll(`.dn-npc[data-n="${id}"]`)].map(e => [e, Math.hypot(di(e).x - w.pos.x, di(e).y - w.pos.y)]).sort((a, b) => a[1] - b[1])[0]?.[0]; if (!lawan) return;
    const n = di(lawan), m = di(me);
    if (root().classList.contains("dn-lihat")) { w.zoom = [n.x - n.w * 1.5, n.y - n.h, n.w * 4, n.h * 1.1]; root().classList.add("dn-hadap", "dn-fokus-gerak"); tampil(); return; }   // Immerse: pemain tidak dipindah
    let arah = 4;   // penjaga loket di balik meja: pemain menghadap ke atas, ke arahnya
    if (lawan.classList.contains("dn-warga")) {
      const jarak = Math.max(n.w, m.w), dulu = w.pos.x >= n.x ? 1 : -1;
      const sisi = [dulu, -dulu].find(s => !halangan(w.scene, n.x + s * jarak, n.y)) || dulu;   // dua sisi terhalang pun tetap berdampingan
      w.pos = { x: n.x + sisi * jarak, y: n.y }; m.x = w.pos.x; m.y = w.pos.y; me.style.left = m.x + "%"; me.style.top = m.y + "%";
      const kanan = m.x >= n.x; arah = kanan ? 6 : 2; lawan.__hadap = kanan ? 2 : 6; lawan.__sprite?.(lawan.__hadap, 0, false);
    }
    me.__hadap = arah; me.classList.remove("flip"); me.__sprite?.(arah, 0, false);
    const l = Math.min(n.x - n.w / 2, m.x - m.w / 2), r = Math.max(n.x + n.w / 2, m.x + m.w / 2), t = Math.min(n.y - n.h * .9, m.y - m.h * .9), b = Math.max(n.y, m.y) + n.h * .08;
    w.zoom = [l, t, r - l, b - t]; root().classList.add("dn-hadap", "dn-fokus-gerak"); tampil();
  }
  const ucap = (jp, s = "w") => Suara.putar(Suara.kunci(polos(jp)) + "-" + s, kana(jp));
  const tombol = (jp, klik, arti = "") => `<button class="btn" onclick="${klik}"><span lang="ja">${furi(jp)}</span>${arti ? `<small>${esc(arti)}</small>` : ""}</button>`;
  const catat = (e) => {
    const s = baca(), tamat = catatKe(s, e); tulis(s);
    if (tamat) { window.Musik?.sfx("benar"); (window.toast || (() => {}))(`📖 Tugas "${polos(tamat.judul)}" selesai! Buka 📱 HP untuk melihat akhir ceritanya.`); }
  };
  DN.catat = catat;

  /* sambungan ke fungsi yang sudah ada */
  const bicara = DN.bicara;
  DN.bicara = (id, sama) => {
    bicara(id, sama); const b = document.getElementById("dn-dlg-isi"), n = NPC[id]; if (!b || !n) return;
    document.getElementById("dn-dlg").classList.add("dn-ngobrol"); hadapan(id);
    const s = baca(), a = s.akrab[id] || { n: 0 }, baru = a.hari !== hari();
    if (baru) { a.n++; a.hari = hari(); s.akrab[id] = a; tulis(s); catat("sapa"); }
    const t = tingkat(a.n), ingat = s.log.hari === hari() && [...s.log.ada].reverse().find(e => INGAT[e]);
    const kenang = !baru && !ingat && ingatMisi(id, s.misi);   // tetangga mengingat cerita yang sudah dilewati bersama
    const [jp, arti] = !baru && ingat ? INGAT[ingat] : kenang || SAPA[t][a.n % SAPA[t].length];
    b.insertAdjacentHTML("afterbegin", `<p class="dn-akrab"><small>${"♥".repeat(t + 1)}${"♡".repeat(3 - t)} ${NAMA_TINGKAT[t]}</small><br><span lang="ja">${t ? esc(nama()) + (t === 3 ? "、" : "さん、") : ""}${furi(jp)}</span><small> ${esc(arti)}</small></p>`);
  };
  const kata = DN.kata;
  DN.kata = (i, j) => {
    kata(i, j); const a = KATA[W()?.scene], b = a?.[(i + a.length) % a.length]; if (!b) return;
    const s = baca(), k = polos(b.jp); if (s.log.hari !== hari()) s.log = { hari: hari(), ada: [], kata: [] };
    if (!s.log.kata.includes(k)) s.log.kata.push(k);
    s.kata[k] ||= { jp: b.jp, arti: b.arti, c: {} };
    const semua = Object.keys(s.kata); if (semua.length > 300) delete s.kata[semua[0]];
    tulis(s);
  };
  for (const [f, e] of [["tidur", "tidur"], ["masakJadi", "masak"]]) { const asli = DN[f]; if (asli) DN[f] = (...x) => { const r = asli(...x); catat(e); return r; }; }

  /* ---------- HP ---------- */
  DN.hp = () => {
    if (document.querySelector(".dn-ponsel")) { DN.tutupDlg(); return; }
    const s = baca(), m = MISI[s.misi], beres = tuntas(s);
    const isi = !m ? `<b>Semua misi tamat 🎉</b><p>Sendagi sudah jadi rumahmu.</p>` : `<b>Misi ${s.misi + 1}/${MISI.length}: ${furi(m.judul)}</b><p>${furi(m.ringkas)}</p>`
      + (!s.mulai ? `<button type="button" class="btn dn-cerita" onclick="DN.cerita()">▶ Mulai cerita</button>`
        : `<ul>${progres(s).map((p, i) => `<li>${p.ada >= p.n ? "✅" : "⬜"} ${esc(p.teks)} <small>${p.ada}/${p.n}</small>${p.ada < p.n && p.aksi ? ` <button type="button" class="btn ghost dn-pergi" onclick="DN.misiPergi(${i})">Pergi ›</button>` : ""}</li>`).join("")}</ul>`
          + (beres ? `<button type="button" class="btn dn-cerita" onclick="DN.cerita()">🎬 Lihat akhir cerita (+${yen(m.hadiah)})</button>` : ""));
    ponsel(`<div class="dn-widget">${isi}</div>
      <div class="dn-apps">${app("toko", "Kerja", "lowongan")}${app("telepon", "Telepon", "telepon")}${app("chat", "Chat", "chat")}${app("uang", "Kirim uang", "kirimUang")}${app("buku", "Harian", "harian")}${app("kue", "Ultah", "ultah")}</div>
      <p class="dn-saldo">Dompet ${yen(dompet())}</p>
      <button type="button" class="btn ghost" style="width:100%;margin-top:8px;" onclick="DN.tutupDlg()">🏠 Home (Tutup HP)</button>`);
  };

  /* ---------- misi bercerita ---------- */
  let diputar = false;
  DN.cerita = async () => {
    const s = baca(), m = MISI[s.misi], bagian = !s.mulai ? "buka" : tuntas(s) ? "tutup" : ""; if (!m || !bagian || diputar) return;
    diputar = true; DN.tutupDlg();
    try {
      const M = await import("./kerja-misi.js?v=20270116b");
      if (!await M.putarCerita({ misi: m, bagian, kar: kar(), nama: nama() })) return;
      const baru = baca();
      if (bagian === "buka") tulis(mulaiMisi(baru));
      else if (tamatMisi(baru)) { tulis(baru); dompet(m.hadiah); window.Musik?.sfx("lulus"); (window.toast || (() => {}))(`📖 Misi "${polos(m.judul)}" tamat! +${yen(m.hadiah)}`); }
      DN.hp();
    } finally { diputar = false; }
  };
  /** tombol "Pergi" di daftar tugas: pindah ke tempatnya, atau buka aplikasi HP yang dimaksud */
  DN.misiPergi = (i) => {
    const aksi = progres(baca())[i]?.aksi; if (!aksi) return; const [jenis, tujuan] = aksi.split(":");
    DN.tutupDlg();
    if (jenis === "ke") DN.pergi(tujuan);
    else if (jenis === "urusan") DN.urusan(tujuan);   // dialog saja: gedungnya bisa ada di kota yang belum terbuka
    else if (jenis === "kerja") DN.lowongan();
    else DN[jenis]?.();
  };

  /* ---------- kerja sambilan: lamar di HP → ditelepon → interview di tempatnya → kerja 3 shift (kerja-mesin.js) ---------- */
  const catatanKerja = () => { try { return JSON.parse(localStorage.getItem("shirose-kerja")) || {}; } catch (e) { return {}; } };
  const ubahKerja = (id, x) => { const s = catatanKerja(); s[id] = { ...s[id], ...x }; try { localStorage.setItem("shirose-kerja", JSON.stringify(s)); } catch (e) {} };
  const status = (id) => statusKerja(catatanKerja()[id]);
  const pesan = (t) => (window.toast || (() => {}))(t);
  const bolehLamar = (l) => !l.cewek || kar()?.body === "female";
  DN.lowongan = () => {
    const s = catatanKerja();
    ponsel(`<b lang="ja">${furi("アルバイト")}</b><p>Kerja sambilan di sekitar Sendagi. Lamar dulu, tunggu telepon, lalu interview. Tiap tempat 3 shift.</p><div class="dn-jwb">${LOWONGAN.map(l => {
      const st = statusKerja(s[l.id]), ket = { belum: "belum melamar", menunggu: "⏳ menunggu telepon", panggilan: "📞 dipanggil interview", diterima: `✅ diterima · shift ${s[l.id]?.hari || 0}/3`, tamat: "🎓 tamat" }[st];
      return `<button class="btn" onclick="DN.lamar('${l.id}')">${l.ikon} ${esc(l.nama)}<small>${esc(l.bisa)}<br>${ket}${l.cewek ? " · karakter cewek" : ""}</small></button>`;
    }).join("")}${["diterima", "tamat"].includes(statusKerja(s.konbini)) || baca().giliran ? `<button class="btn ghost" onclick="DN.kerja()">🏪 Shift harian Shirose Mart</button>` : ""}</div>${balik}`);
  };
  const balikLowongan = `<button class="btn ghost" onclick="DN.lowongan()">‹ Daftar lowongan</button>`;
  /** satu pintu untuk tiap lowongan; apa yang terjadi tergantung sudah sampai mana lamarannya */
  DN.lamar = async (id) => {
    const l = lowongan(id); if (!l) return; const st = status(id);
    if ((st === "belum" || st === "panggilan") && !bolehLamar(l)) return mulaiKerja(l);   // bos menolak dengan sopan (syarat di kerja-<id>.js)
    if (st === "belum") return ponsel(`<div class="dn-widget"><b>${l.ikon} ${esc(l.nama)}</b><p>Yang kamu kerjakan: ${esc(l.bisa)}.<br>3 shift, digaji tiap shift.</p></div><div class="dn-jwb"><button class="btn" onclick="DN.daftarKerja('${id}')">📝 Daftar / lamar</button></div>${balikLowongan}`);
    if (st === "menunggu") return ponsel(`<div class="dn-widget"><b>Lamaran terkirim</b><p>${l.ikon} ${esc(l.nama)} akan meneleponmu sekitar ${Math.max(1, Math.ceil((catatanKerja()[id].panggil - Date.now()) / 60000))} menit lagi. Boleh jalan-jalan dulu atau tutup aplikasinya.</p></div>${balikLowongan}`);
    if (st === "panggilan") return W()?.scene === l.scene ? DN.interview(id) : DN.panggilan(id);
    return mulaiKerja(l);
  };
  DN.daftarKerja = (id) => {
    const l = lowongan(id); if (!l || status(id) !== "belum" || !bolehLamar(l)) return;
    const kini = Date.now(); ubahKerja(id, { lamar: kini, panggil: kini + Math.round(TUNGGU[0] + Math.random() * (TUNGGU[1] - TUNGGU[0])) });
    window.Musik?.sfx("benar"); tanda(); DN.lamar(id);
  };
  async function mulaiKerja(l) {
    DN.tutupDlg();
    if (W()?.scene !== l.scene) DN.pergi(l.scene);
    let M, isi; try { [M, isi] = await Promise.all([import("./kerja-mesin.js?v=20270116b"), l.muat()]); } catch (e) { console.error("kerja", e); pesan("Tempat kerja gagal dimuat. Cek koneksi internetmu, ya."); return; }
    return M.bukaKerja(isi.default, { kar: kar(), nama: nama(), dompet, selesai: (job, hari, h) => { if (!h.baru) return; catat("kerja"); if (h.tamat) catat("gaji"); },
      pulang: () => { DN.pergi("kamar"); pesan("🏠 Shift selesai, kamu pulang. お疲れ様でした。"); } });
  }

  /* ---------- panggilan & interview (面接) ---------- */
  DN.panggilan = (id) => {
    const l = lowongan(id); if (!l || status(id) !== "panggilan") return; const jp = "面接[めんせつ]をしたいので、お店[みせ]に来[き]てください。"; ucap(jp);
    ponsel(`<div class="dn-telp">${NPC[l.bos]?.img ? muka(NPC[l.bos].img) : ""}<b>${esc(NPC[l.bos]?.nama || l.nama)}</b><small>📞 panggilan interview · ${esc(l.nama)}</small></div><p class="dn-bl" lang="ja">${furi(jp)}</p><p class="dn-arti">Kami ingin wawancara, datanglah ke toko.</p><div class="dn-jwb"><button class="btn" onclick="DN.interview('${id}')">🚶 <span lang="ja">${furi("はい、伺[うかが]います")}</span><small>Baik, saya ke sana — berangkat</small></button></div><button class="btn ghost" onclick="DN.tutupDlg()">Nanti saja</button>`);
  };
  /* [pertanyaan, arti, jawaban benar, salah, salah] */
  const soalInterview = (l) => [
    ["どうぞ、お入[はい]りください。", "Silakan masuk.", "失礼[しつれい]します。", "ただいま。", "いらっしゃいませ。"],
    ["お名前[なまえ]をお願[ねが]いします。", "Siapa namamu?", `${esc(nama())}と申[もう]します。よろしくお願[ねが]いします。`, "名前[なまえ]はいりません。", "あなたは誰[だれ]ですか。"],
    ["どうしてここで働[はたら]きたいですか。", "Kenapa ingin bekerja di sini?", "日本語[にほんご]を使[つか]って働[はたら]きたいからです。", "家[いえ]が遠[とお]いからです。", "仕事[しごと]は嫌[きら]いだからです。"],
    ["週[しゅう]に何日[なんにち]働[はたら]けますか。", "Seminggu bisa kerja berapa hari?", "週[しゅう]に三日[みっか]働[はたら]けます。", "三時[さんじ]です。", "三百円[さんびゃくえん]です。"],
    l.tanya,
  ];
  const LULUS = 4;   // benar minimal 4 dari 5
  let wawancara = null;
  DN.interview = (id) => {
    const l = lowongan(id); if (!l || status(id) !== "panggilan" || !bolehLamar(l)) return; DN.tutupDlg();
    if (W()?.scene !== l.scene) DN.pergi(l.scene);
    const d = kotak(`<div class="dn-dlg-k"><div id="dn-dlg-isi"></div></div>`, "dn-ngobrol"); if (!d) return; d.style.zIndex = 1300;   // di atas tombol HP (bos yang tidak ada di peta, kamera tidak mendekat)
    hadapan(l.bos); wawancara = { l, q: soalInterview(l), n: 0, benar: 0 }; DN.interviewSoal();
  };
  const bingkai = (isi) => { const b = document.getElementById("dn-dlg-isi"); if (b && wawancara) { b.innerHTML = `<b>${esc(NPC[wawancara.l.bos]?.nama || "店長")}</b>${isi}`; b.closest(".dn-dlg").scrollTop = 0; } };
  DN.interviewSoal = () => {
    const w = wawancara; if (!w) return; const q = w.q[w.n];
    if (!q) {
      const lulus = w.benar >= LULUS, jp = lulus ? "合格[ごうかく]です。これからよろしくお願[ねが]いします。" : "今回[こんかい]は残念[ざんねん]ですが、また挑戦[ちょうせん]してください。";
      if (lulus) { ubahKerja(w.l.id, { diterima: 1 }); tanda(); }
      window.Musik?.sfx(lulus ? "lulus" : "salah"); ucap(jp);
      bingkai(`<p class="dn-jp" lang="ja">「${furi(jp)}」</p><p class="dn-arti">${lulus ? "Lulus, kamu diterima. Mohon kerja samanya." : "Belum lulus kali ini. Silakan coba lagi."} (${w.benar}/${w.q.length} benar, perlu ${LULUS})</p><div class="dn-jwb"><button class="btn" onclick="DN.${lulus ? "lamar" : "interview"}('${w.l.id}')">${lulus ? "💼 Mulai shift pertama" : "🔁 Coba interview lagi"}</button></div><button class="btn ghost" onclick="DN.tutupDlg()">Nanti saja</button>`);
      wawancara = null; return;
    }
    w.opsi = acak(q.slice(2)); w.kunci = 0; ucap(q[0]);
    bingkai(`<p class="dn-jp" lang="ja">「${furi(q[0])}」</p><p class="dn-arti">Pertanyaan ${w.n + 1}/${w.q.length} · ${esc(q[1])}</p><div class="dn-jwb">${w.opsi.map((o, i) => tombol(o, `DN.interviewJawab(${i})`)).join("")}</div><p id="dn-hasil" role="status" hidden></p><button class="btn ghost" onclick="DN.tutupDlg()">Nanti saja</button>`);
  };
  DN.interviewJawab = (i) => {
    const w = wawancara, q = w?.q[w.n], p = document.getElementById("dn-hasil"); if (!q || !p || w.kunci) return;
    const pas = w.opsi[i] === q[2]; if (pas) w.benar++; w.kunci = 1; window.Musik?.sfx(pas ? "benar" : "salah");
    p.hidden = false; p.innerHTML = pas ? "⭕ いいですね。" : `❌ Yang tepat: <span lang="ja">${furi(q[2])}</span>`; p.scrollIntoView({ block: "nearest" });
    setTimeout(() => { if (wawancara !== w || !p.isConnected) return; w.n++; DN.interviewSoal(); }, pas ? 900 : 2400);
  };

  /* notifikasi telepon: tanda 🔔 di tombol HP, layar panggilan muncul sekali kalau pemain sedang tidak sibuk (juga sesudah app dibuka lagi) */
  const dikabari = new Set();
  const label = { belum: "📝 Lamar kerja", menunggu: "⏳ Menunggu telepon", panggilan: "👔 Interview", diterima: "💼 Kerja di sini", tamat: "💼 Kerja di sini" };
  function tanda() {
    const el = root(), w = W(); if (!el || !w) return;
    const s = catatanKerja(), ada = LOWONGAN.filter(l => statusKerja(s[l.id]) === "panggilan"), hp = el.querySelector(".dn-hp:not(.dn-lowong)"), t = el.querySelector(".dn-lowong");
    if (hp) { const x = ada.length ? "📱 HP 🔔" : "📱 HP"; if (hp.textContent !== x) hp.textContent = x; }
    const di = LOWONGAN.find(l => l.scene === w.scene); if (t && di) { const x = label[statusKerja(s[di.id])]; if (t.textContent !== x) t.textContent = x; }
    const baru = ada.find(l => !dikabari.has(l.id + s[l.id].panggil));
    if (!baru || w.dialog || document.querySelector("#kj, .dn-muat")) return;
    dikabari.add(baru.id + s[baru.id].panggil); window.Musik?.sfx("pintu"); pesan(`📞 ${baru.nama} meneleponmu untuk interview.`); DN.panggilan(baru.id);
  }
  setInterval(tanda, 3000);

  DN.kerja = () => {
    if (baca().shiftHari === hari()) { ponsel(`<div class="dn-widget"><b>Shift hari ini sudah selesai</b><p>Istirahat dulu. Besok datang lagi.</p></div>${balik}`); return; }
    DN.pergi("konbini"); shift = { q: acak(SHIFT).slice(0, 5), n: 0, benar: 0 }; setTimeout(() => DN.shiftSoal(), 400);
  };
  DN.shiftSoal = () => {
    if (!shift) return; const q = shift.q[shift.n]; if (!q) { selesaiShift(); return; }
    shift.opsi = acak([q[2], ...q[3]]); ucap(q[0], shift.n % 2 ? "c" : "w");
    kotak(`<b>🏪 Shift ${shift.n + 1}/5</b><p class="dn-jp" lang="ja">「${furi(q[0])}」</p><p class="dn-arti">${esc(q[1])}</p><div class="dn-jwb">${shift.opsi.map((o, i) => tombol(o, `DN.shiftJawab(${i})`)).join("")}</div><p id="dn-hasil" role="status"></p><button class="btn ghost" onclick="DN.tutupDlg()">Pulang dulu</button>`);
  };
  DN.shiftJawab = (i) => {
    const q = shift?.q[shift.n], p = document.getElementById("dn-hasil"); if (!q || !p || shift.kunci) return;
    const pas = shift.opsi[i] === q[2]; if (pas) shift.benar++; window.Musik?.sfx(pas ? "benar" : "salah"); shift.kunci = 1;
    p.innerHTML = pas ? "⭕ Bagus!" : `❌ Yang tepat: <span lang="ja">${furi(q[2])}</span>`; ucap(q[2], "c");
    setTimeout(() => { if (!shift) return; shift.kunci = 0; shift.n++; if (p.isConnected) DN.shiftSoal(); }, pas ? 900 : 2200);
  };
  function selesaiShift() {
    const s = baca(), dapat = shift.benar * UPAH; s.shiftHari = hari(); s.giliran++; dompet(dapat);
    const gajian = s.giliran % PER_GAJI === 0, bersih = GAJI.kotor - GAJI.sewa - GAJI.listrik; if (gajian) dompet(bersih);
    tulis(s); shift = null; catat("kerja"); if (gajian) catat("gaji");
    ponsel(`<b lang="ja">${furi("お疲[つか]れ様[さま]でした！")}</b><p>Uang shift hari ini: <b>${yen(dapat)}</b></p>${gajian ? `<div class="dn-slip"><b lang="ja">${furi("給料明細[きゅうりょうめいさい]")}</b><p><span lang="ja">${furi("給料[きゅうりょう]")}</span> ${yen(GAJI.kotor)}<br><span lang="ja">${furi("家賃[やちん]")}</span> (sewa) −${yen(GAJI.sewa)}<br><span lang="ja">${furi("電気代[でんきだい]")}</span> (listrik) −${yen(GAJI.listrik)}<br><b>Masuk dompet ${yen(bersih)}</b></p></div>` : `<p><small>Gaji bulanan cair ${PER_GAJI - s.giliran % PER_GAJI} shift lagi.</small></p>`}${balik}`);
  }

  /* ---------- keluarga, teman, kiriman ---------- */
  const telp = (isi) => ponsel(`<div class="dn-telp">${muka("penata-rias")}<b>Ibu</b><small>📞 tersambung</small></div>${isi}`);
  DN.telepon = () => { const s = baca(), t = IBU.findIndex(x => x[0](s)); telp(`<p class="dn-bl">${esc(IBU[t][1])}</p><div class="dn-jwb">${IBU[t][2].map(j => `<button class="btn" onclick="DN.teleponJawab(${t},this.textContent)">${esc(j)}</button>`).join("")}</div>`); };
  DN.teleponJawab = (t, j = "") => { telp(`<p class="dn-bl">${esc(IBU[t][1])}</p><p class="dn-bl saya">${esc(j)}</p><p class="dn-bl">${esc(IBU[t][3])}</p>${balik}`); catat("telepon"); };
  const obrol = (isi) => ponsel(`<div class="dn-kontak">${muka("juru-masak")}<b>Dimas</b></div>${isi}`);
  const teman = (jp) => `<p class="dn-bl" lang="ja">${furi(jp)}</p>`;
  DN.chat = () => { const i = (baca().hit.chat || 0) % TEMAN.length, [jp, arti, jawab] = TEMAN[i]; ucap(jp, "c"); obrol(`${teman(jp)}<p class="dn-arti">${esc(arti)}</p><div class="dn-jwb">${jawab.map(([j], q) => tombol(j, `DN.chatJawab(${i},${q})`)).join("")}</div>`); };
  DN.chatJawab = (i, q) => { const [jp, , jawab] = TEMAN[i], [j, r] = jawab[q]; ucap(r, "c"); obrol(`${teman(jp)}<p class="dn-bl saya" lang="ja">${furi(j)}</p>${teman(r)}${balik}`); catat("chat"); };
  DN.kirimUang = (n) => {
    if (n) { if (dompet() < n) return; dompet(-n); const s = baca(); s.kirim = (s.kirim || 0) + n; tulis(s); catat("kirim"); ponsel(`<div class="dn-telp"><img class="dn-muka" src="./assets/dunia/ikon/uang.webp" alt=""><b>Terkirim ${yen(n)}</b></div><p class="dn-bl">Sudah masuk, Nak. Terima kasih. Ibu belikan sepatu sekolah adikmu.</p>${balik}`); return; }
    ponsel(`<div class="dn-widget"><b>Kirim uang ke ibu</b><p>Dompet ${yen(dompet())}<br>Sudah terkirim ${yen(baca().kirim || 0)}</p></div><div class="dn-jwb">${[3000, 5000, 10000].map(v => `<button class="btn" ${dompet() < v ? "disabled" : ""} onclick="DN.kirimUang(${v})">${yen(v)}</button>`).join("")}</div>${balik}`);
  };

  /* ---------- buku harian + ulang kata (FSRS) ---------- */
  const NAMA_LOG = { sapa: "menyapa tetangga", belanja: "belanja", masak: "masak", tidur: "tidur", kerja: "kerja shift", gaji: "gajian", telepon: "menelepon ibu", chat: "chat teman", kirim: "kirim uang", ujian: "lulus tes", akrab: "" };
  DN.harian = () => {
    const s = baca(), l = s.log.hari === hari() ? s.log : { ada: [], kata: [] }, jatuh = Object.values(s.kata).filter(k => !(k.c.due > Date.now())).length;
    ponsel(`<b lang="ja">📔 ${furi("日記[にっき]")}</b><p>Hari ini: ${l.ada.map(e => NAMA_LOG[e]).filter(Boolean).join(", ") || "belum ada apa-apa"}.</p>
      <p>${l.kata.length} kata dilihat hari ini${l.kata.length ? ": " + l.kata.slice(-12).map(k => `<span lang="ja">${furi(s.kata[k]?.jp || k)}</span>`).join("、") : ""}.</p>
      <button class="btn" ${jatuh ? "" : "disabled"} onclick="DN.ulang()">🔁 Ulangi kata (${jatuh})</button> <button class="btn" ${Object.keys(s.kata).length >= 5 ? "" : "disabled"} onclick="DN.tes()">📝 Tes kecil (5 kata)</button> ${balik}`);
  };
  const pilihan = (s, k) => acak([s.kata[k].arti, ...acak([...new Set(Object.values(s.kata).map(x => x.arti))].filter(a => a !== s.kata[k].arti)).slice(0, 2)]);
  DN.ulang = () => { const s = baca(); soal = { a: acak(Object.keys(s.kata).filter(k => !(s.kata[k].c.due > Date.now()))).slice(0, 10), n: 0, benar: 0, tes: 0 }; DN.soal(); };
  DN.tes = () => { soal = { a: acak(Object.keys(baca().kata)).slice(0, 5), n: 0, benar: 0, tes: 1 }; DN.soal(); };
  DN.soal = () => {
    if (!soal) return; const s = baca(), k = soal.a[soal.n];
    if (!k) { const lulus = soal.tes && soal.benar >= 4; ponsel(`<b>${soal.benar}/${soal.a.length} benar</b><p>${soal.tes ? (lulus ? "Lulus! 合格です。" : "Belum lulus, butuh 4. Coba lagi.") : "Kata yang salah akan muncul lagi sebentar lagi."}</p>${balik}`); if (lulus) catat("ujian"); soal = null; return; }
    soal.opsi = pilihan(s, k); ucap(s.kata[k].jp);
    ponsel(`<b>${soal.tes ? "📝" : "🔁"} ${soal.n + 1}/${soal.a.length}</b><p class="dn-jp" lang="ja">${furi(s.kata[k].jp)}</p><div class="dn-jwb">${soal.opsi.map((o, i) => `<button class="btn" onclick="DN.soalJawab(${i})">${esc(o)}</button>`).join("")}</div><p id="dn-hasil" role="status"></p>`);
  };
  DN.soalJawab = (i) => {
    const s = baca(), k = soal?.a[soal.n], p = document.getElementById("dn-hasil"); if (!k || !p || soal.kunci) return;
    const pas = soal.opsi[i] === s.kata[k].arti; if (pas) soal.benar++; review(s.kata[k].c, pas ? 3 : 1); tulis(s); window.Musik?.sfx(pas ? "benar" : "salah");
    p.textContent = pas ? "⭕" : `❌ ${s.kata[k].arti}`; soal.kunci = 1;
    setTimeout(() => { if (!soal) return; soal.kunci = 0; soal.n++; if (p.isConnected) DN.soal(); }, pas ? 600 : 1600);
  };

  /* ---------- ulang tahun & kejadian ---------- */
  DN.ultah = () => ponsel(`<b lang="ja">${furi("お誕生日[たんじょうび]はいつですか。")}</b><p>Kapan ulang tahunmu?</p><input type="date" id="dn-ultah" aria-label="Tanggal lahir"> <button class="btn" onclick="DN.ultahSimpan()">Simpan</button> ${balik}`);
  DN.ultahSimpan = () => { const v = document.getElementById("dn-ultah")?.value; if (!v) return; const s = baca(), [, m, d] = v.split("-"); s.ultah = `${+m}-${+d}`; tulis(s); DN.tutupDlg(); (window.toast || (() => {}))("Disimpan. Tetanggamu akan ingat."); };
  DN.kejadian = (i) => {
    const [judul, jp, arti, jawab] = KEJADIAN[i]; ucap(jp); kini = i;
    kotak(`<b lang="ja">❗ ${furi(judul)}</b><p class="dn-jp" lang="ja">「${furi(jp)}」</p><p class="dn-arti">${esc(arti)}</p><div class="dn-jwb">${jawab.map(([j], q) => tombol(j, `DN.kejadianPilih(${q})`)).join("")}</div>`);
  };
  DN.kejadianPilih = (q) => { const [, u, hasil] = KEJADIAN[kini][3][q]; if (u) dompet(Math.max(u, -dompet())); ucap(KEJADIAN[kini][3][q][0], "c"); kotak(`<p>${esc(hasil)}</p>${u ? `<p><b>${u > 0 ? "+" : "−"}${yen(Math.abs(u))}</b></p>` : ""}${tutup}`); };
  /** hari istimewa dulu, kalau tidak ada: sesekali kejadian acak; masing-masing sekali sehari */
  function sambut(id, peluang = Math.random()) {
    const s = baca(), d = new Date(), tgl = `${d.getMonth() + 1}-${d.getDate()}`; if (W()?.scene !== id || W().dialog || s.sambut === hari()) return;
    const acara = s.ultah === tgl ? ["お誕生日[たんじょうび]、おめでとう！", "Selamat ulang tahun! Tetangga-tetanggamu ingat."] : ACARA[tgl];
    if (!acara && (!s.hit.sapa || peluang > .15)) return;
    s.sambut = hari(); tulis(s);
    if (!acara) { DN.kejadian(Math.floor(Math.random() * KEJADIAN.length)); return; }
    if (s.ultah === tgl) dompet(3000); ucap(acara[0]);
    kotak(`<b lang="ja">🎉 ${furi(acara[0])}</b><p>${esc(acara[1])}${s.ultah === tgl ? " Ada amplop ¥3.000 di depan pintumu." : ""}</p>${tutup}`);
  }
  DN.sambut = sambut;

  /* ---------- jawab pakai suara: semua pilihan jawaban Jepang (kasir, obrolan, shift, chat) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const teks = (btn, baca) => { const c = btn.querySelector("[lang=ja]")?.cloneNode(true) || btn.cloneNode(true); c.querySelectorAll("small").forEach(x => x.remove()); c.querySelectorAll("ruby").forEach(r => { const rt = r.querySelector("rt")?.textContent || ""; r.querySelector("rt")?.remove(); if (baca) r.replaceWith(rt); }); return c.textContent; };
  function mik(el) {
    for (const j of el.querySelectorAll(".dn-jwb:not([data-mik])")) {
      j.dataset.mik = 1;
      if (!SR || ![...j.querySelectorAll("button")].some(b => /[぀-ヿ一-鿿]/.test(teks(b)))) continue;
      const m = document.createElement("button"); m.type = "button"; m.className = "btn ghost dn-mik"; m.textContent = "🎤 Jawab pakai suara";
      m.onclick = () => {
        dengar?.abort(); dengar = new SR(); dengar.lang = "ja-JP"; dengar.maxAlternatives = 5; m.textContent = "🎤 Bicara sekarang…";
        dengar.onresult = (e) => {
          const alt = [...e.results[0]].map(a => a.transcript), pilih = cocok([...j.querySelectorAll("button:not(.dn-mik)")].map(b => [teks(b), teks(b, 1)]), alt);
          if (pilih < 0) { m.textContent = `🎤 Terdengar「${alt[0]}」, coba lagi`; return; }
          j.querySelectorAll("button:not(.dn-mik)")[pilih].click();
        };
        dengar.onerror = () => { m.textContent = "🎤 Tidak terdengar, coba lagi"; }; dengar.start();
      };
      j.after(m);
    }
  }

  return {
    masuk(id) {
      const el = root(); if (!el) return;
      el.dataset.musim = musim();
      if (!el.dataset.hati) { el.dataset.hati = 1; new MutationObserver(() => mik(el)).observe(el, { childList: true, subtree: true }); }
      dengar?.abort(); wawancara = null; if (id !== "konbini") shift = null;
      el.querySelector(".dn-hp")?.remove(); el.insertAdjacentHTML("beforeend", `<button type="button" class="dn-hp" onclick="DN.hp()">📱 HP</button>`);
      el.querySelector(".dn-lowong")?.remove();
      const l = LOWONGAN.find(x => x.scene === id); if (l) el.insertAdjacentHTML("beforeend", `<button type="button" class="dn-hp dn-lowong" onclick="DN.lamar('${l.id}')">💼 Kerja di sini</button>`);
      tanda();
      if (["kerajaan", "ueno", "shibuya", "asakusa", "sekolah"].includes(id)) setTimeout(() => sambut(id), 3500);
    },
    pakai(x) { fb = x; },
    /* tunggu server paling lama 4 detik; gagal = main pakai data perangkat, server tidak ditimpa */
    mulai() { return fb ? Promise.race([sinkron(fb).catch(e => console.warn("muat dunia:", e.message)), new Promise(r => setTimeout(r, 4000))]) : null; },
    simpan() { if (fb) kirim(fb).catch(e => console.warn("simpan dunia:", e.message)); },
  };
}

/** pilihan yang paling mirip dengan yang terdengar (-1 = tidak ada yang cukup mirip). opsi = [[tulisan, cara baca]] */
export function cocok(opsi, terdengar) {
  const rata = (s) => s.replace(/[\s。、！？!?.,・「」]/g, ""), bi = (s) => new Set(Array.from({ length: Math.max(1, s.length - 1) }, (_, i) => s.slice(i, i + 2)));
  const mirip = (a, b) => { const x = bi(a), y = bi(b); return 2 * [...x].filter(v => y.has(v)).length / (x.size + y.size); };
  let skor = .55, pilih = -1;
  opsi.forEach((o, i) => o.forEach(t => terdengar.forEach(d => { const m = mirip(rata(t), rata(d)); if (m > skor) { skor = m; pilih = i; } })));
  return pilih;
}
