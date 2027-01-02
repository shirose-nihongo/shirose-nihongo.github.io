/* MAIN · TREK — nyetir taksi, truk, dan bus di lintasan jalan dalam pulau angkutan (three.js, panggung main-mesin.js).
 * Aturan lalu lintas Jepang dari data/ssw/auto-transport: jalan di kiri, lampu lalu lintas, 止まれ, zebra cross, batas kecepatan, sein, 徐行, 車間距離, 踏切.
 * Kontrol: tombol Gas & Rem; stik kiri = geser posisi di lajur; tombol ◀ ▶ = lampu sein (di persimpangan, belok mengikuti sein; tanpa sein = lurus). 1 satuan = 1 meter.
 * Dipakai dua cara: TREK.trek (aksi Dunia) dan lintasan(S, opsi) (latihan SSW, js/latih-aksi/auto-transport.js). */
import { THREE, V, bola, bunyi, cat, furi, jepit, kanvas, kotak, kumpul, model, peta, pilihAcak, pisah, tabung, ucapkan } from "./main-mesin.js?v=20270116b";
import { dunia } from "./main-wahana.js?v=20270116b";

/* ---------- jaringan jalan (satuan dunia, peta pulau diperbesar SKALA) ---------- */
const SKALA = 1.5, LEBAR = 12, R = 9;
const N = { A: [-60, -99], B: [0, -99], C: [60, -99], D: [-60, -57], E: [0, -57], F: [60, -57], G: [-60, 3], I: [60, 3] };
const RUAS = ["AB", "BC", "DE", "EF", "GI", "AD", "CF", "DG", "FI", "BE"];
const SAMBUNG = {}; for (const [a, b] of RUAS) { (SAMBUNG[a] ||= []).push(b); (SAMBUNG[b] ||= []).push(a); }
const PANJANG = (a, b) => Math.hypot(N[b][0] - N[a][0], N[b][1] - N[a][1]);
const ARAHNYA = (a, b) => { const l = PANJANG(a, b); return [(N[b][0] - N[a][0]) / l, (N[b][1] - N[a][1]) / l]; };
const KANAN = ([x, z]) => [-z, x];   // sisi kanan pengemudi
const BATAS = { DE: 30, EF: 30, GI: 30 }, batasRuas = (a, b) => BATAS[a + b] || BATAS[b + a] || 40;
const LAMPU = ["E", "F"], TOMARE = ["ED", "EB"];   // TOMARE "ED" = datang dari E menuju D
const ZEBRA = [["G", "I", 60], ["A", "D", 21], ["B", "C", 30], ["F", "I", 30]];
const REL = ["D", "G", 30];   // 踏切 (hanya bila fitur.rel)
/* tempat berhenti: arah datang, jarak dari simpul awal. Selalu di tepi kiri. */
export const HALTE = {
  depo: { ruas: "GI", s: 24, jp: "営業所[えいぎょうしょ]", id: "depo" },
  gudang: { ruas: "CB", s: 38, jp: "倉庫[そうこ]", id: "gudang" },
  toko: { ruas: "DG", s: 44, jp: "お店[みせ]", id: "toko" },
  rumah: { ruas: "IF", s: 40, jp: "お客[きゃく]さんの家[いえ]", id: "rumah pelanggan" },
  kantor: { ruas: "AB", s: 30, jp: "郵便局[ゆうびんきょく]", id: "kantor pos" },
};
/* pelanggaran: [judul, kalimat Jepang, arti & aturan] */
export const ATURAN = {
  merah: ["信号無視[しんごうむし]", "赤信号[あかしんごう]では、停止線[ていしせん]を越[こ]えてはいけません。", "Lampu merah: tidak boleh melewati garis berhenti."],
  kuning: ["黄信号[きしんごう]", "黄信号[きしんごう]では、停止線[ていしせん]の手前[てまえ]で止[と]まります。", "Lampu kuning: berhenti sebelum garis (kecuali sudah terlalu dekat untuk berhenti aman)."],
  tomare: ["一時停止[いちじていし]", "止[と]まれの標識[ひょうしき]では、一時停止[いちじていし]します。", "Rambu 止まれ: wajib berhenti total di garis, lalu jalan setelah aman."],
  zebra: ["歩行者優先[ほこうしゃゆうせん]", "横断歩道[おうだんほどう]に人[ひと]がいるときは、止[と]まります。", "Ada orang di zebra cross (atau mau menyeberang): berhenti sebelum garis."],
  cepat: ["速度超過[そくどちょうか]", "規制速度[きせいそくど]を守[まも]ってください。", "Patuhi batas kecepatan di rambu."],
  sein: ["合図[あいず]", "曲[ま]がる三十[さんじゅう]メートル前[まえ]に合図[あいず]を出[だ]します。", "Nyalakan sein 30 m sebelum belok."],
  seinGeser: ["合図[あいず]", "車線[しゃせん]を変[か]える三秒[さんびょう]前[まえ]に合図[あいず]を出[だ]します。", "Beri sein 3 detik sebelum pindah posisi: kiri untuk menepi, kanan untuk kembali ke jalan."],
  jokou: ["徐行[じょこう]", "右左折[うさせつ]するときは、徐行[じょこう]します。", "Saat belok di persimpangan: jalan pelan, siap berhenti seketika."],
  kiri: ["左側通行[ひだりがわつうこう]", "日本[にほん]では道[みち]の左側[ひだりがわ]を走[はし]ります。", "Di Jepang kendaraan berjalan di sisi kiri."],
  shakan: ["車間距離[しゃかんきょり]", "車間距離[しゃかんきょり]を十分[じゅうぶん]に取[と]ってください。", "Jaga jarak: di jalan biasa minimal (angka speedometer − 15) meter."],
  kyuu: ["急[きゅう]ブレーキ", "急発進[きゅうはっしん]や急[きゅう]ブレーキをしないでください。", "Hindari start dan rem mendadak: lepas gas dulu, baru rem pelan."],
  rel: ["踏切[ふみきり]", "踏切[ふみきり]の手前[てまえ]で一時停止[いちじていし]して、左右[さゆう]を確認[かくにん]します。", "Perlintasan kereta: berhenti dulu, cek kiri-kanan. Jangan masuk saat alarm berbunyi."],
};
const NAMA = { taksi: "タクシー", truk: "トラック", bus: "バス" };
const ja = (s) => `<span lang="ja">${furi(s)}</span>`;

/* ---------- benda ---------- */
const bidang = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.set(-Math.PI / 2, 0, ry, "YXZ"); m.position.set(x, y, z); m.receiveShadow = true; return m; };
const polosM = (warna) => new THREE.MeshStandardMaterial({ color: warna, roughness: .95 });
function rambu(jenis, isi) {
  const k = kanvas(256, 256, (x) => {
    x.textAlign = "center"; x.textBaseline = "middle";
    if (jenis === "tomare") { x.fillStyle = "#d51f2b"; x.beginPath(); x.moveTo(6, 24); x.lineTo(250, 24); x.lineTo(128, 240); x.closePath(); x.fill(); x.fillStyle = "#fff"; x.font = "900 62px 'Noto Sans JP',sans-serif"; x.fillText("止まれ", 128, 74); }
    else { x.fillStyle = "#fff"; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 28; x.strokeStyle = "#d51f2b"; x.beginPath(); x.arc(128, 128, 106, 0, 7); x.stroke(); x.fillStyle = "#1c3f94"; x.font = "900 118px sans-serif"; x.fillText(isi, 128, 136); }
  });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: k.tex, transparent: true, toneMapped: false })), blk = new THREE.Mesh(jenis === "tomare" ? new THREE.CircleGeometry(1.25, 3, -Math.PI / 2) : new THREE.CircleGeometry(1.22, 32), polosM("#9aa3ad")); p.position.y = 4.6; blk.position.set(0, jenis === "tomare" ? 4.75 : 4.6, -.02); blk.rotation.y = Math.PI;
  return kumpul(tabung(.12, .12, 4.4, cat("#9aa3ad", .5), 0, 2.2, -.12), p, blk);
}
const papanNama = (teks, warna = "#1e5aa8") => { const k = kanvas(512, 128, (x) => { x.fillStyle = warna; x.beginPath(); x.roundRect(4, 4, 504, 120, 28); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "900 66px 'Noto Sans JP',sans-serif"; x.fillText(teks.replace(/\[[^\]]*\]/g, ""), 256, 68, 480); }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, fog: false, depthWrite: false })); s.scale.set(6, 1.5, 1); return s; };
function lampuTiang() {
  const L = [["#27d36b", -.8], ["#ffd23f", 0], ["#ff3b30", .8]].map(([w, x]) => { const m = new THREE.MeshBasicMaterial({ color: "#333" }), b = new THREE.Mesh(new THREE.SphereGeometry(.34, 16, 10), m); b.position.set(x, 5.6, .35); b.userData.warna = w; return b; });
  const g = kumpul(tabung(.15, .15, 5.6, cat("#9aa3ad", .5), 0, 2.8, 0), kotak(2.6, 1, .5, cat("#2b3140", .6), 0, 5.6, 0), ...L);
  g.userData.nyala = (st) => L.forEach((b, i) => b.material.color.set(["hijau", "kuning", "merah"][i] === st ? b.userData.warna : "#3a3f4a"));
  return g;
}
function orang(warna) {
  const kaki = [-.28, .28].map(z => kotak(.3, 1.1, .34, cat("#2f3a55", .8), 0, .55, z));
  const g = kumpul(...kaki, tabung(.42, .52, 1.3, cat(warna, .7), 0, 1.75, 0), bola(.52, cat("#f1c7a3", .7), 0, 2.9, 0), bola(.55, cat("#3b2a22", .8), -.08, 3.05, 0, [1, .8, 1]));
  g.userData.kaki = kaki; return g;
}
const pelat = (x, y, ry) => { const p = kotak(.08, .45, 1.1, cat("#1f7a4d", .5), x, y, 0); p.rotation.y = ry; return p; };
/** kendaraan menghadap +x; kanan = +z. Kembalian { grup, panjang, mata: [x,y,z] kursi sopir (kanan), sein: [kiri[], kanan[]] } */
export async function kendaraan(S, jenis, { tanpaPelat = false } = {}) {
  const g = new THREE.Group(); let panjang, mata, lebar;
  if (jenis === "truk") {
    const biru = cat("#2c6fc4", .45, { clearcoat: .6 }), putih = cat("#f4f6fa", .6), hitam = cat("#23262e", .5), kc = cat("#1d3350", .15);
    g.add(kotak(2.4, 2.4, 3.2, biru, 2.9, 2.2, 0, 0, 0, 0, .35), kotak(.1, 1, 2.8, kc, 4.12, 2.75, 0), kotak(1.2, .9, 3.24, kc, 3.1, 2.8, 0), kotak(5.4, 3, 3.4, putih, -1.2, 2.75, 0, 0, 0, 0, .15), kotak(8, .35, 2.6, hitam, 0, 1, 0), ...(tanpaPelat ? [] : [pelat(4.15, 1.3, 0), pelat(-3.95, 1.4, 0)]));
    for (const x of [2.9, -1.4, -2.9]) for (const z of [-1.5, 1.5]) g.add(tabung(.7, .7, .5, hitam, x, .7, z, Math.PI / 2, 0, 0, 20));
    panjang = 8.2; lebar = 3.4; mata = [3.6, 3.15, .7];
  } else {
    const m = await model(jenis === "bus" ? "bus" : "mobil", S.info.malam);
    if (jenis === "bus") { m.scale.setScalar(.62); m.position.z = 1.5; panjang = 12.4; lebar = 3.4; mata = [4.9, 3, .8]; g.add(m, pelat(6.3, .9, 0), pelat(-6.3, .9, 0)); }
    else { m.position.z = 1.55; panjang = 6.8; lebar = 3.5; mata = [.35, 2.75, .75]; g.add(m, pelat(3.45, 1, 0), pelat(-3.45, 1, 0), kotak(1, .55, 1.6, cat("#ffd23f", .4, { emissive: "#c98a00", emissiveIntensity: .6 }), -.3, 3.65, 0)); }
  }
  const sein = [-1, 1].map(s => [panjang / 2, -panjang / 2].map(x => { const b = bola(.3, new THREE.MeshBasicMaterial({ color: "#ffae1a", fog: false }), x * .96, 1.5, s * lebar / 2); b.visible = false; g.add(b); return b; }));
  return { grup: g, panjang, mata, sein };
}

/* ---------- jalan: digambar sekali ke satu grup ---------- */
function bangunJalan(tinggi, fitur) {
  const G = new THREE.Group(), aspal = polosM("#565b66"), putih = polosM("#f2f2ee"), trotoar = polosM("#c9c4b8"), kuning = polosM("#f2b705");
  const y = tinggi + .05;
  for (const [a, b] of RUAS) { const [x0, z0] = N[a], [x1, z1] = N[b], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, l = PANJANG(a, b), tegak = x0 === x1; G.add(bidang(tegak ? LEBAR + 2.4 : l, tegak ? l : LEBAR + 2.4, trotoar, mx, y - .02, mz), bidang(tegak ? LEBAR : l, tegak ? l : LEBAR, aspal, mx, y, mz)); }
  for (const k in N) { const [x, z] = N[k]; G.add(bidang(LEBAR + 2.4, LEBAR + 2.4, trotoar, x, y - .015, z), bidang(LEBAR, LEBAR, aspal, x, y + .004, z)); for (const t of SAMBUNG[k]) { const [tx, tz] = ARAHNYA(k, t); G.add(bidang(tz ? LEBAR : 2, tz ? 2 : LEBAR, aspal, x + tx * 7, y + .006, z + tz * 7)); } }
  for (const [a, b] of RUAS) { const [x0, z0] = N[a], [tx, tz] = ARAHNYA(a, b), l = PANJANG(a, b); for (let s = R + 1; s < l - R - 1; s += 5) G.add(bidang(tz ? .28 : 2.6, tz ? 2.6 : .28, putih, x0 + tx * s, y + .02, z0 + tz * s)); }
  /* garis berhenti di tiap pendekatan persimpangan (hanya di lajur kiri yang datang) */
  for (const k in N) if (SAMBUNG[k].length > 2) for (const dari of SAMBUNG[k]) {
    const t = ARAHNYA(dari, k), r = KANAN(t), x = N[k][0] - t[0] * R - r[0] * LEBAR / 4, z = N[k][1] - t[1] * R - r[1] * LEBAR / 4;
    G.add(bidang(t[1] ? LEBAR / 2 : .7, t[1] ? .7 : LEBAR / 2, putih, x, y + .025, z));
    const tm = fitur.tomare && TOMARE.includes(dari + k), lp = fitur.lampu && LAMPU.includes(k), px = N[k][0] - t[0] * (R - .6) - r[0] * (LEBAR / 2 + 1.6), pz = N[k][1] - t[1] * (R - .6) - r[1] * (LEBAR / 2 + 1.6), ry = Math.atan2(-t[0], -t[1]);
    if (tm) {
      const m = rambu("tomare"); m.position.set(px, y, pz); m.rotation.y = ry; G.add(m);
      const c = kanvas(256, 512, (cx) => { cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = "900 150px 'Noto Sans JP',sans-serif"; [..."止まれ"].forEach((h, i) => cx.fillText(h, 128, 90 + i * 165)); });
      G.add(bidang(3.4, 7, new THREE.MeshBasicMaterial({ map: c.tex, transparent: true, depthWrite: false }), N[k][0] - t[0] * (R + 5) - r[0] * 3, y + .03, N[k][1] - t[1] * (R + 5) - r[1] * 3, Math.atan2(-t[0], -t[1])));
    }
    if (lp) { const m = lampuTiang(); m.position.set(px, y, pz); m.rotation.y = ry; m.userData.simpul = k; m.userData.sumbu = t[0] ? "x" : "z"; G.add(m); (G.userData.lampu ||= []).push(m); }
  }
  /* rambu batas kecepatan di awal ruas, dua arah */
  if (fitur.batas) for (const [a, b] of RUAS) for (const [u, v] of [[a, b], [b, a]]) { const t = ARAHNYA(u, v), r = KANAN(t), m = rambu("batas", batasRuas(u, v)); m.position.set(N[u][0] + t[0] * (R + 3) - r[0] * (LEBAR / 2 + 1.6), y, N[u][1] + t[1] * (R + 3) - r[1] * (LEBAR / 2 + 1.6)); m.rotation.y = Math.atan2(-t[0], -t[1]); G.add(m); }
  if (fitur.zebra) for (const [a, b, s] of ZEBRA) { const t = ARAHNYA(a, b), r = KANAN(t); for (let d = -LEBAR / 2 + .8; d < LEBAR / 2; d += 1.7) G.add(bidang(t[1] ? .9 : 3.6, t[1] ? 3.6 : .9, putih, N[a][0] + t[0] * s + r[0] * d, y + .03, N[a][1] + t[1] * s + r[1] * d)); }
  if (fitur.rel) { const [a, b, s] = REL, t = ARAHNYA(a, b), x = N[a][0] + t[0] * s, z = N[a][1] + t[1] * s; G.add(bidang(LEBAR + 9, 3.4, polosM("#6b5844"), x, y + .03, z)); for (const dz of [-.9, .9]) G.add(kotak(LEBAR + 9, .14, .22, cat("#c9ced6", .3, { metalness: .7 }), x, y + .1, z + dz)); for (let d = -9; d <= 9; d += 3) G.add(bidang(.5, .25, kuning, x + d, y + .04, z + 2.6), bidang(.5, .25, kuning, x + d, y + .04, z - 2.6));
    const palang = [-1, 1].map(sisi => { const p = new THREE.Group(), q = new THREE.Group(); p.position.set(x + sisi * (LEBAR / 2 + 1), y, z + sisi * 3); for (let i = 0; i < 6; i++) q.add(kotak(1.1, .22, .22, cat(i % 2 ? "#23262e" : "#ffd23f", .6), -sisi * (i * 1.1 + .55), 0, 0)); q.position.y = 2; q.rotation.z = -sisi * 1.4; const l = bola(.35, new THREE.MeshBasicMaterial({ color: "#3a3f4a" }), 0, 3.4, 0); p.add(tabung(.18, .18, 3.4, cat("#ffd23f", .6), 0, 1.7, 0), q, l); p.userData = { q, l, sisi }; G.add(p); return p; }); G.userData.palang = palang; }
  return G;
}

/* ---------- inti ---------- */
const CSS = `.tk-atas{font-size:13px}.tk-atas b{font-size:15px}.tk-cepat{display:flex;gap:10px;justify-content:center;align-items:baseline}.tk-cepat em{font-style:normal;font-size:22px;font-weight:900}.tk-cepat i{font-style:normal;border:3px solid #d51f2b;background:#fff;color:#1c3f94;border-radius:50%;width:30px;height:30px;line-height:24px;font-weight:900}
#dn-main .mn-jempol.tk{display:grid;grid-template-columns:auto auto;gap:10px;justify-items:center;align-items:end}.mn-jempol.tk button.k{font-size:11px;padding:0}#dn-main .mn-jempol.tk button.k.nyala{background:#ffae1a;color:#10264a}`;

/**
 * lintasan(S, opsi) → Promise<{ pelanggaran: Map<kunci, jumlah>, detik }>. Menambah jalan, kendaraan, dan HUD ke panggung S, lalu membersihkannya.
 * opsi: bersihkan = buang jalan & kendaraan sesudah selesai; jenis "taksi"|"truk"|"bus"; tugas: [[halte, "naik"|"turun"|"muat"|"bongkar"]]; fitur: { lampu, tomare, zebra, batas, depan, rel, eco }; peta: objek peta() yang sudah berskala SKALA; mulai: halte awal.
 */
export async function lintasan(S, opsi) {
  if (!document.getElementById("tk-css")) document.head.insertAdjacentHTML("beforeend", `<style id="tk-css">${CSS}</style>`);
  const F = { lampu: 1, tomare: 1, zebra: 1, batas: 1, ...opsi.fitur }, jenis = opsi.jenis || "taksi", P = opsi.peta, T0 = P.tinggi(0, -50);
  const akar = new THREE.Group(); S.scene.add(akar);
  /* pohon & kerucut yang menutupi jalan diangkat dari model pulau */
  { const m = P.grup.children[0]; if (m?.geometry && !m.userData.bersih) { m.userData.bersih = 1; const titik = [[-61, -105, 9], [66, -103, 9], [-24, 7.5, 3.5], [24, 7.5, 3.5]].map(([x, z, r]) => [x / SKALA, z / SKALA, r / SKALA]); pisah(m, (x, y, z) => y > -1 && titik.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)); } }
  const jalan = bangunJalan(T0, F); akar.add(jalan);
  const K = await kendaraan(S, jenis); if (!S.hidup()) return null; akar.add(K.grup);
  const depan = F.depan ? await kendaraan(S, "taksi") : null; if (depan) akar.add(depan.grup);
  let O = null; if (jenis === "taksi" && S.orang) { O = await S.orang(); const M = K.grup.children[0].children[0]; if (M?.geometry) pisah(M, (x, y) => y > 2.25); O.grup.scale.setScalar(.62); O.duduk(); O.grup.position.set(-.55, 1.04, .75); O.grup.rotation.y = Math.PI / 2; O.kanan.ke(-22, 158, 74); O.kiri.ke(22, 158, 74); K.grup.add(O.grup); }

  /* posisi: di ruas (u → v, s) atau di kurva persimpangan; d = geser ke kanan dari garis tengah (lajur kiri = -3) */
  const H0 = HALTE[opsi.mulai || "depo"]; let u = H0.ruas[0], w = H0.ruas[1], s = H0.s, d = -4.8, v = 0, kurva = null, sein = null, seinJarak = 0, seinLama = 0, waktu = 0;
  const catat = new Map(), jeda = { aktif: false };
  let antre = null;   // pelanggaran menunggu ditampilkan
  const langgar = (k) => { catat.set(k, (catat.get(k) || 0) + 1); antre ||= k; opsi.saatLanggar?.(k); };

  /* rute terpendek tanpa putar balik ke arah halte */
  const rute = (a, b, tujuan) => { const q = [[a, b]], dari = new Map([[a + b, null]]); for (let h = 0; h < q.length; h++) { const [x, y] = q[h]; if (x + y === tujuan) { const l = []; for (let k = x + y; k; k = dari.get(k)) l.unshift(k); return l; } for (const z of SAMBUNG[y]) if (z !== x && !dari.has(y + z)) { dari.set(y + z, x + y); q.push([y, z]); } } return [a + b]; };
  const belokKe = (a, b, c) => { const t = ARAHNYA(a, b), r = KANAN(t), o = ARAHNYA(b, c), k = o[0] * r[0] + o[1] * r[1]; return k > .5 ? "kanan" : k < -.5 ? "kiri" : "lurus"; };
  const titikRuas = (a, b, q, off) => { const t = ARAHNYA(a, b), r = KANAN(t); return [N[a][0] + t[0] * q + r[0] * off, N[a][1] + t[1] * q + r[1] * off]; };
  const titikKurva = (k, t, off) => { const ti = ARAHNYA(k.a, k.b), to = ARAHNYA(k.b, k.c), ri = KANAN(ti), ro = KANAN(to), [nx, nz] = N[k.b], lurus = ti[0] === to[0] && ti[1] === to[1];
    const p0 = [nx - ti[0] * R + ri[0] * off, nz - ti[1] * R + ri[1] * off], p2 = [nx + to[0] * R + ro[0] * off, nz + to[1] * R + ro[1] * off], p1 = lurus ? [nx + ri[0] * off, nz + ri[1] * off] : [nx + (ri[0] + ro[0]) * off, nz + (ri[1] + ro[1]) * off], m = 1 - t;
    return [m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0], m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1]]; };
  const pjgKurva = (k, off) => { let l = 0, a = titikKurva(k, 0, off); for (let i = 1; i <= 8; i++) { const b = titikKurva(k, i / 8, off); l += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } return l; };
  const posisi = () => kurva ? titikKurva(kurva, kurva.t, d) : titikRuas(u, w, s, d);
  const arah = () => { if (!kurva) return ARAHNYA(u, w); const a = titikKurva(kurva, Math.max(0, kurva.t - .04), d), b = titikKurva(kurva, Math.min(1, kurva.t + .04), d), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

  /* tugas */
  const tugas = [...opsi.tugas]; let ke = 0, fase = "jalan", lihatKiri = false, baruJalan = false, penumpang = null, halteKini = null;
  const tandaHalte = new THREE.Group(), sinar = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 30, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe27a", transparent: true, opacity: .3, side: 2, depthWrite: false, fog: false })); sinar.position.y = 15;
  const zona = bidang(1, 1, new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: .55, depthWrite: false }), 0, 0, 0); tandaHalte.add(sinar); akar.add(tandaHalte, zona);
  const pasangHalte = () => {
    const t = tugas[ke]; if (!t) { tandaHalte.visible = zona.visible = false; return; }
    const H = HALTE[t[0]], [a, b] = H.ruas, [x, z] = titikRuas(a, b, H.s, -5), [px, pz] = titikRuas(a, b, H.s, -LEBAR / 2 - 2.6), tt = ARAHNYA(a, b);
    halteKini = H; tandaHalte.position.set(x, T0, z); tandaHalte.visible = zona.visible = true; zona.scale.set(tt[0] ? 9 : 3.6, tt[0] ? 3.6 : 9, 1); zona.position.set(x, T0 + .09, z);
    tandaHalte.children.slice(1).forEach(c => tandaHalte.remove(c));
    const nm = papanNama(H.jp, "#1e5aa8"); nm.position.set(px - x, 7.5, pz - z); tandaHalte.add(nm);
    penumpang?.removeFromParent(); penumpang = null;
    if (t[1] === "naik") { penumpang = orang(pilihAcak(["#d8382c", "#22a565", "#8b5cf6", "#f08c2e"])); penumpang.position.set(px, T0, pz); akar.add(penumpang); }
    else if (t[1] === "muat" || t[1] === "bongkar") { for (let i = 0; i < 3; i++) tandaHalte.add(kotak(1.4, 1.2, 1.4, cat("#c08a52", .8), px - x + (i % 2) * 1.5 - .7, .6 + (i > 1 ? 1.2 : 0), pz - z)); }
  };
  pasangHalte();

  /* pejalan kaki */
  const PJ = F.zebra ? ZEBRA.map(([a, b, q]) => { const m = orang(pilihAcak(["#e58fb0", "#4f86d8", "#f2b705", "#7a8a4a"])); m.visible = false; akar.add(m); return { a, b, q, m, st: "sepi", t: 0, x: 0, sisi: 1 }; }) : [];
  /* titik rute */
  const JN = 18, titik = new THREE.InstancedMesh(new THREE.CylinderGeometry(.5, .5, .08, 12), new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: .85, fog: false }), JN), mx = new THREE.Matrix4(); titik.frustumCulled = false; akar.add(titik);
  const jalurDepan = (maks) => {   // titik-titik tiap 2 m di depan, mengikuti rute
    const o = [], tj = tugas[ke] ? HALTE[tugas[ke][0]].ruas : u + w; let a = u, b = w, q = s, sisa = maks;
    if (kurva) { for (let t = kurva.t; t <= 1 && sisa > 0; t += 2 / Math.max(6, kurva.len)) { o.push(titikKurva(kurva, t, -3)); sisa -= 2; } a = kurva.b; b = kurva.c; q = R; }
    for (let i = 0; sisa > 0 && i < 8; i++) {
      const L = PANJANG(a, b), H = tugas[ke] && HALTE[tugas[ke][0]];
      if (H && a + b === tj && q <= H.s) { for (; q < H.s && sisa > 0; q += 2, sisa -= 2) o.push(titikRuas(a, b, q, -3)); break; }
      for (; q < L - R && sisa > 0; q += 2, sisa -= 2) o.push(titikRuas(a, b, q, -3));
      const nx = rute(a, b, tj)[1] || b + SAMBUNG[b].find(z => z !== a), k = { a, b, c: nx[1] };
      for (let t = 0; t < 1 && sisa > 0; t += .11, sisa -= 2) o.push(titikKurva(k, t, -3)); a = b; b = nx[1]; q = R;
    }
    return o;
  };
  /* perintah arah untuk persimpangan berikutnya */
  const NAV = { kiri: ["次[つぎ]の交差点[こうさてん]を左[ひだり]に曲[ま]がってください。", "Di persimpangan berikutnya belok kiri."], kanan: ["次[つぎ]の交差点[こうさてん]を右[みぎ]に曲[ま]がってください。", "Di persimpangan berikutnya belok kanan."], lurus: ["次[つぎ]の交差点[こうさてん]はまっすぐです。", "Di persimpangan berikutnya lurus."], halte: ["左側[ひだりがわ]に寄[よ]せて止[と]まってください。", "Nyalakan sein kiri, menepi ke kiri, berhenti di tanda kuning."], jalan: ["まっすぐ進[すす]んでください。", "Ikuti jalan."] };
  const nav = () => {
    const t = tugas[ke]; if (!t) return "jalan"; const H = HALTE[t[0]];
    const a = kurva ? kurva.b : u, b = kurva ? kurva.c : w, l = rute(a, b, H.ruas);
    if (l.length === 1 && a + b === H.ruas && (kurva || s < H.s + 5)) return "halte";
    const nx = l[1] || rute(b, SAMBUNG[b].find(z => z !== a), H.ruas)[0];
    if (SAMBUNG[b].length < 3) return "jalan";
    return belokKe(a, b, nx[1]);
  };

  /* HUD */
  const bawah = S.el.querySelector(".mn-bawah"), gayaBawah = bawah.style.cssText; bawah.style.bottom = "auto"; bawah.style.top = Math.max(86, (S.el.querySelector(".mn-atas > *")?.getBoundingClientRect().bottom || 0) + 8) + "px"; bawah.style.pointerEvents = "none";
  const setSein = (x) => { sein = sein === x ? null : x; seinLama = 0; seinJarak = sein && !kurva ? PANJANG(u, w) - R - s : 99; S.sfx("pilih", .3); tblSein.forEach((b, i) => b.classList.toggle("nyala", sein === ["kiri", "kanan"][i])); };
  const matikanSein = () => { if (sein) setSein(sein); };
  const stik = S.kemudi([["gas", "ゴー！<br>Gas"], ["rem", "とまる<br>Rem", 1], ["ki", "◀ 左<br>Sein", 1, () => setSein("kiri")], ["ka", "右 ▶<br>Sein", 1, () => setSein("kanan")]]);
  const jempol = S.el.querySelector(".mn-jempol"), tblSein = [jempol.children[2], jempol.children[3]]; jempol.classList.add("tk"); jempol.append(jempol.children[2], jempol.children[3], jempol.children[1], jempol.children[0]);
  S.kunciTombol({ q: (b) => { if (b) setSein("kiri"); }, e: (b) => { if (b) setSein("kanan"); } });
  let pov = false; S.pov(() => { pov = !pov; O?.pov(pov); mulaiKam = true; });

  let htmlLama = "", navLama = "", pesan = null;
  const hud = () => {
    if (jeda.aktif) return;
    const k = fase === "jalan" ? nav() : null, km = Math.round(v * 3.6), lim = batasRuas(u, w);
    if (k && k !== navLama) { navLama = k; if (k !== "jalan") ucapkan(NAV[k][0]); }
    const h = pesan || (k ? `<div class="tk-atas">${tugas[ke] ? `<small>${NAMA[jenis] ? ja(NAMA[jenis]) : ""} → ${ja(HALTE[tugas[ke][0]].jp)} (${HALTE[tugas[ke][0]].id}) ${ke + 1}/${tugas.length}</small><br>` : ""}<b>${ja(NAV[k][0])}</b><br><small>${NAV[k][1]}</small><div class="tk-cepat"><em>${km}</em> km/h${F.batas ? ` <i>${lim}</i>` : ""}</div></div>` : "");
    if (h !== htmlLama) { htmlLama = h; S.kata(h); }
  };
  const bicara = (k) => new Promise(ok => {
    const [jd, jp, id] = ATURAN[k]; jeda.aktif = true; S.sfx("salah"); S.kata(`⚠️ <b>${ja(jd)}</b><br>「${ja(jp)}」<br><small>${id}</small>`); htmlLama = ""; ucapkan(jp);
    for (const x of ["gas", "rem"]) S.tekan[x] = false;
    S.tombol([["ok", "わかりました", "Mengerti", { utama: 1, turun: () => { S.tombol(); jeda.aktif = false; ok(); } }]]);
  });
  const katakan = (jp, id) => new Promise(ok => { pesan = `<b>${ja(jp)}</b><br><small>${id}</small>`; ucapkan(jp); htmlLama = ""; S.nanti(2400, () => { pesan = null; ok(); }); });

  /* di halte */
  const sampai = async () => {
    fase = "layan"; const [nama, jenisTugas] = tugas[ke], H = HALTE[nama]; v = 0; matikanSein(); titik.visible = false;
    if (!lihatKiri) { langgar("seinGeser"); antre = null; await bicara("seinGeser"); }
    const berikut = tugas[ke + 1] && HALTE[tugas[ke + 1][0]];
    const tombol = (label, ket) => new Promise(ok => S.tombol([["a", label, ket, { utama: 1, turun: () => { S.tombol(); ok(); } }]]));
    const gerak = async (dari, keT, ms) => { const a = dari.position.clone(), mulai = S.t; await S.gerak(ms, (t) => { dari.position.lerpVectors(a, keT, t); dari.userData.kaki?.forEach((q, i) => { q.position.x = Math.sin((S.t - mulai) * 9 + i * Math.PI) * .3 * (t < 1); }); }); };
    const pintu = () => V(K.grup.position.x, T0, K.grup.position.z);
    if (jenis === "bus" && (jenisTugas === "naik" || jenisTugas === "turun")) { pesan = `<b>${ja("バスは完全[かんぜん]に止[と]まりました。")}</b><br><small>Bus sudah berhenti total. Buka pintu.</small>`; htmlLama = ""; hud(); S.kata(pesan); await tombol("ドアを開[あ]ける", "Buka pintu"); S.sfx("bel"); }
    if (jenisTugas === "naik") {
      await gerak(penumpang, pintu(), 1600); penumpang.visible = false;
      if (jenis === "bus") { S.kata(`<b>${ja("お客[きゃく]さんが座[すわ]るまで、出発[しゅっぱつ]しません。")}</b><br><small>Jangan jalan sebelum penumpang duduk.</small>`); await S.tunggu(1500); await tombol("ドアを閉[し]める", "Tutup pintu"); }
      else if (berikut) await katakan(`${berikut.jp}までお願[ねが]いします。`, `Penumpang: "Tolong ke ${berikut.id}."`);
    } else if (jenisTugas === "turun") {
      penumpang = orang("#d8382c"); penumpang.position.copy(pintu()); akar.add(penumpang); const [px, pz] = titikRuas(H.ruas[0], H.ruas[1], H.s, -LEBAR / 2 - 2.6); await gerak(penumpang, V(px, T0, pz), 1600); await katakan("ありがとうございました。", "Penumpang turun. Terima kasih.");
    } else if (jenisTugas === "muat") { S.kata(`<b>${ja("荷物[にもつ]を積[つ]みます。")}</b><br><small>Muatan dinaikkan dan diikat.</small>`); await tombol("積[つ]んで固定[こてい]する", "Muat & ikat"); bunyi.don(.5); tandaHalte.children.slice(2).forEach(c => { c.visible = false; }); await S.tunggu(500); }
    else { S.kata(`<b>${ja("荷物[にもつ]をお届[とど]けに来[き]ました。")}</b><br><small>Serahkan kiriman ke pelanggan.</small>`); await tombol("荷物[にもつ]を渡[わた]す", "Serahkan"); bunyi.don(.5); await katakan("ありがとうございました。", "Kiriman diterima."); }
    S.sfx("benar"); S.pop("できた！"); ke++; lihatKiri = false; navLama = ""; pasangHalte(); titik.visible = true;
    if (ke < tugas.length) { baruJalan = true; pesan = `<b>${ja("右[みぎ]の合図[あいず]を出[だ]して、発車[はっしゃ]してください。")}</b><br><small>Nyalakan sein kanan, cek sekitar, lalu jalan.</small>`; ucapkan("右[みぎ]の合図[あいず]を出[だ]してください。"); htmlLama = ""; S.nanti(2600, () => { pesan = null; }); }
    fase = "jalan";
  };

  /* kendaraan di depan (latihan jarak) */
  let jarakDepan = 22, vd = 6, tDepan = 4, tDekat = 0;
  let tCepat = 0, ruasCepat = "", tKanan = 0, sudahKiri = false, berhentiT = false, berhentiRel = false, relTutup = 0, relSudah = false, kuningSejak = null, faseLampu = 0, remLama = false, mulaiKam = true;
  const cx = V(), cl = V();
  const lampu = (simpul, sumbu) => { const t = (faseLampu + (simpul === "F" ? 6 : 0)) % 24; return sumbu === "x" ? t < 9 ? "hijau" : t < 12 ? "kuning" : "merah" : t >= 13.5 && t < 19.5 ? "hijau" : t >= 19.5 && t < 22.5 ? "kuning" : "merah"; };

  /* simpul ujung ruas: tentukan belok (sein) lalu periksa aturan garis berhenti */
  const persimpangan = () => {
    const pil = SAMBUNG[w].filter(z => z !== u); let c = pil[0];
    if (SAMBUNG[w].length > 2) {
      const t = tugas[ke] ? HALTE[tugas[ke][0]].ruas : u + w, per = Object.fromEntries(pil.map(z => [belokKe(u, w, z), z])), l = rute(u, w, t), saran = l[1]?.[1];
      if (sein && per[sein]) c = per[sein]; else if (per.lurus) c = per.lurus; else c = saran && pil.includes(saran) ? saran : pil[0];
      const arahnya = belokKe(u, w, c);
      if (arahnya !== "lurus") { if (sein !== arahnya) langgar("sein"); else if (seinJarak < Math.min(18, PANJANG(u, w) - 2 * R - 2)) langgar("sein"); }
      if (F.lampu && LAMPU.includes(w)) { const st = lampu(w, ARAHNYA(u, w)[0] ? "x" : "z"); if (st === "merah") langgar("merah"); else if (st === "kuning" && kuningSejak != null && v * kuningSejak > v * v / 12 + 4) langgar("kuning"); }
      if (F.tomare && TOMARE.includes(u + w) && !berhentiT) langgar("tomare");
    }
    kurva = { a: u, b: w, c, t: 0, belok: SAMBUNG[w].length > 2 ? belokKe(u, w, c) : "lurus", jokou: false }; kurva.len = pjgKurva(kurva, d); berhentiT = false; kuningSejak = null;
  };

  let selesai;
  const hasil = new Promise(ok => { selesai = ok; });
  const henti = S.tiap((dt, t) => {
    if (antre && !jeda.aktif) bicara(antre), antre = null;
    const [x0, z0] = posisi(), tj = arah();
    if (!jeda.aktif) {
      waktu += dt; faseLampu += dt; seinLama += dt;
      const bisa = fase === "jalan" && !pesanTahan(), gas = bisa && S.tekan.gas ? 1 : 0, rem = S.tekan.rem;
      if (F.eco && rem && !remLama && v > 9.5) langgar("kyuu"); remLama = rem;
      v = jepit(v + (gas * (jenis === "taksi" ? 4.2 : 3.4) - (gas ? 0 : 1.3) - (rem ? 11 : 0)) * dt, 0, 16.7);
      if (bisa) d = jepit(d + (Math.abs(stik.x) > .25 ? stik.x : 0) * 5 * dt * jepit(v / 4, .35, 1), -5.2, 4.5);
      if (baruJalan && v > 1) { if (sein !== "kanan") langgar("seinGeser"); baruJalan = false; }
      if (d > .6 && v > 1) { if ((tKanan += dt) > 1.2 && !sudahKiri) { langgar("kiri"); sudahKiri = true; d = -3; } } else { tKanan = 0; if (d < -1) sudahKiri = false; }
      /* maju */
      let maju = v * dt; const s0 = s;
      if (kurva) {
        kurva.t += maju / kurva.len;
        if (kurva.belok !== "lurus" && v > 6 && !kurva.jokou && kurva.t > .25) { langgar("jokou"); kurva.jokou = true; }
        if (kurva.t >= 1) { const b = kurva.belok; u = kurva.b; w = kurva.c; s = R; kurva = null; if (b !== "lurus" && sein === b) matikanSein(); seinJarak = PANJANG(u, w) - 2 * R; }
      } else {
        s += maju; const L = PANJANG(u, w), H = tugas[ke] && HALTE[tugas[ke][0]];
        /* batas kecepatan */
        if (F.batas && v * 3.6 > batasRuas(u, w) + 4) { if ((tCepat += dt) > 1.5 && ruasCepat !== u + w) { ruasCepat = u + w; langgar("cepat"); tCepat = 0; } } else tCepat = 0;
        /* 止まれ: harus pernah berhenti dalam 7 m sebelum garis */
        if (v < .3 && s > L - R - 7 - K.panjang / 2 && s <= L - R + .5) berhentiT = true;
        /* zebra cross */
        for (const z of PJ) {
          const maju2 = z.a === u && z.b === w ? z.q : z.b === u && z.a === w ? L - z.q : null; if (maju2 == null) continue;
          const sebelum = maju2 - 2.2 - K.panjang / 2;
          if (s0 + .001 < sebelum && s >= sebelum && (z.st === "tunggu" || z.st === "jalan")) langgar("zebra");
        }
        /* rel */
        if (F.rel) { const [a, b, q] = REL, qr = a === u && b === w ? q : b === u && a === w ? L - q : null; if (qr != null) { const garis = qr - 3.4 - K.panjang / 2; if (v < .3 && s > garis - 7 && s <= garis + .5) berhentiRel = true; if (!relSudah && s > garis - 22 && s < garis) { relSudah = true; relTutup = 7; } if (s0 < garis && s >= garis && (relTutup > 0 || !berhentiRel)) langgar("rel"); if (s > qr + 4) { berhentiRel = false; } } else { relSudah = false; berhentiRel = false; } }
        /* halte */
        if (H && fase === "jalan" && H.ruas === u + w) { if (sein === "kiri") lihatKiri = true; if (Math.abs(s - H.s) < 4.5 && v < .3) { if (d <= -3.9) sampai(); else if (!pesan) { pesan = `<b>${ja("もっと左[ひだり]に寄[よ]せてください。")}</b><br><small>Rapatkan lagi ke tepi kiri (geser stik ke kiri sambil jalan pelan).</small>`; htmlLama = ""; S.nanti(1800, () => { pesan = null; }); } } }
        if (s >= L - R) persimpangan();
      }
      /* lampu kuning: catat sudah berapa lama menyala saat mobil mendekat */
      if (F.lampu && !kurva && LAMPU.includes(w)) { const st = lampu(w, ARAHNYA(u, w)[0] ? "x" : "z"); if (st !== "kuning") kuningSejak = null; else if (kuningSejak == null) kuningSejak = (PANJANG(u, w) - R - s) / Math.max(v, .1); }
      relTutup = Math.max(0, relTutup - dt);
    }
    /* pejalan kaki */
    const [px, pz] = posisi();
    for (const z of PJ) {
      const tt = ARAHNYA(z.a, z.b), r = KANAN(tt), zx = N[z.a][0] + tt[0] * z.q, zz = N[z.a][1] + tt[1] * z.q, jr = Math.hypot(zx - px, zz - pz), sini = !kurva && ((z.a === u && z.b === w && z.q > s + 12) || (z.b === u && z.a === w && PANJANG(u, w) - z.q > s + 12));
      if (z.st === "sepi" && sini && jr < 34) { z.st = "tunggu"; z.t = .7; z.sisi = Math.random() < .5 ? -1 : 1; z.x = -(LEBAR / 2 + 1.4); z.m.visible = true; }
      else if (z.st === "tunggu" && !jeda.aktif && (z.t -= dt) <= 0) z.st = "jalan";
      else if (z.st === "jalan" && !jeda.aktif) { const dekat = Math.abs(z.x * z.sisi - d) < 3.4 && jr < K.panjang / 2 + 1.6; if (!dekat) z.x += 3.4 * dt; if (z.x > LEBAR / 2 + 1.4) z.st = "selesai"; }
      else if (z.st === "selesai" && jr > 45) { z.st = "sepi"; z.m.visible = false; }
      if (z.m.visible) { z.m.position.set(zx + r[0] * z.x * z.sisi, T0, zz + r[1] * z.x * z.sisi); z.m.rotation.y = Math.atan2(-r[1] * z.sisi, r[0] * z.sisi); z.m.userData.kaki.forEach((q, i) => { q.position.x = z.st === "jalan" ? Math.sin(t * 8 + i * Math.PI) * .3 : 0; }); }
    }
    for (const m of jalan.userData.lampu || []) m.userData.nyala(lampu(m.userData.simpul, m.userData.sumbu));
    for (const p of jalan.userData.palang || []) { const { q, l, sisi } = p.userData; q.rotation.z += ((relTutup > 0 ? 0 : -sisi * 1.4) - q.rotation.z) * Math.min(1, dt * 3); l.material.color.set(relTutup > 0 && Math.sin(t * 12) * sisi > 0 ? "#ff3b30" : "#3a3f4a"); }
    if (relTutup > 0 && !jeda.aktif && Math.sin(t * 9) > .96) bunyi.nada(720, .12, "square", .05);
    /* kendaraan */
    const a = Math.atan2(-tj[1], tj[0]); K.grup.position.set(px, T0 + .06, pz); K.grup.rotation.y = a;
    const kedip = Math.sin(t * 11) > 0; K.sein[0].forEach(b => { b.visible = sein === "kiri" && kedip; }); K.sein[1].forEach(b => { b.visible = sein === "kanan" && kedip; });
    O?.kepala(-stik.x * .3, 0);
    /* titik rute & kendaraan depan */
    const jl = jalurDepan(depan ? Math.max(40, jarakDepan + 10) : 40);
    for (let i = 0; i < JN; i++) { const p = jl[i + 3]; titik.setMatrixAt(i, p ? mx.makeTranslation(p[0], T0 + .14, p[1]) : mx.makeScale(0, 0, 0)); } titik.instanceMatrix.needsUpdate = true;
    if (depan) {
      if (!jeda.aktif) { if ((tDepan -= dt) < 0) { vd = vd > 0 ? 0 : 6.5; tDepan = vd ? 4 + Math.random() * 4 : 2.4; } const bebas = Math.min(jl.length * 2 - 4, 60); jarakDepan = jepit(jarakDepan + ((fase === "jalan" ? vd : 7) - v) * dt, K.panjang / 2 + 4.2, Math.max(12, bebas)); }
      const i = Math.min(jl.length - 2, Math.round(jarakDepan / 2)), ada = i > 1 && jl[i + 1];
      depan.grup.visible = !!ada; if (ada) { depan.grup.position.set(jl[i][0], T0 + .06, jl[i][1]); depan.grup.rotation.y = Math.atan2(-(jl[i + 1][1] - jl[i][1]), jl[i + 1][0] - jl[i][0]); }
      depan.sein.flat().forEach(b => { b.visible = vd === 0; });
      const celah = jarakDepan - K.panjang / 2 - 3.4; if (ada && !jeda.aktif && v > 3 && celah < Math.max(4, v * 3.6 - 15)) { if ((tDekat += dt) > 1.8) { langgar("shakan"); tDekat = 0; jarakDepan += 10; } } else tDekat = 0;
    }
    if (tandaHalte.visible) { sinar.material.opacity = .22 + Math.sin(t * 4) * .08; if (penumpang && fase === "jalan") penumpang.position.y = T0 + Math.abs(Math.sin(t * 3)) * .15; }
    ms.atur(46 + v * 5, jeda.aktif ? 0 : .012 + v / 16.7 * .03);
    hud();
    S.surya.target.position.set(px, T0, pz); S.surya.position.set(px - 42, T0 + 72, pz + 48); S.r.shadowMap.needsUpdate = true;
    if (ke >= tugas.length && fase === "jalan" && !antre && !jeda.aktif) { henti(); selesai(); }
  });
  /* rem tangan sebentar sesudah pesan halte supaya sein kanan sempat dinyalakan */
  const pesanTahan = () => baruJalan && !!pesan && sein !== "kanan";
  S.kamBebas((dt) => {
    const [px, pz] = posisi(), tj = arah(), a = Math.atan2(-tj[1], tj[0]), c = Math.cos(a), n = -Math.sin(a), pot = S.W < S.H, f = mulaiKam ? 1 : 1 - Math.exp(-dt * 5);
    if (pov) { S.kam.fov = pot ? 76 : 62; const [mx2, my, mz] = K.mata, x = px + c * mx2 - n * mz, z = pz + n * mx2 + c * mz; cx.set(x, T0 + my, z); cl.lerp(V(x + c * 12, T0 + my - 2, z + n * 12), f); }
    else { S.kam.fov = pot ? 62 : 48; const j = jenis === "bus" ? 21 : 17, tp = V(px - c * j, T0 + (jenis === "bus" ? 14 : 11.5), pz - n * j); if (Math.abs(tp.x) < 42 && tp.z > -53 && tp.z < -8) tp.y = T0 + 30; cx.lerp(tp, f); cl.lerp(V(px + c * 8, T0 + 1, pz + n * 8), mulaiKam ? 1 : 1 - Math.exp(-dt * 9)); }
    S.kam.position.copy(cx); S.kam.lookAt(cl); mulaiKam = false; S.kam.updateProjectionMatrix();
  });
  const ms = bunyi.dengung("sawtooth", 300); S.lepas(() => ms.henti());
  S.sedia = { langgar, catat, nav: () => fase === "jalan" ? nav() : "layan", lampu: () => LAMPU.includes(w) && F.lampu ? lampu(w, ARAHNYA(u, w)[0] ? "x" : "z") : null, tomare: () => F.tomare && TOMARE.includes(u + w) && !berhentiT, sisa: () => PANJANG(u, w) - R - s, halte: () => tugas[ke] && HALTE[tugas[ke][0]].ruas === u + w ? HALTE[tugas[ke][0]].s - s : null, orang: () => PJ.filter(z => z.st === "tunggu" || z.st === "jalan").map(z => z.a === u && z.b === w ? z.q - s : z.b === u && z.a === w ? PANJANG(u, w) - z.q - s : null).filter(x => x != null && x > 0), tutup: () => relTutup > 0, rel: () => { if (!F.rel || kurva) return null; const [a, b, q] = REL, qr = a === u && b === w ? q : b === u && a === w ? PANJANG(u, w) - q : null; return qr == null || berhentiRel ? null : qr - 3.4 - K.panjang / 2 - s; }, panjang: K.panjang, lewati: () => { ke = tugas.length; pasangHalte(); }, pos: () => ({ u, w, s, d, v, ke, fase, kurva: !!kurva, sein }), taruh: (o) => { if (o.u) { u = o.u; w = o.w; kurva = null; } if (o.s != null) s = o.s; if (o.d != null) d = o.d; if (o.v != null) v = o.v; if (o.lampu != null) faseLampu = o.lampu; mulaiKam = true; } };
  await hasil;
  ms.henti(); S.pov(null); S.tombol(); S.kata(); S.el.querySelectorAll(".mn-stik,.mn-jempol").forEach(e => e.remove()); S.stik = null; bawah.style.cssText = gayaBawah;
  if (opsi.bersihkan) { S.kamBebas(false); S.kam.fov = 44; S.kam.updateProjectionMatrix(); if (O) O.grup.removeFromParent(); akar.removeFromParent(); }   // latihan: panggungnya dipakai lagi; aksi Dunia: pemandangannya tetap di belakang hasil
  return { pelanggaran: catat, detik: Math.round(waktu) };
}
/** ringkasan pelanggaran untuk layar hasil */
export const ringkas = (catat) => catat.size ? [...catat].map(([k, n]) => `${ja(ATURAN[k][0])} ×${n}: <small>${ATURAN[k][2]}</small>`).join("<br>") : `${ja("無事故無違反[むじこむいはん]")}: tanpa pelanggaran!`;
export const bintang = (catat) => { const n = [...catat.values()].reduce((a, b) => a + b, 0); return n === 0 ? 3 : n <= 3 ? 2 : 1; };

/* ---------- aksi Dunia ---------- */
const TUGAS = {
  taksi: () => { const a = pilihAcak(["kantor", "rumah"]), b = a === "kantor" ? "toko" : "gudang"; return [[a, "naik"], [b, "turun"]]; },
  truk: () => [["gudang", "muat"], [pilihAcak(["rumah", "toko"]), "bongkar"]],
  bus: () => [["rumah", "naik"], ["gudang", "naik"], ["toko", "turun"]],
};
/** peta pulau berskala lintasan; di luar peta pulau angkutan (latihan) dipakai lintasan(S, { peta }) */
export const petaLintasan = (S, malam = false) => peta("pulau-angkutan", { skala: SKALA, malam, hemat: S.info.hemat, luas: 1 });
async function trek(S, s) {
  const jenis = s.trek || "taksi", D = await dunia(S, "pulau-angkutan", { skala: SKALA, luas: 1 }); if (!S.hidup()) return;
  const h = await lintasan(S, { jenis, peta: D.P, tugas: TUGAS[jenis](), fitur: { depan: jenis === "truk" } });
  if (!h || !S.hidup()) return;
  S.tamat(bintang(h.pelanggaran), `${ringkas(h.pelanggaran)}<br><small>${h.detik} detik</small>`);
}
export const TREK = { trek };
