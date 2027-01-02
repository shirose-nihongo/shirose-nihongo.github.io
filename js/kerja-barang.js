/* KERJA · BARANG — benda 3D yang dipegang, diantar, dan ditaruh waktu kerja. Makanan & minuman memakai model maid café (main-maid.js). */
import { THREE, bola, cat, donat, kanvas, kotak, kumpul, tabung } from "./main-mesin.js?v=20270102c";
import { gelas, HIDANG } from "./main-maid.js?v=20270102d";

const PUTIH = () => cat("#fbfaf6", .32, { clearcoat: .6 }), LOGAM = () => cat("#cfd6df", .25, { metalness: .9 }), HITAM = () => cat("#2b2f3a", .5), KERTAS = () => cat("#fff4dc", .8);
const hidang = (i) => () => { const h = HIDANG[i](); h.g.userData.saus = h.saus; return h.g; };
const cangkir = (isi) => () => kumpul(tabung(.34, .3, .04, PUTIH(), 0, .02, 0), tabung(.2, .15, .3, PUTIH(), 0, .19, 0), tabung(.18, .18, .02, cat(isi, .3), 0, .34, 0), donat(.09, .025, PUTIH(), .24, .2, 0, 0));
const botol = (w) => () => kumpul(tabung(.14, .14, .46, cat(w, .25, { transparent: true, opacity: .85 }), 0, .23, 0), tabung(.05, .09, .14, cat(w, .25), 0, .52, 0), tabung(.06, .06, .06, PUTIH(), 0, .62, 0));
const kertas = (w, h, warna, garis) => () => { const g = kumpul(kotak(w, .03, h, cat(warna, .8), 0, .02, 0, 0, 0, 0, .01)); for (let i = 0; i < 3; i++) g.add(kotak(w * .7, .008, .03, cat(garis, .8), 0, .04, -h * .25 + i * h * .22, 0, 0, 0, .002)); return g; };
const mangkuk = (isi) => () => kumpul(tabung(.34, .2, .22, PUTIH(), 0, .11, 0), bola(.3, cat(isi, .7), 0, .2, 0, [1, .35, 1]));

const BARANG = {
  "🍳": hidang(0), "🍨": hidang(1), "🍛": hidang(2), "🍓": hidang(3), "🍈": hidang(4), "🍰": hidang(5), "🥤": () => gelas("#52d669", "#fffaf0", 1).g,
  "☕": cangkir("#5a3418"), "🍵": cangkir("#8fb548"),
  "🫖": () => kumpul(bola(.25, PUTIH(), 0, .25, 0, [1, .9, 1]), tabung(.03, .05, .26, PUTIH(), .28, .32, 0, 0, 0, -.9), donat(.12, .03, PUTIH(), -.27, .27, 0, 0), bola(.05, cat("#d33a2c", .4), 0, .5, 0)),
  "🥄": () => kumpul(tabung(.02, .025, .42, LOGAM(), 0, .03, 0, Math.PI / 2), bola(.07, LOGAM(), 0, .03, .24, [1, .35, 1.3]), kotak(.14, .1, .14, PUTIH(), .2, .06, 0)),
  "🧊": () => { const m = cat("#d6f0ff", .1, { transparent: true, opacity: .8 }); return kumpul(kotak(.18, .18, .18, m, -.1, .1, 0, 0, .4), kotak(.18, .18, .18, m, .12, .1, .05, 0, -.3), kotak(.16, .16, .16, m, 0, .28, 0, .2, .7)); },
  "🟢": botol("#3fbf57"), "🫧": botol("#bfe4ff"), "🥫": () => kumpul(tabung(.11, .11, .4, cat("#d33a2c", .3, { clearcoat: 1 }), 0, .2, 0), tabung(.02, .07, .16, PUTIH(), 0, .48, 0)),
  "🥚": () => kumpul(bola(.13, cat("#f3d9b4", .5), 0, .17, 0, [1, 1.3, 1])), "🥣": mangkuk("#ffd23f"), "🍚": mangkuk("#fdfaf0"),
  "📝": kertas(.4, .52, "#fff4dc", "#5b6b9c"), "🧾": kertas(.3, .6, "#ffffff", "#8a8a98"), "💴": kertas(.64, .32, "#dcefd8", "#3d7d57"),
  "📖": () => kumpul(kotak(.52, .08, .68, cat("#d6336c", .6), 0, .05, 0), kotak(.47, .06, .63, KERTAS(), .02, .06, 0, 0, 0, 0, .01), kotak(.52, .02, .68, cat("#d6336c", .6), 0, .11, 0, 0, 0, 0, .008)),
  "🪙": () => kumpul(...[0, 1, 2].map(i => tabung(.11, .11, .035, cat("#e0b341", .3, { metalness: .8 }), i * .09 - .09, .02 + i * .037, 0))),
  "📸": () => kumpul(kotak(.46, .34, .22, cat("#ff9dbb", .5), 0, .2, 0), tabung(.11, .11, .1, HITAM(), 0, .2, .15, Math.PI / 2), kotak(.12, .08, .1, PUTIH(), .12, .4, 0)),
  "🧽": () => kumpul(kotak(.36, .14, .24, cat("#ffd23f", .9), 0, .09, 0), kotak(.36, .06, .24, cat("#3f9d57", .9), 0, .18, 0)),
};
BARANG["🧼"] = BARANG["🧽"];

/** benda untuk satu gambar ikon; yang belum punya model dipakai gambarnya sebagai papan */
export function barang(ikon) {
  if (BARANG[ikon]) return BARANG[ikon]();
  const k = kanvas(128, 128, (x) => { x.font = "96px system-ui,'Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#222"; x.fillText(ikon, 64, 70); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, transparent: true })); s.scale.setScalar(.6); s.position.y = .3; return kumpul(s);
}
