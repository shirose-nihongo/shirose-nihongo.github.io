/* KEDATANGAN adegan 9-13, dimainkan di peta Dunia: turun dari mobil → jalan sendiri ke Shirose House → keliling kamar → kenali tombol → keliling tempat → coba pindah tempat → pilih tujuan.
 * Kartu pemandu (.tb-coach) menempel di #dn-root; masukScene() mengganti isi #dn-root, jadi kartunya dipasang ulang. "Lewati" = langsung adegan berikutnya. */
import { ADEGAN, polos, romaHtml } from "./tiba-data.js?v=20270116b";
import { simpan, bukaBuku, bicarakan, pasangCss, sfx, tombolRoma, tombolSemua } from "./tiba-cerita.js?v=20270116b";
import { panggung as buat3D, datarkan } from "./tiba-3d.js?v=20270116b";
import { furi } from "./dunia-label.js?v=20270102c";
import { immerse } from "./dunia-hidup.js?v=20270116b";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CSS = `
.tb-coach{position:fixed;left:50%;transform:translateX(-50%);z-index:2060;width:min(calc(100% - 16px),460px);max-height:58%;overflow-y:auto;background:#fff;color:#10183a;border:3px solid #161b36;border-radius:16px;padding:9px 12px 11px;box-shadow:0 10px 28px #0007;font-size:13.5px;line-height:1.45}
.tb-coach.atas{top:calc(58px + env(safe-area-inset-top))}.tb-coach.bawah{bottom:calc(10px + env(safe-area-inset-bottom))}
.tb-coach:has([data-ok="lanjut"]){z-index:9100}   /* di atas yang baru dibuka pemain: pilih mode, peta besar */
.tb-coach p{margin:0 0 5px}.tb-coach rt{font-size:.55em}.tb-coach button{font:inherit;cursor:pointer;color:#10183a;line-height:1.35}
.tb-coach header{display:flex;gap:6px;align-items:center;margin-bottom:5px}.tb-coach header span{flex:1;font-weight:800;font-size:12.5px;color:#2a3270}
.tb-coach header button{background:#eef2fb;border:1.5px solid #b9c6ee;border-radius:99px;padding:4px 10px;font-size:12px;font-weight:700;min-height:30px}
.tb-coach .tb-kata{margin:0 -4px 6px;padding:4px;border-radius:10px}
.tb-coach .tb-btn{color:#fff}.tb-coach .tb-btn.ghost{color:#161b36}
.tb-sorot{position:fixed;z-index:2050;pointer-events:none;border:4px solid #ff3d7f;border-radius:14px;box-shadow:0 0 0 9999px rgba(8,14,40,.55);animation:tb-denyut 1s ease-in-out infinite alternate}
@keyframes tb-denyut{to{border-color:#ffd21f}}
.tb-tiba{position:fixed;inset:0;z-index:2040;background:#161b36;display:flex;justify-content:center}.tb-tiba>div{position:relative;width:min(100%,480px);height:57%;overflow:hidden;background:#a9d6ff}
.tb-peta{position:fixed;inset:0;z-index:2100;background:#0d1230;display:flex;justify-content:center}
.tb-peta .tb-panggung{background:#3b4468}
.tb-kam{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform 1.1s cubic-bezier(.4,0,.2,1)}
.tb-kam img{display:block;width:100%;height:100%}
.tb-titik{position:absolute;transform:translate(-50%,-50%) scale(var(--balik,1));display:flex;flex-direction:column;align-items:center;pointer-events:none;white-space:nowrap}
.tb-titik i{width:46px;height:46px;border:4px solid #ff3d7f;border-radius:50%;box-shadow:0 0 0 3px #fff,0 0 14px #000a}
.tb-titik b{background:#161b36;color:#fff;border:2px solid #fff;border-radius:10px;padding:1px 9px;font-size:14px;margin-top:4px}
.tb-peta .tb-titik rt{font-size:.6em}
@media (prefers-reduced-motion:reduce){.tb-kam{transition:none}}
`;
/* tur tempat: [label titik di Sendagi, tulisan Jepang, arti, kalimat Kak Nisa, artinya] */
const TEMPAT = [
  ["Shirose House", "白瀬[しろせ]ハウス", "Rumahmu", "ここがあなたの家[いえ]です。", "Ini rumahmu."],
  ["Shirose Mart", "コンビニ", "Minimarket Shirose Mart", "食[た]べ物[もの]や飲[の]み物[もの]はここで買[か]えます。", "Makanan dan minuman bisa dibeli di sini."],
  ["Klinik", "診療所[しんりょうじょ]", "Klinik", "具合[ぐあい]が悪[わる]いときは、ここへ。大[おお]きい病院[びょういん]は紹介状[しょうかいじょう]が要[い]ります。", "Kalau kurang sehat, ke sini. Rumah sakit besar perlu surat rujukan."],
  ["Akademi", "学院[がくいん]", "Akademi", "ここで日本語[にほんご]の練習[れんしゅう]ができます。", "Di sini kamu bisa berlatih bahasa Jepang."],
  ["Perpustakaan", "図書館[としょかん]", "Perpustakaan", "本[ほん]を無料[むりょう]で借[か]りられます。静[しず]かにしてくださいね。", "Buku bisa dipinjam gratis. Tolong jaga ketenangan."],
  ["Kuil Hafalan", "お寺[てら]", "Kuil (hafalan kata)", "お寺[てら]では静[しず]かに歩[ある]きましょう。", "Di kuil, berjalanlah dengan tenang."],
  ["Kafe Cerita", "喫茶店[きっさてん]", "Kafe cerita & berita", "休[やす]みの日[ひ]は、ここでゆっくりできます。", "Hari libur bisa bersantai di sini."],
  ["Bar Shirose · Game", "ゲームバー", "Bar Shirose · game", "ゲームで言葉[ことば]を覚[おぼ]えられます。", "Di sini kamu bisa menghafal kata lewat game."],
  ["Halte bus", "バス停[てい]", "Halte bus", "遠[とお]いところへは、バスで行[い]きます。", "Ke tempat jauh, naik bus."],
];
/* tombol yang dikenalkan: [pemilih, judul, Jepang, penjelasan, ajakan] */
const TOMBOL = [
  ["jalan", "Jalan", "歩[ある]く", "Ketuk tanah yang mau dituju (atau pakai tombol panah / WASD).", "Ayo coba: ketuk jalan di dekatmu."],
  ["#dn-act button", "Tombol aksi", "操作[そうさ]ボタン", "Muncul di bawah saat kamu dekat pintu, benda, atau orang.", "Ketuk tombol yang muncul di bawah."],
  [".dn-belajar", "📖 Kata", "言葉[ことば]", "Kosakata benda di tempat ini, dengan suara.", "Ketuk 📖 Kata."],
  ["#dn-imr button", "🎧 Immerse", "聞[き]き流[なが]し", "Lihat-lihat kota dari jauh sambil mendengar, tanpa berjalan.", "Ketuk 🎧 Immerse."],
  ["#dn-imr .dn-tg", "🎬 Mode", "見方[みかた]", "Ganti cara menjelajah: peta atau 3D.", "Ketuk 🎬 Mode."],
  [".dn-hp", "📱 HP", "スマホ", "Dompet, kerja, telepon, chat, dan buku harianmu.", "Ketuk 📱 HP."],
  [".dn-selfie", "📸 Selfie", "自撮[じど]り", "Foto karaktermu di tempat ini.", "Ketuk 📸 Selfie."],
  ["#dn-mini", "Peta kecil", "地図[ちず]", "Perbesar untuk melihat seluruh tempat dan berjalan ke titiknya.", "Ketuk peta kecil."],
];

/** alat = { root, W(), SCENES, gambar(id), taruh(x,y), kamar(selesai), tujuan() } */
export function pasangTur(DN, { root, W, SCENES, gambar, taruh, kamar, tujuan, kar }) {
  let gen = 0, jam = [], kartu = null, sorot = null, dengar = null, jalan = null;
  let panggung3 = null; const lepas3D = () => { panggung3?.tutup(); panggung3 = null; document.querySelector(".tb-tiba")?.remove(); };
  const bersih = () => { gen++; lepas3D(); jam.forEach(j => { clearInterval(j); clearTimeout(j); }); jam = []; dengar?.abort(); sorot?.remove(); sorot = null; kartu?.remove(); kartu = null; document.querySelector(".tb-peta")?.remove(); document.querySelector(".tb-mobil-peta")?.remove(); };
  const hidup = (g) => g === gen && !!W() && !!root();
  const jeda = (ms) => { const g = gen; return new Promise(r => jam.push(setTimeout(() => hidup(g) && r(), ms))); };
  /* tunggu sampai syarat benar (dicek tiap 150 ms); berhenti diam-diam bila adegannya ditinggalkan */
  const sampai = (syarat, batas = 0) => { const g = gen, mulai = performance.now(); return new Promise(r => { const t = setInterval(() => {
    if (!hidup(g)) return clearInterval(t);
    if (kartu && !kartu.isConnected) root().appendChild(kartu);
    if (syarat() || (batas && performance.now() - mulai > batas)) { clearInterval(t); r(); }
  }, 150); jam.push(t); }); };
  const diScene = async (id) => {
    DN.tutupDlg(); window.__duniaScene = null;
    if (W().scene !== id || !document.getElementById("dn-stage")) DN.pergi(id);
    await sampai(() => W().scene === id && document.getElementById("dn-stage") && !document.querySelector(".dn-muat"), 20000);
    if (immerse()) DN.immerse();
    if (W().tiga) await DN.mode3D();
    document.querySelector(".dn-tawar")?.remove();
  };
  const dialog = (jp, arti) => `<p class="tb-jp" lang="ja">「${furi(jp)}」 <button class="tb-spk" type="button" data-jp="${esc(jp)}" aria-label="Dengarkan lagi">🔊</button></p>${romaHtml(jp)}<p class="tb-arti">${esc(arti)}</p>`;
  /* kartu pemandu: isi + tombol. Mengembalikan janji yang selesai saat tombol data-ok ditekan (nilainya = data-ok) */
  function pandu(n, isi, { tombol = [], letak = "atas", kata = true } = {}) {
    const a = ADEGAN[n - 1]; kartu?.remove();
    kartu = document.createElement("div"); kartu.className = "tb-coach " + letak; kartu.setAttribute("role", "dialog"); kartu.setAttribute("aria-label", a.judul);
    kartu.innerHTML = `<header><span>${n}/${ADEGAN.length} · ${esc(a.judul)}</span>${tombolRoma()}<button type="button" data-buku aria-label="Kosakata">📚</button><button type="button" data-lewat>Lewati ⏭</button></header>
      ${kata ? `<div class="tb-kata">${a.kata.map(([j, arti]) => `<button type="button" data-jp="${esc(j)}"><b lang="ja">${furi(j)}</b>${romaHtml(j)}<small>${esc(arti)}</small></button>`).join("")}</div>` : ""}
      <div>${isi}</div>${tombol.map(([k, t, ghost]) => `<button type="button" class="tb-btn${ghost ? " ghost" : ""}" data-ok="${esc(k)}">${esc(t)}</button>`).join("")}${tombolSemua()}`;
    root().appendChild(kartu);
    const g = gen, k = kartu;
    return new Promise(r => { k.onclick = (e) => {
      const b = e.target.closest("button"); if (!b || !hidup(g)) return;
      if (b.dataset.jp) bicarakan(b.dataset.jp);
      else if (b.hasAttribute("data-buku")) bukaBuku({ ulang: (x) => { bersih(); ulang(x); } });
      else if (b.hasAttribute("data-lewat")) { sfx("pilih"); DN.tutupDlg(); mulai(n + 1); }
      else if (b.dataset.ok != null) r(b.dataset.ok);
    }; });
  }

  /* ---------- 9. sampai Sendagi ---------- */
  /* turun dari mobil: cutscene 3D di peta Sendagi; kartu pemandu mengisi bagian bawah layar */
  async function sembilan() {
    await diScene("kerajaan"); const t = SCENES.kerajaan.titik.find(t => t.label === "Shirose House"); taruh(t.x, t.y);
    const g = gen, w = document.createElement("div"); w.className = "tb-tiba"; w.innerHTML = "<div></div>"; root().appendChild(w);
    const opsi = { pintu: { x: t.x, y: t.y }, jalur: [[97, 57], [81, 56], [78.5, 55.3]] };
    let T = await buat3D(w.firstChild, { kar: kar(), hemat: localStorage.getItem("shirose-dunia-grafik") === "hemat" });
    if (!hidup(g)) { T.tutup(); return; } panggung3 = T;
    try { await T.set("tiba", opsi); } catch (e) { if (!hidup(g)) return; console.warn("set 3D: tiba", e.message); T.tutup(); T = panggung3 = datarkan(w.firstChild); await T.set("tiba", opsi); }
    await T.aksi("datang"); if (!hidup(g)) return;
    bicarakan("着[つ]きました。ここが千駄木[せんだぎ]です。");
    await pandu(9, `${dialog("着[つ]きました。ここが千駄木[せんだぎ]です。", "Sudah sampai. Ini Sendagi.")}<p>Mobil Kak Nisa berhenti di pinggir jalan.</p>`, { tombol: [["turun", "Turun dari mobil"]], letak: "bawah" });
    sfx("pintu"); pandu(9, `<p class="tb-tugas">🚶 Kamu berjalan ke depan Shirose House…</p>`, { letak: "bawah", kata: false });
    await T.aksi("turun"); await jeda(400); if (!hidup(g)) return;
    await pandu(9, `${dialog("ここがシロセハウスです。入[はい]りましょう。", "Ini Shirose House. Ayo masuk.")}<div class="tb-catat"><b>📋 Aturan</b><ul>${ADEGAN[8].aturan.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`, { tombol: [["masuk", "🏠 Masuk Shirose House"]], letak: "bawah" });
    lepas3D();
    await diScene("kamar");
    const lagi = kamar(() => { if (hidup(g)) mulai(10); });
    for (;;) { await pandu(9, `<p class="tb-tugas">🔑 Keliling kamar bersama Kak Nisa.</p>`, { tombol: [["buka", "Lanjutkan keliling", true]], kata: false }); lagi(); }
  }

  /* ---------- 10. kenali tombol ---------- */
  async function sepuluh() {
    await diScene("kerajaan");
    const pintu = SCENES.kerajaan.titik.find(t => t.label === "Shirose House");
    for (const [i, [sel, judul, jp, ket, ajak]] of TOMBOL.entries()) {
      if (W().scene !== "kerajaan" || !document.getElementById("dn-stage")) await diScene("kerajaan");
      DN.tutupDlg(); if (sel === "#dn-act button") taruh(pintu.x, pintu.y); else if (sel === "jalan") taruh(pintu.x + 6, pintu.y + 4);
      await jeda(350);
      const el = () => sel === "jalan" ? null : document.querySelector(sel);
      if (sel !== "jalan") await sampai(el, 3000);
      if (sel !== "jalan" && !el()) continue;
      let coba = false; const awal = { ...W().pos };
      dengar?.abort(); dengar = new AbortController();
      if (sel !== "jalan") document.addEventListener("click", (e) => { if (e.target.closest?.(sel)) coba = true; }, { capture: true, signal: dengar.signal });
      const r = el()?.getBoundingClientRect(), diAtas = r && r.top + r.height / 2 < innerHeight / 2;
      sorot?.remove(); sorot = null;
      if (r) { sorot = document.createElement("div"); sorot.className = "tb-sorot"; root().appendChild(sorot); }
      const isi = `<p><b>${esc(judul)}</b> · <span lang="ja">${furi(jp)}</span><br>${esc(ket)}</p>`;
      pandu(10, `${isi}<p class="tb-tugas">👆 ${esc(ajak)} <small>(${i + 1}/${TOMBOL.length})</small></p>`, { letak: diAtas ? "bawah" : "atas", kata: false });
      await sampai(() => {
        const t = el(); if (sorot && t) { const b = t.getBoundingClientRect(); Object.assign(sorot.style, { left: b.left - 6 + "px", top: b.top - 6 + "px", width: b.width + 12 + "px", height: b.height + 12 + "px" }); }
        return sel === "jalan" ? Math.hypot(W().pos.x - awal.x, W().pos.y - awal.y) > 1.5 : coba;
      });
      sorot?.remove(); sorot = null; dengar.abort(); sfx("benar");
      await jeda(500);
      await pandu(10, `${isi}<p class="tb-tugas">✓ Sudah dicoba.</p>`, { tombol: [["lanjut", i < TOMBOL.length - 1 ? "Tombol berikutnya →" : "Selesai, lanjut →"]], letak: "atas", kata: i === TOMBOL.length - 1 });
      DN.tutupDlg(); if (immerse()) DN.immerse(); if (W().tiga) await DN.mode3D(); document.getElementById("dn-mini")?.click(); if (document.getElementById("dn-awal")) DN.tutupAwal();
    }
    mulai(11);
  }

  /* ---------- peta layar penuh untuk adegan 11 & 12 ---------- */
  function peta(n) {
    document.querySelector(".tb-peta")?.remove(); kartu?.remove(); kartu = null;
    const a = ADEGAN[n - 1], el = document.createElement("div"); el.className = "tb tb-peta";
    el.innerHTML = `<div class="tb-isi"><div class="tb-atas"><div><small>Adegan ${n}/${ADEGAN.length} · <span lang="ja">${furi(a.jp)}</span></small><b>${esc(a.judul)}</b></div>${tombolRoma()}<button type="button" data-buku aria-label="Kosakata">📚</button><button type="button" data-lewat>Lewati ⏭</button></div>${tombolSemua()}
      <div class="tb-kata">${a.kata.map(([j, arti]) => `<button type="button" data-jp="${esc(j)}"><b lang="ja">${furi(j)}</b>${romaHtml(j)}<small>${esc(arti)}</small></button>`).join("")}</div>
      <div class="tb-panggung"><div class="tb-kam"><img alt="Peta Sendagi" src="${gambar("kerajaan")}"></div></div><div class="tb-panel" aria-live="polite"></div></div>`;
    root().appendChild(el);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.jp) bicarakan(b.dataset.jp);
      else if (b.hasAttribute("data-buku")) bukaBuku({ ulang: (x) => { bersih(); ulang(x); } });
      else if (b.hasAttribute("data-lewat")) { sfx("pilih"); mulai(n + 1); }
    });
    const kam = el.querySelector(".tb-kam"), pg = el.querySelector(".tb-panggung");
    /* kamera: tanpa titik = seluruh peta; dengan titik = mendekat ke situ dan menandainya */
    const sorotKe = (titik) => {
      const vw = pg.clientWidth, vh = pg.clientHeight, w = vw * 3, h = w * 756 / 1344; kam.style.width = w + "px"; kam.style.height = h + "px";
      kam.querySelectorAll(".tb-titik").forEach(t => t.remove());
      let s = Math.min(vw / w, vh / h), x = (vw - w * s) / 2, y = (vh - h * s) / 2;
      if (titik) {
        s = Math.max(.62, vh / h);
        x = Math.min(0, Math.max(vw - w * s, vw / 2 - titik.x / 100 * w * s)); y = Math.min(0, Math.max(vh - h * s, vh / 2 - titik.y / 100 * h * s));
        kam.insertAdjacentHTML("beforeend", `<span class="tb-titik" style="left:${titik.x}%;top:${titik.y}%;--balik:${1 / s}"><i></i><b lang="ja">${furi(titik.jp)}</b></span>`);
      }
      kam.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    };
    return { el, sorotKe, panel: (html) => { const p = el.querySelector(".tb-panel"); p.innerHTML = html; p.scrollTop = 0; return p; } };
  }
  const tekan = (p, sel) => { const g = gen; return new Promise(r => p.querySelectorAll(sel).forEach(b => { b.onclick = () => hidup(g) && r(b.dataset.k); })); };

  /* ---------- 11. keliling tempat (kamera menjauh, satu per satu) ---------- */
  async function sebelas() {
    await diScene("kerajaan");
    const P = peta(11); P.sorotKe(null);
    bicarakan("町[まち]を案内[あんない]します。");
    const p0 = P.panel(`${dialog("町[まち]を案内[あんない]します。", "Saya akan memandumu keliling kota.")}<button class="tb-btn">Mulai keliling →</button>`); await tekan(p0, ".tb-btn");
    for (const [i, [label, jp, arti, kal, kalArti]] of TEMPAT.entries()) {
      const t = SCENES.kerajaan.titik.find(t => t.label === label); if (!t) continue;
      P.sorotKe({ x: t.x, y: Math.max(3, t.y - 5), jp }); bicarakan(kal);
      const p = P.panel(`<p class="tb-tugas"><span lang="ja">${furi(jp)}</span> (${romaHtml(jp).replace("tb-roma", "tb-roma tb-sebaris")}) — ${esc(arti)} <small>(${i + 1}/${TEMPAT.length})</small></p>${dialog(kal, kalArti)}<button class="tb-btn">${i < TEMPAT.length - 1 ? "Tempat berikutnya →" : "Lihat seluruh kota →"}</button>`);
      await tekan(p, ".tb-btn"); sfx("pilih");
    }
    P.sorotKe(null);
    await tekan(P.panel(`<p class="tb-tugas">Itu sembilan tempat di sekitar rumahmu.</p><button class="tb-btn">Cara pindah tempat →</button>`), ".tb-btn");
    mulai(12);
  }

  /* ---------- 12. cara pindah tempat: pilih satu dan coba ---------- */
  async function duabelas() {
    await diScene("kerajaan"); taruh(54, 55.5);
    const P = peta(12); P.sorotKe(null);
    const kunci = (id) => !!DN.berbayar?.(id), halte = SCENES.kerajaan.titik.find(t => t.label === "Halte bus");
    const CARA = [
      ["sudou", "⬆️ Ke atas: Sudou Kouen", "須藤公園[すどうこうえん]", "Jalan kaki lewat jalan di tepi atas peta.", { x: 37.5, y: 5 }],
      ["nezu", "➡️ Ke samping: Nezu", "根津[ねづ]", "Jalan kaki lewat jalan di samping Bar Shirose.", { x: 98, y: 57 }],
      ["bus", "🚌 Naik bus ke pelabuhan", "バス停[てい]", "Halte di kiri Sendagi. Di halte mana pun, ketuk lalu pilih tujuan di peta.", { x: halte.x, y: halte.y }],
    ];
    bicarakan("移動[いどう]の方法[ほうほう]は三[みっ]つあります。");
    const p = P.panel(`${dialog("移動[いどう]の方法[ほうほう]は三[みっ]つあります。", "Ada tiga cara pindah tempat.")}<p class="tb-tugas">Pilih satu dan coba:</p>${CARA.map(([k, n, jp, ket]) => `<button class="tb-btn${kunci(k) ? " ghost" : ""}" data-k="${k}" ${kunci(k) ? "disabled" : ""}>${kunci(k) ? "🔒 " : ""}${esc(n)} <small><span lang="ja">${furi(jp)}</span> · ${esc(kunci(k) ? "Dibuka dengan berlangganan" : ket)}</small></button>`).join("")}`);
    const k = await tekan(p, "[data-k]"), cara = CARA.find(c => c[0] === k), t = cara[4];
    P.el.remove();
    pandu(12, `<p class="tb-tugas">${esc(cara[1])}…</p>`, { kata: false });
    W().jalanKe(t.x, t.y); await jeda(400); await sampai(() => !W().jalur, 14000);
    const ke = k === "bus" ? "pelabuhan" : k;
    if (k === "bus") W().moda = "bus";
    DN.tutupDlg(); window.__duniaScene = null; if (k === "bus") DN.naik(ke); else DN.pergi(ke);
    await sampai(() => W().scene === ke && !document.querySelector(".dn-muat"), 20000);
    document.querySelector(".dn-tawar")?.remove();
    await pandu(12, `<p class="tb-tugas">✓ Kamu sampai di ${esc(SCENES[ke].nama)}.</p><p>${k === "bus" ? "Untuk pulang: naik bus lagi dari halte." : "Untuk pulang: jalan lagi lewat jalan yang sama."}</p>`, { tombol: [["pulang", "Kembali ke Sendagi →"]] });
    mulai(13);
  }

  /* ---------- 13. tujuan ---------- */
  async function tigabelas() {
    await diScene("kerajaan");
    for (;;) { tujuan(); await pandu(13, `<p class="tb-tugas">🎯 Pilih tujuanmu di Jepang.</p>`, { tombol: [["pilih", "Lihat 4 pilihan", true]] }); }
  }

  const MAIN = { 9: sembilan, 10: sepuluh, 11: sebelas, 12: duabelas, 13: tigabelas };
  function mulai(n) {
    bersih(); pasangCss();
    if (!document.getElementById("tb-tur-css")) document.head.insertAdjacentHTML("beforeend", `<style id="tb-tur-css">${CSS}</style>`);
    if (n > 13) { simpan({ s: 1 }); return; }
    simpan({ a: n });
    Promise.resolve(MAIN[n]()).catch(e => console.warn("tur kedatangan:", e.message));
  }
  /* putar lagi satu adegan dari buku kosakata: 1-8 lewat cerita layar penuh, 9-13 di peta */
  let ulang = (n) => mulai(n);
  return { mulai, bersih, aturUlang: (f) => { ulang = f; } };
}
