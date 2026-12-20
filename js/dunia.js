/* =====================================================================
 * DUNIA — Kerajaan Shirose: peta datar dari atas, jalan ke bangunan, masuk = pindah "dunia" (ruangan dalam).
 * Karakter : chibi dari sistem karakter repo. Gambar: ./assets/dunia/*.webp
 * Kontrol  : ketuk tempat di peta untuk berjalan, atau tombol panah/WASD. Dekat pintu/NPC muncul tombol aksi.
 * Route    : #dunia
 * ===================================================================== */
import { charSvg } from "./chibi.js";   // proporsi normal (kepala kecil) + baju & aksesori yang dipakai
import { terhalang, carijalan, bebas, GRID } from "./dunia-rintangan.js?v=20261220c";   // rintangan: bangunan/pohon/sungai tidak bisa ditembus
import { PETA, blokir } from "./dunia-peta.js?v=20261220c";
import { gambar } from "./dunia-gambar.js?v=20261220c";
const W5 = (n) => "npc-" + n, B5 = (n) => "bos-" + n;
const WARGA_KOTA = ["guru", "juru-masak", "pandai-besi", "penata-rias", "pendeta", "penjaga-buku", "penjahit", "guru", "juru-masak", "penjahit", "pandai-besi", "penata-rias", "pendeta", "penjaga-buku"].map(W5);
const WARGA_DESA = ["guru", "juru-masak", "penjahit", "penjaga-buku", "pendeta", "penata-rias", "pandai-besi", "guru", "juru-masak", "penjahit", "pendeta"].map(W5);
const WARGA_ONI = ["oni", "oni", "oni", "tengu", "tengu", "golem", "slime", "slime", "samurai"].map(B5);

const S = () => window.__SHIROSE_STATE || window.state || {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IMG = (n) => `./assets/dunia/${n}.webp`;

/* Koordinat dalam persen gambar (x kanan, y bawah). Tempat pintu diperkirakan dari gambar; geser di sini kalau meleset. */
const dalam = (id, nama, npc, fitur, induk = "kerajaan", bg = id) => ({
  bg: "dalam-" + bg, ratio: "3/2", nama, spawn: [50, 86], induk,   // induk = scene tempat pintu keluar membawa pemain kembali
  titik: [
    { x: 50, y: 97, aksi: "keluar", label: "Keluar" },
    { x: 50, y: 38, npc, aksi: "fitur", label: fitur.label, route: fitur.route, duel: npc },
  ],
});
/* 16 kapal yang tergambar di peta pelabuhan (x%, y%, bidang SSW). 4 bidang lain belum punya kapal di gambar. Tujuan sementara: menu SSW umum. */
/* [x%, y%, nama, ikon cadangan, slug]. Koin: ./assets/dunia/koin-<slug>.webp bila ada; kalau belum, koin perunggu CSS + ikon. */
const KAPAL = [
  [19.2, 89.9, "Kebersihan Gedung", "🧹", "kebersihan"], [20, 80.6, "Perawatan (Kaigo)", "🤝", "kaigo"], [21.8, 74.3, "Manufaktur Makanan", "🍞", "makanan"], [23.1, 65.5, "Restoran", "🍜", "restoran"],
  [26.3, 58.7, "Pertanian", "🌾", "pertanian"], [29.4, 53, "Konstruksi", "🏗️", "konstruksi"], [33.5, 47.8, "Akomodasi", "🏨", "akomodasi"], [37.7, 43.1, "Peternakan", "🐄", "peternakan"],
  [41.6, 39, "Perikanan", "🐟", "perikanan"], [46.3, 34.8, "Perawatan Mobil", "🔧", "mobil"], [50.7, 32.2, "Manufaktur Industri", "⚙️", "industri"], [55.9, 32.2, "Industri Kayu", "🪵", "kayu"],
  [60.8, 31.7, "Transportasi Mobil", "🚚", "angkutan"], [65.3, 31.7, "Kehutanan", "🌲", "hutan"], [69.7, 36.4, "Linen", "🧺", "linen"], [73.3, 40, "Kereta", "🚆", "kereta"],
];
export const SCENES = {
  // luas = lebar peta dalam px: peta lebih besar dari layar, kamera mengikuti karakter (bisa dijelajahi)
  // Tiga area bertile digambar lewat kode (dunia-peta.js + dunia-gambar.js): pintu, rintangan & gambar berasal dari data yang sama.
  kerajaan: { peta: "kerajaan", nama: "Kerajaan Shirose", spawn: [50, 66], spawnDari: { desa: [93, 60] }, warga: WARGA_KOTA },
  desa: { peta: "desa", nama: "Desa Warga", spawn: [8, 60], spawnDari: { kerajaan: [8, 60], markas: [91, 24] }, warga: WARGA_DESA },
  markas: { peta: "markas", nama: "Markas Oni", spawn: [10, 84], spawnDari: { desa: [10, 84] }, warga: WARGA_ONI },
  rumah: dalam("rumah", "Rumah Pak Haru", "guru", { label: "Kaiwa & percakapan", route: "kaiwa" }, "desa", "akademi"),
  warung: dalam("warung", "Warung Sakura", "juru-masak", { label: "Ruang Game", route: "game" }, "desa", "kedai"),
  dojo: dalam("dojo", "Dojo", "pandai-besi", { label: "Tantang duel", route: "duel" }, "desa", "senjata"),
  pelabuhan: {
    bg: "peta-pelabuhan-hd", ratio: "1923/962", luas: 1500, nama: "Pelabuhan SSW", spawn: [17, 18],
    titik: [
      { x: 8, y: 8, aksi: "keluar", label: "Ke Kerajaan" },
      ...KAPAL.map(([x, y, nama, ikon, slug]) => ({ x, y, aksi: "route", route: "ssw", label: "⛵ " + nama, nama, ikon, slug })),
    ],
  },
  istana: dalam("istana", "Istana", "raja", { label: "Ujian simulasi", route: "ujian" }),
  baju: dalam("baju", "Toko Baju", "penjahit", { label: "Toko & lemari", route: "shop" }),
  senjata: dalam("senjata", "Toko Senjata", "pandai-besi", { label: "Toko senjata", route: "shop" }),
  buku: dalam("buku", "Toko Buku", "penjaga-buku", { label: "Cerita & Berita", route: "cerita" }),
  salon: dalam("salon", "Salon", "penata-rias", { label: "Ubah penampilan", route: "profile" }),
  akademi: dalam("akademi", "Akademi", "guru", { label: "Kaiwa & pelajaran", route: "kaiwa" }),
  kedai: dalam("kedai", "Kedai Permainan", "juru-masak", { label: "Ruang Game", route: "game" }),
  kuil: dalam("kuil", "Kuil", "pendeta", { label: "Misi harian", route: "misi" }),
  arena: {
    bg: "arena-bos", ratio: "16/9", nama: "Arena Bos", spawn: [50, 88], induk: "markas",
    titik: [
      { x: 50, y: 97, aksi: "keluar", label: "Kembali ke kerajaan" },
      { x: 50, y: 15, aksi: "route", route: "duel", label: "Tantang bos" },
    ],
  },
};
// data peta bertile → scene: ukuran, titik pintu, rintangan (GRID) dan lebar minimum agar 1 tile ≥ 38px (karakter proporsional)
for (const id of ["kerajaan", "desa", "markas"]) {
  const m = PETA[id], sc = SCENES[id];
  Object.assign(sc, { w: m.w, h: m.h, ratio: `${m.w}/${m.h}`, luas: m.w * 38, titik: m.titik });
  GRID[id] = (x, y) => blokir(m, x, y);
}
// pintu bangunan tempat keluar muncul: (scene tujuan → posisi pintunya di scene induk)
const PINTU = {};
Object.values(SCENES).forEach(sc => (sc.titik || []).forEach(t => { if (t.ke && !PINTU[t.ke]) PINTU[t.ke] = [t.x, t.y]; }));

const R = 5.5, KEC = 28;   // R: jarak (persen) untuk memicu tombol aksi; KEC: kecepatan persen/detik
let W = null;              // keadaan dunia yang sedang jalan

const root = () => document.getElementById("dn-root");
const stop = () => { if (W) { cancelAnimationFrame(W.raf); document.removeEventListener("keydown", W.kd); document.removeEventListener("keyup", W.ku); window.removeEventListener("resize", W.rs); W = null; } document.body.classList.remove("dn-aktif"); };

function avatar() { try { return charSvg(S().siswa?.karakter || {}, "netral"); } catch (e) { return "🙂"; } }

export async function renderDunia() {
  return `<div class="dn-wrap" id="dn-root"><div class="dn-msg">Memuat…</div></div>`;
}

/* Penanda di peta: kapal = koin bidang; pintu keluar = label kecil; sisanya = spanduk besar berbingkai kerajaan + keterangan. */
function penanda(t) {
  const pos = `left:${t.x}%;top:${t.y}%`;
  if (t.ikon) return `<span class="dn-koin" style="${pos}"><b>${t.ikon}<img src="${IMG("koin-" + t.slug)}" alt="" onerror="this.remove()"></b><small>${esc(t.nama)}</small></span>`;
  if (t.aksi === "keluar") return `<span class="dn-tag" style="${pos}">${esc(t.label)}</span>`;
  return `<span class="dn-ban" style="${pos}"><strong>${esc(t.label)}</strong>${t.desk ? `<em>${esc(t.desk)}</em>` : ""}</span>`;
}

function masukScene(id, dariId) {
  const sc = SCENES[id]; if (!sc) return;
  const el = root(); if (!el) return;
  let spawn = sc.spawn;
  if (dariId && sc.spawnDari && sc.spawnDari[dariId]) spawn = sc.spawnDari[dariId];   // lewat tepi peta
  else if (dariId && sc.w && PINTU[dariId]) spawn = [PINTU[dariId][0], PINTU[dariId][1] + 4];   // keluar dari pintu bangunan
  const p = bebas(id, spawn[0], spawn[1]);   // titik muncul selalu di tempat yang bisa dilewati
  W.scene = id; W.pos = { x: p.x, y: p.y }; W.tujuan = null; W.jalur = null; W.mati = performance.now() + 700;   // jeda singkat agar tidak langsung memicu pintu
  W.warga = (sc.warga || []).map(n => ({ n, ...bebas(id, 12 + Math.random() * 76, 15 + Math.random() * 75), jalur: null, tunggu: Math.random() * 3, kec: 55 + Math.random() * 35 }));
  el.innerHTML = `<div class="dn-view" id="dn-view"><div class="dn-stage" id="dn-stage"${sc.peta ? "" : ` style="background-image:url(${IMG(sc.bg)})"`}>
      ${sc.titik.filter(t => t.npc).map(t => `<img class="dn-npc" src="${IMG("npc-" + t.npc)}" alt="" draggable="false" style="left:${t.x}%;top:${t.y}%">`).join("")}
      ${W.warga.map((w, i) => `<img class="dn-npc dn-warga${/^bos-/.test(w.n) ? " besar" : ""}" id="dn-w${i}" src="${IMG(w.n)}" alt="" draggable="false" style="left:${w.x}%;top:${w.y}%">`).join("")}
      ${sc.titik.map(penanda).join("")}
      <span class="dn-tuju" id="dn-tuju" hidden></span>
      <div class="dn-me" id="dn-me"><span class="dn-av">${avatar()}</span></div>
    </div></div>
    <div class="dn-bar"><b>${esc(sc.nama)}</b><button class="btn" onclick="DN.keluarDunia()">Tutup</button></div>
    <div class="dn-act" id="dn-act"></div>
    <p class="dn-hint">Ketuk peta untuk berjalan · atau tombol panah / WASD.</p>`;
  const st = document.getElementById("dn-stage");
  if (sc.peta) { const cv = peta(sc.peta); cv.className = "dn-kanvas"; st.prepend(cv); st.dataset.peta = "1"; }   // gambar dunia (canvas vektor) di lapisan paling bawah
  st.onclick = (e) => {
    const b = st.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100;
    const pintu = sc.titik.find(t => t.aksi !== "fitur" && jarak(sc, t.x - x, t.y - y) < 2.6);   // ketuk dekat pintu = jalan ke pintunya
    const tuju = pintu ? { x: pintu.x, y: pintu.y } : { x: Math.max(2, Math.min(98, x)), y: Math.max(4, Math.min(98, y)) };
    W.jalur = carijalan(W.scene, W.pos, tuju);   // jalan memutar menghindari rintangan
    W.tujuan = null; W.tiba = !W.jalur.length;
    const m = document.getElementById("dn-tuju");   // tanda tujuan: cincin berdenyut di titik akhir jalur
    if (m) { const a = W.jalur.at(-1) || tuju; m.style.left = a.x + "%"; m.style.top = a.y + "%"; m.hidden = !W.jalur.length; }
  };
  ukur();
}

/* Canvas peta digambar sekali per area lalu dipakai ulang (menggambar 3840×2176 memakan ~100–300 ms). */
const _kanvas = {};
function peta(id) {
  if (!_kanvas[id]) _kanvas[id] = gambar(PETA[id]);
  const c = document.createElement("canvas"); c.width = _kanvas[id].width; c.height = _kanvas[id].height; c.getContext("2d").drawImage(_kanvas[id], 0, 0);
  return c;
}
/* jarak dalam tile (bukan persen): peta bertile lebih lebar daripada tinggi, jadi 1% x ≠ 1% y */
const jarak = (sc, dx, dy) => sc.w ? Math.hypot(dx * sc.w / 100, dy * sc.h / 100) : Math.hypot(dx, dy * 1.5) / 3;

/* Peta menutupi seluruh layar: lebar = yang terbesar antara layar, "cover" rasio gambar, dan (peta bertile) 38px per tile. Kamera mengikuti karakter. */
function ukur() {
  const v = document.getElementById("dn-view"), st = document.getElementById("dn-stage"); if (!v || !st || !W) return;
  const sc = SCENES[W.scene], [rw, rh] = sc.ratio.split("/").map(Number), r = rw / rh;
  const w = Math.max(v.clientWidth, v.clientHeight * r, sc.peta ? sc.luas : 0);
  st.style.width = w + "px"; st.style.height = (w / r) + "px";
  tampil();
}

function tampil() {
  const me = document.getElementById("dn-me"); if (!me) return;
  me.style.left = W.pos.x + "%"; me.style.top = W.pos.y + "%";
  const v = document.getElementById("dn-view"), st = document.getElementById("dn-stage");
  if (!v || !st) return;
  const geser = (c, s, vs) => s <= vs ? (vs - s) / 2 : -Math.max(0, Math.min(s - vs, c - vs / 2));
  const sw = st.offsetWidth, sh = st.offsetHeight;
  st.style.transform = `translate(${geser(W.pos.x / 100 * sw, sw, v.clientWidth)}px,${geser(W.pos.y / 100 * sh, sh, v.clientHeight)}px)`;
}

/* Warga berkeliaran: tiap warga memilih titik acak yang bisa dilewati, berjalan memutar rintangan, berhenti sebentar, lalu ulang. */
function gerakWarga(dt) {
  const st = document.getElementById("dn-stage"); if (!st || !W.warga) return;
  const kx = 100 / st.offsetWidth, ky = 100 / st.offsetHeight;
  W.warga.forEach((w, i) => {
    const el = document.getElementById("dn-w" + i); if (!el) return;
    if (!w.jalur) {
      el.classList.remove("jalan"); w.tunggu -= dt;
      if (w.tunggu <= 0) { w.jalur = carijalan(W.scene, w, bebas(W.scene, 15 + Math.random() * 70, 30 + Math.random() * 62)); w.tunggu = 1 + Math.random() * 4; if (!w.jalur.length) w.jalur = null; }
      return;
    }
    const p = w.jalur[0], vx = p.x - w.x, vy = p.y - w.y, d = Math.hypot(vx, vy);
    if (d < .9) { w.jalur.shift(); if (!w.jalur.length) w.jalur = null; return; }
    const px = vx / kx, py = vy / ky, n = Math.hypot(px, py);   // arah dihitung dalam piksel agar lurus menuju titik (persen x ≠ persen y)
    w.x += px / n * w.kec * kx * dt; w.y += py / n * w.kec * ky * dt;
    el.style.left = w.x + "%"; el.style.top = w.y + "%"; el.style.zIndex = 2;
    el.classList.add("jalan"); el.classList.toggle("flip", vx < 0);
  });
}

function dekat() {
  const sc = SCENES[W.scene];
  return sc.titik.find(t => sc.w ? jarak(sc, t.x - W.pos.x, t.y - W.pos.y) < 2.6 : Math.hypot(t.x - W.pos.x, t.y - W.pos.y) < R) || null;   // peta bertile: 2,6 tile
}

function aksi(t) {
  if (!t) return;
  if (t.aksi === "masuk" || t.aksi === "keluar") window.__duniaScene = null;
  if (t.aksi === "masuk") masukScene(t.ke);
  else if (t.aksi === "keluar") masukScene(SCENES[W.scene].induk || "kerajaan", W.scene);
  else if (t.aksi === "route" || t.aksi === "fitur") {
    if (/^ssw/.test(t.route)) { window.__duniaAsal = true; window.__duniaScene = W.scene; }   // SSW tahu harus kembali ke sini (dan ke scene mana)
    stop(); window.route && window.route(t.route);
  }
}

function loop(t0) {
  if (!W) return;
  if (!root()) { stop(); return; }   // halaman sudah pindah
  const now = performance.now(), dt = Math.min(.05, (now - (W.t || now)) / 1000); W.t = now;
  let dx = 0, dy = 0;
  if (W.keys.left) dx -= 1; if (W.keys.right) dx += 1; if (W.keys.up) dy -= 1; if (W.keys.down) dy += 1;
  if (dx || dy) { W.jalur = null; const n = Math.hypot(dx, dy); dx /= n; dy /= n; }
  else if (W.jalur && W.jalur.length) {   // ikuti titik-titik jalan yang menghindari rintangan
    const w = W.jalur[0], vx = w.x - W.pos.x, vy = w.y - W.pos.y, d = Math.hypot(vx, vy), s0 = document.getElementById("dn-stage");
    if (d < .9) { W.jalur.shift(); if (!W.jalur.length) { W.jalur = null; W.tiba = true; } }
    else { const px = vx * s0.offsetWidth, py = vy * s0.offsetHeight, n = Math.hypot(px, py); dx = px / n; dy = py / n; }   // arah dalam piksel, bukan persen
  }
  if (dx || dy) {
    const st = document.getElementById("dn-stage");   // kecepatan tetap dalam px (dikalibrasi dengan lebar peta di layar)
    const kx = 200 / st.offsetWidth * 100, ky = 200 / st.offsetHeight * 100;
    const nx = Math.max(2, Math.min(98, W.pos.x + dx * kx * dt)), ny = Math.max(4, Math.min(98, W.pos.y + dy * ky * dt));
    const bx = terhalang(W.scene, nx, W.pos.y), by = terhalang(W.scene, W.pos.x, ny);   // geser menyusuri rintangan, tidak menembus
    if (!bx) W.pos.x = nx; if (!by) W.pos.y = ny;
    const me = document.getElementById("dn-me");
    if (bx && by) {   // mentok rintangan: berhenti + getar sebentar
      W.jalur = null;
      if (me && now > (W.tbk || 0)) { W.tbk = now + 400; me.classList.add("tabrak"); setTimeout(() => me.classList.remove("tabrak"), 260); }
    }
    if (me && dx) me.classList.toggle("flip", dx < 0);
    tampil();
  }
  const meA = document.getElementById("dn-me"); if (meA) meA.classList.toggle("jalan", !!(dx || dy) && !(W.tbk > now));   // animasi langkah hanya saat bergerak
  if (!W.jalur && !(dx || dy)) { const m = document.getElementById("dn-tuju"); if (m && !m.hidden) m.hidden = true; }
  gerakWarga(dt);
  const t = dekat(), act = document.getElementById("dn-act");
  if (act) {
    const kunci = t ? t.label + "|" + t.aksi : "";
    if (act.dataset.k !== kunci) {
      act.dataset.k = kunci;
      act.innerHTML = !t ? "" : t.aksi === "fitur"
        ? `<button class="btn" onclick="DN.aksi()">${esc(t.label)}</button> <button class="btn" onclick="window.__duelLawan='${esc(t.duel)}';route('duel')">⚔️ Tantang duel</button>`
        : `<button class="btn" onclick="DN.aksi()">${t.aksi === "keluar" ? "⬅ " : "➡ "}${esc(t.label)}</button>`;
    }
  }
  // masuk otomatis hanya saat tiba di tujuan ketukan yang ada pintunya (bukan sekadar lewat)
  if (W.tiba) { W.tiba = false; if (t && (t.aksi === "masuk" || t.aksi === "keluar") && now > W.mati) { aksi(t); if (W) W.raf = requestAnimationFrame(loop); return; } }
  W.raf = requestAnimationFrame(loop);
}

const DN = window.DN = {
  async mulai() {
    stop();
    const el = root(); if (!el) return;
    W = { scene: "kerajaan", pos: { x: 50, y: 62 }, keys: {}, tujuan: null, mati: 0, t: 0 };
    const map = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "up", w: "up", ArrowDown: "down", s: "down" };
    W.kd = (e) => { const k = map[e.key]; if (k && root()) { W.keys[k] = true; e.preventDefault(); } };
    W.ku = (e) => { const k = map[e.key]; if (k && W) W.keys[k] = false; };
    document.addEventListener("keydown", W.kd); document.addEventListener("keyup", W.ku);
    W.rs = () => ukur(); window.addEventListener("resize", W.rs);
    document.body.classList.add("dn-aktif");
    const balik = window.__duniaScene;   // pulang dari SSW → muncul lagi di pelabuhan; dihapus saat pemain pindah scene sendiri (route bisa merender dua kali)
    masukScene(balik && SCENES[balik] ? balik : "kerajaan");
    W.raf = requestAnimationFrame(loop);
  },
  aksi() { aksi(dekat()); },
  keluarDunia() { stop(); window.route && window.route("home"); },
  pergi(id) { if (W) masukScene(id, W.scene); },
};

export const DUNIA_ROUTES = { dunia: () => { setTimeout(() => window.DN && window.DN.mulai(), 0); return renderDunia(); } };
