/* DUNIA — peta rute: peta bergambar (aset dari Radit) yang bisa digeser, dua lembar:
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
    ? `<span class="dn-pr-m di" style="${pos("tokyo", x, y)}"><i>${ikon(i)}</i><span>${esc(n)}</span><small>kamu di sini</small></span>`
    : `<button type="button" class="dn-pr-m" style="${pos("tokyo", x, y)}" onclick="DN.naik('${id}')" aria-label="Pergi ke ${esc(n)}"><i>${ikon(i)}</i><span>${esc(n)}</span></button>`).join("");
  const segera = SEGERA.map(([n, i, x, y, l]) => `<span class="dn-pr-m segera l-${l}" style="${pos("jepang", x, y)}" title="${esc(n)}: segera hadir"><i>${ikon(i)}</i><span>${esc(n)}<small>segera hadir</small></span></span>`).join("");
  const keTokyo = `<button type="button" class="dn-pr-m l-r tokyo" style="${pos("jepang", ...TOKYO_DI_JEPANG)}" onclick="document.getElementById('dn-pr-t-tokyo').click()"><i>${ikon("tokyo-tower")}</i><span>Tokyo<small>buka peta Tokyo</small></span></button>`;
  const bus = TOKYO.filter(([id]) => ada(id)).map(([id, n]) => id === kini ? `<span class="dn-rt-c di">${esc(n)}</span>` : `<button type="button" class="dn-rt-c" onclick="DN.naik('${id}')">${esc(n)}</button>`).join("");
  return `<div class="dn-pr-tab" role="tablist"><button type="button" role="tab" id="dn-pr-t-tokyo" class="on" data-p="tokyo">🗼 Tokyo</button><button type="button" role="tab" id="dn-pr-t-jepang" data-p="jepang">🗾 Jepang</button></div>
    <div class="dn-jp" id="dn-jp" tabindex="0" aria-label="Peta, geser untuk melihat semua tempat">
      <div class="dn-pr-p" data-p="tokyo" style="width:${t.w * t.s}px;height:${t.h * t.s}px;background-image:url('${ASET}${t.src}')">${tanda}</div>
      <div class="dn-pr-p" data-p="jepang" hidden style="width:${j.w * j.s}px;height:${j.h * j.s}px;background-image:url('${ASET}${j.src}')">${keTokyo}${segera}</div>
    </div>
    <p class="dn-rt-ket">Geser peta untuk melihat semua tempat, lalu ketuk tempat tujuanmu. Kota di luar Tokyo segera hadir.</p>
    <div class="dn-rt-semua"><b>🚌 Bus kota Shirose · berhenti di semua tempat</b><div>${bus}</div></div>`;
}

/** sesudah peta dipasang: tab Tokyo/Jepang, geser dengan mouse (sentuh & roda sudah bawaan), dan langsung menengok ke tempat pemain */
export function pasangGeser(kini) {
  const el = document.getElementById("dn-jp"); if (!el) return;
  const tengah = (p, x, y) => { el.scrollLeft = x * PETA[p].s - el.clientWidth / 2; el.scrollTop = y * PETA[p].s - el.clientHeight / 2; };
  const buka = (p) => {
    document.querySelectorAll(".dn-pr-tab button").forEach(b => { const on = b.dataset.p === p; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    el.querySelectorAll(".dn-pr-p").forEach(d => { d.hidden = d.dataset.p !== p; });
    const t = TOKYO.find(r => r[0] === kini);
    if (p === "tokyo") tengah(p, t ? t[3] : 515, t ? t[4] : 300); else tengah(p, 640, 560);
  };
  document.querySelectorAll(".dn-pr-tab button").forEach(b => { b.onclick = () => buka(b.dataset.p); });
  buka("tokyo");
  let tarik = null, geser = false;
  el.onpointerdown = (e) => { if (e.pointerType !== "mouse") return; tarik = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop }; geser = false; };
  el.onpointermove = (e) => { if (!tarik) return; const dx = e.clientX - tarik.x, dy = e.clientY - tarik.y; if (!geser && Math.hypot(dx, dy) < 6) return; geser = true; el.classList.add("tarik"); el.scrollLeft = tarik.l - dx; el.scrollTop = tarik.t - dy; };
  const lepas = () => { tarik = null; el.classList.remove("tarik"); };
  el.onpointerup = el.onpointerleave = lepas;
  el.addEventListener("click", (e) => { if (geser) { e.stopPropagation(); e.preventDefault(); geser = false; } }, true);   // ujung geseran bukan ketukan
}

/** semua id peta yang bisa dituju dari peta rute (kota di luar Tokyo belum dibuka) */
export const ID_RUTE = new Set(TOKYO.map(s => s[0]));

/* tes kecil: id unik, dan penanda Tokyo tidak saling menimpa (penanda ±130×70 px sesudah diperbesar) */
export const _uji = () => {
  const ids = TOKYO.map(s => s[0]), s = PETA.tokyo.s;
  const tabrak = TOKYO.some(([, , , x, y], i) => TOKYO.some(([, , , u, v], k) => k > i && Math.abs(x - u) * s < 130 && Math.abs(y - v) * s < 70));
  return new Set(ids).size === ids.length && !tabrak;
};
