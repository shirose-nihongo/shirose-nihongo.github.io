/* DUNIA — mode Immerse: karakter di sekitar pemain menyapa dan mengajak ngobrol sendiri (salju, musim, jam, tempat, cerita mereka), dan benda yang diketuk memunculkan orang yang berbicara, bukan definisi.
 * Bahan obrolannya js/dunia-cakap.js (dibuat tools/dunia-kyoto/cakap.py), suaranya VOICEVOX di assets/dunia/suara/. Tanpa mode Immerse, obrolan tetap sama tetapi artinya langsung terlihat. */
import { CAKAP, SUASANA, SKRIP } from "./dunia-cakap.js?v=20261234a";
import { furi } from "./dunia-label.js?v=20261234a";
import { KATA, kana } from "./dunia-kata.js?v=20261235c";
import { NPC } from "./dunia-npc.js?v=20261233d";
import * as Suara from "./dunia-suara.js?v=20261233d";

const K = "shirose-dunia-immerse", acak = (a) => a[Math.floor(Math.random() * a.length)], polos = (jp) => jp.replace(/\[[^\]]*\]/g, "");
export const immerse = () => { try { return localStorage.getItem(K) === "1"; } catch (e) { return false; } };
/* yang bisa dilakukan dengan musimnya, di luar ruangan: [tulisan tombol, kalimat yang diucapkan pemain (ada di SKRIP), gambar yang muncul] */
const MUSIM = {
  dingin: ["❄️ 雪[ゆき]", [["雪[ゆき]だるまを作[つく]る", "見て、雪だるまができた。", "⛄"], ["雪[ゆき]を投[な]げる", "それ、雪合戦だ。", "❄️"], ["雪[ゆき]を触[さわ]る", "冷たい。でも、ふわふわだね。", "🧤"]]],
  semi: ["🌸 桜[さくら]", [["花[はな]びらを取[と]る", "やった、花びらが取れた。", "🌸"], ["写真[しゃしん]を撮[と]る", "桜と一緒に撮ってください。", "📷"]]],
  panas: ["☀️ 夏[なつ]", [["水[みず]を飲[の]む", "ああ、冷たくておいしい。", "🥤"], ["扇子[せんす]であおぐ", "少し涼しくなった。", "🪭"]]],
  gugur: ["🍁 紅葉[もみじ]", [["葉[は]っぱを拾[ひろ]う", "真っ赤な葉っぱを見つけた。", "🍁"], ["どんぐりを探[さが]す", "どんぐりが落ちているよ。", "🌰"]]],
};

/* pelajaran kaiwa (data/kaiwa/kaiwa.json, route kaiwa-lihat/<id>) yang cocok dengan pekerjaan atau tempat NPC itu: [id adegan, judul] */
const KAIWA = {
  kasir: [["c13", "Bayar di konbini"], ["c31", "Membayar di kasir malam hari"]],
  dokter: [["c09", "Di resepsi klinik"], ["c10", "Diperiksa dokter"], ["h30", "Beli obat flu di apotek"]],
  barista: [["c17", "Ngobrol di kafe"]],
  hana: [["c16", "Memesan makanan"], ["h02", "Memanggil pelayan"]],
  shien: [["h35", "Aturan membuang sampah"], ["c25", "Mengurus dokumen di balai kota"], ["c27", "Membuka rekening bank"]],
  guru: [["h16", "Perkenalan diri di tempat baru"], ["c29", "Di kelas bahasa Jepang"]],
  sota: [["c18", "Bertanya peron di stasiun"], ["h23", "Tanya kereta ke petugas"], ["c19", "Masalah di gerbang tiket"]],
  gen: [["h52", "Memesan di kedai ramen"]],
  "penata-rias": [["h74", "Di salon rambut"]],
  penjahit: [["c14", "Memilih baju di toko pakaian"]],
  minho: [["h01", "Mencoba sepatu"], ["h06", "Di ruang ganti"]],
  "penjaga-buku": [["c28", "Meminjam buku"], ["h55", "Mengurus kartu di perpustakaan"]],
  serbaada: [["h05", "Mencari barang di toko perlengkapan"]],
  reina: [["h27", "Dompet terjatuh"], ["h76", "Tersesat, bertanya dengan peta"]],
  haru: [["c24", "Bertamu ke rumah teman"], ["h38", "Minum teh di ruang tatami"]],
};

export function pasangHidup(DN, { root, W, esc, suara, suasana, SCENES, siapDekat }) {
  /* tombol tambahan di obrolan NPC: tujuan (Kak Nisa) dan latihan kaiwa yang topiknya sama */
  const ekstra = (id) => { const b = (id === "shien" ? `<button class="btn" onclick="DN.tujuan()">🎯 Tujuanku di Jepang</button>` : "") + (KAIWA[id] || []).map(([k, j]) => `<button class="btn" onclick="DN.kaiwa('${k}')">🗣️ Latihan kaiwa: ${esc(j)}</button>`).join(""); return b ? `<div class="dn-jwb">${b}</div>` : ""; };
  const menu0 = DN.menu0;
  DN.menu0 = (id) => { menu0(id); document.getElementById("dn-dlg-isi")?.insertAdjacentHTML("beforeend", ekstra(id)); };
  let jeda = 0, akhir = [];
  const musim = () => SCENES[W().scene].varian === "musim" ? suasana().split("-")[0] : "";
  const klip = (jp, s) => Suara.kunci(polos(jp)) + "-" + s;
  const arti = (a) => immerse() ? `<details class="dn-arti"><summary>Artinya</summary>${esc(a)}</details>` : `<p class="dn-arti">${esc(a)}</p>`;
  const spk = (id) => `<button class="dn-spk" onclick="DN.putar('${id}')" aria-label="Dengarkan lagi">🔊</button>`;
  const suasanaKini = () => { const id = W().scene, t = SCENES[id].tema || id, malam = suasana().endsWith("-malam"); return [...(SUASANA[t] || []), ...(SUASANA[musim()] || []), ...(SUASANA[malam ? "malam" : "siang"] || [])]; };
  const baru = (a) => { const sisa = a.filter(x => !akhir.includes(x[0])), x = acak(sisa.length ? sisa : a); akhir = [x[0], ...akhir].slice(0, 14); return x; };

  /* balon ucapan di atas karakter; diketuk = ngobrol dengannya */
  function balon(elId, id, jp, a) {
    document.querySelector(".dn-ucap")?.remove();
    const el = document.getElementById(elId), st = document.getElementById("dn-stage"); if (!el || !st) return;
    const b = document.createElement("div"); b.className = "dn-ucap"; b.style.cssText = `left:${Math.max(14, Math.min(86, parseFloat(el.style.left)))}%;top:calc(${el.style.top} - ${Math.round(el.offsetHeight + 26)}px)`;
    b.innerHTML = `<p lang="ja">${furi(jp)}</p>${arti(a)}${id ? `<button type="button" class="dn-ucap-j">💬 Jawab</button>` : ""}`;
    b.onclick = (e) => { e.stopPropagation(); if (e.target.closest(".dn-ucap-j")) { b.remove(); DN.bicara(id, 1); } };
    st.append(b); setTimeout(() => b.remove(), 9000);
  }

  /** dipanggil tiap frame dari loop(): warga yang dekat menyapa duluan */
  function detik(now) {
    const w = W(); if (!immerse() || w.dialog || now < jeda) return;
    jeda = now + 700;
    const d = siapDekat(12); if (!d || now - w.masuk < 2500) return;
    jeda = now + 11000 + Math.random() * 6000;
    const topik = CAKAP[d.n], i = Math.floor(Math.random() * 2), v = Suara.suaraNpc(d.n);
    if (d.w) { d.w.jalur = null; d.w.tunggu = 8; }   // berhenti dulu selama berbicara
    if (topik && Math.random() < .5) { w.topik = { id: d.n, i }; Suara.putar(`n-${d.n}-${i}`, polos(topik[i][0])); balon(d.el, d.n, topik[i][0], topik[i][1]); }
    else { const [jp, a] = baru(suasanaKini()); w.topik = null; Suara.putar(klip(jp, v)); balon(d.el, d.n, jp, a); }
  }

  Object.assign(DN, {
    /* buka adegan kaiwa; tombol kembali di halamannya pulang ke tempat ini di peta */
    kaiwa(k) { DN.keHalaman("kaiwa-lihat/" + k); window.__duniaRoot = "kaiwa-lihat/" + k; },
    immerse() {
      localStorage.setItem(K, immerse() ? "0" : "1"); const on = immerse(); jeda = 0;
      document.querySelector(".dn-ucap")?.remove(); if (on && !Suara.aktif()) Suara.setAktif(true);
      document.getElementById("dn-imr")?.replaceWith(document.createRange().createContextualFragment(tombol()));
      (window.toast || (() => {}))(on ? "Immerse nyala: orang di sekitarmu akan mengajak ngobrol." : "Immerse mati.");
    },
    /* satu topik milik karakter ini: ia membuka obrolan, pemain menjawab, ia menanggapi jawabannya */
    ngobrol(id, sama) {
      const w = W(), n = NPC[id], b = document.getElementById("dn-dlg-isi"), t = CAKAP[id]; if (!n || !b || !t) return;
      if (sama && w.topik?.id === id) w.obn = w.topik.i; w.topik = null;
      const i = w.obn++ % 3, kepala = `<b>${esc(n.nama)}</b> <small>${esc(n.jp)} · ${esc(n.lv.toUpperCase())}</small>`;
      const bawah = `${ekstra(id)}<button class="btn ghost" onclick="DN.menu0('${id}')">⚔️ Duel & lainnya</button> <button class="btn ghost" onclick="DN.tutupDlg()">Sampai nanti</button>`;
      if (i === 2) {   // sesudah dua cerita miliknya: obrolan ringan tentang sekitar
        const [jp, a] = baru(suasanaKini()), k = klip(jp, Suara.suaraNpc(id)); Suara.putar(k);
        b.innerHTML = `${kepala}<p class="dn-jp" lang="ja">「${furi(jp)}」 ${spk(k)}</p>${arti(a)}<button class="btn" onclick="DN.ngobrol('${id}')">そうですね。</button> ${bawah}`; return;
      }
      const [jp, a, jawab] = t[i], k = `n-${id}-${i}`; Suara.putar(k, polos(jp));
      b.innerHTML = `${kepala}<p class="dn-jp" lang="ja">「${furi(jp)}」 ${spk(k)}</p>${arti(a)}
        <div class="dn-jwb">${jawab.map(([j, ja], q) => `<button class="btn" onclick="DN.jawab('${id}',${i},${q})"><span lang="ja">${furi(j)}</span>${immerse() ? "" : `<small>${esc(ja)}</small>`}</button>`).join("")}</div>${bawah}`;
    },
    jawab(id, i, q) {
      const n = NPC[id], b = document.getElementById("dn-dlg-isi"), [j, , r, ra] = CAKAP[id][i][2][q]; if (!b) return;
      const k = `n-${id}-${i}${"ab"[q]}`; Suara.putarUrut([klip(j, suara()), k], [polos(j), polos(r)]);
      b.innerHTML = `<b>${esc(n.nama)}</b> <small>${esc(n.jp)} · ${esc(n.lv.toUpperCase())}</small><p class="dn-aku" lang="ja">${furi(j)}</p><p class="dn-jp" lang="ja">「${furi(r)}」 ${spk(k)}</p>${arti(ra)}
        <button class="btn" onclick="DN.ngobrol('${id}')">💬 Lanjut ngobrol</button> <button class="btn ghost" onclick="DN.tutupDlg()">Sampai nanti</button>`;
    },
    /* benda diketuk saat Immerse: orang terdekat (atau pemain sendiri) mengatakan kalimat yang memang diucapkan orang di depan benda itu */
    celetuk(i, kalimat = 0) {
      const w = W(), b = KATA[w.scene]?.[i], el = root(); if (!b || !el) return;
      const t = b.ke && SCENES[w.scene].titik.find(z => z.label === b.ke && z.kata), semua = [...(t ? t.kata : []), ...(b.contoh?.[0] ? [b.contoh] : [])];
      if (!semua.length) { DN.kata(i); return; }
      const [jp, , a] = semua[kalimat % semua.length], d = siapDekat(22), id = Suara.kunci(polos(jp)); Suara.putar(id, kana(jp));
      DN.tutupDlg(); w.dialog = "celetuk"; w.jalur = null;
      el.insertAdjacentHTML("beforeend", `<div class="dn-dlg" id="dn-dlg"><b>${d ? esc(NPC[d.n].nama) : "Kamu"}</b><p class="dn-jp" lang="ja">「${furi(jp)}」 ${spk(id)}</p>${arti(a)}
        <button class="btn" onclick="DN.celetuk(${i},${kalimat + 1})">${semua.length > 1 ? "それから？" : "もう一度お願いします。"}</button> <button class="btn ghost" onclick="DN.kata(${i})">📖 これは何ですか。</button> <button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button></div>`);
    },
    musim() {
      const m = MUSIM[musim()], w = W(); if (!m) return; DN.tutupDlg(); w.dialog = "musim";
      root().insertAdjacentHTML("beforeend", `<div class="dn-dlg" id="dn-dlg"><b lang="ja">${furi(m[0])}</b><div class="dn-jwb">${m[1].map(([t], i) => `<button class="btn" onclick="DN.musimAksi(${i})"><span lang="ja">${furi(t)}</span></button>`).join("")}</div><button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button></div>`);
    },
    musimAksi(i) {
      const [, jp, gb] = MUSIM[musim()][1][i], w = W(), [fj, a] = SKRIP[jp], d = siapDekat(30);
      DN.tutupDlg(); balon("dn-me", null, fj, a);
      document.getElementById("dn-stage").insertAdjacentHTML("beforeend", `<span class="dn-mainan" style="left:${w.pos.x + 3.5}%;top:${w.pos.y}%;z-index:${Math.round(w.pos.y * 10) + 2}" aria-hidden="true">${gb}</span>`);
      Suara.putar(klip(jp, suara())); jeda = performance.now() + 5000;
      if (d && immerse()) setTimeout(() => { if (W()?.scene !== w.scene || w.dialog) return; const [r, ra] = baru(SUASANA[musim()]); Suara.putar(klip(r, Suara.suaraNpc(d.n))); balon(d.el, d.n, r, ra); }, 3200);
    },
  });
  const tombol = () => `<div class="dn-imr" id="dn-imr"><button type="button" class="${immerse() ? "nyala" : ""}" aria-pressed="${immerse()}" onclick="DN.immerse()">🎧 Immerse</button>${W() && MUSIM[musim()] ? `<button type="button" onclick="DN.musim()" lang="ja">${furi(MUSIM[musim()][0])}</button>` : ""}</div>`;
  return { tombol, detik };
}
