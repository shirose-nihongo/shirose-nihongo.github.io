/* KERJA · MESIN — kerja sambilan di Sendagi: briefing atasan → kartu kosakata → aturan → kerja (tiap aksi bergerak di panggung 2D/3D) → kuis 3 soal → rapor & gaji.
 * Tiap pekerjaan 3 shift (satu shift per kedatangan) lalu dapat sertifikat. Isi pekerjaan: js/kerja-<id>.js (langkah dibuat dengan kerja-alat.js). Kemajuan di perangkat (ikut tersimpan ke akun lewat dunia-hati.js).
 * Tes: tools/test-kerja.mjs */
import { furi } from "./dunia-label.js?v=20270102c";
import * as Suara from "./dunia-suara.js?v=20270102a";
import { suaraNpc } from "./dunia-suara.js?v=20270102a";
import { NPC, lawanNpc } from "./dunia-npc.js?v=20270102a";
import { pecah, yomi } from "./dunia-belanja.js?v=20270116b";
import { charSvg } from "./chibi.js";
import { AKSI, CSS2D, DIAM, panggung2D } from "./kerja-panggung.js?v=20270116b";
import { CSS } from "./kerja-gaya.js?v=20270116b";

export const KUNCI = "shirose-kerja", JUMLAH_HARI = 3;
export const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { return {}; } };
export const hariSelesai = (id, s = baca()) => s[id]?.hari || 0;
const tulis = (s) => { try { localStorage.setItem(KUNCI, JSON.stringify(s)); } catch (e) {} };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const polos = (s) => String(s).replace(/([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu, "$1"), kana = (s) => String(s).replace(/([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu, "$2");
const ja = (s) => `<span lang="ja">${furi(s)}</span>`;
const yen = (n) => "¥" + n.toLocaleString("ja-JP");
const acak = (a) => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const sfx = (n, v) => window.Musik?.sfx(n, v);
const ucap = (jp, s = "w") => { if (jp) Suara.putar(Suara.kunci(polos(jp)) + "-" + s, kana(jp)); };
const jeda = (ms) => new Promise(ok => setTimeout(ok, DIAM() ? Math.min(ms, 150) : ms));
export const bisa3D = () => { try { if (typeof DecompressionStream === "undefined") return false; const g = document.createElement("canvas").getContext("webgl2"); g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch (e) { return false; } };
const K3 = "shirose-kerja-3d";
const mau3D = () => { try { return localStorage.getItem(K3) !== "0" && bisa3D(); } catch (e) { return false; } };

export const potret = (id) => { const n = NPC[id]; if (!n) return "🧑‍💼"; return n.img ? `<img src="./assets/dunia/npc3d-${n.img}.webp" alt="">` : charSvg(lawanNpc(id).kar); };

/** gambar saus tomat di atas omurice (viewBox 0..200) */
const SAUS = { hati: "M100 132 C60 108 52 78 74 68 C88 62 98 72 100 82 C102 72 112 62 126 68 C148 78 140 108 100 132", neko: "M62 78 L66 52 L84 70 Q100 66 116 70 L134 52 L138 78 C150 112 128 134 100 134 C72 134 50 112 62 78 M82 94 L82 100 M118 94 L118 100 M92 112 Q100 120 108 112", senyum: "M74 84 Q82 72 90 84 M110 84 Q118 72 126 84 M70 106 Q100 142 130 106", bintang: "M100 58 L111 88 L143 89 L118 108 L127 139 L100 121 L73 139 L82 108 L57 89 L89 88 Z" };
export const NAMA_SAUS = { hati: ["ハート", "hati"], neko: ["猫[ねこ]", "kucing"], senyum: ["にこにこマーク", "wajah senyum"], bintang: ["星[ほし]", "bintang"] };
const omurice = (d = "") => `<svg class="kj-omu" viewBox="0 0 200 200" role="img" aria-label="Omurice"><ellipse cx="100" cy="120" rx="96" ry="70" fill="#fff" stroke="#c9d2e4" stroke-width="3"/><ellipse cx="100" cy="102" rx="72" ry="52" fill="#ffcf45"/><ellipse cx="86" cy="86" rx="34" ry="16" fill="#ffe287"/>${d ? `<path d="${d}" pathLength="1" fill="none" stroke="#c8281c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</svg>`;

/**
 * buka layar kerja. job = isi pekerjaan; o = { kar (karakter pemain), nama, dompet(ubah), selesai(id, hari, {baru, gaji, bintang}), tutup(), pulang() }
 * Satu kali buka = satu shift: sesudah rapor layar hanya bisa ditutup (pulang), shift berikutnya berangkat lagi.
 */
export function bukaKerja(job, o = {}) {
  document.getElementById("kj")?.remove();
  if (!document.getElementById("kj-css")) document.head.insertAdjacentHTML("beforeend", `<style id="kj-css">${CSS2D}${CSS}</style>`);
  const kar = o.kar || { equipped: {} }, suaraSaya = kar.body === "female" ? "w" : "c";
  const el = document.createElement("div"); el.id = "kj"; el.className = "kj"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Kerja sambilan: " + job.nama);
  el.innerHTML = `<div class="kj-kotak"><header><b>${job.ikon} <span class="kj-judul">${esc(job.nama)}</span></b><span class="kj-waktu" hidden></span><button type="button" class="kj-mode" hidden></button><button type="button" class="kj-x" aria-label="Keluar dari kerja">✕</button></header><div class="kj-panggung" hidden></div><div class="kj-panel" aria-live="polite"></div></div>`;
  document.body.append(el);
  const kepalaEl = el.querySelector("header");
  const panel = el.querySelector(".kj-panel"), wadah = el.querySelector(".kj-panggung"), judul = el.querySelector(".kj-judul"), tblMode = el.querySelector(".kj-mode"), jamEl = el.querySelector(".kj-waktu");
  let hidup = true, P = null, dunia = null, orang = {}, salah = 0, jam = 0, sisaWaktu = null, sibuk = false, giliran = 0, usai = false;
  const tutup = () => { if (!hidup) return; hidup = false; clearInterval(jam); removeEventListener("keydown", tombolTik, true); pengamat.disconnect(); P?.tutup(); el.remove(); o.tutup?.(); if (usai) o.pulang?.(); };
  /* di 3D panel menimpa adegan: beri tahu kamera berapa bagian layar yang tertutup */
  const tepi = () => { if (hidup) P?.tepi?.(kepalaEl.offsetHeight, panel.offsetHeight); };
  const pengamat = new ResizeObserver(tepi);
  const tombolTik = (e) => { e.stopImmediatePropagation(); if (e.key === "Escape") tutup(); };
  addEventListener("keydown", tombolTik, true);
  el.querySelector(".kj-x").onclick = tutup;
  for (const t of ["click", "pointerdown", "pointerup", "touchstart", "wheel", "keydown"]) el.addEventListener(t, e => e.stopPropagation(), { passive: true });

  /* ---------- panggung: keadaannya dicatat supaya bisa ganti 2D ↔ 3D di tengah kerja ---------- */
  const pasangPanggung = async () => {
    P?.tutup(); P = null; wadah.innerHTML = ""; wadah.hidden = false;
    const cfg = { tema: job.tema, stasiun: dunia.stasiun, pemain: dunia.kar, kendaraan: dunia.kendaraan, ruang: job.ruang, bos: lawanNpc(job.bos)?.kar };
    if (job.ruang && mau3D()) { el.classList.add("kj-3d"); try { const M = await import("./kerja-panggung3d.js?v=20270116b"); P = await M.panggung3D(wadah, cfg); } catch (e) { console.warn("panggung 3D:", e.message); wadah.innerHTML = ""; window.toast?.("3D tidak bisa dibuka di HP ini. Lanjut di 2D."); } }
    if (!hidup) { P?.tutup(); return; }
    el.classList.toggle("kj-3d", P?.mode === "3d");
    if (!P) { P = panggung2D(wadah, cfg); await P.siap; }
    for (const [id, x] of Object.entries(orang)) { await P.orang(id, x.kar, x.st); }
    for (const [st, ikon] of Object.entries(dunia.isi)) P.taruh(st, ikon);
    if (dunia.aku) await P.jalan("aku", dunia.aku, 20);
    P.bawa(dunia.bawa); P.cuaca(dunia.cuaca); tepi();
    tblMode.hidden = !bisa3D() || !job.ruang; tblMode.textContent = P.mode === "3d" ? "2D" : "3D"; tblMode.setAttribute("aria-label", "Ganti ke tampilan " + tblMode.textContent);
  };
  const lepasPanggung = () => { P?.tutup(); P = null; wadah.hidden = true; tblMode.hidden = true; el.classList.remove("kj-3d"); };
  let ganti = null;   // selama panggung diganti, perintah berikutnya menunggu
  tblMode.onclick = async () => { if (sibuk || !dunia) return; sibuk = true; try { localStorage.setItem(K3, P?.mode === "3d" ? "0" : "1"); } catch (e) {} ganti = pasangPanggung(); await ganti; ganti = null; sibuk = false; };
  /* perintah panggung yang ikut mencatat keadaan */
  const S = {
    orang: async (id, k, st) => { await ganti; orang[id] = { kar: k, st }; await P?.orang(id, k, st); },
    hapusOrang: (id) => { delete orang[id]; P?.hapusOrang(id); },
    jalan: async (id, st, ms) => { await ganti; if (id === "aku") dunia.aku = st; else if (orang[id]) orang[id].st = st; await P?.jalan(id, st, ms); },
    taruh: (st, ikon) => { dunia.isi[st] = ikon; P?.taruh(st, ikon); },
    bawa: (ikon) => { dunia.bawa = ikon; P?.bawa(ikon); },
    pakai: async (k) => { await ganti; dunia.kar = k; await P?.pakai(k); },
    cuaca: (c) => { dunia.cuaca = c; P?.cuaca(c); },
    sikap: (n) => P?.sikap(n), terbang: (...a) => P?.terbang(...a), efek: (...a) => P?.efek(...a), getar: (...a) => P?.getar(...a), gosok: (...a) => P?.gosok(...a), lipat: (...a) => P?.lipat(...a),
  };
  const lakukan = async (v, opsi) => { if (!v) return; await ganti; sibuk = true; try { await (AKSI[v] || AKSI.salam)(S, opsi); } finally { sibuk = false; } };

  /* ---------- potongan tampilan ---------- */
  const isiPanel = (html) => { panel.innerHTML = html; panel.scrollTop = 0; const bicara = panel.querySelector(".kj-balon[data-siapa]"); if (bicara) P?.sorot?.(bicara.dataset.siapa); panel.querySelectorAll("[data-ucap]").forEach(b => { b.onclick = () => ucap(b.dataset.ucap, b.dataset.s || "w"); }); };
  const spk = (jp, s = "w") => `<button type="button" class="kj-spk" data-ucap="${esc(jp)}" data-s="${s}" aria-label="Dengarkan">🔊</button>`;
  const siapa = (id) => id === "aku" ? { nama: "Kamu", muka: charSvg(dunia?.kar || kar), s: suaraSaya } : (() => { const npc = id === "bos" || !id ? job.bos : orang[id]?.npc || id; return { nama: NPC[npc]?.nama || "Atasan", muka: potret(npc), s: NPC[npc] ? suaraNpc(npc) : "w" }; })();
  const balon = (who, jp, arti) => { const w = siapa(who); return `<div class="kj-balon" data-siapa="${esc(who === "aku" ? "aku" : orang[who] ? who : "bos")}"><span class="kj-muka">${w.muka}</span><div><b>${esc(w.nama)}</b>${jp ? `<p class="kj-jp">「${ja(jp)}」 ${spk(jp, w.s)}</p>` : ""}${arti ? `<p class="kj-arti">${esc(arti)}</p>` : ""}</div></div>`; };
  const tombol = (teks, kelas = "") => new Promise(ok => { const b = document.createElement("button"); b.type = "button"; b.className = "kj-btn utama kj-lanjut " + kelas; b.innerHTML = teks; b.onclick = () => { b.disabled = true; ok(); }; panel.append(b); });
  const info = (teks) => { const p = panel.querySelector(".kj-info"); if (p) p.innerHTML = teks; };
  const keliru = (teks) => { salah++; sfx("salah"); info(teks); };

  /* ---------- jenis langkah ---------- */
  const LANGKAH = {
    async bicara(a) { isiPanel(balon(a.siapa, a.jp, a.id)); ucap(a.jp, siapa(a.siapa).s); await tombol("Lanjut →"); },
    async jawab(a) {
      const urut = acak(a.pilih.map((p, i) => [p, i])), w = siapa(a.siapa);
      isiPanel(`${a.jp || a.id ? balon(a.siapa, a.jp, a.id) : ""}<b class="kj-soal">${esc(a.soal)}</b><div class="kj-pil">${urut.map(([p, i]) => `<button type="button" class="kj-btn" data-i="${i}"${i ? "" : " data-k"}>${ja(p[0])}<small hidden>${esc(p[1] || "")}</small></button>`).join("")}</div><p class="kj-info" role="status"></p>`);
      ucap(a.jp, w.s);
      await new Promise(ok => panel.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
        const i = +b.dataset.i, p = a.pilih[i]; b.querySelector("small").hidden = false;
        if (i) { b.disabled = true; b.classList.add("salah"); keliru(`ちがいます。${p[2] ? esc(p[2]) : "Coba lagi."}`); return; }
        sfx("benar"); b.classList.add("ok"); panel.querySelectorAll("[data-i]").forEach(x => { x.disabled = true; }); info("⭕ " + esc(p[1] || "Benar!")); ucap(p[0], suaraSaya); ok();
      }; }));
      if (a.v) await lakukan(a.v, a); else await jeda(500);
      await tombol("Lanjut →");
    },
    async aksi(a) {
      isiPanel(`${a.siapa || a.id ? balon(a.siapa || "bos", a.jp, a.id) : a.jp ? `<p class="kj-jp">${ja(a.jp)} ${spk(a.jp)}</p>` : ""}<p class="kj-info" role="status"></p>`);
      if (a.siapa) ucap(a.jp, siapa(a.siapa).s);
      await tombol(`${a.ikon || "▶"} ${ja(a.label)}`);
      await lakukan(a.v, a);
    },
    async pilih(a) {
      const sisa = new Set(a.benar), urut = acak(a.opsi.map((p, i) => [p, i]));
      isiPanel(`${a.jp || a.id ? balon(a.siapa, a.jp, a.id) : ""}<b class="kj-soal">${esc(a.soal)}</b><div class="kj-grid">${urut.map(([[ikon, jp], i]) => `<button type="button" class="kj-btn" data-i="${i}"${sisa.has(i) ? " data-k" : ""}><i>${ikon}</i>${ja(jp)}<small hidden></small></button>`).join("")}</div><p class="kj-info" role="status">${a.benar.length > 1 ? `Pilih ${a.benar.length}.` : ""}</p>`);
      ucap(a.jp, siapa(a.siapa).s);
      await new Promise(ok => { let antre = Promise.resolve(); panel.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
        const i = +b.dataset.i, [ikon, jp, arti] = a.opsi[i], sm = b.querySelector("small"); sm.textContent = arti || ""; sm.hidden = !arti;
        if (!sisa.has(i)) { b.classList.add("salah"); b.disabled = true; keliru(`ちがいます。Itu ${esc(arti || polos(jp))}.`); return; }
        sisa.delete(i); sfx("benar"); b.disabled = true; b.classList.add("ok"); ucap(jp, suaraSaya); info(sisa.size ? `⭕ Tinggal ${sisa.size} lagi.` : "⭕ Benar!");
        if (a.v) antre = antre.then(() => lakukan(a.v, { ...a, ikon }));
        if (!sisa.size) antre.then(ok);
      }; }); });
      await tombol("Lanjut →");
    },
    async urut(a) {
      let n = 0;
      isiPanel(`${a.id ? balon(a.siapa || "bos", a.jp, a.id) : ""}<b class="kj-soal">${esc(a.judul)}</b><p class="kj-arti">Ketuk sesuai urutan yang benar.</p><div class="kj-pil">${acak(a.langkah.map((l, i) => [l, i])).map(([[ikon, jp, arti], i]) => `<button type="button" class="kj-btn" data-i="${i}">${ikon} ${ja(jp)}<small>${esc(arti)}</small></button>`).join("")}</div><p class="kj-info" role="status"></p>`);
      await new Promise(ok => { let antre = Promise.resolve(); panel.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
        if (+b.dataset.i !== n) { b.classList.add("salah"); setTimeout(() => b.classList.remove("salah"), 500); keliru("ちがいます。Bukan itu dulu."); return; }
        const [ikon, jp, , v, st, hasil] = a.langkah[n++]; sfx("benar"); b.disabled = true; b.classList.add("ok"); info(`⭕ ${n}/${a.langkah.length}`); ucap(jp, suaraSaya);
        antre = antre.then(() => lakukan(v, { ikon, ke: st, di: st, hasil, orang: a.orang }));
        if (n === a.langkah.length) antre.then(ok);
      }; }); });
      await tombol("Lanjut →");
    },
    /* waktu yang tepat: jarum bolak-balik, ketuk saat di zona hijau */
    async ukur(a) {
      const [z1, z2] = a.zona || [.38, .66];
      isiPanel(`${a.id ? balon(a.siapa || "bos", a.jp, a.id) : a.jp ? `<p class="kj-jp">${ja(a.jp)} ${spk(a.jp)}</p>` : ""}<div class="kj-ukur"><u style="left:${z1 * 100}%;width:${(z2 - z1) * 100}%"></u><s></s></div><p class="kj-info" role="status">Ketuk saat jarum di zona hijau.</p>`);
      const jarum = panel.querySelector(".kj-ukur s"), mulai = performance.now(), laju = (a.laju || 1) * 2.2; let q = 0, raf = 0;
      const goyang = (now) => { if (!jarum.isConnected) return; q = (Math.sin((now - mulai) / 1000 * laju) + 1) / 2; jarum.style.left = q * 100 + "%"; raf = requestAnimationFrame(goyang); }; raf = requestAnimationFrame(goyang);
      await new Promise(ok => { const b = document.createElement("button"); b.type = "button"; b.className = "kj-btn utama kj-lanjut"; b.innerHTML = `${a.ikon || "⏱"} ${ja(a.label)}`; panel.append(b);
        b.onclick = (e) => { if (e.detail !== 0 && (q < z1 - .03 || q > z2 + .03)) { sfx("salah"); info(q < z1 ? "Terlalu cepat. Coba lagi." : "Kelewatan. Coba lagi."); return; } b.disabled = true; ok(); }; });   // papan ketik & pembaca layar: langsung pas
      cancelAnimationFrame(raf); sfx("benar"); info("⭕ ちょうどいい！ Pas.");
      await lakukan(a.v, a);
    },
    async gambar(a) {
      isiPanel(`${balon(a.siapa, a.jp, a.id)}<b class="kj-soal">Gambar saus tomat sesuai permintaan.</b><div class="kj-saus">${omurice()}</div><div class="kj-pil baris">${acak(Object.keys(SAUS)).map(k => `<button type="button" class="kj-btn" data-g="${k}"${k === a.bentuk ? " data-k" : ""}><svg viewBox="45 45 110 100" aria-label="Gambar ${NAMA_SAUS[k][1]}"><path d="${SAUS[k]}" fill="none" stroke="#c8281c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join("")}</div><p class="kj-info" role="status"></p>`);
      ucap(a.jp, siapa(a.siapa).s);
      await new Promise(ok => panel.querySelectorAll("[data-g]").forEach(b => { b.onclick = () => {
        const k = b.dataset.g; if (k !== a.bentuk) { b.disabled = true; keliru(`Itu ${NAMA_SAUS[k][1]}. Dengarkan lagi pesanannya.`); return; }
        sfx("benar"); panel.querySelectorAll("[data-g]").forEach(x => { x.disabled = true; }); b.classList.add("ok"); panel.querySelector(".kj-saus").innerHTML = omurice(SAUS[k]); info("⭕ できました！ Sudah jadi."); ok();
      }; }));
      if (P?.gambar) { sibuk = true; await S.taruh(a.di, "🍳"); await P.gambar(a.di, SAUS[a.bentuk]); sibuk = false; } else await lakukan("tuang", { ikon: "🥫", ke: a.di, hasil: "🍳" });
      await tombol("Lanjut →");
    },
    /* kasir: pindai tiap barang, sebut totalnya, terima uang, susun kembalian */
    async kasir(a) {
      const barang = a.barang, total = barang.reduce((n, x) => n + x[2], 0), bayar = a.bayar || Math.ceil((total + 1) / 1000) * 1000, kembali = bayar - total, st = a.di || "kasir";
      isiPanel(`${a.id ? balon(a.orang, a.jp, a.id) : ""}<b class="kj-soal">🧾 Pindai tiap barang.</b><div class="kj-grid">${barang.map(([ikon, jp, h], i) => `<button type="button" class="kj-btn" data-i="${i}" data-k><i>${ikon}</i>${ja(jp)}<small>${yen(h)}</small></button>`).join("")}</div><p class="kj-info" role="status"></p>`);
      ucap(a.jp, siapa(a.orang).s);
      await new Promise(ok => { let n = 0, antre = Promise.resolve(); panel.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => { b.disabled = true; b.classList.add("ok"); const [ikon, jp, h] = barang[+b.dataset.i]; info(`ピッ！ ${ja(jp)} ${yen(h)}`); antre = antre.then(() => lakukan("pindai", { ikon, orang: a.orang, ke: st })); if (++n === barang.length) antre.then(ok); }; }); });
      const kalimat = (v) => `お会計[かいけい]は${v}円[えん]です。`, beda = [total + 100, total > 200 ? total - 100 : total + 200, total + 10];
      isiPanel(`<b class="kj-soal">Sebut totalnya kepada pembeli.</b><ul class="kj-struk">${barang.map(([ikon, jp, h]) => `<li><span>${ikon} ${ja(jp)}</span><b>${yen(h)}</b></li>`).join("")}</ul><div class="kj-pil">${acak([total, ...beda.slice(0, 2)]).map(v => `<button type="button" class="kj-btn" data-v="${v}"${v === total ? " data-k" : ""}>${ja(kalimat(v))}</button>`).join("")}</div><p class="kj-info" role="status">Jumlahkan dulu harganya.</p>`);
      await new Promise(ok => panel.querySelectorAll("[data-v]").forEach(b => { b.onclick = () => { if (+b.dataset.v !== total) { b.disabled = true; keliru("ちがいます。Hitung lagi."); return; } sfx("benar"); b.classList.add("ok"); ucap(`おかいけいは${yomi(total)}です。`, suaraSaya); ok(); }; }));
      await jeda(500); await lakukan("bayar", { ikon: "💴", orang: a.orang, ke: st });
      let beri = [];
      const layarKembali = () => {
        const n = beri.reduce((x, y) => x + y, 0);
        isiPanel(`${balon(a.orang, `${bayar}円[えん]でお願[ねが]いします。`, `Pembeli memberi ${yen(bayar)}.`)}<b class="kj-soal">Total ${yen(total)}. Susun kembaliannya di depan pembeli.</b><p class="kj-nampan" data-kembali="${kembali}">${beri.map(u => `<span class="u${u >= 1000 ? " kertas" : ""}">${u}</span>`).join("") || "<small>nampan uang kosong</small>"}<b>${yen(n)}</b></p><div class="kj-uang">${[1000, 500, 100, 50, 10, 5, 1].map(u => `<button type="button" class="kj-btn" data-u="${u}">${u}</button>`).join("")}</div><div class="kj-pil baris"><button type="button" class="kj-btn" data-ulang>Ulang</button><button type="button" class="kj-btn utama" data-serah>${ja(kembali ? "お返[かえ]しです。" : "ちょうどいただきます。")}</button></div><p class="kj-info" role="status"></p>`);
        panel.querySelectorAll("[data-u]").forEach(b => { b.onclick = () => { if (beri.length >= 24) return; beri.push(+b.dataset.u); sfx("koin", .4); layarKembali(); }; });
        panel.querySelector("[data-ulang]").onclick = () => { beri = []; layarKembali(); };
        panel.querySelector("[data-serah]").onclick = () => { if (n !== kembali) { keliru(n > kembali ? "Kembaliannya kelebihan. Hitung lagi." : "Kembaliannya kurang. Hitung lagi."); return; } selesaiKasir(); };
      };
      let selesaiKasir; const tunggu = new Promise(ok => { selesaiKasir = ok; }); layarKembali(); await tunggu;
      sfx("benar"); ucap("ありがとうございました。", suaraSaya); await lakukan("bayar", { ikon: "🪙", ke: a.orang || "pintu", orang: st });
      isiPanel(`${balon("aku", "ありがとうございました。", "Terima kasih.")}<p class="kj-info">⭕ ${kembali ? `Kembalian ${yen(kembali)} (${pecah(kembali).join(" + ")})` : "Uang pas"}.</p>`); await tombol("Lanjut →");
    },
    /* antar koran: pilih rumah yang benar dari alamat / nomor urut, koran yang benar, lalu sepeda ke sana */
    async antar(a) {
      isiPanel(`${a.jp || a.id ? balon(a.siapa || "bos", a.jp, a.id) : ""}<b class="kj-soal">${esc(a.soal)}</b>${a.slip ? `<p class="kj-slip">${ja(a.slip)} ${spk(a.slip)}</p>` : ""}<div class="kj-grid">${a.rumah.map(([st, label]) => `<button type="button" class="kj-btn" data-r="${st}"${st === a.tujuan ? " data-k" : ""}><i>🏠</i>${ja(label)}</button>`).join("")}</div><p class="kj-info" role="status"></p>`);
      ucap(a.slip || a.jp, "w");
      await new Promise(ok => panel.querySelectorAll("[data-r]").forEach(b => { b.onclick = () => { if (b.dataset.r !== a.tujuan) { b.disabled = true; b.classList.add("salah"); keliru("ちがいます。Baca lagi alamatnya."); return; } sfx("benar"); b.classList.add("ok"); panel.querySelectorAll("[data-r]").forEach(x => { x.disabled = true; }); info("⭕"); ok(); }; }));
      await lakukan("sepeda", { ke: a.tujuan });
    },
    async seragam(a) {
      isiPanel(`${balon("bos", a.jp, a.id)}<p class="kj-info"></p>`); ucap(a.jp, siapa("bos").s); await tombol(`👗 ${esc(a.label || "Ganti seragam")}`);
      await lakukan("salam", { ke: a.di }); sibuk = true; await S.pakai({ ...dunia.kar, equipped: { ...dunia.kar.equipped, ...job.seragam } }); sibuk = false; sfx("lulus");
      isiPanel(balon("bos", "よく似合[にあ]っていますよ。", "Cocok sekali denganmu.")); ucap("よく似合[にあ]っていますよ。", siapa("bos").s); await tombol("Lanjut →");
    },
    async datang(a) {
      const npc = a.npc, k = lawanNpc(npc)?.kar || { equipped: {} }, pintu = dunia.stasiun.some(s => s[0] === "pintu");
      isiPanel(`<p class="kj-info">🚪 ${esc(a.teks || "Ada yang datang…")}</p>`); sibuk = true; sfx("pintu", .6);
      await S.orang(a.orang, k, pintu ? "pintu" : a.di); orang[a.orang].npc = npc; if (pintu) await S.jalan(a.orang, a.di); sibuk = false;
    },
    async pergi(a) { sibuk = true; if (dunia.stasiun.some(s => s[0] === "pintu")) await S.jalan(a.orang, "pintu"); S.hapusOrang(a.orang); sibuk = false; },
    async waktu(a) {
      isiPanel(`${balon("bos", a.jp, a.id)}<p class="kj-info">⏳ Ada batas waktu ${Math.floor(a.detik / 60)}:${String(a.detik % 60).padStart(2, "0")} untuk bonus. Kalau habis, tetap boleh diselesaikan.</p>`); ucap(a.jp, siapa("bos").s); await tombol("Mulai ⏱");
      sisaWaktu = a.detik; jamEl.hidden = false; const tampil = () => { jamEl.textContent = sisaWaktu > 0 ? `⏳ ${Math.floor(sisaWaktu / 60)}:${String(sisaWaktu % 60).padStart(2, "0")}` : "⌛ habis"; }; tampil();
      clearInterval(jam); jam = setInterval(() => { if (sisaWaktu > 0) sisaWaktu--; tampil(); }, 1000);
    },
    async cuaca(a) { S.cuaca(a.c); },
    async jalan(a) { sibuk = true; await S.jalan(a.orang || "aku", a.ke); sibuk = false; },
    async taruh(a) { S.taruh(a.di, a.ikon); },
  };

  /* ---------- alur satu shift ---------- */
  const mainHari = async (n) => {
    const h = job.hari[n - 1], g = ++giliran, masih = () => hidup && g === giliran;
    salah = 0; sisaWaktu = null; clearInterval(jam); jamEl.hidden = true; judul.textContent = `${job.nama} · Shift ${n}`;
    dunia = { stasiun: h.stasiun || job.stasiun, kar: job.seragam && !(typeof h.langkah !== "function" && h.langkah.some(l => l.t === "seragam")) ? { ...kar, equipped: { ...kar.equipped, ...job.seragam } } : kar, kendaraan: h.kendaraan || job.kendaraan, isi: {}, bawa: "", aku: null, cuaca: h.cuaca || "" }; orang = {};
    lepasPanggung();
    el.dataset.langkah = "briefing";
    const tiga = !!job.ruang && mau3D();
    if (tiga) { isiPanel(`<p class="kj-info">Menyiapkan tempat kerja…</p>`); await pasangPanggung(); }
    /* 1. briefing */
    for (const [jp, id] of h.briefing) { if (!masih()) return; isiPanel(`<small class="kj-tahap">1 · Briefing</small>${balon("bos", jp, id)}`); ucap(jp, siapa("bos").s); await tombol("Lanjut →"); }
    /* 2. kosakata */
    if (!masih()) return;
    isiPanel(`<small class="kj-tahap">2 · Kosakata</small><b class="kj-soal">Ketuk kartu untuk mendengarnya.</b><div class="kj-kartu">${h.kosakata.map(([jp, arti]) => `<button type="button" class="kj-btn" data-ucap="${esc(jp)}" data-s="w"><b>${ja(jp)}</b><small>${esc(arti)}</small></button>`).join("")}</div>`); await tombol("Sudah kubaca →");
    /* 3. aturan */
    if (!masih()) return;
    isiPanel(`<small class="kj-tahap">3 · Aturan</small><ol class="kj-atur">${h.aturan.map(([jp, id]) => `<li>${ja(jp)} ${spk(jp)}<br><small>${esc(id)}</small></li>`).join("")}</ol>`); await tombol(ja("はい、わかりました。"));
    /* 4. kerja */
    if (!masih()) return;
    if (!P) { isiPanel(`<p class="kj-info">Menyiapkan tempat kerja…</p>`); await pasangPanggung(); }
    const langkah = typeof h.langkah === "function" ? h.langkah() : h.langkah;
    for (let i = 0; i < langkah.length; i++) {
      if (!masih()) return;
      judul.textContent = `${job.nama} · Shift ${n} · ${i + 1}/${langkah.length}`; el.dataset.langkah = langkah[i].t;
      await LANGKAH[langkah[i].t](langkah[i]);
    }
    if (!masih()) return;
    const tepat = sisaWaktu == null || sisaWaktu > 0, dipakaiWaktu = sisaWaktu != null; clearInterval(jam); jamEl.hidden = true; judul.textContent = `${job.nama} · Shift ${n}`; el.dataset.langkah = "kuis";
    /* 5. kuis */
    if (P?.mode !== "3d") lepasPanggung(); else { P.bawa(""); P.sikap("biasa"); } let benar = 0;
    for (let i = 0; i < h.kuis.length; i++) {
      if (!masih()) return;
      const [tanya, pilihan, jp] = h.kuis[i];
      isiPanel(`<small class="kj-tahap">4 · Kuis ${i + 1}/${h.kuis.length}</small>${jp ? `<p class="kj-jp">「${ja(jp)}」 ${spk(jp)}</p>` : ""}<b class="kj-soal">${esc(tanya)}</b><div class="kj-pil">${acak(pilihan.map((p, j) => [p, j])).map(([p, j]) => `<button type="button" class="kj-btn" data-i="${j}"${j ? "" : " data-k"}>${ja(p)}</button>`).join("")}</div><p class="kj-info" role="status"></p>`);
      if (jp) ucap(jp);
      let sekali = true;
      await new Promise(ok => panel.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => { if (+b.dataset.i) { sekali = false; b.disabled = true; b.classList.add("salah"); keliru("ちがいます。Coba lagi."); return; } sfx("benar"); b.classList.add("ok"); panel.querySelectorAll("[data-i]").forEach(x => { x.disabled = true; }); info("⭕ Benar!"); ok(); }; }));
      if (sekali) benar++; await tombol("Lanjut →");
    }
    if (!masih()) return;
    /* 6. rapor & gaji */
    const s = baca(), lama = { hari: 0, bintang: {}, ...s[job.id] }, baru = n > lama.hari, bintang = salah <= 1 ? 3 : salah <= 4 ? 2 : 1, bonus = (bintang === 3 ? 500 : 0) + (dipakaiWaktu && tepat ? 500 : 0), gaji = baru ? h.gaji + bonus : 0, tamat = baru && n === JUMLAH_HARI;
    if (baru) { lama.hari = n; if (tamat) lama.lulus = new Date().toISOString().slice(0, 10); o.dompet?.(gaji); }
    lama.bintang = { ...lama.bintang, [n]: Math.max(bintang, lama.bintang?.[n] || 0) }; s[job.id] = lama; tulis(s);
    usai = true; o.selesai?.(job.id, n, { baru, gaji, bintang, tamat });
    el.dataset.langkah = "rapor"; sfx(tamat ? "menang" : "lulus");
    isiPanel(`<small class="kj-tahap">5 · Rapor</small><div class="kj-rapor"><div class="kj-bintang">${"⭐".repeat(bintang)}${"☆".repeat(3 - bintang)}</div><b>${ja("お疲[つか]れ様[さま]でした。")}</b><p>Shift ${n}: ${esc(h.judul)}<br>Kuis ${benar}/${h.kuis.length} langsung benar · salah ${salah}×${dipakaiWaktu ? ` · ${tepat ? "selesai tepat waktu" : "lewat waktu"}` : ""}</p>${baru ? `<p class="kj-gaji">${ja("給料[きゅうりょう]")} ${yen(gaji)}<small>upah ${yen(h.gaji)}${bonus ? ` + bonus ${yen(bonus)}` : ""}</small></p>` : `<p><small>Latihan ulang: tanpa gaji.</small></p>`}</div>`);
    await tombol(tamat ? "🎓 Terima sertifikat" : "🏠 Pulang"); if (!masih()) return;
    tamat ? sertifikat() : tutup();
  };
  const sertifikat = () => {
    const s = baca()[job.id], jumlah = Object.values(s.bintang || {}).reduce((a, b) => a + b, 0);
    el.dataset.langkah = "sertifikat"; judul.textContent = job.nama;
    isiPanel(`<div class="kj-ijazah"><h3 lang="ja">${furi("修了証[しゅうりょうしょう]")}</h3><p>Diberikan kepada</p><b>${esc(o.nama || "Pelajar Shirose")}</b><p>yang telah menyelesaikan 3 shift kerja sambilan sebagai</p><b>${job.ikon} ${esc(job.nama)}</b><p>${ja(job.jp)}</p><p>${"⭐".repeat(Math.round(jumlah / 3))}</p><small>Sendagi, ${new Date(s.lulus).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} · ${esc(NPC[job.bos]?.nama || "")}<br>Sertifikat permainan Shirose Nihongo, bukan dokumen resmi.</small></div>`);
    usai ? tombol("🏠 Pulang").then(tutup) : tombol("Kembali").then(awal);
  };
  const awal = async () => {
    const g = ++giliran; clearInterval(jam); jamEl.hidden = true; judul.textContent = job.nama;
    const tolak = job.syarat?.(kar), n = hariSelesai(job.id);
    lepasPanggung();
    if (job.ruang && mau3D()) { el.dataset.langkah = "muat"; dunia = { stasiun: job.stasiun, kar, isi: {}, bawa: "", aku: null, cuaca: "" }; orang = {}; isiPanel(`<p class="kj-info">Masuk ke ${esc(job.nama)}…</p>`); await pasangPanggung(); if (!hidup || g !== giliran) return; }
    el.dataset.langkah = "awal";
    if (tolak) { isiPanel(balon("bos", tolak.jp, tolak.id)); ucap(tolak.jp, siapa("bos").s); tombol("Baik, aku mengerti").then(tutup); return; }
    isiPanel(`${balon("bos", job.sapa[0], job.sapa[1])}<div class="kj-hari">${job.hari.map((h, i) => `<button type="button" class="kj-btn${i < n ? " ok" : ""}" data-h="${i + 1}" ${i <= n ? "" : "disabled"}><b>${i < n ? "✅" : i === n ? "▶" : "🔒"} Shift ${i + 1}</b><small>${esc(h.judul)}${i < n ? " · ulang (tanpa gaji)" : ` · gaji ${yen(h.gaji)}`}</small></button>`).join("")}</div>${n >= JUMLAH_HARI ? `<button type="button" class="kj-btn utama" data-cert>🎓 Lihat sertifikat</button>` : ""}`);
    panel.querySelectorAll("[data-h]").forEach(b => { b.onclick = () => mainHari(+b.dataset.h); });
    const c = panel.querySelector("[data-cert]"); if (c) c.onclick = sertifikat;
  };
  pengamat.observe(panel);
  awal();
  return { tutup, el };
}
