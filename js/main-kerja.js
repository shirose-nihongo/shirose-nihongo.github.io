/* MAIN · KERJA — シゴト di pulau SSW: atasan minta barang dalam bahasa Jepang, pemain mengambilkan peti yang benar. Kosakata per bidang. Panggung: main-mesin.js. */
import { THREE, V, bunyi, campur, cat, dariPersen, donat, furi, kanvas, kotak, kumpul, pilihAcak, tabung, ucapkan } from "./main-mesin.js?v=20270102c";
import { dunia } from "./main-wahana.js?v=20270102c";

/* tiap barang: emoji | Jepang[furigana] | arti */
const B = (s) => s.split(";").map(a => a.split("|").map(x => x.trim()));
export const BARANG = {
  kebersihan: B("🧹|ほうき|sapu;🪣|バケツ|ember;🧽|スポンジ|spons;🧴|洗剤[せんざい]|sabun pembersih;🧤|手袋[てぶくろ]|sarung tangan;🗑️|ごみ袋[ぶくろ]|kantong sampah;🧻|トイレットペーパー|tisu toilet;🪜|脚立[きゃたつ]|tangga lipat"),
  kaigo: B("🦽|車[くるま]いす|kursi roda;🌡️|体温計[たいおんけい]|termometer;🦯|杖[つえ]|tongkat;🥄|スプーン|sendok;💊|薬[くすり]|obat;🛏️|シーツ|seprai;🥤|飲[の]み物[もの]|minuman;🪥|歯[は]ブラシ|sikat gigi"),
  makanan: B("🥚|卵[たまご]|telur;🧂|塩[しお]|garam;🍞|パン|roti;🔪|包丁[ほうちょう]|pisau dapur;🧤|手袋[てぶくろ]|sarung tangan;😷|マスク|masker;🥛|牛乳[ぎゅうにゅう]|susu;🧊|氷[こおり]|es batu"),
  restoran: B("🍚|ご飯[はん]|nasi;🥢|箸[はし]|sumpit;🍽️|お皿[さら]|piring;🥬|野菜[やさい]|sayur;🥩|肉[にく]|daging;🐟|魚[さかな]|ikan;🍵|お茶[ちゃ]|teh;🧅|玉[たま]ねぎ|bawang bombai"),
  pertanian: B("🥕|にんじん|wortel;🥔|じゃがいも|kentang;🍅|トマト|tomat;🌱|苗[なえ]|bibit;💧|水[みず]|air;🧤|軍手[ぐんて]|sarung tangan kerja;🍓|いちご|stroberi;🌽|とうもろこし|jagung"),
  konstruksi: B("🔨|金[かな]づち|palu;🪚|のこぎり|gergaji;⛑️|ヘルメット|helm;🧱|れんが|bata;🪜|はしご|tangga;🔩|ボルト|baut;📏|定規[じょうぎ]|penggaris;🔦|ライト|senter"),
  akomodasi: B("🔑|鍵[かぎ]|kunci;🧳|荷物[にもつ]|barang bawaan;🛏️|枕[まくら]|bantal;🧖|タオル|handuk;🪥|歯[は]ブラシ|sikat gigi;🍵|お茶[ちゃ]|teh;👘|浴衣[ゆかた]|yukata;🗺️|地図[ちず]|peta"),
  peternakan: B("🥛|牛乳[ぎゅうにゅう]|susu;🥚|卵[たまご]|telur;🌾|わら|jerami;🪣|バケツ|ember;🌽|えさ|pakan;👢|長靴[ながぐつ]|sepatu bot;🧹|ほうき|sapu;💉|注射[ちゅうしゃ]|suntikan"),
  perikanan: B("🐟|魚[さかな]|ikan;🦐|えび|udang;🦀|かに|kepiting;🦑|いか|cumi;🎣|釣[つ]りざお|joran pancing;🧊|氷[こおり]|es batu;🦪|かき|tiram;🪢|ロープ|tali"),
  mobil: B("🔧|スパナ|kunci pas;🛞|タイヤ|ban;🔋|バッテリー|aki;🛢️|オイル|oli;🪛|ドライバー|obeng;🔩|ボルト|baut;🔑|鍵[かぎ]|kunci;🔦|ライト|senter"),
  industri: B("⚙️|歯車[はぐるま]|roda gigi;🔩|ねじ|sekrup;🔧|スパナ|kunci pas;🥽|保護[ほご]めがね|kacamata pelindung;🔌|電源[でんげん]コード|kabel listrik;🧤|手袋[てぶくろ]|sarung tangan;📐|定規[じょうぎ]|penggaris;🔋|電池[でんち]|baterai"),
  kayu: B("🪵|木材[もくざい]|kayu;🪚|のこぎり|gergaji;🔨|金[かな]づち|palu;📏|定規[じょうぎ]|penggaris;🪑|いす|kursi;✏️|鉛筆[えんぴつ]|pensil;🥽|保護[ほご]めがね|kacamata pelindung;🚪|ドア|pintu"),
  angkutan: B("📦|荷物[にもつ]|paket;🗺️|地図[ちず]|peta;🔑|鍵[かぎ]|kunci;🪪|免許証[めんきょしょう]|SIM;⛽|ガソリン|bensin;📱|携帯[けいたい]電話[でんわ]|ponsel;🧾|伝票[でんぴょう]|nota kiriman;🦺|ベスト|rompi"),
  hutan: B("🪓|斧[おの]|kapak;🪚|のこぎり|gergaji;🌲|苗木[なえぎ]|bibit pohon;⛑️|ヘルメット|helm;🪢|ロープ|tali;👢|長靴[ながぐつ]|sepatu bot;🚰|水[みず]|air;🩹|ばんそうこう|plester"),
  linen: B("🧺|かご|keranjang;🧖|タオル|handuk;🛏️|シーツ|seprai;🧴|洗剤[せんざい]|deterjen;👔|シャツ|kemeja;🧦|靴下[くつした]|kaus kaki;👘|浴衣[ゆかた]|yukata;🏷️|札[ふだ]|label"),
  kereta: B("🎫|切符[きっぷ]|tiket;🚩|旗[はた]|bendera;🔦|ライト|senter;🔧|スパナ|kunci pas;⛑️|ヘルメット|helm;🕰️|時計[とけい]|jam;🔩|ボルト|baut;📋|時刻表[じこくひょう]|jadwal"),
  perkapalan: B("⚓|いかり|jangkar;🪢|ロープ|tali;🎨|ペンキ|cat;🔩|ボルト|baut;🔥|バーナー|alat las;⛑️|ヘルメット|helm;🥽|保護[ほご]めがね|kacamata pelindung;🛟|浮[う]き輪[わ]|pelampung"),
  logistik: B("📦|箱[はこ]|kotak;🏷️|ラベル|label;✂️|はさみ|gunting;📋|リスト|daftar;🖊️|ペン|pulpen;🛒|台車[だいしゃ]|troli;🧤|軍手[ぐんて]|sarung tangan kerja;⚖️|はかり|timbangan"),
  daurulang: B("🥫|缶[かん]|kaleng;🍾|びん|botol kaca;📰|新聞[しんぶん]|koran;📦|段[だん]ボール|kardus;🔋|電池[でんち]|baterai;👕|古着[ふるぎ]|baju bekas;🧤|手袋[てぶくろ]|sarung tangan;💡|電球[でんきゅう]|bohlam"),
  penerbangan: B("🧳|荷物[にもつ]|bagasi;🎫|搭乗券[とうじょうけん]|kartu naik;🛂|パスポート|paspor;🦺|ベスト|rompi;🎧|ヘッドホン|pelindung telinga;🔦|ライト|senter;🧯|消火器[しょうかき]|pemadam api;🔧|スパナ|kunci pas"),
};
const MINTA = [(k) => [`${k}を取[と]ってください。`, "Tolong ambilkan"], (k) => [`すみません、${k}をお願[ねが]いします。`, "Permisi, minta"], (k) => [`${k}を持[も]ってきてくれますか。`, "Bisa bawakan"], (k) => [`次[つぎ]は${k}が必要[ひつよう]です。`, "Berikutnya perlu"]];
const polos = (s) => s.replace(/\[[^\]]*\]/g, "");

async function kerja(S, s) {
  const id = String(s.peta || "").replace("pulau-", ""), isi = (s.barang || BARANG[id] || BARANG[s.peta === "haneda" ? "penerbangan" : "logistik"]).slice(), D = await dunia(S, s.peta), P = D.P, SK = .95, [cx, cz] = dariPersen(s.x, s.y), G = new THREE.Group(), Y = P.tinggi(cx, cz); G.position.set(cx, Y + .02, cz); S.scene.add(G);
  const O = await S.orang(), bos = await S.orang((S.info.teman || [])[0], true); if (!S.hidup()) return; const turun = (o) => { o.kanan.ke(-52, 118, 14); o.kiri.ke(52, 118, 14); }; for (const o of [O, bos]) { o.grup.scale.setScalar(SK); turun(o); G.add(o.grup); }
  const RUMAH = [.9, 2.5], BOS = [-1.9, 1.9]; O.grup.position.set(RUMAH[0], 0, RUMAH[1]); bos.grup.position.set(BOS[0], 0, BOS[1]); bos.grup.rotation.y = .9;
  G.add(tabung(5.6, 5.6, .06, cat("#3a63c8", .8, { transparent: true, opacity: .16 }), 0, .01, -.7), donat(5.6, .07, cat("#ffffff", .7), 0, .05, -.7));
  const helm = kumpul(new THREE.Mesh(new THREE.SphereGeometry(.68, 24, 12, 0, 7, 0, 1.45), cat("#ffd23f", .35, { clearcoat: .8 })), tabung(.74, .76, .05, cat("#ffd23f", .35), 0, .06, .06)); helm.position.set(0, 3.1, 0); bos.grup.add(helm);
  /* 6 peti dalam setengah lingkaran; papan di atasnya bergambar barangnya */
  const kayu = cat("#c08a52", .85), kayu2 = cat("#9a6a3a", .85), peti = Array.from({ length: 6 }, (_, i) => { const x = (i % 3 - 1) * 2.25, z = i < 3 ? -4 : -1.2; const g = kumpul(kotak(1.2, .8, 1, kayu, 0, .4, 0, 0, 0, 0, .05), kotak(1.28, .12, 1.08, kayu2, 0, .14, 0), kotak(1.28, .12, 1.08, kayu2, 0, .72, 0)), k = kanvas(256, 256, () => {}), p = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, transparent: true })); p.scale.setScalar(1.35); p.position.set(0, 1.62, 0); g.add(p); g.position.set(x, 0, z); G.add(g); return { g, k, p, x, z, j: 0 }; });
  const lukis = (o, warna = "#ffffff") => { const x = o.k.x; x.clearRect(0, 0, 256, 256); x.fillStyle = warna; x.strokeStyle = "#2f7fe0"; x.lineWidth = 10; x.beginPath(); x.roundRect(10, 10, 236, 236, 48); x.fill(); x.stroke(); const label = s.barang ? String(o.b[2]).split(/[(;\/,]/)[0].trim() : ""; x.font = `${label ? 104 : 150}px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#222"; x.fillText(o.b[0], 128, label ? 90 : 138);
    if (label) {   // istilah pelatihan banyak yang abstrak: artinya ditulis di peti (maks. 2 baris)
      x.font = "bold 32px sans-serif"; const baris = [""]; for (const k of label.split(" ")) { const i = baris.length - 1, c = baris[i] ? baris[i] + " " + k : k; if (baris[i] && x.measureText(c).width > 206) baris.push(k); else baris[i] = c; } baris.slice(0, 2).forEach((t, i) => x.fillText(t, 128, 178 + i * 36, 210)); } o.k.tex.needsUpdate = true; };
  const bawa = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true })); bawa.scale.setScalar(.95); bawa.visible = false; G.add(bawa);
  let langkah = 0; const lari = (o, x, z, v = 6.2) => new Promise(ok => { const no = o.no = (o.no || 0) + 1, h = S.tiap((dt) => { if (o.no !== no) { h(); ok(); return; } const p = o.grup.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .12 || !S.hidup()) { o.R.langkah(0); h(); ok(); return; } const n = Math.min(d, v * dt); p.x += dx / d * n; p.z += dz / d * n; const ar = Math.atan2(dx, dz); let e = ar - o.grup.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); o.grup.rotation.y += e * Math.min(1, dt * 14); langkah += dt * 13; o.R.langkah(Math.sin(langkah) * .6); if (!bawa.visible) { o.kanan.ke(-50, 135 + Math.sin(langkah) * 6, Math.sin(langkah) * 42); o.kiri.ke(50, 135 - Math.sin(langkah) * 6, -Math.sin(langkah) * 42); } if (Math.sin(langkah) > .98) bunyi.desis(.05, 500, .06); }); });
  const kp = V(), kl = V(), tu = V(); const kam = () => { const p = S.W < S.H, L = p ? 14.6 : 10.6; tu.copy(G.position); kp.set(tu.x, tu.y + L * .66, tu.z + L - 1); kl.set(tu.x, tu.y + (p ? 0 : .5), tu.z - .8); S.kam.fov = p ? 47 : 42; S.kam.updateProjectionMatrix(); S.kam.up.set(0, 1, 0); S.kam.position.copy(kp); S.kam.lookAt(kl); }; S.kamBebas(kam); kam();
  S.tiap((dt, t) => { D.ikut(G.position); peti.forEach((o, i) => { o.p.position.y = 1.62 + Math.sin(t * 2.2 + i) * .06; o.j = Math.max(0, o.j - dt * 3); o.g.scale.setScalar(1 + o.j * .14); }); bos.kepala(Math.sin(t * .9) * .12, 0); if (bawa.visible) bawa.position.set(O.grup.position.x + Math.sin(O.grup.rotation.y) * .8, 1.75, O.grup.position.z + Math.cos(O.grup.rotation.y) * .8); });
  let pilih = null; const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(), kn = S.kanvas || S.r.domElement; const tap = (e) => { if (!pilih) return; const q = kn.getBoundingClientRect(); m2.set((e.clientX - q.left) / q.width * 2 - 1, -(e.clientY - q.top) / q.height * 2 + 1); ray.setFromCamera(m2, S.kam); let bk = null, d0 = 1e9; for (const o of peti) { if (!o.g.visible) continue; const h = ray.intersectObject(o.g, true)[0]; if (h && h.distance < d0) { d0 = h.distance; bk = o; } } if (bk) { const f = pilih; pilih = null; f(bk); } }; S.el.addEventListener("pointerdown", tap); S.lepas(() => S.el.removeEventListener("pointerdown", tap)); let mau = null; S.sedia = { ke: () => { if (!pilih) return; const f = pilih; pilih = null; f(peti.find(o => o.b === mau)); } };
  const N = Math.min(6, isi.length), dapat = []; let salah = 0; const urut = isi.slice().sort(() => Math.random() - .5);
  for (let n = 0; n < N && S.hidup(); n++) {
    mau = urut[n % urut.length]; const lain = isi.filter(b => b !== mau).sort(() => Math.random() - .5).slice(0, 5), semua = [mau, ...lain].sort(() => Math.random() - .5); peti.forEach((o, i) => { o.b = semua[i]; o.g.visible = !!o.b; if (o.b) { o.j = 1; lukis(o); } }); S.sfx("pilih", .5);
    const [jp, id2] = pilihAcak(MINTA)(mau[1]); let coba = 0; bos.kanan.ke(-20, 262, 60); S.nanti(900, () => bos.kanan.ke(-52, 118, 14)); const suruh = () => { S.kata(`<span lang="ja">「${furi(jp)}」</span><br><small>${coba ? `${id2} <b>${mau[2]}</b>. ` : ""}Ketuk peti yang diminta (${n + 1}/${N})</small>`); ucapkan(polos(jp)); }; suruh(); S.tombol([["ulang", "🔊 Ulangi", "もう一度", { turun: suruh }]]);
    while (S.hidup()) {
      const o = await new Promise(ok => { pilih = ok; }); if (!S.hidup()) return; o.j = 1; S.sfx("pilih"); await lari(O, o.x, o.z + 1.15); if (!S.hidup()) return; const k = kanvas(256, 256, (x) => { x.font = "190px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(o.b[0], 128, 142); }); bawa.material.map = k.tex; bawa.material.needsUpdate = true; bawa.visible = true; O.kanan.ke(-24, 172, 74); O.kiri.ke(24, 172, 74); await lari(O, BOS[0] + 1.35, BOS[1] + .5); if (!S.hidup()) return; O.grup.rotation.y = Math.atan2(BOS[0] - O.grup.position.x, BOS[1] - O.grup.position.z);
      if (o.b === mau) { S.sfx("benar"); S.pop("ありがとう！"); ucapkan("ありがとうございます。"); bos.kanan.ke(-34, 330, 30); bos.kiri.ke(34, 330, 30); dapat.push(mau); await S.tunggu(950); bawa.visible = false; turun(bos); break; }
      salah++; coba++; S.sfx("salah"); S.pop("ちがいます"); bos.kanan.ke(-12, 236, 66); bos.kiri.ke(12, 236, 66); lukis(o, "#ffd9d9"); S.kata(`<span lang="ja">${furi(o.b[1])}</span> = ${o.b[2]}. Bukan itu.`); await S.tunggu(1300); bawa.visible = false; turun(bos); turun(O); suruh();
    }
    turun(O); lari(O, ...RUMAH);
  }
  pilih = null; S.tombol(); S.titikKonfeti = G.position.clone().add(V(0, 4, 0)).toArray(); S.tamat(salah === 0 ? 3 : salah < 4 ? 2 : 1, dapat.slice(0, 6).map(b => `${b[0]} <span lang="ja">${furi(b[1])}</span> = ${b[2]}`).join("<br>"));
}
export const KERJA = { kerja };
