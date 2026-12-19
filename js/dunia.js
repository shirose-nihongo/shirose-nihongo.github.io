/* =====================================================================
 * DUNIA — Kerajaan Shirose: peta datar dari atas, jalan ke bangunan, masuk = pindah "dunia" (ruangan dalam).
 * Karakter : chibi dari sistem karakter repo. Gambar: ./assets/dunia/*.webp
 * Kontrol  : ketuk tempat di peta untuk berjalan, atau tombol panah/WASD. Dekat pintu/NPC muncul tombol aksi.
 * Route    : #dunia
 * ===================================================================== */
import { chibiSvg } from "./chibi.js";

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
export const SCENES = {
  kerajaan: {
    bg: "peta-kerajaan", ratio: "16/9", nama: "Kerajaan Shirose", spawn: [50, 62],
    titik: [
      { x: 50, y: 31, aksi: "masuk", ke: "istana", label: "Istana" },
      { x: 24, y: 31, aksi: "masuk", ke: "senjata", label: "Toko Senjata" },
      { x: 77, y: 29, aksi: "masuk", ke: "salon", label: "Salon" },
      { x: 14.5, y: 52, aksi: "masuk", ke: "baju", label: "Toko Baju" },
      { x: 84, y: 53, aksi: "masuk", ke: "buku", label: "Toko Buku" },
      { x: 26, y: 76, aksi: "masuk", ke: "akademi", label: "Akademi" },
      { x: 72, y: 73, aksi: "masuk", ke: "kedai", label: "Kedai Permainan" },
      { x: 50, y: 87, aksi: "masuk", ke: "kuil", label: "Kuil" },
      { x: 96, y: 38, aksi: "masuk", ke: "arena", label: "Arena Bos" },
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
const stop = () => { if (W) { cancelAnimationFrame(W.raf); document.removeEventListener("keydown", W.kd); document.removeEventListener("keyup", W.ku); W = null; } };

function avatar() { try { return chibiSvg(S().siswa?.karakter || {}, "netral"); } catch (e) { return "🙂"; } }

export async function renderDunia() {
  return `<div class="dn-wrap" id="dn-root"><div class="dn-msg">Memuat…</div></div>`;
}

function masukScene(id, dariId) {
  const sc = SCENES[id]; if (!sc) return;
  const el = root(); if (!el) return;
  let spawn = sc.spawn;
  if (dariId && id === "kerajaan" && PINTU[dariId]) spawn = [PINTU[dariId][0], Math.min(92, PINTU[dariId][1] + 9)];
  W.scene = id; W.pos = { x: spawn[0], y: spawn[1] }; W.tujuan = null; W.mati = performance.now() + 700;   // jeda singkat agar tidak langsung memicu pintu
  el.innerHTML = `<div class="dn-bar"><b>${esc(sc.nama)}</b><button class="btn" onclick="DN.keluarDunia()">Tutup</button></div>
    <div class="dn-stage" id="dn-stage" style="aspect-ratio:${sc.ratio};background-image:url(${IMG(sc.bg)})">
      ${sc.titik.filter(t => t.npc).map(t => `<img class="dn-npc" src="${IMG("npc-" + t.npc)}" alt="" style="left:${t.x}%;top:${t.y}%">`).join("")}
      ${sc.titik.map((t, i) => `<span class="dn-tag" style="left:${t.x}%;top:${t.y}%">${esc(t.label)}</span>`).join("")}
      <div class="dn-me" id="dn-me">${avatar()}</div>
    </div><div class="dn-act" id="dn-act"></div>
    <p class="dn-hint">Ketuk peta untuk berjalan · atau tombol panah / WASD.</p>`;
  const st = document.getElementById("dn-stage");
  st.onclick = (e) => {
    const b = st.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100;
    const pintu = sc.titik.find(t => t.aksi !== "fitur" && Math.hypot(t.x - x, t.y - y) < 7);   // ketuk dekat pintu = jalan ke pintunya
    W.tujuan = pintu ? { x: pintu.x, y: pintu.y } : { x: Math.max(2, Math.min(98, x)), y: Math.max(4, Math.min(98, y)) };
  };
  tampil();
}

function tampil() {
  const me = document.getElementById("dn-me"); if (!me) return;
  me.style.left = W.pos.x + "%"; me.style.top = W.pos.y + "%";
}

function dekat() {
  const sc = SCENES[W.scene];
  return sc.titik.find(t => Math.hypot(t.x - W.pos.x, t.y - W.pos.y) < R) || null;
}

function aksi(t) {
  if (!t) return;
  if (t.aksi === "masuk") masukScene(t.ke);
  else if (t.aksi === "keluar") masukScene(W.scene === "arena" ? "kerajaan" : "kerajaan", W.scene);
  else if (t.aksi === "route" || t.aksi === "fitur") window.route && window.route(t.route);
}

function loop(t0) {
  if (!W) return;
  if (!root()) { stop(); return; }   // halaman sudah pindah
  const now = performance.now(), dt = Math.min(.05, (now - (W.t || now)) / 1000); W.t = now;
  let dx = 0, dy = 0;
  if (W.keys.left) dx -= 1; if (W.keys.right) dx += 1; if (W.keys.up) dy -= 1; if (W.keys.down) dy += 1;
  if (dx || dy) { W.tujuan = null; const n = Math.hypot(dx, dy); dx /= n; dy /= n; }
  else if (W.tujuan) {
    const vx = W.tujuan.x - W.pos.x, vy = W.tujuan.y - W.pos.y, d = Math.hypot(vx, vy);
    if (d < .8) { W.tujuan = null; W.tiba = true; } else { dx = vx / d; dy = vy / d; }
  }
  if (dx || dy) {
    W.pos.x = Math.max(2, Math.min(98, W.pos.x + dx * KEC * dt)); W.pos.y = Math.max(4, Math.min(98, W.pos.y + dy * KEC * dt));
    const me = document.getElementById("dn-me"); if (me && dx) me.classList.toggle("flip", dx < 0);
    tampil();
  }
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
    masukScene("kerajaan");
    W.raf = requestAnimationFrame(loop);
  },
  aksi() { aksi(dekat()); },
  keluarDunia() { stop(); window.route && window.route("home"); },
  pergi(id) { if (W) masukScene(id, W.scene); },
};

export const DUNIA_ROUTES = { dunia: () => { setTimeout(() => window.DN && window.DN.mulai(), 0); return renderDunia(); } };
