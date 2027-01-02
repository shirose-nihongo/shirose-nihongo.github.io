/* KEDATANGAN · panggung 3D. Memakai mesin 3D Dunia (main-mesin.js): karakter pemain yang asli, ruangan bandara dan peta Sendagi yang sama dengan permainan,
 * model mobil, dan kamera sinematik. Kabin pesawat, lorong, dan jalan menuju Sendagi disusun di sini dari bentuk dasar.
 * Benda yang bisa diketuk = tombol HTML yang mengikuti bendanya di layar (.tb-sentuh[data-k]). Tanpa WebGL: panggung datar berisi tombol yang sama. */
import * as M from "./main-mesin.js?v=20270116b";
import { furi } from "./dunia-label.js?v=20270102c";
import { lawanNpc } from "./dunia-npc.js?v=20270102a";

const { THREE, V, cat, kaca, kotak, tabung, bola, donat, bidang, kumpul, kanvas, papan, campur } = M;
const SKR = .24, SKO = .72;   // skala model ruangan & orang di dalamnya: sama dengan mode 3D Dunia (main-jalan.js)
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KAR = {
  pramugari: { body: "female", skinTone: "light", hairColor: "#2b1d16", equipped: { rambut: "fh_cepol_atas", pakaian: "gn_blouse_pita", celana: "rk_plisket_navy", sepatu: "hl_pump_hitam" } },
  petugas: { skinTone: "light", hairColor: "#1b1b1b", equipped: { rambut: "short", pakaian: "o_jas_navy", celana: "clc_bahan_hitam", sepatu: "shc_pantofel" } },
};
const WARGA = ["teman1", "teman2", "teman3"];
export const WARNA_KOPER = { 青: "#2f6fc4", 赤: "#d8453c" };
const CSS = `
.t3-lapis{position:absolute;inset:0;z-index:12;pointer-events:none;overflow:hidden}
.t3-titik{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;background:none;border:0;padding:0;min-width:58px;min-height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer}
.t3-titik i{width:48px;height:48px;border-radius:50%;border:4px solid #ff3d7f;box-shadow:0 0 0 3px #fff,0 0 12px #000a;animation:tb-denyut 1s ease-in-out infinite alternate}
.t3-titik b{margin-top:3px;background:#161b36;color:#fff;border:2px solid #fff;border-radius:9px;padding:0 8px;font-size:13px;white-space:nowrap;line-height:1.6}
.t3-titik.diam{pointer-events:none;min-height:0}.t3-titik.diam i{display:none}
.t3-titik.polos i{border-color:transparent;box-shadow:none;width:60px;height:64px;animation:none}.t3-titik.polos:focus-visible i{border-color:#ffd21f}
.t3-titik:focus-visible i{border-color:#ffd21f}
.t3-kilat{position:absolute;inset:0;background:#fff;opacity:0;animation:t3-kilat .6s}@keyframes t3-kilat{20%{opacity:1}}
.t3-datar{position:absolute;inset:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:8px;padding:12px;background:linear-gradient(#bfe0ff,#eef2fb);text-align:center;overflow:auto}
.t3-datar span{flex-basis:100%;font-size:64px}
.t3-datar button{font:inherit;cursor:pointer;background:#fff;color:#10183a;border:3px solid #ff3d7f;border-radius:14px;padding:10px 16px;font-weight:700;min-height:48px}
@media (prefers-reduced-motion:reduce){.t3-titik i{animation:none}}
`;
const pasangCss = () => { if (!document.getElementById("t3-css")) document.head.insertAdjacentHTML("beforeend", `<style id="t3-css">${CSS}</style>`); };

/* ================= panggung datar (tanpa WebGL) ================= */
const IKON = { kabin: "✈️", lorong: "🛬", imigrasi: "🛂", loket: "🖨️", bagasi: "🧳", cukai: "🛃", jemput: "🙋", mobil: "🚗", tiba: "🏠" };
export function datarkan(wadah) {
  const el = document.createElement("div"); el.className = "t3-datar"; wadah.prepend(el);
  const tombol = (k, isi) => { el.insertAdjacentHTML("beforeend", `<button type="button" class="tb-sentuh" data-k="${esc(k)}">${isi}</button>`); return el.lastElementChild; };
  const T = {
    tiga: false,
    async set(nama) { el.innerHTML = `<span aria-hidden="true">${IKON[nama] || "🗾"}</span>`; },
    sentuh(k, label) { const b = tombol(k, `👆 ${label ? furi(label) : esc(k)}`); return new Promise(r => { b.onclick = () => { b.remove(); r(); }; }); },
    pilih(daftar) { const B = daftar.map(([k, label]) => tombol(k, esc(label))); return (tangani) => { B.forEach(b => { b.onclick = () => tangani(b.dataset.k); }); return () => B.forEach(b => b.remove()); }; },
    koper(semua) {
      const B = semua.map((k) => { const b = tombol("koper", `<span style="color:${WARNA_KOPER[k.w]};font-size:${k.b ? 40 : 24}px">🧳</span>${k.t === "リボン" ? "🎀" : "⭐"}`); b.classList.add("tb-koper"); b.dataset.ciri = `${k.w}-${k.b ? 1 : 0}-${k.t}`; b.setAttribute("aria-label", `Koper ${k.w} ${k.b ? "besar" : "kecil"} ${k.t}`); return b; });
      return { saatDipilih: (f) => B.forEach((b, i) => { b.onclick = () => f(i); }), ambil: async () => {} };
    },
    async aksi() {}, tutup() { el.remove(); },
  };
  return T;
}

/** wadah = elemen berposisi relative yang akan diisi. Mengembalikan panggung 3D, atau panggung datar bila perangkat tidak mendukung */
export async function panggung(wadah, { kar, nama = "", hemat = false } = {}) {
  pasangCss();
  if (!M.bisa3D()) return datarkan(wadah);
  let S;
  try { S = await M.buka3D({ lapis: wadah, nama: "Cerita kedatangan", kar, hemat }, () => {}); } catch (e) { console.warn("panggung 3D:", e.message); return datarkan(wadah); }
  const lapis = document.createElement("div"); lapis.className = "t3-lapis"; wadah.append(lapis);
  let G = new THREE.Group(), jalan = [], tanda = new Set(), orang = new Map(), B = {}, gen = 0; S.scene.add(G);
  const kp = V(0, 6, 14), kl = V(0, 2, 0), tp = V(0, 6, 14), tl = V(0, 2, 0); let fov = 42, tfov = 42, laju = 2.6;
  const cam = (p, l, f = 42, langsung = true, cepat = 2.6) => { tp.set(...p); tl.set(...l); tfov = f; laju = cepat; if (langsung) { kp.copy(tp); kl.copy(tl); fov = f; } };
  S.kamBebas((dt) => { const k = 1 - Math.exp(-dt * laju); kp.lerp(tp, k); kl.lerp(tl, k); fov += (tfov - fov) * k; const a = S.W / S.H; S.kam.fov = a < .9 ? fov * (1 + (.9 - a) * .6) : fov; S.kam.updateProjectionMatrix(); S.kam.position.copy(kp); S.kam.lookAt(kl); });
  const dunia = V();
  S.tiap((dt, t) => {
    for (const f of jalan) f(dt, t);
    for (const m of tanda) { if (m.di.isVector3) dunia.copy(m.di); else m.di.getWorldPosition(dunia); dunia.y += m.dy; const dep = dunia.clone().applyMatrix4(S.kam.matrixWorldInverse).z < 0, [x, y] = S.layar(dunia); m.el.style.display = dep ? "" : "none"; m.el.style.left = M.jepit(x, 34, S.W - 34) + "px"; m.el.style.top = M.jepit(y, 34, S.H - 40) + "px"; }
  });
  /** tombol yang menempel pada benda (Object3D) atau titik (Vector3) */
  const tempel = (di, { k = "", label = "", kelas = "", dy = 0, tag = "button" } = {}) => {
    const el = document.createElement(tag); el.className = "t3-titik " + kelas; if (k) el.dataset.k = k; if (tag === "button") { el.type = "button"; el.setAttribute("aria-label", label.replace(/\[[^\]]*\]/g, "") || k); }
    el.innerHTML = `<i></i>${label ? `<b lang="ja">${furi(label)}</b>` : ""}`; lapis.append(el); const m = { el, di, dy, lepas: () => { el.remove(); tanda.delete(m); } }; tanda.add(m); return m;
  };

  /* tokoh dibuat sekali, dipakai di semua set */
  const tokoh = async (siapa) => {
    if (!orang.has(siapa)) orang.set(siapa, (async () => { const k = siapa === "aku" ? kar : siapa === "nisa" ? lawanNpc("shien").kar : KAR[siapa.replace(/\d$/, "")] || lawanNpc(WARGA.indexOf(siapa) >= 0 ? ["tabib", "penjahit", "pustakawan"][WARGA.indexOf(siapa)] : "shien")?.kar || KAR.petugas; const o = await S.orang(k, siapa !== "aku" && siapa !== "nisa"); o.nama = siapa; return o; })());
    return orang.get(siapa);
  };
  /* berdiri: taruh tokoh di (x, z), menghadap sudut ry (0 = ke +z) */
  const taruh = (o, x, z, ry = 0, y = 0, s = SKO) => { o.grup.position.set(x, y, z); o.grup.rotation.set(0, ry, 0); o.grup.scale.setScalar(s); o.alas.visible = true; o.R.langkah(0); o.kanan.ke(-52, 118, 14); o.kiri.ke(52, 118, 14); G.add(o.grup); return o; };
  const melangkah = (o, x, z, ms) => { const a = o.grup.position.clone(), b = V(x, a.y, z), ry = Math.atan2(x - a.x, z - a.z); o.grup.rotation.y = ry; let n = 0; return S.gerak(ms, (t) => { o.grup.position.lerpVectors(a, b, t); n += .28; o.R.langkah(t < 1 ? Math.sin(n) * .6 : 0); }); };
  const pos = (px, py) => { const [x, z] = M.dariPersen(px, py); return [x * SKR, z * SKR]; };

  const terang = (dalam, latar) => {
    S.scene.background = new THREE.Color(latar); S.scene.fog = null;
    S.langit.color.set("#fffaf2"); S.langit.groundColor.set(dalam ? "#e6d6c4" : "#c3c8cf"); S.langit.intensity = dalam ? 2.1 : 1.4; S.surya.color.set("#fff0d8"); S.surya.intensity = dalam ? 1.4 : 2.2; S.tepi.intensity = dalam ? .6 : .4; S.scene.environmentIntensity = .4;
    S.surya.position.set(-12, 40, 18); S.surya.target.position.set(0, 0, 0);
  };
  const bersih = () => {
    jalan = []; [...tanda].forEach(m => m.lepas()); lapis.innerHTML = "";
    for (const p of orang.values()) p.then(o => { if (o.grup.parent && o.grup.parent.userData.gen !== gen) o.grup.removeFromParent(); });
    const lama = G; S.scene.remove(lama); for (const p of [...lama.children]) if (p.userData.tokoh) lama.remove(p);
    lama.traverse(o => { if (!o.userData.milikTokoh) o.geometry?.dispose?.(); });
    G = new THREE.Group(); G.userData.gen = ++gen; S.scene.add(G); B = {};
  };
  /* tokoh jangan ikut dibuang geometrinya saat set diganti */
  const jaga = (o) => { o.grup.userData.tokoh = true; o.grup.traverse(x => { x.userData.milikTokoh = true; }); return o; };
  const tok = async (...nama) => (await Promise.all(nama.map(tokoh))).map(jaga);
  const ruangBandara = async () => { const P = await M.ruang("bandara", { skala: SKR }); P.tutup.visible = false; G.add(P.grup); terang(true, "#33446e"); return P; };

  /* ================= benda ================= */
  const meja = (x, z, w = 3.4) => kumpul(kotak(w, 1.15, 1.1, cat("#e9eef8", .5), x, .58, z, 0, 0, 0, .1), kotak(w + .2, .14, 1.3, cat("#2a3270", .4), x, 1.22, z, 0, 0, 0, .05));
  const koperBenda = (warna, besar, tanda) => {
    const w = besar ? 1.15 : .78, h = besar ? 1.5 : 1.0, d = besar ? .62 : .46, g = new THREE.Group(), c = cat(warna, .4, { clearcoat: .6 }), h2 = cat("#23262e", .5);
    g.add(kotak(w, h, d, c, 0, h / 2 + .12, 0, 0, 0, 0, .14), gagang(w, h, h2), ...[-1, 1].map(s => bola(.09, h2, s * w * .32, .09, 0)), ...[-1, 1].map(s => kotak(.06, h * .82, d + .03, cat("#ffffff", .5, { transparent: true, opacity: .45 }), s * w * .22, h / 2 + .12, 0, 0, 0, 0, .02)));
    if (tanda === "リボン") { const k = cat("#ffd21f", .35); g.add(donat(.13, .06, k, -.12, h + .33, d * .3, 0), donat(.13, .06, k, .12, h + .33, d * .3, 0), kotak(.09, .42, .04, k, -.06, h + .08, d / 2 + .04, 0, 0, .25, .02), kotak(.09, .42, .04, k, .06, h + .08, d / 2 + .04, 0, 0, -.25, .02)); }
    else { const bt = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = (i % 2 ? .12 : .27) * (besar ? 1 : .8); bt[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } const m = new THREE.Mesh(new THREE.ShapeGeometry(bt), new THREE.MeshBasicMaterial({ color: "#ffffff" })); m.position.set(0, h * .55, d / 2 + .05); g.add(m); }
    return g;
  };
  const gagang = (w, h, mat) => kumpul(tabung(.035, .035, .34, mat, -w * .18, h + .27, 0), tabung(.035, .035, .34, mat, w * .18, h + .27, 0), kotak(w * .42, .08, .1, mat, 0, h + .45, 0, 0, 0, 0, .03));
  const plang = (isi, w, h, x, y, z, latar = "#123a70", warna = "#ffffff") => papan(isi, w, h, x, y, z, { latar, warna, font: 104 });
  const pesawat = (x, y, z, s = 1) => { const p = cat("#f4f7fb", .35), g = kumpul(tabung(.8, .8, 7, p, 0, 0, 0, 0, 0, Math.PI / 2), bola(.8, p, 3.5, 0, 0), bola(.8, p, -3.5, 0, 0, [2, .8, .8]), kotak(1.6, .18, 9, cat("#c9d4e6", .4), 0, -.2, 0, 0, 0, 0, .08), kotak(1.1, 1.9, .16, cat("#d8453c", .4), -4.3, 1.2, 0, 0, 0, .45, .06)); g.position.set(x, y, z); g.scale.setScalar(s); return g; };
  const pohon = (x, z) => kumpul(tabung(.18, .24, 1.6, cat("#7a5230", .9), x, .8, z), bola(1.15, cat("#4f9e58", .9), x, 2.4, z, [1, 1.15, 1]));

  /* ================= set ================= */
  const SET = {
    async kabin() {
      terang(true, "#26304f"); const [aku, pr] = await tok("aku", "pramugari");
      const din = cat("#eef1f7", .8), kursi = cat("#2f5f9e", .85), krem = cat("#d9dee9", .7);
      G.add(kotak(14, .2, 26, cat("#4a5270", .95), 0, -.1, -3), kotak(.3, 7, 26, din, -6.2, 3.5, -3), kotak(14, 7, .3, din, 0, 3.5, -12), kotak(2.2, .06, 24, cat("#7d2f4a", .9), 0, .03, -3));
      const langitT = (kota) => kanvas(256, 256, (x) => {
        const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#3f86d9"); g.addColorStop(1, "#cfeaff"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.fillStyle = "#fff";
        for (const [a, b, r] of [[40, 70, 26], [70, 64, 34], [104, 74, 24], [180, 150, 30], [214, 142, 22], [16, 190, 28]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
        if (kota) { x.fillStyle = "#6a7f9f"; for (let i = 0; i < 16; i++) x.fillRect(i * 17, 190 - (i * 37 % 44), 14, 80); x.strokeStyle = "#e5483b"; x.lineWidth = 6; x.beginPath(); x.moveTo(108, 220); x.lineTo(136, 82); x.lineTo(164, 220); x.moveTo(118, 176); x.lineTo(154, 176); x.moveTo(126, 134); x.lineTo(146, 134); x.stroke(); x.fillStyle = "#5fae6a"; x.fillRect(0, 220, 256, 36); }
      }).tex;
      const awan = langitT(false), kota = langitT(true); awan.wrapS = kota.wrapS = THREE.RepeatWrapping;
      const luar = new THREE.MeshBasicMaterial({ map: awan }); let geser = .35;
      for (const z of [-8.4, -4.4, -.4, 3.6]) G.add(kumpul(kotak(.14, 2.5, 2, krem, -6.02, 3.4, z, 0, 0, 0, .5), bidang(1.6, 2.1, luar, -5.9, 3.4, z, 0, Math.PI / 2)));
      jalan.push((dt) => { if (geser) luar.map.offset.x += dt * .05 * geser; });
      const bangku = (x, z) => G.add(kotak(1.9, .5, 1.8, kursi, x, 1.25, z, 0, 0, 0, .18), kotak(1.9, 2.9, .45, kursi, x, 2.8, z - 1.05, -.08, 0, 0, .2), kotak(1.3, .6, .5, cat("#f4f7fb", .8), x, 4.05, z - 1.12, -.08, 0, 0, .18), ...[-1, 1].map(s => kotak(.16, .16, 1.6, krem, x + s * 1.02, 2.05, z - .1)), kotak(.3, 1, .3, cat("#8b93ad", .6), x, .5, z));
      for (const z of [-8, -4, 0]) for (const x of [-4.6, -2.4, 2.4, 4.6]) bangku(x, z);
      for (const x of [-4, 4]) G.add(kotak(3.8, .3, 22, din, x, 6.3, -3, 0, 0, x < 0 ? .06 : -.06, .1), kotak(3.6, 1.1, .2, din, x, 5.7, -6, 0, 0, 0, .06));
      const tanda = plang("シートベルト 着用", 3, .6, -3.5, 5.25, -1.4, "#2a2f45", "#ffd23f"); G.add(tanda); B.tanda = tanda;
      const tas = kumpul(kotak(1.5, .8, .8, cat("#d8453c", .6), 0, 0, 0, 0, 0, 0, .24), donat(.24, .05, cat("#5a1f1c", .7), 0, .48, 0, 0)); tas.position.set(-4.5, 5.55, .5); G.add(kotak(2.6, .14, 1.6, krem, -4.5, 5.05, .5), tas); B.tas = tas;
      aku.grup.position.set(-4.6, .72, -.15); aku.grup.rotation.set(0, 0, 0); aku.grup.scale.setScalar(SKO); aku.duduk(); aku.kanan.ke(-30, 112, 55); aku.kiri.ke(30, 112, 55); G.add(aku.grup);
      taruh(pr, -.2, -2.6, .25); B.pramugari = pr;
      const sabuk = cat("#23262e", .7), perak = cat("#cfd6df", .25, { metalness: .8 });
      const lepas = kumpul(kotak(.22, .1, 1, sabuk, -5.35, 1.55, .35, 0, -.35, 0, .03), kotak(.22, .1, 1, sabuk, -3.85, 1.55, .35, 0, .35, 0, .03), kotak(.3, .14, .24, perak, -3.7, 1.57, .85));
      const pasang = kumpul(kotak(1.5, .22, .14, sabuk, -4.6, 1.98, .48), kotak(.34, .3, .2, perak, -4.6, 1.98, .54)); pasang.visible = false; G.add(lepas, pasang);
      B.titik = { sabuk: V(-4.4, 1.9, .7), jendela: V(-5.9, 3.4, -.4), tas: tas.position };
      cam([1.6, 4.9, 7.2], [-3.9, 2.7, -.6], 44); let dy = 0;
      B.aksi = {
        pasang() { lepas.visible = false; pasang.visible = true; M.bunyi.nada?.(880, .08, "square", .05); },
        turun() { luar.map = kota; luar.needsUpdate = true; geser = .12; cam([-1.4, 3.9, 3.4], [-5.9, 3.3, -1.2], 40, false, 1.6); },
        berhenti() { geser = 0; cam([1.6, 4.9, 7.2], [-3.9, 2.7, -.6], 44, false); },
        padam() { tanda.visible = false; pasang.visible = false; lepas.visible = true; },
        async ambil() { const a = tas.position.clone(), b = V(-3.6, 2.2, 1.6); await S.gerak(700, (t) => { tas.position.lerpVectors(a, b, t); }); },
      };
      jalan.push((dt, t) => { if (geser > .1 && !dy) G.position.y = Math.sin(t * 9) * .015; else G.position.y = 0; });
    },
    async lorong({ tahap = 0, kiri, kanan } = {}) {
      terang(true, "#8fb8e8"); const [aku] = await tok("aku"); const jet = tahap === 0, L = jet ? 4.4 : 7.5;
      G.add(kotak(L * 2, .2, 70, cat(jet ? "#6b7388" : "#d9d4c8", .9), 0, -.1, -25), kotak(.5, .04, 64, cat("#f0b92d", .7), 0, .03, -24));
      if (jet) { const d = cat("#c9cfdd", .7), r = cat("#8a93ab", .6); for (const s of [-1, 1]) G.add(kotak(.3, 5.6, 60, d, s * L, 2.8, -24)); for (let z = 6; z > -50; z -= 3.4) G.add(kotak(.5, 5.8, .35, r, -L + .2, 2.9, z), kotak(.5, 5.8, .35, r, L - .2, 2.9, z), kotak(L * 2, .35, .35, r, 0, 5.75, z), ...[-1, 1].map(s => bidang(1.5, 1.3, kaca("#bfe6ff", .85), s * (L - .17), 3, z - 1.7, 0, -s * Math.PI / 2))); G.add(bidang(5, 4, new THREE.MeshBasicMaterial({ color: "#fdf6e3" }), 0, 2.4, -50)); }
      else {
        G.add(kotak(.4, 6.5, 70, cat("#eef1f7", .8), L, 3.25, -25), kotak(L * 2, 6.5, .4, cat("#dfe6f8", .8), 0, 3.25, -48), plang("出口 →  入国審査", 7, 1.1, 0, 4.4, -47.6));
        for (let z = 4; z > -46; z -= 5) G.add(kotak(.25, 6.5, .25, cat("#8a93ab", .5), -L, 3.25, z), bola(.5, cat("#3f8f52", .9), L - 1, 1.15, z - 2), tabung(.4, .3, .8, cat("#b5673c", .8), L - 1, .4, z - 2));
        G.add(kotak(.16, .16, 60, cat("#8a93ab", .5), -L, 1.1, -22), pesawat(-16, 2.4, -12), pesawat(-22, 2.4, -34, 1.1), kotak(40, .2, 80, cat("#7d8496", .95), -28, -.4, -25));
      }
      taruh(aku, 0, 1.2, Math.PI);
      B.papan = {};
      for (const [k, x, data] of [["kiri", -2.7, kiri], ["kanan", 2.7, kanan]]) { if (!data) continue; const g = kumpul(kotak(3.4, 1.7, .2, cat("#123a70", .5), 0, 0, 0, 0, 0, 0, .1), plang(`${data[1]} ${data[0]}`, 3.2, 1, 0, .15, .13), plang(k === "kiri" ? "⬅" : "➡", .8, .5, 0, -.52, .13, "#ffd23f", "#161b36"), tabung(.05, .05, 1.6, cat("#8a93ab", .4), 0, 1.6, 0)); g.position.set(x, 3.9, -6.5); G.add(g); B.papan[k] = g; }
      cam([0, 5, 9.5], [0, 2.6, -5], 46);
      B.aksi = { async maju(k) { const x = k === "kiri" ? -2.4 : k === "kanan" ? 2.4 : 0; cam([x * .6, 5, 2.5], [x, 2.4, -12], 46, false, 2); await melangkah(aku, x, -7.5, 1300); } };
    },
    async imigrasi({ maju = 0 } = {}) {
      await ruangBandara(); const [aku, pt, a, b] = await tok("aku", "petugas", "teman1", "teman2");
      const [x, z] = pos(20.5, 55); G.add(meja(x, z), plang("入国審査", 3, .75, x, 3.9, z - 1.1), tabung(.05, .05, 2.6, cat("#8a93ab", .4), x - 1.6, 2.4, z - 1.1), tabung(.05, .05, 2.6, cat("#8a93ab", .4), x + 1.6, 2.4, z - 1.1));
      taruh(pt, x, z - 1.05, 0);
      const garis = kotak(3.6, .06, .22, cat("#ffd21f", .5), x, .05, z + 2.7); G.add(garis);
      const alat = kumpul(tabung(.06, .08, .55, cat("#23262e", .4), 0, 0, 0), bola(.22, cat("#23262e", .3), 0, .38, 0), tabung(.09, .09, .1, cat("#6fc3ff", .1, { emissive: "#1e5aa8" }), 0, .38, .2, Math.PI / 2)); alat.position.set(x + 1.05, 1.55, z + .15); G.add(alat);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) G.add(tabung(.07, .09, 1.1, cat("#cfd6df", .3, { metalness: .7 }), x + s * 2, .55, z + 2 + i * 1.7), kotak(.05, .09, 1.7, cat("#2f6fc4", .6), x + s * 2, 1.05, z + 2.85 + i * 1.7));
      taruh(aku, x, z + (maju === 2 ? 1.5 : maju === 1 ? 3.4 : 5.8), Math.PI);
      if (!maju) { taruh(a, x, z + 2, Math.PI); taruh(b, x, z + 3.9, Math.PI); }
      B.titik = { garis: V(x + 1.4, .15, z + 2.7), kamera: V(x + 1.05, 1.9, z + .15) };
      maju === 2 ? cam([x + 2.6, 4.4, z + 6.2], [x + .1, 1.9, z], 40) : cam([x + 3.2, 12.5, z + 7.4], [x + .1, .4, z + 1.9], 40);
      B.aksi = { jepret() { lapis.insertAdjacentHTML("beforeend", `<div class="t3-kilat"></div>`); setTimeout(() => lapis.querySelector(".t3-kilat")?.remove(), 700); } };
    },
    async loket() {
      await ruangBandara(); const [aku, pt] = await tok("aku", "petugas"); const [x, z] = pos(34, 58);
      G.add(meja(x, z, 4), plang("在留カード", 3, .75, x, 3.9, z - 1.1)); taruh(pt, x - .7, z - 1.05, .2); taruh(aku, x + .3, z + 1.8, Math.PI);
      const led = cat("#3ddc84", .3, { emissive: "#0f8a4a", emissiveIntensity: .8 }), mesin = kumpul(kotak(1.5, .8, .9, cat("#454c66", .35), 0, 0, 0, 0, 0, 0, .16), kotak(1.05, .07, .1, cat("#161b36", .4), 0, .1, .46), bola(.07, led, .55, .25, .46)); mesin.position.set(x + .9, 1.72, z); G.add(mesin);
      const kartu = kotak(.9, .05, .56, cat("#cfeede", .35), x + .9, 1.8, z + .15, 0, 0, 0, .02); kartu.visible = false; G.add(kartu);
      B.titik = { mesin: V(x + .9, 1.9, z + .4) };
      cam([x + 2.2, 4.6, z + 6], [x + .3, 1.8, z], 40);
      B.aksi = { async cetak() { cam([x + 1.4, 3.4, z + 3.4], [x + .9, 1.8, z], 38, false, 2); kartu.visible = true; let n = 0; await S.gerak(2000, (t) => { kartu.position.z = z + .15 + Math.floor(t * 10) / 10 * .75; if (++n % 12 === 0) M.bunyi.nada?.(520 + n * 4, .05, "square", .03); }); } };
    },
    async bagasi() {
      await ruangBandara(); const [aku] = await tok("aku"); const [x, z] = pos(50, 68), R = 1.7, P2 = 2.4;
      const ban = cat("#2d313b", .85), sisi = cat("#c9d0dc", .3, { metalness: .6 });
      G.add(kotak(P2 * 2, .7, R * 2 + .9, sisi, x, .35, z), tabung(R + .45, R + .45, .7, sisi, x - P2, .35, z), tabung(R + .45, R + .45, .7, sisi, x + P2, .35, z), kotak(P2 * 2, .08, R * 2 + .5, ban, x, .72, z), tabung(R + .25, R + .25, .08, ban, x - P2, .72, z), tabung(R + .25, R + .25, .08, ban, x + P2, .72, z),
        kotak(P2 * 2, .5, R * 2 - 1.5, sisi, x, .95, z), tabung(R - .75, R - .75, .5, sisi, x - P2, .95, z), tabung(R - .75, R - .75, .5, sisi, x + P2, .95, z), plang("手荷物受取所", 4.2, .9, x, 4, z - R - 1), tabung(.08, .08, 3.6, cat("#8a93ab", .4), x - 2.2, 1.9, z - R - 1), tabung(.08, .08, 3.6, cat("#8a93ab", .4), x + 2.2, 1.9, z - R - 1));
      const [tx, tz] = [x + 3.1, z + 3.9], logam = cat("#cfd6df", .3, { metalness: .8 });
      G.add(kotak(2, .14, 1.3, logam, tx, .45, tz), tabung(.05, .05, 1.5, logam, tx + .95, 1.2, tz - .55), tabung(.05, .05, 1.5, logam, tx + .95, 1.2, tz + .55), kotak(.1, .1, 1.2, cat("#2f6fc4", .4), tx + .95, 1.95, tz), ...[-.75, .75].flatMap(a => [-.5, .5].map(b => bola(.18, cat("#23262e", .6), tx + a, .18, tz + b))));
      taruh(aku, x - .4, z + 4.1, Math.PI);
      cam([x + .4, 12.5, z + 12.5], [x + .3, .4, z + .9], 40);
      B.belt = { x, z, R, L: P2 * 2, troli: V(tx - .1, .52, tz), aku };
    },
    async cukai() {
      await ruangBandara(); const [aku, pt] = await tok("aku", "petugas"); const [x, z] = pos(68, 79);
      G.add(meja(x, z, 4.2), plang("税関", 2.4, .75, x, 3.9, z - 1.1)); taruh(pt, x - .8, z - 1.05, .15); taruh(aku, x + .2, z + 2, Math.PI);
      const badan = koperBenda(WARNA_KOPER.青, true, "シール"); badan.position.set(x + .7, 1.3, z + .05); badan.rotation.x = -Math.PI / 2; badan.position.z = z + .8; G.add(badan);
      const tutupKoper = new THREE.Group(); tutupKoper.position.set(x + .7, 1.95, z - .72); tutupKoper.add(kotak(1.15, .08, 1.5, cat(WARNA_KOPER.青, .4), 0, 0, .75)); tutupKoper.visible = false; G.add(tutupKoper);
      B.titik = { tas: V(x + .7, 2.1, z + .1) };
      cam([x + 2.8, 5, z + 6.6], [x + .2, 1.8, z], 40);
      B.aksi = { async buka() { tutupKoper.visible = true; cam([x + 1.6, 5.4, z + 3.6], [x + .6, 1.6, z], 40, false, 2); await S.gerak(600, (t) => { tutupKoper.rotation.x = -t * 1.9; }); } };
    },
    async jemput({ papan: nm = "", dekat = false } = {}) {
      await ruangBandara(); const [aku, nisa, a, b] = await tok("aku", "nisa", "teman1", "teman3"); const [x, z] = pos(50, 70);
      G.add(plang("到着ロビー  Arrivals", 5.6, 1, x, 4.4, z - 4));
      const pegang = (o, isi, ox) => { taruh(o, x + ox, z - (o === nisa ? 0 : .5), -ox * .06); o.kanan.ke(-40, 138, 58); o.kiri.ke(40, 138, 58); const g = kumpul(kotak(1.7, .82, .1, cat("#b88a55", .8), 0, 0, 0), plang(isi, 1.58, .7, 0, 0, .06, "#fffdf5", "#161b36")); g.position.set(x + ox, 1.12, z + .6 - (o === nisa ? 0 : .5)); G.add(g); return g; };
      pegang(a, "SATO 様", -3); pegang(b, "NGUYEN 様", 3); const gn = pegang(nisa, nm + " さん", 0);
      taruh(aku, x - 1.6, z + 5.2, Math.PI - .3);
      B.titik = { nisa: V(x, 2.9, z + .6) };
      dekat ? cam([x + .6, 3.7, z + 5], [x, 2.2, z], 36) : cam([x + 1.6, 5.4, z + 12.4], [x - .2, 1.8, z], 40);
      B.aksi = { async dekati() { cam([x + .6, 3.7, z + 5], [x, 2.2, z], 36, false, 2); await melangkah(aku, x - 1.6, z + 2.6, 800); aku.grup.rotation.y = Math.PI - .5; } }; void gn;
    },
    /* di dalam mobil: kamera = mata penumpang (kursi depan kiri). Jepang: setir di kanan, mobil di jalur kiri */
    async mobil({ latar = "sabuk" } = {}) {
      terang(false, "#a9d6ff"); S.scene.fog = new THREE.Fog("#cfe8ff", 40, 130); const [nisa] = await tok("nisa"); const lain = await M.model("mobil");
      G.add(kotak(40, .2, 220, cat("#8fbf7a", .95), 0, -.25, -90), kotak(13, .1, 220, cat("#565b68", .95), 2.6, -.1, -90), kotak(3, .16, 220, cat("#c9c4b8", .95), -6.6, -.08, -90), kotak(.14, .02, 220, cat("#ffffff", .8), -3.4, 0, -90), kotak(.22, .02, 220, cat("#ffd23f", .8), 3, 0, -90));
      const lari = [], gerak = (o, z, cepat = 1, jauh = 120) => { o.position.z = z; G.add(o); lari.push({ o, cepat, jauh }); return o; };
      for (let i = 0; i < 24; i++) gerak(kotak(.22, .03, 2.4, cat("#ffffff", .8), -.2, 0, 0), -i * 5);
      const gedung = (x, warna, w, h, nama, latarP = "#123a70") => { const g = kumpul(kotak(w, h, 5, cat(warna, .85), 0, h / 2, 0, 0, 0, 0, .15)); for (let y = 1.6; y < h - .6; y += 1.5) for (let q = -1.6; q <= 1.6; q += 1.6) g.add(bidang(.05 + 1, .8, new THREE.MeshBasicMaterial({ color: "#bfe2ff" }), (x < 0 ? w / 2 + .06 : -w / 2 - .06), y, q, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2)); if (nama) { g.add(kotak(w + .3, 1, 5.2, cat(latarP, .5), 0, 3, 0), plang(nama, 4.2, .9, 0, 3, 2.75, latarP)); const s = plang(nama, 4.4, .95, x < 0 ? w / 2 + .2 : -w / 2 - .2, 3, 0, latarP); s.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(s); } g.position.x = x; return g; };
      const rumah = (x, warna) => { const atap = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.8, 4), cat("#8a3f36", .7)); atap.rotation.y = Math.PI / 4; atap.position.y = 3.9; const g = kumpul(kotak(4.4, 3, 4.4, cat(warna, .85), 0, 1.5, 0), atap, kotak(.06, 1.6, 1, cat("#6d4a2e", .7), x < 0 ? 2.23 : -2.23, .8, 0)); g.position.x = x; return g; };
      const W = ["#e8d7c3", "#cfe0ee", "#d9c7e0", "#c9ddc2", "#f0c9b0"];
      for (let i = 0; i < 9; i++) {
        const z = -i * 13.3 - 4;
        if (latar === "sabuk") { gerak(i % 3 === 0 ? gedung(-13, "#dfe6f8", 8, 5, "羽田空港", "#0b63a8") : pohon(-9, 0), z); if (i % 3 === 1) gerak(pesawat(15, 2, 0, .9), z); else gerak(pohon(11, 0), z); }
        else if (latar === "rumah") { gerak(i === 3 ? gedung(-11.5, "#f0c9b0", 6, 5.6, "シロセハウス", "#7d2f4a") : rumah(-11.5, W[i % 5]), z); gerak(rumah(13.5, W[(i + 2) % 5]), z - 5); gerak(i % 2 ? pohon(-8.4, 0) : tabung(.12, .16, 7, cat("#6b6f7c", .8), -8.4, 3.5, 0), z - 6); }
        else { gerak(gedung(-12.5, W[i % 5], 6, 5 + (i * 3 % 7), latar === "toko" && i % 3 === 0 ? "コンビニ" : latar === "toko" && i % 3 === 1 ? "🚉 駅" : "", i % 3 ? "#1f7a4d" : "#0b63a8"), z); gerak(gedung(14.5, W[(i + 2) % 5], 6, 7 + (i * 5 % 9), ""), z - 6); if (i % 2) gerak(pohon(-8.2, 0), z - 6); }
      }
      if (latar === "menara") { const m = cat("#e5483b", .5, { emissive: "#5a1410" }), p = cat("#f4f7fb", .5), T = new THREE.Group(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { T.add(M.pipa([[a * 7, 0, b * 7], [a * 2.8, 13, b * 2.8], [a * 1.1, 26, b * 1.1], [a * .3, 38, b * .3]], .55, m, 24)); } for (const [y, r, c] of [[6, 5, m], [13, 3.2, p], [20, 2, m], [27, 1.3, p]]) T.add(kotak(r * 2, .5, .4, c, 0, y, r), kotak(r * 2, .5, .4, c, 0, y, -r), kotak(.4, .5, r * 2, c, r, y, 0), kotak(.4, .5, r * 2, c, -r, y, 0)); T.add(kotak(7.4, 2.2, 7.4, p, 0, 13.5, 0, 0, 0, 0, .4), tabung(.2, .2, 9, m, 0, 42, 0)); T.position.set(-9, 0, -75); T.scale.setScalar(.8); G.add(T); }
      const lawan = (z) => { const m = lain.clone(true); m.rotation.y = -Math.PI / 2; m.scale.setScalar(.75); m.position.x = 6.2; return gerak(m, z, 2.3, 150); }; lawan(-30); lawan(-95);
      /* kabin: dasbor, setir, tiang kaca, spion, kap mobil. Mata penumpang di (-1.15, 3.2, 1.6) */
      const das = cat("#2b2f3d", .75), bod = cat("#f4f7fb", .3, { clearcoat: .8 }), kul = cat("#454c66", .85);
      const K = new THREE.Group(); G.add(K);
      K.add(kotak(5.4, .55, 1.1, das, 0, 1.95, -.7, 0, 0, 0, .22), kotak(5.4, 1.4, .3, das, 0, 1.2, -1.1), kotak(5.2, .16, 1.5, bod, 0, 1.78, -2.1, .05), kotak(1, .42, .06, cat("#161b36", .3, { emissive: "#123a70" }), .05, 2.1, -.12),
        kotak(.2, 2.9, .2, das, -2.75, 3.2, -.95, .38, 0, .12), kotak(.2, 2.9, .2, das, 2.75, 3.2, -.95, .38, 0, -.12), kotak(6, .34, 1.2, cat("#dfe6f8", .8), 0, 4.62, -.1), kotak(.7, .26, .1, das, 0, 4.18, -.5), kotak(.24, 1.3, 3, bod, -2.85, 1.6, .6), kotak(.24, 1.3, 3, bod, 2.85, 1.6, .6), kotak(5.6, .2, 3.4, kul, 0, .45, 1));
      const setir = kumpul(donat(.46, .07, das, 0, 0, 0, 0), kotak(.9, .08, .08, das, 0, 0, 0)); setir.position.set(1.15, 2.2, -.05); setir.rotation.x = -.35; K.add(setir);
      K.add(kotak(1.5, 2.2, .35, kul, 1.25, 2, 1.35, .1, 0, 0, .2));
      nisa.grup.position.set(1.2, 1.02, .75); nisa.grup.rotation.set(0, Math.PI, 0); nisa.grup.scale.setScalar(SKO); nisa.duduk(); nisa.kanan.ke(-34, 128, 66); nisa.kiri.ke(34, 128, 66); G.add(nisa.grup);
      const sabuk = cat("#23262e", .7), perak = cat("#cfd6df", .25, { metalness: .8 }), lepas = kumpul(kotak(.16, 1.1, .08, sabuk, -2.55, 2.5, .55, 0, 0, .1), kotak(.24, .3, .1, perak, -2.5, 1.9, .55)), pasang = kumpul(kotak(.16, 2.2, .08, sabuk, -1.75, 2, .55, 0, 0, -.9), kotak(.26, .22, .14, perak, -.95, 1.52, .6));
      pasang.visible = latar !== "sabuk"; lepas.visible = !pasang.visible; K.add(lepas, pasang);
      B.titik = { sabuk: V(-2.35, 2.25, .55) };
      cam([-1.5, 3.65, 4.5], [.65, 2.35, -3], 62);
      B.aksi = { pasang() { lepas.visible = false; pasang.visible = true; M.bunyi.nada?.(880, .08, "square", .05); } };
      jalan.push((dt, t) => { for (const l of lari) { l.o.position.z += dt * 11 * l.cepat; if (l.o.position.z > 9) l.o.position.z -= l.jauh; } const y = Math.sin(t * 13) * .012; K.position.y = y; setir.rotation.z = Math.sin(t * .8) * .05; kp.y = tp.y + y; });
    },
    /* turun dari mobil di Sendagi: peta permainan yang sama, mobil datang, pemain keluar dan berjalan ke Shirose House */
    async tiba({ pintu, jalur }) {
      terang(false, "#a9d6ff"); const P = await M.peta("sendagi", { bayangan: false, hemat }); G.add(P.grup);
      const [aku, nisa] = await tok("aku", "nisa"), mobil = await M.model("mobil"); const di = (px, py) => { const [x, z] = M.dariPersen(px, py); return V(x, P.tinggi(x, z) + .03, z); };
      const [a, b, c] = jalur.map(([x, y]) => di(x, y)), d = di(pintu.x, pintu.y); mobil.position.copy(a); mobil.scale.setScalar(.8); mobil.rotation.y = Math.PI; G.add(mobil);
      /* kamera tinggi dan curam supaya atap, pohon, dan kabel tidak menghalangi */
      const atas = (v, jauh = 1, langsung = true) => cam([v.x + 2 * jauh, v.y + 27 * jauh, v.z + 15 * jauh], [v.x, v.y + .8, v.z], 36, langsung, 2.4);
      atas(b);
      const datang = S.gerak(2600, (t) => { mobil.position.lerpVectors(a, b, 1 - (1 - t) * (1 - t)); });
      B.aksi = {
        datang: () => datang,
        async turun() {
          const s = .42; taruh(aku, c.x, c.z, 0, c.y, s); taruh(nisa, b.x + 1.6, b.z + 2.2, -.6, b.y, s);
          let ikut = true; jalan.push(() => { if (ikut) atas(aku.grup.position, .62, false); });
          const tengah = V().lerpVectors(c, d, .55); tengah.z = c.z - .5;
          await melangkah(aku, tengah.x, tengah.z, 1600); await melangkah(aku, d.x, d.z, 1500); aku.grup.rotation.y = 0;
          ikut = false; cam([d.x + 2.5, d.y + 9, d.z + 10], [d.x, d.y + 1.2, d.z], 36, false, 1.6);
        },
      };
    },
  };

  const T = {
    tiga: true, S,
    async set(nm, opsi) { bersih(); const g = gen; await SET[nm](opsi); if (g !== gen) throw Error("ganti"); },
    /** tunggu benda diketuk */
    sentuh(k, label) { const m = tempel(B.titik[k], { k, label, kelas: "tb-sentuh" }); return new Promise(r => { m.el.onclick = () => { m.lepas(); r(); }; }); },
    /** papan petunjuk: mengembalikan pemasang penangan, yang mengembalikan pembersih */
    pilih(daftar) { const L = daftar.map(([k, label]) => tempel(B.papan[k], { k, kelas: "tb-sentuh polos" })); daftar.forEach(([, label], i) => L[i].el.setAttribute("aria-label", label)); return (tangani) => { L.forEach(m => { m.el.onclick = () => tangani(m.el.dataset.k); }); return () => L.forEach(m => m.lepas()); }; },
    /** koper berputar di ban berjalan. semua = [{w, b, t}] */
    koper(semua) {
      const { x, z, R, L, troli, aku } = B.belt, busur = Math.PI * R, keliling = 2 * L + 2 * busur;
      const di = (s) => { s = ((s % keliling) + keliling) % keliling; if (s < L) return [x - L / 2 + s, z + R - .35, 0]; s -= L; if (s < busur) { const a = s / R; return [x + L / 2 + Math.sin(a) * (R - .35), z + Math.cos(a) * (R - .35), a]; } s -= busur; if (s < L) return [x + L / 2 - s, z - R + .35, Math.PI]; const a = (s - L) / R; return [x - L / 2 - Math.sin(a) * (R - .35), z - Math.cos(a) * (R - .35), Math.PI + a]; };
      const K = semua.map((k, i) => { const g = koperBenda(WARNA_KOPER[k.w], k.b, k.t); g.scale.setScalar(.82); G.add(g); const m = tempel(g, { k: "koper", kelas: "polos tb-koper", dy: .8 }); m.el.dataset.ciri = `${k.w}-${k.b ? 1 : 0}-${k.t}`; m.el.setAttribute("aria-label", `Koper ${k.w} ${k.b ? "besar" : "kecil"} ${k.t}`); return { g, m, s: i * keliling / semua.length, diam: false }; });
      const letak = (o) => { const [px, pz, ry] = di(o.s); o.g.position.set(px, .76, pz); o.g.rotation.y = -ry + Math.PI * (ry > Math.PI / 2 && ry < 4.7 ? 1 : 0); };
      let stop = false; K.forEach(letak); jalan.push((dt) => { if (!stop) K.forEach(o => { o.s += dt * .8; letak(o); }); });
      return {
        saatDipilih: (f) => K.forEach((o, i) => { o.m.el.onclick = () => f(i); }),
        async ambil(i) { stop = true; K.forEach(o => o.m.lepas()); const o = K[i], a = o.g.position.clone(); cam([x + 3.5, 8.5, z + 12], [x + 1.6, .8, z + 2.6], 40, false, 2); melangkah(aku, troli.x - 1.8, troli.z + .4, 900).then(() => { aku.grup.rotation.y = Math.PI / 2; }); await S.gerak(900, (t) => { o.g.position.lerpVectors(a, troli, t); o.g.position.y += Math.sin(t * Math.PI) * 2.2; o.g.rotation.y *= 1 - t * .2; }); o.g.rotation.y = 0; },
      };
    },
    async aksi(n, ...x) { return B.aksi?.[n]?.(...x); },
    tutup() { bersih(); S.tutup(); lapis.remove(); },
  };
  return T;
}
