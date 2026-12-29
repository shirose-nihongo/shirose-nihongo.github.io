/* DUNIA — pemandangan dari dek Tokyo Tower: panorama 360° Shirose Tokyo (gambar: tools/dunia-kyoto/pemandangan.py) berisi semua tempat Tokyo,
 * dijejer menurut arah sebenarnya dari menara. Seret kiri-kanan (berputar terus), cubit / roda / tombol untuk zoom kecil.
 * Ketuk satu tempat = nama tempat + あそこに◯◯が見えます。 Dibuka dengan DN.pemandangan() dari jendela dek. */
import { furi } from "./dunia-label.js?v=20261229gb1";

const ASET = "./assets/dunia/pemandangan/kota-";
const RASIO = 7168 / 1152;   // lebar / tinggi gambar panorama
const CAKRAWALA = 40;   // % tinggi
/* dari pemandangan.py: [id, x, y, lebar, tinggi] dalam persen gambar, urut dari jauh ke dekat */
const KOTAK = [["fuji",49.12,18.58,15.35,21.7],["kamakura",52.82,36.55,5.05,13.72],["yokohama",48.34,38.54,5.57,15.19],["haneda",46.28,42.71,6.28,17.1],["taman1",35.67,43.49,6.39,17.36],["pelabuhan",40.71,46.35,6.82,18.58],["ikebukuro",70.13,47.22,6.95,18.92],["sekolah",75.27,48.18,7.07,19.27],["skytree",29.1,49.05,7.2,19.62],["asakusa",22.99,50.26,7.35,20.05],["sudou",80.68,51.39,7.49,20.4],["kerajaan",91.38,52.43,7.63,20.75],["nezu",85.8,53.65,7.78,21.18],["ueno",14.87,54.69,7.92,21.61],["ameyoko",9.01,56.16,8.11,22.05],["yushima",-3.27,57.55,8.27,22.57],["shinjuku",67.46,59.2,8.47,23.09],["akihabara",20.58,60.42,8.62,23.52],["ochanomizu",2.61,61.89,8.78,23.87],["odaiba",42.21,63.45,8.96,24.39],["harajuku",60.19,65.02,9.14,24.91],["shibuya",52.76,66.32,9.28,25.26],["otemachi",24.07,68.92,9.57,26.04],["tsukiji",31.64,72.05,9.92,27.0]];
const ANGIN = { "北": 81.71, "東": 37.92, "南": 50.09, "西": 57.76 };
const ARAH = {"sudou":[10,7.5],"nezu":[11,7.0],"kerajaan":[12,7.3],"yushima":[21,5.8],"ochanomizu":[22,4.8],"ameyoko":[25,6.3],"ueno":[25,6.8],"akihabara":[29,5.1],"asakusa":[37,7.8],"otemachi":[38,3.2],"skytree":[46,8.2],"tsukiji":[71,2.4],"taman1":[103,12.5],"pelabuhan":[125,8.6],"odaiba":[142,4.4],"haneda":[166,12.5],"yokohama":[202,25.7],"kamakura":[205,41.7],"shibuya":[269,4.0],"harajuku":[288,4.1],"shinjuku":[310,5.3],"ikebukuro":[338,8.5],"sekolah":[349,8.3],"fuji":[250,98]};   // [sudut kompas, km]
/* [nama Jepang (furigana dalam []), romaji, nama Indonesia] */
export const NAMA = {
  ikebukuro: ["池袋[いけぶくろ]", "Ikebukuro", "Ikebukuro"], sudou: ["須藤公園[すどうこうえん]", "Sudō Kōen", "Taman Sudou"], sekolah: ["シロセの学校[がっこう]", "Shirose no gakkō", "Sekolah Shirose"],
  kerajaan: ["千駄木[せんだぎ]", "Sendagi", "Sendagi, rumahmu"], nezu: ["根津[ねづ]", "Nezu", "Nezu"], ueno: ["上野[うえの]", "Ueno", "Ueno"], asakusa: ["浅草[あさくさ]", "Asakusa", "Asakusa"],
  yushima: ["湯島[ゆしま]", "Yushima", "Yushima"], ameyoko: ["アメ横[よこ]", "Ameyoko", "Pasar Ameyoko"], skytree: ["スカイツリー", "Sukaitsurī", "Tokyo Skytree"],
  ochanomizu: ["新御茶ノ水[しんおちゃのみず]", "Shin-Ochanomizu", "Shin-Ochanomizu"], akihabara: ["秋葉原[あきはばら]", "Akihabara", "Akihabara"], otemachi: ["大手町[おおてまち]", "Ōtemachi", "Otemachi, dekat Stasiun Tokyo"],
  shinjuku: ["新宿[しんじゅく]", "Shinjuku", "Shinjuku"], harajuku: ["原宿[はらじゅく]", "Harajuku", "Harajuku"], shibuya: ["渋谷[しぶや]", "Shibuya", "Shibuya"], tsukiji: ["築地[つきじ]", "Tsukiji", "Pasar Tsukiji"],
  taman1: ["舞浜[まいはま]", "Maihama", "Maihama, Taman Shirose"], odaiba: ["お台場[だいば]", "Odaiba", "Odaiba"], pelabuhan: ["シロセの港[みなと]", "Shirose no minato", "Pelabuhan SSW"],
  haneda: ["羽田空港[はねだくうこう]", "Haneda Kūkō", "Bandara Haneda"], kamakura: ["鎌倉[かまくら]", "Kamakura", "Kamakura"], yokohama: ["横浜[よこはま]", "Yokohama", "Yokohama"], fuji: ["富士山[ふじさん]", "Fujisan", "Gunung Fuji"],
};
const MATA = [["北[きた]", "utara"], ["北東[ほくとう]", "timur laut"], ["東[ひがし]", "timur"], ["南東[なんとう]", "tenggara"], ["南[みなみ]", "selatan"], ["南西[なんせい]", "barat daya"], ["西[にし]", "barat"], ["北西[ほくせい]", "barat laut"]];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const baca = (jp) => jp.replace(/([\u4e00-\u9fff々]+)\[([^\]]+)\]/g, "$2");   // hanya kana, untuk suara

/** kalimat untuk satu tempat: [jepang (furigana), romaji, arti, arah jp, arah id, km] */
export function kalimat(id) {
  const [jp, ro, nama] = NAMA[id], [sudut, km] = ARAH[id], jauh = km > 20, [mj, mi] = MATA[Math.round(sudut / 45) % 8];
  return jauh ? [`遠[とお]くに${jp}が見[み]えます。`, `Tōku ni ${ro} ga miemasu.`, `Jauh di sana kelihatan ${nama}.`, mj, mi, km]
    : [`あそこに${jp}が見[み]えます。`, `Asoko ni ${ro} ga miemasu.`, `Di sana kelihatan ${nama}.`, mj, mi, km];
}

/** tempat di titik (u, v) persen gambar; yang paling dekat (digambar terakhir) menang, tepi yang pudar tidak dihitung */
export function kena(u, v) {
  for (let i = KOTAK.length - 1; i >= 0; i--) {
    const [id, x, y, w, h] = KOTAK[i], rx = ((u - x) % 100 + 100) % 100;
    if (rx > w * .12 && rx < w * .88 && v > y + h * .12 && v < y + h * .92) return id;
  }
  return null;
}

const CSS = `.dn-pdg-buka .dn-stage{visibility:hidden}
.dn-pdg{position:absolute;inset:0;z-index:8000;overflow:hidden;background:#cfd8e0;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
.dn-pdg.malam{background:#141834}
.dn-pdg-jalur{position:absolute;left:0;top:0;background-repeat:repeat-x;background-size:auto 100%;will-change:transform;cursor:grab}
.dn-pdg.tarik .dn-pdg-jalur{cursor:grabbing}
.dn-pdg-pin{position:absolute;transform:translate(-50%,-100%);padding:3px 9px 4px;border:1px solid rgba(255,255,255,.75);border-radius:999px;background:rgba(14,20,40,.62);color:#fff;font-family:inherit;font-size:12px;font-weight:600;line-height:1.2;white-space:nowrap;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)}
.dn-pdg-pin::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:12px;background:rgba(255,255,255,.8)}
.dn-pdg-pin.pilih{background:#c8102e;border-color:#ffd27a;z-index:2;transform:translate(-50%,-100%) scale(1.12)}
.dn-pdg-angin{position:absolute;transform:translate(-50%,-50%);font-family:inherit;font-size:15px;font-weight:700;line-height:1;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.6);pointer-events:none;opacity:.85}
.dn-pdg-bingkai{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(150,20,30,.9),rgba(150,20,30,.9)) top/100% 10px no-repeat,linear-gradient(transparent 82%,rgba(20,10,10,.28)),repeating-linear-gradient(90deg,transparent 0 calc(33.3% - 5px),rgba(235,235,235,.75) calc(33.3% - 5px) 33.3%)}
.dn-pdg-kop{position:absolute;left:max(14px,env(safe-area-inset-left));top:calc(env(safe-area-inset-top) + 18px);margin:0;font-size:13px;letter-spacing:.06em;text-shadow:0 1px 6px rgba(0,0,0,.7);pointer-events:none}
.dn-pdg-kop small{display:block;opacity:.85;font-size:11px;letter-spacing:0}
.dn-pdg-tbl{position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(env(safe-area-inset-top) + 16px);display:flex;gap:8px}
.dn-pdg-tbl button,.dn-pdg-info button{min-width:44px;height:44px;border:1px solid rgba(255,255,255,.6);border-radius:22px;background:rgba(10,12,24,.55);color:#fff;font:inherit;font-size:18px;cursor:pointer}
.dn-pdg button:focus-visible{outline:2px solid #ffd27a;outline-offset:2px}
.dn-pdg-info{position:absolute;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));bottom:calc(env(safe-area-inset-bottom) + 14px);max-width:460px;padding:12px 16px;border-left:3px solid #ffd27a;border-radius:6px;background:rgba(10,12,24,.78);text-shadow:none}
.dn-pdg-info:empty{display:none}
.dn-pdg-info b{display:block;font-size:clamp(19px,4.4vw,26px);font-weight:600;line-height:1.7}
.dn-pdg-info rt{font-size:.45em}
.dn-pdg-info i{display:block;font-style:normal;font-size:13px;opacity:.9}
.dn-pdg-info span{display:block;font-size:14px;margin-top:2px}
.dn-pdg-info small{display:block;font-size:12px;opacity:.75;margin:4px 0 8px}
.dn-pdg-info em{font-style:normal}
.dn-pdg-info button{height:38px;font-size:14px;padding:0 14px;margin-right:6px}
@media (prefers-reduced-motion:reduce){.dn-pdg-pin.pilih{transform:translate(-50%,-100%)}}`;

export function pasangPemandangan(DN, { root, W, SCENES, suasana, hemat }) {
  let P = null;   // keadaan panorama yang sedang terbuka
  const pelan = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function gambar() {   // ukuran & posisi jalur: tiga salinan panorama berjejer supaya bisa berputar terus
    const { el, jalur } = P, tinggi = el.clientHeight * P.z, lebar = tinggi * RASIO;
    P.off = ((P.off % lebar) + lebar) % lebar; P.oy = Math.max(0, Math.min(tinggi - el.clientHeight, P.oy));
    jalur.style.width = lebar * 3 + "px"; jalur.style.height = tinggi + "px";
    jalur.style.transform = `translate3d(${-(lebar + P.off)}px,${-P.oy}px,0)`;
    P.lebar = lebar; P.tinggi = tinggi;
  }
  function zoom(nz, cx = P.el.clientWidth / 2, cy = P.el.clientHeight / 2) {   // titik di bawah jari tetap di tempatnya
    nz = Math.max(1, Math.min(2.5, nz)); const u = (P.off + cx) / P.lebar, v = (P.oy + cy) / P.tinggi;
    P.z = nz; gambar(); P.off = u * P.lebar - cx; P.oy = v * P.tinggi - cy; gambar();
  }
  function pilih(id) {
    if (!id || !NAMA[id]) return;
    const [jp, ro, arti, mj, mi, km] = kalimat(id), info = P.el.querySelector(".dn-pdg-info");
    P.el.querySelectorAll(".dn-pdg-pin").forEach(p => p.classList.toggle("pilih", p.dataset.id === id));
    info.innerHTML = `<b lang="ja">${furi(jp)}</b><i>${esc(ro)}</i><span>${esc(arti)}</span><small><em lang="ja">${furi(mj + "の方[ほう]")}</em> · arah ${esc(mi)}, ±${km} km dari Tokyo Tower</small>
      <button onclick="DN.suaraPemandangan('${id}')" aria-label="Dengarkan">🔊</button>${SCENES[id] && id !== "fuji" ? `<button onclick="DN.kePemandangan('${id}')">Pergi ke sana ›</button>` : ""}`;
  }
  function ketuk(cx, cy) {
    const u = (P.off + cx) / P.lebar * 100, v = (P.oy + cy) / P.tinggi * 100;
    pilih(kena(((u % 100) + 100) % 100, v));
  }
  function mulaiPutar() {   // berputar pelan sendiri sampai disentuh
    let akhir = 0;
    const jalan = (t) => { if (!P || P.diam) return; if (akhir) { P.off += Math.min(50, t - akhir) * .012 * (P.lebar / 4000); gambar(); } akhir = t; P.raf = requestAnimationFrame(jalan); };
    if (!pelan()) P.raf = requestAnimationFrame(jalan);
  }
  function luncur(vx) {   // lemparan: masih meluncur sebentar sesudah dilepas
    const a = P; cancelAnimationFrame(a.raf);
    const jalan = () => { if (P !== a || Math.abs(vx) < .3) return; P.off -= vx; vx *= .93; gambar(); a.raf = requestAnimationFrame(jalan); };
    if (!pelan()) a.raf = requestAnimationFrame(jalan);
  }
  function pasangGerak(el) {
    const jari = new Map();
    let awal = null, cubit = null, vx = 0, tLalu = 0;
    const xy = (e) => { const k = el.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; };
    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".dn-pdg-tbl, .dn-pdg-info")) return;
      P.diam = true; cancelAnimationFrame(P.raf); el.setPointerCapture?.(e.pointerId);
      jari.set(e.pointerId, xy(e));
      if (jari.size === 1) { awal = { pin: e.target.closest(".dn-pdg-pin")?.dataset.id, t: performance.now(), geser: 0 }; vx = 0; tLalu = performance.now(); el.classList.add("tarik"); }
      if (jari.size === 2) { const [a, b] = [...jari.values()]; cubit = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: P.z }; }
    });
    el.addEventListener("pointermove", (e) => {
      if (!jari.has(e.pointerId)) return;
      const lama = jari.get(e.pointerId), baru = xy(e); jari.set(e.pointerId, baru);
      if (jari.size === 2 && cubit) {
        const [a, b] = [...jari.values()]; if (awal) awal.geser = 99;
        zoom(cubit.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / cubit.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return;
      }
      const dx = baru[0] - lama[0], dy = baru[1] - lama[1], kini = performance.now();
      P.off -= dx; P.oy -= dy; gambar();
      if (awal) awal.geser += Math.abs(dx) + Math.abs(dy);
      vx = dx / Math.max(8, kini - tLalu) * 16; tLalu = kini;
    });
    const lepas = (e) => {
      if (!jari.delete(e.pointerId)) return;
      if (jari.size < 2) cubit = null;
      if (jari.size) return;
      el.classList.remove("tarik");
      if (awal && awal.geser < 8 && performance.now() - awal.t < 600) awal.pin ? pilih(awal.pin) : ketuk(...xy(e));
      else if (performance.now() - tLalu < 80) luncur(vx);
      awal = null;
    };
    el.addEventListener("pointerup", lepas); el.addEventListener("pointercancel", lepas);
    el.addEventListener("wheel", (e) => {
      e.preventDefault(); P.diam = true;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { P.off += e.deltaX || e.deltaY; gambar(); }   // geser trackpad ke samping
      else zoom(P.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), ...xy(e));
    }, { passive: false });
    el.addEventListener("gesturestart", (e) => e.preventDefault());   // iPhone: jangan perbesar seluruh halaman
  }

  DN.pemandangan = () => {
    const r = root(); if (!r || P) return;
    DN.tutupDlg(); const w = W(); if (w) { w.dialog = "pemandangan"; w.jalur = null; w.keys = {}; }
    if (!document.getElementById("dn-pdg-css")) document.head.insertAdjacentHTML("beforeend", `<style id="dn-pdg-css">${CSS}</style>`);
    const malam = suasana().endsWith("-malam"), src = ASET + (malam ? "malam" : "siang") + (hemat() ? "-kecil" : "") + ".webp?v=1";
    const salin = (k) => KOTAK.filter(([id]) => NAMA[id]).map(([id, x, y, w, h]) => `<button type="button" class="dn-pdg-pin" data-id="${id}" ${k === 1 ? "" : 'tabindex="-1" aria-hidden="true"'} style="left:${((k + (x + w / 2) / 100) / 3 * 100).toFixed(3)}%;top:${(y + h * .22).toFixed(2)}%">${esc(NAMA[id][2].split(",")[0])}</button>`).join("")
      + Object.entries(ANGIN).map(([m, x]) => `<i class="dn-pdg-angin" lang="ja" style="left:${((k + x / 100) / 3 * 100).toFixed(3)}%;top:${CAKRAWALA - 4}%">${m}</i>`).join("");
    r.insertAdjacentHTML("beforeend", `<div class="dn-pdg${malam ? " malam" : ""}" id="dn-pdg" role="dialog" aria-label="Pemandangan kota dari Tokyo Tower">
      <div class="dn-pdg-jalur" style="background-image:url('${src}')">${[0, 1, 2].map(salin).join("")}</div>
      <div class="dn-pdg-bingkai" aria-hidden="true"></div>
      <p class="dn-pdg-kop" lang="ja">${furi("展望台[てんぼうだい]からの景色[けしき]")}<small>Seret untuk melihat sekeliling · ketuk tempat untuk namanya</small></p>
      <div class="dn-pdg-tbl"><button onclick="DN.zoomPemandangan(1.4)" aria-label="Perbesar">+</button><button onclick="DN.zoomPemandangan(1 / 1.4)" aria-label="Perkecil">−</button><button onclick="DN.tutupPemandangan()" aria-label="Tutup">✕</button></div>
      <div class="dn-pdg-info" aria-live="polite"></div></div>`);
    const el = document.getElementById("dn-pdg");
    P = { el, jalur: el.querySelector(".dn-pdg-jalur"), z: 1, off: 0, oy: 0, diam: false };
    gambar(); P.off = ANGIN["北"] / 100 * P.lebar - el.clientWidth / 2; gambar();   // mulai menghadap utara (Ueno, Asakusa, Skytree)
    P.jalur.addEventListener("click", (e) => { const p = e.target.closest(".dn-pdg-pin"); if (p && !e.detail) { P.diam = true; cancelAnimationFrame(P.raf); pilih(p.dataset.id); } });   // keyboard (Enter/Spasi); sentuhan ditangani pointerup
    pasangGerak(el); mulaiPutar();
    P.kd = (e) => {
      const f = { Escape: () => DN.tutupPemandangan(), ArrowLeft: () => { P.off -= el.clientWidth * .2; }, ArrowRight: () => { P.off += el.clientWidth * .2; }, "+": () => zoom(P.z * 1.4), "-": () => zoom(P.z / 1.4) }[e.key];
      if (!f) return; e.preventDefault(); e.stopImmediatePropagation(); P.diam = true; f(); if (P) gambar();   // jangan sampai tombol panah menggerakkan karakter
    };
    document.addEventListener("keydown", P.kd, true);
    P.ubah = () => P && gambar(); addEventListener("resize", P.ubah);
    r.classList.add("dn-pdg-buka");
    el.querySelector(".dn-pdg-tbl button:last-child").focus({ preventScroll: true });
  };
  DN.zoomPemandangan = (k) => { if (P) { P.diam = true; zoom(P.z * k); } };
  DN.suaraPemandangan = (id) => { if (NAMA[id]) window.speakJP?.(baca(kalimat(id)[0])); };
  DN.kePemandangan = (id) => { if (!SCENES[id]) return; DN.tutupPemandangan(); DN.pergi(id); };
  DN.tutupPemandangan = () => {
    if (!P) return; const p = P; P = null;
    cancelAnimationFrame(p.raf); document.removeEventListener("keydown", p.kd, true); removeEventListener("resize", p.ubah);
    p.el.remove(); root()?.classList.remove("dn-pdg-buka");
    const w = W(); if (w && w.dialog === "pemandangan") w.dialog = null;
  };
}

/* tes kecil: semua tempat punya nama & arah, ketukan di tengah kotak mengenai tempatnya (atau yang menutupinya), mata angin berurutan */
export const _uji = () => {
  const lengkap = KOTAK.every(([id]) => NAMA[id] && ARAH[id]);
  const tengah = KOTAK.filter(([id, x, y, w, h]) => kena(((x + w / 2) % 100 + 100) % 100, y + h * .6) === id).length;
  const a = ["北", "東", "南", "西"].map(m => ANGIN[m]), urut = a.filter((x, i) => x < a[(i + 3) % 4]).length === 1;   // searah jarum jam: tepat satu kali lompat dari 100% ke 0%
  return { lengkap, tengah, jumlah: KOTAK.length, urut, ok: lengkap && tengah >= KOTAK.length * .6 && urut };
};
