/* MAIN · TOKYO — peta awal yang dimainkan: berjalan (atau bersepeda) di atas Tokyo mini, naik perahu begitu masuk air,
 * mengerjakan misi おつかい berbahasa Jepang, mengumpulkan kata, dan menghadapi yokai yang berkeliaran.
 * Dibuka oleh layar awal (dunia-awal.js). Arah a: 0 = ke kanan peta (+x), PI/2 = ke atas peta (-z). */
import { THREE, V, bidang, bunyi, buka3D, campur, dariPersen, donat, jepit, kanvas, kePersen, kumpul, model, gugus, pisah, tabung, cat, ucapkan } from "./main-mesin.js?v=20270101kr";
import { dunia, panah, SK_SEPEDA, sepedaKecil } from "./main-wahana.js?v=20270101kr";
import { LAWAN, buatKartu, vocab } from "./duel.js?v=20270101kr";
import { MISI, KATA_KOTA, NAMA_JP } from "./main-tokyo-data.js?v=20270111a";

const U = Math.PI * 2, SK = SK_SEPEDA * .8, C = .4, NX = 500, NZ = 460, OZ = 285, JALAN = 9, GOWES = 16, LAYAR = 15, MASUK = 5.5, BADAN = .5;
const beda = (a, b) => { const d = (a - b) % U; return d > Math.PI ? d - U : d < -Math.PI ? d + U : d; };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const furi = (s) => esc(s).replace(/([\u4e00-\u9fff々ヶ]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>"), polos = (s) => String(s).replace(/\[[^\]]*\]/g, "");
const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const K_SIMPAN = "shirose-tokyo-game";
/** kemajuan hari ini: kata yang sudah diambil, misi selesai, yokai yang sudah kalah. Berganti hari = mulai lagi */
const baca = () => { let s = {}; try { s = JSON.parse(localStorage.getItem(K_SIMPAN)) || {}; } catch (e) {} return s.hari === hariIni() ? s : { hari: hariIni(), kata: [], misi: 0, yokai: [], total: s.total || 0 }; };
const simpan = (s) => { try { localStorage.setItem(K_SIMPAN, JSON.stringify(s)); } catch (e) {} };
/* tempat yokai berkeliaran [id, x%, y%]: yang mudah di dekat rumah, yang kuat di pinggir kota */
const YOKAI = [["slime", 44, 33], ["karakasa", 56, 20], ["hitodama", 35, 20], ["golem", 30, 32], ["nekomata", 67, 33], ["kappa", 68, 44], ["daruma", 47, 60], ["oni", 30, 49], ["kitsune", 14, 30], ["tengu", 88, 16], ["kumo", 11, 62], ["gasha", 92, 47], ["ryu", 72, 72], ["samurai", 36, 75]];
const MAKS_MISI = 6;   // hadiah koin untuk enam misi per hari; sesudahnya misi tetap bisa dikerjakan tanpa koin

const CSS = `.tk{position:absolute;inset:0;pointer-events:none;z-index:3;font-size:14px;color:#10264a}
.tk button{pointer-events:auto;font:inherit;cursor:pointer;color:#10264a}
.tk-misi{position:absolute;left:10px;top:calc(var(--atas,50px) + 10px);width:min(300px,calc(100% - 140px));pointer-events:auto;background:rgba(244,251,255,.95);border:2px solid #1e5aa8;border-radius:14px;padding:8px 11px;box-shadow:0 4px 12px #06203f55}
.tk-misi b{display:block;font-size:12px;color:#1e5aa8}.tk-misi p{margin:3px 0;font-size:16px;font-weight:700;line-height:1.75;color:#10264a}.tk-misi small{display:block;color:#31548a}
.tk-misi div{display:flex;gap:6px;margin-top:5px}.tk-misi button{background:#fff;border:2px solid #1e5aa8;border-radius:99px;padding:3px 11px;font-weight:700;font-size:12.5px}
.tk-info{position:absolute;right:10px;top:calc(var(--atas,50px) + 10px);display:flex;flex-direction:column;gap:6px;align-items:flex-end}
.tk-info span{background:rgba(9,28,64,.8);color:#fff;border-radius:99px;padding:4px 11px;font-weight:700;font-size:13px}
.tk-alat{position:absolute;right:14px;bottom:calc(24px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}
.tk-alat button{width:60px;height:60px;border-radius:50%;border:2px solid #123a70;background:linear-gradient(#f4fbff,#bfe0ff);font-size:23px;box-shadow:0 4px 0 #123a70}
.tk-aksi{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(28px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:8px}
.tk-aksi button{background:linear-gradient(#ffe37a,#ffc928);border:3px solid #7a4b00;border-radius:18px;padding:11px 20px;font-weight:800;font-size:16px;box-shadow:0 5px 0 #7a4b00;animation:tk-naik .25s ease}
.tk-aksi button small{display:block;font-weight:600;font-size:12px}
@keyframes tk-naik{from{transform:translateY(16px);opacity:0}}
.tk-kabar{position:absolute;left:50%;top:26%;transform:translate(-50%,-50%);background:rgba(9,28,64,.88);color:#fff;border-radius:16px;padding:10px 18px;text-align:center;font-weight:700;max-width:86%;transition:opacity .3s;opacity:0}
.tk-kabar.on{opacity:1}.tk-kabar [lang]{font-size:24px;line-height:1.7}.tk-kabar small{display:block;font-weight:600}
.tk-lawan{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94%,520px);pointer-events:auto;background:linear-gradient(170deg,#f4fbff,#d3eaff);border:3px solid #1e5aa8;border-radius:18px;padding:11px 13px;text-align:center;box-shadow:0 8px 24px #06203f88}
.tk-lawan .soal{font-size:30px;font-weight:800;line-height:1.3}.tk-lawan .kana{color:#31548a;font-weight:700}
.tk-lawan .opsi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px}.tk-lawan .opsi button{background:#fff;border:2px solid #1e5aa8;border-radius:12px;padding:10px 6px;font-weight:700;min-height:46px}
.tk-lawan .opsi .ok{background:#36b56b;color:#fff}.tk-lawan .opsi .no{background:#e5383b;color:#fff}
.tk-hp{display:flex;justify-content:space-between;font-weight:700;font-size:13px;margin-bottom:4px}
.tk.duel :is(.tk-misi,.tk-alat,.tk-aksi){display:none}.tk.duel~.mn-stik{display:none}
.tk-pop{position:absolute;transform:translate(-50%,-50%);font-weight:900;font-size:26px;color:#fff;-webkit-text-stroke:5px #123a70;paint-order:stroke fill;animation:mn-pop 1s ease-out both;white-space:nowrap}
@media (max-height:480px){.tk-misi{width:min(270px,44%)}.tk-misi p{font-size:14px;margin:0}.tk-alat{flex-direction:row}.tk-alat button{width:50px;height:50px}.tk-lawan .soal{font-size:22px}.tk-lawan .opsi button{min-height:38px;padding:6px}}
@media (prefers-reduced-motion:reduce){.tk-aksi button,.tk-pop{animation-duration:.01s}}`;

/* papan nama tempat: tulisan Jepang besar, nama Indonesia kecil */
function papanNama(jp, nama, kunci) {
  const k = kanvas(512, 190, (x) => {
    x.clearRect(0, 0, 512, 190); const f = "'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; x.font = `800 72px ${f}`; const a = x.measureText(jp).width; x.font = `700 36px ${f}`; const b = x.measureText(nama).width, w = Math.min(504, Math.max(a, b) + 54);
    x.fillStyle = "rgba(255,255,255,.96)"; x.strokeStyle = kunci ? "#7d8aa5" : "#1e5aa8"; x.lineWidth = 7; x.beginPath(); x.roundRect(256 - w / 2, 8, w, 150, 34); x.fill(); x.stroke(); x.beginPath(); x.moveTo(236, 160); x.lineTo(256, 186); x.lineTo(276, 160); x.fillStyle = x.strokeStyle; x.fill();
    x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#10264a"; x.font = `800 72px ${f}`; x.fillText(jp, 256, 62, 480); x.fillStyle = "#31548a"; x.font = `700 36px ${f}`; x.fillText(nama, 256, 125, 480);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); s.renderOrder = 6; s.center.set(.5, 0); return s;
}

/* kisi tabrakan: 0 bebas, 1 terhalang; tinggi[] = puncak bangunan per petak (untuk kamera) */
function kisi(P) {
  const m = P.grup.children[0], g = m.geometry, p = g.attributes.position, ix = g.index.array, s = m.scale.x, padat = new Uint8Array(NX * NZ), puncak = new Float32Array(NX * NZ).fill(-9), T = new Float32Array(NX * NZ), A = V(), B = V(), D = V();
  const no = (x, z) => { const i = Math.floor(x / C + NX / 2), k = Math.floor(z / C + OZ); return i < 0 || k < 0 || i >= NX || k >= NZ ? -1 : k * NX + i; };
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) T[k * NX + i] = Math.max(P.air, P.tinggi((i + .5 - NX / 2) * C, (k + .5 - OZ) * C));
  for (let i = 0; i < ix.length; i += 3) {
    A.fromBufferAttribute(p, ix[i]).multiplyScalar(s); B.fromBufferAttribute(p, ix[i + 1]).multiplyScalar(s).sub(A); D.fromBufferAttribute(p, ix[i + 2]).multiplyScalar(s).sub(A);
    const n = Math.min(120, Math.max(1, Math.ceil(Math.max(B.length(), D.length(), B.distanceTo(D)) / .3)));
    for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) { const q = no(A.x + (B.x * u + D.x * w) / n, A.z + (B.z * u + D.z * w) / n); if (q < 0) continue; const y = A.y + (B.y * u + D.y * w) / n; if (y > puncak[q]) puncak[q] = y; const t = y - T[q]; if (t > .85 && t < 2.2) padat[q] = 1; }
  }
  /* badan pemain punya lebar: petak yang terlalu dekat dengan tembok ikut tertutup */
  const r = Math.ceil(BADAN / C), tutup = new Uint8Array(NX * NZ);
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { if (!padat[k * NX + i]) continue; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.hypot(a, b) * C <= BADAN && i + a >= 0 && i + a < NX && k + b >= 0 && k + b < NZ) tutup[(k + b) * NX + i + a] = 1; }
  const laut = (x, z) => P.tinggi(x, z) < P.air + .05, dalam = (x, z) => { const [a, b] = kePersen(x, z); return a > 1.5 && a < 98.5 && b > 3.5 && b < 98.5; }, boleh = (x, z) => { const q = no(x, z); return q >= 0 && !tutup[q] && dalam(x, z); }, tengah = (q) => [(q % NX + .5 - NX / 2) * C, (Math.floor(q / NX) + .5 - OZ) * C];
  /** petak yang tersambung dengan (x, z): jarak langkah ke sana, atau -1 */
  const sebar = (x, z) => { const j = new Int32Array(NX * NZ).fill(-1), a = no(x, z), l = [a]; if (a < 0) return j; j[a] = 0; for (let h = 0; h < l.length; h++) { const q = l[h], i = q % NX; for (const d of [1, -1, NX, -NX]) { const n = q + d; if (n < 0 || n >= j.length || j[n] >= 0 || Math.abs(n % NX - i) > 1) continue; const [cx, cz] = tengah(n); if (!boleh(cx, cz)) continue; j[n] = j[q] + 1; l.push(n); } } return j; };
  /** titik bebas terdekat yang tersambung; mengutamakan sisi depan (selatan) supaya papan namanya tidak tertutup gedung */
  const dekat = (x, z, j) => { let m = 1e9, r = null; const q0 = no(x, z), i0 = q0 % NX, k0 = Math.floor(q0 / NX); for (let b = -30; b <= 30; b++) for (let a = -30; a <= 30; a++) { const i = i0 + a, k = k0 + b; if (i < 0 || k < 0 || i >= NX || k >= NZ) continue; const q = k * NX + i; if (j ? j[q] < 0 : tutup[q]) continue; const d = Math.hypot(a, b) + (b < 0 ? 5 : 0); if (d < m) { m = d; r = tengah(q); } } return r; };
  return { no, laut, boleh, sebar, dekat, tengah, puncak, tinggi: (x, z) => Math.max(P.air, P.tinggi(x, z)) };
}
/* jalur ke titik tujuan: menuruni jarak dari tujuan, lalu diluruskan */
function jalur(G, dari, ke) {
  const j = G.sebar(ke[0], ke[1]); let q = G.no(dari[0], dari[1]); if (q < 0 || j[q] < 0) { const d = G.dekat(dari[0], dari[1], j); if (!d) return null; q = G.no(d[0], d[1]); }
  const l = [G.tengah(q)]; for (let n = 0; j[q] > 0 && n < 4000; n++) { let m = q; for (const d of [1, -1, NX, -NX, NX + 1, NX - 1, -NX + 1, -NX - 1]) if (j[q + d] >= 0 && j[q + d] < j[m]) m = q + d; if (m === q) break; q = m; l.push(G.tengah(q)); }
  const lurus = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .25); for (let i = 1; i <= n; i++) if (!G.boleh(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const r = []; for (let i = 0; i < l.length;) { let k = Math.min(l.length - 1, i + 60); while (k > i + 1 && !lurus(l[i], l[k])) k--; if (k <= i) break; r.push(l[k]); i = k; if (i === l.length - 1) break; } return r;
}

/**
 * o = { wadah, kar, hemat, malam, mulai: id tempat, tempat: [{ id, nama, x, y, ket, kunci, lain: [{ id, nama }] }], masuk(id), berbayar(), hadiah(xp, koin), tutup() }
 * Kembalian: { tutup(), ke(id), uji } sesudah layarnya siap
 */
export async function bukaTokyo(o) {
  let siap, gagal; const janji = new Promise((a, b) => { siap = a; gagal = b; }); janji.catch(() => {});
  if (!document.getElementById("tk-css")) document.head.insertAdjacentHTML("beforeend", `<style id="tk-css">${CSS}</style>`);
  const S = await buka3D({ lapis: o.wadah, ikon: "", judul: "", nama: "Tokyo", kar: o.kar, hemat: o.hemat, malam: o.malam, rasio: 1.5 }, async (S) => { try { siap(await susun(S, o)); } catch (e) { gagal(e); throw e; } }, () => { gagal(Error("ditutup")); o.tutup?.(); });
  const J = await janji; J.tutup = S.tutup; return J;
}

async function susun(S, o) {
  const D = await dunia(S, "tokyo", { luas: 1 }), P = D.P, G = kisi(P), O = await S.orang(), sm = baca(), pemain = new THREE.Group(), badan = new THREE.Group(), kini = V(), sfx = S.sfx;
  S.scene.fog.near = 95; S.scene.fog.far = 330; Object.assign(S.surya.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46 }); S.surya.shadow.camera.updateProjectionMatrix(); if (S.info.malam) { S.langit.intensity = 2.3; S.surya.intensity = 1.4; }
  O.grup.scale.setScalar(SK); O.grup.rotation.y = Math.PI / 2; badan.add(O.grup); pemain.add(badan); S.scene.add(pemain);
  const santai = (t = 0, k = 0) => { O.kanan.ke(-60 + k * 6, 121 + k * 12 + Math.max(0, -t) * 16, 8 - t * 40 + k * 8); O.kiri.ke(60 - k * 6, 121 + k * 12 + Math.max(0, t) * 16, 8 + t * 40 + k * 8); }; santai();
  /* sambung: petak yang bisa dicapai dari jalan raya di tengah kota, lewat darat atau laut (bagian dalam gedung tidak ikut) */
  const rumah = o.tempat.find(t => t.id === "kerajaan") || o.tempat[0], sambung = G.sebar(...G.dekat(...dariPersen(41, 52))), letak = (x, y) => G.dekat(...dariPersen(x, y), sambung), [rx, rz] = letak(rumah.x, rumah.y);
  const el = document.createElement("div"); el.className = "tk"; el.innerHTML = `<div class="tk-misi" role="status"></div><div class="tk-info"><span data-hati></span><span data-kata></span></div><div class="tk-alat"><button type="button" data-a="sepeda" aria-label="Naik atau turun sepeda">🚲</button><button type="button" data-a="zum" aria-label="Kamera dekat atau jauh">🔍</button></div><div class="tk-aksi"></div><div class="tk-kabar" role="status"></div>`; S.el.append(el);
  const q = (s) => el.querySelector(s), stik = S.kemudi([]), kunci = {};
  let h = -Math.PI / 2, yaw = Math.PI / 2, dongak = .62, jauh = S.W < S.H ? 21 : 18, geser = 0, laju = 0, kaki = 0, kuat = 0, naik = false, sepeda = null, perahu = null, dilaut = false, rute = null, nyawa = 3, duel = null, kebal = 2, awal = true, tujuKe = null;

  /* ---------- tempat: lingkaran di tanah + papan nama ---------- */
  const biru = cat("#2f7df0", .4, { emissive: "#1e5aa8", emissiveIntensity: .55 }), kuning = cat("#ffd23f", .4, { emissive: "#c98a00", emissiveIntensity: .6 }), abu = cat("#9aa5bb", .6);
  const tempat = o.tempat.filter(t => letak(t.x, t.y)).map(t => { const [x, z] = letak(t.x, t.y), jp = NAMA_JP[t.id] || t.nama, y = G.tinggi(x, z), c = donat(1.15, .13, t.kunci ? abu : biru, x, y + .16, z), s = papanNama(polos(jp), (t.kunci ? "🔒 " : "") + t.nama.replace(/ →$/, "").replace(/ · rumahmu$/, " · rumah"), t.kunci); s.position.set(x, y + 3.3, z); c.castShadow = false; S.scene.add(c, s); return { ...t, jp, x, z, y, c, s }; });
  const cari = (id) => tempat.find(t => t.id === id);

  /* ---------- kata yang bertebaran ---------- */
  const bolaKata = KATA_KOTA.map(([kata, arti, x, y], i) => ({ i, kata, arti, p: letak(x, y) })).filter(k => k.p && !sm.kata.includes(k.i)).map(k => {
    const t = kanvas(128, 128, (x) => { const g = x.createRadialGradient(48, 40, 8, 64, 64, 62); g.addColorStop(0, "#fff6c9"); g.addColorStop(1, "#ffb21f"); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 60, 0, U); x.fill(); x.lineWidth = 6; x.strokeStyle = "#fff"; x.stroke(); x.fillStyle = "#7a3d00"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "800 66px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; x.fillText(polos(k.kata)[0], 64, 69); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, toneMapped: false })); s.scale.setScalar(1.5); k.y = G.tinggi(...k.p) + 1.5; s.position.set(k.p[0], k.y, k.p[1]); S.scene.add(s); return { ...k, s };
  });

  /* ---------- yokai ---------- */
  const gembok = window.akunTerkunci?.(), yokai = YOKAI.map(([id, x, y]) => ({ l: LAWAN.find(l => l.id === id), p: letak(x, y) })).filter(k => k.l && k.p && !sm.yokai.includes(k.l.id) && !(gembok && k.l.lv !== "n5")).map((k, i) => {
    const g = new THREE.Group(); g.position.set(k.p[0], G.tinggi(...k.p), k.p[1]); S.scene.add(g); const s = papanNama(k.l.jp, k.l.nama + " · " + k.l.lv.toUpperCase(), 0); s.position.y = 3.6; s.scale.set(3.4, 1.26, 1); g.add(s); return { ...k, g, s, h: 0, f: i * 1.9, asal: k.p, tuju: null, jeda: i * .4 };
  });
  const muatYokai = async (k) => { if (k.muat) return; k.muat = 1; try { const m = await model("bos-" + k.l.id, S.info.malam); if (!S.hidup()) return; m.scale.setScalar(.27); k.g.add(m); k.m = m; } catch (e) { console.warn("yokai:", e.message); } };

  /* ---------- pesan singkat, isi panel ---------- */
  let jamKabar = 0; const kabar = (isi, lama = 2.6) => { const k = q(".tk-kabar"); k.innerHTML = isi; k.classList.add("on"); jamKabar = lama; };
  const pop = (s, v) => { const [x, y] = S.layar(v), p = document.createElement("div"); p.className = "tk-pop"; p.textContent = s; p.style.left = x + "px"; p.style.top = y + "px"; el.append(p); S.nanti(1000, () => p.remove()); };
  const info = () => { q("[data-hati]").textContent = "❤️".repeat(nyawa) + "🤍".repeat(3 - nyawa); q("[data-kata]").textContent = `🟡 言葉 ${sm.kata.length}/${KATA_KOTA.length}`; }; info();

  /* ---------- misi おつかい: ambil di A (kalau ada), antar ke B ---------- */
  let misi = null; const pn = panah(); pn.scale.setScalar(.85); pn.visible = false; S.scene.add(pn);
  const sinar = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 34, 28, 1, true), new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: .3, depthWrite: false, side: 2, fog: false })); sinar.visible = false; S.scene.add(sinar);
  const barang = new THREE.Mesh(new THREE.BoxGeometry(.62, .5, .5), cat("#c98d52", .7)); barang.add(tabung(.02, .02, .01, cat("#fff"))); barang.position.set(-.75, 1.45, 0); barang.visible = false; badan.add(barang);
  const sasaran = () => misi && cari(misi.ambil ? misi.m.dari : misi.m.ke);
  const tampilMisi = () => {
    const w = q(".tk-misi"); if (!misi) { w.innerHTML = ""; w.hidden = true; return; } w.hidden = false; const k = misi.ambil ? misi.m.ambil : misi.m.antar;
    w.innerHTML = `<b>📜 おつかい ${sm.misi + 1}${sm.misi >= MAKS_MISI ? " · latihan" : ""}</b><p lang="ja">${furi(k[0])}</p>${misi.bantu ? `<small>${esc(k[1])}</small>` : ""}<div><button type="button" data-m="suara" aria-label="Dengarkan">🔊</button>${misi.bantu ? "" : `<button type="button" data-m="bantu">💡 Arti &amp; arah</button>`}<button type="button" data-m="ganti">🔁 Ganti</button></div>`;
  };
  const urut = MISI.filter(m => (!m.dari || cari(m.dari) && !cari(m.dari).kunci) && cari(m.ke) && !cari(m.ke).kunci); let iMisi = sm.misi + new Date().getDate() * 7;
  const misiBaru = () => { misi = urut.length ? { m: urut[iMisi++ % urut.length], bantu: false } : null; if (misi) misi.ambil = !!misi.m.dari; barang.visible = false; tampilMisi(); };
  const cekMisi = () => {
    const t = sasaran(); if (!t || Math.hypot(t.x - kini.x, t.z - kini.z) > 3) return;
    if (misi.ambil) { misi.ambil = false; barang.visible = true; sfx("benar"); bunyi.nada(880, .2); kabar(`📦 <span lang="ja">${furi(misi.m.benda[0])}</span><small>${esc(misi.m.benda[1])} · sekarang antar!</small>`); tampilMisi(); ucapkan(misi.m.antar[0]); return; }
    const koin = sm.misi >= MAKS_MISI ? 0 : misi.bantu ? 5 : 10, xp = misi.bantu ? 5 : 10; sm.misi++; sm.total = (sm.total || 0) + 1; simpan(sm); if (koin) o.hadiah?.(xp, koin); S.konfeti([kini.x, kini.y + 2.4, kini.z]); sfx("menang", .7);
    kabar(`✅ <span lang="ja">${furi("お疲[つか]れさまでした！")}</span><small>Misi selesai${koin ? ` · +${koin} koin` : ""}</small>`, 3.2); ucapkan("お疲れさまでした"); misi = null; barang.visible = false; tampilMisi(); S.nanti(3400, misiBaru);
  };

  /* ---------- melawan yokai: tiga kata benar = menang, tiga hati habis = pulang ---------- */
  const mulaiDuel = async (k) => {
    if (duel) return; duel = { k, hp: 3, t: 0 }; rute = null; laju = 0; el.classList.add("duel"); aksi(""); sfx("bos", .7); kabar(`⚔️ <span lang="ja">${esc(k.l.jp)}</span><small>${esc(k.l.nama)} menghadang!</small>`, 1.6); let v; try { v = await vocab(k.l.lv); } catch (e) { window.toast?.("Kosakata belum bisa dimuat."); return selesaiDuel(false, true); }
    const w = document.createElement("div"); w.className = "tk-lawan"; el.append(w); duel.w = w; duel.v = v; soal();
  };
  const soal = () => {
    const d = duel; if (!d) return; const s = buatKartu(d.v); d.kunci = false;
    d.w.innerHTML = `<div class="tk-hp"><span>Kamu ${"❤️".repeat(nyawa)}</span><button type="button" data-kabur style="background:none;border:0;font-weight:700">🏃 Kabur</button><span>${esc(d.k.l.nama)} ${"💜".repeat(d.hp)}</span></div><div class="soal" lang="ja">${esc(s.w.kata)}</div>${s.w.kana !== s.w.kata ? `<div class="kana" lang="ja">${esc(s.w.kana)}</div>` : ""}<div class="opsi">${s.o.map((a, i) => `<button type="button" data-o="${i}">${esc(a)}</button>`).join("")}</div>`; ucapkan(s.w.kana);
    d.w.querySelector("[data-kabur]").onclick = () => selesaiDuel(false, true);
    d.w.querySelectorAll("[data-o]").forEach((b, i) => { b.dataset.y = s.o[i] === s.w.arti ? 1 : ""; b.onclick = () => {
      if (d.kunci) return; d.kunci = true; const ya = s.o[i] === s.w.arti; b.classList.add(ya ? "ok" : "no"); d.w.querySelector('[data-y="1"]').classList.add("ok");
      if (ya) { d.hp--; d.pukul = .5; bunyi.don(); sfx("pukul", .6); pop("ばしっ！", d.k.g.position.clone().setY(d.k.g.position.y + 2.4)); } else { nyawa--; d.kena = .5; bunyi.nada(160, .3, "sawtooth", .12, .5); pop("いたっ！", kini.clone().setY(kini.y + 2.4)); info(); }
      S.nanti(ya ? 850 : 1500, () => { if (duel !== d) return; d.hp <= 0 ? selesaiDuel(true) : nyawa <= 0 ? selesaiDuel(false) : soal(); });
    }; });
  };
  const selesaiDuel = (menang, kabur) => {
    const { k, w } = duel; w?.remove(); duel = null; el.classList.remove("duel"); kebal = 4;
    if (menang) { sm.yokai.push(k.l.id); simpan(sm); yokai.splice(yokai.indexOf(k), 1); for (let i = 0; i < 14; i++) S.asap({ p: [k.g.position.x, k.g.position.y + 1.2, k.g.position.z], v: [(Math.random() - .5) * 4, 1.5, (Math.random() - .5) * 4], lama: 1.1, dari: .5, ke: 2, keruh: .75, warna: "#e9dcff" }); k.g.removeFromParent(); const n = Math.round(k.l.xp / 5); o.hadiah?.(n, n); S.konfeti([kini.x, kini.y + 2.4, kini.z]); sfx("menang", .8); kabar(`🎉 <span lang="ja">${furi("勝[か]ちました！")}</span><small>${esc(k.l.nama)} kabur · +${n} koin</small>`, 3); }
    else if (!kabur) { nyawa = 3; info(); sfx("kalah", .7); pindah(rx, rz); kabar(`<span lang="ja">${furi("家[いえ]に帰[かえ]りました")}</span><small>Kamu kalah, lalu pulang ke Sendagi. Hatimu penuh lagi.</small>`, 3.4); }
    else { k.jeda = 6; k.g.position.set(k.asal[0], G.tinggi(...k.asal), k.asal[1]); }
  };

  /* ---------- gerak ---------- */
  const pindah = (x, z) => { kini.set(x, G.tinggi(x, z), z); awal = true; rute = null; laju = 0; };
  const tandaTuju = bidang(1.6, 1.6, new THREE.MeshBasicMaterial({ map: kanvas(64, 64, (x) => { x.strokeStyle = "#fff"; x.lineWidth = 8; x.beginPath(); x.arc(32, 32, 24, 0, U); x.stroke(); }).tex, transparent: true, depthWrite: false }), 0, 0, 0, -Math.PI / 2); tandaTuju.visible = tandaTuju.castShadow = false; S.scene.add(tandaTuju);
  const jalanKe = (x, z) => { const t = sambung[G.no(x, z)] >= 0 ? [x, z] : G.dekat(x, z, sambung); if (!t) return; rute = jalur(G, [kini.x, kini.z], t); if (rute) { tandaTuju.position.set(t[0], G.tinggi(...t) + .12, t[1]); tandaTuju.visible = true; } };
  const maju = (a, d) => {   // terhalang: coba menyerong sedikit demi sedikit, jadi badan menyusuri tembok dan tidak tersangkut
    for (const s of [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.35, -1.35]) { const k = d * Math.cos(s), x = kini.x + Math.cos(a + s) * k, z = kini.z - Math.sin(a + s) * k; if (G.boleh(x, z)) { kini.x = x; kini.z = z; return true; } } return false;
  };
  const gantiLaut = async (b) => { dilaut = b; bunyi.desis(.35, 900, .16); if (b && !perahu) { perahu = await model("perahu", S.info.malam); const gg = gugus(perahu.children[0]); pisah(perahu.children[0], (x, y, z, i) => y > 1.33 || gg.kotak(i).max.y > 1.6); perahu.scale.setScalar(.42); badan.add(perahu); } if (perahu) perahu.visible = dilaut; tubuh(); };
  const tubuh = () => { const g = naik && !dilaut; if (sepeda) sepeda.grup.visible = g; O.R.jalan(0, 0); O.bungkuk(0); santai(); O.grup.position.set(0, 0, 0); kuat = 0; if (g) sepeda.naik(O); else if (dilaut) O.grup.position.set(.1, .3, 0); q('[data-a="sepeda"]').hidden = dilaut; };
  const gantiSepeda = async () => { if (dilaut) return; if (!sepeda) { sepeda = await sepedaKecil(S.info.malam); sepeda.grup.scale.multiplyScalar(.8); badan.add(sepeda.grup); } naik = !naik; tubuh(); bunyi.nada(1300, .12); };
  S.tiap((dt, t) => {
    let sx = (kunci.r ? 1 : 0) - (kunci.l ? 1 : 0), sy = (kunci.u ? 1 : 0) - (kunci.d ? 1 : 0), n = Math.hypot(sx, sy); if (n > 1) { sx /= n; sy /= n; } if (!n) { sx = stik.x; sy = stik.y; } n = Math.min(1, Math.hypot(sx, sy)); if (duel || n < .12) n = 0;
    const mx = dilaut ? LAYAR : naik ? GOWES : JALAN; geser -= dt; kebal -= dt;
    if (n) { rute = null; const a = yaw + Math.atan2(-sx, sy); h += beda(a, h) * Math.min(1, dt * (dilaut ? 3 : naik ? 5 : 10)); laju = campur(laju, mx * n, Math.min(1, dt * (dilaut ? 1.6 : 6))); if (geser < 0) yaw += beda(a, yaw) * Math.min(1, dt * (sy < -.35 ? 0 : .8)); if (!maju(h, laju * dt)) laju *= .5; }
    else if (rute?.length) { const [tx, tz] = rute[0], d = Math.hypot(tx - kini.x, tz - kini.z), a = Math.atan2(-(tz - kini.z), tx - kini.x); laju = campur(laju, mx, Math.min(1, dt * 4)); h += beda(a, h) * Math.min(1, dt * 9); if (geser < 0) yaw += beda(a, yaw) * Math.min(1, dt * .7); const s = laju * dt; if (d <= s) { kini.x = tx; kini.z = tz; rute.shift(); } else { kini.x += (tx - kini.x) / d * s; kini.z += (tz - kini.z) / d * s; } if (!rute.length) { rute = null; } }
    else { laju = campur(laju, 0, Math.min(1, dt * (dilaut ? 2 : 12))); if (laju > .3 && dilaut) maju(h, laju * dt); }
    if (!rute) tandaTuju.visible = false; const L = G.laut(kini.x, kini.z); if (L !== dilaut) gantiLaut(L);
    kini.y = G.tinggi(kini.x, kini.z); pemain.position.set(kini.x, campur(pemain.position.y, kini.y + (dilaut ? -.05 + Math.sin(t * 2.2) * .07 : .02), awal ? 1 : Math.min(1, dt * 12)), kini.z); badan.rotation.set(dilaut ? Math.sin(t * 1.7) * .04 : 0, h, 0);
    if (dilaut) { if (laju > 3 && Math.random() < dt * 14) S.asap({ p: [kini.x - Math.cos(h) * 1.6, kini.y + .1, kini.z + Math.sin(h) * 1.6], v: [0, .25, 0], lama: .9, dari: .3, ke: 1.3, keruh: .5 }); }
    else if (naik) { if (laju > .4) { kaki += dt * laju; sepeda.kayuh(O, kaki * 1.5); } }
    else { kuat = campur(kuat, jepit(laju / JALAN), Math.min(1, dt * 9)); if (kuat > .02) { kaki += dt * (3 + laju * 1.5); O.grup.position.y = -O.R.jalan(kaki, kuat) * SK / 100; santai(Math.sin(kaki) * kuat, kuat); O.bungkuk(kuat * .13); } else if (kuat) { kuat = 0; O.R.jalan(0, 0); santai(); O.grup.position.y = 0; O.bungkuk(0); } }
    D.ikut(pemain.position);

    /* tempat terdekat → tombol masuk */
    let tk = null, dm = MASUK; for (const p of tempat) { const d = Math.hypot(p.x - kini.x, p.z - kini.z); p.d = d; if (d < dm) { dm = d; tk = p; } p.c.scale.setScalar(1 + Math.sin(t * 3 + p.x) * .06); const dk = p.s.position.distanceTo(S.kam.position), b = jepit(dk / 30, .5, 1.9); p.s.scale.set(5.6 * b, 2.08 * b, 1); p.s.material.opacity = p === tk ? 1 : jepit((150 - dk) / 40, .25, .96) * (dk < 9 ? .35 : 1); }
    if (tk !== tujuKe && !duel) { tujuKe = tk; aksi(tk); }
    const sr = sasaran(); sinar.visible = pn.visible = !!(sr && misi.bantu) && !duel; if (sr) { sr.c.material = misi.bantu ? kuning : sr.kunci ? abu : biru; if (misi.bantu) { sinar.position.set(sr.x, sr.y + 16, sr.z); sinar.material.opacity = .24 + Math.sin(t * 3) * .07; const a = Math.atan2(sr.x - kini.x, sr.z - kini.z); pn.position.set(kini.x + Math.sin(a) * 2.4, kini.y + 3 + Math.sin(t * 4) * .12, kini.z + Math.cos(a) * 2.4); pn.rotation.y = a + Math.PI; } if (!duel) cekMisi(); }

    /* kata */
    for (let i = bolaKata.length; i--;) { const k = bolaKata[i]; k.s.position.y = k.y + Math.sin(t * 2.4 + i) * .22; if (duel || Math.hypot(k.p[0] - kini.x, k.p[1] - kini.z) > 1.7) continue; k.s.removeFromParent(); bolaKata.splice(i, 1); sm.kata.push(k.i); simpan(sm); info(); sfx("koin", .8); kabar(`<span lang="ja">${furi(k.kata)}</span><small>${esc(k.arti)}</small>`); ucapkan(k.kata); if (sm.kata.length === KATA_KOTA.length) { o.hadiah?.(30, 30); S.konfeti([kini.x, kini.y + 2.4, kini.z]); S.nanti(2600, () => kabar("🏆 Semua kata hari ini terkumpul!<small>+30 koin</small>", 3)); } }

    /* yokai: mondar-mandir, mengejar kalau pemain dekat, tidak keluar dari daerahnya */
    for (const k of yokai) {
      const p = k.g.position, dx = kini.x - p.x, dz = kini.z - p.z, d = Math.hypot(dx, dz); k.g.visible = d < 95; if (d < 60) muatYokai(k); if (!k.m) continue; let v = 0, a = k.h; k.jeda -= dt; const bertarung = duel?.k === k, jauhAsal = Math.hypot(kini.x - k.asal[0], kini.z - k.asal[1]);
      if (bertarung) a = Math.atan2(dx, dz); else if (d < 9 && jauhAsal < 15 && kebal < 0 && k.jeda < 0 && !dilaut) { v = 5.2; a = Math.atan2(dx, dz); if (d < 1.9) { mulaiDuel(k); v = 0; } } else { if (!k.tuju || Math.hypot(k.tuju[0] - p.x, k.tuju[1] - p.z) < .6 || k.sangkut > 1) { const r = Math.random() * U, m = 2 + Math.random() * 5; k.tuju = [k.asal[0] + Math.cos(r) * m, k.asal[1] + Math.sin(r) * m]; k.sangkut = 0; k.diam = 1 + Math.random() * 2; } k.diam -= dt; if (k.diam < 0) { v = 1.8; a = Math.atan2(k.tuju[0] - p.x, k.tuju[1] - p.z); } }
      k.h += beda(a, k.h) * Math.min(1, dt * 5); if (v) { const nx = p.x + Math.sin(k.h) * v * dt, nz = p.z + Math.cos(k.h) * v * dt; if (G.boleh(nx, nz) && !G.laut(nx, nz)) { p.x = nx; p.z = nz; } else k.sangkut = (k.sangkut || 0) + dt * 2; } p.y = G.tinggi(p.x, p.z);
      const lp = v ? Math.abs(Math.sin(t * 7 + k.f)) * .3 : 0, pk = bertarung && duel.pukul > 0 ? duel.pukul : 0; k.m.position.set(0, lp, 0); k.m.rotation.set(pk * -1.1, k.h, Math.sin(t * 40) * pk * .5); const e = 1 + Math.sin(t * 2.4 + k.f) * .03; k.m.scale.set(.27 * (2 - e), .27 * e, .27 * (2 - e)); k.s.material.opacity = jepit((46 - d) / 12) * (bertarung ? 0 : 1);
    }
    if (duel) { duel.t += dt; const g = duel.k.g.position; h += beda(Math.atan2(-(g.z - kini.z), g.x - kini.x), h) * Math.min(1, dt * 8); if (duel.pukul > 0) duel.pukul -= dt; if (duel.kena > 0) { duel.kena -= dt; badan.rotation.z = Math.sin(t * 45) * .25 * duel.kena; } }
    if (jamKabar > 0 && (jamKabar -= dt) <= 0) q(".tk-kabar").classList.remove("on");
  });
  function aksi(p) {
    const w = q(".tk-aksi"); if (!p) { w.innerHTML = ""; return; } const n = p.nama.replace(/ →$/, "").replace(/ · rumahmu$/, "");
    w.innerHTML = `<button type="button" data-masuk="${esc(p.id)}">${p.kunci ? "🔒 Buka" : "🚪 Masuk"} ${esc(n)}<small lang="ja">${furi(p.jp)}</small></button>`;
  }

  /* ---------- tombol & sentuhan ---------- */
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const { a, m, masuk } = b.dataset;
    if (masuk) { const t = cari(masuk); t.kunci ? o.berbayar?.() : o.masuk(masuk); } else if (a === "sepeda") gantiSepeda(); else if (a === "zum") { jauh = jauh > 34 ? 15 : jauh > 20 ? 48 : 27; dongak = jauh > 40 ? 1 : .62; }
    else if (m === "suara") ucapkan((misi.ambil ? misi.m.ambil : misi.m.antar)[0]); else if (m === "bantu") { misi.bantu = true; tampilMisi(); } else if (m === "ganti") { const s = sasaran(); if (s) s.c.material = biru; misiBaru(); }
  });
  const peta = { ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r", ArrowUp: "u", w: "u", ArrowDown: "d", s: "d" }, tik = (e) => { if (!S.hidup() || o.jeda?.()) { for (const k in kunci) kunci[k] = false; return; } const k = peta[e.key] || peta[e.key.toLowerCase?.()]; if (k) { kunci[k] = e.type === "keydown"; e.preventDefault(); } else if (e.type === "keydown" && !e.repeat && e.key === "Enter" && tujuKe && !duel && e.target?.tagName !== "BUTTON") q("[data-masuk]")?.click(); };
  for (const j of ["keydown", "keyup"]) { addEventListener(j, tik, true); S.lepas(() => removeEventListener(j, tik, true)); }   // capture: tombol yang baru diklik ada di dalam panggung yang menahan peristiwanya
  const c = S.r.domElement, jari = new Map(); let cubit = 0, gerak = 0, mulai = 0; const zum = (k) => { jauh = jepit(jauh * k, 11, 70); };
  c.onpointerdown = (e) => { try { c.setPointerCapture(e.pointerId); } catch (x) {} jari.set(e.pointerId, [e.clientX, e.clientY]); cubit = 0; if (jari.size === 1) { gerak = 0; mulai = performance.now(); } else gerak = 99; };
  c.onpointermove = (e) => { const l = jari.get(e.pointerId); if (!l) return; const dx = e.clientX - l[0], dy = e.clientY - l[1]; l[0] = e.clientX; l[1] = e.clientY; gerak += Math.hypot(dx, dy); if (jari.size > 1) { const [a, b] = [...jari.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cubit) zum(cubit / d); cubit = d; return; } if (gerak < 8) return; yaw -= dx * .006; dongak = jepit(dongak + dy * .0045, .25, 1.35); geser = 2; };
  c.onpointerup = c.onpointercancel = (e) => { const l = jari.get(e.pointerId); jari.delete(e.pointerId); if (!l || e.type === "pointercancel" || gerak >= 8 || performance.now() - mulai > 450 || duel) return;
    const s = S.sinar(e), pp = tempat.map(p => { const [x, y] = S.layar(p.s.position), k = c.getBoundingClientRect(); return { p, d: Math.hypot(x - e.clientX + k.left, (y - 22) - e.clientY + k.top), z: p.s.position.distanceTo(S.kam.position), dpn: V().subVectors(p.s.position, S.kam.position).dot(s.direction) }; }).filter(k => k.d < 46 && k.dpn > 0).sort((a, b) => a.d - b.d)[0]; if (pp) { jalanKe(pp.p.x, pp.p.z); return; }
    const v = V(); for (let d = 2; d < 260; d += .5) { s.at(d, v); if (v.y <= G.tinggi(v.x, v.z)) { jalanKe(v.x, v.z); return; } } };
  c.onwheel = (e) => zum(e.deltaY > 0 ? 1.1 : .91);

  /* ---------- kamera: di belakang atas; gedung yang menghalangi = kamera naik ---------- */
  const cx = V(), cl = V(), tj = V(), lh = V(), d3 = V(); let ek = dongak;
  const halang = (e, a, j) => { d3.set(-Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); for (let r = 1.6; r < j; r += .6) { const k = G.no(lh.x + d3.x * r, lh.z + d3.z * r); if (k >= 0 && G.puncak[k] > lh.y + d3.y * r) return true; } return false; };
  S.kamBebas((dt) => {
    const pot = S.W < S.H; S.kam.fov = pot ? 54 : 44; let a = yaw, j = jauh, e = dongak; lh.set(kini.x, pemain.position.y + 1.7, kini.z);
    if (duel) { const g = duel.k.g.position, r = Math.hypot(g.x - kini.x, g.z - kini.z); a = Math.atan2(-(g.z - kini.z), g.x - kini.x) + .95; lh.set((g.x + kini.x) / 2, pemain.position.y + (pot ? -.6 : .2), (g.z + kini.z) / 2); j = 8 + r; e = .42; }
    while (e < 1.45 && halang(e, a, j)) e += .06; ek = campur(ek, e, awal ? 1 : 1 - Math.exp(-dt * 4)); tj.set(lh.x - Math.cos(a) * Math.cos(ek) * j, lh.y + Math.sin(ek) * j, lh.z + Math.sin(a) * Math.cos(ek) * j);
    if (awal) { cx.copy(tj); cl.copy(lh); } else { cx.lerp(tj, 1 - Math.exp(-dt * 6)); cl.lerp(lh, 1 - Math.exp(-dt * 10)); } awal = false; S.kam.position.copy(cx); S.kam.lookAt(cl); S.kam.updateProjectionMatrix();
  });

  const m0 = cari(o.mulai) || cari("kerajaan"); pindah(m0.x, m0.z + (G.boleh(m0.x, m0.z + 1) ? 1 : 0)); misiBaru(); yokai.slice(0, 2).forEach(muatYokai);
  return { S, ke: (id) => { const t = cari(id); if (t) jalanKe(t.x, t.z); },
    uji: { kisi: G, tempat, kata: KATA_KOTA.map(k => letak(k[2], k[3])), sambung: (x, z) => sambung[G.no(x, z)] >= 0, pindah, langkah: jalanKe, yokai: () => yokai, mulaiDuel, keadaan: () => ({ x: kini.x, z: kini.z, dilaut, naik, nyawa, misi: misi && { ke: misi.m.ke, dari: misi.m.dari, ambil: misi.ambil }, selesai: sm.misi, kata: sm.kata.length, rute: rute?.length || 0, duel: duel?.k.l.id || null }) } };
}
