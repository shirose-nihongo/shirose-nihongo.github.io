/* DUNIA — layar awal: peta Tokyo nyambung (render Blender, tools/dunia-kyoto/tokyo_peta.py) dan pertanyaan tujuan (SSW / JLPT / JFT / keliling) di atasnya.
 * Peta yang sama dipakai di halte, stasiun, dan dermaga (rute): ketuk tujuan, lalu naik ke sana.
 * Jalan-jalan 3D di tab Tokyo (main-tokyo.js) dimatikan sejak Jan 2027: dunia.js tidak memberi opsi main, jadi peta selalu gambar dan pin.
 * Geser, cubit, atau roda untuk melihat-lihat. Ketuk satu tempat = mendekat dan muncul kartu gambarnya (assets/dunia/kartu/, tools/peta-kartu.py); "Pergi" = naik kereta ke sana. */
const KT = "shirose-dunia-tujuan";
const K_MAIN = "shirose-tokyo-main";   // "0" = pemain memilih peta biasa
const PILIH = [
  ["kerja", "💼", "Kerja SSW", "特定技能", "Materi, ujian, dan kaiwa kerja per bidang", "pelabuhan"],
  ["belajar", "📚", "Belajar JLPT", "N5〜N1", "Kana, kosakata, kanji, bunpou, ujian", "sekolah"],
  ["jft", "📘", "Belajar JFT", "JFT-Basic", "Bahasa sehari-hari untuk syarat visa", "sekolah"],
  ["hidup", "🗾", "Keliling Jepang", "散歩", "Jalan-jalan bebas sambil belajar", "kerajaan"],
];
/* letak pin Tokyo dalam persen gambar (sama dengan TITIK di tokyo_peta.py); tempat: [id scene, nama, x, y, kalimat pendek] */
const LEMBAR = {
  tokyo: { nama: "🗼 Tokyo", rasio: 16 / 9, gambar: (w) => `peta-tokyo/${w}.webp`, tempat: [
    ["kerajaan", "Sendagi · rumahmu", 47, 22, "Rumahmu di Jepang"], ["sekolah", "Sekolah Shirose", 34, 27, "Kelas kana, JLPT, JFT, kaiwa, mensetsu"],
    ["pelabuhan", "Pelabuhan SSW", 83, 86, "Kapal ke pulau 20 bidang kerja"], ["haneda", "Bandara Haneda", 50, 89, "Hari pertama tiba di Jepang"],
    ["shibuya", "Shibuya", 23, 65, "Penyeberangan raksasa dan Hachiko"], ["shinjuku", "Shinjuku", 21, 41, "Gedung tinggi dan lampu malam"],
    ["harajuku", "Harajuku", 22, 52, "Meiji Jingu dan Takeshita-dori"], ["akihabara", "Akihabara", 57, 45, "Elektronik, manga, dan anime"],
    ["asakusa", "Asakusa", 75, 25, "Gerbang Kaminarimon dan kuil Sensoji"], ["ueno", "Ueno", 61, 24, "Taman, kolam teratai, dan sakura", ["kebun"]],
    ["tokyotower", "Tokyo Tower", 41, 67, "Menara merah putih"], ["skytree", "Skytree", 80, 41, "Menara tertinggi di Jepang"],
    ["nezu", "Nezu", 51, 31, "Lorong torii dan bunga azalea"], ["yushima", "Yushima", 48.5, 38.5, "Kuil dewa ilmu: doa lulus ujian"],
    ["ochanomizu", "Shin-Ochanomizu", 41, 45, "Jalan toko alat musik"], ["ameyoko", "Ameyoko", 61, 35, "Pasar jalanan yang ramai"],
    ["otemachi", "Tokyo · Otemachi", 52.5, 53, "Stasiun bata merah dan kantor"], ["tsukiji", "Tsukiji", 55, 62, "Pasar ikan dan sushi"],
    ["ikebukuro", "Ikebukuro", 27, 18, "Patung burung hantu dan pertokoan"], ["sudou", "Sudou Kōen", 40, 13, "Taman kecil berkolam"],
    ["odaiba", "Odaiba", 62, 77, "Teluk, bianglala, Rainbow Bridge"], ["taman1", "Shiro Land", 87, 63, "Taman hiburan di Maihama", ["taman2", "taman3", "taman4"]],
    ["yokohama", "Yokohama →", 12, 92, "Pelabuhan dan Minato Mirai"], ["kamakura", "Kamakura →", 8, 84, "Patung Buddha besar"],
  ] },
  jepang: { nama: "🗾 Jepang", rasio: 1152 / 864, gambar: () => "peta-rute/japan.webp", tempat: [
    ["fuji", "Fuji · Kawaguchiko", 62, 65, "Gunung Fuji dan danau"], ["kinkakuji", "Kyoto · Kinkakuji", 48, 52, "Paviliun emas"],
    ["fushimi", "Kyoto · Fushimi Inari", 50, 59, "Ribuan torii merah"], ["nara", "Nara", 54, 76, "Rusa dan Buddha raksasa"],
    ["dotonbori", "Osaka · Dotonbori", 40, 70, "Lampu dan jajanan"], ["osakajo", "Osaka · Kastel", 45, 80, "Kastel Osaka"],
    ["miyajima", "Hiroshima · Miyajima", 28, 68, "Torii di laut"],
  ] },
};
/** semua id peta yang bisa dituju dari peta ini */
export const ID_RUTE = new Set(Object.values(LEMBAR).flatMap(l => l.tempat.flatMap(([id, , , , , lain]) => [id, ...(lain || [])])));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const natal = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7);
const TOPI = `<svg class="dna-topi" viewBox="0 0 64 52" aria-hidden="true"><path d="M8 40C12 16 28 4 44 9c9 3 13 12 14 22l-8-8c-2 8-2 12-2 17z" fill="#e3342f" stroke="#7d1512" stroke-width="2"/><rect x="3" y="37" width="50" height="12" rx="6" fill="#fff" stroke="#9fb6d4" stroke-width="2"/><circle cx="56" cy="33" r="7" fill="#fff" stroke="#9fb6d4" stroke-width="2"/></svg>`;
const CSS = `#dn-awal{position:fixed;inset:0;z-index:2000;background:#5f9fd8;color:#10264a;font-size:14px;overflow:hidden;touch-action:none}
.dna-lihat{position:absolute;inset:0;overflow:hidden;cursor:grab}
.dna-peta{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.dna-peta.halus{transition:transform .7s cubic-bezier(.3,.7,.2,1)}
.dna-peta>img{display:block;width:100%;height:100%;pointer-events:none;user-select:none}
.dna-pin{position:absolute;transform:translate(-50%,-100%) scale(var(--balik,1));transform-origin:50% 100%;background:#fff;border:2px solid #1e5aa8;border-radius:99px;padding:3px 9px;font-weight:700;font-size:12px!important;white-space:nowrap;box-shadow:0 3px 8px #06203f66}
.dna-pin::after{content:"";position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top:8px solid #1e5aa8}
.dna-pin.saran{background:#ffd23f;border-color:#b7791f;z-index:2}.dna-pin.saran::after{border-top-color:#b7791f}
.dna-pin.sini{background:#e5383b;border-color:#8d1518;color:#fff;z-index:2}.dna-pin.sini::after{border-top-color:#8d1518}
.dna-pin.on{background:#1e5aa8;color:#fff;z-index:3}
.dna-peta.jauh .dna-pin:not(.saran,.sini,.on){width:16px;height:16px;padding:0;font-size:0!important;background:#1e5aa8;border-color:#fff}
.dna-peta.jauh .dna-pin:not(.saran,.sini,.on)::after{display:none}
.dna-kotak>img{display:block;width:100%;aspect-ratio:16/9;max-height:24vh;object-fit:cover;border-radius:10px;border:2px solid #1e5aa8;margin-bottom:8px;background:#9cc7ee}
.dna-lain{display:flex;gap:6px;margin-top:6px}.dna-lain button{flex:1;background:#fff;border:2px solid #1e5aa8;border-radius:10px;padding:6px;font-size:12px}
:where(#dn-awal) :where(button){font:inherit;cursor:pointer;color:#10264a;line-height:1.35}
body:has(#dn-awal) :is(.dn-hp,.dn-tawar){display:none}
.dna-salju{position:absolute;inset:0;pointer-events:none;z-index:1;background-image:radial-gradient(2.5px 2.5px at 30px 40px,#fff,transparent),radial-gradient(1.5px 1.5px at 130px 110px,#fff,transparent),radial-gradient(2px 2px at 210px 20px,#fff,transparent),radial-gradient(3px 3px at 80px 190px,#fffc,transparent);background-size:260px 260px;animation:dna-salju 9s linear infinite}
@keyframes dna-salju{to{background-position:40px 520px}}
@media (prefers-reduced-motion:reduce){.dna-salju{animation:none}}
.dna-pilih{position:absolute;inset:0;z-index:4;display:flex;overflow:auto;padding:20px 14px;background:linear-gradient(180deg,rgba(8,30,66,.55),rgba(14,70,128,.72));touch-action:pan-y}
.dna-pilih>div{margin:auto;width:min(100%,560px);color:#fff;text-align:center}
.dna-pilih h2{margin:0 0 4px;font-size:24px;color:#fff;text-shadow:0 2px 8px #06203f}
.dna-pilih p{text-shadow:0 1px 4px #06203f}
.dna-kartu{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px 12px;margin-top:22px}
.dna-kartu button{position:relative;display:flex;gap:12px;align-items:center;text-align:left;background:linear-gradient(160deg,#f4fbff,#bfe0ff);border:2px solid #1e5aa8;border-radius:16px;padding:14px;box-shadow:0 5px 0 #123a70,inset 0 4px 0 #fff}
.dna-kartu button:active{transform:translateY(3px);box-shadow:0 2px 0 #123a70}
.dna-kartu i{font-style:normal;font-size:30px}.dna-kartu b{display:block;font-size:16px}.dna-kartu small{display:block;color:#31548a}
.dna-topi{position:absolute;left:-10px;top:-20px;width:46px;transform:rotate(-18deg);filter:drop-shadow(0 2px 2px #0005);pointer-events:none}
.dna-atas{position:absolute;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));display:flex;flex-wrap:wrap;gap:6px;justify-content:center;z-index:3;pointer-events:none}
.dna-atas button{pointer-events:auto;background:linear-gradient(#f4fbff,#cbe6ff);border:2px solid #1e5aa8;border-radius:99px;padding:7px 13px;font-weight:700;box-shadow:0 3px 0 #123a70}
.dna-judul{flex-basis:100%;text-align:center;font-weight:700;color:#fff;text-shadow:0 1px 5px #06203f,0 0 3px #06203f;font-size:15px}
.dna-main{position:absolute;inset:0;z-index:2}.dna-main #dn-3d{z-index:0;background:none}#dn-awal.main .dna-lihat,#dn-awal.main .dna-salju,#dn-awal.main [data-a="semua"]{visibility:hidden}#dn-awal.main [data-a="semua"]{display:none}
.dna-tunggu{position:absolute;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2;background:rgba(9,28,64,.82);color:#fff;border-radius:99px;padding:7px 16px;font-weight:700;pointer-events:none;white-space:nowrap}
.dna-atas button.on{background:#1e5aa8;color:#fff}
@media (max-width:460px){.dna-atas{gap:4px}.dna-atas button{font-size:11.5px;padding:6px 8px}}
.dna-kotak{position:absolute;z-index:3;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));width:min(94%,480px);max-height:62%;overflow:auto;background:linear-gradient(170deg,#f4fbff,#d3eaff);border:2px solid #1e5aa8;border-radius:16px;padding:12px 14px;touch-action:pan-y;box-shadow:0 8px 24px #06203f88}
.dna-kotak ul{display:flex;flex-wrap:wrap;gap:5px;padding:0;margin:8px 0;list-style:none}.dna-kotak li{background:#fff;border-radius:8px;padding:3px 8px;font-size:12px}
.dna-kotak .dna-masuk:disabled{opacity:.6;cursor:default}.dna-kotak .dna-masuk{width:100%;background:#1e5aa8;color:#fff;border:2px solid #0d2f5e;border-radius:12px;padding:10px;font-weight:700;margin-top:4px}
`;
const ASET = new URL("../assets/dunia/", import.meta.url).href;
const waktu = () => (new Date().getHours() >= 6 && new Date().getHours() < 18 ? "siang" : "malam");

export function pasangAwal(DN, { root, W, SCENES, gambar, siapkan, main }) {
  let game = null;   // permainan Tokyo yang sedang terbuka
  let lepas = null, mulaiDari = null, mainkan = null, naik = null;   // naik = { label, bus }: peta dibuka dari halte / stasiun
  const tutup = () => { lepas?.(); lepas = null; mulaiDari = null; const g = game; game = null; g?.tutup?.(); document.getElementById("dn-awal")?.remove(); if (W()?.dialog === "awal") W().dialog = null; };
  let kePulang = null;
  const batal = () => { tutup(); const p = kePulang; kePulang = null; p?.(); };
  /* tempat di peta yang memuat scene pemain sekarang: ruangan ikut kotanya, pulau SSW ikut pelabuhan */
  const sini = () => { let id = W().scene; for (let i = 0; i < 5 && id && !ID_RUTE.has(id); i++) id = id.startsWith("pulau-") ? "pelabuhan" : SCENES[id]?.induk; return id; };
  const tujuan = () => PILIH.find(p => p[0] === localStorage.getItem(KT)) || PILIH[3];

  function pertanyaan() {
    const el = document.getElementById("dn-awal"); if (!el) return;
    el.querySelector(".dna-pilih")?.remove();
    const topi = natal() ? TOPI : "";
    el.insertAdjacentHTML("beforeend", `<div class="dna-pilih"><div><h2 lang="ja">何をしたいですか？</h2><p>${natal() ? "🎄 メリークリスマス！ " : ""}Kamu mau ke mana dulu?</p><div class="dna-kartu">${PILIH.map(([k, i, n, jp, ket]) =>
      `<button type="button" data-k="${k}">${topi}<i>${i}</i><span><b>${n} <span lang="ja">${jp}</span></b><small>${ket}</small></span></button>`).join("")}</div></div></div>`);
    const p = el.querySelector(".dna-pilih");
    p.querySelectorAll("[data-k]").forEach(b => { b.onclick = (e) => {
      e.stopPropagation(); localStorage.setItem(KT, b.dataset.k); window.Musik?.sfx("benar"); p.remove(); mulaiDari?.(); mainkan?.();
    }; });
  }

  function buka(tanya, dari = null) {
    tutup(); naik = dari;
    if (!document.getElementById("dna-css")) document.head.insertAdjacentHTML("beforeend", `<style id="dna-css">${CSS}</style>`);
    W().dialog = "awal";
    root().insertAdjacentHTML("beforeend", `<div id="dn-awal" role="dialog" aria-label="Peta awal"><div class="dna-lihat"><div class="dna-peta"></div></div><div class="dna-salju"></div><div class="dna-atas">${naik ? `<div class="dna-judul">${naik.bus ? "🚌" : "🚃"} ${esc(naik.label)} · mau ke mana?</div>` : ""}<button type="button" data-l="tokyo">${LEMBAR.tokyo.nama}</button><button type="button" data-l="jepang">${LEMBAR.jepang.nama}</button>${naik ? "" : `<button type="button" data-a="main" hidden></button>`}<button type="button" data-a="semua">🔍 Lihat semua</button>${naik ? `<button type="button" data-a="tur">🎓 Tutorial</button>` : `<button type="button" data-a="ganti">🎯 Tujuan</button>`}${kePulang ? `<button type="button" data-a="tutup">${W().scene === "bandara" ? "🛬 Mulai dari bandara" : "🏠 Ke kamarku"}</button>` : `<button type="button" data-a="tutup" aria-label="Tutup peta">✕</button>`}</div></div>`);
    const el = document.getElementById("dn-awal"), lihat = el.querySelector(".dna-lihat"), peta = el.querySelector(".dna-peta");
    let kini = "tokyo", x = 0, y = 0, z = 1, W0 = 1600, H0 = 900;
    const zMin = () => Math.min(lihat.clientWidth / W0, lihat.clientHeight / H0);
    const terap = (halus) => {
      const lw = lihat.clientWidth, lh = lihat.clientHeight;
      z = Math.max(zMin(), Math.min(2.2, z));
      x = W0 * z <= lw ? (lw - W0 * z) / 2 : Math.min(0, Math.max(lw - W0 * z, x));
      const sisa = el.querySelector(".dna-kotak") ? lh * .7 : 0;   // kartu menutupi bawah: peta boleh digeser lebih tinggi
      y = H0 * z <= lh && !sisa ? (lh - H0 * z) / 2 : Math.min(Math.max(0, (lh - H0 * z) / 2), Math.max(Math.min(0, lh - H0 * z) - sisa, y));
      peta.classList.toggle("jauh", z < .5);
      peta.classList.toggle("halus", !!halus);
      peta.style.transform = `translate(${x}px,${y}px) scale(${z})`;
      peta.style.setProperty("--balik", (Math.max(.75, Math.min(1.15, .55 + z)) / z).toFixed(3));
    };
    const ke = (px, py, skala, halus = true, geserY = .5) => { z = Math.max(zMin(), Math.min(2.2, skala)); x = lihat.clientWidth / 2 - px / 100 * W0 * z; y = lihat.clientHeight * geserY - py / 100 * H0 * z; terap(halus); };
    const bersih = () => { el.querySelector(".dna-kotak")?.remove(); peta.querySelector(".dna-pin.on")?.classList.remove("on"); };
    const semua = () => { bersih(); ke(50, 50, zMin()); };
    /* pandangan awal: peta memenuhi tinggi layar, berpusat di tempat yang disarankan */
    const dekati = (id) => {
      bersih(); const t = LEMBAR[kini].tempat.find(t => t[0] === id);
      const penuh = Math.max(lihat.clientWidth / W0, lihat.clientHeight / H0);
      ke(t ? t[2] : 50, t ? t[3] : 50, penuh * (lihat.clientWidth < lihat.clientHeight ? 1 : 1.25));
    };
    const di = (id) => { const t = LEMBAR[kini].tempat.find(t => t[0] === id); return id === sini() || !!t?.[5]?.includes(sini()); };   // pemain sedang di sini
    const ganti = (kunci) => {
      kini = kunci; const L = LEMBAR[kini]; bersih();
      W0 = 1600; H0 = Math.round(W0 / L.rasio);
      peta.style.width = W0 + "px"; peta.style.height = H0 + "px";
      peta.style.background = kini === "tokyo" ? `url(${ASET}peta-tokyo/${waktu()}-kecil.webp) 0 0/100% 100%` : "";   // versi buram 20 KB tampil seketika sampai peta tajamnya selesai
      const saran = naik ? null : tujuan()[5];
      peta.innerHTML = `<img src="${ASET}${L.gambar(waktu())}" alt="Peta ${kini === "tokyo" ? "Tokyo" : "Jepang"}" draggable="false">` + L.tempat.filter(t => SCENES[t[0]]).map(([id, nama, px, py]) =>
        `<button type="button" class="dna-pin${id === saran ? " saran" : ""}${di(id) ? " sini" : ""}" data-t="${id}" style="left:${px}%;top:${py}%">${DN.berbayar?.(id) ? "🔒 " : id === saran ? "⭐ " : di(id) ? "📍 " : ""}${esc(nama)}</button>`).join("");
      el.querySelectorAll("[data-l]").forEach(b => b.classList.toggle("on", b.dataset.l === kini));
    };
    /* permainan 3D di atas peta: gambar petanya tetap tampil sampai dunianya siap */
    const tmain = el.querySelector('[data-a="main"]'), segar = () => { if (tmain) { tmain.hidden = !main?.bisa(); tmain.textContent = game ? "🗺️ Peta biasa" : "🎮 Main di Tokyo"; } el.classList.toggle("main", !!game?.siap); const t = el.querySelector(".dna-atas"); el.style.setProperty("--atas", t.offsetTop + t.offsetHeight + "px"); };
    const berhenti = () => { const g = game; game = null; g?.tutup?.(); g?.wadah.remove(); el.querySelector(".dna-tunggu")?.remove(); segar(); };
    const mulaiMain = async () => {
      if (naik || game || kini !== "tokyo" || !main?.bisa() || localStorage.getItem(K_MAIN) === "0" || el.querySelector(".dna-pilih")) return segar();
      bersih(); const g = game = { wadah: document.createElement("div") }; g.wadah.className = "dna-main"; g.wadah.style.visibility = "hidden"; el.querySelector(".dna-salju").after(g.wadah); segar();
      el.insertAdjacentHTML("beforeend", `<div class="dna-tunggu" role="status">🎮 Tokyo sedang disiapkan…</div>`);
      try {
        const J = await main.buka({ wadah: g.wadah, mulai: LEMBAR.tokyo.tempat.find(t => di(t[0]))?.[0] || "kerajaan", jeda: () => !!document.querySelector(".dna-pilih,.modal.show"), berbayar: () => window.openPricing?.(0),
          tempat: LEMBAR.tokyo.tempat.filter(t => SCENES[t[0]]).map(([id, nama, x, y, ket]) => ({ id, nama, x, y, ket, kunci: !!DN.berbayar?.(id) })),
          masuk: (id) => { const t = LEMBAR.tokyo.tempat.find(t => t[0] === id); if (t[5]?.length > 1) { berhenti(); localStorage.setItem(K_MAIN, "1"); pilih(id); return; } tutup(); DN.tutupDlg(); window.__duniaScene = null; DN.pergi(id); }, tutup: () => { if (game === g) berhenti(); } });
        if (game !== g) return J.tutup(); g.tutup = J.tutup; g.J = J; g.siap = true; g.wadah.style.visibility = "";
      } catch (e) { if (game === g) { berhenti(); if (e.message !== "ditutup") { console.warn("Tokyo 3D:", e.message); window.toast?.("Tokyo 3D belum bisa dimuat. Pakai peta biasa dulu, ya."); } } return; }
      el.querySelector(".dna-tunggu")?.remove(); segar();
    };
    const pilih = (id) => {
      bersih(); const [, nama, px, py, ket, lain] = LEMBAR[kini].tempat.find(t => t[0] === id);
      peta.querySelector(`[data-t="${id}"]`).classList.add("on");
      const isi = [...new Set((SCENES[id].titik || []).map(t => t.label).filter(Boolean))].filter(t => !/^(Keluar|Ke |Pulang)/.test(t));
      const tuju = tujuan()[0] === "jft" && id === "sekolah" && SCENES["kelas-jft"] ? "kelas-jft" : id;
      el.insertAdjacentHTML("beforeend", `<div class="dna-kotak"><img alt="" src="${gambar(id).replace(/assets\/dunia\/sendagi\/(.*?)(-kecil)?\.webp/, "assets/dunia/kartu/$1.webp")}"><b>${esc(nama)}</b><br><small>${esc(ket)}</small>
        ${isi.length ? `<ul>${isi.slice(0, 8).map(t => `<li>${esc(t)}</li>`).join("")}${isi.length > 8 ? `<li>+${isi.length - 8} lagi</li>` : ""}</ul>` : ""}
        ${naik && id === W().scene ? `<button type="button" class="dna-masuk" disabled>📍 Kamu di sini</button>` : DN.berbayar?.(tuju) ? `<button type="button" class="dna-masuk" data-a="langganan">🔒 Buka dengan berlangganan</button>` : `<button type="button" class="dna-masuk" data-ke="${tuju}">${naik ? (naik.bus ? "🚌 Naik bus ke" : "🚃 Naik kereta ke") : "🚃 Pergi ke"} ${esc(nama.replace(" →", ""))}</button>`}
        ${lain ? `<div class="dna-lain">${lain.filter(i => SCENES[i] && !(naik && i === W().scene)).map(i => `<button type="button" data-ke="${i}">${esc(SCENES[i].nama.replace(/^.*· */, ""))}</button>`).join("")}</div>` : ""}</div>`);
      ke(px, py, Math.max(zMin() * 2.2, .9), true, .18);   // sesudah kartu terpasang: tempatnya tampil di atas kartu
      window.Musik?.sfx("benar", .5);
      new Image().src = gambar(tuju);   // peta tempatnya mulai diunduh sejak pin diketuk
    };

    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.l) { berhenti(); ganti(b.dataset.l); semua(); if (b.dataset.l === "tokyo") mainkan?.(); }
      else if (b.dataset.t) { if (!geser) pilih(b.dataset.t); }
      else if (b.dataset.ke) {
        const n = naik; tutup(); DN.tutupDlg(); if (n) return DN.naik(b.dataset.ke); window.__duniaScene = null; DN.pergi(b.dataset.ke);
      }
      else if (b.dataset.a === "langganan") window.openPricing?.(0);
      else if (b.dataset.a === "main") { if (game) { localStorage.setItem(K_MAIN, "0"); berhenti(); semua(); } else { localStorage.setItem(K_MAIN, "1"); if (kini !== "tokyo") ganti("tokyo"); mainkan?.(); } }
      else if (b.dataset.a === "semua") semua();
      else if (b.dataset.a === "ganti") { berhenti(); pertanyaan(); }
      else if (b.dataset.a === "tur") { tutup(); DN.baruTiba(); }   // hari pertama: bandara → Sendagi
      else if (b.dataset.a === "tutup") batal();
    });

    /* geser satu jari / mouse, cubit dua jari atau roda untuk zoom */
    const jari = new Map(); let gerak = 0, sela = 0, geser = false;
    const zoom = (f, cx, cy) => { const k = lihat.getBoundingClientRect(), px = cx - k.left, py = cy - k.top, lama = z; z = Math.max(zMin(), Math.min(2.2, z * f)); x = px - (px - x) * z / lama; y = py - (py - y) * z / lama; terap(); };
    lihat.onpointerdown = (e) => { jari.set(e.pointerId, e); if (jari.size === 1) { gerak = 0; geser = false; } sela = 0; };
    lihat.onpointermove = (e) => {
      const a = jari.get(e.pointerId); if (!a) return; jari.set(e.pointerId, e);
      if (jari.size === 2) { const [p, q] = [...jari.values()], d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (sela) zoom(d / sela, (p.clientX + q.clientX) / 2, (p.clientY + q.clientY) / 2); sela = d; geser = true; return; }
      const dx = e.clientX - a.clientX, dy = e.clientY - a.clientY; gerak += Math.abs(dx) + Math.abs(dy);
      if (gerak > 8) { geser = true; lihat.setPointerCapture(e.pointerId); x += dx; y += dy; terap(); }
    };
    lihat.onpointerup = lihat.onpointercancel = (e) => { jari.delete(e.pointerId); sela = 0; if (!geser && !e.target.closest("button") && el.querySelector(".dna-kotak")) semua(); };
    lihat.onwheel = (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0012), e.clientX, e.clientY); };

    const ukur = () => { if (!el.isConnected) return lepas?.(); terap(); segar(); };
    addEventListener("resize", ukur);
    lepas = () => { removeEventListener("resize", ukur); lepas = null; mainkan = null; };
    mulaiDari = () => {
      const lembar = naik && Object.keys(LEMBAR).find(k => LEMBAR[k].tempat.some(t => t[0] === sini() || t[5]?.includes(sini())));
      ganti(lembar || "tokyo"); dekati(naik ? LEMBAR[kini].tempat.find(t => di(t[0]))?.[0] : tujuan()[5]);
    };
    mulaiDari(); mainkan = mulaiMain; segar();
    if (tanya) pertanyaan(); else mulaiMain();
    if (kePulang) setTimeout(() => siapkan?.(), 1200);   // selagi memilih di peta: karakter pemain dipotret lebih dulu, jadi tempat yang dipilih cepat terbuka
  }
  Object.assign(DN, { tokyoGame: () => game?.J, peta3d: () => { kePulang = null; buka(!localStorage.getItem(KT)); }, tutupAwal: batal,
    /* halte, stasiun, dermaga */
    rute: (t) => { const bus = /bus/i.test(t.label); kePulang = null; W().moda = bus ? "bus" : "kereta"; buka(false, { label: t.label, bus }); } });
  /** masuk Dunia selalu lewat peta (belum memilih tujuan: ditanya dulu). pulang() = peta ditutup tanpa memilih tempat */
  return { sambut: (pulang) => { kePulang = pulang; buka(!localStorage.getItem(KT)); }, batal };
}
