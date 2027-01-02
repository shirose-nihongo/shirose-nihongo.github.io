/* MINI GAME 3D pelatihan SSW: 3d-angkat, 3d-pilah, 3d-pasang, 3d-kendali, 3d-pesawat. Isinya diatur JSON (data/latih-ssw/*.json).
 * Dipasang lewat pasang() dari latih-ssw.js; perangkat tanpa WebGL jatuh ke adegan "urut". */
import * as THREE from "./vendor/three.module.min.js";
import { furi } from "./dunia-label.js?v=20270102c";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ja = (s) => `<span lang="ja">${furi(esc(s))}</span>`;
const ucap = (s) => { try { const u = new SpeechSynthesisUtterance(String(s).replace(/\[[^\]]*\]/g, "")); u.lang = "ja-JP"; u.rate = .92; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} };
const sfx = (n) => window.Musik?.sfx(n);
const acak = (l) => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
export const adaWebGL = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } };

/* ---------- bahan bersama ---------- */
const M = {};
const mat = (c) => M[c] || (M[c] = new THREE.MeshLambertMaterial({ color: c }));
const pasangKe = (induk, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); induk.add(m); return m; };
const balok = (g, c, w, h, d, x, y, z) => pasangKe(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)), x, y, z);
const silinder = (g, c, r, h, x, y, z, r2 = r, n = 14) => pasangKe(g, new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, n), mat(c)), x, y, z);
const grup = (induk, x = 0, y = 0, z = 0) => pasangKe(induk, new THREE.Group(), x, y, z);
function orang(induk, baju = "#2c5aa0", helm = "#f4c430") {
  const g = grup(induk), badan = grup(g);
  for (const s of [-1, 1]) balok(g, "#33405c", .22, .7, .26, s * .17, .35, 0);
  balok(badan, baju, .66, .8, .4, 0, 1.1, 0);
  const tangan = [-1, 1].map(s => { const t = grup(badan, s * .43, 1.42, 0); balok(t, baju, .18, .66, .2, 0, -.3, 0); return t; });
  pasangKe(badan, new THREE.Mesh(new THREE.SphereGeometry(.27, 14, 10), mat("#f1c9a5")), 0, 1.76, 0);
  pasangKe(badan, new THREE.Mesh(new THREE.SphereGeometry(.31, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(helm)), 0, 1.84, 0);
  g.userData = { badan, tangan };
  return g;
}

/* panggung 3D: kanvas + kamera + lampu + animasi. Berhenti sendiri saat kanvas hilang dari halaman. */
function panggung(w, { mata = [0, 7, 10], lihat = [0, .6, 0], lantai = "#c9b48a", langit = "#bfe3f5" } = {}) {
  const kanvas = document.createElement("canvas"); kanvas.className = "lt-3d"; kanvas.setAttribute("role", "img"); kanvas.setAttribute("aria-label", "Adegan 3D");
  kanvas.style.cssText = "width:100%;height:min(46vh,300px);display:block;border-radius:10px;touch-action:manipulation";
  w.appendChild(kanvas);
  const R = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true });
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const S = new THREE.Scene(); S.background = new THREE.Color(langit);
  const K = new THREE.PerspectiveCamera(42, 1.6, .1, 200);
  S.add(new THREE.HemisphereLight("#ffffff", "#8a7a66", 2.2));
  const surya = new THREE.DirectionalLight("#fff2d8", 1.6); surya.position.set(5, 9, 6); S.add(surya);
  balok(S, lantai, 40, .2, 40, 0, -.1, 0);
  const P = { S, K, kanvas, tiap: [], gerak: [] };
  const ukur = () => {
    const lw = kanvas.clientWidth || 320, lh = kanvas.clientHeight || 220;
    R.setSize(lw, lh, false); K.aspect = lw / lh;
    const jauh = Math.max(1, 1.2 / K.aspect);   // layar sempit: kamera mundur supaya semua benda tetap masuk
    K.position.set(mata[0], lihat[1] + (mata[1] - lihat[1]) * jauh, lihat[2] + (mata[2] - lihat[2]) * jauh);
    K.lookAt(...lihat); K.updateProjectionMatrix();
  };
  let lalu = performance.now(), ukuran = "";
  const putar = (t) => {
    if (!kanvas.isConnected) { R.dispose(); R.forceContextLoss(); S.traverse(o => o.geometry?.dispose()); return; }
    const dt = Math.min(.05, (t - lalu) / 1000); lalu = t;
    const u = kanvas.clientWidth + "x" + kanvas.clientHeight; if (u !== ukuran) { ukuran = u; ukur(); }
    P.gerak = P.gerak.filter(a => { a.t = Math.min(1, a.t + dt / a.lama); const q = a.t * a.t * (3 - 2 * a.t); a.fn(q); if (a.t >= 1) { a.selesai(); return false; } return true; });
    for (const f of P.tiap) f(dt);
    R.render(S, K); requestAnimationFrame(putar);
  };
  /* animasi q: 0 → 1 */
  P.anim = (lama, fn) => new Promise(selesai => { P.gerak.push({ t: 0, lama: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? .01 : lama, fn, selesai }); });
  P.ke = (o, [x, y, z], lama = .5, lengkung = 0) => { const a = o.position.clone(); return P.anim(lama, q => o.position.set(a.x + (x - a.x) * q, a.y + (y - a.y) * q + Math.sin(q * Math.PI) * lengkung, a.z + (z - a.z) * q)); };
  /* ketuk benda 3D: daftar [objek, fungsi] */
  P.ketuk = (daftar) => {
    const ray = new THREE.Raycaster();
    kanvas.onpointerdown = (e) => {
      const r = kanvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), K);
      let dekat = null;
      for (const [o, fn] of daftar) { const h = ray.intersectObject(o, true)[0]; if (h && (!dekat || h.distance < dekat.d)) dekat = { d: h.distance, fn }; }
      dekat?.fn();
    };
  };
  requestAnimationFrame(putar);
  return P;
}

const tombolLanjut = (w, lanjut, teks = "Lanjut →") => { const b = document.createElement("button"); b.type = "button"; b.className = "btn lt-lanjut"; b.textContent = teks; b.onclick = lanjut; w.appendChild(b); };
const bagian = (w, html) => { const d = document.createElement("div"); d.innerHTML = html; w.appendChild(d); return d; };
const info = (el, html) => { el.innerHTML = html; };
const salah = (b) => { sfx("salah"); b?.classList.add("salah"); setTimeout(() => b?.classList.remove("salah"), 450); };
const kepala = (w, a) => { bagian(w, `<b>${furi(esc(a.judul))}</b>${a.jp ? `<p class="lt-jp">${ja(a.jp)} <button type="button" class="lt-spk" aria-label="Dengarkan">🔊</button></p>` : ""}`); const s = w.querySelector(".lt-spk"); if (s) s.onclick = () => ucap(a.jp); };

/* ---------- 3d-angkat: { judul, jp?, bentuk?: "kayu"|"kotak"|"karung", benda: [[jp, id]], tujuan: [jp, id] } ----------
 * Tiap benda: turunkan badan → angkat → bawa dan taruh. Urutan salah = ulang langkah. */
const SIKAP = [["腰[こし]を落[お]とす", "Turunkan pinggang"], ["持[も]ち上[あ]げる", "Angkat"], ["運[はこ]んで置[お]く", "Bawa dan taruh"]];
function angkat(w, a, lanjut) {
  kepala(w, a);
  const P = panggung(w), n = a.benda.length, pekerja = orang(P.S); pekerja.position.set(0, 0, .5);
  const buat = (i) => { const g = grup(P.S, -3.6, 0, -1.8 + i * (3.6 / Math.max(1, n - 1))); if (a.bentuk === "kayu") { const m = silinder(g, "#b9813f", .22, 1.7, 0, .22, 0); m.rotation.z = Math.PI / 2; } else if (a.bentuk === "karung") { const m = pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 8), mat("#d8c49a")), 0, .35, 0); m.scale.set(1.3, .75, 1); } else { balok(g, "#c98d4b", .9, .6, .7, 0, .3, 0); balok(g, "#e7c48a", .14, .62, .72, 0, .31, 0); } return g; };
  const benda = a.benda.map((_, i) => buat(i));
  balok(P.S, "#3a9d5d", 2.4, .04, 4.4, 3.6, .02, 0);
  for (const [x, z] of [[2.4, -2.2], [4.8, -2.2], [2.4, 2.2], [4.8, 2.2]]) silinder(P.S, "#f27b21", .18, .6, x, .3, z, .03);
  const d = bagian(w, `<p class="lt-info" role="status"></p><div class="lt-pil">${SIKAP.map(([jp, id], i) => `<button type="button" class="btn ghost" data-s="${i}">${ja(jp)}<br><small>${esc(id)}</small></button>`).join("")}</div>`);
  const p = d.querySelector(".lt-info"), { badan, tangan } = pekerja.userData;
  let i = 0, s = 0, sibuk = false;
  const tugas = () => info(p, `${i + 1}/${n}: ${ja(a.benda[i][0])} = ${esc(a.benda[i][1])} → ${ja(a.tujuan[0])} (${esc(a.tujuan[1])})`);
  const lengan = (v) => tangan.forEach(t => { t.rotation.x = v; });
  tugas(); P.ke(pekerja, [-2.6, 0, benda[0].position.z], .5);
  d.querySelectorAll("[data-s]").forEach(b => { b.onclick = async () => {
    if (sibuk || i >= n) return;
    if (+b.dataset.s !== s) return salah(b);
    sibuk = true; sfx("benar"); ucap(SIKAP[s][0]);
    const o = benda[i];
    if (s === 0) await P.anim(.45, q => { badan.position.y = -.5 * q; badan.rotation.x = 0; lengan(-1.1 * q); });
    else if (s === 1) { P.anim(.5, q => { badan.position.y = -.5 * (1 - q); lengan(-1.1 - .35 * q); }); await P.ke(o, [pekerja.position.x - .75, .75, o.position.z], .5); }
    else {
      const z = -1.6 + i * (3.2 / Math.max(1, n - 1)), asal = o.position.clone(), ap = pekerja.position.clone();
      await P.anim(1.1, q => { pekerja.position.set(ap.x + (2.7 - ap.x) * q, 0, ap.z + (z - ap.z) * q); o.position.set(asal.x + (3.6 - asal.x) * q, asal.y, asal.z + (z - asal.z) * q); });
      await P.ke(o, [3.6, 0, z], .35); lengan(0); i++;
      if (i < n) P.ke(pekerja, [-2.6, 0, benda[i].position.z], .7);
    }
    s = (s + 1) % 3; sibuk = false;
    if (i >= n) { info(p, "よくできました。Semua sudah di tempatnya."); sfx("lulus"); tombolLanjut(w, lanjut); } else if (s === 0) tugas();
  }; });
  P.ketuk([]);
}

/* ---------- 3d-pilah: { judul, jp?, wadah: [[jp, id, warna]], benda: [[jp, id, indeksWadah]] } ---------- */
function pilah(w, a, lanjut) {
  kepala(w, a);
  const P = panggung(w, { mata: [0, 6.5, 9], lantai: "#b9c2c9" }), n = a.wadah.length, jarak = Math.min(2.4, 7.2 / n);
  const bak = a.wadah.map(([, , warna], i) => { const g = grup(P.S, (i - (n - 1) / 2) * jarak, 0, -1.2), t = jarak * .72; balok(g, warna, t, .1, t, 0, .05, 0); for (const s of [-1, 1]) { balok(g, warna, t, 1.1, .1, 0, .55, s * t / 2); balok(g, warna, .1, 1.1, t, s * t / 2, .55, 0); } return g; });
  const d = bagian(w, `<p class="lt-info" role="status"></p><div class="lt-pil">${a.wadah.map(([jp, id, warna], i) => `<button type="button" class="btn ghost" data-w="${i}" style="border-left:12px solid ${esc(warna)}">${ja(jp)}<br><small>${esc(id)}</small></button>`).join("")}</div>`);
  const p = d.querySelector(".lt-info"), urutan = acak(a.benda);
  let i = 0, barang = null, sibuk = false;
  const baru = () => {
    const [jp, id, k] = urutan[i];
    barang = grup(P.S, 0, 0, 1.8);
    const warna = ["#a86f3e", "#7d8a96", "#d9d2c0", "#5b6d4e", "#c4572f"][(k + jp.length) % 5];
    if (jp.length % 2) balok(barang, warna, .8, .55, .65, 0, .3, 0); else silinder(barang, warna, .38, .7, 0, .35, 0);
    barang.scale.setScalar(.01); P.anim(.25, q => barang.scale.setScalar(.01 + q));
    info(p, `${i + 1}/${urutan.length}: <b>${ja(jp)}</b> = ${esc(id)}. Masukkan ke wadah mana?`); ucap(jp);
  };
  const pilih = async (k) => {
    if (sibuk || i >= urutan.length) return;
    const tombol = d.querySelector(`[data-w="${k}"]`);
    if (k !== urutan[i][2]) { salah(tombol); const x = barang.position.x; P.anim(.35, q => { barang.position.x = x + Math.sin(q * 18) * .2 * (1 - q); }); return; }
    sibuk = true; sfx("benar");
    await P.ke(barang, [bak[k].position.x, .25, bak[k].position.z], .6, 2);
    barang.scale.setScalar(.6); i++; sibuk = false;
    if (i < urutan.length) baru(); else { info(p, "分別[ぶんべつ]できました！Semua terpilah benar.".replace("分別[ぶんべつ]", furi("分別[ぶんべつ]"))); sfx("lulus"); tombolLanjut(w, lanjut); }
  };
  d.querySelectorAll("[data-w]").forEach(b => { b.onclick = () => pilih(+b.dataset.w); });
  P.ketuk(bak.map((g, k) => [g, () => pilih(k)]));
  baru();
}

/* ---------- 3d-pasang: { judul, jp?, bentuk: "perancah"|"tulangan"|"bedeng"|"kemas"|"kontainer"|"selang"|"susun", bagian: [[jp, id]] (urutan benar) } ---------- */
const BENTUK = {
  perancah: [
    (g) => { for (const x of [-2, 2]) for (const z of [-.7, .7]) balok(g, "#6b7280", .45, .12, .45, x, .06, z); },
    (g) => { for (const x of [-2, 2]) for (const z of [-.7, .7]) silinder(g, "#c0c7ce", .08, 3.4, x, 1.8, z); },
    (g) => { for (const y of [.9, 2.3]) for (const z of [-.7, .7]) balok(g, "#c0c7ce", 4.1, .1, .1, 0, y, z); },
    (g) => { for (const s of [-1, 1]) { const m = balok(g, "#e0a030", 4.3, .08, .08, 0, 1.6, -.72); m.rotation.z = s * .33; } },
    (g) => { balok(g, "#b9813f", 4.2, .12, 1.5, 0, 2.38, 0); },
    (g) => { for (const y of [3, 3.4]) for (const z of [-.7, .7]) balok(g, "#f4c430", 4.1, .08, .08, 0, y, z); },
    (g) => { balok(g, "#2c5aa0", 4.2, .35, .08, 0, 2.6, .78); },
  ],
  tulangan: [
    (g) => { balok(g, "#8d877c", 5, .15, 3, 0, .08, 0); },
    (g) => { for (const x of [-2, -.7, .7, 2]) for (const z of [-1, 1]) balok(g, "#d9d2c0", .25, .2, .25, x, .25, z); },
    (g) => { for (const z of [-1, -.33, .33, 1]) balok(g, "#7a4a32", 4.6, .09, .09, 0, .4, z); },
    (g) => { for (let x = -2.1; x <= 2.2; x += .7) balok(g, "#8a5a3c", .09, .09, 2.5, x, .49, 0); },
    (g) => { for (let x = -2.1; x <= 2.2; x += .7) for (const z of [-1, -.33, .33, 1]) balok(g, "#30343a", .16, .16, .16, x, .45, z); },
    (g) => { for (const z of [-1.4, 1.4]) balok(g, "#b9813f", 5, .8, .15, 0, .55, z); for (const x of [-2.5, 2.5]) balok(g, "#b9813f", .15, .8, 2.9, x, .55, 0); },
    (g) => { balok(g, "#9ea3a8", 4.85, .5, 2.65, 0, .42, 0); },
  ],
  bedeng: [
    (g) => { balok(g, "#8a6a45", 5.4, .12, 2.8, 0, .06, 0); },
    (g) => { balok(g, "#5d4128", 4.8, .42, 1.9, 0, .32, 0); },
    (g) => { for (let x = -2; x <= 2; x += .8) balok(g, "#3a2718", .34, .08, .34, x, .55, 0); },
    (g) => { for (let x = -2; x <= 2; x += .8) pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), mat("#f3e3a3")), x, .6, 0); },
    (g) => { for (let x = -2; x <= 2; x += .8) balok(g, "#6b4a2c", .4, .08, .4, x, .66, 0); },
    (g) => { for (let x = -2; x <= 2; x += .8) { silinder(g, "#57a63a", .04, .4, x, .9, 0); pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.17, 8, 6), mat("#6cc24a")), x, 1.14, 0).scale.y = .6; } },
    (g) => { for (let x = -2; x <= 2; x += .8) for (const y of [1.5, 1.85]) pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), mat("#4aa3e0")), x, y, (x * 7 % 1) * .3); },
  ],
  kemas: [
    (g) => { balok(g, "#6b7280", 5, .3, 2.4, 0, .75, 0); for (const x of [-2.2, 2.2]) for (const z of [-.9, .9]) balok(g, "#6b7280", .18, .7, .18, x, .35, z); },
    (g) => { balok(g, "#fdfdfd", 1.8, .18, 1.3, 0, 1, 0); },
    (g) => { for (const [x, z, c] of [[-.45, -.25, "#e07a3a"], [.35, -.2, "#57a63a"], [-.2, .3, "#f3d46b"], [.5, .35, "#c4572f"]]) pasangKe(g, new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), mat(c)), x, 1.22, z).scale.y = .7; },
    (g) => { balok(g, "#8a8f96", .9, .18, .9, 2, 1, 0); balok(g, "#1f8a4c", .5, .24, .05, 2, 1.02, .46); },
    (g) => { pasangKe(g, new THREE.Mesh(new THREE.BoxGeometry(1.86, .45, 1.36), new THREE.MeshLambertMaterial({ color: "#bfe6ff", transparent: true, opacity: .35 })), 0, 1.26, 0); },
    (g) => { balok(g, "#ffffff", .75, .02, .45, .35, 1.5, .3); balok(g, "#222222", .5, .025, .07, .35, 1.5, .34); },
    (g) => { balok(g, "#b9813f", 1.6, .9, 1.4, -2, 1.35, 0); balok(g, "#e7c48a", .2, .92, 1.42, -2, 1.36, 0); },
  ],
  kontainer: [
    (g) => { balok(g, "#e8eef5", 3, 2, 2.4, 3.2, 2.2, -.6); balok(g, "#30343a", 1.2, .9, .1, 3.2, 2.1, .62); },
    (g) => { balok(g, "#f4c430", 2.4, .25, 2, -.6, .6, 0); for (const x of [-1.5, .3]) for (const z of [-.9, .9]) { const r = silinder(g, "#222222", .3, .22, x, .3, z); r.rotation.x = Math.PI / 2; } },
    (g) => { balok(g, "#c0c7ce", 1.8, 1.5, 1.8, -.6, 1.5, 0); balok(g, "#2c5aa0", 1.82, .3, 1.82, -.6, 1.7, 0); },
    (g) => { for (const x of [-1.6, .4]) for (const z of [-.95, .95]) balok(g, "#c4572f", .2, .25, .15, x, .85, z); },
    (g) => { balok(g, "#57a63a", .25, .25, .25, .9, .9, 1); },
    (g) => { balok(g, "#f4c430", .15, 1.6, .15, 1.4, 1.3, .9); balok(g, "#f4c430", .15, 1.6, .15, 1.4, 1.3, -.9); },
    (g) => { orang(g, "#e07a3a", "#ffffff").position.set(-2.6, 0, .8); },
  ],
  selang: [
    (g) => { balok(g, "#dfe6ee", 6, 1.6, 1.2, 0, 2.6, -1.6); },
    (g) => { balok(g, "#2c5aa0", 2.4, 1, 1.4, -2.2, .9, .8); for (const x of [-3, -1.4]) { const r = silinder(g, "#222222", .35, 1.6, x, .35, .8); r.rotation.x = Math.PI / 2; } },
    (g) => { balok(g, "#30343a", .5, .5, .1, .6, 2.4, -.98); },
    (g) => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.2, 1, .8), new THREE.Vector3(0, .3, .6), new THREE.Vector3(.5, 1.4, 0), new THREE.Vector3(.6, 2.4, -.95)]); pasangKe(g, new THREE.Mesh(new THREE.TubeGeometry(c, 32, .1, 8), mat("#1a1d22"))); },
    (g) => { balok(g, "#57a63a", .25, .25, .25, -1.4, 1.6, 1.3); },
    (g) => { orang(g, "#e07a3a", "#ffffff").position.set(2.2, 0, .6); },
    (g) => { for (const x of [-3.6, 3.4]) silinder(g, "#f27b21", .2, .7, x, .35, 1.8, .03); },
  ],
  susun: Array.from({ length: 9 }, (_, i) => (g) => { balok(g, ["#2c5aa0", "#e07a3a", "#3a7d5b", "#c0c7ce"][i % 4], 1.1, .6, 1.1, (i % 3 - 1) * 1.3, .3 + Math.floor(i / 3) * .65, 0); }),
};
function pasangBagian(w, a, lanjut) {
  kepala(w, a);
  const P = panggung(w, { mata: [1.5, 5.2, 8], lihat: [0, 1.1, 0] }), B = BENTUK[a.bentuk] || BENTUK.susun;
  const d = bagian(w, `<p class="lt-info" role="status">Pasang sesuai urutan yang benar.</p><div class="lt-pil">${acak(a.bagian.map((l, i) => [l, i])).map(([[jp, id], i]) => `<button type="button" class="btn ghost" data-i="${i}">${ja(jp)}<br><small>${esc(id)}</small></button>`).join("")}</div>`);
  const p = d.querySelector(".lt-info"); let n = 0;
  d.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
    if (+b.dataset.i !== n) return salah(b);
    sfx("benar"); ucap(a.bagian[n][0]); b.disabled = true; b.classList.add("ok");
    const g = grup(P.S, 0, 3, 0); B[n % B.length](g); P.ke(g, [0, 0, 0], .5);
    info(p, `${++n}/${a.bagian.length}: ${ja(a.bagian[n - 1][0])}`);
    if (n === a.bagian.length) { sfx("lulus"); tombolLanjut(w, lanjut); }
  }; });
}

/* ---------- 3d-kendali: { judul, jp?, jenis: "ekskavator"|"bulldozer"|"forklift"|"traktor"|"polisher", kali?, periksa?: [[jp, id]], catatan? } ----------
 * Periksa dulu, lalu dua tuas: kiri = jalan dan belok, kanan = turun/naik alat kerja. Pemandu memberi aba-aba dalam bahasa Jepang. */
const ABA = { maju: ["前[まえ]へ", "maju"], kiri: ["左[ひだり]へ", "belok kiri"], kanan: ["右[みぎ]へ", "belok kanan"], turun: ["下[さ]げて", "turunkan"], naik: ["上[あ]げて", "naikkan"], habis: ["オーライ、終[お]わりです", "oke, selesai"] };
function buatMesin(induk, jenis) {
  const g = grup(induk), alat = grup(g);
  const roda = (r, x, z) => { const m = silinder(g, "#222222", r, .28, x, r, z); m.rotation.z = Math.PI / 2; };
  if (jenis === "ekskavator" || jenis === "bulldozer") for (const x of [-.75, .75]) balok(g, "#2a2a2a", .42, .45, 2.2, x, .23, 0);
  else if (jenis !== "polisher") for (const z of [-.6, .6]) for (const x of [-.75, .75]) roda(jenis === "traktor" && z < 0 ? .55 : .36, x, z);
  if (jenis === "ekskavator") { balok(g, "#f4c430", 1.5, .8, 1.5, 0, .85, -.2); balok(g, "#f4c430", .7, .8, .8, -.4, 1.6, -.1); balok(g, "#9fd0e8", .6, .5, .05, -.4, 1.65, .31); const l = balok(alat, "#f4c430", .22, .22, 1.5, .35, 1.35, .9); l.rotation.x = -.35; balok(alat, "#f4c430", .18, 1.1, .18, .35, 1, 1.65); balok(alat, "#6b7280", .8, .4, .5, .35, .45, 1.8); }
  else if (jenis === "bulldozer") { balok(g, "#f4c430", 1.3, .7, 1.7, 0, .8, -.1); balok(g, "#f4c430", .9, .8, .8, 0, 1.5, -.45); balok(alat, "#8a8f96", 2.2, .8, .18, 0, .5, 1.35); }
  else if (jenis === "forklift") { balok(g, "#e07a3a", 1.4, .8, 1.5, 0, .85, -.25); for (const x of [-.6, .6]) balok(g, "#30343a", .1, 1.4, .1, x, 1.9, -.7); balok(g, "#30343a", 1.35, .1, 1, 0, 2.6, -.5); balok(g, "#30343a", 1.2, 2.2, .12, 0, 1.2, .6); for (const x of [-.4, .4]) balok(alat, "#c0c7ce", .16, .1, 1.2, x, .25, 1.25); }
  else if (jenis === "traktor") { balok(g, "#c4572f", 1, .6, 1.8, 0, .85, .1); balok(g, "#c4572f", 1, .8, .7, 0, 1.4, -.55); balok(alat, "#6b7280", 1.8, .25, .5, 0, .3, -1.4); for (let x = -.7; x <= .7; x += .35) balok(alat, "#30343a", .08, .35, .08, x, .05, -1.4); }
  else { silinder(g, "#30343a", .75, .18, 0, .3, .3); balok(g, "#c4572f", .5, .45, .5, 0, .6, .3); const t = balok(g, "#c0c7ce", .1, 1.5, .1, 0, 1.1, -.35); t.rotation.x = -.6; balok(g, "#222222", .8, .1, .1, 0, 1.7, -.78); silinder(alat, "#4aa3e0", .68, .1, 0, .16, .3); orang(g, "#3a7d5b", "#ffffff").position.set(0, 0, -1.3); }
  g.userData = { alat };
  return g;
}
function kendali(w, a, lanjut) {
  kepala(w, a);
  if (a.catatan) bagian(w, `<p><small>⚠️ ${furi(esc(a.catatan))}</small></p>`);
  const mulai = () => {
    const polisher = a.jenis === "polisher", kali = a.kali || 3;
    const P = panggung(w, { mata: [0, 10, 10], lihat: [0, 0, 0], lantai: polisher ? "#d9d4c8" : "#c2a878" });
    const m = buatMesin(P.S, a.jenis), { alat } = m.userData; m.position.set(0, 0, 2.5); m.rotation.y = Math.PI;
    const ambil = grup(P.S, -4, 0, -2.5), taruh = grup(P.S, 4, 0, -2.5);
    const titik = [];
    if (polisher) for (let i = 0; i < kali; i++) titik.push(silinder(P.S, "#8a6a45", .75, .04, [-3.4, 3.4, 0, -2, 2][i % 5], .03, [-2, -1, -3.2, 2.6, 2.2][i % 5]));
    else {
      silinder(ambil, "#6b4a2c", 1.1, .7, 0, .35, 0, .15, 10);
      balok(taruh, "#2c5aa0", 2.2, .35, 1.8, 0, .18, 0); for (const s of [-1, 1]) { balok(taruh, "#2c5aa0", 2.2, .5, .12, 0, .55, s * .85); balok(taruh, "#2c5aa0", .12, .5, 1.8, s * 1.05, .55, 0); }
    }
    orang(P.S, "#e07a3a", "#ffffff").position.set(0, 0, -4.4);
    const muatan = grup(P.S); silinder(muatan, "#6b4a2c", .45, .5, 0, 0, 0, .1, 8); muatan.visible = false;
    const d = bagian(w, `<p class="lt-info lt-jp" role="status"></p><p class="lt-kali"></p><div style="display:flex;justify-content:space-between;gap:12px;user-select:none;touch-action:none">
<div style="display:grid;grid-template-columns:repeat(3,52px);gap:4px"><span></span><button type="button" class="btn" data-k="maju" aria-label="Maju">▲</button><span></span><button type="button" class="btn" data-k="kiri" aria-label="Belok kiri">◀</button><button type="button" class="btn" data-k="mundur" aria-label="Mundur">▼</button><button type="button" class="btn" data-k="kanan" aria-label="Belok kanan">▶</button><small style="grid-column:1/4;text-align:center">Tuas kiri: jalan</small></div>
<div style="display:grid;grid-template-columns:72px;gap:4px"><button type="button" class="btn" data-k="naik" aria-label="Naikkan alat">⤒</button><button type="button" class="btn" data-k="turun" aria-label="Turunkan alat">⤓</button><small style="text-align:center">Tuas kanan: ${polisher ? "sikat" : "alat"}</small></div></div>`);
    const p = d.querySelector(".lt-info"), pk = d.querySelector(".lt-kali"), tekan = new Set();
    d.querySelectorAll("[data-k]").forEach(b => {
      const k = b.dataset.k;
      b.onpointerdown = (e) => { e.preventDefault(); tekan.add(k); };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => tekan.delete(k);
      b.oncontextmenu = (e) => e.preventDefault();
      b.onclick = (e) => { if (e.detail === 0) { tekan.add(k); setTimeout(() => tekan.delete(k), 250); } };
    });
    const TOMBOL = { ArrowUp: "maju", ArrowDown: "mundur", ArrowLeft: "kiri", ArrowRight: "kanan", w: "naik", s: "turun" };
    const kunci = (e) => { if (!p.isConnected) { removeEventListener("keydown", kunci); removeEventListener("keyup", kunci); return; } const k = TOMBOL[e.key]; if (!k) return; e.preventDefault(); e.type === "keydown" ? tekan.add(k) : tekan.delete(k); };
    addEventListener("keydown", kunci); addEventListener("keyup", kunci);
    let tinggi = polisher ? 1 : .5, isi = false, n = 0, aba = "";
    const beri = (k) => { if (k === aba) return; aba = k; info(p, `👷 「${ja(ABA[k][0])}」 <small>${esc(ABA[k][1])}</small>`); ucap(ABA[k][0]); };
    const hitung = () => { pk.textContent = `${polisher ? "Noda bersih" : "Muatan terkirim"}: ${n}/${kali}`; };
    hitung();
    const sasaran = () => polisher ? titik.find(t => t.visible) : (isi ? taruh : ambil);
    P.tiap.push((dt) => {
      if (n >= kali) return;
      const maju = (tekan.has("maju") ? 1 : 0) - (tekan.has("mundur") ? 1 : 0), belok = (tekan.has("kiri") ? 1 : 0) - (tekan.has("kanan") ? 1 : 0);
      m.rotation.y += belok * 1.8 * dt;
      m.position.x = Math.max(-6, Math.min(6, m.position.x + Math.sin(m.rotation.y) * maju * 3 * dt));
      m.position.z = Math.max(-4, Math.min(4, m.position.z + Math.cos(m.rotation.y) * maju * 3 * dt));
      tinggi = Math.max(0, Math.min(1, tinggi + ((tekan.has("naik") ? 1 : 0) - (tekan.has("turun") ? 1 : 0)) * 1.4 * dt));
      alat.position.y = tinggi * (a.jenis === "forklift" ? 1 : .55);
      const T = sasaran(), dx = T.position.x - m.position.x, dz = T.position.z - m.position.z, jarak = Math.hypot(dx, dz);
      let sudut = Math.atan2(dx, dz) - m.rotation.y; sudut = Math.atan2(Math.sin(sudut), Math.cos(sudut));
      muatan.visible = isi; muatan.position.set(m.position.x + Math.sin(m.rotation.y) * 1.7, .45 + alat.position.y, m.position.z + Math.cos(m.rotation.y) * 1.7);
      if (polisher) {
        const muka = { x: m.position.x + Math.sin(m.rotation.y) * .3, z: m.position.z + Math.cos(m.rotation.y) * .3 };
        const kena = Math.hypot(T.position.x - muka.x, T.position.z - muka.z) < 1;
        if (kena && tinggi < .2) { T.scale.x = T.scale.z = Math.max(0, T.scale.x - dt * .8); alat.rotation.y += dt * 9; if (T.scale.x <= .05) { T.visible = false; n++; hitung(); sfx("benar"); } }
        else beri(kena ? "turun" : Math.abs(sudut) > .35 ? (sudut > 0 ? "kiri" : "kanan") : "maju");
      } else if (jarak < 2.4) {
        if (!isi) { if (tinggi > .15) beri("turun"); else { isi = true; sfx("benar"); } }
        else if (tinggi < .85) beri("naik");
        else { isi = false; n++; hitung(); sfx("benar"); silinder(taruh, "#6b4a2c", .6, .3, (n % 3 - 1) * .4, .45 + n * .08, 0, .1, 8); }
      } else if (Math.abs(sudut) > .35) beri(sudut > 0 ? "kiri" : "kanan");
      else beri("maju");
      if (n >= kali) { muatan.visible = false; beri("habis"); sfx("lulus"); tombolLanjut(w, lanjut); }
    });
  };
  if (!a.periksa?.length) return mulai();
  const d = bagian(w, `<p><b>Periksa dulu sebelum jalan.</b> <small>Ketuk semua poin.</small></p><div class="lt-pil">${a.periksa.map(([jp, id], i) => `<button type="button" class="btn ghost" data-p="${i}">${ja(jp)}<br><small>${esc(id)}</small></button>`).join("")}</div>`);
  let sisa = a.periksa.length;
  d.querySelectorAll("[data-p]").forEach(b => { b.onclick = () => { if (b.classList.contains("ok")) return; b.classList.add("ok"); ucap(a.periksa[+b.dataset.p][0]); sfx("benar"); if (!--sisa) { d.remove(); mulai(); } }; });
}

/* ---------- 3d-pesawat: { judul, jp?, langkah: [[jp, id, aksi]] }  aksi: datang|ganjal|turunkan|air|listrik|bersih|bbm|muat|lepas|dorong|lambai ---------- */
function pesawat(w, a, lanjut) {
  kepala(w, a);
  const P = panggung(w, { mata: [9, 9, 13], lihat: [0, 1, 0], lantai: "#9aa2ab" });
  balok(P.S, "#f4c430", .15, .02, 16, 0, .02, 2);
  const jet = grup(P.S), badan = silinder(jet, "#f4f7fb", .9, 7, 0, 1.8, 0); badan.rotation.x = Math.PI / 2;
  pasangKe(jet, new THREE.Mesh(new THREE.SphereGeometry(.9, 16, 10), mat("#f4f7fb")), 0, 1.8, 3.5);
  balok(jet, "#d7dde5", 9, .14, 1.5, 0, 1.6, .2); balok(jet, "#d7dde5", 3.4, .1, .8, 0, 2, -3.3); balok(jet, "#2c5aa0", .14, 2, 1.1, 0, 3.2, -3.3);
  for (const x of [-2.4, 2.4]) { const e = silinder(jet, "#2c5aa0", .45, 1.2, x, 1.05, .5); e.rotation.x = Math.PI / 2; }
  for (let z = -2.4; z <= 2.6; z += .6) balok(jet, "#30343a", 1.82, .18, .22, 0, 2.1, z);
  for (const [x, z] of [[0, 2.8], [-1.1, -.2], [1.1, -.2]]) { balok(jet, "#6b7280", .14, .9, .14, x, .65, z); const r = silinder(jet, "#222222", .32, .25, x, .32, z); r.rotation.z = Math.PI / 2; }
  const tiba = a.langkah.some(l => l[2] === "datang"); jet.position.z = tiba ? -14 : 0;
  const pemandu = orang(P.S, "#e07a3a", "#ffffff"); pemandu.position.set(0, 0, 6.5); pemandu.rotation.y = Math.PI;
  const { tangan } = pemandu.userData;
  const ganjal = [];
  const kendaraan = (warna, x, z, isi) => { const g = grup(P.S, x > 0 ? 12 : -12, 0, z); balok(g, warna, 1.8, .8, 1.2, 0, .75, 0); balok(g, warna, .7, .7, 1.1, x > 0 ? 1 : -1, 1.45, 0); for (const s of [-.6, .6]) for (const q of [-.55, .55]) { const r = silinder(g, "#222222", .3, .2, s, .3, q); r.rotation.x = Math.PI / 2; } isi?.(g); P.ke(g, [x, 0, z], 1.1); return g; };
  const kontainer = (x, y, z) => { const g = grup(P.S, x, y, z); balok(g, "#c0c7ce", 1, .9, 1, 0, .45, 0); balok(g, "#2c5aa0", 1.02, .18, 1.02, 0, .6, 0); return g; };
  const AKSI = {
    datang: () => P.anim(2.6, q => { jet.position.z = -14 * (1 - q); tangan.forEach((t, i) => { t.rotation.z = (i ? 1 : -1) * (2.2 + Math.sin(q * 30) * .6 * (1 - q)); }); }).then(() => tangan.forEach((t, i) => { t.rotation.z = (i ? 1 : -1) * 2.9; })),
    ganjal: () => { tangan.forEach(t => { t.rotation.z = 0; }); const o = orang(P.S, "#3a7d5b"); o.position.set(3, 0, 5); return P.ke(o, [.9, 0, 3.4], .8).then(() => { for (const dz of [-.45, .45]) ganjal.push(balok(P.S, "#f4c430", .6, .25, .2, 0, .13, 2.8 + dz)); return P.ke(o, [3.6, 0, 5], .6); }); },
    turunkan: () => { const k = kendaraan("#f4c430", 3.4, -1.4); const c = kontainer(1, 1.2, -1.4); c.visible = false; return P.anim(1.1, () => {}).then(() => { c.visible = true; return P.ke(c, [3.4, 1.15, -1.4], .9, .6); }).then(() => P.anim(.9, q => { k.position.x = 3.4 + 10 * q; c.position.x = 3.4 + 10 * q; })); },
    muat: () => { const k = kendaraan("#f4c430", 3.4, -1.4); const c = kontainer(13, 1.15, -1.4); return P.ke(c, [3.4, 1.15, -1.4], 1.1).then(() => P.ke(c, [.9, 1.2, -1.4], .9, .5)).then(() => { c.visible = false; return P.ke(k, [13, 0, -1.4], .8); }); },
    air: () => { kendaraan("#4aa3e0", -3.2, -2.4, g => silinder(g, "#e8eef5", .5, 1.4, 0, 1.6, 0)); return P.anim(1.4, () => {}); },
    bbm: () => { kendaraan("#c4572f", -4.4, .4, g => { const t = silinder(g, "#c0c7ce", .6, 1.7, 0, 1.7, 0); t.rotation.z = Math.PI / 2; }); return P.anim(1.4, () => {}); },
    listrik: () => { const g = kendaraan("#3a7d5b", 3.2, 3.4); return P.anim(1.2, () => {}).then(() => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(2.4, .9, 3.4), new THREE.Vector3(1.4, .3, 3.2), new THREE.Vector3(.75, 1.6, 2.9)]); pasangKe(P.S, new THREE.Mesh(new THREE.TubeGeometry(c, 20, .07, 6), mat("#1a1d22"))); g.userData.sambung = true; }); },
    bersih: () => { const o = orang(P.S, "#6a4c93", "#ffffff"); o.position.set(-6, 0, 3); return P.ke(o, [-1.7, 0, 1.6], 1).then(() => P.anim(1, q => { o.userData.tangan[1].rotation.x = -1.4 + Math.sin(q * 25) * .4; })).then(() => P.ke(o, [-7, 0, 3], .8)); },
    lepas: () => P.anim(.8, q => { for (const g of ganjal) { g.position.x = q * 3; g.visible = q < 1; } }),
    dorong: () => { for (const g of ganjal) g.visible = false; const t = kendaraan("#f4c430", 0, 5.2); pemandu.position.set(3.4, 0, 5); return P.anim(1.2, () => {}).then(() => P.anim(2, q => { jet.position.z = -6 * q; t.position.z = 5.2 - 6 * q; })); },
    lambai: () => { pemandu.position.set(3, 0, 4); return P.anim(1.6, q => { tangan[1].rotation.z = 2.6 + Math.sin(q * 25) * .4; }); },
  };
  const d = bagian(w, `<p class="lt-info" role="status">Layani pesawat sesuai urutan.</p><div class="lt-pil">${acak(a.langkah.map((l, i) => [l, i])).map(([[jp, id], i]) => `<button type="button" class="btn ghost" data-i="${i}">${ja(jp)}<br><small>${esc(id)}</small></button>`).join("")}</div>`);
  const p = d.querySelector(".lt-info"); let n = 0, sibuk = false;
  d.querySelectorAll("[data-i]").forEach(b => { b.onclick = async () => {
    if (sibuk) return;
    if (+b.dataset.i !== n) return salah(b);
    const [jp, , aksi] = a.langkah[n];
    sibuk = true; sfx("benar"); ucap(jp); b.disabled = true; b.classList.add("ok"); info(p, `${n + 1}/${a.langkah.length}: ${ja(jp)}`);
    await AKSI[aksi]?.(); n++; sibuk = false;
    if (n === a.langkah.length) { sfx("lulus"); tombolLanjut(w, lanjut); }
  }; });
}

/* ---------- cadangan tanpa WebGL: ubah isi adegan 3D jadi langkah "urut" ---------- */
export function keUrut(a) {
  const langkah = a.t === "3d-angkat" ? SIKAP.map(x => [...x])
    : a.t === "3d-pilah" ? a.benda.map(([jp, id, k]) => [`${jp} → ${a.wadah[k][0]}`, `${id} → ${a.wadah[k][1]}`])
    : a.t === "3d-pasang" ? a.bagian
    : a.t === "3d-kendali" ? [...(a.periksa || []), ["乗[の]る前[まえ]に周[まわ]りを見[み]る", "Lihat sekeliling sebelum naik"], ["合図[あいず]を確認[かくにん]する", "Pastikan aba-aba"], ["ゆっくり動[うご]かす", "Gerakkan pelan-pelan"]]
    : a.langkah.map(([jp, id]) => [jp, id]);
  return { judul: a.judul, langkah };
}
const ADEGAN_3D = { "3d-angkat": angkat, "3d-pilah": pilah, "3d-pasang": pasangBagian, "3d-kendali": kendali, "3d-pesawat": pesawat };
/** daftarkan kelima adegan ke mesin pelatihan; `urut` = adegan cadangan */
export function pasang(daftarAdegan, urut) {
  for (const [t, fn] of Object.entries(ADEGAN_3D)) daftarAdegan(t, adaWebGL() ? fn : (w, a, lanjut) => urut(w, keUrut(a), lanjut));
}
