/* DUNIA — peta rute: peta bergambar (aset dari Radit), mulai utuh satu layar lalu bisa diperbesar & digeser, dua lembar:
 * Tokyo (utama): semua tempat yang bisa dikunjungi, termasuk Yokohama & Kamakura. Ketuk penanda untuk naik ke sana (DN.naik).
 * Jepang: kota di luar Tokyo hanya ditandai "segera hadir" dan belum bisa dikunjungi.
 * Di bawah peta: bus kota Shirose, daftar semua tempat. Posisi penanda dalam piksel gambar asli. */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ASET = "./assets/dunia/peta-rute/";
const PETA = { tokyo: { src: "tokyo.webp?v=1", w: 1024, h: 1024, s: 1.8 }, jepang: { src: "japan.webp?v=1", w: 1152, h: 864, s: 1.4 } };

/* [id, nama, ikon (file svg di ikon/ atau emoji), x, y] dalam piksel gambar tokyo (1024×1024) */
const TOKYO = [
  ["ikebukuro", "Ikebukuro", "yamanote-train", 345, 245], ["sudou", "Sudou Kōen", "sudou-koen", 450, 205], ["sekolah", "Sekolah Shirose", "sekolah", 400, 300],
  ["kerajaan", "Sendagi · rumahmu", "sendagi-home", 515, 270], ["nezu", "Nezu", "torii", 545, 325], ["ueno", "Ueno", "ueno", 620, 280],
  ["asakusa", "Asakusa", "asakusa", 705, 290], ["yushima", "Yushima", "🎓", 530, 380], ["ameyoko", "Ameyoko", "🛍️", 625, 350],
  ["skytree", "Skytree", "skytree", 720, 400], ["ochanomizu", "Shin-Ochanomizu", "🎸", 470, 420], ["akihabara", "Akihabara", "akihabara", 580, 420],
  ["otemachi", "Tokyo · Otemachi", "yamanote-train", 560, 480], ["shinjuku", "Shinjuku", "shinjuku", 310, 440], ["harajuku", "Harajuku", "🎀", 325, 520],
  ["shibuya", "Shibuya", "🚦", 345, 600], ["tokyotower", "Tokyo Tower", "tokyo-tower", 455, 575], ["tsukiji", "Tsukiji", "🍣", 600, 555],
  ["taman1", "Maihama · Taman Shirose", "maihama", 890, 640], ["odaiba", "Odaiba", "odaiba", 660, 740], ["pelabuhan", "Pelabuhan SSW", "pelabuhan", 840, 860],
  ["haneda", "Bandara Haneda", "haneda", 600, 925], ["kamakura", "Kamakura", "kamakura", 140, 880], ["yokohama", "Yokohama", "⚓", 280, 960],
];
/* kota di luar Tokyo, belum dibuka: [nama, ikon, x, y, letak tulisan] dalam piksel gambar jepang (1152×864) */
const SEGERA = [
  ["Fuji · Kawaguchiko", "fuji", 715, 560, "b"], ["Kyoto", "kinkakuji", 552, 470, "a"], ["Osaka", "osaka-castle", 480, 640, "b"],
  ["Nara", "nara", 625, 655, "b"], ["Hiroshima · Miyajima", "torii", 325, 590, "b"],
];
const TOKYO_DI_JEPANG = [815, 490];

const ikon = (i) => /^[a-z-]+$/.test(i) ? `<img src="${ASET}ikon/${i}.svg" alt="" draggable="false">` : `<b aria-hidden="true">${i}</b>`;
const pos = (p, x, y) => `left:${(x / PETA[p].w * 100).toFixed(2)}%;top:${(y / PETA[p].h * 100).toFixed(2)}%`;

/** HTML peta rute. ada(id) = petanya sudah ada; kini = id peta tempat pemain sekarang */
export function petaRute(ada, kini) {
  const t = PETA.tokyo, j = PETA.jepang;
  const tanda = TOKYO.filter(([id]) => ada(id)).map(([id, n, i, x, y]) => id === kini
    ? `<span class="dn-pr-m di" data-id="${id}" style="${pos("tokyo", x, y)}"><i>${ikon(i)}</i><span>${esc(n)}</span><small>kamu di sini</small></span>`
    : `<button type="button" class="dn-pr-m" data-id="${id}" style="${pos("tokyo", x, y)}" onclick="DN.naik('${id}')" aria-label="Pergi ke ${esc(n)}"><i>${ikon(i)}</i><span>${esc(n)}</span></button>`).join("");
  const segera = SEGERA.map(([n, i, x, y, l]) => `<span class="dn-pr-m segera l-${l}" style="${pos("jepang", x, y)}" title="${esc(n)}: segera hadir"><i>${ikon(i)}</i><span>${esc(n)}<small>segera hadir</small></span></span>`).join("");
  const keTokyo = `<button type="button" class="dn-pr-m l-r tokyo" style="${pos("jepang", ...TOKYO_DI_JEPANG)}" onclick="document.getElementById('dn-pr-t-tokyo').click()"><i>${ikon("tokyo-tower")}</i><span>Tokyo<small>buka peta Tokyo</small></span></button>`;
  const bus = TOKYO.filter(([id]) => ada(id)).map(([id, n, , x, y]) => id === kini
    ? `<span class="dn-rt-c dn-snow-chip di" data-id="${id}">📍 ${esc(n)}</span>`
    : `<button type="button" class="dn-rt-c dn-snow-chip" data-id="${id}" data-x="${(x / t.w).toFixed(3)}" data-y="${(y / t.h).toFixed(3)}" data-n="${esc(n)}">❄️ ${esc(n)}</button>`).join("");
  const salju = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 7.3 + 3) % 100}%;animation-delay:${(i * 0.45).toFixed(2)}s;animation-duration:${(3.8 + (i % 4) * 0.9).toFixed(1)}s;"></i>`).join("");
  return `<style>
    .dn-snow-list{position:relative;overflow:hidden;background:linear-gradient(145deg,rgba(14,116,144,.34),rgba(30,58,138,.48));border:1.5px solid rgba(125,211,252,.55);border-radius:14px;padding:10px;margin-top:8px;}
    .dn-snow-list > b{position:relative;z-index:2;display:block;color:#e0f2fe;font-size:13px;margin-bottom:8px;}
    .dn-snow-list > div{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:6px;}
    .dn-snow-fx{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden;}
    .dn-snow-fx i{position:absolute;top:-10px;width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 0 6px rgba(186,230,253,.9);animation:dnSnowFall linear infinite;}
    @keyframes dnSnowFall{to{transform:translateY(220px) translateX(12px);opacity:0;}}
    .dn-snow-chip{background:rgba(14,165,233,.24)!important;border:1.5px solid rgba(125,211,252,.65)!important;color:#f0f9ff!important;font-weight:700;transition:all .15s;}
    .dn-snow-chip.fokus{background:#0284c7!important;border-color:#e0f2fe!important;color:#fff!important;box-shadow:0 0 12px rgba(56,189,248,.75);transform:translateY(-1px);}
    .dn-snow-chip.di{background:rgba(16,185,129,.28)!important;border-color:#6ee7b7!important;}
    .dn-pr-m.fokus{transform:translate(-50%,-50%) scale(1.22)!important;z-index:9!important;filter:drop-shadow(0 0 10px #38bdf8);}
    .dn-rt-konfirm{position:relative;z-index:3;margin-top:8px;padding:9px 12px;border-radius:10px;background:rgba(15,23,42,.92);border:1.5px solid #38bdf8;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;color:#fff;font-size:13px;}
  </style>
  <div class="dn-pr-tab" role="tablist"><button type="button" role="tab" id="dn-pr-t-tokyo" class="on" data-p="tokyo">🗼 Tokyo</button><button type="button" role="tab" id="dn-pr-t-jepang" data-p="jepang">🗾 Jepang</button></div>
    <div class="dn-pr-w"><div class="dn-jp" id="dn-jp" tabindex="0" aria-label="Peta, cubit atau pakai tombol + untuk memperbesar">
      <div class="dn-pr-p" data-p="tokyo" data-r="${t.w / t.h}" style="aspect-ratio:${t.w} / ${t.h};background-image:url('${ASET}${t.src}')">${tanda}</div>
      <div class="dn-pr-p" data-p="jepang" data-r="${j.w / j.h}" hidden style="aspect-ratio:${j.w} / ${j.h};background-image:url('${ASET}${j.src}')">${keTokyo}${segera}</div>
    </div>${TOMBOL_ZOOM}</div>
    <p class="dn-rt-ket">Ketuk <b>1×</b> daftar daerah di bawah untuk mengarahkan peta ke sana, ketuk <b>2×</b> untuk konfirmasi pindah.</p>
    <div class="dn-snow-list"><div class="dn-snow-fx" aria-hidden="true">${salju}</div><b>❄️ Tokyo · Daftar Daerah (1× lihat peta · 2× pindah)</b><div>${bus}</div><div id="dn-rt-konfirm"></div></div>`;
}

/** tombol zoom untuk peta mana saja (dipasang oleh pasangZoom) */
export const TOMBOL_ZOOM = `<div class="dn-zm"><button type="button" data-z="+" aria-label="Perbesar peta">+</button><button type="button" data-z="-" aria-label="Perkecil peta">−</button><button type="button" data-z="0" aria-label="Lihat seluruh peta">⤢</button></div>`;

/** sesudah peta dipasang: tab Tokyo/Jepang, peta mulai utuh satu layar lalu bisa diperbesar */
export function pasangGeser(kini) {
  const el = document.getElementById("dn-jp"); if (!el) return;
  const aktif = () => el.querySelector(".dn-pr-p:not([hidden])");
  const zm = pasangZoom(el, aktif, el.parentElement.querySelector(".dn-zm"), (z, lebar) => {
    const k = lebar / PETA[aktif().dataset.p].w;   // skala piksel gambar asli
    el.style.setProperty("--mk", Math.max(.5, Math.min(1, k / 1.25)).toFixed(2));
    el.classList.toggle("jauh", k < 1.25);   // terlalu kecil: nama tempat disembunyikan supaya tidak bertumpuk
    if (k >= 1.25) el.querySelectorAll(".pilih").forEach(m => m.classList.remove("pilih"));
  });
  const buka = (p) => {
    document.querySelectorAll(".dn-pr-tab button").forEach(b => { const on = b.dataset.p === p; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    el.querySelectorAll(".dn-pr-p").forEach(d => { d.hidden = d.dataset.p !== p; });
    zm.atur(1);
  };
  document.querySelectorAll(".dn-pr-tab button").forEach(b => { b.onclick = () => buka(b.dataset.p); });
  buka("tokyo");
  /* peta kecil: ketukan pertama memunculkan nama tempat, ketukan kedua baru naik ke sana */
  el.addEventListener("click", (e) => {
    const m = e.target.closest(".dn-pr-m"); if (e.defaultPrevented || !m || !el.classList.contains("jauh") || m.classList.contains("di") || m.classList.contains("pilih")) return;
    e.stopPropagation(); e.preventDefault();
    el.querySelectorAll(".pilih").forEach(x => x.classList.remove("pilih")); m.classList.add("pilih");
  }, true);

  /* daftar daerah biru bersalju: tap 1x = geser & zoom peta ke daerah itu, tap 2x = muncul konfirmasi pindah */
  let fokusId = null;
  document.querySelectorAll(".dn-snow-chip[data-id]").forEach(btn => {
    if (btn.classList.contains("di")) return;
    btn.onclick = () => {
      const id = btn.dataset.id, nama = btn.dataset.n || id;
      const fx = +btn.dataset.x, fy = +btn.dataset.y;
      if (fokusId === id) {
        const box = document.getElementById("dn-rt-konfirm");
        if (box) {
          box.innerHTML = `<div class="dn-rt-konfirm"><span>🚀 Pindah ke <b>${esc(nama)}</b>?</span><span style="display:flex;gap:6px;"><button type="button" class="btn sm" id="dn-rt-ya">Ya, pindah</button><button type="button" class="btn sm ghost" id="dn-rt-batal">Batal</button></span></div>`;
          box.querySelector("#dn-rt-ya").onclick = () => { window.DN?.naik?.(id); };
          box.querySelector("#dn-rt-batal").onclick = () => { box.innerHTML = ""; fokusId = null; };
        }
        return;
      }
      fokusId = id;
      const kc = document.getElementById("dn-rt-konfirm"); if (kc) kc.innerHTML = "";
      buka("tokyo");
      document.querySelectorAll(".dn-snow-chip").forEach(c => c.classList.toggle("fokus", c.dataset.id === id));
      document.querySelectorAll(".dn-pr-m").forEach(m => m.classList.toggle("fokus", m.dataset.id === id));
      zm.atur(2.1);
      const p = aktif();
      if (p) {
        el.scrollTo({
          left: Math.max(0, fx * p.offsetWidth - el.clientWidth / 2),
          top: Math.max(0, fy * p.offsetHeight - el.clientHeight / 2),
          behavior: "smooth"
        });
      }
    };
  });
}

/** zoom peta: box = wadah yang bisa digulir, isi() = gambar peta (punya data-r = lebar/tinggi dan aspect-ratio).
 *  z = 1 berarti seluruh peta pas satu layar; perbesar dengan cubit dua jari, roda mouse / trackpad, atau tombol.
 *  Geser dengan jari (bawaan browser) atau tarik dengan mouse. Ujung geseran/cubitan tidak dihitung sebagai ketukan. */
export function pasangZoom(box, isi, tombol, saatZoom, maks = 5, boleh = () => true) {
  let z = 1, gerak = 0;
  const ambil = typeof isi === "function" ? isi : () => isi;
  const pas = () => Math.min(box.clientWidth, box.clientHeight * +ambil().dataset.r);
  const atur = (nz, cx = box.clientWidth / 2, cy = box.clientHeight / 2) => {
    const p = ambil(); if (!p || !box.isConnected || !boleh()) return;
    nz = Math.max(1, Math.min(maks, nz));
    const k = box.getBoundingClientRect(), b = p.getBoundingClientRect();
    const fx = b.width ? (k.left + cx - b.left) / b.width : .5, fy = b.height ? (k.top + cy - b.top) / b.height : .5;   // titik di bawah jari/kursor tetap di tempatnya
    z = nz; const lebar = pas() * z; p.style.width = lebar + "px";
    const b2 = p.getBoundingClientRect();
    box.scrollLeft += b2.left + fx * b2.width - (k.left + cx); box.scrollTop += b2.top + fy * b2.height - (k.top + cy);
    saatZoom?.(z, lebar);
  };
  const xy = (e) => { const k = box.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; };
  box.addEventListener("wheel", (e) => { if (!boleh()) return; e.preventDefault(); atur(z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), ...xy(e)); }, { passive: false });
  let cubit = null;
  const dua = (t) => { const [a, b] = t; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }; };
  box.addEventListener("touchstart", (e) => { if (e.touches.length === 2 && boleh()) { const c = dua(e.touches); cubit = { d: c.d, z }; } }, { passive: true });
  box.addEventListener("touchmove", (e) => {
    if (!cubit || e.touches.length !== 2) return;
    e.preventDefault(); gerak = performance.now();
    const c = dua(e.touches); atur(cubit.z * c.d / cubit.d, ...xy(c));
  }, { passive: false });
  box.addEventListener("touchend", (e) => { if (e.touches.length < 2) cubit = null; });
  box.addEventListener("gesturestart", (e) => { if (boleh()) e.preventDefault(); });   // iPhone: jangan perbesar seluruh halaman
  let tarik = null;
  box.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button === 0 && boleh()) tarik = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop, jalan: false }; });
  box.addEventListener("pointermove", (e) => {
    if (!tarik) return; const dx = e.clientX - tarik.x, dy = e.clientY - tarik.y;
    if (!tarik.jalan && Math.hypot(dx, dy) < 6) return;
    tarik.jalan = true; gerak = performance.now(); box.classList.add("tarik"); box.scrollLeft = tarik.l - dx; box.scrollTop = tarik.t - dy;
  });
  const lepas = () => { tarik = null; box.classList.remove("tarik"); };
  box.addEventListener("pointerup", lepas); box.addEventListener("pointerleave", lepas);
  box.addEventListener("click", (e) => { if (boleh() && performance.now() - gerak < 350 && !e.target.closest(".dn-zm")) { e.stopPropagation(); e.preventDefault(); } }, true);   // ujung geseran bukan ketukan
  tombol?.querySelectorAll("button").forEach(b => { b.onclick = (e) => { e.stopPropagation(); const d = b.dataset.z; atur(d === "0" ? 1 : z * (d === "+" ? 1.6 : 1 / 1.6)); }; });
  const ubah = () => { if (!box.isConnected) return removeEventListener("resize", ubah); if (ambil()?.offsetParent && boleh()) atur(z); };
  addEventListener("resize", ubah);
  return { atur, z: () => z };
}

/** semua id peta yang bisa dituju dari peta rute (kota di luar Tokyo belum dibuka) */
export const ID_RUTE = new Set(TOKYO.map(s => s[0]));

/* tes kecil: id unik, dan penanda Tokyo tidak saling menimpa (penanda ±130×70 px sesudah diperbesar) */
export const _uji = () => {
  const ids = TOKYO.map(s => s[0]), s = PETA.tokyo.s;
  const tabrak = TOKYO.some(([, , , x, y], i) => TOKYO.some(([, , , u, v], k) => k > i && Math.abs(x - u) * s < 130 && Math.abs(y - v) * s < 70));
  return new Set(ids).size === ids.length && !tabrak;
};
