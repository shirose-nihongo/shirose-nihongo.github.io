/* =====================================================================
 * DUNIA — Kerajaan Shirose: peta datar dari atas, jalan ke bangunan, masuk = pindah "dunia" (ruangan dalam).
 * Karakter : chibi dari sistem karakter repo. Gambar: ./assets/dunia/*.webp
 * Kontrol  : ketuk tempat di peta untuk berjalan, atau tombol panah/WASD. Dekat pintu/NPC muncul tombol aksi.
 * Route    : #dunia
 * ===================================================================== */
import { charSvg } from "./chibi.js";   // proporsi normal (kepala kecil) + baju & aksesori yang dipakai
import { terhalang, carijalan, bebas } from "./dunia-rintangan.js?v=20261219c";   // rintangan: bangunan/pohon/sungai tidak bisa ditembus

const S = () => window.__SHIROSE_STATE || window.state || {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IMG = (n) => `./assets/dunia/${n}.webp`;

/* Koordinat dalam persen gambar (x kanan, y bawah). Tempat pintu diperkirakan dari gambar; geser di sini kalau meleset. */
const dalam = (id, nama, npc, fitur) => ({
  bg: "dalam-" + id, ratio: "3/2", nama, spawn: [50, 86],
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
  kerajaan: {
    bg: "peta-kerajaan-hd", ratio: "2155/1213", luas: 1800, nama: "Kerajaan Shirose", spawn: [50, 60],
    warga: ["guru", "juru-masak", "pandai-besi", "penata-rias", "pendeta", "penjaga-buku", "penjahit", "guru", "juru-masak", "penjahit", "pandai-besi", "penata-rias"],   // 12 warga berkeliaran
    titik: [
      // titik pintu = tempat berdiri di depan pintu (di luar badan bangunan yang diblok di dunia-rintangan.js); spanduk ikut titik ini
      { x: 50, y: 30.5, aksi: "masuk", ke: "istana", label: "Istana", desk: "Ujian simulasi" },
      { x: 24, y: 34, aksi: "masuk", ke: "senjata", label: "Toko Senjata", desk: "Senjata & item" },
      { x: 76.5, y: 35, aksi: "masuk", ke: "salon", label: "Salon", desk: "Ubah penampilan" },
      { x: 15, y: 57, aksi: "masuk", ke: "baju", label: "Toko Baju", desk: "Pakaian & lemari" },
      { x: 85.5, y: 59.5, aksi: "masuk", ke: "buku", label: "Toko Buku", desk: "Cerita & Berita" },
      { x: 26, y: 81.5, aksi: "masuk", ke: "akademi", label: "Akademi", desk: "Kaiwa & pelajaran" },
      { x: 72, y: 80, aksi: "masuk", ke: "kedai", label: "Kedai Permainan", desk: "Ruang Game" },
      { x: 50, y: 90.5, aksi: "masuk", ke: "kuil", label: "Kuil", desk: "Misi harian" },
      { x: 96, y: 38, aksi: "masuk", ke: "arena", label: "Arena Bos", desk: "Duel lawan bos" },
      { x: 25.5, y: 92, aksi: "masuk", ke: "pelabuhan", label: "Pelabuhan", desk: "Berlayar ke bidang SSW" },
    ],
  },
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
    bg: "arena-bos", ratio: "16/9", nama: "Arena Bos", spawn: [50, 88],
    titik: [
      { x: 50, y: 97, aksi: "keluar", label: "Kembali ke kerajaan" },
      { x: 50, y: 15, aksi: "route", route: "duel", label: "Tantang bos" },
    ],
  },
};
// pintu bangunan tempat keluar muncul: (scene asal → posisi di kerajaan)
const PINTU = { arena: [96, 38] };
Object.values(SCENES.kerajaan.titik).forEach(t => { if (t.ke) PINTU[t.ke] = [t.x, t.y]; });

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
  if (dariId && id === "kerajaan" && PINTU[dariId]) spawn = [PINTU[dariId][0], Math.min(92, PINTU[dariId][1] + 9)];
  const p = bebas(id, spawn[0], spawn[1]);   // titik muncul selalu di tempat yang bisa dilewati
  W.scene = id; W.pos = { x: p.x, y: p.y }; W.tujuan = null; W.jalur = null; W.mati = performance.now() + 700;   // jeda singkat agar tidak langsung memicu pintu
  W.warga = (sc.warga || []).map(n => ({ n, ...bebas(id, 25 + Math.random() * 50, 38 + Math.random() * 35), jalur: null, tunggu: Math.random() * 3, kec: 55 + Math.random() * 35 }));
  el.innerHTML = `<div class="dn-view" id="dn-view"><div class="dn-stage" id="dn-stage" style="background-image:url(${IMG(sc.bg)})">
      ${sc.titik.filter(t => t.npc).map(t => `<img class="dn-npc" src="${IMG("npc-" + t.npc)}" alt="" draggable="false" style="left:${t.x}%;top:${t.y}%">`).join("")}
      ${W.warga.map((w, i) => `<img class="dn-npc dn-warga" id="dn-w${i}" src="${IMG("npc-" + w.n)}" alt="" draggable="false" style="left:${w.x}%;top:${w.y}%">`).join("")}
      ${sc.titik.map(penanda).join("")}
      <span class="dn-tuju" id="dn-tuju" hidden></span>
      <div class="dn-me" id="dn-me"><span class="dn-av">${avatar()}</span></div>
    </div></div>
    <div class="dn-bar"><b>${esc(sc.nama)}</b><button class="btn" onclick="DN.keluarDunia()">Tutup</button></div>
    <div class="dn-act" id="dn-act"></div>
    <p class="dn-hint">Ketuk peta untuk berjalan · atau tombol panah / WASD.</p>`;
  const st = document.getElementById("dn-stage");
  st.onclick = (e) => {
    const b = st.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100;
    const pintu = sc.titik.find(t => t.aksi !== "fitur" && Math.hypot(t.x - x, (t.y - y) * 1.5) < 8);   // ketuk dekat pintu = jalan ke pintunya
    const tuju = pintu ? { x: pintu.x, y: pintu.y } : { x: Math.max(2, Math.min(98, x)), y: Math.max(4, Math.min(98, y)) };
    W.jalur = carijalan(W.scene, W.pos, tuju);   // jalan memutar menghindari rintangan
    W.tujuan = null; W.tiba = !W.jalur.length;
    const m = document.getElementById("dn-tuju");   // tanda tujuan: cincin berdenyut di titik akhir jalur
    if (m) { const a = W.jalur.at(-1) || tuju; m.style.left = a.x + "%"; m.style.top = a.y + "%"; m.hidden = !W.jalur.length; }
  };
  ukur();
}

/* Peta menutupi seluruh layar: lebar = yang terbesar antara layar, "cover" rasio gambar, dan lebar minimum scene. Kamera mengikuti karakter. */
function ukur() {
  const v = document.getElementById("dn-view"), st = document.getElementById("dn-stage"); if (!v || !st || !W) return;
  const sc = SCENES[W.scene], [rw, rh] = sc.ratio.split("/").map(Number), r = rw / rh;
  const w = Math.max(v.clientWidth, v.clientHeight * r);   // cover saja, tanpa pembesaran tambahan: gambar tidak diregangkan melebihi yang perlu agar tetap tajam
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
    w.x += vx / d * w.kec * kx * dt; w.y += vy / d * w.kec * ky * dt;
    el.style.left = w.x + "%"; el.style.top = w.y + "%"; el.style.zIndex = 2;
    el.classList.add("jalan"); el.classList.toggle("flip", vx < 0);
  });
}

function dekat() {
  const sc = SCENES[W.scene];
  return sc.titik.find(t => Math.hypot(t.x - W.pos.x, t.y - W.pos.y) < R) || null;
}

function aksi(t) {
  if (!t) return;
  if (t.aksi === "masuk" || t.aksi === "keluar") window.__duniaScene = null;
  if (t.aksi === "masuk") masukScene(t.ke);
  else if (t.aksi === "keluar") masukScene(W.scene === "arena" ? "kerajaan" : "kerajaan", W.scene);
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
    const w = W.jalur[0], vx = w.x - W.pos.x, vy = w.y - W.pos.y, d = Math.hypot(vx, vy);
    if (d < .9) { W.jalur.shift(); if (!W.jalur.length) { W.jalur = null; W.tiba = true; } } else { dx = vx / d; dy = vy / d; }
  }
  if (dx || dy) {
    const st = document.getElementById("dn-stage");   // kecepatan tetap dalam px (dikalibrasi dengan lebar peta di layar)
    const kx = 230 / st.offsetWidth * 100, ky = 230 / st.offsetHeight * 100;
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
