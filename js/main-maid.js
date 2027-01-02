/* MAIN · MAID — pelayanan maid café dari pintu sampai pamit: disambut, diantar ke meja, memesan, saus tomat, mantra, makan, foto bareng, membayar, berpamitan.
 * Pelayannya Hani (NPC hana) berseragam maid. Menu & harga: RAK.maid di dunia-belanja.js. Panggung: main-mesin.js. Suara: tools/karaoke/maid.py. */
import { THREE, V, acak, bidang, bola, bubut, bunyi, campur, cat, donat, furi, kanvas, kotak, kumpul, pipa, polos, kana, tabung, ucapkan } from "./main-mesin.js?v=20270102c";
import { RAK } from "./dunia-belanja.js?v=20270102kj";
import { NPC, lawanNpc } from "./dunia-npc.js?v=20270102a";
import * as Suara from "./dunia-suara.js?v=20270102a";

const PUTIH = () => cat("#fbfaf6", .32, { clearcoat: .6 }), KAYU = () => cat("#b98656", .5, { clearcoat: .35 }), LOGAM = () => cat("#cfd6df", .25, { metalness: .9 }), GELAS = () => cat("#eef8ff", .06, { transparent: true, opacity: .3, depthWrite: false, clearcoat: 1 });
const MERAH = () => cat("#d33a2c", .3, { clearcoat: 1 });

/* bilangan → [tulisan[furigana]] untuk harga */
const ANGKA = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"], BACA = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"], RATUS = { 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく" }, RIBU = { 1: "せん", 3: "さんぜん", 8: "はっせん" };
export const yen = (n) => { const r = Math.floor(n / 1000), s = Math.floor(n / 100) % 10, p = Math.floor(n / 10) % 10; return `${r > 1 ? ANGKA[r] : ""}${r ? "千" : ""}${s ? (s > 1 ? ANGKA[s] : "") + "百" : ""}${p ? (p > 1 ? ANGKA[p] : "") + "十" : ""}円[${r ? RIBU[r] || BACA[r] + "せん" : ""}${s ? RATUS[s] || (s > 1 ? BACA[s] : "") + "ひゃく" : ""}${p ? (p > 1 ? BACA[p] : "") + "じゅう" : ""}えん]`; };
const MAKANAN = [0, 2, 1, 5], MINUMAN = [3, 4];
/** semua kalimat bersuara: m = maid, p = pemain (dibaca tools/karaoke/maid.py lewat daftarKalimat) */
const M = {
  sambut: (t) => `お帰[かえ]りなさいませ、${t}！`, antar: "お席[せき]へご案内[あんない]します。", pesan: "ご注文[ちゅうもん]はお決[き]まりですか。", minum: "お飲[の]み物[もの]はいかがですか。", terima: "かしこまりました！", jadi: "お待[ま]たせしました！", gambar: "ケチャップで何[なに]を描[か]きましょうか。", selesai: "できました！", ajak: "おいしくなる魔法[まほう]をかけましょう！", moe: "萌[も]え", kyun: "キュン！", silakan: "どうぞ、召[め]し上[あ]がれ！", boleh: "はい、もちろんです！", pose: "はい、チーズ！", pulang: "そろそろお帰[かえ]りですか。", bayar: (n) => `お会計[かいけい]は${yen(n)}です。`, terimaKasih: "ありがとうございます！", pamit: (t) => `行[い]ってらっしゃいませ、${t}！`,
};
const TUAN = ["ご主人様[しゅじんさま]", "お嬢様[じょうさま]"], jadiPesan = (jp) => `${jp}を一[ひと]つください。`;
const P0 = { tadaima: "ただいま！", hitori: "一人[ひとり]です。", itadaki: "いただきます！", gochisou: "ごちそうさまでした。", foto: "一緒[いっしょ]に写真[しゃしん]を撮[と]ってもいいですか。", kaikei: "お会計[かいけい]をお願[ねが]いします。", pergi: "行[い]ってきます！" };
export const daftarKalimat = () => ({ m: [...Object.values(M).filter(x => typeof x === "string"), ...TUAN.flatMap(t => [M.sambut(t), M.pamit(t)]), ...MAKANAN.flatMap(a => MINUMAN.map(b => M.bayar(RAK.maid.isi[a][2] + RAK.maid.isi[b][2]))), "何名様[なんめいさま]ですか。"], p: [...Object.values(P0), ...RAK.maid.isi.map(x => jadiPesan(x[0]))] });

/* ---------- makanan & minuman ---------- */
const piring = () => bubut([[0, 0], [.4, 0], [.62, .06], [.6, .08], [.4, .03], [0, .03]], PUTIH());
export const HIDANG = [
  () => { const N = 384, k = kanvas(N, N, (x) => { const g = x.createRadialGradient(170, 160, 20, 192, 192, 230); g.addColorStop(0, "#ffdf6b"); g.addColorStop(1, "#f0ae2a"); x.fillStyle = g; x.fillRect(0, 0, N, N); }), m = new THREE.Mesh(new THREE.SphereGeometry(.42, 48, 32), new THREE.MeshPhysicalMaterial({ map: k.tex, roughness: .4, clearcoat: .3 })), uv = m.geometry.attributes.uv, p = m.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / .84 + .5, .5 - p.getZ(i) / .84); m.scale.set(1.2, .42, .85); m.position.y = .16; m.castShadow = true; const isi = kumpul(m); return { g: kumpul(piring(), isi, bola(.06, MERAH(), -.46, .1, .26), bola(.06, MERAH(), .46, .1, .26), bola(.09, cat("#63a644", .7), .5, .08, .14, [1, .6, 1])), isi, saus: k }; },
  () => { const isi = kumpul(tabung(.2, .12, .26, cat("#ffd9e6", .5), 0, .5, 0), tabung(.21, .2, .1, cat("#8a4b2a", .8), 0, .66, 0), bola(.17, cat("#fff6e6", .6), -.06, .8, 0), bola(.15, cat("#ffb6cc", .6), .1, .82, .03), bola(.05, MERAH(), .02, .98, .05), kotak(.05, .34, .09, cat("#e0a255", .7), .16, .95, -.06, 0, 0, -.3)); return { g: kumpul(bubut([[0, 0], [.2, 0], [.2, .03], [.04, .06], [.04, .3], [.14, .36], [.25, .74], [.235, .74], [.12, .38], [0, .36]], GELAS()), isi), isi }; },
  () => { const nasi = cat("#fdfaf0", .8), h = cat("#2a1a14", .5), isi = kumpul(tabung(.44, .4, .05, cat("#8a4a1c", .25, { clearcoat: .6 }), 0, .07, 0), bola(.2, nasi, 0, .16, 0, [1, .7, 1]), bola(.075, nasi, -.15, .22, -.12), bola(.075, nasi, .15, .22, -.12), bola(.02, h, -.06, .27, .11), bola(.02, h, .06, .27, .11), bola(.028, h, 0, .23, .17), bola(.05, cat("#f08a3a", .6), .3, .11, .12), bola(.05, cat("#63a644", .6), -.3, .11, .1)); return { g: kumpul(piring(), isi), isi }; },
  () => gelas("#ffb3cb", "#ffe6ee", 0), () => gelas("#52d669", "#fffaf0", 1),
  () => { const s = new THREE.Shape(); s.moveTo(0, -.26); s.bezierCurveTo(-.5, .06, -.26, .38, 0, .18); s.bezierCurveTo(.26, .38, .5, .06, 0, -.26); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 20 }), cat("#ff8fb0", .45, { clearcoat: .4 })); m.rotation.x = Math.PI / 2; m.position.y = .24; m.castShadow = true; const isi = kumpul(m, bola(.06, MERAH(), 0, .32, -.04), bola(.05, PUTIH(), -.14, .3, -.1), bola(.05, PUTIH(), .14, .3, -.1)); return { g: kumpul(piring(), isi), isi }; },
];
export function gelas(w, atas, soda) { const isi = kumpul(tabung(.15, .11, .5, cat(w, .2, { transparent: true, opacity: .92 }), 0, .31, 0), soda ? bola(.13, cat(atas, .6), 0, .6, 0) : tabung(.15, .15, .05, cat(atas, .6), 0, .57, 0), ...(soda ? [bola(.045, MERAH(), .05, .74, .03)] : [])); return { g: kumpul(isi, bubut([[0, 0], [.13, 0], [.18, .68], [.165, .68], [.12, .04], [0, .04]], GELAS()), pipa([[.04, .2, 0], [.08, .6, 0], [.16, .9, 0]], .016, cat("#ff5f8f", .4))), isi }; }

export async function layanan(S) {
  const cewek = S.info.kar?.body === "female", sapa = TUAN[+cewek], AK = cewek ? "w" : "c", isiMenu = RAK.maid.isi; let salah = 0;
  const H = await S.orang(lawanNpc("hana").kar, S.info.hemat), P = await S.orang(); if (!S.hidup()) return; S.scene.add(H.grup, P.grup); P.grup.visible = false; const nama = NPC.hana.nama;
  const meja = S.meja(1.28, 1.05, 1.35, "#f3dfe6"), kursi = kumpul(kotak(1.15, .16, 1, cat("#ff9dbb", .6), 0, .78, -.05), kotak(1.15, 1.5, .16, cat("#ff9dbb", .6), 0, 1.5, -.62), ...[-.45, .45].flatMap(x => [-.45, .35].map(z => tabung(.05, .05, .74, KAYU(), x, .37, z)))); S.scene.add(kursi); meja.visible = kursi.visible = false;
  /* gerak pelayan: ta/tb = tujuan tangan kanan/kiri, tbk = tujuan bungkuk */
  const DIAM = [[-20, 138, 58], [20, 138, 58]], HATI = [[-9, 196, 78], [9, 196, 78]], sk = { a: [...DIAM[0]], b: [...DIAM[1]], ta: DIAM[0], tb: DIAM[1], bk: 0, tbk: 0, lompat: 0 }, sikap = (l) => { [sk.ta, sk.tb] = l; }; let bicara = 0, ikut = null, suap = 0, pHati = 0;
  const hidupkan = S.tiap((dt, t) => { const f = 1 - Math.exp(-dt * 9); for (let i = 0; i < 3; i++) { sk.a[i] += (sk.ta[i] - sk.a[i]) * f; sk.b[i] += (sk.tb[i] - sk.b[i]) * f; } sk.bk += (sk.tbk - sk.bk) * f; sk.lompat = Math.max(0, sk.lompat - dt * 2.6); bicara = Math.max(0, bicara - dt); H.bungkuk(sk.bk); H.kanan.ke(...sk.a); H.kiri.ke(...sk.b); H.kepala(Math.sin(t * 1.3) * .06, sk.bk * .5 + (bicara ? Math.sin(t * 11) * .035 : 0)); H.grup.position.y = Math.sin(sk.lompat * Math.PI) * .16;
    if (P.grup.visible) { suap = Math.max(0, suap - dt * 1.5); const u = Math.sin(Math.min(1, suap) * Math.PI), [mx, my, mz] = P.mulut; if (pHati) { P.kanan.ke(-9, 200, 84, [-1, -.4, 0]); P.kiri.ke(9, 200, 84, [1, -.4, 0]); } else { P.kanan.ke(campur(-34, mx - 6, u), campur(146, my - 8, u), campur(84, mz + 30, u), [-1, -.5, 0]); P.kiri.ke(34, 146, 84, [1, -.5, 0]); } P.kepala(P.toleh || 0, Math.sin(t * 1.1) * .03); } ikut?.(dt, t); });
  S.lepas(hidupkan);
  /* menunggu ucapan; ketuk layar = lanjut */
  let lanjut = null; S.sentuh({ turun: () => lanjut?.() }); const jeda = (ms) => new Promise(ok => { const j = setTimeout(ok, ms); S.nanti(Math.min(350, ms), () => { lanjut = () => { clearTimeout(j); lanjut = null; ok(); }; }); }).then(() => { lanjut = null; });
  const tampil = (siapa, jp, arti) => S.kata(`<small>${siapa}</small><br><span lang="ja" style="font-size:17px">${furi(jp)}</span>${arti ? `<br><small>${arti}</small>` : ""}`);
  /** pelayan bicara */
  const kata = async (jp, arti, lama = 2100) => { tampil("🎀 " + nama, jp, arti); ucapkan(jp); bicara = lama / 1000 * .8; await jeda(lama); };
  /** pemain bicara: rekaman cowok/cewek menurut karakternya */
  const aku = async (jp, arti, lama = 1700) => { tampil("🙂 Kamu", jp, arti); Suara.putar(Suara.kunci(polos(jp)) + AK, kana(jp)); await jeda(lama); };
  /** pertanyaan: jawaban pertama benar; artinya baru muncul sesudah salah. Kembalian = jawaban benar */
  const jawab = async (soal, arti, l, lama) => {
    let bantu = false; const urut = l.map((v, i) => [Math.random(), v, i]).sort((a, b) => a[0] - b[0]).map(v => v.slice(1)); const pasang = () => tampil("🎀 " + nama, soal, arti + (bantu ? " <b>Coba lagi, artinya sudah muncul.</b>" : ""));
    for (; S.hidup();) { pasang(); const i = await new Promise(ok => S.tombol(urut.map(([v, n]) => [String(n), `<span lang="ja">${furi(v[0])}</span>`, bantu ? v[1] : "", { turun: () => ok(n) }]))); S.tombol(); if (!i) { S.sfx("benar"); S.pop("正解！"); await aku(l[0][0], l[0][1], lama); return; } salah++; S.sfx("salah"); S.pop("ちがう！"); bantu = true; if (l[i][2]) { tampil("🎀 " + nama, l[i][0], l[i][2]); await jeda(3200); } }
  };
  const tekan = (id, label, ket) => new Promise(ok => S.tombol([[id, label, ket, { utama: 1, turun: ok }]])).then(() => S.tombol());

  /* 1. disambut di pintu */
  H.grup.position.set(0, 0, 0); S.bingkai([0, 2.35, 0], [.06, .04, 1], 3.2, 4.6, 1.5); S.nanti(30, () => S.bingkai([0, 2.35, 0], [.06, .04, 1], 3.2, 4.6));
  S.sfx("pintu"); sk.tbk = .55; S.nanti(1500, () => { sk.tbk = 0; }); await kata(M.sambut(sapa), `Selamat datang kembali, ${cewek ? "Nona" : "Tuan"}!`, 2700); if (!S.hidup()) return;
  await jawab(M.sambut(sapa), "Di maid café kamu dianggap pulang ke rumah. Jawab apa?", [[P0.tadaima, "Aku pulang!"], ["いらっしゃいませ。", "Selamat datang (diucapkan pegawai toko)", "Itu ucapan pegawai ke tamu, bukan jawaban tamu."], ["お大事[だいじ]に。", "Semoga lekas sembuh", "Itu untuk orang sakit."]]);
  await kata("何名様[なんめいさま]ですか。", "Untuk berapa orang?", 1700);
  await jawab("何名様[なんめいさま]ですか。", "Untuk berapa orang?", [[P0.hitori, "Sendiri (satu orang)"], ["一[ひと]つです。", "Satu buah", "一つ dipakai untuk benda. Orang dihitung 一人."], ["一番[いちばん]です。", "Nomor satu", "一番 berarti nomor satu atau paling."]]);
  sikap([DIAM[0], [78, 190, 60]]); await kata(M.antar, "Saya antar ke meja, ya.", 1800); if (!S.hidup()) return;

  /* 2. duduk & memesan */
  sikap(DIAM); P.grup.visible = meja.visible = kursi.visible = true; P.duduk(); P.toleh = .45; H.grup.position.set(1.55, 0, .25); H.grup.rotation.y = -.35; const DUA = [[.62, 2.3, .4], [.02, .14, 1], 4.1, 4.3]; S.bingkai(...DUA, 1.25); S.nanti(30, () => S.bingkai(...DUA)); S.sfx("langkah-kayu");
  const pilihMenu = async (soal, arti, idx) => { await kata(soal, arti, 1700); tampil("📖 メニュー", soal, arti); const n = await new Promise(ok => S.tombol(idx.map(i => [String(i), `${isiMenu[i][3]} <span lang="ja">${furi(isiMenu[i][0])}</span>`, `${isiMenu[i][1]} · ¥${isiMenu[i][2]}`, { turun: () => ok(i) }]))); S.tombol(); S.sfx("pilih"); return n; };
  const mk = await pilihMenu(M.pesan, "Sudah memutuskan pesanannya?", MAKANAN), j1 = isiMenu[mk][0], a1 = isiMenu[mk][1].toLowerCase();
  await jawab(M.pesan, `Pesan ${a1} dengan sopan.`, [[jadiPesan(j1), `Minta satu ${a1}.`], [`${j1}が一[ひと]ついます。`, `Ada seekor ${a1}`, "います untuk makhluk hidup. Untuk minta sesuatu pakai 〜をください."], [`${j1}に行[い]きます。`, `Pergi ke ${a1}`, "に行きます berarti pergi ke suatu tempat."]], 2300);
  const mn = await pilihMenu(M.minum, "Minumnya mau apa?", MINUMAN); await aku(jadiPesan(isiMenu[mn][0]), `Minta satu ${isiMenu[mn][1].toLowerCase()}.`, 2200); sk.tbk = .3; S.nanti(900, () => { sk.tbk = 0; }); await kata(M.terima, "Baik, saya mengerti!", 1500); if (!S.hidup()) return;

  /* 3. diantar */
  const A = HIDANG[mk](), B = HIDANG[mn](); A.g.scale.setScalar(.92); B.g.scale.setScalar(.8); const nampan = kumpul(tabung(.78, .78, .05, LOGAM(), 0, 0, 0)); nampan.visible = false; S.scene.add(nampan);
  await S.gerak(600, k => { H.grup.position.x = campur(1.55, 4.6, k); H.R.langkah(Math.sin(k * 14) * .5); }); S.sfx("goreng", .5); await S.tunggu(500); A.g.position.set(-.18, .03, 0); B.g.position.set(.42, .03, .1); nampan.add(A.g, B.g); nampan.visible = true; sikap([[-38, 150, 92], [38, 150, 92]]);
  ikut = () => { nampan.position.set(H.grup.position.x - Math.sin(.35) * 1.02, 1.68 + H.grup.position.y, H.grup.position.z + 1.02); }; await S.gerak(900, k => { H.grup.position.x = campur(4.6, 1.55, k); H.R.langkah(Math.sin(k * 18) * .5 * (1 - k)); }); H.R.langkah(0); kata(M.jadi, "Maaf menunggu!", 1900); await S.tunggu(900); ikut = null;
  const dA = A.g.getWorldPosition(V()), dB = B.g.getWorldPosition(V()); S.scene.add(A.g, B.g); nampan.visible = false; await S.gerak(600, k => { A.g.position.lerpVectors(dA, V(-.1, 1.29, 1.2), k); B.g.position.lerpVectors(dB, V(.62, 1.29, .85), k); A.g.position.y += Math.sin(k * Math.PI) * .2; B.g.position.y += Math.sin(k * Math.PI) * .2; }); sikap(DIAM); S.sfx("pilih"); await S.tunggu(500); if (!S.hidup()) return;

  /* 4. gambar saus tomat (omurice) */
  if (A.saus) {
    await kata(M.gambar, "Mau digambari apa dengan saus tomat?", 2000); const GB = { hati: ["❤️ ハート", "hati", [[192, 250, 130, 190, 120, 130, 165, 128, 192, 165, 219, 128, 264, 130, 254, 190, 192, 250]]], kucing: ["🐱 ねこ", "kucing", [[125, 130, 135, 85, 168, 112, 216, 112, 249, 85, 259, 130, 262, 190, 225, 232, 192, 236, 159, 232, 122, 190, 125, 130], [158, 165, 160, 172], [226, 165, 224, 172], [192, 190, 180, 204], [192, 190, 204, 204], [100, 185, 135, 190], [284, 185, 249, 190]]], senyum: ["😊 にこにこ", "senyum", [[130, 160, 145, 140, 160, 160], [224, 160, 239, 140, 254, 160], [135, 200, 192, 245, 249, 200]]] };
    const g = await new Promise(ok => S.tombol(Object.entries(GB).map(([k, [n, ar]]) => [k, `<span lang="ja">${n}</span>`, ar, { turun: () => ok(k) }]))); S.tombol(); const l = GB[g][2].map(a => new THREE.CatmullRomCurve3(Array.from({ length: a.length / 2 }, (_, i) => V(a[i * 2], a[i * 2 + 1], 0)), false, "centripetal")), botol = kumpul(tabung(.085, .085, .32, MERAH(), 0, .32, 0), tabung(.02, .06, .14, PUTIH(), 0, .1, 0)); S.scene.add(botol); S.bingkai([.35, 1.85, .7], [.05, .75, 1], 2.6, 2.6);
    sikap([[-48, 170, 92], DIAM[1]]); for (const kv of l) { let lalu = null; await S.gerak(Math.max(200, kv.getLength() * 4.5), k => { const p = kv.getPoint(k), x = A.saus.x; x.lineCap = "round"; x.lineWidth = 17; x.strokeStyle = "#c22a1e"; x.beginPath(); x.moveTo(...(lalu || [p.x, p.y])); x.lineTo(p.x, p.y); x.stroke(); lalu = [p.x, p.y]; A.saus.tex.needsUpdate = true; botol.position.set(-.1 + (p.x / 384 - .5) * .84 * 1.2 * .92 + .02, 1.62, 1.2 + (p.y / 384 - .5) * .84 * .85 * .92); botol.rotation.set(.2, 0, -.3); if (Math.random() < .2) bunyi.desis(.06, 500, .04); }); }
    botol.removeFromParent(); sikap(DIAM); S.sfx("benar"); await kata(M.selesai, `Sudah jadi, gambar ${GB[g][1]}!`, 1500); S.bingkai(...DUA); if (!S.hidup()) return;
  }

  /* 5. mantra: ketuk saat jarum di zona hijau */
  await kata(M.ajak, "Ayo kita beri mantra supaya enak!", 2300); sikap(HATI); pHati = 1; let pas = 0;
  for (const [jp, ar] of [[M.moe, "moe"], [M.moe, "moe"], [M.kyun, "kyun!"]]) { let f = Math.random() * 2; const z = [.38, .62]; tampil("💗 " + ar, jp, "Ketuk saat jarum di zona hijau"); const h = S.tiap((dt) => { f += dt * 2.5; S.ukur(0, z, (Math.sin(f) + 1) / 2); }); await tekan("k", "💗 " + polos(jp), ar); h(); const q = (Math.sin(f) + 1) / 2, y = q > z[0] - .04 && q < z[1] + .04; if (y) pas++; ucapkan(jp); S.pop(y ? "💗" : "💦", .5, .4); bunyi.nada(y ? 880 : 500, .35, "triangle", .15, 1.4); const arah = jp === M.kyun ? [[-20, 210, 104], [20, 210, 104]] : [[-20, 204, 84], [2, 204, 84]]; sikap(arah); sk.lompat = 1; await S.tunggu(420); sikap(HATI); await S.tunggu(300); if (!S.hidup()) return; }
  S.ukur(); for (let i = 0; i < 8; i++) S.nanti(i * 90, () => S.asap({ p: [acak(-.5, .4), 1.5, 1.2], v: [0, .8, 0], lama: 1.3, dari: .05, ke: .22, warna: i % 2 ? "#ff8fb8" : "#ffd6e4", keruh: .9 })); sikap(DIAM); pHati = 0; await kata(M.silakan, pas === 3 ? "Mantranya sempurna! Silakan dinikmati." : "Silakan dinikmati!", 2000);

  /* 6. makan */
  await jawab(M.silakan, "Sebelum makan, ucapkan apa?", [[P0.itadaki, "Selamat makan (terima kasih atas makanannya)"], [P0.gochisou, "Terima kasih, sudah selesai makan", "Itu diucapkan sesudah makan."], ["おやすみなさい。", "Selamat tidur", "Itu sebelum tidur."]], 1500);
  const sendok = kumpul(tabung(.012, .016, .5, LOGAM(), 0, 0, 0), bola(.06, LOGAM(), 0, -.28, 0, [1, 1.25, .35])); const pg = P.pegang(P.kanan, sendok, 0, 0, 8); sendok.rotation.set(-.8, 0, 0); S.kata("🥄 Ketuk <b>Makan</b> sampai habis"); P.toleh = 0;
  for (let i = 1; i <= 4; i++) { await tekan("m", "😋 Makan", "食べる"); if (!S.hidup()) return; suap = 1; await S.tunggu(480); const k = 1 - i / 4; A.isi.scale.setScalar(Math.max(.001, k ** .6)); B.isi.scale.y = Math.max(.001, k); S.sfx("teguk", .6); S.pop(["もぐもぐ", "おいしい！", "うまい！", "ごちそうさま！"][i - 1], .4, .36); if (i === 2) ucapkan("おいしい！"); await S.tunggu(360); } A.isi.visible = B.isi.visible = false; pg.removeFromParent(); P.toleh = .45; await aku(P0.gochisou, "Terima kasih atas makanannya.", 1700); if (!S.hidup()) return;

  /* 7. foto kenangan: minta izin dulu */
  tampil("📸 Foto kenangan", "チェキ", `Kamu mau foto bareng ${nama}.`); await S.tunggu(1300); await jawab("チェキを撮[と]りませんか。", "Cara sopan minta foto bareng?", [[P0.foto, "Boleh foto bareng?"], ["こっちを見[み]ろ。", "Lihat sini! (kasar)", "Bentuk perintah kasar. Jangan dipakai ke siapa pun di kafe."], ["写真[しゃしん]を撮[と]りました。", "Sudah kufoto", "Foto dulu baru bilang itu tidak sopan. Tanya dulu sebelum memotret."]], 2600);
  await kata(M.boleh, "Ya, tentu saja!", 1500); const AK2 = S.scene.background; S.scene.background = new THREE.Color("#ffd3e2"); S.bingkai([.72, 2.5, .2], [.02, .03, 1], 3.5, 3.3, true); sikap([[-34, 262, 58], [30, 190, 76]]); pHati = 1; await kata(M.pose, "Ya, cheese!", 1100); S.r.render(S.scene, S.kam); let foto = ""; try { const c = S.r.domElement, s = Math.min(c.width, c.height * .55), k = document.createElement("canvas"); k.width = k.height = 480; k.getContext("2d").drawImage(c, (c.width - s) / 2, Math.max(0, (c.height - s) * .42), s, s, 0, 0, 480, 480); foto = k.toDataURL("image/jpeg", .85); } catch (e) {}
  bunyi.desis(.09, 3000, .3); const kilat = document.createElement("div"); kilat.style.cssText = "position:absolute;inset:0;background:#fff;z-index:4;pointer-events:none;transition:opacity .6s"; S.el.append(kilat); requestAnimationFrame(() => requestAnimationFrame(() => { kilat.style.opacity = 0; })); S.nanti(700, () => kilat.remove());
  const cheki = document.createElement("div"); cheki.style.cssText = "position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) rotate(-4deg);z-index:3;background:#fff;padding:12px 12px 14px;border-radius:6px;box-shadow:0 14px 40px #0007;width:min(64vw,40vh,280px);text-align:center;color:#d6336c;font-weight:800"; cheki.innerHTML = `<img alt="Foto bareng ${nama}" src="${foto}" style="width:100%;aspect-ratio:1;object-fit:cover;display:block;border-radius:3px"><span lang="ja" style="display:block;margin-top:8px;font-size:17px">また来てね ♡ ハニ</span>`; if (foto) S.el.append(cheki); S.scene.background = AK2; pHati = 0; sikap(DIAM); S.kata("📸 <b>チェキ</b> (cheki) = foto polaroid bareng pelayan"); await tekan("l", "➡️ Lanjut", "次へ"); cheki.remove(); S.bingkai(...DUA); if (!S.hidup()) return;

  /* 8. membayar: dengarkan totalnya */
  await kata(M.pulang, "Sudah mau pulang?", 1500); await jawab(M.pulang, "Sudah mau pulang? Minta tagihannya.", [[P0.kaikei, "Minta tagihannya"], ["お釣[つ]りをください。", "Minta kembaliannya", "お釣り = uang kembalian. Bayar dulu."], ["おかわりをください。", "Minta tambah", "おかわり = tambah porsi lagi."]], 2000);
  const total = S.total = isiMenu[mk][2] + isiMenu[mn][2]; await kata(M.bayar(total), "Berapa totalnya?", 300); const lain = [total + 100, total - 300, total + 1000].sort(() => Math.random() - .5).slice(0, 2), angka = [total, ...lain].sort(() => Math.random() - .5);
  for (let ok = false; !ok && S.hidup();) { tampil("🎀 " + nama, M.bayar(total), "Dengarkan, lalu bayar jumlah yang tepat."); const n = await new Promise(r => S.tombol([...angka.map(a => [String(a), "¥" + a.toLocaleString("id"), "", { turun: () => r(a) }]), ["u", "🔊 Ulangi", "もう一度", { turun: () => ucapkan(M.bayar(total)) }]])); ok = n === total; S.sfx(ok ? "koin" : "salah"); S.pop(ok ? "ちょうど！" : "ちがう！"); if (!ok) { salah++; ucapkan(M.bayar(total)); } } S.tombol();
  sk.tbk = .4; S.nanti(1200, () => { sk.tbk = 0; }); await kata(M.terimaKasih, "Terima kasih banyak!", 1700);

  /* 9. pamit */
  P.grup.visible = meja.visible = kursi.visible = A.g.visible = B.g.visible = false; H.grup.position.set(0, 0, 0); H.grup.rotation.y = 0; S.bingkai([0, 2.35, 0], [.06, .04, 1], 3.2, 4.6); sikap([DIAM[0], [60, 300, 40]]); ikut = (dt, t) => { sk.tb = [60 + Math.sin(t * 7) * 14, 300, 40]; }; await kata(M.pamit(sapa), "Selamat jalan! (sampai pulang lagi)", 2500);
  await jawab(M.pamit(sapa), "Dia melepasmu pergi dari \"rumah\". Jawab apa?", [[P0.pergi, "Aku berangkat!"], [P0.tadaima, "Aku pulang!", "ただいま diucapkan waktu tiba."], ["はじめまして。", "Salam kenal", "Itu waktu pertama kali bertemu."]], 1500);
  ikut = null; sikap(DIAM); S.titikKonfeti = [0, 3.6, .8]; S.tamat(salah < 2 ? 3 : salah < 5 ? 2 : 1, `${isiMenu[mk][3]} ${isiMenu[mk][1]} + ${isiMenu[mn][3]} ${isiMenu[mn][1]} · ¥${total.toLocaleString("id")}<br>Jawaban salah: ${salah} · mantra pas ${pas}/3`);
}
