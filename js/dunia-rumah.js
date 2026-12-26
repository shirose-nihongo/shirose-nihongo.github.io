/* DUNIA — kegiatan di rumah pemain: tidur, masak (kuis bahan bahasa Jepang), dan kartu profil dengan karakter berputar. */

/* tiap langkah: [kalimat, cara baca, arti, pilihan benar, pilihan salah, pilihan salah] */
const RESEP = [
  { nama: "Onigiri おにぎり", ikon: "🍙", langkah: [
    ["まず、ご飯を用意します。", "Mazu, gohan o yōi shimasu.", "Pertama, siapkan nasi.", "🍚 Nasi", "🍜 Mi", "🍞 Roti"],
    ["次に、鮭を入れます。", "Tsugi ni, sake o iremasu.", "Lalu masukkan salmon.", "🐟 Salmon", "🥚 Telur", "🍅 Tomat"],
    ["最後に、海苔を巻きます。", "Saigo ni, nori o makimasu.", "Terakhir, bungkus dengan nori.", "🟩 Nori", "🧀 Keju", "🥬 Kubis"]] },
  { nama: "Sup miso 味噌汁", ikon: "🍲", langkah: [
    ["まず、お湯を沸かします。", "Mazu, o-yu o wakashimasu.", "Pertama, didihkan air.", "💧 Air", "🥛 Susu", "🧃 Jus"],
    ["豆腐を切って入れます。", "Tōfu o kitte iremasu.", "Potong tahu lalu masukkan.", "⬜ Tahu", "🥩 Daging", "🥔 Kentang"],
    ["火を止めて、味噌を溶かします。", "Hi o tomete, miso o tokashimasu.", "Matikan api, larutkan miso.", "🟤 Miso", "🧂 Garam", "🍯 Madu"]] },
  { nama: "Nasi goreng チャーハン", ikon: "🍛", langkah: [
    ["フライパンに油をひきます。", "Furaipan ni abura o hikimasu.", "Tuang minyak ke wajan.", "🫗 Minyak", "💧 Air", "🥛 Susu"],
    ["卵を割って炒めます。", "Tamago o watte itamemasu.", "Pecahkan telur lalu tumis.", "🥚 Telur", "🐟 Ikan", "🧄 Bawang putih"],
    ["ご飯と醤油を入れて混ぜます。", "Gohan to shōyu o irete mazemasu.", "Masukkan nasi dan kecap asin, aduk.", "🍚 Nasi + kecap asin", "🍜 Mi + gula", "🍞 Roti + garam"]] },
];
const acak = (a) => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

/** alat = { root, W(), esc, S, nama(), level(), avatar() }: dipasang ke window.DN oleh dunia.js */
export function pasangRumah(DN, { root, W, esc, S, nama, level, avatar }) {
  const kotak = (isi, kelas = "") => {
    const el = root(); if (!el) return null;
    DN.tutupDlg(); W().dialog = "rumah";
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg ${kelas}" id="dn-dlg">${isi}</div>`);
    return document.getElementById("dn-dlg");
  };
  const tutup = `<button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button>`;
  let jam = 0, putar = 0;

  DN.bangun = () => {
    clearTimeout(jam);
    document.querySelector(".dn-gelap")?.remove();
    const me = document.getElementById("dn-me"), w = W(); if (!me || !me.classList.contains("or-tidur")) return;
    me.classList.remove("or-tidur"); me.style.left = w.pos.x + "%"; me.style.top = w.pos.y + "%"; me.style.zIndex = Math.round(w.pos.y * 10) + 1;
  };
  DN.tidur = () => {
    const me = document.getElementById("dn-me"), st = document.getElementById("dn-stage"); if (!me || !st) return;
    if (!kotak(`<b>おやすみなさい</b><p>Oyasuminasai. Selamat tidur… 💤</p><button class="btn ghost" onclick="DN.tutupDlg()">Bangun</button>`)) return;
    me.__hadap = 0; me.__sprite?.(0, 0, false); me.classList.remove("flip"); me.classList.add("or-tidur"); DN.ucap("oyasumi"); window.Musik?.sfx("tidur");
    Object.assign(me.style, { left: "18.9%", top: "36%", zIndex: 460 });   // kepala tepat di bantal kiri
    st.insertAdjacentHTML("beforeend", `<div class="dn-gelap" aria-hidden="true"><span>Z</span><span>z</span><span>z</span></div>`);
    jam = setTimeout(() => { if (!W() || W().scene !== "kamar") return; DN.ucap("ohayou"); window.Musik?.sfx("bangun"); kotak(`<b>おはようございます！</b><p>Ohayō gozaimasu! Badan segar lagi, siap belajar.</p>${tutup}`); }, 6000);
  };

  DN.masak = () => kotak(`<b>Masak 料理</b><p>Mau masak apa? Baca kalimat Jepangnya, lalu pilih bahan yang benar.</p>
    ${RESEP.map((r, i) => `<button class="btn" style="display:block;width:100%;margin:6px 0" onclick="DN.masakLangkah(${i},0)">${r.ikon} ${esc(r.nama)}</button>`).join("")}${tutup}`);
  DN.masakLangkah = (i, n) => {
    const r = RESEP[i], l = r.langkah[n];
    if (!l) { DN.ucap("dekimashita"); window.Musik?.sfx("masakan"); setTimeout(() => { if (document.querySelector(".dn-jadi")) DN.ucap("itadakimasu"); }, 1600); kotak(`<div class="dn-jadi">${r.ikon}</div><b>できました！いただきます。</b><p>Dekimashita! Itadakimasu. ${esc(r.nama)} sudah jadi, selamat makan.</p><button class="btn" onclick="DN.masak()">Masak lagi</button> <button class="btn ghost" onclick="DN.ucap('gochisousama');DN.tutupDlg()">ごちそうさま</button>`); return; }
    kotak(`<b>${r.ikon} Langkah ${n + 1} dari ${r.langkah.length}</b><p class="dn-jp">「${esc(l[0])}」</p><p><i>${esc(l[1])}</i></p><p id="dn-mk" role="status"></p>
      ${acak(l.slice(3)).map(b => `<button class="btn" onclick="DN.masakPilih(${i},${n},this)">${esc(b)}</button>`).join(" ")} <button class="btn ghost" onclick="DN.tutupDlg()">Batal</button>`);
    document.getElementById("dn-stage")?.insertAdjacentHTML("beforeend", `<span class="dn-asap" style="left:70%;top:24%;z-index:900" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`);
  };
  DN.masakPilih = (i, n, tombol) => {
    const l = RESEP[i].langkah[n], p = document.getElementById("dn-mk"); if (!p) return;
    if (tombol.textContent !== l[3]) { window.Musik?.sfx("salah"); tombol.disabled = true; p.textContent = "❌ ちがいます。Bukan itu, coba lagi."; return; }
    window.Musik?.sfx(n ? "goreng" : "potong"); p.textContent = "⭕ " + l[2];
    p.parentNode.querySelectorAll(".btn:not(.ghost)").forEach(b => { b.disabled = true; });
    setTimeout(() => { if (p.isConnected) DN.masakLangkah(i, n + 1); }, 1400);
  };

  /* gambar satu arah karakter ke kanvas; sebelum sprite 3D siap, gambar 2D biasa yang tampil */
  const cuplik = (id, arah, potong) => {
    const c = document.getElementById(id), l = document.getElementById("dn-me")?.__lembar; if (!c || !l) return;
    const [x, y, w, h] = potong.map((v, i) => v * (i % 2 ? l.h : l.w)), t = c.getContext("2d");
    c.hidden = false; c.previousElementSibling?.classList.add("dn-sembunyi");
    t.clearRect(0, 0, c.width, c.height); t.drawImage(l.k, arah * l.w + x, y, w, h, 0, 0, c.width, c.height);
  };
  DN.kepingProfil = () => cuplik("dn-pf-k", 0, [.35, .32, .3, .316]);
  DN.profil = () => {
    const g = S().gami || {}, info = [["Level karakter", g.level_karakter], ["Koin", g.koin], ["XP", g.xp], ["Streak", g.streak]].filter(([, v]) => typeof v === "number");
    if (!kotak(`<div class="dn-pf-b"><div class="dn-pf-a"><span>${avatar()}</span><canvas id="dn-pf-p" width="300" height="400" hidden></canvas></div>
      <div><small>Profil プロフィール</small><h3>${esc(nama())}</h3><p>Belajar di ${esc(level())}</p>
      <dl>${info.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.toLocaleString("id-ID")}</dd></div>`).join("")}</dl></div></div>
      <button class="btn" onclick="DN.keHalaman('profile')">📋 Profil lengkap</button> ${tutup}`)) return;
    let a = 0; const gambar = () => { if (!document.getElementById("dn-pf-p")) { clearInterval(putar); return; } cuplik("dn-pf-p", a, [.26, .28, .48, .675]); a = (a + 1) % 8; };
    clearInterval(putar); gambar(); putar = setInterval(gambar, matchMedia("(prefers-reduced-motion:reduce)").matches ? 1e7 : 450);
  };
}
