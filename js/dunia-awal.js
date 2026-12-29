/* DUNIA — layar awal: peta Jepang berisi kartu dari peta-peta Dunia yang sudah dirender, dan pertanyaan tujuan (SSW / JLPT / JFT / keliling) di atasnya.
 * Ketuk kartu = kamera mendekat (gambar penuh + isi tempat); "Lihat semua" = menjauh lagi. Kartu = assets/dunia/kartu/ (tools/peta-kartu.py).
 * three.js baru diunduh saat layar ini dibuka. */
const KT = "shirose-dunia-tujuan";
const PILIH = [
  ["kerja", "💼", "Kerja SSW", "特定技能", "Materi, ujian, dan kaiwa kerja per bidang", "pelabuhan"],
  ["belajar", "📚", "Belajar JLPT", "N5〜N1", "Kana, kosakata, kanji, bunpou, ujian", "sekolah"],
  ["jft", "📘", "Belajar JFT", "JFT-Basic", "Bahasa sehari-hari untuk syarat visa", "sekolah"],
  ["hidup", "🗾", "Keliling Jepang", "散歩", "Jalan-jalan bebas sambil belajar", "kerajaan"],
];
/* lembar peta: alas = gambar peta lukis (piksel aslinya w×h). tempat: [id scene, nama, x, y, kalimat pendek] */
const LEMBAR = {
  tokyo: { nama: "🗼 Tokyo", src: "peta-rute/tokyo.webp", w: 1024, h: 1024, tempat: [
    ["kerajaan", "Sendagi · rumahmu", 515, 270, "Rumahmu di Jepang"], ["sekolah", "Sekolah Shirose", 400, 300, "Kelas kana, JLPT, JFT, kaiwa, mensetsu"],
    ["pelabuhan", "Pelabuhan SSW", 840, 860, "Kapal ke pulau 20 bidang kerja"], ["haneda", "Bandara Haneda", 600, 925, "Hari pertama tiba di Jepang"],
    ["shibuya", "Shibuya", 345, 600, "Penyeberangan raksasa dan Hachiko"], ["shinjuku", "Shinjuku", 310, 440, "Gedung tinggi dan lampu malam"],
    ["harajuku", "Harajuku", 325, 520, "Meiji Jingu dan Takeshita-dori"], ["akihabara", "Akihabara", 580, 420, "Elektronik, manga, dan anime"],
    ["asakusa", "Asakusa", 705, 290, "Gerbang Kaminarimon dan kuil Sensoji"], ["ueno", "Ueno", 620, 280, "Taman, kolam teratai, dan sakura"],
    ["tokyotower", "Tokyo Tower", 455, 575, "Menara merah putih"], ["skytree", "Skytree", 720, 400, "Menara tertinggi di Jepang"],
    ["nezu", "Nezu", 545, 325, "Lorong torii dan bunga azalea"], ["yushima", "Yushima", 530, 380, "Kuil dewa ilmu: doa lulus ujian"],
    ["ochanomizu", "Shin-Ochanomizu", 470, 420, "Jalan toko alat musik"], ["ameyoko", "Ameyoko", 625, 350, "Pasar jalanan yang ramai"],
    ["otemachi", "Tokyo · Otemachi", 560, 480, "Stasiun bata merah dan kantor"], ["tsukiji", "Tsukiji", 600, 555, "Pasar ikan dan sushi"],
    ["ikebukuro", "Ikebukuro", 345, 245, "Patung burung hantu dan pertokoan"], ["sudou", "Sudou Kōen", 450, 205, "Taman kecil berkolam"],
    ["odaiba", "Odaiba", 660, 740, "Teluk, bianglala, Rainbow Bridge"], ["yokohama", "Yokohama", 280, 960, "Pelabuhan dan Minato Mirai"],
    ["kamakura", "Kamakura", 140, 880, "Patung Buddha besar"], ["taman1", "Shiro Land · Gerbang", 870, 610, "Taman hiburan di Maihama"],
    ["taman2", "Shiro Land · Fantasy", 900, 560, "Kastel dan komidi putar"], ["taman3", "Shiro Land · Adventure", 930, 660, "Gunung, sungai, dan kapal"],
    ["taman4", "Shiro Land · Future", 900, 700, "Kubah roller coaster dan teater"],
  ] },
  jepang: { nama: "🗾 Jepang", src: "peta-rute/japan.webp", w: 1152, h: 864, segera: true, tempat: [
    ["fuji", "Fuji · Kawaguchiko", 715, 560, "Gunung Fuji dan danau"], ["kinkakuji", "Kyoto · Kinkakuji", 552, 450, "Paviliun emas"],
    ["fushimi", "Kyoto · Fushimi Inari", 570, 500, "Ribuan torii merah"], ["nara", "Nara", 625, 655, "Rusa dan Buddha raksasa"],
    ["dotonbori", "Osaka · Dotonbori", 480, 620, "Lampu dan jajanan"], ["osakajo", "Osaka · Kastel", 500, 660, "Kastel Osaka"],
    ["miyajima", "Hiroshima · Miyajima", 325, 590, "Torii di laut"],
  ] },
};
/* ukuran dalam satuan dunia: lebar alas, lalu kartu (gambar 16:9 + pita nama) */
const ALAS = 120, KW = 15, KG = KW * 9 / 16, KH = KG + 2.6;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const natal = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7);
const TOPI = `<svg class="dna-topi" viewBox="0 0 64 52" aria-hidden="true"><path d="M8 40C12 16 28 4 44 9c9 3 13 12 14 22l-8-8c-2 8-2 12-2 17z" fill="#e3342f" stroke="#7d1512" stroke-width="2"/><rect x="3" y="37" width="50" height="12" rx="6" fill="#fff" stroke="#9fb6d4" stroke-width="2"/><circle cx="56" cy="33" r="7" fill="#fff" stroke="#9fb6d4" stroke-width="2"/></svg>`;
/** geser kartu yang saling menimpa, tetap sedekat mungkin dengan letak aslinya */
export function susun(titik, w = KW + 1.2, h = KH + 1.4, putaran = 600) {
  const p = titik.map(([x, z]) => ({ x, z }));
  for (let n = 0; n < putaran; n++) {
    let tabrak = false;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
      const a = p[i], b = p[j], dx = b.x - a.x, dz = b.z - a.z, ox = w - Math.abs(dx), oz = h - Math.abs(dz);
      if (ox <= 0 || oz <= 0) continue;
      tabrak = true;
      if (ox / w < oz / h) { const d = (ox / 2 + .02) * (dx < 0 ? -1 : 1); a.x -= d; b.x += d; }
      else { const d = (oz / 2 + .02) * (dz < 0 ? -1 : 1); a.z -= d; b.z += d; }
    }
    if (!tabrak) break;
  }
  return p;
}
const CSS = `#dn-awal{position:fixed;inset:0;z-index:2000;background:#5f9fd8;color:#10264a;font-size:14px;overflow:hidden;touch-action:none}
#dn-awal canvas{display:block;width:100%;height:100%}
:where(#dn-awal) :where(button){font:inherit;cursor:pointer;color:#10264a;line-height:1.35}
body:has(#dn-awal) :is(.dn-hp,.dn-tawar){display:none}
.dna-salju{position:absolute;inset:0;pointer-events:none;z-index:1;background-image:radial-gradient(2.5px 2.5px at 30px 40px,#fff,transparent),radial-gradient(1.5px 1.5px at 130px 110px,#fff,transparent),radial-gradient(2px 2px at 210px 20px,#fff,transparent),radial-gradient(3px 3px at 80px 190px,#fffc,transparent);background-size:260px 260px;animation:dna-salju 9s linear infinite}
@keyframes dna-salju{to{background-position:40px 520px}}
@media (prefers-reduced-motion:reduce){.dna-salju{animation:none}}
.dna-pilih{position:absolute;inset:0;z-index:4;display:flex;overflow:auto;padding:20px 14px;background:linear-gradient(180deg,rgba(8,30,66,.55),rgba(14,70,128,.72));touch-action:pan-y}
.dna-pilih>div{margin:auto;width:min(100%,560px);color:#fff;text-align:center}
.dna-pilih h2{margin:0 0 4px;font-size:24px;color:#fff;text-shadow:0 2px 8px #06203f}
.dna-pilih p{text-shadow:0 1px 4px #06203f}
.dna-kartu{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px 12px;margin-top:22px}
.dna-kartu button{position:relative;display:flex;gap:12px;align-items:center;text-align:left;background:linear-gradient(160deg,#f4fbff,#bfe0ff);border:2px solid #1e5aa8;border-radius:16px;padding:14px;box-shadow:0 5px 0 #123a70,inset 0 4px 0 #fff}
.dna-kartu button:active{transform:translateY(3px);box-shadow:0 2px 0 #123a70}
.dna-kartu i{font-style:normal;font-size:30px}.dna-kartu b{display:block;font-size:16px}.dna-kartu small{display:block;color:#31548a}
.dna-topi{position:absolute;left:-10px;top:-20px;width:46px;transform:rotate(-18deg);filter:drop-shadow(0 2px 2px #0005);pointer-events:none}
.dna-atas{position:absolute;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));display:flex;flex-wrap:wrap;gap:6px;justify-content:center;z-index:3;pointer-events:none}
.dna-atas button{pointer-events:auto;background:linear-gradient(#f4fbff,#cbe6ff);border:2px solid #1e5aa8;border-radius:99px;padding:7px 13px;font-weight:700;box-shadow:0 3px 0 #123a70}
.dna-atas button.on{background:#1e5aa8;color:#fff}
@media (max-width:460px){.dna-atas{gap:4px}.dna-atas button{font-size:11.5px;padding:6px 8px}}
.dna-kotak{position:absolute;z-index:3;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));width:min(94%,480px);max-height:40%;overflow:auto;background:linear-gradient(170deg,#f4fbff,#d3eaff);border:2px solid #1e5aa8;border-radius:16px;padding:12px 14px;touch-action:pan-y;box-shadow:0 8px 24px #06203f88}
.dna-kotak ul{display:flex;flex-wrap:wrap;gap:5px;padding:0;margin:8px 0;list-style:none}.dna-kotak li{background:#fff;border-radius:8px;padding:3px 8px;font-size:12px}
.dna-kotak .dna-masuk{width:100%;background:#1e5aa8;color:#fff;border:2px solid #0d2f5e;border-radius:12px;padding:10px;font-weight:700;margin-top:4px}
.dna-muat{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;color:#fff}`;
const ASET = new URL("../assets/dunia/", import.meta.url).href;
const muatGambar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

export function pasangAwal(DN, { root, W, SCENES, gambar }) {
  let lepas = null, mulaiDari = null;   // lepas = hentikan peta yang sedang jalan
  const tutup = () => { lepas?.(); lepas = null; mulaiDari = null; document.getElementById("dn-awal")?.remove(); if (W()?.dialog === "awal") W().dialog = null; };
  const tujuan = () => PILIH.find(p => p[0] === localStorage.getItem(KT)) || PILIH[3];

  function pertanyaan() {
    const el = document.getElementById("dn-awal"); if (!el) return;
    el.querySelector(".dna-pilih")?.remove();
    const topi = natal() ? TOPI : "";
    el.insertAdjacentHTML("beforeend", `<div class="dna-pilih"><div><h2 lang="ja">何をしたいですか？</h2><p>${natal() ? "🎄 メリークリスマス！ " : ""}Kamu mau ke mana dulu?</p><div class="dna-kartu">${PILIH.map(([k, i, n, jp, ket]) =>
      `<button type="button" data-k="${k}">${topi}<i>${i}</i><span><b>${n} <span lang="ja">${jp}</span></b><small>${ket}</small></span></button>`).join("")}</div></div></div>`);
    const p = el.querySelector(".dna-pilih");
    p.querySelectorAll("[data-k]").forEach(b => { b.onclick = (e) => {
      e.stopPropagation(); localStorage.setItem(KT, b.dataset.k); window.Musik?.sfx("benar"); p.remove(); mulaiDari?.();
      if (el.classList.contains("tanpa-peta")) tutup();
    }; });
  }

  async function buka(tanya) {
    tutup();
    if (!document.getElementById("dna-css")) document.head.insertAdjacentHTML("beforeend", `<style id="dna-css">${CSS}</style>`);
    W().dialog = "awal"; root().insertAdjacentHTML("beforeend", `<div id="dn-awal" role="dialog" aria-label="Peta awal"><div class="dna-muat">Menyiapkan peta…</div></div>`);
    const el = document.getElementById("dn-awal");
    if (tanya) pertanyaan();
    let THREE, r;
    try {
      THREE = await import("./vendor/three.module.min.js");
      if (!el.isConnected) return;
      r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
    } catch (e) {
      console.warn("peta awal gagal", e); if (!el.isConnected) return;
      el.querySelector(".dna-muat")?.remove();
      if (!el.querySelector(".dna-pilih")) { tutup(); (window.toast || (() => {}))("Peta tidak bisa dibuka di perangkat ini. Pakai peta rute di halte bus."); }
      else el.classList.add("tanpa-peta");
      return;
    }
    el.querySelector(".dna-muat")?.remove();
    el.insertAdjacentHTML("afterbegin", `<div class="dna-salju"></div><div class="dna-atas"><button type="button" data-l="tokyo">${LEMBAR.tokyo.nama}</button><button type="button" data-l="jepang">${LEMBAR.jepang.nama}</button><button type="button" data-a="semua">🔍 Lihat semua</button><button type="button" data-a="ganti">🎯 Tujuan</button><button type="button" data-a="tutup" aria-label="Tutup peta">✕</button></div>`);
    el.prepend(r.domElement);
    const scene = new THREE.Scene(), kam = new THREE.PerspectiveCamera(36, 1, 1, 1500), pemuat = new THREE.TextureLoader();
    scene.background = new THREE.Color("#5f9fd8");
    const tajam = r.capabilities.getMaxAnisotropy();
    const tekstur = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = tajam; return t; };
    const bidang = (w, h, bahan, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial(bahan)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };

    const lembar = {};
    let kini = "tokyo", dipilih = null, penuh = null;
    const buatLembar = (kunci) => {
      const L = LEMBAR[kunci], g = new THREE.Group(), skala = ALAS / L.w, tinggi = L.h * skala;
      const asli = L.tempat.filter(t => SCENES[t[0]]).map(t => [t, (t[2] - L.w / 2) * skala, (t[3] - L.h / 2) * skala]);
      const letak = susun(asli.map(a => [a[1], a[2]]));
      g.add(bidang(ALAS, tinggi, { map: tekstur(pemuat.load(ASET + L.src)) }, 0, 0, 0));
      const kartu = asli.map(([[id, nama, , , ket], ax, az], i) => {
        const { x, z } = letak[i], c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * KH / KW);
        const peta = tekstur(new THREE.CanvasTexture(c)); let img = null;
        const lukis = () => {
          const k = c.getContext("2d"), t = 512 * KG / KW, saran = id === tujuan()[5];
          k.fillStyle = saran ? "#ffd23f" : "#f4fbff"; k.fillRect(0, 0, c.width, c.height);
          if (img) k.drawImage(img, 10, 10, c.width - 20, t - 14); else { k.fillStyle = "#9cc7ee"; k.fillRect(10, 10, c.width - 20, t - 14); }
          k.strokeStyle = saran ? "#b7791f" : "#1e5aa8"; k.lineWidth = 8; k.strokeRect(4, 4, c.width - 8, c.height - 8);
          k.fillStyle = "#10264a"; k.textAlign = "center"; k.textBaseline = "middle"; k.font = "700 46px 'Zen Kaku Gothic New',sans-serif";
          k.fillText((saran ? "⭐ " : W().scene === id ? "📍 " : "") + nama, c.width / 2, (t + c.height) / 2, c.width - 30);
          peta.needsUpdate = true;
        };
        lukis();
        muatGambar(gambar(id).replace(/assets\/dunia\/sendagi\/(.*?)(-kecil)?\.webp/, "assets/dunia/kartu/$1.webp")).then(i2 => { img = i2; if (el.isConnected) lukis(); });
        const m = bidang(KW, KH, { map: peta }, x, 1.6 + i * .004, z); m.userData = { id, nama, ket, lukis };
        g.add(bidang(KW + .5, KH + .5, { color: "#06203f", transparent: true, opacity: .25 }, x + .7, .25 + i * .002, z + .8));
        if (Math.hypot(x - ax, z - az) > 2) g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(ax, .5, az), new THREE.Vector3(x, 1.5, z)]), new THREE.LineBasicMaterial({ color: "#d8402c" })));   // kartu tergeser: tali ke letak aslinya
        const titik = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 8), new THREE.MeshBasicMaterial({ color: "#d8402c" })); titik.position.set(ax, .7, az);
        g.add(titik, m);
        return m;
      });
      const xs = kartu.map(m => m.position.x), zs = kartu.map(m => m.position.z);
      const batas = { x0: Math.min(...xs) - KW / 2, x1: Math.max(...xs) + KW / 2, z0: Math.min(...zs) - KH / 2, z1: Math.max(...zs) + KH / 2 };
      scene.add(g); return (lembar[kunci] = { g, kartu, batas });
    };

    const lihat = new THREE.Vector3(), mau = new THREE.Vector3(); let jarak = 300, mauJarak = 200, sudut = 1.1, mauSudut = 1.1;
    const tg = () => Math.tan(kam.fov * Math.PI / 360);
    const muatLebar = (w, h) => Math.max(w / 2 / (tg() * kam.aspect), h / 2 / tg());
    const lepasPenuh = () => { if (!penuh) return; penuh.removeFromParent(); penuh.material.map?.dispose(); penuh.material.dispose(); penuh.geometry.dispose(); penuh = null; };
    const bersih = () => { dipilih = null; lepasPenuh(); el.querySelector(".dna-kotak")?.remove(); mauSudut = 1.1; };
    const semua = () => {
      bersih(); const b = lembar[kini].batas;
      mau.set((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2); mauJarak = muatLebar(b.x1 - b.x0 + 4, (b.z1 - b.z0 + 4) * .95 + 14);
    };
    const dekati = (id) => {   // dekati sekelompok kartu di sekitar satu tempat
      bersih(); const m = lembar[kini].kartu.find(k => k.userData.id === id); if (!m) return semua();
      mau.copy(m.position).setY(0); mauJarak = muatLebar(kam.aspect < 1 ? KW * 2.3 : KW * 5, KH * 4);
    };
    const ganti = (kunci) => {
      kini = kunci; if (!lembar[kini]) buatLembar(kini);
      for (const k in lembar) lembar[k].g.visible = k === kini;
      el.querySelectorAll("[data-l]").forEach(b => b.classList.toggle("on", b.dataset.l === kini));
    };
    const pilihKartu = (m) => {
      bersih(); dipilih = m; const { id, nama, ket } = m.userData, segera = LEMBAR[kini].segera;
      mauSudut = 1.5; mauJarak = muatLebar(KW * 1.04, KH * 1.9);
      mau.set(m.position.x, 0, m.position.z + mauJarak * tg() * .36);   // kartu di atas kotak keterangan
      pemuat.load(gambar(id), (t) => {
        if (dipilih !== m || !el.isConnected) return t.dispose();
        lepasPenuh(); penuh = bidang(KW - .3, KG - .25, { map: tekstur(t) }, m.position.x, m.position.y + .3, m.position.z - (KH - KG) / 2); lembar[kini].g.add(penuh);
      });
      const isi = [...new Set((SCENES[id].titik || []).map(x => x.label).filter(Boolean))].filter(x => !/^(Keluar|Ke |Pulang)/.test(x));
      const tuju = tujuan()[0] === "jft" && id === "sekolah" && SCENES["kelas-jft"] ? "kelas-jft" : id;
      el.insertAdjacentHTML("beforeend", `<div class="dna-kotak"><b>${esc(nama)}</b><br><small>${esc(ket)}</small>
        ${isi.length ? `<ul>${isi.slice(0, 12).map(x => `<li>${esc(x)}</li>`).join("")}${isi.length > 12 ? `<li>+${isi.length - 12} lagi</li>` : ""}</ul>` : ""}
        ${segera ? `<button type="button" class="dna-masuk" disabled>Segera hadir</button>` : `<button type="button" class="dna-masuk" data-ke="${tuju}">Masuk ${esc(nama)} →</button>`}</div>`);
      window.Musik?.sfx("benar", .5);
    };

    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.l) { ganti(b.dataset.l); semua(); }
      else if (b.dataset.ke) { const id = b.dataset.ke; tutup(); DN.tutupDlg(); window.__duniaScene = null; DN.pergi(id); }
      else if (b.dataset.a === "semua") semua();
      else if (b.dataset.a === "ganti") pertanyaan();
      else if (b.dataset.a === "tutup") tutup();
    });

    /* geser satu jari / mouse, cubit dua jari atau roda untuk zoom, ketuk kartu untuk mendekat */
    const jari = new Map(), sinar = new THREE.Raycaster(); let gerak = 0, sela = 0;
    const zoom = (f) => { mauJarak = Math.max(18, Math.min(muatLebar(ALAS * 1.3, ALAS * 1.3), mauJarak * f)); };
    const c = r.domElement;
    c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); jari.set(e.pointerId, e); if (jari.size === 1) gerak = 0; sela = 0; };
    c.onpointermove = (e) => {
      const a = jari.get(e.pointerId); if (!a) return; jari.set(e.pointerId, e);
      if (jari.size === 2) { const [p, q] = [...jari.values()], d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (sela) zoom(sela / d); sela = d; gerak += 9; return; }
      const dx = e.clientX - a.clientX, dy = e.clientY - a.clientY, s = jarak * 2 * tg() / el.clientHeight;
      gerak += Math.abs(dx) + Math.abs(dy);
      mau.x = Math.max(-ALAS / 1.6, Math.min(ALAS / 1.6, mau.x - dx * s)); mau.z = Math.max(-ALAS / 1.6, Math.min(ALAS / 1.6, mau.z - dy * s)); lihat.copy(mau);
    };
    c.onpointerup = (e) => {
      jari.delete(e.pointerId); sela = 0; if (gerak > 8 || jari.size) return;
      const k = c.getBoundingClientRect();
      sinar.setFromCamera(new THREE.Vector2((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2), kam);
      const m = sinar.intersectObjects(lembar[kini].kartu, false)[0]?.object;
      if (m) pilihKartu(m); else if (dipilih) semua();
    };
    c.onpointercancel = (e) => { jari.delete(e.pointerId); sela = 0; };
    c.onwheel = (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0012)); };

    const ukur = () => { const w = el.clientWidth, h = el.clientHeight; r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); };
    let raf = 0, lalu = 0;
    const bingkai = (now) => {
      if (!el.isConnected) return lepas?.();
      raf = requestAnimationFrame(bingkai);
      const f = 1 - Math.exp(-Math.max(0, now - lalu) / 170); lalu = now;
      lihat.lerp(mau, f); jarak += (mauJarak - jarak) * f; sudut += (mauSudut - sudut) * f;
      kam.position.set(lihat.x, Math.sin(sudut) * jarak, lihat.z + Math.cos(sudut) * jarak); kam.lookAt(lihat); kam.updateMatrixWorld();
      r.render(scene, kam);
    };
    el.__kartu = () => lembar[kini].kartu.map(m => { const v = m.position.clone().project(kam); return [m.userData.id, (v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight]; });   // untuk tes
    addEventListener("resize", ukur);
    lepas = () => {
      cancelAnimationFrame(raf); removeEventListener("resize", ukur); lepasPenuh();
      scene.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); r.dispose(); r.forceContextLoss();
      lepas = null;
    };
    mulaiDari = () => { ganti("tokyo"); lembar.tokyo.kartu.forEach(m => m.userData.lukis()); dekati(tujuan()[5]); };
    ukur(); mulaiDari(); lihat.copy(mau); jarak = mauJarak * 1.6; lalu = performance.now(); raf = requestAnimationFrame(bingkai);
  }
  Object.assign(DN, { peta3d: () => buka(!localStorage.getItem(KT)), tutupAwal: tutup });
  /** pemain yang belum memilih tujuan langsung ditanya dulu, dengan peta di belakangnya */
  return { sambut: () => { if (!localStorage.getItem(KT)) buka(true); }, tutup };
}
