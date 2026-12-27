/* DUNIA — cutscene 3D pendek sesudah satu aksi selesai (contoh pertama: makan ramen sesudah bayar shokken di Kedai Ramen).
 * Karakter pemain & NPC dibuat dari gambar 2D mereka lewat karakter-3d.js, jadi baju yang sedang dipakai ikut tampil.
 * main(id, opsi) → Promise<boolean>: true = cutscene diputar sampai habis atau dilewati; false = tidak bisa diputar
 * (tanpa WebGL, dimatikan pemain, gagal memuat) supaya pemanggil memakai kotak dialog lama. */
import * as THREE from "./vendor/three.module.min.js";
import * as C from "./character.js?v=20261208a";
import { karakter3D, putar } from "./karakter-3d.js?v=20261233d";
import { furi } from "./dunia-label.js?v=20261234a";
import * as Suara from "./dunia-suara.js?v=20261233d";
import * as Grafik from "./dunia-grafik.js?v=20261228a";

const KUNCI = "shirose-dunia-adegan";   // "0" = pemain mematikan semua cutscene
export const aktif = () => localStorage.getItem(KUNCI) !== "0";
export const setAktif = (b) => localStorage.setItem(KUNCI, b ? "1" : "0");

const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const antara = (t, a, b) => ease((t - a) / (b - a));
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });
const kotak = (w, h, d, m) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.castShadow = k.receiveShadow = true; return k; };

/** model 3D dari data karakter (bentuk sama dengan karakter siswa / kar NPC) */
const model = (kar) => karakter3D(C, kar.equipped || {}, kar.skinTone || "light", { hairColor: kar.hairColor, body: kar.body, bentuk: kar.bentuk });

/* ===== set Kedai Ramen: konter kayu berdiri (立ち食い), pemain di depan, Juragan Gani di belakang ===== */
export function setRamen(s, isi) {
  const kayu = mat("#8a5a34"), gelap = mat("#5a3a22");
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), mat("#6b4a33", { roughness: .95 })); lantai.rotation.x = -Math.PI / 2; lantai.receiveShadow = true; s.add(lantai);
  const dinding = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1400), mat("#f2e2c4", { roughness: 1 })); dinding.position.set(0, 700, -420); dinding.receiveShadow = true; s.add(dinding);
  const noren = kotak(1100, 120, 6, mat("#b3262a")); noren.position.set(0, 760, -410); s.add(noren);
  for (const x of [-180, 0, 180]) { const g = kotak(4, 120, 8, mat("#7a1618")); g.position.set(x + 90, 760, -405); s.add(g); }   // belahan tirai
  const konter = kotak(1100, 250, 180, kayu); konter.position.set(0, 125, 0); s.add(konter);
  const papan = kotak(1140, 14, 200, gelap); papan.position.set(0, 257, 0); s.add(papan);
  for (const x of [-420, 420]) {   // lampion merah + cahayanya
    const l = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 90, 20), mat("#d8322e", { emissive: "#ff5a2a", emissiveIntensity: .45 })); l.position.set(x, 640, -150); s.add(l);
    const c = new THREE.PointLight("#ffb070", 1.2, 1400, 1.2); c.position.set(x, 600, -100); s.add(c);
  }
  // mangkuk: profil diputar; kuah ikut jenis ramen yang dibeli
  const nama = isi.join(" "), kuah = /味噌/.test(nama) ? "#c98a3e" : /鶏/.test(nama) ? "#e2c27a" : "#7a4a26";
  const mangkuk = new THREE.Group();
  const badan = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [38, 0], [42, 6], [62, 30], [74, 56], [70, 57], [58, 32], [36, 10], [0, 10]].map(([x, y]) => new THREE.Vector2(x, y)), 40), mat("#f6f1e6", { roughness: .35, side: THREE.DoubleSide }));
  badan.castShadow = true; mangkuk.add(badan);
  const garis = new THREE.Mesh(new THREE.TorusGeometry(71, 2.4, 8, 40), mat("#b3262a")); garis.rotation.x = Math.PI / 2; garis.position.y = 52; mangkuk.add(garis);
  const isiM = new THREE.Group(); mangkuk.add(isiM);   // kuah + mi + topping: turun dan mengecil tiap suapan
  const air = new THREE.Mesh(new THREE.CircleGeometry(64, 32), mat(kuah, { roughness: .2 })); air.rotation.x = -Math.PI / 2; isiM.add(air);
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(18 + i * 7, 3, 6, 28), mat("#f2d98a")); m.rotation.x = -Math.PI / 2; m.position.set(-8 + (i % 2) * 10, 1.5, 4 - i * 2); isiM.add(m); }
  const telur = new THREE.Mesh(new THREE.SphereGeometry(16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat("#fbf6ea")); telur.scale.set(1, .6, 1.3); telur.position.set(26, 1, 14); isiM.add(telur);
  const kuning = new THREE.Mesh(new THREE.CircleGeometry(8, 16), mat("#f0a020")); kuning.rotation.x = -Math.PI / 2; kuning.position.set(26, 10.5, 14); isiM.add(kuning);
  const nori = kotak(34, 44, 2, mat("#1f3322")); nori.position.set(-30, 14, -34); nori.rotation.x = -.35; isiM.add(nori);
  for (const [x, z] of [[-22, 22], [4, 30]]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 4, 20), mat("#e3c9a4")); a.scale.set(1.25, 1, .8); a.position.set(x, 2, z); isiM.add(a); }   // irisan ayam (bukan babi)
  for (let i = 0; i < 8; i++) { const n = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 3, 8), mat("#5fa33a")); n.position.set(Math.cos(i) * 20 + 8, 3, Math.sin(i * 1.7) * 18 - 10); isiM.add(n); }
  isiM.position.y = 45;
  // sumpit + mi yang terangkat
  const sumpit = new THREE.Group(), bambu = mat("#d9b77a");
  for (const dx of [-5, 5]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.6, 150, 8), bambu); b.position.set(dx, 75, 0); b.castShadow = true; sumpit.add(b); }
  const helai = new THREE.Group(); sumpit.add(helai);
  for (const dx of [-7, -2, 3, 8]) { const c = new THREE.CatmullRomCurve3([[0, 0, 0], [dx * .6, -30, 4], [dx, -60, -2], [dx * 1.3, -95, 3]].map(p => new THREE.Vector3(...p))); helai.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 2, 6), mat("#f2d98a"))); }
  sumpit.rotation.z = .35; sumpit.visible = false;
  // uap
  const kv = document.createElement("canvas"); kv.width = kv.height = 64; const kx = kv.getContext("2d"), gr = kx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); kx.fillStyle = gr; kx.fillRect(0, 0, 64, 64);
  const tekstur = new THREE.CanvasTexture(kv), uap = [...Array(7)].map((_, i) => { const u = new THREE.Sprite(new THREE.SpriteMaterial({ map: tekstur, depthWrite: false, transparent: true })); u.userData.f = i / 7; mangkuk.add(u); return u; });
  mangkuk.position.set(0, 300, -150); s.add(mangkuk, sumpit);
  // barang tambahan yang ikut dibeli
  if (/餃子/.test(nama)) { const p = new THREE.Mesh(new THREE.CylinderGeometry(60, 52, 6, 28), mat("#ffffff", { roughness: .3 })); p.position.set(150, 267, 40); s.add(p); for (let i = 0; i < 5; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(11, 10, 8), mat("#e8b66a")); g.scale.set(1.6, .7, .8); g.position.set(120 + i * 15, 276, 40); s.add(g); } }
  if (/ライス/.test(nama)) { const r = new THREE.Mesh(new THREE.CylinderGeometry(34, 24, 36, 24), mat("#3a2a20")); r.position.set(-150, 282, 40); s.add(r); const n = new THREE.Mesh(new THREE.SphereGeometry(32, 16, 10), mat("#ffffff")); n.scale.y = .45; n.position.set(-150, 300, 40); s.add(n); }
  return { mangkuk, isiM, sumpit, helai, uap };
}

/* ===== naskah ===== [mulai detik, siapa, teks Jepang (furigana), romaji, arti] */
export const NASKAH_RAMEN = [
  [.3, "Juragan Gani", "お待[ま]たせしました。どうぞ。", "Omatase shimashita. Dōzo.", "Maaf menunggu. Silakan."],
  [3.6, "Kamu", "いただきます。", "Itadakimasu.", "Selamat makan."],
  [6.3, "Kamu", "ズルズル… おいしい！", "Zuruzuru… oishii!", "(menyeruput mi) Enak!"],
  [10.8, "Kamu", "ごちそうさまでした。", "Gochisōsama deshita.", "Terima kasih atas makanannya."],
  [13.1, "Juragan Gani", "ありがとうございました。またお越[こ]しくださいませ。", "Arigatō gozaimashita. Mata okoshi kudasaimase.", "Terima kasih. Silakan datang lagi."],
];
export const LAMA = 15.8;
/* kamera tiap potongan: [mulai, selesai, posisi awal, posisi akhir, arah pandang] */
export const KAMERA_RAMEN = [
  [0, 3.4, [900, 540, 720], [760, 490, 580], [0, 300, 0]],
  [3.4, 6.0, [200, 470, -900], [150, 450, -760], [0, 370, 170]],
  [6.0, 10.6, [330, 450, 260], [250, 410, 200], [0, 300, 40]],
  [10.6, 13.0, [-320, 440, -660], [-280, 430, -600], [0, 360, 170]],
  [13.0, LAMA, [-220, 450, 820], [-170, 440, 700], [0, 360, -200]],
];

function suaraBaris(b, suaraKamu) {
  const [, siapa, jp] = b, polos = jp.replace(/\[[^\]]+\]/g, "");
  if (siapa === "Kamu") { const id = { "いただきます。": "itadakimasu", "ごちそうさまでした。": "gochisousama" }[polos]; if (id) Suara.ucap(id, suaraKamu); else if (Suara.aktif()) window.speakJP?.(polos.replace(/…/g, "、")); }
  else Suara.putar(Suara.kunci(polos) + "-" + Suara.suaraNpc("gen"), polos);
}

/** Putar cutscene. opsi: { kar: karakter pemain, npc: kar NPC, isi: [teks Jepang barang yang dibeli], suara: kode suara pemain } */
export async function main(id, opsi = {}) {
  if (id !== "ramen" || !aktif()) return false;
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return false; }
  const hemat = Grafik.tingkat() === "hemat";
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, hemat ? 1 : 1.6)); r.shadowMap.enabled = !hemat; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping;
  const el = document.createElement("div"); el.className = "dn-adegan"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Cutscene makan ramen");
  el.innerHTML = `<div class="dn-adg-pita atas"></div><div class="dn-adg-pita bawah"></div><p class="dn-adg-muat">Menyiapkan adegan…</p>
    <div class="dn-adg-teks" aria-live="polite"></div><div class="dn-adg-tombol"><button class="btn ghost" data-a="mati">Matikan cutscene</button><button class="btn" data-a="lewat">Lewati ⏭</button></div>`;
  el.prepend(r.domElement); document.body.append(el);
  let selesai, ok = true; const habis = new Promise(res => { selesai = res; });
  el.addEventListener("click", (e) => { const a = e.target.closest("button")?.dataset.a; if (a === "mati") setAktif(false); if (a) selesai(); });
  const kunciEsc = (e) => { if (e.key === "Escape") selesai(); }; addEventListener("keydown", kunciEsc);

  const s = new THREE.Scene(); s.background = new THREE.Color("#2a1a12"); s.fog = new THREE.Fog("#2a1a12", 1800, 3200);
  s.add(new THREE.HemisphereLight("#fff4e0", "#5a3a22", 1.4));
  const mtr = new THREE.DirectionalLight("#ffe2b8", 1.7); mtr.position.set(-500, 1100, 800); mtr.castShadow = true; mtr.shadow.mapSize.set(1024, 1024); mtr.shadow.bias = -.002;
  Object.assign(mtr.shadow.camera, { left: -700, right: 700, top: 800, bottom: -400, far: 3000 }); s.add(mtr);
  const kam = new THREE.PerspectiveCamera(32, 1, 10, 8000);
  const ukur = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h, false); kam.aspect = w / h; kam.fov = w / h < 1 ? 48 : 32; kam.updateProjectionMatrix(); };
  ukur(); addEventListener("resize", ukur);

  const set = setRamen(s, opsi.isi || []);
  let kamu, gani;
  try {
    [kamu, gani] = await Promise.all([model(opsi.kar || {}), opsi.npc ? model(opsi.npc) : null]);
  } catch (e) { ok = false; }
  if (ok && kamu) { kamu.position.set(0, 0, 175); putar(kamu, Math.PI); s.add(kamu); }
  if (ok && gani) { gani.position.set(0, 0, -210); s.add(gani); }
  el.querySelector(".dn-adg-muat")?.remove();

  const kurangGerak = matchMedia("(prefers-reduced-motion: reduce)").matches, teks = el.querySelector(".dn-adg-teks"), v = new THREE.Vector3(), t0 = performance.now();
  let baris = -1, jalan = ok;
  const bingkai = () => {
    if (!jalan) return;
    const t = (performance.now() - t0) / 1000;
    if (t >= LAMA) { selesai(); return; }
    const k = KAMERA_RAMEN.find(c => t < c[1]) || KAMERA_RAMEN.at(-1), u = kurangGerak ? 0 : antara(t, k[0], k[1]);
    kam.position.set(...k[2].map((a, i) => a + (k[3][i] - a) * u)); kam.lookAt(v.set(...k[4]));
    // mangkuk disodorkan Gani ke depan pemain
    const sodor = antara(t, .5, 2.4); set.mangkuk.position.set(0, 300 - 50 * sodor + Math.sin(sodor * Math.PI) * 30, -150 + 190 * sodor);
    // makan: 3 suapan, isi mangkuk turun tiap suapan, kosong di potongan keempat
    const makan = (t - 6.2) / 1.4, ke = Math.floor(makan), fase = makan - ke;
    set.sumpit.visible = t > 6.0 && t < 10.6;
    if (set.sumpit.visible) { const angkat = Math.sin(Math.min(1, fase) * Math.PI); set.sumpit.position.set(18, 300 + angkat * 70, 40); set.helai.visible = angkat > .15 && ke >= 0 && ke < 3; set.helai.scale.y = .4 + angkat * .6; }
    const sisa = 1 - Math.min(3, Math.max(0, makan)) / 3; set.isiM.position.y = 12 + 33 * sisa; set.isiM.scale.setScalar(.55 + .45 * sisa); set.isiM.visible = t < 10.6;
    set.uap.forEach(p => { const f = (t * .35 + p.userData.f) % 1; p.position.set(Math.sin((f + p.userData.f) * 6) * 18, 60 + f * 150, 0); p.scale.setScalar(30 + f * 60); p.material.opacity = (1 - f) * (t < 10.6 ? .8 : .2); });
    // membungkuk: pemain saat itadakimasu & gochisousama, Gani saat menutup
    if (kamu) kamu.rotation.x = -.14 * (Math.sin(antara(t, 4.0, 5.4) * Math.PI) + Math.sin(antara(t, 11.2, 12.6) * Math.PI));
    if (gani) gani.rotation.x = .2 * Math.sin(antara(t, 13.6, 15.2) * Math.PI);
    // teks + suara
    const n = NASKAH_RAMEN.findLastIndex(b => t >= b[0]);
    if (n !== baris) { baris = n; const b = NASKAH_RAMEN[n]; if (b) { teks.innerHTML = `<b>${b[1]}</b><p class="dn-jp" lang="ja">${furi(b[2])}</p><small>${b[3]}</small><p>${b[4]}</p>`; suaraBaris(b, opsi.suara); } }
    el.style.setProperty("--gelap", t > LAMA - .6 ? (t - LAMA + .6) / .6 : t < .4 ? 1 - t / .4 : 0);
    r.render(s, kam); requestAnimationFrame(bingkai);
  };
  if (jalan) requestAnimationFrame(bingkai); else selesai();
  await habis;
  jalan = false; removeEventListener("resize", ukur); removeEventListener("keydown", kunciEsc);
  s.traverse(m => { if (m.isMesh || m.isSprite) { m.geometry?.dispose(); m.material.map?.dispose(); m.material.dispose(); } });
  r.dispose(); el.remove();
  return ok;
}
