/* LATIH · TRANSPORTASI (truk & bus) — aksi praktik 20 hari di pulau angkutan (docs/latih-aksi.md). Hari mengemudi memakai lintasan js/main-trek.js.
 * Urutan dan kalimat tiap aksi dari data/latih-ssw/auto-transport.json (a.langkah, urutan benar); isinya dari data/ssw/auto-transport. */
import { THREE, V, bola, bunyi, cat, donat, furi, jepit, kanvas, kotak, kumpul, tabung, ucapkan } from "../main-mesin.js?v=20270116b";
import { kendaraan, lintasan, petaLintasan } from "../main-trek.js?v=20270116b";

const ja = (s) => `<span lang="ja">${furi(s)}</span>`;
const PI = Math.PI;

/* ---------- bantuan ---------- */
const suruh = (c, jp, id) => { c.S.kata(`「${ja(jp)}」<br><small>${id}</small>`); ucapkan(jp); };
/* kalimat langkah ke-i dari JSON */
const langkah = (c, a, i, tambahan = "") => suruh(c, a.langkah[i][0], `${i + 1}/${a.langkah.length} ${a.langkah[i][1]}.${tambahan ? " " + tambahan : ""}`);
const taruh = (c, o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; c.benda.add(o); return o; };
const kamera = (c, { y = 1.4, z = -1, tinggi = .8, lebar = 11, tg = 8, x = 0 } = {}) => { const g = c.G.position; c.S.bingkai([g.x + x, g.y + y, g.z + z], [0, tinggi, 1], lebar, tg); };
const minggir = (c) => { c.bos.grup.position.set(-8, 0, 1.6); c.aku.grup.position.set(8, 0, 2.2); };   // pelaku di luar bingkai supaya benda kerja leluasa
function label(jp, ikon = "", lebar = 2.2, warna = "#1e5aa8") {
  const k = kanvas(512, 160, (x) => { x.fillStyle = "#fff"; x.strokeStyle = warna; x.lineWidth = 10; x.beginPath(); x.roundRect(6, 6, 500, 148, 34); x.fill(); x.stroke(); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#10264a"; const t = (ikon ? ikon + " " : "") + jp.replace(/\[[^\]]*\]/g, ""); x.font = "800 68px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; x.fillText(t, 256, 84, 470); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, transparent: true, depthWrite: false, depthTest: false, fog: false })); s.scale.set(lebar, lebar * .31, 1); s.renderOrder = 6; return s;
}
const dus = (w = 1, h = .8, d = 1, warna = "#c9955a") => kumpul(kotak(w, h, d, cat(warna, .85), 0, h / 2, 0), kotak(w * .18, h + .02, d + .02, cat("#e7c48a", .8), 0, h / 2, 0));
const karung = () => kumpul(kotak(1.2, .6, .85, cat("#d9c9a0", .95), 0, .3, 0, 0, 0, 0, .25), tabung(.08, .16, .25, cat("#a99668", .9), .66, .35, 0, 0, 0, PI / 2));
const drum = () => kumpul(tabung(.5, .5, 1.15, cat("#2c5aa0", .5), 0, .58, 0), donat(.51, .05, cat("#c0c7ce", .4), 0, .35, 0), donat(.51, .05, cat("#c0c7ce", .4), 0, .85, 0));
const ban = (x, y, z) => tabung(.55, .55, .35, cat("#23262e", .7), x, y, z, PI / 2, 0, 0, 20);
/* bak truk terbuka: lantai di y = .9, menghadap +x */
const bak = (panjang = 6, lebar = 3) => kumpul(kotak(panjang, .25, lebar, cat("#8a5c36", .8), 0, .78, 0), kotak(.25, 1.2, lebar, cat("#2c6fc4", .5), panjang / 2, 1.4, 0), ...[-1, 1].map(s => kotak(panjang, .25, .15, cat("#2c6fc4", .5), 0, .95, s * lebar / 2)), ban(-panjang / 2 + 1, .55, lebar / 2), ban(panjang / 2 - .6, .55, lebar / 2), ban(-panjang / 2 + 1, .55, -lebar / 2), ban(panjang / 2 - .6, .55, -lebar / 2));
const truk = async (c, x, z, ry = 0, skala = 1, opsi) => { const K = await kendaraan(c.S, "truk", opsi); K.grup.scale.setScalar(skala); return taruh(c, K.grup, x, 0, z, ry); };

/* ---------- mengemudi di lintasan: dunia latihan disembunyikan, diganti pulau yang jalannya penuh ---------- */
async function nyetir(c, opsi, malam = false) {
  const { S } = c, lama = S.scene.children.filter(o => o.isGroup && o.visible), langit = [S.langit.intensity, S.surya.intensity], P = await petaLintasan(S, malam);
  if (!S.hidup()) return;
  const bola_ = S.scene.children.find(o => o.geometry?.parameters?.radius === 640);
  lama.forEach(o => { o.visible = false; }); S.scene.add(P.grup);
  if (malam) { S.langit.intensity = .55; S.surya.intensity = .35; bola_?.material.color.set("#2b3760"); }
  let kena = 0;
  const h = await lintasan(S, { ...opsi, peta: P, bersihkan: true, saatLanggar: () => { if (kena++ < 4) c.keliru(); } });
  P.grup.removeFromParent(); lama.forEach(o => { o.visible = true; }); if (malam) { [S.langit.intensity, S.surya.intensity] = langit; bola_?.material.color.set("#ffffff"); }
  if (h && !kena) c.benar("無事故！");
}
const berangkat = async (c, a) => { c.S.kata(`<b>${ja(a.judul)}</b><br>${a.langkah.map(([jp, id]) => `<small>${ja(jp)}: ${id}</small>`).join("<br>")}`); ucapkan(a.langkah[0][0]); await c.tekan([["go", "🚚 " + ja("出発[しゅっぱつ]"), "Berangkat", true]]); };

/* ---------- 1. pasang pelat nomor ---------- */
async function pelatNomor(c, a) {
  minggir(c); kamera(c, { tinggi: 1, z: -1, lebar: 10, tg: 9 });
  const usaha = await truk(c, -.3, -3.6, 0, .62, { tanpaPelat: true }), pribadi = await truk(c, -.3, 0, 0, .62, { tanpaPelat: true });
  for (const [t, jp] of [[usaha, "運送会社[うんそうがいしゃ]の仕事[しごと]"], [pribadi, "自分[じぶん]の荷物[にもつ]"]]) { const l = taruh(c, label(jp, "", 3.4), t.position.x, 3.2, t.position.z); l.scale.multiplyScalar(1); }
  const pelat = (warna, tulisan, x) => { const k = kanvas(256, 128, (q) => { q.fillStyle = warna; q.beginPath(); q.roundRect(0, 0, 256, 128, 14); q.fill(); q.strokeStyle = tulisan; q.lineWidth = 8; q.strokeRect(12, 12, 232, 104); q.fillStyle = tulisan; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "900 56px 'Noto Sans JP',sans-serif"; q.fillText("品川 11", 128, 66); }); const g = kumpul(kotak(1.5, .15, .8, cat(warna, .5), 0, .08, 0)), m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .75), new THREE.MeshBasicMaterial({ map: k.tex, toneMapped: false })); m.rotation.x = -PI / 2; m.position.y = .17; g.add(m); return taruh(c, g, x, 0, 3); };
  const hijau = pelat("#1f7a4d", "#ffffff", 1.6), putih = pelat("#f7f7f2", "#1f7a4d", -1.6);
  for (const [i, o, t] of [[0, hijau, usaha], [1, putih, pribadi]]) { langkah(c, a, i, "Tarik pelatnya ke depan truk."); await c.seret(o, [t.position.x + 3.2, t.position.z + .2], { radius: 1.3 }); bunyi.don(.3); }
  c.sorak(c.aku); await c.lanjut("緑[みどり]ナンバーは事業用[じぎょうよう]です。");
}
/* ---------- 3. 4S di kabin ---------- */
async function bersih(c, a) {
  minggir(c); kamera(c, { tinggi: .9, z: -.6, lebar: 10, tg: 9 });
  taruh(c, kumpul(kotak(7, .2, 3.4, cat("#454b59", .9), 0, .1, 0), kotak(7, .9, .8, cat("#2b3140", .7), 0, .55, -1.7)), 0, 0, -1.2);
  const kaca = taruh(c, kumpul(kotak(6.6, 2.4, .12, cat("#bfe3ff", .1, { transparent: true, opacity: .45, depthWrite: false }), 0, 2.4, 0), kotak(6.9, .2, .25, cat("#2b3140", .6), 0, 3.65, 0), ...[-3.4, 3.4].map(x => kotak(.22, 2.6, .25, cat("#2b3140", .6), x, 2.35, 0))), 0, 0, -3);
  const wadah = [["ゴミ", "♻️", -2.4, "#6b7280"], ["書類[しょるい]ケース", "🗂️", 2.4, "#2c5aa0"]].map(([jp, ik, x, w]) => { const g = taruh(c, kumpul(kotak(1.9, .7, 1.4, cat(w, .6), 0, .35, 0)), x, 0, 2.4); const l = label(jp, ik, 2.4); l.position.y = 1.5; g.add(l); return g; });
  const barang = [["缶[かん]", 0], ["缶[かん]", 0], ["書類[しょるい]", 1], ["紙[かみ]くず", 0], ["伝票[でんぴょう]", 1]].map(([jp, w], i) => { const o = w ? kumpul(kotak(.8, .08, 1, cat("#fbfbf5", .9), 0, .05, 0)) : i < 2 ? kumpul(tabung(.22, .22, .7, cat("#d8382c", .4), 0, .25, 0, 0, 0, PI / 2)) : kumpul(bola(.3, cat("#e8e4d8", 1), 0, .3, 0)); const l = label(jp, "", 1.3); l.position.y = .95; o.add(l); o.userData.wadah = w; return taruh(c, o, -2.6 + i * 1.3, .2, -1.2 + (i % 2) * .8); });
  langkah(c, a, 0, "Tarik sampah ke 🗑️ dan dokumen ke kotaknya."); await c.pilah(barang, wadah, { radius: 1.4 });
  const ganjal = taruh(c, kumpul(kotak(.9, .5, .6, cat("#f2b705", .6), 0, .25, 0)), -3.8, 0, 1); taruh(c, kotak(1.4, .1, 1, cat("#3a9d5d", .7), 0, 0, 0), 3.8, .06, -.2);
  langkah(c, a, 1, "Taruh ganjal roda di tempatnya (hijau)."); await c.seret(ganjal, [3.8, -.2]);
  kamera(c, { tinggi: .25, y: 2, z: -2.6, lebar: 8, tg: 5 }); langkah(c, a, 2, "Gosok kaca depan."); await c.usap(kaca, .8);
  kamera(c, { tinggi: .9, z: -.6, lebar: 10, tg: 9 }); langkah(c, a, 3); await c.tahanIsi("清潔[せいけつ]に保[たも]つ", 2); c.sorak(c.aku); await c.lanjut();
}
/* ---------- 5. pilih rute lalu eco-drive ---------- */
async function eco(c, a) {
  minggir(c); kamera(c, { tinggi: .7, z: -1.5, lebar: 11, tg: 8 });
  const papan = [["狭[せま]い道[みち]", "🏘️", "jalan sempit"], ["高[たか]さ制限[せいげん]2.5m", "⚠️", "batas tinggi 2,5 m, box truk lebih tinggi"], ["広[ひろ]い道[みち]", "🛣️", "jalan lebar dan aman"]].map(([jp, ik, id], i) => { const o = kumpul(tabung(.1, .1, 1.8, cat("#9aa3ad", .5), 0, .9, 0)); const l = label(jp, ik, 3.1); l.position.y = 2.1; o.add(l); o.userData = { jp, id }; return taruh(c, o, (i - 1) * 3.2, 0, -2.5 + Math.abs(i - 1)); });
  suruh(c, "安全[あんぜん]な経路[けいろ]を選[えら]んでください。", "Truknya tinggi 3,4 m. Ketuk rute yang aman (jalan sempit / batas tinggi 2,5 m / jalan lebar).");
  for (;;) { const i = await c.pilih(papan.map((p, k) => [p, k]), papan.map((p, k) => [k, ja(p.userData.jp), p.userData.id])); if (i === 2) break; c.keliru(); }
  c.benar(); await berangkat(c, a); await nyetir(c, { jenis: "truk", tugas: [["kantor", "bongkar"]], fitur: { eco: true } });
}
/* ---------- 6. alur kerja: datangi tiap pos sesuai urutan ---------- */
async function alur(c, a) {
  minggir(c); kamera(c, { tinggi: 1, z: -.5, lebar: 11, tg: 9 });
  const POS = [[-3.4, -3], [3.4, -3.2], [0, -4.2], [-3.6, 1], [3.6, 0]], ikon = ["👕", "🔑", "🚚", "📋", "📢"], urut = a.langkah.map((_, i) => i).sort(() => Math.random() - .5);
  const meja = a.langkah.map(([jp, id], i) => { const o = kumpul(kotak(1.3, .8, .9, cat("#b98656", .8), 0, .4, 0)); const l = label(ikon[i], "", 1.5); l.position.y = 1.6; o.add(l); return taruh(c, o, POS[urut[i]][0], 0, POS[urut[i]][1]); });
  for (let n = 0; n < a.langkah.length && c.S.hidup(); n++) {
    kamera(c, { tinggi: 1, z: -.5, lebar: 11, tg: 9 });
    suruh(c, "次[つぎ]は何[なに]をしますか。", `Langkah ${n + 1}/${a.langkah.length}: apa yang dikerjakan sekarang?`);
    const sisa = meja.map((o, i) => i).filter(i => i >= n);
    for (;;) { const j = await c.pilih(sisa.map(i => [meja[i], i]), [...sisa].sort(() => Math.random() - .5).map(i => [i, `${ikon[i]} ${ja(a.langkah[i][0])}`, a.langkah[i][1]])); if (j === n) break; c.keliru(); }
    const p = meja[n].position; await c.pergi(p.x, p.z + 1.2, a.langkah[n][0]); await c.hadap(c.aku, PI); ucapkan(a.langkah[n][0]); c.S.kata(`<b>${ja(a.langkah[n][0])}</b><br><small>${a.langkah[n][1]}</small>`); await c.bungkuk(c.aku, .45, 900); meja[n].visible = false; c.benar();
  }
  c.sorak(c.aku); await c.lanjut();
}
/* ---------- 7. inspeksi harian keliling truk ---------- */
async function periksaTruk(c, a) {
  c.bos.grup.position.set(-5, 0, 2.4); const t = await truk(c, 0, -2.2, 0, 1); kamera(c, { tinggi: .75, z: -1, lebar: 11, tg: 8 });
  taruh(c, kotak(11, .04, 5, cat("#7d828c", 1), 0, 0, 0), 0, .03, -2);
  langkah(c, a, 0); await c.tahanIsi("平[たい]らな場所[ばしょ]を確認[かくにん]", 1.5);
  const kunci = taruh(c, kumpul(donat(.22, .07, cat("#ffd23f", .4), 0, .1, 0), kotak(.55, .08, .12, cat("#c0c7ce", .3), .45, .1, 0)), -3.6, 0, 2.2);
  langkah(c, a, 1, "Rem parkir sudah. Putar kunci untuk mematikan mesin."); await c.putar(kunci, 1); kunci.visible = false;
  const ganjal = [0, 1].map(i => taruh(c, kumpul(kotak(.6, .4, .5, cat("#f2b705", .6), 0, .2, 0)), 1.6 + i * 1.3, 0, 2.4));
  langkah(c, a, 2, "Pasang ganjal di depan dan belakang roda."); await c.seret(ganjal[0], [2.1, -.3], { radius: .9 }); await c.seret(ganjal[1], [-1.4, -.3], { radius: .9 });
  const titik = [["タイヤ", -2.9, .7], ["ランプ", 4.3, 1.6], ["タイヤ", 2.9, .7], ["ミラー", 4.1, 3]].map(([jp, x, y]) => { const o = taruh(c, kumpul(donat(.45, .09, cat("#ffd23f", .4, { emissive: "#c98a00", emissiveIntensity: .6 }), 0, 0, 0, 0)), x, y, -.35); const l = label(jp, "", 1.4); l.position.y = .75; o.add(l); return o; });
  const rusak = Math.random() * titik.length | 0, w = ["ぺちゃんこです", "割[わ]れています"], p = titik[rusak];
  p.add(rusak % 2 === 0 ? kotak(.9, .22, .1, cat("#e5383b", .5), 0, -.4, .05) : kotak(.08, .8, .08, cat("#e5383b", .5), 0, 0, .05, 0, 0, .7));
  langkah(c, a, 3, "Satu bagian bermasalah (bertanda merah). Ketuk bagian itu."); await c.periksa(titik, [rusak]);
  suruh(c, rusak % 2 === 0 ? `タイヤが${w[0]}。` : `${rusak === 1 ? "ランプ" : "ミラー"}が${w[1]}。`, "Laporkan temuanmu.");
  await c.tekan([["lapor", "📋 " + ja("報告[ほうこく]する"), "Lapor ke manajer perawatan", true]]); c.benar("よし！");
  const genang = taruh(c, kumpul(tabung(.7, .7, .03, cat("#1c1f26", .15), 0, 0, 0)), -1, .08, .8); langkah(c, a, 4, "Ada genangan di bawah truk. Ketuk."); await c.periksa([genang], [0]); c.sorak(c.aku); await c.lanjut();
}
/* ---------- 8. tindakan saat kecelakaan ---------- */
async function darurat(c, a) {
  c.bos.grup.position.set(-5.2, 0, 2.6); const t = await truk(c, 0, -2.4, 0, .85); kamera(c, { tinggi: 1, z: -.6, lebar: 11, tg: 9 });
  taruh(c, kumpul(kotak(11, .04, 5.4, cat("#5c616c", 1), 0, 0, 0), ...[-4, -2, 0, 2, 4].map(x => kotak(1, .06, .14, cat("#f2f2ee", .9), x, .02, 2.2))), 0, .03, -1.6);
  taruh(c, kumpul(kotak(2.4, .9, 1.6, cat("#8a93a5", .5), 0, .7, 0), kotak(1.3, .7, 1.5, cat("#8a93a5", .5), -.2, 1.45, 0), ban(-.8, .45, .85), ban(.8, .45, .85)), 4.6, 0, -2.6, .35);
  const korban = taruh(c, kumpul(kotak(1.3, .45, .7, cat("#d8382c", .8), 0, .25, 0), bola(.36, cat("#f1c7a3", .8), .95, .32, 0)), 3.4, 0, .4); const bantu = label("大丈夫[だいじょうぶ]？", "🤕", 2); bantu.position.y = 1.3; korban.add(bantu);
  langkah(c, a, 0); await c.pergi(3, 1.4, "けが人[にん]のところへ行[い]ってください。"); await c.hadap(c.aku, PI * .8); await c.S.gerak(400, (k) => c.aku.bungkuk(k * .6)); await c.tahanIsi("大丈夫[だいじょうぶ]ですか", 2); c.aku.bungkuk(0); bantu.visible = false; kamera(c, { tinggi: 1, z: -.6, lebar: 11, tg: 9 });
  const lampu = [[-3.6, -1], [3.4, -1]].map(([x, z]) => taruh(c, bola(.3, new THREE.MeshBasicMaterial({ color: "#6b4a1c" }), 0, 0, 0), x, 1.3, z));
  const tombol = taruh(c, kumpul(kotak(.8, .8, .3, cat("#2b3140", .6), 0, .8, 0), tabung(0, .32, .1, cat("#e5383b", .4), 0, .85, .2, PI / 2, 0, 0, 3)), 1, 0, 1.4); { const l = label("ハザード", "", 1.6); l.position.y = 1.7; tombol.add(l); }
  langkah(c, a, 1, "Cegah kecelakaan susulan: tekan tombol hazard (kotak bersegitiga merah)."); await c.periksa([tombol], [0]);
  const kedip = c.S.tiap((dt, s) => { lampu.forEach(l => l.material.color.set(Math.sin(s * 9) > 0 ? "#ffae1a" : "#6b4a1c")); });
  const segitiga = taruh(c, kumpul(tabung(0, .8, .1, cat("#e5383b", .4, { emissive: "#a01a20", emissiveIntensity: .5 }), 0, .6, 0, PI / 2, 0, 0, 3), kotak(1, .08, .4, cat("#30343a", .6), 0, .05, 0)), -2, 0, 2.2);
  suruh(c, "停止表示器材[ていしひょうじきざい]を車[くるま]の後[うし]ろに置[お]いてください。", "Taruh alat tanda berhenti di BELAKANG truk (arah datangnya kendaraan)."); await c.seret(segitiga, [-4.9, -2], { radius: 1.2 });
  taruh(c, kumpul(kotak(11, .25, .2, cat("#c0c7ce", .4), 0, .8, 0), ...[-5, -2.5, 0, 2.5, 5].map(x => tabung(.1, .1, .9, cat("#9aa3ad", .5), x, .45, 0))), 0, 0, 2.6);
  langkah(c, a, 2); await c.pergi(-2.6, 3.6, "安全[あんぜん]な場所[ばしょ]に避難[ひなん]してください。"); kamera(c, { tinggi: 1, z: -.6, lebar: 11, tg: 9 });
  const telp = async (jp, id, benar) => { suruh(c, jp, id); for (;;) { const n = await c.tekan([["110", "110", "", false], ["119", "119", "", false], ["117", "117", "", false]]); if (n === benar) break; c.keliru(); } c.aku.kanan.ke(-20, 250, 60); ucapkan(benar === "119" ? "救急車[きゅうきゅうしゃ]をお願[ねが]いします。" : "事故[じこ]がありました。"); await c.S.tunggu(900); c.benar(); };
  await telp("救急車[きゅうきゅうしゃ]を呼[よ]びます。何番[なんばん]ですか。", "Panggil ambulans: nomor berapa?", "119");
  await telp("警察[けいさつ]に連絡[れんらく]します。", `${a.langkah[3][1]}: nomor polisi?`, "110");
  langkah(c, a, 4); await c.tahanIsi("会社[かいしゃ]に報告[ほうこく]する", 2); kedip(); c.sorak(c.aku); await c.lanjut();
}
/* ---------- 9. alat pemadam ---------- */
async function api(c, a) {
  c.bos.grup.position.set(-5, 0, 2); await truk(c, -1.4, -3, 0, .85); kamera(c, { tinggi: .7, z: -.8, lebar: 10.5, tg: 8 });
  const nyala = [0, 1, 2].map(i => taruh(c, kumpul(tabung(0, .55 - i * .08, 1.5 - i * .25, new THREE.MeshBasicMaterial({ color: ["#ff6a2e", "#ffb02e", "#ffe27a"][i] }), 0, (1.5 - i * .25) / 2, 0, 0, 0, 0, 14)), 2.6 + (i - 1) * .5, .1, -1.8 + i * .25));
  let besar = 1; const goyang = c.S.tiap((dt, s) => nyala.forEach((o, i) => o.scale.set(besar, besar * (1 + Math.sin(s * 11 + i * 2) * .16), besar)));
  const apar = taruh(c, kumpul(tabung(.34, .34, 1.2, cat("#d8382c", .35), 0, .7, 0), kotak(.3, .2, .3, cat("#23262e", .5), 0, 1.4, 0)), -2.8, 0, 1.6);
  suruh(c, "消火器[しょうかき]を持[も]ってきてください。", "Bawa pemadam api ke dekat api (jarak aman)."); await c.bawa(apar, 1.4, .4);
  kamera(c, { tinggi: .5, y: 1, z: .2, x: 1.4, lebar: 5, tg: 4 });
  const pin = taruh(c, kumpul(donat(.24, .07, cat("#ffd23f", .35, { metalness: .6 }), 0, 0, 0, 0), kotak(.4, .08, .08, cat("#ffd23f", .35), .35, 0, 0)), apar.position.x, 1.55, apar.position.z);
  langkah(c, a, 0, "Tarik cincin kuning menjauh."); await c.seret(pin, [pin.position.x + 1.6, pin.position.z + .8], { radius: .9 }); pin.visible = false;
  kamera(c, { tinggi: .7, z: -.6, lebar: 10, tg: 8 });
  const dasar = taruh(c, donat(.75, .1, cat("#3ddc84", .4, { emissive: "#1c9c55", emissiveIntensity: .6 }), 0, 0, 0), 2.6, .15, -1.4), pucuk = taruh(c, donat(.45, .1, cat("#3ddc84", .4, { emissive: "#1c9c55", emissiveIntensity: .6 }), 0, 0, 0, 0), 2.6, 2.3, -1.6);
  langkah(c, a, 1, "Ketuk sasaran yang benar."); for (;;) { const s = await c.pilih([[dasar, "d"], [pucuk, "p"]], [["p", "⬆️ " + ja("炎[ほのお]の先[さき]"), "ujung api"], ["d", "⬇️ " + ja("火[ひ]の元[もと]"), "sumber api"]]); if (s === "d") break; c.keliru(); }
  dasar.visible = pucuk.visible = false; c.benar();
  langkah(c, a, 2);
  const semprot = c.S.tiap((dt) => { if (!c.S.tekan.tahan) return; besar = Math.max(.02, besar - dt * .33); const o = apar.position, g = c.G.position; c.S.asap({ p: [g.x + o.x + .3, g.y + 1.3, g.z + o.z - .3], v: [(2.6 - o.x) * 1.6, -.2, (-1.8 - o.z) * 1.6], lama: .7, dari: .2, ke: 1.1, keruh: .8, n: 2 }); });
  await c.tahanIsi("レバーを握[にぎ]る", 3); semprot(); goyang(); nyala.forEach(o => { o.visible = false; }); c.sorak(c.aku); await c.lanjut("火[ひ]が消[き]えました。");
}
/* ---------- 10. cek titik buta lalu mundur ke dok ---------- */
async function mundur(c, a) {
  c.bos.grup.position.set(-3.4, 0, -1.5); c.bos.grup.rotation.y = .8; const t = await truk(c, 1.6, .6, -PI / 2, .6);
  taruh(c, kumpul(...[-1.6, 1.6].map(x => kotak(.18, .06, 6, cat("#f2b705", .8), x, 0, 0))), 0, .08, -1.5); taruh(c, kumpul(kotak(4.4, 1.3, .8, cat("#8a8f96", .8), 0, .65, 0), ...[-1.4, 0, 1.4].map(x => kotak(.5, .4, .15, cat("#23262e", .6), x, .9, .45))), 0, 0, -5);
  kamera(c, { tinggi: 1, z: -1, lebar: 10, tg: 9 });
  suruh(c, "下[さ]がる前[まえ]に、後[うし]ろを直接[ちょくせつ]確認[かくにん]してください。", "Sebelum mundur, turun dan lihat sendiri belakang truk (titik buta).");
  const kerucut = taruh(c, kumpul(tabung(.05, .35, .8, cat("#f27b21", .6), 0, .4, 0), kotak(.75, .08, .75, cat("#f27b21", .6), 0, .04, 0)), .4, 0, -3.2);
  await c.jalur([[3.6, -1], [1.6, -3.6]], "後[うし]ろへ行[い]ってください。"); kamera(c, { tinggi: 1, z: -1, lebar: 10, tg: 9 });
  suruh(c, "コーンがあります。どかしてください。", "Ada kerucut di titik buta. Pindahkan ke samping."); await c.seret(kerucut, [-2.8, -3.2]);
  c.aku.grup.visible = false; c.bos.grup.position.set(-3.9, 0, -4.2); kamera(c, { tinggi: 1.5, z: -1.2, lebar: 9, tg: 10 });
  let x = 1.6, z = .6, n = 0, ucap = "", selesai = false;
  await new Promise(ok => {
    c.S.tombol([["kiri", "◀", "kiri"], ["mundur", "⬇️ " + ja("下[さ]がる"), "tahan", { utama: true }], ["kanan", "▶", "kanan"], ["stop", "✋ " + ja("止[と]まれ"), "berhenti", { turun: () => { if (z < -2.6 && z > -3.6 && Math.abs(x) < .45) { selesai = true; } else { c.keliru(); } } }]]);
    const h = c.S.tiap((dt) => {
      const m = c.S.tekan.mundur ? 1 : 0, arah = (c.S.tekan.kanan ? 1 : 0) - (c.S.tekan.kiri ? 1 : 0);
      x = jepit(x + arah * dt * 1.1, -3, 3); z -= m * dt * .9; t.position.set(x, 0, z); t.rotation.y = -PI / 2 - arah * .12;
      if (m && (n += dt) > .7) { n = 0; bunyi.nada(1100, .15, "square", .06); }
      if (z < -3.7) { c.keliru("ぶつかる！"); z = .6; x = (Math.random() < .5 ? -1 : 1) * 1.5; }
      const aba = z < -2.6 && Math.abs(x) < .45 ? ["ストップ！", "berhenti sekarang"] : x > .4 ? ["左[ひだり]へ", "geser ke kiri sambil mundur"] : x < -.4 ? ["右[みぎ]へ", "geser ke kanan sambil mundur"] : z < -2.6 ? ["止[と]まって", "berhenti"] : ["オーライ、下[さ]がって", "aman, terus mundur"];
      if (aba[0] !== ucap) { ucap = aba[0]; c.S.kata(`👷 「${ja(aba[0])}」<br><small>${aba[1]}</small>`); ucapkan(aba[0]); }
      if (selesai) { h(); ok(); }
    });
  });
  c.S.tombol(); c.S.tekan.mundur = c.S.tekan.kiri = c.S.tekan.kanan = false; c.benar("オーライ！"); c.aku.grup.visible = true; c.sorak(c.aku); await c.lanjut();
}
/* ---------- 11. kenali muatan ---------- */
async function muatan(c, a) {
  minggir(c); kamera(c, { tinggi: 1.1, z: -.4, lebar: 10, tg: 9 });
  const zona = [["袋物[ふくろもの]", "#d9b36a", -3], ["ダンボール", "#3a9d5d", 0], ["ドラム缶[かん]", "#2c5aa0", 3]].map(([jp, w, x]) => { const o = taruh(c, kotak(2.5, .08, 2.2, cat(w, .8), 0, 0, 0), x, .06, -2.6); const l = label(jp, "", 2.5); l.position.y = 2.1; o.add(l); return o; });
  const isi = [[karung, 0], [() => dus(), 1], [drum, 2], [() => dus(.9, 1, .9), 1], [karung, 0], [drum, 2]].map(([f, w], i) => { const o = f(); o.userData.wadah = w; return taruh(c, o, -2.6 + (i % 3) * 2.6 + (Math.random() - .5) * .6, 0, .6 + (i / 3 | 0) * 1.9); }).sort(() => Math.random() - .5);
  langkah(c, a, 0, "Tarik tiap muatan ke area jenisnya."); await c.pilah(isi, zona, { radius: 1.5 });
  langkah(c, a, 1); await c.tahanIsi("重[おも]さを確認[かくにん]", 1.5); langkah(c, a, 2); await c.waktu("そっと置[お]く", [.4, .62]);
  c.sorak(c.aku); await c.lanjut();
}
/* ---------- 12. susun palet interlock ---------- */
async function palet(c, a) {
  minggir(c); kamera(c, { tinggi: 1.5, z: .2, lebar: 8.5, tg: 8 });
  const PY = .07; langkah(c, a, 0, "Bawa palet yang utuh (bukan yang retak) ke tempatnya.");
  const pal = () => kumpul(kotak(3.4, .14, 2.6, cat("#b98656", .85), 0, .38, 0), ...[-1.4, 0, 1.4].map(x => kotak(.4, .32, 2.6, cat("#8a5c36", .85), x, .16, 0)));
  const utuh = taruh(c, pal(), -2, 0, 1.2), retak = taruh(c, pal(), 2, 0, 1.2); retak.add(kotak(.14, .06, 2.4, cat("#23262e", .9), .6, .47, 0, 0, .5, 0)); utuh.scale.setScalar(.75); retak.scale.setScalar(.75);
  for (;;) { const s = await c.pilih([[utuh, "u"], [retak, "r"]]); if (s === "u") break; c.keliru(); }
  await c.seret(utuh, [0, -1.4], { radius: 1.2 }); utuh.scale.setScalar(1); utuh.position.y = -.38; retak.visible = false;
  const kotakan = () => { const o = kumpul(kotak(1.55, .65, 1.15, cat("#c9955a", .85), 0, .33, 0), kotak(1.57, .67, .2, cat("#e7c48a", .8), 0, .33, 0)); return o; };
  for (let lapis = 0; lapis < 2; lapis++) {
    langkah(c, a, lapis + 1, lapis ? "Putar tiap kotak seperempat putaran dulu, lalu taruh." : "Dua kotak, memanjang ke samping.");
    const y = PY + lapis * .67, slot = lapis ? [[-.62, -1.4], [.62, -1.4]] : [[0, -2], [0, -.8]];
    for (let i = 0; i < 2; i++) {
      const o = taruh(c, kotakan(), i ? 2.6 : -2.6, y, 1.6);
      if (lapis) { suruh(c, "向[む]きを変[か]えてください。", "Putar kotak (jari melingkar)."); await c.putar(o, .25); o.rotation.y = PI / 2; }
      suruh(c, "パレットに置[お]いてください。", "Tarik kotak ke tanda hijau."); await c.seret(o, slot[i], { radius: .9 }); bunyi.don(.25);
    }
  }
  langkah(c, a, 3); await c.tahanIsi("ストレッチフィルムを巻[ま]く", 2.5);
  taruh(c, kotak(2.5, 1.4, 2.5, cat("#bfe6ff", .1, { transparent: true, opacity: .3, depthWrite: false }), 0, 0, 0), 0, PY + .68, -1.4); c.sorak(c.aku); await c.lanjut();
}
/* ---------- 13. ikat muatan ---------- */
async function ikat(c, a) {
  minggir(c); kamera(c, { tinggi: 1, y: 1.6, z: -.8, lebar: 9, tg: 8 });
  taruh(c, bak(6.4, 3), 0, -.86, -2);   // lantai bak sejajar tanah supaya sasaran tarik kelihatan
  const berat = taruh(c, dus(1.8, 1.1, 1.8, "#8a6a45"), -2, 0, 1.8), ringan = taruh(c, dus(1.2, .8, 1.2), 2, 0, 1.8);
  langkah(c, a, 0, "Taruh peti BERAT (besar) dulu di bak, di bagian tengah-depan."); await c.seret(berat, [.6, -2], { radius: 1 }); berat.position.y = .05;
  const isi = taruh(c, karung(), -2.6, 0, 1.8); langkah(c, a, 1, "Taruh karung mengisi celah di belakangnya."); await c.seret(isi, [-1.2, -2], { radius: .9 }); isi.position.y = .05;
  ringan.visible = false;
  const sudut = [-1, 1].map(s => taruh(c, kumpul(kotak(.5, .2, .5, cat("#f2b705", .6), 0, .1, 0), kotak(.5, .5, .1, cat("#f2b705", .6), 0, -.1, .25)), s * 2.6, 0, 1.8));
  langkah(c, a, 2, "Pasang pelindung sudut di tepi atas peti."); await c.seret(sudut[0], [.6, -1.2], { radius: .8 }); sudut[0].position.y = 1.1; await c.seret(sudut[1], [.6, -2.8], { radius: .8 }); sudut[1].position.y = 1.1; sudut[1].rotation.y = PI;
  const pengait = taruh(c, kumpul(tabung(.25, .25, .7, cat("#d8382c", .4), 0, .3, 0, PI / 2), kotak(.9, .14, .2, cat("#23262e", .5), .4, .55, 0)), 2.4, 0, 2);
  langkah(c, a, 3, "Putar ratchet untuk mengencangkan sabuk."); const sabuk = taruh(c, kumpul(kotak(.28, .08, 2.1, cat("#e5383b", .6), 0, 1.23, 0), ...[-1, 1].map(s => kotak(.28, 1.2, .08, cat("#e5383b", .6), 0, .63, s * 1.05))), .6, 0, -2); sabuk.scale.y = 1.12;
  await c.putar(pengait, 2); sabuk.scale.y = 1; suruh(c, "締[し]め具合[ぐあい]を確認[かくにん]してください。", "Cek kencangnya: tekan saat jarum di zona hijau."); await c.waktu("よし", [.6, .78]); c.sorak(c.aku); await c.lanjut();
}
/* ---------- 14. keseimbangan muatan ---------- */
async function seimbang(c, a) {
  minggir(c); kamera(c, { tinggi: 1.7, z: -.4, lebar: 8.5, tg: 10 });
  const truknya = taruh(c, bak(6.4, 3.2), 0, -.86, -2.4, -PI / 2);   // depan bak (kabin) di atas layar
  const slot = [[-.75, -4.4], [.75, -4.4], [-.75, -2.4], [.75, -2.4], [-.75, -.4], [.75, -.4]].map(([x, z]) => taruh(c, kotak(1.3, .1, 1.7, cat("#3ddc84", .8, { transparent: true, opacity: .45 }), 0, 0, 0), x, .1, z));
  const peti = [30, 30, 10, 10].map((kg, i) => { const o = kumpul(dus(1.2, kg > 20 ? 1 : .7, 1.2, kg > 20 ? "#8a6a45" : "#d9b36a")); const l = label(`${kg}kg`, "", 1.2); l.position.y = 1.5; o.add(l); o.userData = { kg, x: -3 + i * 2, z: 2.6 }; return taruh(c, o, o.userData.x, 0, 2.6); });
  langkah(c, a, 0); await c.tahanIsi("重[おも]さを確認[かくにん]", 1.5);
  for (;;) {
    if (!c.S.hidup()) return;
    const isi = new Map();
    suruh(c, "重[おも]い荷物[にもつ]は中央[ちゅうおう]に、左右[さゆう]は同[おな]じ重[おも]さに。", "Ketuk peti, lalu ketuk tempatnya. Berat di tengah, kiri = kanan.");
    for (let n = 0; n < peti.length; n++) {
      const i = await c.pilih(peti.map((p, k) => [p, k]).filter(([p]) => !isi.has(p)), peti.map((p, k) => [k, `📦 ${p.userData.kg}kg`, ""]).filter((_, k) => !isi.has(peti[k]))), p = peti[i]; p.position.y = .4;
      const s = await c.pilih(slot.map((o, k) => [o, k]).filter(([, k]) => ![...isi.values()].includes(k)), ["左前", "右前", "左中", "右中", "左後", "右後"].map((nm, k) => [k, ja(["左[ひだり]前[まえ]", "右[みぎ]前[まえ]", "左[ひだり]中央[ちゅうおう]", "右[みぎ]中央[ちゅうおう]", "左[ひだり]後[うし]ろ", "右[みぎ]後[うし]ろ"][k]), ""]).filter(([k]) => ![...isi.values()].includes(k)));
      isi.set(p, s); p.position.set(slot[s].position.x, .1, slot[s].position.z); bunyi.don(.3);
    }
    let miring = 0; for (const [p, s] of isi) miring += p.userData.kg * (s % 2 ? 1 : -1);
    const tengah = [...isi].every(([p, s]) => p.userData.kg < 20 || (s === 2 || s === 3));
    await c.S.gerak(500, (k) => { truknya.position.y = -.86 - Math.abs(miring) * .004 * k; truknya.rotation.order = "YXZ"; truknya.rotation.x = miring * .004 * k; });
    if (!miring && tengah) break;
    c.keliru(miring ? "かたよっています" : "ちがいます"); suruh(c, miring ? "偏荷重[へんかじゅう]です。" : "重[おも]い物[もの]は中央[ちゅうおう]です。", miring ? "Beban tidak seimbang, truk bisa miring. Ulangi." : "Peti berat harus di tengah. Ulangi."); await c.S.tunggu(2000);
    truknya.rotation.x = 0; truknya.position.y = -.86; peti.forEach(p => p.position.set(p.userData.x, 0, p.userData.z));
  }
  c.benar(); langkah(c, a, 3); await c.tahanIsi("バランスを確認[かくにん]", 1.5); c.sorak(c.aku); await c.lanjut();
}
/* ---------- 15. forklift: berdiri di luar area kerja ---------- */
async function forklift(c, a) {
  c.bos.grup.position.set(-5.4, 0, -.5); c.bos.grup.rotation.y = 1.4; kamera(c, { tinggi: 1.4, z: -.4, lebar: 11, tg: 10 });
  const f = taruh(c, kumpul(kotak(1.5, .9, 2, cat("#f2b705", .5), 0, .9, 0), ...[-.65, .65].map(x => kotak(.12, 1.7, .12, cat("#30343a", .5), x, 2, -.6)), kotak(1.45, .12, 1.3, cat("#30343a", .5), 0, 2.9, -.3), kotak(1.3, 2.3, .14, cat("#30343a", .5), 0, 1.35, 1.1), ...[-.4, .4].map(x => kotak(.18, .12, 1.2, cat("#c0c7ce", .3), x, .25, 1.75)), ...[-.8, .8].flatMap(x => [-.6, .6].map(z => tabung(.4, .4, .3, cat("#23262e", .7), x, .4, z, 0, 0, PI / 2)))), 0, 0, -5);
  const X = [-3, 0, 3];
  const jalurnya = X.map(x => taruh(c, kotak(2.4, .04, 7, cat("#e5383b", .8, { transparent: true, opacity: .3 }), 0, 0, 0), x, .06, -2.4));
  const aman = [-4.6, -1.5, 1.5, 4.6].map(x => taruh(c, donat(.55, .1, cat("#3a9d5d", .6), 0, 0, 0), x, .1, -1.2));
  langkah(c, a, 0); await c.tahanIsi("指示[しじ]を聞[き]く", 1.5);
  for (let r = 0; r < 3 && c.S.hidup(); r++) {
    const l = Math.random() * 3 | 0; jalurnya.forEach((j, i) => { j.visible = i === l; }); f.position.set(X[l], 0, -5.6); f.rotation.y = 0;
    const semua = [...aman, taruh(c, donat(.55, .1, cat("#3a9d5d", .6), 0, 0, 0), X[l], .12, -1.2)].sort((p, q) => p.position.x - q.position.x);
    suruh(c, "フォークリフトが通[とお]ります。外[そと]に立[た]ってください。", `${r + 1}/3 · Area merah = jalur forklift. Ketuk tempat berdiri di LUAR area itu.`);
    let s; for (;;) { s = await c.pilih(semua.map((o, i) => [o, i]), semua.map((o, i) => [i, "①②③④⑤"[i], ""])); if (Math.abs(semua[s].position.x - X[l]) > 1.2) break; c.keliru("危ない！"); }
    await c.jalan(c.aku, semua[s].position.x, .2); await c.hadap(c.aku, PI); bunyi.nada(900, .2, "square", .08);
    await c.S.gerak(2600, (k) => { f.position.z = -5.6 + Math.sin(k * PI) * 6.6; }); semua.filter(o => !aman.includes(o)).forEach(o => o.removeFromParent()); c.benar("よし！");
  }
  jalurnya.forEach(j => { j.visible = false; }); langkah(c, a, 3); await c.pergi(0, -2.2, "終[お]わってから近[ちか]づいてください。"); c.sorak(c.aku); await c.lanjut();
}
/* ---------- 16. KYT: temukan bahaya belok kiri ---------- */
async function kyt(c, a) {
  minggir(c); c.bos.grup.visible = c.aku.grup.visible = false; kamera(c, { tinggi: 1.8, z: -1.5, lebar: 11, tg: 11 });
  taruh(c, kumpul(kotak(11, .06, 4, cat("#555a66", 1), 0, 0, 0), kotak(4, .07, 11, cat("#555a66", 1), 1, 0, 0), ...[0, 1, 2, 3, 4].map(i => kotak(.45, .08, 1.5, cat("#f2f2ee", .9), -1.9, .01, -1.6 + i * .8))), 0, .06, -1.5);
  const K = await kendaraan(c.S, "truk"); K.grup.scale.setScalar(.55); taruh(c, K.grup, 2, .1, 1.4, PI / 2);   // menghadap ke atas, akan belok kiri
  K.sein[0].forEach(b => { b.visible = true; });
  const sepeda = taruh(c, kumpul(...[-.4, .4].map(z => donat(.35, .06, cat("#23262e", .6), 0, .4, z, 0, PI / 2, 0)), kotak(.1, .1, .8, cat("#2c6fc4", .5), 0, .65, 0), bola(.28, cat("#f1c7a3", .8), 0, 1.5, 0), kotak(.35, .6, .3, cat("#22a565", .8), 0, 1, 0)), .1, .1, 2.2);
  const anak = taruh(c, kumpul(tabung(.25, .3, .8, cat("#f2b705", .8), 0, .55, 0), bola(.3, cat("#f1c7a3", .8), 0, 1.25, 0)), -1.9, .1, -.4);
  taruh(c, kumpul(kotak(2, .7, 1.1, cat("#8a93a5", .5), 0, .6, 0), kotak(1.1, .6, 1, cat("#8a93a5", .5), 0, 1.2, 0)), -3.9, .1, -2.6);
  const sembunyi = taruh(c, kumpul(bola(.28, cat("#f1c7a3", .8), 0, 1.75, 0), kotak(.4, .5, .3, cat("#d8382c", .8), 0, 1.35, 0)), -4.2, 0, -3.6);
  const pohon = taruh(c, kumpul(tabung(.15, .2, 1.2, cat("#7a5236", .9), 0, .6, 0), bola(.8, cat("#3f7d57", .9), 0, 1.7, 0)), 4.6, 0, -4.4), pos = taruh(c, kumpul(kotak(.6, 1, .6, cat("#d8382c", .5), 0, .6, 0)), 4.4, 0, 1.2);
  suruh(c, "どのような危険[きけん]がありますか。", "Truk akan belok KIRI. Ketuk 3 bahaya: yang bisa terlindas atau muncul tiba-tiba.");
  await c.periksa([sepeda, anak, sembunyi, pohon, pos], [0, 1, 2]);
  suruh(c, "どのような運転[うんてん]をすれば安全[あんぜん]ですか。", "Bagaimana cara mengemudi yang aman? Pilih berurutan.");
  for (let n = 0; n < a.langkah.length && c.S.hidup(); n++) { for (;;) { const j = await c.pilih([], a.langkah.map(([jp, id], i) => [i, ja(jp), id]).slice(n).sort(() => Math.random() - .5)); if (j === n) break; c.keliru(); } ucapkan(a.langkah[n][0]); c.S.kata(`<small>${n + 1}/${a.langkah.length}</small> <b>${ja(a.langkah[n][0])}</b>`); c.benar(); }
  await c.S.gerak(1600, (k) => { K.grup.position.set(2 - k * k * 3.4, .1, 1.4 - Math.sin(k * PI / 2) * 2.9); K.grup.rotation.y = PI / 2 + k * PI / 2; });
  c.bos.grup.visible = c.aku.grup.visible = true; c.sorak(c.aku); await c.lanjut();
}
/* ---------- 19. bantu penumpang kursi roda naik bus ---------- */
async function kursiRoda(c, a) {
  c.bos.grup.position.set(-5, 0, 2.4);
  const K = await kendaraan(c.S, "bus"); K.grup.scale.setScalar(.8); taruh(c, K.grup, .6, 0, -4.4); kamera(c, { tinggi: .9, z: -.8, lebar: 11, tg: 9 });
  taruh(c, kotak(1.8, 2.5, .15, cat("#23262e", .6), 0, 0, 0), 2.4, 1.75, -2.9);   // pintu
  const kr = taruh(c, kumpul(...[-.6, .6].map(x => donat(.55, .08, cat("#23262e", .6), x, .65, 0, 0, PI / 2, 0)), ...[-.5, .5].map(x => donat(.17, .06, cat("#23262e", .6), x, .25, -.75, 0, PI / 2, 0)), kotak(1.1, .14, .9, cat("#2c5aa0", .6), 0, .8, 0), kotak(1.1, 1, .14, cat("#2c5aa0", .6), 0, 1.35, .45), tabung(.34, .38, .9, cat("#8b5cf6", .8), 0, 1.35, .05), bola(.46, cat("#f1c7a3", .7), 0, 2.2, 0), bola(.48, cat("#d8d8d8", .9), 0, 2.35, .08, [1, .7, 1])), 2.4, 0, 1.4);
  const ucap = async (jp, id, pilihan) => { suruh(c, jp, id); for (;;) { const j = await c.pilih([], pilihan.map(([p, k], i) => [i, ja(p), k]).sort(() => Math.random() - .5)); if (j === 0) break; c.keliru(); } ucapkan(pilihan[0][0]); c.benar(); };
  langkah(c, a, 0, "Dekati penumpangnya."); await c.pergi(1, 1.8, "お客[きゃく]さんのところへ行[い]ってください。"); await c.hadap(c.aku, PI / 2); kamera(c, { tinggi: .9, z: -.8, lebar: 11, tg: 9 });
  await ucap("何[なん]と言[い]いますか。", "Kalimat mana yang tepat?", [["お手伝[てつだ]いしましょうか。", "Boleh saya bantu?"], ["早[はや]く乗[の]ってください。", "Cepat naik."], ["今日[きょう]は乗[の]れません。", "Hari ini tidak bisa naik."]]);
  await ucap("車椅子[くるまいす]の種類[しゅるい]を確認[かくにん]してください。", a.langkah[1][1] + ". Yang ini tidak ada motor atau baterai.", [["手動[しゅどう]です。", "Manual"], ["電動[でんどう]です。", "Listrik"]]);
  const papan = taruh(c, kotak(1.6, .12, 2.4, cat("#c0c7ce", .35, { metalness: .6 }), 0, 0, 0), -2.4, .1, .6);
  suruh(c, "スロープを出[だ]してください。", "Tarik papan landai ke depan pintu bus."); await c.seret(papan, [2.4, -1.6], { radius: 1.1 }); papan.rotation.x = .26; papan.position.y = .35;
  langkah(c, a, 2, "Pilih cara mendorong yang benar dan tahan.");
  await c.pergi(2.4, 2.9, "車椅子[くるまいす]の後[うし]ろに立[た]ってください。"); await c.hadap(c.aku, PI); kamera(c, { tinggi: .9, z: -.8, lebar: 11, tg: 9 });
  await new Promise(ok => {
    let k = 0;
    c.S.tombol([["pelan", "🐢 " + ja("ゆっくり押[お]す"), "tahan", { utama: true }], ["ngebut", "💨 " + ja("急[いそ]いで押[お]す"), "tahan", { turun: () => c.keliru("ゆっくり！") }]]);
    const h = c.S.tiap((dt, t) => { if (c.S.tekan.pelan) { k = Math.min(1, k + dt * .28); const z = 1.4 - k * 4; kr.position.set(2.4, jepit((-.4 - z) * .35, 0, .7), z); c.aku.grup.position.set(2.4, 0, z + 1.5); c.aku.grup.rotation.y = PI; c.aku.R.langkah(Math.sin(t * 7) * .45); c.aku.kanan.ke(-22, 200, 80); c.aku.kiri.ke(22, 200, 80); } else c.aku.R.langkah(0); if (k >= 1) { h(); ok(); } });
  });
  c.S.tombol(); c.S.tekan.pelan = false; c.aku.R.langkah(0); c.benar();
  const rem = taruh(c, kumpul(kotak(.14, .7, .14, cat("#e5383b", .4), 0, .35, 0), bola(.17, cat("#e5383b", .4), 0, .75, 0)), kr.position.x + .95, kr.position.y + .3, kr.position.z);
  langkah(c, a, 3, "Ketuk tuas rem merah untuk mengunci roda."); await c.periksa([rem], [0]); rem.rotation.x = .7;
  await ucap("出発[しゅっぱつ]の前[まえ]に何[なん]と言[い]いますか。", "Beri tahu sebelum berangkat.", [["発車[はっしゃ]します。ご注意[ちゅうい]ください。", "Bus akan jalan, hati-hati."], ["さようなら。", "Selamat tinggal."], ["いただきます。", "Selamat makan."]]);
  c.sorak(c.aku); await c.lanjut();
}
/* ---------- 20. satu rute penuh ---------- */
async function rutePenuh(c, a) {
  await periksaRingkas(c, a); await berangkat(c, a); await nyetir(c, { jenis: "truk", tugas: [["gudang", "muat"], ["rumah", "bongkar"]], fitur: {} });
  if (!c.S.hidup()) return; kamera(c, { tinggi: .8, z: -1, lebar: 11, tg: 8 }); c.shot("dua"); langkah(c, a, a.langkah.length - 1); await c.tahanIsi("業務記録[ぎょうむきろく]を書[か]く", 2.5); c.sorak(c.aku); await c.lanjut();
}
async function periksaRingkas(c, a) {
  c.bos.grup.position.set(-5, 0, 2.4); await truk(c, 0, -2.4, 0, .9); kamera(c, { tinggi: .75, z: -1, lebar: 11, tg: 8 });
  const titik = [[-2.6, .65], [2.6, .65], [4, 1.5]].map(([x, y]) => taruh(c, donat(.45, .09, cat("#ffd23f", .4, { emissive: "#c98a00", emissiveIntensity: .6 }), 0, 0, 0, 0), x, y, -.6));
  langkah(c, a, 0, "Ketuk tiap titik periksa."); await c.periksa(titik, [0, 1, 2]);
  const napas = taruh(c, kumpul(kotak(.35, .7, .2, cat("#2b3140", .5), 0, .35, 0), tabung(.07, .07, .4, cat("#fff", .4), 0, .85, 0)), 2.6, 0, 1.6);
  langkah(c, a, 1, "Ambil alat deteksi alkohol."); await c.periksa([napas], [0]); await c.tahanIsi("息[いき]を吹[ふ]く", 2);
  const berat = taruh(c, dus(1.4, 1, 1.4, "#8a6a45"), -2.4, 0, 1.6), ringan = taruh(c, dus(1, .7, 1), .2, 0, 2.2);
  langkah(c, a, 2, "Naikkan muatan: yang berat dulu."); await c.seret(berat, [-1, -.6], { radius: 1.1 }); await c.seret(ringan, [1, -.6], { radius: 1.1 }); berat.visible = ringan.visible = false;
}

const mengemudi = (opsi, malam) => async (c, a) => { await berangkat(c, a); await nyetir(c, opsi, malam); c.shot("dua"); c.sorak(c.aku); };
export const AKSI = {
  "3d-pelat": pelatNomor,
  "3d-ikuti": mengemudi({ jenis: "truk", tugas: [["rumah", "bongkar"]], fitur: { depan: true, tomare: 0 } }),
  "3d-bersih": bersih,
  "3d-sein": mengemudi({ jenis: "truk", tugas: [["toko", "bongkar"]], fitur: { lampu: 0, zebra: 0 } }),
  "3d-eco": eco,
  "3d-alur": alur,
  "3d-periksa": periksaTruk,
  "3d-darurat": darurat,
  "3d-api": api,
  "3d-mundur": mundur,
  "3d-muatan": muatan,
  "3d-palet": palet,
  "3d-ikat": ikat,
  "3d-seimbang": seimbang,
  "3d-forklift": forklift,
  "3d-kyt": kyt,
  "3d-rambu": mengemudi({ jenis: "taksi", tugas: [["toko", "turun"]], fitur: {} }),
  "3d-bus": mengemudi({ jenis: "bus", tugas: [["toko", "naik"]], fitur: { rel: true } }, true),
  "3d-kursiroda": kursiRoda,
  "3d-rute": rutePenuh,
};
