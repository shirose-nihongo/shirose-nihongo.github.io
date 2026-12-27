/* DUNIA — terbang di atas Shirose Tokyo: kamera melayang pelan di atas peta tiap tempat (gambar peta dimiringkan dengan CSS 3D), awan lewat di antara tempat.
 * Dibuka dengan DN.terbang() (TV kamar, dek Tokyo Tower). Ketuk judul tempat = langsung pergi ke sana. Gaya: .dn-atas di css/dunia.css. */
import { furi } from "./dunia-label.js?v=20261237b";
import { Musik } from "./musik.js?v=20261234a";

/* [scene, nama Jepang, romaji, nama Indonesia]; "pulau" = salah satu pulau SSW, diacak tiap terbang */
export const RUTE = [
  ["haneda", "羽田空港[はねだくうこう]", "Haneda Kūkō", "Bandara Haneda"],
  ["tokyotower", "東京[とうきょう]タワー", "Tōkyō Tawā", "Tokyo Tower · Taman Shiba"],
  ["shibuya", "渋谷[しぶや]", "Shibuya", "Shibuya"],
  ["shinjuku", "新宿[しんじゅく]", "Shinjuku", "Shinjuku"],
  ["akihabara", "秋葉原[あきはばら]", "Akihabara", "Akihabara · Kota Elektronik"],
  ["asakusa", "浅草[あさくさ]", "Asakusa", "Asakusa · Kuil Sensoji"],
  ["ueno", "上野公園[うえのこうえん]", "Ueno Kōen", "Taman Ueno · Kolam Shinobazu"],
  ["kerajaan", "千駄木[せんだぎ]", "Sendagi", "Shirose Sendagi · rumahmu"],
  ["pelabuhan", "白瀬[しろせ]の港[みなと]", "Shirose no minato", "Pelabuhan Shirose"],
  ["pulau", "特定技能[とくていぎのう]の島[しま]", "Tokutei ginō no shima", ""],
];
const LAMA = 6600, PUDAR = 1200;   // ms per tempat (10 tempat ≈ 66 detik); lama crossfade
const acak = (a, b) => a + Math.random() * (b - a);

export function pasangAtas(DN, { root, W, SCENES, gambar, suasana }) {
  let A = null;   // keadaan terbang yang sedang berjalan
  const pelan = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // HP: selalu gambar kecil (1920px); mode hemat sudah kecil dari gambarPeta
  const src = (id) => { const u = gambar(id); return Math.min(innerWidth, innerHeight) < 700 && !u.includes("-kecil.") ? u.replace(".webp", "-kecil.webp") : u; };
  const muat = (id) => { const g = new Image(); g.src = src(id); return { url: g.src, siap: (g.decode ? g.decode() : Promise.resolve()).catch(() => {}) }; };

  function tampilkan(i) {
    const [id, jp, ro, nama] = A.rute[i], el = A.el, b = A.bidang[A.n = 1 - A.n], lama = A.bidang[1 - A.n];
    const r0 = acak(-12, 12), r1 = r0 + (Math.random() < .5 ? -1 : 1) * acak(5, 10);   // kamera berbelok pelan
    b.style.backgroundImage = `url('${A.muat.url}')`;
    Object.entries({ r0: r0 + "deg", r1: r1 + "deg", x0: acak(-5, 5) + "%", x1: acak(-5, 5) + "%", y0: acak(-9, -5) + "%", y1: acak(5, 9) + "%", s0: acak(1.1, 1.2), s1: acak(1.28, 1.4) })
      .forEach(([k, v]) => b.style.setProperty("--" + k, v));
    b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";   // mulai ulang animasi terbang (satu reflow per tempat)
    b.classList.add("aktif"); lama.classList.remove("aktif");
    const j = el.querySelector(".dn-atas-judul");
    j.innerHTML = `<b lang="ja">${furi(jp)}</b><i>${ro}</i><span>${nama}</span><small>Ketuk untuk ke sana ›</small>`;
    j.setAttribute("aria-label", `Pergi ke ${nama}`); j.dataset.ke = id;
    j.classList.remove("muncul"); void j.offsetWidth; j.classList.add("muncul");
    A.i = i; A.t = 0; A.pindah = false;
    A.muat = i + 1 < A.rute.length ? muat(A.rute[i + 1][0]) : null;   // hanya gambar berikutnya yang dimuat lebih dulu
  }
  async function lanjut() {
    if (!A || A.pindah) return;
    if (A.i + 1 >= A.rute.length) return DN.tutupTerbang();
    A.pindah = true; const a = A;
    if (!pelan()) { const k = a.el.querySelector(".dn-atas-kabut"); k.classList.remove("lewat"); void k.offsetWidth; k.classList.add("lewat"); }   // terbang menembus awan
    await a.muat.siap;
    if (A === a) tampilkan(a.i + 1);
  }
  function detak(kini) {
    if (!A) return;
    if (!document.getElementById("dn-atas")) { DN.tutupTerbang(); return; }   // halaman sudah pindah
    const dt = Math.min(100, kini - (A.akhir || kini)); A.akhir = kini;
    if (!A.jeda && !A.pindah) { A.t += dt; if (A.t >= LAMA) lanjut(); }
    A.bar.style.transform = `scaleX(${Math.min(1, (A.i + Math.min(1, A.t / LAMA)) / A.rute.length)})`;
    A.raf = requestAnimationFrame(detak);
  }

  DN.terbang = () => {
    const r = root(); if (!r || A) return;
    DN.tutupDlg(); const w = W(); if (w) { w.dialog = "atas"; w.jalur = null; w.keys = {}; }
    const pulau = Object.keys(SCENES).filter(k => k.startsWith("pulau-")), p = pulau[Math.floor(Math.random() * pulau.length)];
    const rute = RUTE.map(([id, jp, ro, nama]) => id === "pulau" ? [p, jp, ro, SCENES[p].nama] : [id, jp, ro, nama]).filter(([id]) => SCENES[id]);
    r.insertAdjacentHTML("beforeend", `<div class="dn-atas${suasana().endsWith("-malam") ? " malam" : ""}" id="dn-atas" role="dialog" aria-label="Terbang di atas Shirose Tokyo">
      <div class="dn-atas-langit"><i class="dn-atas-tanah"></i><i class="dn-atas-tanah"></i></div>
      <div class="dn-atas-awan" aria-hidden="true"><i></i><i></i><i></i></div><div class="dn-atas-kabut" aria-hidden="true"></div><div class="dn-atas-tirai" aria-hidden="true"></div>
      <p class="dn-atas-kop" lang="ja">${furi("空[そら]の旅[たび]")} <span>· Shirose Tokyo dari atas</span></p>
      <button class="dn-atas-judul" onclick="DN.keTerbang(this.dataset.ke)"></button>
      <div class="dn-atas-tbl"><button onclick="DN.jedaTerbang()" aria-label="Jeda" aria-pressed="false">⏸</button><button onclick="DN.lewatiTerbang()" aria-label="Tempat berikutnya">⏭</button><button onclick="DN.tutupTerbang()" aria-label="Tutup">✕</button></div>
      <div class="dn-atas-bar" aria-hidden="true"><i></i></div></div>`);
    const el = document.getElementById("dn-atas");
    A = { el, rute, i: 0, t: 0, n: 1, jeda: false, bidang: [...el.querySelectorAll(".dn-atas-tanah")], bar: el.querySelector(".dn-atas-bar i"), muat: muat(rute[0][0]) };
    A.kd = (e) => {
      const f = { Escape: DN.tutupTerbang, ArrowRight: DN.lewatiTerbang, " ": DN.jedaTerbang }[e.key]; if (!f) return;
      e.preventDefault(); e.stopImmediatePropagation(); f();   // jangan sampai tombol panah menggerakkan karakter di belakang
    };
    document.addEventListener("keydown", A.kd, true);
    r.classList.add("dn-atas-buka");
    Musik.tema("jelajah");   // lagu tenang "Kereta ke Kota Kecil"; mati sendiri bila musik dimatikan / hemat data
    const a = A; a.muat.siap.then(() => { if (A === a) { tampilkan(0); A.raf = requestAnimationFrame(detak); } });
    el.querySelector(".dn-atas-tbl button:last-child").focus({ preventScroll: true });
  };
  DN.jedaTerbang = () => {
    if (!A) return; A.jeda = !A.jeda; A.el.classList.toggle("jeda", A.jeda);
    const b = A.el.querySelector(".dn-atas-tbl button"); b.textContent = A.jeda ? "▶" : "⏸"; b.setAttribute("aria-label", A.jeda ? "Lanjut" : "Jeda"); b.setAttribute("aria-pressed", A.jeda);
  };
  DN.lewatiTerbang = () => { if (A && A.jeda) DN.jedaTerbang(); lanjut(); };
  DN.keTerbang = (id) => { if (!id || !SCENES[id]) return; DN.tutupTerbang(); DN.pergi(id); };
  DN.tutupTerbang = () => {
    if (!A) return; const a = A; A = null;
    cancelAnimationFrame(a.raf); document.removeEventListener("keydown", a.kd, true);
    a.el.remove(); root()?.classList.remove("dn-atas-buka");
    const w = W(); if (w) { if (w.dialog === "atas") w.dialog = null; if (root()) Musik.peta(w.scene, suasana()); }   // kembalikan lagu tempat ini
  };
}
